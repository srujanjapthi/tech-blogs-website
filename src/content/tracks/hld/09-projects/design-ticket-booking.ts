import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Architecture nodes (800 x 470)
// ---------------------------------------------------------------------------

const fans: DiagramNode = {
  id: 'fans',
  label: 'Fans',
  sublabel: 'phones',
  kind: 'mobile',
  x: 50,
  y: 230,
  w: 90,
  info: 'Five lakh people with the ticket page open at 10 am, on phones and laptops. Many keep refreshing the seat map while they decide.',
};

const waiting: DiagramNode = {
  id: 'waiting',
  label: 'Waiting room',
  sublabel: 'at the edge',
  kind: 'gateway',
  x: 209,
  y: 230,
  w: 140,
  info: 'A queue in front of the booking system. It lets fans in at a steady rate the system can handle, and hands each one a short-lived pass. Everyone else waits on a light page that shows their place in line.',
};

const api: DiagramNode = {
  id: 'api',
  label: 'API servers',
  sublabel: 'stateless',
  kind: 'server',
  x: 389,
  y: 230,
  w: 132,
  info: 'Check the waiting-room pass, serve the seat map from the cache, and pass hold and payment requests to the booking service. They keep nothing between requests ([stateless services](lesson:stateless-services-and-sessions)).',
};

const cache: DiagramNode = {
  id: 'cache',
  label: 'Seat map cache',
  sublabel: 'per section',
  kind: 'cache',
  x: 559,
  y: 90,
  w: 156,
  info: 'One small entry per stand: which seats are free, held or sold. It’s rebuilt from the database every second, so it can be a second behind. That’s fine for drawing the map, and never used to decide a sale.',
};

const booking: DiagramNode = {
  id: 'booking',
  label: 'Booking',
  sublabel: 'service',
  kind: 'service',
  x: 559,
  y: 230,
  w: 120,
  info: 'The only code that changes seat state. It places holds with one conditional update, starts payments, and turns paid holds into bookings.',
};

const db: DiagramNode = {
  id: 'db',
  label: 'Seat DB',
  sublabel: 'one primary',
  kind: 'database',
  x: 733,
  y: 230,
  w: 120,
  info: 'A relational database with one row per seat for this match. Every hold and every sale is a write to its primary, so there is exactly one place that decides who gets seat B-14.',
};

const worker: DiagramNode = {
  id: 'worker',
  label: 'Expiry worker',
  sublabel: 'releases holds',
  kind: 'worker',
  x: 715,
  y: 380,
  w: 148,
  info: 'Runs every few seconds. It frees holds whose time ran out, so the seat map shows them as free again. For a hold that was in the middle of paying, it first asks the payment provider what happened.',
};

const provider: DiagramNode = {
  id: 'provider',
  label: 'Payment provider',
  sublabel: 'cards, UPI',
  kind: 'internet',
  x: 209,
  y: 380,
  w: 170,
  info: 'An outside company that takes the money. The fan pays on its page, and it tells us the result by calling our webhook. The [payment system](lesson:design-payment-system) project covers this side in depth.',
};

const ourServers = { id: 'ours', label: 'Our servers', x: 300, y: 30, w: 496, h: 420 };

const archEdges: DiagramEdge[] = [
  { id: 'f-api', from: 'fans', to: 'api', curve: -90 },
  { id: 'f-wr', from: 'fans', to: 'waiting' },
  { id: 'wr-api', from: 'waiting', to: 'api' },
  { id: 'api-cache', from: 'api', to: 'cache' },
  { id: 'api-bk', from: 'api', to: 'booking' },
  { id: 'bk-db', from: 'booking', to: 'db' },
  { id: 'db-cache', from: 'db', to: 'cache' },
  { id: 'bk-pay', from: 'booking', to: 'provider', both: true },
  { id: 'f-pay', from: 'fans', to: 'provider' },
  { id: 'wk-db', from: 'worker', to: 'db' },
  { id: 'wk-pay', from: 'worker', to: 'provider' },
];

// ---------------------------------------------------------------------------
// Flow nodes
// ---------------------------------------------------------------------------

const kabir: DiagramNode = {
  id: 'kabir',
  label: 'Kabir',
  sublabel: 'wants B-14, B-15',
  kind: 'mobile',
  x: 80,
  y: 90,
  w: 156,
  info: 'Kabir got through the waiting room at 10:07 and picked two seats in stand B for himself and his sister.',
};

const meera: DiagramNode = {
  id: 'meera',
  label: 'Meera',
  sublabel: 'wants B-15',
  kind: 'mobile',
  x: 80,
  y: 250,
  w: 156,
  info: 'Meera got in at the same minute. Her seat map, a second old, still shows B-15 as free.',
};

const raceBooking: DiagramNode = { ...booking, x: 400, y: 170 };
const raceDb: DiagramNode = { ...db, x: 680, y: 170 };

const raceEdges: DiagramEdge[] = [
  { id: 'k-bk', from: 'kabir', to: 'booking', both: true },
  { id: 'm-bk', from: 'meera', to: 'booking', both: true },
  { id: 'bk-db', from: 'booking', to: 'db' },
];

// Payment flow layout (800 x 380)
const payKabir: DiagramNode = { ...kabir, sublabel: 'hold h_81', y: 90, w: 120 };
const payBooking: DiagramNode = { ...booking, x: 400, y: 90 };
const payDb: DiagramNode = { ...db, x: 680, y: 90 };
const payProvider: DiagramNode = { ...provider, x: 400, y: 290 };
const payWorker: DiagramNode = { ...worker, x: 660, y: 290 };

const payEdges: DiagramEdge[] = [
  { id: 'k-bk', from: 'kabir', to: 'booking', both: true },
  { id: 'bk-db', from: 'booking', to: 'db' },
  { id: 'bk-pay', from: 'booking', to: 'provider', both: true },
  { id: 'k-pay', from: 'kabir', to: 'provider', both: true },
  { id: 'wk-db', from: 'worker', to: 'db' },
  { id: 'wk-pay', from: 'worker', to: 'provider' },
];

// Waiting room layout (800 x 340)
const arjun: DiagramNode = {
  id: 'arjun',
  label: 'Arjun',
  sublabel: 'logged in',
  kind: 'mobile',
  x: 80,
  y: 100,
  w: 120,
  info: 'Arjun opened the ticket page at 9:58, two minutes before the sale.',
};

const bot: DiagramNode = {
  id: 'bot',
  label: 'Bot script',
  sublabel: 'no pass',
  kind: 'internet',
  x: 80,
  y: 260,
  w: 130,
  info: 'A script that tries to skip the line by calling the booking API directly.',
};

const wrRoom: DiagramNode = { ...waiting, x: 300, y: 100 };

const queueStore: DiagramNode = {
  id: 'queue',
  label: 'Queue store',
  sublabel: 'positions',
  kind: 'cache',
  x: 300,
  y: 260,
  w: 140,
  info: 'An in-memory store holding each fan’s place in line and how far the line has been let in. Only the waiting room uses it.',
};

const neha: DiagramNode = {
  id: 'neha',
  label: 'Neha',
  sublabel: 'hold h_90',
  kind: 'mobile',
  x: 80,
  y: 90,
  w: 120,
  info: 'Neha is paying ₹1,500 for seat C-3 under hold `h_90`.',
};

const rohan: DiagramNode = {
  id: 'rohan',
  label: 'Rohan',
  sublabel: 'hold h_95',
  kind: 'mobile',
  x: 80,
  y: 90,
  w: 120,
  info: 'Rohan started paying for seat D-8 under hold `h_95` at 10:20, then got distracted by a phone call and never finished.',
};

