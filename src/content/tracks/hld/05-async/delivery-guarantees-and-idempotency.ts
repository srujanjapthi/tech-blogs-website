import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagrams 1 and 2: payment worker ---------- */

const queue: DiagramNode = {
  id: 'queue',
  label: 'Queue',
  sublabel: 'payment-jobs',
  kind: 'queue',
  x: 120,
  y: 165,
  info: 'Holds `charge_order` messages. It redelivers any message that isn’t acknowledged in time, which gives at-least-once delivery: the courier who rings again.',
};

const workerA: DiagramNode = {
  id: 'worker-a',
  label: 'Worker A',
  sublabel: 'payments',
  kind: 'worker',
  x: 400,
  y: 70,
  info: 'Takes a charge job from the queue and asks the payment provider to charge the customer’s card.',
};

const workerB: DiagramNode = {
  id: 'worker-b',
  label: 'Worker B',
  sublabel: 'payments',
  kind: 'worker',
  x: 400,
  y: 260,
  info: 'An identical worker reading from the same queue.',
};

const provider: DiagramNode = {
  id: 'provider',
  label: 'Payment provider',
  sublabel: 'charges cards',
  kind: 'service',
  x: 670,
  y: 165,
  w: 176,
  info: 'An external payment API. Every successful call to its charge endpoint moves real money.',
};

const workerEdges: DiagramEdge[] = [
  { id: 'q-a', from: 'queue', to: 'worker-a' },
  { id: 'q-b', from: 'queue', to: 'worker-b' },
  { id: 'a-p', from: 'worker-a', to: 'provider' },
  { id: 'b-p', from: 'worker-b', to: 'provider' },
];

const chargeMessage = '{\n  "id": "msg-c71",\n  "type": "charge_order",\n  "orderId": 1001,\n  "customerId": 42,\n  "amountPaise": 40000\n}';

/* ---------- Diagram 3: Idempotency-Key on an API ---------- */

const client: DiagramNode = {
  id: 'client',
  label: 'Mobile app',
  sublabel: 'checkout',
  kind: 'mobile',
  x: 100,
  y: 150,
  info: 'The customer taps "Pay". The app generates a unique idempotency key for this one payment attempt and reuses it on every retry.',
};

const api: DiagramNode = {
  id: 'api',
  label: 'Payments API',
  sublabel: 'your server',
  kind: 'server',
  x: 390,
  y: 150,
  w: 150,
  info: 'Creates payments. Before doing any work it records the idempotency key, and it stores the response next to the key so a retry gets the same answer: the shop checking its register before packing.',
};