const failEdges = (fan: string): DiagramEdge[] => [
  { id: 'f-pay', from: fan, to: 'provider', both: true },
  { id: 'f-bk', from: fan, to: 'booking', both: true },
  { id: 'bk-db', from: 'booking', to: 'db' },
  { id: 'bk-pay', from: 'booking', to: 'provider', both: true },
  { id: 'wk-db', from: 'worker', to: 'db' },
  { id: 'wk-pay', from: 'worker', to: 'provider' },
];

const wrApi: DiagramNode = { ...api, x: 560, y: 100, w: 148, sublabel: 'checks the pass' };

const wrEdges: DiagramEdge[] = [
  { id: 'a-wr', from: 'arjun', to: 'waiting', both: true },
  { id: 'wr-q', from: 'waiting', to: 'queue' },
  { id: 'a-api', from: 'arjun', to: 'api', curve: -70, both: true },
  { id: 'b-api', from: 'bot', to: 'api', both: true },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 9:59 am. Tickets for the cricket final go on sale at 10, and Kabir has the page open on his laptop and his phone. So do five lakh other fans. The stadium has 40,000 seats. At 10:00:00 every one of those fans taps Book at once.\n\nA minute later, some of them are staring at a spinner. Some got an error and refreshed, which made it worse. Two people paid for the same seat, and only one of them will get it. The rest of the year this system is quiet. Its whole job is the next ten minutes.\n\nThat’s what makes ticket booking a good design problem. The features are small: show the seats, keep some aside, take the money. The hard part is a crowd far bigger than the stock, all arriving in the same second. We’ll follow the [nine-step framework](lesson:system-design-framework).',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The booking counter on release day',
      text: 'Picture a single-screen cinema on the first day of a big film. A guard at the gate lets people into the hall a few at a time, and the rest wait outside in a line. Inside, a seating chart on the wall shows which seats are gone, though the clerk updates it only now and then.\n\nYou point at two seats. The clerk pencils your name on them in her register: "Kept for you for ten minutes. Pay at the cash window." If you come back with the money, she inks it in and prints your ticket. If you don’t, she rubs your name out and the seats go back on sale.',
    },
    {
      kind: 'table',
      caption: 'Each part of the counter has a partner in the design.',
      columns: ['At the cinema', 'In the booking system'],
      rows: [
        ['The guard and the line outside', 'The waiting room, letting fans in at a steady rate'],
        ['The chart on the wall', 'The seat map: cached, a little behind, never used to decide a sale'],
        ['The clerk’s register', 'The seat database, the one place that decides who gets a seat'],
        ['A name pencilled in for ten minutes', 'A hold with an expiry time'],
        ['The cash window', 'The payment provider'],
        ['Inking the name and printing the ticket', 'Confirming the booking'],
        ['Rubbing the name out', 'Releasing an expired hold'],
      ],
    },
    {
      kind: 'text',
      text: '**The chart can be out of date. The register can’t.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Seat map', meaning: 'The picture of a stand showing each seat as free, held or sold. Fans look at it while they choose.' },
        { term: 'Hold', meaning: 'A temporary claim on seats while one fan pays. Nobody else can take those seats until the hold ends.' },
        { term: 'Hold expiry', meaning: 'The moment a hold runs out. If the fan hasn’t paid by then, the seats go back on sale.' },
        { term: 'Double booking', meaning: 'Selling the same seat to two people. The one mistake this system must never make.' },
        { term: 'Waiting room', meaning: 'A queue in front of the site that lets people in at a rate the system can handle, and shows everyone else their place in line.' },
        { term: 'Webhook', meaning: 'A request the payment provider sends to our server to tell us a payment’s result.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Out of scope: resale between fans, season passes, dynamic pricing and printing tickets at the gate.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', 'Browse an event and see a **seat map** per stand, with prices.'],
        ['Functional', '**Hold** up to 6 seats in one go; the hold lasts **8 minutes**.'],
        ['Functional', '**Pay** for a hold through a payment provider; on success the hold becomes a **booking** with tickets.'],
        ['Functional', 'Unpaid holds **expire**, and their seats go back on sale.'],
        ['Correctness', 'A seat is **never sold twice**, and nobody pays for a seat they don’t get without being refunded.'],
        ['Consistency', 'Holds and bookings are **strongly consistent**: every decision sees the latest state. The seat map may lag by a second or two.'],
        ['Scale', 'Five lakh fans in the first ten minutes of a big sale; 40,000 seats.'],
        ['Fairness', 'Fans who arrive before the sale opens get an equal chance; nobody gains by refreshing or by running a script.'],
        ['Availability', 'Under a surge, fans wait in line instead of seeing errors.'],
      ],
    },
    {
      kind: 'think',
      question: 'Why do holds need strong consistency when the seat map doesn’t?',
      answer:
        'Because they fail in different ways. A stale map shows Meera a seat that was taken a second ago. She taps it, the hold fails, and she picks another: a small annoyance. A stale hold decision would let two people pay for B-15, and one of them turns up at the stadium with a ticket for a seat someone else is sitting in. The map only helps fans choose. The hold is the sale.',
    },
    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'These numbers are assumptions for this exercise, not facts about any real event or service. The method comes from [back-of-the-envelope estimation](lesson:back-of-the-envelope).',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Assumptions first, then the arithmetic. All results are rounded.',
      code: `Assumptions
  Seats              40,000
  Fans               5 lakh (500,000) in the first 10 minutes
  Seats per order    2.5 on average
  Seat map refresh   every 5 s per fan while choosing
  Admitted per min   3,000 fans (the waiting room's rate)
  Hold tries         about 2 per admitted fan
  Buy after entering about half of admitted fans

Orders      40,000 ÷ 2.5 = 16,000 orders, then sold out
Map reads   with no waiting room, every fan on the map:
            500,000 ÷ 5 s = 100,000 per second
Hold tries  with no waiting room, if everyone taps in minute one:
            500,000 ÷ 60 s ≈ 8,300 per second,
            on the same 40,000 rows; most must fail
With line   3,000 fans × ~2 tries ÷ 60 s = 100 holds per second
Sale time   16,000 orders ÷ (3,000 × 50%) per min ≈ 11 minutes
Map size    40,000 seats × ~20 B ≈ 800 KB for the whole ground,
            ~40 KB for one stand of 2,000 seats`,
    },
    {
      kind: 'list',
      items: [
        '**Reads dwarf writes.** If every fan had the map open at once, that’s a hundred thousand reads a second, and they must never reach the database. A map that’s a second old is fine, so it can be cached.',
        '**The writes are few but fight over the same rows.** Only 16,000 orders can ever succeed. Without a line, about 8,300 hold attempts a second would pile onto the same 40,000 rows, and almost all of them would be wasted work.',
        '**Let people in at the rate you can sell.** At 3,000 fans a minute, holds drop to about 100 a second, which one database primary handles easily. The sale still ends in about 11 minutes.',
      ],
    },
    {
      kind: 'text',
      text: '**A ticket sale is a few thousand writes hiding behind a lakh of reads and a crowd.**',
    },
    { kind: 'heading', text: 'API' },
    {
      kind: 'text',
      text: 'Fans mostly read the map and make one or two holds, so plain REST fits ([APIs](lesson:apis-rest-graphql-grpc)). Every call except the webhook carries the waiting-room pass.',
    },
    {
      kind: 'table',
      columns: ['Endpoint', 'Purpose'],
      rows: [
        ['`GET /v1/events/77/seatmap?stand=B`', 'The seat map for one stand. Cacheable for a second or two.'],
        ['`POST /v1/events/77/holds`', 'Hold a list of seats. Returns `201` with the hold and its expiry, or `409 Conflict` if any seat is taken.'],
        ['`POST /v1/holds/{holdId}/payment`', 'Start paying for a hold. Returns the provider’s payment page URL.'],
        ['`GET /v1/holds/{holdId}`', 'The hold’s status: held, paying, confirmed, expired. The app checks this after payment.'],
        ['`DELETE /v1/holds/{holdId}`', 'Give the seats back early.'],
        ['`POST /v1/webhooks/payments`', 'Called by the payment provider with a payment’s result. Signed by the provider, not by a fan.'],
      ],
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'Holding two seats. The idempotency key makes a retried tap safe.',
      code: `POST /v1/events/77/holds HTTP/1.1
Host: api.tickets.example
Authorization: Bearer <session>
X-Queue-Pass: <signed pass from the waiting room>
Idempotency-Key: 3b8f6c1e-52a4-4d0e-8f7a-91c2d4e6a0b5
Content-Type: application/json

{ "seats": ["B-14", "B-15"] }

HTTP/1.1 201 Created
Content-Type: application/json

{ "holdId": "h_81", "seats": ["B-14", "B-15"],
  "amountPaise": 300000, "expiresAt": "2027-01-15T10:15:30+05:30" }`,
    },
    {
      kind: 'text',
      text: 'Two details matter here. The price comes back from the server, ₹3,000 as 300000 paise: the app never tells the server what to charge. And the `Idempotency-Key` is made by the app once per tap. If Kabir’s phone loses the response and retries, the server finds the key and returns the same hold instead of trying to hold the seats a second time ([idempotency keys](lesson:delivery-guarantees-and-idempotency)).',
    },
    { kind: 'heading', text: 'Data model' },
    {
      kind: 'code',
      language: 'sql',
      caption: 'PostgreSQL. One row per seat per event; a hold and a booking are rows of their own.',
      code: `CREATE TABLE seats (
  event_id    BIGINT,
  seat_id     TEXT,                 -- 'B-14'
  stand       TEXT        NOT NULL,
  price_paise BIGINT      NOT NULL, -- 150000 = ₹1,500
  status      TEXT        NOT NULL DEFAULT 'AVAILABLE',
                                    -- AVAILABLE, HELD, PAYING, SOLD
  hold_id     TEXT,
  held_until  TIMESTAMPTZ,
  version     BIGINT      NOT NULL DEFAULT 0,
  PRIMARY KEY (event_id, seat_id)
);

CREATE TABLE holds (
  hold_id         TEXT PRIMARY KEY,
  event_id        BIGINT      NOT NULL,
  user_id         BIGINT      NOT NULL,
  status          TEXT        NOT NULL, -- HELD, PAYING, CONFIRMED,
                                        -- EXPIRED, RELEASED
  amount_paise    BIGINT      NOT NULL,
  expires_at      TIMESTAMPTZ NOT NULL,
  paying_since    TIMESTAMPTZ,          -- set when payment starts
  idempotency_key TEXT        UNIQUE
);

CREATE TABLE bookings (
  booking_id  TEXT PRIMARY KEY,
  hold_id     TEXT UNIQUE NOT NULL,   -- one booking per hold
  payment_id  TEXT UNIQUE NOT NULL,   -- one booking per payment
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);`,
    },
    {
      kind: 'text',
      text: 'Why a relational database? Holding two seats means changing two rows together or not at all, and that’s exactly what a [transaction](lesson:transactions-and-acid) gives us. The data is small, 40,000 rows per match, and the write rate behind the waiting room is about 100 a second. One primary handles that, with a standby replica for failover ([replication](lesson:database-replication)).\n\nThe `UNIQUE` columns are safety nets. A hold can turn into only one booking, and one payment can confirm only one booking, however many times a confirmation is retried.',
    },
    { kind: 'heading', text: 'Architecture, built up step by step' },
    {
      kind: 'text',
      text: 'We start with the smallest design that sells a ticket, then add one piece at a time. Each piece answers a number or a requirement from above.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the ticket booking system',
        width: 800,
        height: 470,
        nodes: [
          fans,
          { ...waiting, hidden: true },
          api,
          { ...cache, hidden: true },
          booking,
          db,
          { ...worker, hidden: true },
          { ...provider, hidden: true },
        ],
        edges: archEdges,
        groups: [ourServers],
        steps: [
          {
            title: 'Start with the minimum',
            caption:
              'Fans talk to stateless API servers. A booking service owns every change to seat state, and one database holds a row per seat. On a quiet Tuesday this already works.',
            hide: ['f-wr', 'wr-api'],
            focus: ['fans', 'api', 'booking', 'db'],
            activeEdges: ['f-api', 'api-bk', 'bk-db'],
          },
          {
            title: 'Cache the seat map',
            caption:
              'A hundred thousand map reads a second would flatten the database. The map is rebuilt from the database every second into a cache, one entry per stand, and the API servers read only the cache.',
            show: ['cache'],
            focus: ['api', 'cache', 'db'],
            activeEdges: ['api-cache', 'db-cache'],
            nodeState: { cache: { badge: '~1 s behind' } },
          },
          {
            title: 'Holds go to one primary',
            caption:
              'A hold is a decision, so it must see the latest state. The booking service changes seat rows with a conditional update on the database primary, never through the cache.',
            focus: ['booking', 'db'],
            activeEdges: ['api-bk', 'bk-db'],
            nodeState: { db: { badge: 'decides holds' } },
          },
          {
            title: 'Add a payment provider',
            caption:
              'The fan pays on the provider’s page, so card details never reach our servers. The provider reports the result to the booking service through a signed webhook.',
            show: ['provider'],
            focus: ['fans', 'provider', 'booking'],
            activeEdges: ['f-pay', 'bk-pay'],
          },
          {
            title: 'Add an expiry worker',
            caption:
              'Holds that run out must show as free again. A worker sweeps expired holds every few seconds. For a hold that was mid-payment, it asks the provider first, so a paid fan never loses a seat.',
            show: ['worker'],
            focus: ['worker', 'db', 'provider'],
            activeEdges: ['wk-db', 'wk-pay'],
          },
          {
            title: 'Put a waiting room in front',
            caption:
              'At 10:00 five lakh fans arrive at once. The waiting room holds them in a line and lets in about 3,000 a minute, each with a signed pass. The servers behind it see a steady stream instead of a wall.',
            show: ['waiting', 'f-wr', 'wr-api'],
            hide: ['f-api'],
            focus: ['fans', 'waiting', 'api'],
            activeEdges: ['f-wr', 'wr-api'],
            nodeState: { waiting: { tone: 'busy', badge: '3,000 / min' } },
          },
          {
            title: 'The complete design',
            caption:
              'Reads come from a cache that may be a second behind. Every seat decision goes to one database primary. The waiting room keeps the crowd at a pace the system can sell to.',
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Cache what fans look at. Send what they buy to one place.**',
    },
    { kind: 'heading', text: 'Key flow: two fans, one seat' },
    {
      kind: 'text',
      text: 'At 10:07, Kabir taps B-14 and B-15. A moment later Meera taps B-15, which her slightly old map still shows as free. The API servers just pass these requests along, so we leave them out of the picture.\n\nThe booking service doesn’t read the seats, decide in code, and then write. Another request could slip in between the read and the write. Instead, the check and the claim are one `UPDATE`, and its `WHERE` clause is the rule: the seat is free, or its hold has run out. [Transactions and ACID](lesson:transactions-and-acid) shows why this closes the gap.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One conditional update decides',
        width: 800,
        height: 330,
        nodes: [kabir, meera, raceBooking, raceDb],
        edges: raceEdges,
        steps: [
          {
            title: 'Kabir asks for two seats',
            caption: 'Kabir’s app sends a hold request for B-14 and B-15 with a fresh idempotency key. Meera hasn’t tapped yet.',
            focus: ['kabir', 'booking'],
            activeEdges: ['k-bk'],
            nodeState: { kabir: { tone: 'busy', badge: 'holding…' } },
            packets: [{ path: ['kabir', 'booking'], label: 'POST /holds' }],
            inspect: [{ label: 'Request body', content: '{ "seats": ["B-14", "B-15"] }' }],
          },
          {
            title: 'Claim both seats in one statement',
            caption:
              'Inside a transaction, one `UPDATE` claims both seats, but only rows that are free or whose hold has expired. The database locks each row it changes until the transaction ends.',
            focus: ['booking', 'db'],
            activeEdges: ['bk-db'],
            packets: [{ path: ['booking', 'db'], label: 'UPDATE seats' }],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'BEGIN;',
                  "UPDATE seats SET status = 'HELD', hold_id = 'h_81',",
                  "  held_until = now() + interval '8 minutes',",
                  '  version = version + 1',
                  "WHERE event_id = 77 AND seat_id IN ('B-14','B-15')",
                  "  AND (status = 'AVAILABLE'",
                  "       OR (status = 'HELD' AND held_until < now()));",
                ),
              },
            ],
          },
          {
            title: 'Two rows changed: both seats are Kabir’s',
            caption:
              'The database reports `UPDATE 2`, one row per seat asked for. The service inserts the hold row and commits. If only one row had changed, it would roll back, so a fan never gets half an order.',
            focus: ['booking', 'db'],
            activeEdges: ['bk-db'],
            nodeState: { db: { tone: 'ok', badge: 'B-14, B-15 held' } },
            packets: [{ path: ['db', 'booking'], label: 'UPDATE 2', tone: 'data' }],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  '-- UPDATE 2: both rows matched',
                  'INSERT INTO holds (hold_id, event_id, user_id,',
                  '  status, amount_paise, expires_at, idempotency_key)',
                  "VALUES ('h_81', 77, 5012, 'HELD', 300000,",
                  "  now() + interval '8 minutes', '3b8f6c1e-…');",
                  'COMMIT;',
                ),
              },
            ],
          },
          {
            title: 'Kabir has eight minutes',
            caption: 'The service answers `201 Created` with the hold, the price and the time it runs out. Kabir’s app starts a countdown.',
            focus: ['kabir', 'booking'],
            activeEdges: ['k-bk'],
            nodeState: { kabir: { tone: 'ok', badge: 'held to 10:15' } },
            packets: [{ path: ['booking', 'kabir'], label: '201 h_81', tone: 'response' }],
            inspect: [
              {
                label: 'HTTP response',
                content: lines(
                  'HTTP/1.1 201 Created',
                  '',
                  '{ "holdId": "h_81", "amountPaise": 300000,',
                  '  "expiresAt": "2027-01-15T10:15:30+05:30" }',
                ),
              },
            ],
          },
          {
            title: 'Meera asks for B-15',
            caption: 'Meera’s map was drawn a second before Kabir’s hold, so B-15 still looks free to her. She taps it.',
            focus: ['meera', 'booking'],
            activeEdges: ['m-bk'],
            nodeState: { meera: { tone: 'busy', badge: 'holding…' }, db: { badge: 'B-15 held' } },
            packets: [{ path: ['meera', 'booking'], label: 'POST /holds' }],
            inspect: [{ label: 'Request body', content: '{ "seats": ["B-15"] }' }],
          },
          {
            title: 'The same rule, zero rows',
            caption:
              'The service sends the same `UPDATE` for B-15. The row is `HELD` until 10:15:30, so the `WHERE` clause doesn’t match it. The database reports `UPDATE 0` and the service rolls back.',
            focus: ['booking', 'db'],
            activeEdges: ['bk-db'],
            nodeState: { db: { badge: 'B-15 held' } },
            packets: [
              { path: ['booking', 'db'], label: 'UPDATE seats' },
              { path: ['db', 'booking'], label: 'UPDATE 0', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Row as it stands',
                content: lines(
                  "seat_id     'B-15'",
                  "status      'HELD'",
                  "hold_id     'h_81'",
                  "held_until  '2027-01-15 10:15:30+05:30'",
                  '-- no match, so UPDATE 0, then ROLLBACK',
                ),
              },
            ],
          },
          {
            title: 'Meera gets a clear answer',
            caption:
              'The service answers `409 Conflict` and names the seat that’s gone. Meera’s app refreshes the map and she picks B-21. One seat, one winner, and the loser found out in milliseconds.',
            focus: ['meera', 'booking'],
            activeEdges: ['m-bk'],
            nodeState: { meera: { tone: 'warn', badge: '409: B-15 taken' }, db: { tone: 'ok', badge: 'B-15 held' } },
            packets: [{ path: ['booking', 'meera'], label: '409 Conflict', tone: 'error' }],
            inspect: [
              {
                label: 'HTTP response',
                content: lines(
                  'HTTP/1.1 409 Conflict',
                  '',
                  '{ "error": "seats_unavailable", "seats": ["B-15"] }',
                ),
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'If Meera’s update had arrived while Kabir’s transaction was still open, it would have waited for his row lock. In PostgreSQL’s default isolation level, it then checks its `WHERE` clause again against the row Kabir committed, sees `HELD`, and changes nothing. The same answer, a few milliseconds later.\n\nThis is one of three standard tools. The other two are locking rows first with `SELECT … FOR UPDATE`, which the PostgreSQL manual says "prevents them from being locked, modified or deleted by other transactions until the current transaction ends", and a version check (`WHERE version = 4`). The [Movie Ticket Booking](lesson:low-level-design/project-movie-ticket-booking) project walks through all three, plus a unique constraint as the last line of defense.\n\n**Put the rule in the `WHERE` clause, and the database can’t sell a seat twice.**',
    },
    {
      kind: 'think',
      question: 'Why not keep holds in Redis with `SET seat:B-15 h_81 NX EX 480`, and skip the database row until payment?',
      answer:
        '`NX` sets the key only if it doesn’t exist, and `EX 480` makes it vanish after 8 minutes, so it does work as a hold for one seat. Many systems use exactly this. The costs: holding several seats together needs a script so it stays all-or-nothing, and the hold now lives in a different store from the sale. A cache node that restarts or fails over can forget a hold, and the seat looks free again. With only about 100 holds a second behind the waiting room, the database can do it, and one source of truth is simpler. At far higher rates, Redis holds in front of the database are a reasonable trade.',
    },
    { kind: 'heading', text: 'Key flow: paying for a hold' },
    {
      kind: 'text',
      text: 'Paying takes a minute or two: an OTP from the bank, a UPI app, a slow network. That’s far too long to keep a database transaction open. So we never hold a lock while the money moves. Instead, the hold moves to a state called `PAYING`, and the seats with it. Plain expiry no longer applies to a `PAYING` seat. Only a confirmed result from the provider, or the worker after checking with the provider, can move it on.\n\nThe provider in these diagrams is a made-up, generic one. Real providers name their endpoints and fields differently, but the steps are the same.\n\n**Never hold a lock while you wait for money. Use a state instead.**',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From hold to booking',
        width: 800,
        height: 380,
        nodes: [payKabir, payBooking, payDb, payProvider],
        edges: payEdges.filter((e) => !['wk-db', 'wk-pay'].includes(e.id)),
        steps: [
          {
            title: 'Kabir taps Pay',
            caption: 'At 10:09 Kabir has chosen his seats and taps Pay. The app asks the booking service to start a payment for hold `h_81`.',
            focus: ['kabir', 'booking'],
            activeEdges: ['k-bk'],
            nodeState: { kabir: { tone: 'busy', badge: 'paying…' } },
            packets: [{ path: ['kabir', 'booking'], label: 'POST /payment' }],
          },
          {
            title: 'The hold moves to PAYING',
            caption:
              'In one short transaction, the hold and its seats move from `HELD` to `PAYING`, but only if the hold is still alive and both seats are still under it. From now on, the expiry clock alone can’t free these seats.',
            focus: ['booking', 'db'],
            activeEdges: ['bk-db'],
            nodeState: { db: { tone: 'busy', badge: 'h_81 PAYING' } },
            packets: [
              { path: ['booking', 'db'], label: 'UPDATE holds' },
              { path: ['db', 'booking'], label: 'UPDATE 1', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'BEGIN;',
                  "UPDATE holds SET status = 'PAYING',",
                  '  paying_since = now()',
                  "WHERE hold_id = 'h_81' AND status = 'HELD'",
                  '  AND expires_at > now();      -- UPDATE 1',
                  "UPDATE seats SET status = 'PAYING'",
                  "WHERE hold_id = 'h_81' AND status = 'HELD';",
                  '-- UPDATE 2: both seats. Fewer means ROLLBACK',
                  'COMMIT;',
                ),
              },
            ],
          },
          {
            title: 'Create the payment at the provider',
            caption:
              'The booking service asks the provider for a payment of 300000 paise. Its idempotency key is the hold id, so a retried call can never create a second payment for the same hold.',
            focus: ['booking', 'provider'],
            activeEdges: ['bk-pay'],
            packets: [
              { path: ['booking', 'provider'], label: 'create payment' },
              { path: ['provider', 'booking'], label: 'pay_5Qx + URL', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'HTTP request (simplified)',
                content: lines(
                  'POST /v1/payments HTTP/1.1',
                  'Host: api.provider.example',
                  'Idempotency-Key: hold-h_81',
                  '',
                  '{ "amount": 300000, "currency": "INR",',
                  '  "reference": "h_81",',
                  '  "returnUrl": "https://tickets.example/h/h_81" }',
                ),
              },
            ],
          },
          {
            title: 'Send Kabir to the payment page',
            caption: 'The booking service answers with the provider’s page URL, and Kabir’s app opens it. Card numbers are typed on that page and UPI PINs in the fan’s UPI app, never into ours.',
            focus: ['booking', 'kabir'],
            activeEdges: ['k-bk'],
            nodeState: { kabir: { tone: 'busy', badge: 'on pay page' } },
            packets: [{ path: ['booking', 'kabir'], label: '200 payment URL', tone: 'response' }],
          },
          {
            title: 'Kabir pays',
            caption: 'Kabir approves ₹3,000 in his UPI app. The provider collects the money and shows him a "payment successful" page.',
            focus: ['kabir', 'provider'],
            activeEdges: ['k-pay'],
            nodeState: { provider: { tone: 'ok', badge: 'paid ₹3,000' } },
            packets: [
              { path: ['kabir', 'provider'], label: 'approve ₹3,000' },
              { path: ['provider', 'kabir'], label: 'success page', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The provider calls our webhook',
            caption:
              'The provider sends a signed `payment.succeeded` event to the booking service. Only this signed message counts as proof of payment. A redirect from Kabir’s browser could be faked.',
            focus: ['provider', 'booking'],
            activeEdges: ['bk-pay'],
            packets: [{ path: ['provider', 'booking'], label: 'payment.succeeded', tone: 'event' }],
            inspect: [
              {
                label: 'Webhook body (simplified)',
                content: lines(
                  '{ "id": "evt_71c", "type": "payment.succeeded",',
                  '  "data": { "payment": "pay_5Qx",',
                  '            "reference": "h_81",',
                  '            "amount": 300000, "currency": "INR" } }',
                ),
              },
            ],
          },
          {
            title: 'Confirm in one transaction',
            caption:
              'After checking the signature and that the amount matches the hold, the service inserts the booking, sells the seats and confirms the hold, all in one transaction. Each update names the state it expects.',
            focus: ['booking', 'db'],
            activeEdges: ['bk-db'],
            nodeState: { db: { tone: 'ok', badge: 'B-14, B-15 SOLD' } },
            packets: [
              { path: ['booking', 'db'], label: 'confirm', tone: 'data' },
              { path: ['db', 'booking'], label: 'COMMIT', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'BEGIN;',
                  'INSERT INTO bookings (booking_id, hold_id, payment_id)',
                  "VALUES ('bk_403', 'h_81', 'pay_5Qx');",
                  "UPDATE seats SET status = 'SOLD'",
                  "WHERE hold_id = 'h_81' AND status = 'PAYING';",
                  '-- UPDATE 2: both seats. Fewer means ROLLBACK',
                  "UPDATE holds SET status = 'CONFIRMED'",
                  "WHERE hold_id = 'h_81' AND status = 'PAYING';",
                  'COMMIT;',
                ),
              },
            ],
          },
          {
            title: 'Acknowledge the webhook',
            caption: 'Only after the commit does the service answer `200 OK`. If it answered first and then crashed, the provider would think we knew, and nobody would retry.',
            focus: ['booking', 'provider'],
            activeEdges: ['bk-pay'],
            packets: [{ path: ['booking', 'provider'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'Kabir sees his tickets',
            caption: 'The provider’s page sends Kabir back to our app, which asks for the hold’s status and gets `CONFIRMED` with two tickets. Hold, pay, confirm: the seats were his the whole time.',
            focus: ['kabir', 'booking'],
            activeEdges: ['k-bk'],
            nodeState: { kabir: { tone: 'ok', badge: 'booked' } },
            packets: [
              { path: ['kabir', 'booking'], label: 'GET /holds/h_81' },
              { path: ['booking', 'kabir'], label: 'CONFIRMED', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice the order of the last steps. The webhook is the proof, the commit makes it true, and only then do we say `200`. Kabir’s app might come back before the webhook has arrived. Then it shows "Confirming your booking…" and checks again every couple of seconds.',
    },
    { kind: 'heading', text: 'Key flow: paid, but the confirmation failed' },
    {
      kind: 'text',
      text: 'Now the case that worries every ticketing team. Neha’s money has gone through, but our side stumbles before it records the booking. Maybe the database primary is failing over to its standby. What stops her from losing both the money and the seat?',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The provider keeps asking until we say yes',
        width: 800,
        height: 380,
        nodes: [neha, payBooking, payDb, payProvider],
        edges: failEdges('neha').filter((e) => !['wk-db', 'wk-pay'].includes(e.id)),
        steps: [
          {
            title: 'Neha pays',
            caption: 'Neha’s hold `h_90` on seat C-3 is `PAYING`. She approves ₹1,500 on the provider’s page, and the money is collected.',
            focus: ['neha', 'provider'],
            activeEdges: ['f-pay'],
            nodeState: { provider: { tone: 'ok', badge: 'paid ₹1,500' }, db: { badge: 'C-3 PAYING' } },
            packets: [
              { path: ['neha', 'provider'], label: 'approve ₹1,500' },
              { path: ['provider', 'neha'], label: 'success page', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The webhook arrives',
            caption: 'The provider sends `payment.succeeded` for `h_90`, exactly as it did for Kabir.',
            focus: ['provider', 'booking'],
            activeEdges: ['bk-pay'],
            packets: [{ path: ['provider', 'booking'], label: 'payment.succeeded', tone: 'event' }],
            inspect: [{ label: 'Webhook (simplified)', content: '{ "id": "evt_88a", "type": "payment.succeeded",\n  "data": { "payment": "pay_7Lm", "reference": "h_90" } }' }],
          },
          {
            title: 'The database doesn’t answer',
            caption: 'The database primary is in the middle of failing over to its standby. The confirm transaction times out and nothing is committed.',
            focus: ['booking', 'db'],
            activeEdges: ['bk-db'],
            nodeState: { db: { tone: 'error', badge: 'failing over' } },
            packets: [
              { path: ['booking', 'db'], label: 'confirm', tone: 'data' },
              { path: ['db', 'booking'], label: 'timeout', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Say "not yet" to the provider',
            caption:
              'The service answers the webhook with `500`. That’s the honest answer: we haven’t recorded it. The seat is still `PAYING`, so nobody else can take it while this gets sorted out.',
            focus: ['booking', 'provider'],
            activeEdges: ['bk-pay'],
            nodeState: { db: { tone: 'error', badge: 'failing over' }, neha: { tone: 'busy', badge: 'confirming…' } },
            packets: [{ path: ['booking', 'provider'], label: '500', tone: 'error' }],
          },
          {
            title: 'The provider tries again',
            caption: 'Providers retry webhooks that didn’t get a `2xx`, waiting longer between attempts. A minute later the same event arrives again. The database has finished failing over.',
            focus: ['provider', 'booking'],
            activeEdges: ['bk-pay'],
            nodeState: { db: { tone: 'ok', badge: 'C-3 PAYING' } },
            packets: [{ path: ['provider', 'booking'], label: 'evt_88a (retry)', tone: 'event' }],
          },
          {
            title: 'This time it commits',
            caption: 'The confirm transaction goes through: C-3 is sold and booking `bk_517` exists, recorded against payment `pay_7Lm`.',
            focus: ['booking', 'db'],
            activeEdges: ['bk-db'],
            nodeState: { db: { tone: 'ok', badge: 'C-3 SOLD' } },
            packets: [
              { path: ['booking', 'db'], label: 'confirm', tone: 'data' },
              { path: ['db', 'booking'], label: 'COMMIT', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Acknowledge, and Neha sees her ticket',
            caption: 'Now the service answers the provider with `200`, and the retries stop. Neha’s app, which has been checking every couple of seconds, gets `CONFIRMED`.',
            focus: ['booking', 'provider', 'neha'],
            activeEdges: ['bk-pay', 'f-bk'],
            nodeState: { db: { tone: 'ok', badge: 'C-3 SOLD' }, neha: { tone: 'ok', badge: 'booked' } },
            packets: [
              { path: ['booking', 'provider'], label: '200 OK', tone: 'response' },
              { path: ['booking', 'neha'], label: 'CONFIRMED', tone: 'response' },
            ],
          },
          {
            title: 'A duplicate is harmless',
            caption:
              'Webhooks can arrive more than once. If `evt_88a` comes again, the confirm transaction’s first step, inserting a booking for `pay_7Lm`, breaks the `UNIQUE` rule. The service sees it’s already done, rolls back and just answers `200`. Paid once, booked once.',
            focus: ['provider', 'booking', 'db'],
            activeEdges: ['bk-pay', 'bk-db'],
            nodeState: { db: { tone: 'ok', badge: 'C-3 SOLD' } },
            packets: [
              { path: ['provider', 'booking'], label: 'evt_88a (again)', tone: 'event' },
              { path: ['booking', 'provider'], label: '200 (no change)', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'INSERT INTO bookings (booking_id, hold_id, payment_id)',
                  "VALUES ('bk_518', 'h_90', 'pay_7Lm');",
                  '-- fails: h_90 and pay_7Lm are already booked',
                  '-- already confirmed: roll back, answer 200',
                ),
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Three things made this safe. The seat stayed `PAYING`, so it couldn’t be resold while we were unsure. The provider retried, because we refused to say `200` before we had committed. And the `UNIQUE` columns turned every repeat into a no-op. Stripe, for example, documents that it retries webhook deliveries in live mode "for up to three days with an exponential backoff", and that endpoints "might occasionally receive the same event more than once".\n\n**Say 200 only after you’ve written it down. Then let the provider’s retries do the rest.**',
    },
    {
      kind: 'think',
      question: 'What if our webhook endpoint is down for longer than the provider keeps retrying?',
      answer:
        'Then we can’t rely on webhooks alone. That’s why the expiry worker asks the provider directly before it releases any `PAYING` hold, as the next flow shows. A daily match against the provider’s list of payments catches anything both paths missed. The [payment system](lesson:design-payment-system) project calls this reconciliation.',
    },
    { kind: 'heading', text: 'Key flow: a payment that runs out of time' },
    {
      kind: 'text',
      text: 'Most holds end quietly. A fan who never taps Pay simply lets the 8 minutes run out: their seats are `HELD` with a `held_until` in the past, so the next fan’s conditional update can take them, and the worker tidies them up for the seat map.\n\nA fan who started paying and then vanished is harder. Did the money go through or not? Releasing the seat without asking could sell it twice. Keeping it forever wastes it. Our rule: a hold may stay `PAYING` for 10 minutes. After that, the worker asks the provider before it does anything.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Ask the provider before you let go',
        width: 800,
        height: 380,
        nodes: [rohan, payBooking, payDb, payProvider, payWorker],
        edges: failEdges('rohan').filter((e) => e.id !== 'f-pay'),
        steps: [
          {
            title: 'The worker sweeps',
            caption: 'At 10:30 the expiry worker looks for holds to clean up. It finds `h_93`, an unpaid hold past its 8 minutes, and `h_95`, Rohan’s, which has been `PAYING` since 10:20.',
            focus: ['worker', 'db'],
            activeEdges: ['wk-db'],
            packets: [
              { path: ['worker', 'db'], label: 'find expired', tone: 'data' },
              { path: ['db', 'worker'], label: 'h_93, h_95', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'SELECT hold_id, status FROM holds',
                  "WHERE (status = 'HELD' AND expires_at < now())",
                  "   OR (status = 'PAYING'",
                  "       AND paying_since < now() - interval '10 minutes')",
                  'LIMIT 500;',
                  '-- h_93 | HELD    h_95 | PAYING',
                ),
              },
            ],
          },
          {
            title: 'An unpaid hold goes straight back',
            caption: 'Nobody ever started paying for `h_93`, so there’s nothing to check. The worker frees its seats, but only those still `HELD` by it, and the next map rebuild shows them as free.',
            focus: ['worker', 'db'],
            activeEdges: ['wk-db'],
            nodeState: { db: { tone: 'ok', badge: 'h_93 released' } },
            packets: [
              { path: ['worker', 'db'], label: 'UPDATE seats', tone: 'data' },
              { path: ['db', 'worker'], label: 'UPDATE 2', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  "UPDATE seats SET status = 'AVAILABLE',",
                  '  hold_id = NULL, held_until = NULL',
                  "WHERE hold_id = 'h_93' AND status = 'HELD';",
                ),
              },
            ],
          },
          {
            title: 'Ask about Rohan’s payment',
            caption: 'For `h_95` the worker asks the provider for the payment it created with that reference. The answer: started, never completed.',
            focus: ['worker', 'provider'],
            activeEdges: ['wk-pay'],
            nodeState: { provider: { badge: 'not paid' } },
            packets: [
              { path: ['worker', 'provider'], label: 'status of h_95?' },
              { path: ['provider', 'worker'], label: 'not paid', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Cancel the attempt first',
            caption: 'Before freeing the seat, the worker asks the provider to cancel the unfinished payment, so Rohan can’t complete it later. If the cancel fails because the payment is going through right now, the worker leaves the hold alone and asks again next time.',
            focus: ['worker', 'provider'],
            activeEdges: ['wk-pay'],
            nodeState: { provider: { badge: 'canceled' } },
            packets: [
              { path: ['worker', 'provider'], label: 'cancel' },
              { path: ['provider', 'worker'], label: 'canceled', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Now release D-8',
            caption: 'The worker frees seat D-8 and marks the hold `EXPIRED`, in one transaction. A minute later Imran holds D-8 and pays for it.',
            focus: ['worker', 'db'],
            activeEdges: ['wk-db'],
            nodeState: { db: { tone: 'ok', badge: 'h_95 EXPIRED' } },
            packets: [
              { path: ['worker', 'db'], label: 'release h_95', tone: 'data' },
              { path: ['db', 'worker'], label: 'COMMIT', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'BEGIN;',
                  "UPDATE seats SET status = 'AVAILABLE',",
                  '  hold_id = NULL, held_until = NULL',
                  "WHERE hold_id = 'h_95' AND status = 'PAYING';",
                  "UPDATE holds SET status = 'EXPIRED'",
                  "WHERE hold_id = 'h_95' AND status = 'PAYING';",
                  'COMMIT;',
                ),
              },
            ],
          },
          {
            title: 'The rare late success',
            caption: 'Now the case we hope never happens: an hour later, the provider reports that Rohan’s ₹1,500 went through after all. A slow bank reply or a bug on either side could cause it, so we plan for it. `payment.succeeded` arrives for `h_95`.',
            focus: ['provider', 'booking'],
            activeEdges: ['bk-pay'],
            nodeState: { provider: { tone: 'warn', badge: 'paid late' } },
            packets: [{ path: ['provider', 'booking'], label: 'payment.succeeded', tone: 'event' }],
          },
          {
            title: 'The seat is gone',
            caption: 'The confirm transaction inserts a booking, then finds no seats `PAYING` under `h_95`: D-8 now belongs to Imran. Zero rows, so the service rolls back, booking and all. It will not take a seat from someone who paid on time.',
            focus: ['booking', 'db'],
            activeEdges: ['bk-db'],
            nodeState: { db: { badge: 'D-8 SOLD (Imran)' } },
            packets: [
              { path: ['booking', 'db'], label: 'confirm', tone: 'data' },
              { path: ['db', 'booking'], label: 'UPDATE 0', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Refund automatically',
            caption: 'The service asks the provider to refund the full ₹1,500, with the idempotency key `refund-h_95` so a retry can’t refund twice. Then it answers the webhook with `200`.',
            focus: ['booking', 'provider'],
            activeEdges: ['bk-pay'],
            nodeState: { provider: { tone: 'ok', badge: 'refunded' } },
            packets: [
              { path: ['booking', 'provider'], label: 'refund 150000' },
              { path: ['provider', 'booking'], label: 'refund ok', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Rohan hears what happened',
            caption: 'Rohan gets a message: the hold ran out, the seat was sold, and his ₹1,500 is on its way back. Annoying, but nobody paid for a seat they didn’t get.',
            focus: ['booking', 'rohan'],
            activeEdges: ['f-bk'],
            nodeState: { rohan: { tone: 'warn', badge: 'refund sent' } },
            packets: [{ path: ['booking', 'rohan'], label: 'refund notice', tone: 'event' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'If the provider had said Rohan’s payment succeeded, the worker would confirm the booking exactly as the webhook does, with the same transaction. The worker finds stuck payments by the `paying_since` column, set when the hold moved to `PAYING`. Every update also repeats the status it expects (`AND status = \'PAYING\'`), so the worker and a webhook racing over the same hold can’t both win. Whichever commits first changes the row, and the other one updates zero rows and backs off.\n\n**When you don’t know if the money moved, ask. When the seat is already gone, give the money back.**',
    },
    { kind: 'heading', text: 'The waiting room: protection and fairness' },
    {
      kind: 'text',
      text: 'Without a line, 10:00 is a stampede. Servers slow down, fans see errors and refresh, and every refresh adds more load. The fans who win are the ones with the fastest connection or the cleverest script.\n\nA waiting room fixes both problems. It sits at the edge, in front of everything else, and serves only a light page that shows your place. It lets fans through at a rate the booking system can actually sell to, here 3,000 a minute. If the system starts to struggle, it lets fewer in. That idea, refusing or delaying work early instead of failing late, is covered in [backpressure and load shedding](lesson:backpressure-and-load-shedding).\n\nFairness is a choice we make. Fans who arrive before 10:00 are shuffled into a random order when the sale opens, so opening the page at 9:00 gives no advantage over 9:59. Fans who arrive after 10:00 join the back in arrival order. One place per logged-in account stops fifty open tabs from buying fifty chances.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'In line, then through the door',
        width: 800,
        height: 340,
        nodes: [arjun, bot, wrRoom, queueStore, wrApi],
        edges: wrEdges,
        steps: [
          {
            title: 'Arjun arrives early',
            caption: 'At 9:58 Arjun opens the ticket page. Instead of the booking site, the waiting room answers with a light page: "The sale opens at 10:00. Keep this page open."',
            focus: ['arjun', 'waiting'],
            activeEdges: ['a-wr'],
            nodeState: { arjun: { tone: 'busy', badge: 'in line' } },
            packets: [
              { path: ['arjun', 'waiting'], label: 'GET /events/77' },
              { path: ['waiting', 'arjun'], label: 'queue page', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'One place per account',
            caption: 'The waiting room records Arjun’s account in the queue store. If he opens a second tab, it finds the same entry, so he still has one place.',
            focus: ['waiting', 'queue'],
            activeEdges: ['wr-q'],
            packets: [{ path: ['waiting', 'queue'], label: 'join u_5530', tone: 'data' }],
            inspect: [{ label: 'Queue store', content: 'early:77  { u_5530, u_1187, u_9021, ... }   (4.1 lakh)' }],
          },
          {
            title: 'At 10:00, shuffle the early crowd',
            caption: 'When the sale opens, everyone who arrived early is put in a random order. Arjun lands at position 20,912. Anyone arriving from now on is added at the back, in order.',
            focus: ['waiting', 'queue'],
            activeEdges: ['wr-q'],
            nodeState: { queue: { tone: 'busy', badge: 'shuffled' } },
            packets: [{ path: ['waiting', 'queue'], label: 'assign positions', tone: 'data' }],
            inspect: [
              {
                label: 'Queue store',
                content: lines(
                  'position:77:u_5530   20912',
                  'admitted:77          0       (rises 3,000 a minute)',
                ),
              },
            ],
          },
          {
            title: 'Arjun watches the line move',
            caption: 'His page asks for progress every 20 seconds. 20,912 places at 3,000 a minute is about 7 minutes, so the page says so. These checks are tiny and never reach the booking system.',
            focus: ['arjun', 'waiting'],
            activeEdges: ['a-wr'],
            nodeState: { arjun: { tone: 'busy', badge: '~7 min' } },
            packets: [
              { path: ['arjun', 'waiting'], label: 'my position?' },
              { path: ['waiting', 'arjun'], label: '20,912 (7 min)', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'His turn: a signed pass',
            caption: 'At 10:07 the admitted count passes 20,912. The waiting room gives Arjun a pass: his user id and an expiry, signed with a key the API servers also have. Nobody can forge one or stretch its time.',
            focus: ['waiting', 'arjun'],
            activeEdges: ['a-wr'],
            nodeState: { arjun: { tone: 'ok', badge: 'pass to 10:27' } },
            packets: [{ path: ['waiting', 'arjun'], label: 'signed pass', tone: 'response' }],
            inspect: [
              {
                label: 'Pass (signed, HMAC-SHA256)',
                content: lines(
                  '{ "sub": "u_5530", "event": 77,',
                  '  "exp": "2027-01-15T10:27:00+05:30" }',
                ),
              },
            ],
          },
          {
            title: 'Through the door',
            caption: 'Arjun’s app loads the seat map with the pass. The API servers check the signature, the expiry and that the pass belongs to the logged-in user, all without a database call, and serve the map.',
            focus: ['arjun', 'api'],
            activeEdges: ['a-api'],
            nodeState: { arjun: { tone: 'ok', badge: 'choosing seats' } },
            packets: [
              { path: ['arjun', 'api'], label: 'GET seatmap + pass' },
              { path: ['api', 'arjun'], label: '200 seat map', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'No pass, no entry',
            caption: 'A script that skips the line and calls the hold API directly has no valid pass. The API servers refuse it before any booking code runs. The line is the only way in.',
            focus: ['bot', 'api'],
            activeEdges: ['b-api'],
            nodeState: { bot: { tone: 'error', badge: '403' } },
            packets: [
              { path: ['bot', 'api'], label: 'POST /holds' },
              { path: ['api', 'bot'], label: '403 join the line', tone: 'error', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'You don’t have to build this yourself. [Cloudflare Waiting Room](https://developers.cloudflare.com/waiting-room/), for example, lets you "route excess users of your website to a customized waiting room". Its [queueing methods](https://developers.cloudflare.com/waiting-room/reference/queueing-methods/) include first in, first out, which "orders visitors according to when they entered the waiting room", and a random method that picks visitors at random when spots open.',
    },
    {
      kind: 'text',
      text: '**A line you can see beats an error you can refresh.**',
    },
    {
      kind: 'think',
      question: 'Arjun’s pass is valid for 20 minutes, but he leaves after 2. Isn’t his slot wasted?',
      answer:
        'Partly, which is why the admission rate shouldn’t be a fixed number. A smarter waiting room counts active passes: a pass that has made no request for a few minutes, or whose fan has finished booking, stops counting, and one more fan is let in. That keeps the number of people inside steady instead of the number let in per minute.',
    },
    { kind: 'heading', text: 'Deep dives' },
    {
      kind: 'list',
      items: [
        '**Seat map caching.** Rebuild each stand’s map from a read replica once a second and store it in the cache. The API can also add `Cache-Control: public, max-age=1` so a [CDN](lesson:content-delivery-networks) absorbs most of the 100,000 reads a second. A seat that looks free but isn’t costs one `409`, never a double sale.',
        '**Deadlocks on multi-seat holds.** Two fans ask for the same pair, B-14 and B-15, at the same moment. If their updates lock the rows in opposite orders, each waits for the other. PostgreSQL detects this and aborts one, which the service retries or answers with `409`. Locking rows in seat order first (`SELECT … ORDER BY seat_id FOR UPDATE`) avoids it.',
        '**Best available instead of picking.** For the busiest stands, let fans ask for "2 seats in stand B" and have the service choose. Fewer fans fight over the same famous seats, so fewer holds fail.',
        '**Standing areas are counters.** A standing zone with 5,000 places has no seat rows. One conditional update does the job: `UPDATE zones SET sold = sold + 2 WHERE zone_id = 9 AND sold + 2 <= capacity`.',
        '**Many events at once.** Each match’s seats are independent, so events can be split across database [shards](lesson:sharding) by `event_id`. One very big event still lives on one primary, which the waiting room keeps comfortable.',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Seat map', 'Cached, about a second old', 'Read live from the database', 'Survives 100,000 reads a second. Some fans tap a seat that’s just gone and get a `409`.'],
        ['Holds', 'Conditional update on one database primary', 'Holds in Redis with expiry', 'One source of truth and all-or-nothing multi-seat holds. Caps the write rate, which the waiting room keeps low.'],
        ['Payment wait', 'A `PAYING` state, no lock held', 'Keep the transaction open', 'No locks held for minutes. Needs a worker that checks with the provider.'],
        ['Releasing stuck payments', 'Ask the provider, cancel, then release', 'Release when the timer runs out', 'Never sells a paid seat twice. Late successes still need an automatic refund.'],
        ['Crowd control', 'Waiting room with signed passes', 'Rate limiting with `429` errors', 'Fans see their place and nobody gains by refreshing. Adds a step and an outside component.'],
        ['Fairness at opening', 'Random order for early arrivals', 'First in, first out from the first visit', 'Turning up at 9:00 or 9:59 gives the same chance. Some fans feel cheated by a lottery.'],
      ],
    },
  ],
  takeaways: [
    'A ticket sale is a crowd much bigger than the stock, all arriving at once. A waiting room lets fans in at the rate the system can sell to, and gives everyone a fair place.',
    'The seat map is cached and may be a second old. Holds are decided by one conditional update on one database primary, so a seat is never sold twice.',
    'Put the rule in the `WHERE` clause: claim seats only if they’re free or their hold has run out, and check the row count.',
    'Never hold a lock while money moves. A `PAYING` state keeps the seat safe, and only the provider’s answer moves it on.',
    'Say `200` to a payment webhook only after the booking is committed. Retries plus `UNIQUE` columns make every repeat harmless.',
    'When a payment’s fate is unknown, ask the provider before releasing the seat. If the money arrives after the seat is gone, refund it automatically.',
  ],
  explainIt:
    'Five lakh fans want 40,000 seats at 10 am, so a waiting room admits 3,000 a minute with signed passes and shuffles early arrivals for fairness. The seat map is cached, and a stale map only costs a failed tap. Holds are one conditional update on one database primary, claiming seats only if they’re free or expired, so nothing sells twice. When a fan pays, the hold moves to a PAYING state instead of holding a lock. The provider’s signed webhook confirms the booking in one transaction, and I answer 200 only after the commit, so retries cover any failure and unique constraints make repeats harmless. A worker frees expired holds, asks the provider before releasing stuck payments, and late payments for resold seats are refunded.',
  references: [
    {
      title: 'Cloudflare Waiting Room',
      url: 'https://developers.cloudflare.com/waiting-room/',
      source: 'Cloudflare Docs',
      note: 'A hosted waiting room in front of an origin, with settings for how many users to let in. Intermediate.',
    },
    {
      title: 'Queueing method',
      url: 'https://developers.cloudflare.com/waiting-room/reference/queueing-methods/',
      source: 'Cloudflare Docs',
      note: 'First in, first out versus random admission, and when each feels fair. Beginner.',
    },
    {
      title: 'Explicit Locking',
      url: 'https://www.postgresql.org/docs/current/explicit-locking.html',
      source: 'PostgreSQL Documentation',
      note: 'Row locks, `SELECT … FOR UPDATE` and deadlock detection, straight from the manual. Reference level.',
    },
    {
      title: 'Receive Stripe events in your webhook endpoint',
      url: 'https://docs.stripe.com/webhooks',
      source: 'Stripe Docs',
      note: 'How a real provider signs, retries and sometimes repeats webhook events. Intermediate.',
    },
  ],
});