const db: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'payments + keys',
  kind: 'database',
  x: 670,
  y: 150,
  w: 150,
  info: 'Holds the `payments` table and an `idempotency_keys` table whose primary key is the idempotency key, so the same key can never be inserted twice.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 9 pm and Neha orders groceries for ₹400, paying by card. The app says Order placed. A minute later her phone buzzes twice: two SMS from her bank, ₹400 debited, ₹400 debited. One order, two charges.\n\nHere’s the unsettling part. Nobody wrote a bug. Every piece of the system did exactly what it was built to do. In [Message Queues](lesson:message-queues) you saw that a queue redelivers a message when the consumer doesn’t acknowledge it, so duplicates can happen. For a welcome email, a duplicate is a small annoyance. For a card payment, it’s Neha’s ₹400. Let’s see what a messaging system can actually promise, why "exactly once" is harder than it sounds, and how to make retries safe anyway.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The courier who rings twice',
      text: 'A courier stands at your door with a parcel. He rings and waits. Nothing. He rings again. He’d rather disturb you twice than leave without knowing you got it.\n\nNow picture the shop that packed it. Your order reached them twice, because the app retried on a bad connection. A careless shop packs two parcels. A good shop looks up the order number in its register first: "Order 1001? Already packed and sent." It does nothing more.\n\nRinging until someone answers is **at-least-once delivery**. Checking the order number before packing again is **idempotency**. Real systems need both.',
    },
    {
      kind: 'table',
      caption: 'Each part of the doorstep has a partner in the design.',
      columns: ['At the door and the shop', 'In messaging'],
      rows: [
        ['The courier leaves after one ring, whatever happens', 'At-most-once: no retries, so a message can be lost'],
        ['The courier keeps ringing until someone signs', 'At-least-once: redeliver until acknowledged, so duplicates happen'],
        ['The order number on the slip', 'An **idempotency key**'],
        ['The shop’s register of packed orders', 'A table of processed keys or message ids'],
        ['Checking the register before packing', 'Recognizing a repeat and skipping the work'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'At-most-once', meaning: 'Each message is processed once or not at all. Never duplicated, but can be lost.' },
        { term: 'At-least-once', meaning: 'Each message is processed one or more times. Never lost, but can be duplicated.' },
        { term: 'Exactly-once', meaning: 'Each message affects the system exactly one time. In practice this means exactly-once *effects*, built on top of at-least-once delivery.' },
        { term: 'Idempotent', meaning: 'An operation that has the same result whether you run it once or many times. "Set the status to paid" is idempotent; "add ₹400 to the balance" is not.' },
        { term: 'Idempotency key', meaning: 'A unique id attached to a request or message so the receiver can recognize a repeat and avoid doing the work twice.' },
        { term: 'Deduplication', meaning: 'Detecting and discarding messages that have already been processed, usually by remembering their ids.' },
      ],
    },
    { kind: 'heading', text: 'Where you acknowledge decides what you get' },
    {
      kind: 'text',
      text: 'A consumer does two things with each message: it processes it and acknowledges it. (With a log like Kafka, the second step is committing its offset instead.) A crash can happen between the two. So the order you pick decides which failure you accept: a lost message, or a repeated one.',
    },
    {
      kind: 'table',
      columns: ['Guarantee', 'How it works', 'If the consumer crashes mid-way', 'Fits'],
      rows: [
        ['At-most-once', 'Acknowledge first, then process.', 'The message is already gone: it’s **lost**.', 'Metrics, logs, live location updates: losing one is acceptable.'],
        ['At-least-once', 'Process first, then acknowledge.', 'The message is redelivered: it may be processed **twice**.', 'The default for most business events, combined with idempotent consumers.'],
        ['Exactly-once (effects)', 'At-least-once delivery plus deduplication or idempotency, or transactions that commit the result and the progress together.', 'The redelivered message is recognized and has no extra effect.', 'Payments, balances, inventory: anything where duplicates or losses cost money.'],
      ],
    },
    {
      kind: 'text',
      text: 'Here’s the first row going wrong with Neha’s payment job. This worker acknowledges each job the moment it arrives, before doing the work.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Acknowledge first: a crash loses the job',
        width: 800,
        height: 320,
        nodes: [queue, workerA, workerB],
        edges: [
          { id: 'q-a', from: 'queue', to: 'worker-a' },
          { id: 'q-b', from: 'queue', to: 'worker-b' },
        ],
        steps: [
          {
            title: 'Worker A receives the charge job',
            caption: 'The queue delivers `msg-c71` to worker A: charge Neha ₹400 for order 1001.',
            focus: ['queue', 'worker-a'],
            activeEdges: ['q-a'],
            nodeState: { queue: { badge: 'in flight' }, 'worker-a': { tone: 'busy', badge: 'msg-c71' } },
            packets: [{ path: ['queue', 'worker-a'], label: 'msg-c71', tone: 'event' }],
            inspect: [{ label: 'Message', content: chargeMessage }],
          },
          {
            title: 'Worker A acknowledges straight away',
            caption: 'Before doing any work, worker A acks the message. The queue takes that as "done" and deletes `msg-c71`.',
            focus: ['queue', 'worker-a'],
            activeEdges: ['q-a'],
            nodeState: { queue: { badge: 'deleted' }, 'worker-a': { tone: 'busy', badge: 'msg-c71' } },
            packets: [{ path: ['worker-a', 'queue'], label: 'ack', tone: 'response' }],
            inspect: [{ label: 'msg-c71 in the queue', content: '(deleted: acknowledged by worker A)' }],
          },
          {
            title: 'Worker A crashes before charging',
            caption: 'An instant later, before it calls the payment provider, worker A is killed. The card was never charged.',
            focus: ['worker-a'],
            nodeState: { 'worker-a': { tone: 'error', badge: 'crashed', note: 'acked, but never charged' }, queue: { badge: 'empty' } },
          },
          {
            title: 'Nothing comes back',
            caption: 'Worker B asks for work and gets nothing. There’s no message to redeliver: the queue deleted it when it got the ack.',
            focus: ['queue', 'worker-b'],
            activeEdges: ['q-b'],
            nodeState: { queue: { badge: 'empty' }, 'worker-a': { tone: 'error', badge: 'crashed' } },
            packets: [
              { path: ['worker-b', 'queue'], label: 'receive' },
              { path: ['queue', 'worker-b'], label: 'no messages', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The payment is lost',
            caption: 'Order 1001 is never charged, and nothing will ever retry it. No duplicate, but no payment either. Losing one location update is fine. Losing a payment isn’t.',
            focus: ['queue', 'worker-a', 'worker-b'],
            nodeState: { queue: { tone: 'warn', badge: 'empty', note: 'msg-c71 is gone for good' }, 'worker-a': { tone: 'error', badge: 'crashed' } },
          },
        ],
      },
    },
    { kind: 'heading', text: 'How Neha gets charged twice' },
    {
      kind: 'text',
      text: 'Here’s the at-least-once failure behind those two SMS, one step at a time. Watch for the moment the queue loses track of what worker A did.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A redelivered payment message',
        width: 800,
        height: 320,
        nodes: [queue, workerA, workerB, provider],
        edges: workerEdges,
        steps: [
          {
            title: 'Worker A receives the charge job',
            caption: 'The queue delivers `msg-c71` to worker A: charge Neha, customer 42, ₹400 for order 1001.',
            focus: ['queue', 'worker-a'],
            activeEdges: ['q-a'],
            nodeState: { queue: { badge: 'in flight' }, 'worker-a': { tone: 'busy', badge: 'msg-c71' } },
            packets: [{ path: ['queue', 'worker-a'], label: 'msg-c71', tone: 'event' }],
            inspect: [{ label: 'Message', content: chargeMessage }],
          },
          {
            title: 'Worker A asks the provider to charge',
            caption: 'Worker A calls the payment provider’s charge endpoint. The amount is in paise: 40000 paise is ₹400.',
            focus: ['worker-a', 'provider'],
            activeEdges: ['a-p'],
            nodeState: { 'worker-a': { tone: 'busy', badge: 'charging' }, queue: { badge: 'in flight' } },
            packets: [{ path: ['worker-a', 'provider'], label: 'POST /charges' }],
            inspect: [{ label: 'HTTP request', content: 'POST /charges HTTP/1.1\nHost: payments.example\nContent-Type: application/json\n\n{ "customer": 42, "amount": 40000,\n  "currency": "inr" }' }],
          },
          {
            title: 'The card is charged',
            caption: 'The provider charges the card and replies with success. The money has moved, and Neha’s first SMS goes out.',
            focus: ['worker-a', 'provider'],
            activeEdges: ['a-p'],
            nodeState: { provider: { tone: 'ok', badge: 'charged ₹400' }, queue: { badge: 'in flight' } },
            packets: [{ path: ['provider', 'worker-a'], label: '201 ch_8a1', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 201 Created\nContent-Type: application/json\n\n{ "id": "ch_8a1", "amount": 40000,\n  "status": "succeeded" }' }],
          },
          {
            title: 'Worker A crashes before acknowledging',
            caption: 'An instant later, before it sends the ack, worker A is killed. The queue knows only one thing: it never got an ack.',
            focus: ['worker-a'],
            nodeState: { 'worker-a': { tone: 'error', badge: 'crashed', note: 'charged, but never acked' }, provider: { badge: 'charged ₹400' }, queue: { badge: 'in flight' } },
          },
          {
            title: 'The message becomes visible again',
            caption: 'The visibility timeout expires. From the queue’s point of view the job failed, so it makes `msg-c71` available again. This is the queue doing its job: it must not lose a payment.',
            focus: ['queue'],
            nodeState: { queue: { tone: 'warn', badge: 'visible again' }, 'worker-a': { tone: 'error', badge: 'crashed' } },
            inspect: [{ label: 'msg-c71 in the queue', content: 'state:          ready\nreceive count:  1' }],
          },
          {
            title: 'Worker B receives the same message',
            caption: 'Worker B gets `msg-c71`. It has no way to know that worker A already charged the card.',
            focus: ['queue', 'worker-b'],
            activeEdges: ['q-b'],
            nodeState: { 'worker-b': { tone: 'busy', badge: 'msg-c71' }, queue: { badge: 'in flight' } },
            packets: [{ path: ['queue', 'worker-b'], label: 'msg-c71', tone: 'event' }],
            inspect: [{ label: 'msg-c71 in the queue', content: 'state:          in flight\nreceive count:  2' }],
          },
          {
            title: 'Neha is charged twice',
            caption: 'Worker B calls the provider with the same details. The provider sees what looks like a new request and charges the card again. Neha has paid ₹800 for a ₹400 order. No part had a bug: this is at-least-once delivery doing its job.',
            focus: ['worker-b', 'provider'],
            activeEdges: ['b-p'],
            nodeState: { provider: { tone: 'error', badge: 'charged ₹800', note: 'two charges for order 1001' }, 'worker-b': { tone: 'busy' } },
            packets: [
              { path: ['worker-b', 'provider'], label: 'POST /charges' },
              { path: ['provider', 'worker-b'], label: '201 ch_9f4', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Why "exactly-once delivery" isn’t on offer' },
    {
      kind: 'text',
      text: 'Could a smarter queue prevent this? Not in general. Think of the courier again. He rings and hears nothing. Did you not hear the bell? Or did you call out "coming" and he missed it? From the doorstep he can’t tell.\n\nA queue is stuck in the same spot. When an ack doesn’t arrive, it can’t tell three situations apart. Maybe the message was lost on the way. Maybe the consumer processed it and the ack was lost. Or maybe the consumer is still working. It has only two choices: deliver again and risk a duplicate, or don’t and risk losing the message.',
    },
    {
      kind: 'text',
      text: 'No protocol over an unreliable network can remove that doubt. It’s a version of a classic result called the **Two Generals’ Problem**. Two generals must agree on a time to attack, but any messenger they send may be captured. General A sends "attack at dawn", but A doesn’t know it arrived until a confirmation comes back. Then B doesn’t know the confirmation arrived, and so on. However many messages they exchange, the last one is never confirmed.\n\nSo real systems don’t promise that a message *arrives* exactly once. They deliver at least once, and make the *effects* happen exactly once: the receiver recognizes repeats and ignores them. When a product advertises "exactly-once", read the small print to see which part it covers.\n\n**You can’t stop the courier ringing twice. You can make the second ring harmless.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Apache Kafka added exactly-once semantics in Kafka 0.11, in 2017. They combine two features. The first is an **idempotent producer**: the broker discards duplicates caused by the producer retrying a send. The second is **transactions** that commit a consumer’s output records and its offsets together. That gives exactly-once processing for pipelines that read from Kafka and write back to Kafka. It doesn’t cover side effects outside Kafka, such as calling a payment API.\n\nAmazon SQS FIFO queues similarly discard a repeated send with the same deduplication id within a 5-minute window. This protects against producer retries, not against consumer crashes.',
    },
    { kind: 'heading', text: 'Fix 1: make the operation idempotent' },
    {
      kind: 'text',
      text: 'The simplest fix is to pick operations that are harmless to repeat. "Set order 1001’s status to `paid`" can run ten times and the result is the same. "Increase the balance by ₹400" can’t. You met this idea in [HTTP](lesson:http-and-request-lifecycle): `GET`, `PUT` and `DELETE` are defined as idempotent, while `POST` isn’t.\n\nMany operations can be rewritten this way:',
    },
    {
      kind: 'list',
      items: [
        '**Write absolute values instead of increments.** "Set the stock of item A1 to 7" instead of "subtract 1 from the stock of A1".',
        '**Use "create if not exists" instead of "create".** "Create a shipment for order 1001 unless one already exists."',
        '**Use upserts keyed on a natural id.** An **upsert** inserts a row, or updates it if a row with that key already exists. In PostgreSQL, you write it as `INSERT … ON CONFLICT … DO UPDATE`. A **natural id** is one that comes from the business itself, such as the order id. Keyed on order id, there can only ever be one row per order, however many times the message is processed.',
      ],
    },
    { kind: 'heading', text: 'Fix 2: idempotency keys' },
    {
      kind: 'text',
      text: 'A card charge can’t be made naturally idempotent: every call means "charge again". So you do what the good shop does. Give each intended charge a unique **idempotency key**, its order number, and have the receiver remember which keys it has already handled. Many payment APIs support this through an `Idempotency-Key` request header.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Stripe’s idempotency keys',
      text: 'Stripe documents exactly this in its API reference, [Idempotent requests](https://docs.stripe.com/api/idempotent_requests). Every `POST` to its v1 API accepts an `Idempotency-Key` header. Once Stripe has started processing the first request made with a key, it saves that request’s status code and body. It returns that saved response to any retry with the same key, even when the first attempt failed with a `500`.\n\nA retry whose parameters differ from the original gets an error instead. Keys can be removed once they’re at least 24 hours old. Stripe suggests random V4 UUIDs as keys.',
    },
    {
      kind: 'text',
      text: 'Here’s Neha’s order again, with the same crash at the same moment. This time worker A sends a key.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same crash, with an idempotency key',
        width: 800,
        height: 320,
        nodes: [queue, workerA, workerB, provider],
        edges: workerEdges,
        steps: [
          {
            title: 'Worker A receives the charge job',
            caption: 'Same start as before: the queue delivers `msg-c71` to worker A. Charge Neha ₹400 for order 1001.',
            focus: ['queue', 'worker-a'],
            activeEdges: ['q-a'],
            nodeState: { queue: { badge: 'in flight' }, 'worker-a': { tone: 'busy', badge: 'msg-c71' } },
            packets: [{ path: ['queue', 'worker-a'], label: 'msg-c71', tone: 'event' }],
            inspect: [{ label: 'Message', content: chargeMessage }],
          },
          {
            title: 'Worker A charges, with a key',
            caption: 'Worker A builds the key from what the job *means*, `order-1001-charge`, and sends it with the request.',
            focus: ['worker-a', 'provider'],
            activeEdges: ['a-p'],
            nodeState: { 'worker-a': { tone: 'busy', badge: 'charging' }, queue: { badge: 'in flight' } },
            packets: [{ path: ['worker-a', 'provider'], label: 'POST /charges' }],
            inspect: [{ label: 'HTTP request', content: 'POST /charges HTTP/1.1\nHost: payments.example\nIdempotency-Key: order-1001-charge\nContent-Type: application/json\n\n{ "customer": 42, "amount": 40000,\n  "currency": "inr" }' }],
          },
          {
            title: 'The provider charges once and remembers the key',
            caption: 'The provider charges the card and saves the key together with its response before replying, like the shop writing order 1001 in its register.',
            focus: ['worker-a', 'provider'],
            activeEdges: ['a-p'],
            nodeState: { provider: { tone: 'ok', badge: 'charged ₹400' }, queue: { badge: 'in flight' } },
            packets: [{ path: ['provider', 'worker-a'], label: '201 ch_8a1', tone: 'response' }],
            inspect: [{ label: 'Provider’s key store', content: 'key:       order-1001-charge\nresponse:  201 { "id": "ch_8a1",\n                 "status": "succeeded" }' }],
          },
          {
            title: 'Worker A crashes before acknowledging',
            caption: 'Exactly as before: the card is charged, but the ack is never sent.',
            focus: ['worker-a'],
            nodeState: { 'worker-a': { tone: 'error', badge: 'crashed' }, provider: { badge: 'charged ₹400' }, queue: { badge: 'in flight' } },
          },
          {
            title: 'Worker B receives the redelivered message',
            caption: 'After the visibility timeout, `msg-c71` goes to worker B. Redelivery still happens. We aren’t trying to prevent it.',
            focus: ['queue', 'worker-b'],
            activeEdges: ['q-b'],
            nodeState: { 'worker-b': { tone: 'busy', badge: 'msg-c71' }, 'worker-a': { tone: 'error', badge: 'crashed' } },
            packets: [{ path: ['queue', 'worker-b'], label: 'msg-c71', tone: 'event' }],
          },
          {
            title: 'Worker B sends the same key',
            caption: 'Worker B derives the same key from the same message, `order-1001-charge`, and sends the same request.',
            focus: ['worker-b', 'provider'],
            activeEdges: ['b-p'],
            nodeState: { 'worker-b': { tone: 'busy', badge: 'charging' } },
            packets: [{ path: ['worker-b', 'provider'], label: 'POST /charges' }],
            inspect: [{ label: 'HTTP request', content: 'POST /charges HTTP/1.1\nHost: payments.example\nIdempotency-Key: order-1001-charge\n…same body…' }],
          },
          {
            title: 'The provider recognizes the key',
            caption: 'The key is already in its store, so the provider does **not** charge again. It returns the response it saved the first time, with the same charge id.',
            focus: ['worker-b', 'provider'],
            activeEdges: ['b-p'],
            nodeState: { provider: { tone: 'ok', badge: 'still ₹400' }, 'worker-b': { tone: 'busy' } },
            packets: [{ path: ['provider', 'worker-b'], label: '201 ch_8a1', tone: 'response' }],
            inspect: [{ label: 'HTTP response (replayed)', content: 'HTTP/1.1 201 Created\nContent-Type: application/json\n\n{ "id": "ch_8a1", "amount": 40000,\n  "status": "succeeded" }' }],
          },
          {
            title: 'Worker B acknowledges',
            caption: 'Worker B acks and the message is deleted. Delivered twice, charged once, one SMS for Neha: an exactly-once effect on top of at-least-once delivery.',
            focus: ['queue', 'worker-b'],
            activeEdges: ['q-b'],
            nodeState: { 'worker-b': { tone: 'ok', badge: 'done' }, queue: { tone: 'ok', badge: 'deleted' }, provider: { tone: 'ok', badge: 'charged ₹400' } },
            packets: [{ path: ['worker-b', 'queue'], label: 'ack', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Choose the key carefully',
      text: 'The key must name the *intended action*, not the attempt. A random key made fresh on each try would defeat the purpose. A message id works if the producer never publishes the same job twice. But producers retry too, and a retried publish can create a second message with a new id. A business key such as `order-1001-charge` survives both kinds of duplicate.',
    },
    {
      kind: 'text',
      text: 'The same trick protects your own APIs from clients that retry. Picture Neha paying from a lift, with one bar of signal. Her app may never see the response to "Pay". The safe thing for it to do is retry with the same key. Here’s how a server handles that.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A payments API that handles a retried request safely',
        width: 800,
        height: 300,
        nodes: [client, api, db],
        edges: [
          { id: 'c-a', from: 'client', to: 'api' },
          { id: 'a-d', from: 'api', to: 'db' },
        ],
        steps: [
          {
            title: 'The app sends the payment with a new key',
            caption: 'When Neha taps "Pay", the app generates a random key for this payment attempt and sends it in the `Idempotency-Key` header. The key is a random **UUID**, a 128-bit identifier. There are so many possible values that two apps picking the same one by chance is practically impossible.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            packets: [{ path: ['client', 'api'], label: 'POST /payments' }],
            inspect: [{ label: 'HTTP request', content: 'POST /payments HTTP/1.1\nHost: api.shop.example\nIdempotency-Key: 5f0c2a9e-7d1b-4c3e-9a2f-1b6d8e4c7a10\nContent-Type: application/json\n\n{ "orderId": 1001, "amountPaise": 40000 }' }],
          },
          {
            title: 'The server claims the key',
            caption: 'Before doing any work, the server inserts the key with status `processing`. It also stores a hash of the request body. A hash is a short fingerprint of the data. The table’s primary key guarantees that only one request can ever insert this key, even if two copies arrive at the same moment.',
            focus: ['api', 'db'],
            activeEdges: ['a-d'],
            nodeState: { client: { note: 'waiting…' }, db: { badge: 'key: processing' } },
            packets: [
              { path: ['api', 'db'], label: 'INSERT key', tone: 'data' },
              { path: ['db', 'api'], label: '1 row', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: "INSERT INTO idempotency_keys\n  (key, request_hash, status)\nVALUES ('5f0c2a9e-…', 'sha256:91be…',\n        'processing');" }],
          },
          {
            title: 'It does the work and stores the response',
            caption: 'In one transaction, the server does two things. It creates the payment, and it saves the response it’s about to send next to the key.',
            focus: ['api', 'db'],
            activeEdges: ['a-d'],
            nodeState: { client: { note: 'waiting…' }, db: { tone: 'ok', badge: 'key: done' } },
            packets: [{ path: ['api', 'db'], label: 'COMMIT', tone: 'data' }],
            inspect: [{ label: 'SQL', content: "BEGIN;\nINSERT INTO payments (id, order_id, amount_paise)\nVALUES ('pay_77', 1001, 40000);\nUPDATE idempotency_keys\nSET status = 'done', response_code = 201,\n    response_body = '{\"id\":\"pay_77\"}'\nWHERE key = '5f0c2a9e-…';\nCOMMIT;" }],
          },
          {
            title: 'The response is lost',
            caption: 'The server sends `201 Created`, but the lift doors close, the phone loses signal and the response never arrives. The app times out. It can’t tell whether the payment happened.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { client: { tone: 'error', badge: 'timed out', note: 'did the payment go through?' }, db: { badge: 'key: done' } },
            packets: [{ path: ['api', 'client'], label: '201 lost', tone: 'error' }],
          },
          {
            title: 'The app retries with the same key',
            caption: 'The app sends the identical request again, with the **same** idempotency key. Without the key, this is exactly the request that would create a second payment.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { client: { tone: 'busy', badge: 'retry 1' } },
            packets: [{ path: ['client', 'api'], label: 'POST (retry)' }],
            inspect: [{ label: 'HTTP request', content: 'POST /payments HTTP/1.1\nIdempotency-Key: 5f0c2a9e-7d1b-4c3e-9a2f-1b6d8e4c7a10\n\n{ "orderId": 1001, "amountPaise": 40000 }' }],
          },
          {
            title: 'The server finds the key already done',
            caption: 'Inserting the key fails because it already exists, so the server reads the stored row instead. The row is marked `done`, and the request matches the original. So there’s nothing to do except replay the saved response.',
            focus: ['api', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'ok', badge: 'key: done' } },
            packets: [
              { path: ['api', 'db'], label: 'SELECT key', tone: 'data' },
              { path: ['db', 'api'], label: 'done, 201', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: "SELECT status, request_hash,\n       response_code, response_body\nFROM idempotency_keys\nWHERE key = '5f0c2a9e-…';\n-- done | sha256:91be… | 201 | {\"id\":\"pay_77\"}" }],
          },
          {
            title: 'Same answer, one payment',
            caption: 'The app receives the same `201` it would have received the first time, with the same payment id, `pay_77`. One tap, one payment.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { client: { tone: 'ok', badge: '201', note: 'payment pay_77 confirmed' } },
            packets: [{ path: ['api', 'client'], label: '201 pay_77', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 201 Created\nContent-Type: application/json\n\n{ "id": "pay_77", "status": "succeeded" }' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A few cases need a decision of their own:',
    },
    {
      kind: 'list',
      items: [
        '**Same key, different body:** the client has a bug. Reject the request with an error instead of replaying a response that belongs to a different request. Storing a hash of the request lets you check this.',
        '**Same key while the first request is still `processing`:** return an error telling the client to retry later, or wait. Never start the work a second time.',
        '**How long to keep keys:** long enough to cover every realistic retry, often about a day. Old keys are then deleted.',
        'The IETF (Internet Engineering Task Force) publishes the HTTP specifications. It has a draft standard for an `Idempotency-Key` header for HTTP APIs, and many payment APIs already use a header with that name.',
      ],
    },
    {
      kind: 'text',
      text: 'Here are the first two cases in Neha’s checkout. The status codes are the ones the IETF draft suggests.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two retries the server must refuse',
        width: 800,
        height: 300,
        nodes: [client, api, db],
        edges: [
          { id: 'c-a', from: 'client', to: 'api' },
          { id: 'a-d', from: 'api', to: 'db' },
        ],
        steps: [
          {
            title: 'A retry arrives too early',
            caption: 'This time the first payment request is slow. The app’s timeout runs out, and it retries with the same key while the server is still working on the original.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { client: { tone: 'busy', badge: 'retry 1' }, db: { tone: 'busy', badge: 'key: processing' } },
            packets: [{ path: ['client', 'api'], label: 'POST (retry)' }],
            inspect: [{ label: 'HTTP request', content: 'POST /payments HTTP/1.1\nIdempotency-Key: 5f0c2a9e-7d1b-4c3e-9a2f-1b6d8e4c7a10\n\n{ "orderId": 1001, "amountPaise": 40000 }' }],
          },
          {
            title: 'The key is still processing',
            caption: 'Inserting the key fails because it already exists, so the server reads the row. Its status is still `processing`: the first request hasn’t finished, so there’s no saved answer yet.',
            focus: ['api', 'db'],
            activeEdges: ['a-d'],
            nodeState: { client: { note: 'waiting…' }, db: { tone: 'busy', badge: 'key: processing' } },
            packets: [
              { path: ['api', 'db'], label: 'SELECT key', tone: 'data' },
              { path: ['db', 'api'], label: 'processing', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: "SELECT status, request_hash\nFROM idempotency_keys\nWHERE key = '5f0c2a9e-…';\n-- processing | sha256:91be…" }],
          },
          {
            title: '409: try again shortly',
            caption: 'The server must not start the payment a second time, and it has nothing to replay. It answers `409 Conflict`. The app waits a moment and retries, and by then the saved `201` is ready.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { client: { tone: 'warn', badge: '409', note: 'retry in a moment' }, db: { badge: 'key: processing' } },
            packets: [{ path: ['api', 'client'], label: '409 Conflict', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 409 Conflict\nContent-Type: application/json\n\n{ "error": "A request with this key is in progress" }' }],
          },
          {
            title: 'Same key, different body',
            caption: 'Later that day, a bug in a new app version reuses that same key for a different payment: ₹500 instead of ₹400.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { client: { tone: 'busy', badge: 'buggy retry' }, db: { badge: 'key: done' } },
            packets: [{ path: ['client', 'api'], label: 'POST /payments' }],
            inspect: [{ label: 'HTTP request', content: 'POST /payments HTTP/1.1\nIdempotency-Key: 5f0c2a9e-7d1b-4c3e-9a2f-1b6d8e4c7a10\n\n{ "orderId": 1001, "amountPaise": 50000 }' }],
          },
          {
            title: 'The fingerprint doesn’t match',
            caption: 'The key is `done`, but the stored hash of the original body doesn’t match this body. Replaying the old answer would confirm a ₹500 payment that never happened.',
            focus: ['api', 'db'],
            activeEdges: ['a-d'],
            nodeState: { client: { note: 'waiting…' }, db: { tone: 'warn', badge: 'hash differs' } },
            packets: [
              { path: ['api', 'db'], label: 'SELECT key', tone: 'data' },
              { path: ['db', 'api'], label: 'done, 201', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Comparing bodies', content: 'stored request_hash:  sha256:91be…\nthis request:         sha256:4c07…   <- different' }],
          },
          {
            title: '422: the key belongs to another request',
            caption: 'The server answers `422 Unprocessable Content`. In both cases it refuses instead of guessing: the work never starts twice, and no request gets another request’s answer.',
            focus: ['client', 'api'],
            activeEdges: ['c-a'],
            nodeState: { client: { tone: 'error', badge: '422' }, db: { badge: 'key: done' } },
            packets: [{ path: ['api', 'client'], label: '422', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 422 Unprocessable Content\nContent-Type: application/json\n\n{ "error": "Key was used with a different request" }' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The key names the action, not the attempt. Same order, same key, however many tries.**',
    },
    { kind: 'heading', text: 'Fix 3: a deduplication table for consumers' },
    {
      kind: 'text',
      text: 'When a consumer’s effect is a write to its own database, it can keep its own register. A **unique constraint** is a database rule, like a primary key, that rejects a second row with the same value. Keep a table of processed message ids with a unique constraint on the id. Insert the id **in the same transaction** as the effect. Either both commit or neither does, so a redelivered message is always recognized.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'PostgreSQL. Acknowledge the message only after COMMIT succeeds.',
      code: "BEGIN;\n\n-- Record that we are handling this message.\nINSERT INTO processed_messages (message_id)\nVALUES ('msg-c71')\nON CONFLICT (message_id) DO NOTHING;\n-- 0 rows inserted?  It is a duplicate: ROLLBACK, then ack it.\n\nUPDATE accounts\nSET balance_paise = balance_paise - 40000\nWHERE id = 42;\n\nCOMMIT;",
    },
    {
      kind: 'text',
      text: 'Walk through the two crashes. If the consumer crashes before `COMMIT`, neither the id nor the ₹400 balance change is saved. The redelivered message is then processed normally. If it crashes after `COMMIT` but before the ack, the redelivered message hits the unique constraint and is skipped.\n\nThis relies on [transactions](lesson:transactions-and-acid), so it only works when the deduplication table and the data live in the same database. For external side effects, use idempotency keys instead.',
    },
    { kind: 'heading', text: 'Ordering and duplicates together' },
    {
      kind: 'text',
      text: 'Duplicates and reordering often arrive together. Say order 1001 receives `OrderPaid` (version 6) and then `OrderShipped` (version 7). If `OrderPaid` is redelivered *after* `OrderShipped` was applied, a simple consumer sets the status back to `paid`. Neha’s app now shows Paid, though her groceries are already on the way. Each event on its own was handled correctly. The damage comes from their order.\n\nA common fix is to carry a version or sequence number in each event, and apply an update only if it’s newer than what’s stored:',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'A stale or duplicate event matches 0 rows and changes nothing.',
      code: "UPDATE orders\nSET status = 'shipped', version = 7\nWHERE id = 1001\n  AND version < 7;",
    },
    {
      kind: 'think',
      question: 'Your order service saves an order in its database and then publishes `OrderPlaced` to a queue. It crashes between the two steps. What goes wrong, and do idempotent consumers help?',
      answer:
        'The order is saved but the event is never published. So nothing downstream happens: no receipt, no stock set aside. Idempotent consumers don’t help. They protect against receiving a message *twice*, not against it never being sent. Retrying the publish risks the reverse problem if the first publish actually succeeded.\n\nThe usual fix is the **transactional outbox**. You write the event to an `outbox` table in the same database transaction as the order. A separate process then publishes rows from that table. It’s covered in [Distributed Transactions and Sagas](lesson:distributed-transactions-and-sagas).',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'Idempotency is what makes retrying safe, and retrying is everywhere: clients, load balancers, queues, your own code. How long to wait and how often to retry is covered in [Timeouts, Retries and Backoff](lesson:timeouts-retries-and-backoff).',
    },
  ],
  takeaways: [
    '**At-most-once** can lose messages, **at-least-once** can duplicate them. Most systems choose at-least-once.',
    'Exactly-once *delivery* isn’t achievable in general, because a sender can’t tell a lost message from a lost ack. Systems achieve exactly-once *effects* instead.',
    'Make operations **idempotent** where you can: absolute values, upserts, "create if not exists".',
    'For side effects like payments, send an **idempotency key** that names the intended action, and have the receiver store the key with its result.',
    'For writes to your own database, record processed message ids in a table with a **unique constraint**, in the same transaction as the effect.',
    'Guard against stale and reordered events with **version numbers**, applying an update only if it’s newer.',
  ],
  explainIt:
    'Messaging systems usually give at-least-once delivery. If a consumer crashes after doing the work but before acknowledging, the message is redelivered, so a payment worker could charge a customer twice. Exactly-once delivery isn’t possible in general, because the sender can’t tell a lost message from a lost acknowledgement. So we aim for exactly-once effects. For external calls, I attach an idempotency key such as order-1001-charge, and the receiver stores the key with its response. A retry then gets the same answer without a second charge. For writes to my own database, I insert the message id into a dedup table with a unique constraint, in the same transaction as the change. I also use version numbers so stale or reordered events are ignored.',
  references: [
    {
      title: 'Idempotent requests',
      url: 'https://docs.stripe.com/api/idempotent_requests',
      source: 'Stripe API reference',
      note: 'A production idempotency-key contract: what is saved, how long keys live, and what happens when parameters differ.',
    },
    {
      title: 'Designing robust and predictable APIs with idempotency',
      url: 'https://stripe.com/blog/idempotency',
      source: 'Stripe blog',
      note: 'Why network failures make retries unavoidable, and how idempotency keys make them safe (2017).',
    },
    {
      title: 'The Idempotency-Key HTTP Header Field',
      url: 'https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/',
      source: 'IETF (Internet-Draft)',
      note: 'The work-in-progress standard that would give every HTTP API the same idempotency header.',
    },
    {
      title: 'Exactly-Once Semantics Are Possible: Here’s How Kafka Does It',
      url: 'https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/',
      source: 'Confluent blog',
      note: 'The idempotent producer and transactions behind Kafka’s exactly-once processing, and their limits (2017).',
    },
  ],
});
