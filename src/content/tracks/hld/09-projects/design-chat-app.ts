import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Architecture diagram nodes (800 x 500)
// ---------------------------------------------------------------------------

const cdn: DiagramNode = {
  id: 'cdn',
  label: 'CDN',
  sublabel: 'media',
  kind: 'cdn',
  x: 60,
  y: 70,
  w: 100,
  info: 'Serves photos, voice notes and files from locations near the recipient ([CDN](lesson:content-delivery-networks)). It fetches from object storage only on a miss.',
};

const storage: DiagramNode = {
  id: 'storage',
  label: 'Object storage',
  sublabel: 'photos, files',
  kind: 'storage',
  x: 230,
  y: 70,
  w: 156,
  info: 'Holds every attachment ([object storage](lesson:object-storage)). The sender uploads directly with a pre-signed URL; the chat message only carries the file’s key.',
};

const sessions: DiagramNode = {
  id: 'sessions',
  label: 'Session store',
  sublabel: 'user → gateway',
  kind: 'cache',
  x: 540,
  y: 70,
  w: 150,
  info: 'An in-memory key-value store that maps each online user to the gateway server holding their connection, plus their presence. Entries expire on their own if not refreshed.',
};

const msgdb: DiagramNode = {
  id: 'msgdb',
  label: 'Message store',
  sublabel: 'by conversation',
  kind: 'database',
  x: 725,
  y: 140,
  w: 150,
  info: 'Conversations, members and messages. Messages are partitioned by conversation and sorted by a time-ordered id, so "the latest 50 messages in this chat" is one sequential read.',
};

const clients: DiagramNode = {
  id: 'clients',
  label: 'Clients',
  sublabel: 'app + web',
  kind: 'mobile',
  x: 60,
  y: 260,
  w: 110,
  info: 'Phone, desktop and web apps. Each keeps a local copy of recent messages, so chats open instantly and work offline.',
};

const lb: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  sublabel: 'layer 4',
  kind: 'loadbalancer',
  x: 230,
  y: 260,
  w: 150,
  info: 'Spreads new WebSocket connections across gateway servers ([load balancers](lesson:load-balancers)). Once a connection is open, it stays on the same gateway until it closes.',
};

const gateways: DiagramNode = {
  id: 'gateways',
  label: 'Gateways',
  sublabel: 'WebSockets',
  kind: 'gateway',
  x: 410,
  y: 260,
  w: 130,
  info: 'Hold millions of long-lived [WebSocket](lesson:real-time-communication) connections. They authenticate the connection, pass messages to the chat service, and push messages down to clients. They contain no chat logic.',
};

const chat: DiagramNode = {
  id: 'chat',
  label: 'Chat service',
  sublabel: 'by conversation',
  kind: 'service',
  x: 590,
  y: 260,
  w: 146,
  info: 'Validates, numbers, stores and routes messages. Each conversation is owned by one instance at a time, chosen by [consistent hashing](lesson:consistent-hashing) on the conversation id, which keeps ordering simple.',
};

const pubsub: DiagramNode = {
  id: 'pubsub',
  label: 'Pub/sub',
  sublabel: 'per gateway',
  kind: 'queue',
  x: 410,
  y: 400,
  w: 120,
  info: 'A [pub/sub](lesson:pub-sub-and-event-streaming) system with one channel per gateway server. The chat service publishes a message to the channel of whichever gateway holds the recipient.',
};

const push: DiagramNode = {
  id: 'push',
  label: 'Push service',
  sublabel: 'offline users',
  kind: 'worker',
  x: 590,
  y: 450,
  w: 140,
  info: 'Sends notifications to users with no open connection. It groups bursts, so 30 messages in a minute become one notification, and it respects mute settings.',
};

const apns: DiagramNode = {
  id: 'apns',
  label: 'APNs / FCM',
  sublabel: 'phone push',
  kind: 'internet',
  x: 75,
  y: 450,
  w: 130,
  info: 'The platform push services: Apple Push Notification service (APNs) for iPhones and Firebase Cloud Messaging (FCM) for Android. The phone keeps one connection to them, so a closed app can still be woken up.',
};

const archEdges: DiagramEdge[] = [
  { id: 'c-gw', from: 'clients', to: 'gateways', curve: -80 },
  { id: 'gw-db', from: 'gateways', to: 'msgdb' },
  { id: 'c-lb', from: 'clients', to: 'lb' },
  { id: 'lb-gw', from: 'lb', to: 'gateways' },
  { id: 'gw-chat', from: 'gateways', to: 'chat', both: true },
  { id: 'chat-db', from: 'chat', to: 'msgdb' },
  { id: 'gw-sess', from: 'gateways', to: 'sessions' },
  { id: 'chat-sess', from: 'chat', to: 'sessions' },
  { id: 'chat-ps', from: 'chat', to: 'pubsub' },
  { id: 'ps-gw', from: 'pubsub', to: 'gateways' },
  { id: 'chat-push', from: 'chat', to: 'push' },
  { id: 'push-apns', from: 'push', to: 'apns' },
  { id: 'apns-c', from: 'apns', to: 'clients' },
  { id: 'c-st', from: 'clients', to: 'storage' },
  { id: 'c-cdn', from: 'clients', to: 'cdn' },
  { id: 'cdn-st', from: 'cdn', to: 'storage' },
];

// ---------------------------------------------------------------------------
// Flow diagram nodes
// ---------------------------------------------------------------------------

const priya: DiagramNode = {
  id: 'priya',
  label: 'Priya',
  sublabel: 'sender',
  kind: 'mobile',
  x: 60,
  y: 90,
  w: 110,
  info: 'Priya is chatting with Ravi in conversation `c_12`. Her app holds a WebSocket to Gateway A.',
};

const ravi: DiagramNode = {
  id: 'ravi',
  label: 'Ravi',
  sublabel: 'recipient',
  kind: 'mobile',
  x: 60,
  y: 330,
  w: 110,
  info: 'Ravi is the other member of `c_12`. His WebSocket happens to be on a different gateway server than Priya’s.',
};

const gwA: DiagramNode = {
  id: 'gwa',
  label: 'Gateway A',
  sublabel: 'holds Priya',
  kind: 'gateway',
  x: 220,
  y: 90,
  w: 134,
  info: 'The gateway server holding Priya’s WebSocket. It knows which user each connection belongs to, because the user logged in when the connection opened.',
};

const gwB: DiagramNode = {
  id: 'gwb',
  label: 'Gateway B',
  sublabel: 'holds Ravi',
  kind: 'gateway',
  x: 220,
  y: 330,
  w: 134,
  info: 'The gateway server holding Ravi’s WebSocket. It subscribed to its own pub/sub channel, `gw:gw-b-17`, when it started.',
};

const flowChat: DiagramNode = { ...chat, x: 430, y: 90 };
const flowDb: DiagramNode = { ...msgdb, x: 660, y: 90 };
const flowSessions: DiagramNode = { ...sessions, x: 660, y: 220 };
const flowPubsub: DiagramNode = { ...pubsub, x: 430, y: 330 };

const onlineEdges: DiagramEdge[] = [
  { id: 'a-gwa', from: 'priya', to: 'gwa', both: true },
  { id: 'gwa-chat', from: 'gwa', to: 'chat', both: true },
  { id: 'chat-db', from: 'chat', to: 'msgdb' },
  { id: 'chat-sess', from: 'chat', to: 'sessions' },
  { id: 'chat-ps', from: 'chat', to: 'pubsub' },
  { id: 'ps-gwb', from: 'pubsub', to: 'gwb' },
  { id: 'ps-gwa', from: 'pubsub', to: 'gwa' },
  { id: 'gwb-ravi', from: 'gwb', to: 'ravi', both: true },
  { id: 'gwb-chat', from: 'gwb', to: 'chat' },
];

// Lost ack and resend layout (800 x 260)
const rsPriya: DiagramNode = { ...priya, y: 130 };
const rsGwA: DiagramNode = { ...gwA, y: 130 };
const rsChat: DiagramNode = { ...chat, x: 430, y: 130 };
const rsDb: DiagramNode = { ...msgdb, x: 660, y: 130 };

// Offline flow layout
const offPriya: DiagramNode = { ...priya, y: 80 };
const offGwA: DiagramNode = { ...gwA, y: 80 };
const offChat: DiagramNode = { ...chat, x: 420, y: 190 };
const offDb: DiagramNode = { ...msgdb, x: 650, y: 80 };
const offSessions: DiagramNode = { ...sessions, x: 650, y: 220 };
const offPush: DiagramNode = { ...push, x: 650, y: 340 };
const offApns: DiagramNode = { ...apns, x: 215, y: 400 };
const offRavi: DiagramNode = { ...ravi, y: 290, info: 'Ravi’s phone is in his pocket with the app closed, so it has no WebSocket open.' };
const offGwB: DiagramNode = { ...gwB, y: 290, sublabel: 'any gateway' };

const offlineEdges: DiagramEdge[] = [
  { id: 'a-gwa', from: 'priya', to: 'gwa', both: true },
  { id: 'gwa-chat', from: 'gwa', to: 'chat', both: true },
  { id: 'chat-db', from: 'chat', to: 'msgdb' },
  { id: 'chat-sess', from: 'chat', to: 'sessions' },
  { id: 'chat-push', from: 'chat', to: 'push' },
  { id: 'push-apns', from: 'push', to: 'apns' },
  { id: 'apns-ravi', from: 'apns', to: 'ravi' },
  { id: 'ravi-gwb', from: 'ravi', to: 'gwb', both: true },
  { id: 'gwb-chat', from: 'gwb', to: 'chat', both: true },
  { id: 'gwb-sess', from: 'gwb', to: 'sessions' },
];

// Group flow layout (800 x 480)
const grpPriya: DiagramNode = { ...priya, y: 70, info: 'Priya sends a message to the group "Sunday cricket" (`c_77`), which has five members including her.' };
const grpGwA: DiagramNode = { ...gwA, y: 70 };
const grpChat: DiagramNode = { ...chat, x: 420, y: 70 };
const grpDb: DiagramNode = { ...msgdb, x: 650, y: 70 };
const grpSessions: DiagramNode = { ...sessions, x: 650, y: 165 };
const grpPubsub: DiagramNode = { ...pubsub, x: 420, y: 215 };
const grpGwB: DiagramNode = { ...gwB, x: 250, y: 330, sublabel: 'Ravi, Meera' };
const grpGwC: DiagramNode = {
  id: 'gwc',
  label: 'Gateway C',
  sublabel: 'Neha',
  kind: 'gateway',
  x: 480,
  y: 330,
  w: 134,
  info: 'Another gateway server. It holds Neha’s connection.',
};
const grpPush: DiagramNode = { ...push, x: 690, y: 330 };

const member = (id: string, label: string, x: number, info: string): DiagramNode => ({
  id,
  label,
  sublabel: 'member',
  kind: 'mobile',
  x,
  y: 440,
  w: 100,
  info,
});

const grpRavi = member('ravi', 'Ravi', 150, 'Group member, online on Gateway B.');
const grpMeera = member('meera', 'Meera', 300, 'Group member, also online on Gateway B.');
const grpNeha = member('neha', 'Neha', 480, 'Group member, online on Gateway C.');
const grpArjun = member('arjun', 'Arjun', 690, 'Group member with the app closed. He gets a push notification and syncs later.');

const groupEdges: DiagramEdge[] = [
  { id: 'a-gwa', from: 'priya', to: 'gwa', both: true },
  { id: 'gwa-chat', from: 'gwa', to: 'chat', both: true },
  { id: 'chat-db', from: 'chat', to: 'msgdb' },
  { id: 'chat-sess', from: 'chat', to: 'sessions' },
  { id: 'chat-ps', from: 'chat', to: 'pubsub' },
  { id: 'ps-gwb', from: 'pubsub', to: 'gwb' },
  { id: 'ps-gwc', from: 'pubsub', to: 'gwc' },
  { id: 'gwb-ravi', from: 'gwb', to: 'ravi' },
  { id: 'gwb-meera', from: 'gwb', to: 'meera' },
  { id: 'gwc-neha', from: 'gwc', to: 'neha' },
  { id: 'chat-push', from: 'chat', to: 'push' },
  { id: 'push-arjun', from: 'push', to: 'arjun' },
  { id: 'gwb-chat', from: 'gwb', to: 'chat' },
  { id: 'ps-gwa', from: 'pubsub', to: 'gwa' },
];

// Presence layout (800 x 340)
const presRavi: DiagramNode = { ...ravi, y: 90, sublabel: 'online', info: 'Ravi opens the app on his phone.' };
const presGwB: DiagramNode = { ...gwB, x: 230, y: 90 };
const presSessions: DiagramNode = { ...sessions, x: 500, y: 90, sublabel: 'presence + TTL' };
const presPubsub: DiagramNode = { ...pubsub, x: 500, y: 250, sublabel: 'presence:u_ravi', w: 150 };
const presGwA: DiagramNode = { ...gwA, x: 230, y: 250 };
const presPriya: DiagramNode = { ...priya, y: 250, sublabel: 'watching', info: 'Priya has her chat with Ravi open, so her app shows his status under his name.' };

const presenceEdges: DiagramEdge[] = [
  { id: 'ravi-gwb', from: 'ravi', to: 'gwb', both: true },
  { id: 'gwb-sess', from: 'gwb', to: 'sessions' },
  { id: 'gwb-ps', from: 'gwb', to: 'pubsub' },
  { id: 'gwa-sess', from: 'gwa', to: 'sessions' },
  { id: 'ps-gwa', from: 'pubsub', to: 'gwa', both: true },
  { id: 'gwa-priya', from: 'gwa', to: 'priya' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 6:55 pm and Priya is in an auto, stuck at a signal. She’s meant to meet Ravi at 7. She types "Running 5 minutes late" and taps send. A small clock appears next to the message, then one tick. A moment later there are two ticks: the message is on Ravi’s phone. Then the ticks change color. He’s read it.\n\nIt feels like nothing. But behind those ticks, a message has to find one phone among millions of connected ones, in under half a second. It must never get lost, even if Priya’s signal drops mid-send. Everyone in a group must see the messages in the same order. And if Ravi’s phone is switched off, the message has to wait and arrive the moment he’s back.\n\nLet’s design that system with the [nine-step framework](lesson:system-design-framework).',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'This is a design *in the style of* popular messengers, built from the concepts in this course. It doesn’t describe how any particular product is built. Where a company has published details, the lesson says so and links to the source.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A post office that keeps your letters',
      text: 'Picture a post office that works only for you. You hand a letter over the counter, and the clerk gives you a receipt: one tick. The letter reaches your friend’s house: two ticks. Your friend opens it: the ticks change color.\n\nIf your friend is away, the post office keeps the letter safe and drops a card in the letterbox saying "you have mail". The moment they’re home, everything waiting is delivered. Almost every box in the design below is one part of this post office.',
    },
    {
      kind: 'table',
      caption: 'Each part of the post office has a partner in the design.',
      columns: ['At the post office', 'In the chat app'],
      rows: [
        ['The counter takes your letter and hands you a receipt', 'The chat service stores the message, then sends the "sent" ack: one tick'],
        ['The local branch, whose postman knows every house on the beat', 'A gateway server holding open connections to its users'],
        ['The register of which branch serves each address today', 'The session store, mapping each online user to a gateway'],
        ['The mail van between branches', 'Pub/sub, carrying messages between servers'],
        ['Letters held while you’re away', 'The message store, read by a sync when the phone reconnects'],
        ['The "you have mail" card', 'A push notification through APNs or FCM'],
        ['Two ticks, then a change of color', 'Delivered and read receipts'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Conversation', meaning: 'A one-to-one chat or a group. Every message belongs to exactly one conversation.' },
        { term: 'Gateway server', meaning: 'A server whose only job is to hold open connections to clients and pass messages in and out.' },
        { term: 'Receipt', meaning: 'A small message that reports progress: "delivered" when a recipient’s device has the message, "read" when they opened it.' },
        { term: 'Presence', meaning: 'Whether a user is online right now, or when they were last seen.' },
        { term: 'End-to-end encryption', meaning: 'Messages are encrypted on the sender’s device and decrypted only on the devices of the people in the conversation. The server relays them but cannot read them.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Out of scope: voice and video calls, stories, payments, bots and message search on the server.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', '**One-to-one and group chats.** Groups have up to 1,000 members.'],
        ['Functional', '**Sent, delivered and read receipts** for each message.'],
        ['Functional', '**Online presence** and "last seen" time.'],
        ['Functional', '**Message history** on every device a user signs in to, such as a phone and a laptop.'],
        ['Functional', '**Offline delivery**: messages wait for offline users, with a **push notification**.'],
        ['Functional', '**Media**: photos, voice notes and files up to 100 MB.'],
        ['Latency', 'When both people are online, a message arrives in under 500 ms at p99 ([percentiles](lesson:latency-and-throughput)).'],
        ['Ordering', 'Everyone in a conversation sees its messages in the **same order**.'],
        ['Durability', 'Once the sender sees "sent", the message is never lost.'],
        ['Availability', '99.99% for sending and receiving. Presence may degrade first.'],
        ['Privacy', 'Optionally, **end-to-end encryption**: the servers cannot read message content.'],
      ],
    },
    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'These numbers are assumptions for this exercise, not facts about any real service. The method comes from [back-of-the-envelope estimation](lesson:back-of-the-envelope).',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Assumptions first, then the arithmetic. All results are rounded.',
      code: `Assumptions
  DAU                    100 million
  Messages               40 sent per user per day
  Recipients             2 devices per message on average
                         (most chats are one-to-one)
  Online at peak         30% of DAU
  Connections/gateway    50,000 (to be measured)
  Stored message         ~300 bytes (text or ciphertext + metadata)
  Media                  5% of messages, ~200 KB each
  Heartbeat              every 30 seconds
  Peak                   3× the average

Messages     100M × 40 = 4B per day ÷ 86,400 ≈ 46,000/s
             peak ≈ 140,000/s
Deliveries   4B × 2 = 8B per day ≈ 93,000/s, peak ≈ 280,000/s
Receipts     delivered + read for each delivery
             = 16B per day ≈ 185,000/s (before batching)
Connections  30% × 100M = 30M open WebSockets at peak
Gateways     30M ÷ 50,000 = 600 servers, plus headroom
Heartbeats   30M ÷ 30 s = 1M per second
Messages     4B × 300 B = 1.2 TB per day ≈ 438 TB per year
             ≈ 1.3 PB per year with 3 replicas
Media        200M × 200 KB = 40 TB per day ≈ 14.6 PB per year`,
    },
    {
      kind: 'list',
      items: [
        '**30 million open connections.** Each one is a phone that stays connected while the app is open. They need their own fleet of gateway servers, and each of those servers holds state: the connections themselves.',
        '**46,000 message writes per second** are mostly appends, read back one conversation at a time in time order. A store [partitioned](lesson:sharding) by conversation fits that pattern ([choosing a database](lesson:choosing-a-database)).',
        '**A million heartbeats per second** is far too many writes for a disk-based database. Presence lives in memory instead, and it’s allowed to be slightly stale.',
        '**Receipts outnumber messages.** One "read up to here" receipt can cover many messages, which cuts them down a lot.',
        '**Media is about 30 times the size of all the text.** It goes to [object storage](lesson:object-storage) and never passes through the chat servers.',
      ],
    },
    {
      kind: 'text',
      text: '**In a chat app, the open connections shape the design more than the messages do.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Is 50,000 connections per server realistic? It’s cautious. In a [January 2012 post](https://blog.whatsapp.com/1-million-is-so-2011), WhatsApp reported one server holding over 2 million TCP connections at once, with CPU and memory to spare. The real limit depends on how busy each connection is, so measure before you size the fleet.',
    },
    { kind: 'heading', text: 'API' },
    {
      kind: 'text',
      text: 'Each phone or laptop keeps one WebSocket open, because messages, receipts and presence flow both ways all the time ([real-time communication](lesson:real-time-communication)). Anything that’s a plain question and answer stays on REST ([APIs](lesson:apis-rest-graphql-grpc)): loading older history, creating a group, getting an upload URL. Each WebSocket message is a small JSON event with a `type`.',
    },
    {
      kind: 'code',
      language: 'json',
      caption: 'WebSocket events. clientMsgId is created by the sender’s app; the server uses it to recognize a resend of the same message.',
      code: `// client → server: send a message
{ "type": "send", "conversationId": "c_12",
  "clientMsgId": "6f1c9e2a-7b44-4f0e-9d1a-0c5e8b2f4a11",
  "body": "Running 5 minutes late" }

// server → sender: stored ("sent")
{ "type": "ack", "clientMsgId": "6f1c9e2a-…",
  "messageId": "1865093741203456001", "sentAt": "2026-11-30T13:25:07Z" }

// server → recipient: a new message
{ "type": "message", "conversationId": "c_12",
  "messageId": "1865093741203456001", "senderId": "u_priya",
  "body": "Running 5 minutes late" }

// recipient → server: receipts cover everything up to an id
{ "type": "delivered", "conversationId": "c_12",
  "upTo": "1865093741203456001" }
{ "type": "read", "conversationId": "c_12",
  "upTo": "1865093741203456001" }`,
    },
    {
      kind: 'table',
      columns: ['REST endpoint', 'Purpose'],
      rows: [
        ['`GET /v1/conversations/{id}/messages?before={messageId}&limit=50`', 'Load older history, one page at a time. The message id is the cursor.'],
        ['`GET /v1/inbox?changedSince={timestamp}`', 'Which conversations have new messages since this device last synced.'],
        ['`POST /v1/conversations`', 'Create a group with a title and members.'],
        ['`POST /v1/media/uploads`', 'Get a pre-signed URL to upload an attachment directly to object storage.'],
        ['`PUT /v1/devices/{deviceId}`', 'Register this device’s push token, so the push service can reach it.'],
      ],
    },
    { kind: 'heading', text: 'Data model' },
    {
      kind: 'text',
      text: 'Think about what the app reads most. You open a chat: "the newest messages in conversation `c_12`". You scroll up: "the 50 before those". A **wide-column store** such as Cassandra or ScyllaDB fits that well ([NoSQL shapes](lesson:databases-sql-vs-nosql)). In such a store, the **partition key** decides which node holds a row, just as a [shard key](lesson:sharding) does. Inside a partition, rows stay sorted by the **clustering column**. So the newest 50 messages are one sequential read from one node.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Cassandra-style schema (CQL). PRIMARY KEY ((partition key), clustering column).',
      code: `CREATE TABLE messages (
  conversation_id  bigint,
  bucket           int,      -- 10-day window number, bounds partition size
  message_id       bigint,   -- time-ordered, assigned by the server
  sender_id        bigint,
  client_msg_id    uuid,     -- for recognizing resends
  body             blob,     -- text, or ciphertext if end-to-end encrypted
  media_key        text,     -- object storage key, if any
  PRIMARY KEY ((conversation_id, bucket), message_id)
) WITH CLUSTERING ORDER BY (message_id DESC);

CREATE TABLE conversations (
  conversation_id bigint PRIMARY KEY, type text, title text,
  created_at timestamp
);

CREATE TABLE members (     -- one partition per conversation
  conversation_id bigint, user_id bigint, role text,
  last_delivered_id bigint, last_read_id bigint,
  PRIMARY KEY ((conversation_id), user_id)
);

CREATE TABLE inbox (       -- one partition per user
  user_id bigint, conversation_id bigint,
  last_message_id bigint, updated_at timestamp,
  PRIMARY KEY ((user_id), conversation_id)
);`,
    },
    {
      kind: 'list',
      items: [
        '**Time-ordered message ids.** Each id is a Snowflake-style 64-bit number: a timestamp in the high bits, then a machine number and a counter ([unique ID generation](lesson:unique-id-generation)). Servers create ids without asking each other, larger ids are newer, and the id doubles as a pagination cursor.',
        '**Buckets keep partitions small.** A busy group can collect millions of messages over the years, and one partition that large gets slow. Adding a 10-day `bucket` to the partition key cuts each conversation into time slices. History reads the newest bucket first, then older ones as you scroll.',
        '**Receipts are two numbers per member.** Ids are ordered, so "Ravi has read everything up to 1865093741203456001" replaces one receipt row per message.',
        '**The inbox** lists a user’s conversations and the newest message id in each. A new message updates one inbox row per member. That’s how a phone coming back online finds out which chats changed.',
      ],
    },
    {
      kind: 'text',
      text: '**Partition by conversation, sort by id, and recent history is one read.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'What Discord has published',
      text: 'In [January 2017](https://discord.com/blog/how-discord-stores-billions-of-messages), Discord described storing messages in Cassandra with the primary key `((channel_id, bucket), message_id)`. Its message ids are Snowflakes, so they sort by time, and each bucket holds about 10 days of messages. In [March 2023](https://discord.com/blog/how-discord-stores-trillions-of-messages), it described moving to ScyllaDB, going from 177 Cassandra nodes to 72 ScyllaDB nodes.',
    },
    { kind: 'heading', text: 'Architecture, built up step by step' },
    {
      kind: 'text',
      text: 'We’ll start with the smallest design that works and add one piece at a time. Each piece answers a requirement or a number from above.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the chat app',
        width: 800,
        height: 500,
        nodes: [
          clients,
          { ...cdn, hidden: true },
          { ...storage, hidden: true },
          { ...sessions, hidden: true },
          { ...msgdb },
          { ...lb, hidden: true },
          gateways,
          { ...chat, hidden: true },
          { ...pubsub, hidden: true },
          { ...push, hidden: true },
          { ...apns, hidden: true },
        ],
        edges: archEdges,
        steps: [
          {
            title: 'Start with one server',
            caption: 'Every phone holds a WebSocket to one server. The server stores each message and pushes it down the recipient’s connection. That works for a few thousand users. It can’t hold 30 million connections, and one crash disconnects everyone.',
            focus: ['clients', 'gateways', 'msgdb'],
            activeEdges: ['c-gw', 'gw-db'],
            nodeState: { gateways: { badge: '1 server' } },
          },
          {
            title: 'Add a load balancer and many gateways',
            caption: 'About 600 gateway servers share the connections. A layer 4 [load balancer](lesson:load-balancers) spreads new connections across them. Each connection then stays on its gateway until it closes.',
            show: ['lb', 'c-lb'],
            hide: ['c-gw'],
            focus: ['clients', 'lb', 'gateways'],
            activeEdges: ['c-lb', 'lb-gw'],
            nodeState: { gateways: { badge: '~600 servers' } },
          },
          {
            title: 'Split out a chat service',
            caption: 'Gateways now only hold connections. Checking, numbering, storing and routing messages move to a separate chat service. Now chat logic can be deployed many times a day without dropping 30 million connections.',
            show: ['chat'],
            hide: ['gw-db'],
            focus: ['gateways', 'chat', 'msgdb'],
            activeEdges: ['gw-chat', 'chat-db'],
          },
          {
            title: 'Add a session store',
            caption: 'Ravi’s connection lives on one of 600 gateways. When he connects, his gateway records `u_ravi → gw-b-17` in an in-memory session store. It’s the post office’s register: now the chat service can find him.',
            show: ['sessions'],
            focus: ['gateways', 'chat', 'sessions'],
            activeEdges: ['gw-sess', 'chat-sess'],
          },
          {
            title: 'Add pub/sub between servers',
            caption: 'Each gateway subscribes to its own channel. To reach Ravi, the chat service publishes to the channel of his gateway, like loading a letter onto the van for his branch. No server needs a direct connection to every other server.',
            show: ['pubsub'],
            focus: ['chat', 'pubsub', 'gateways'],
            activeEdges: ['chat-ps', 'ps-gw'],
          },
          {
            title: 'Add a push service',
            caption: 'If the session store has no entry for Ravi, he’s offline. The message is already stored, so the chat service hands a notification job to a push service and moves on.',
            show: ['push'],
            focus: ['chat', 'push'],
            activeEdges: ['chat-push'],
          },
          {
            title: 'Reach phones through APNs and FCM',
            caption: 'Phones limit what closed apps can do in the background, so a closed app can’t keep its own WebSocket open. The phone itself keeps one connection to the platform push service, and our push service sends notifications through it.',
            show: ['apns'],
            focus: ['push', 'apns', 'clients'],
            activeEdges: ['push-apns', 'apns-c'],
          },
          {
            title: 'Add object storage for media',
            caption: 'Attachments add about 40 TB a day. The sender uploads straight to object storage with a pre-signed URL, then sends a normal chat message that carries only the file’s key.',
            show: ['storage'],
            focus: ['clients', 'storage'],
            activeEdges: ['c-st'],
          },
          {
            title: 'Add a CDN for downloads',
            caption: 'Every member of a group downloads the same photo. A [CDN](lesson:content-delivery-networks) serves it from a location near each of them and asks object storage only on a miss.',
            show: ['cdn'],
            focus: ['clients', 'cdn', 'storage'],
            activeEdges: ['c-cdn', 'cdn-st'],
          },
          {
            title: 'The complete design',
            caption: 'Gateways hold connections. The chat service owns ordering and storage. The session store and pub/sub get each message to the right gateway, and the push service covers everyone offline. Media travels on its own path.',
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The [real-time communication](lesson:real-time-communication) lesson routed messages a little differently: one pub/sub channel per user, which a gateway subscribes to for each user it holds. That works too. A session store costs one extra lookup per message, but it also answers "is Ravi online at all?", and that decides whether to send a push notification.\n\n**Gateways hold the lines, the chat service keeps the order, and the session store knows where everyone is.**',
    },
    { kind: 'heading', text: 'Key flow: a message to an online user' },
    {
      kind: 'text',
      text: 'Priya and Ravi are both online, but their phones happen to be connected to different gateway servers. Let’s follow one message from Priya’s thumb to Ravi’s screen, and watch the ticks travel back.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Sent, delivered, read',
        width: 800,
        height: 420,
        nodes: [priya, gwA, flowChat, flowDb, flowSessions, flowPubsub, gwB, ravi],
        edges: onlineEdges,
        steps: [
          {
            title: 'Priya sends a message',
            caption: 'Priya’s app shows the message at once with a clock icon, then sends it over her WebSocket. The `clientMsgId` lets the server recognize this message if the app has to send it again.',
            focus: ['priya', 'gwa'],
            activeEdges: ['a-gwa'],
            nodeState: { priya: { tone: 'busy', badge: 'sending' } },
            packets: [{ path: ['priya', 'gwa'], label: 'send' }],
            inspect: [
              {
                label: 'WebSocket event',
                content: lines(
                  '{ "type": "send", "conversationId": "c_12",',
                  '  "clientMsgId": "6f1c9e2a-…",',
                  '  "body": "Running 5 minutes late" }',
                ),
              },
            ],
          },
          {
            title: 'The gateway passes it on',
            caption: 'Gateway A adds the sender’s user id. It takes the id from the logged-in connection, never from the message, so nobody can pretend to be someone else. Then it forwards the event to the chat service instance that owns `c_12`.',
            focus: ['gwa', 'chat'],
            activeEdges: ['gwa-chat'],
            packets: [{ path: ['gwa', 'chat'], label: 'send c_12' }],
            inspect: [{ label: 'Forwarded', content: 'from=u_priya  device=d_3  conv=c_12  clientMsgId=6f1c9e2a-…' }],
          },
          {
            title: 'Check, then assign an id',
            caption: 'The chat service checks that Priya is a member of `c_12` and that this `clientMsgId` is new. Then it assigns the next time-ordered message id.',
            focus: ['chat'],
            nodeState: { chat: { tone: 'busy', badge: 'assign id' } },
            inspect: [
              {
                label: 'Checks',
                content: lines(
                  'member(c_12, u_priya)          yes (cached)',
                  'SET seen:u_priya:6f1c9e2a NX   ok (first time)',
                  'messageId                      1865093741203456001',
                ),
              },
            ],
          },
          {
            title: 'Store the message',
            caption: 'The message is written to the conversation’s partition, and Priya’s and Ravi’s inbox rows are updated. The store keeps three replicas.',
            focus: ['chat', 'msgdb'],
            activeEdges: ['chat-db'],
            packets: [{ path: ['chat', 'msgdb'], label: 'INSERT', tone: 'data' }],
            inspect: [
              {
                label: 'CQL',
                content: lines(
                  'INSERT INTO messages (conversation_id, bucket,',
                  '  message_id, sender_id, client_msg_id, body)',
                  'VALUES (12, 2078, 1865093741203456001, 42,',
                  '  6f1c9e2a-…, \'Running 5 minutes late\');',
                ),
              },
            ],
          },
          {
            title: 'The store confirms',
            caption: 'The write is confirmed once a majority of replicas, two of three, have it ([quorum](lesson:consistency-models)). Only now is the message safe from a single disk failure.',
            focus: ['chat', 'msgdb'],
            activeEdges: ['chat-db'],
            nodeState: { msgdb: { tone: 'ok', badge: '2 of 3 replicas' } },
            packets: [{ path: ['msgdb', 'chat'], label: 'ok', tone: 'data' }],
          },
          {
            title: 'Priya sees "sent"',
            caption: 'The chat service acknowledges through Gateway A, and Priya’s clock icon becomes one tick. "Sent" means stored, so the message survives even if Ravi never comes back online.',
            focus: ['chat', 'gwa', 'priya'],
            activeEdges: ['gwa-chat', 'a-gwa'],
            nodeState: { priya: { tone: 'ok', badge: 'sent' } },
            packets: [{ path: ['chat', 'gwa', 'priya'], label: 'ack', tone: 'response' }],
            inspect: [
              {
                label: 'WebSocket event',
                content: lines(
                  '{ "type": "ack", "clientMsgId": "6f1c9e2a-…",',
                  '  "messageId": "1865093741203456001" }',
                ),
              },
            ],
          },
          {
            title: 'Where is Ravi connected?',
            caption: 'The chat service looks Ravi up in the session store. He is online, on gateway server `gw-b-17`.',
            focus: ['chat', 'sessions'],
            activeEdges: ['chat-sess'],
            packets: [
              { path: ['chat', 'sessions'], label: 'GET session' },
              { path: ['sessions', 'chat'], label: 'gw-b-17', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Session store',
                content: lines(
                  'GET session:u_ravi',
                  '→ { "d_9": "gw-b-17" }   (device → gateway)',
                ),
              },
            ],
          },
          {
            title: 'Publish to Ravi’s gateway',
            caption: 'The chat service publishes the message on the channel of gateway `gw-b-17`, addressed to Ravi’s device.',
            focus: ['chat', 'pubsub'],
            activeEdges: ['chat-ps'],
            packets: [{ path: ['chat', 'pubsub'], label: 'gw:gw-b-17', tone: 'event' }],
            inspect: [
              {
                label: 'Publish',
                content: lines(
                  'PUBLISH gw:gw-b-17',
                  '  { "to": ["u_ravi/d_9"], "type": "message",',
                  '    "conversationId": "c_12",',
                  '    "messageId": "1865093741203456001", ... }',
                ),
              },
            ],
          },
          {
            title: 'Pub/sub delivers to Gateway B',
            caption: 'Gateway B is subscribed to its own channel, so it receives the message within milliseconds.',
            focus: ['pubsub', 'gwb'],
            activeEdges: ['ps-gwb'],
            packets: [{ path: ['pubsub', 'gwb'], label: 'message', tone: 'event' }],
          },
          {
            title: 'Ravi receives it',
            caption: 'Gateway B writes the message to Ravi’s WebSocket. His app stores it locally and shows it in the chat.',
            focus: ['gwb', 'ravi'],
            activeEdges: ['gwb-ravi'],
            nodeState: { ravi: { tone: 'ok', badge: 'new message' } },
            packets: [{ path: ['gwb', 'ravi'], label: 'message', tone: 'event' }],
          },
          {
            title: 'Ravi’s app reports "delivered"',
            caption: 'The app sends a delivered receipt with the newest id it has. The chat service records it in Ravi’s member row.',
            focus: ['ravi', 'gwb', 'chat'],
            activeEdges: ['gwb-ravi', 'gwb-chat'],
            packets: [{ path: ['ravi', 'gwb', 'chat'], label: 'delivered' }],
            inspect: [
              {
                label: 'Receipt and update',
                content: lines(
                  '{ "type": "delivered", "conversationId": "c_12",',
                  '  "upTo": "1865093741203456001" }',
                  '',
                  'UPDATE members SET last_delivered_id = 1865…001',
                  'WHERE conversation_id = 12 AND user_id = 77;',
                ),
              },
            ],
          },
          {
            title: 'Priya sees "delivered"',
            caption: 'The receipt travels to Priya the same way messages do: through pub/sub to her gateway. Her single tick becomes two.',
            focus: ['chat', 'pubsub', 'gwa', 'priya'],
            activeEdges: ['chat-ps', 'ps-gwa', 'a-gwa'],
            nodeState: { priya: { tone: 'ok', badge: 'delivered' } },
            packets: [{ path: ['chat', 'pubsub', 'gwa', 'priya'], label: 'delivered', tone: 'event' }],
          },
          {
            title: 'Ravi opens the chat',
            caption: 'When the message is on Ravi’s screen, his app sends a read receipt. One receipt covers every earlier message too, because ids are ordered.',
            focus: ['ravi', 'gwb', 'chat'],
            activeEdges: ['gwb-ravi', 'gwb-chat'],
            packets: [{ path: ['ravi', 'gwb', 'chat'], label: 'read' }],
            inspect: [{ label: 'Receipt', content: '{ "type": "read", "conversationId": "c_12", "upTo": "1865…001" }' }],
          },
          {
            title: 'Priya sees "read"',
            caption: 'The read receipt reaches Priya by the same route, and her ticks change color. If a receipt is lost, the next one carries a newer `upTo` and puts things right.',
            focus: ['chat', 'pubsub', 'gwa', 'priya'],
            activeEdges: ['chat-ps', 'ps-gwa', 'a-gwa'],
            nodeState: { priya: { tone: 'ok', badge: 'read' } },
            packets: [{ path: ['chat', 'pubsub', 'gwa', 'priya'], label: 'read', tone: 'event' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**"Sent" means stored. "Delivered" and "read" are just receipts that carry a number.**',
    },
    {
      kind: 'think',
      question: 'Priya’s phone loses signal right after sending, before the "sent" ack arrives. Her app sends the message again when it reconnects. Why doesn’t Ravi see it twice?',
      answer:
        'The second copy carries the same `clientMsgId`. The chat service remembers recent ids for each sender, so it spots the duplicate. It doesn’t store it again. It just repeats the original ack with the original message id. That `clientMsgId` is an [idempotency key](lesson:delivery-guarantees-and-idempotency) chosen by the client. Without it, retrying after a lost ack would create duplicates, and not retrying would lose messages.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A lost ack, then a safe resend',
        width: 800,
        height: 260,
        nodes: [rsPriya, rsGwA, rsChat, rsDb],
        edges: onlineEdges.filter((e) => ['a-gwa', 'gwa-chat', 'chat-db'].includes(e.id)),
        steps: [
          {
            title: 'Priya sends a message',
            caption: 'Priya taps send in the auto. Her app shows a clock icon and sends the event with its `clientMsgId`, exactly as in the first flow.',
            focus: ['priya', 'gwa', 'chat'],
            activeEdges: ['a-gwa', 'gwa-chat'],
            nodeState: { priya: { tone: 'busy', badge: 'sending' } },
            packets: [{ path: ['priya', 'gwa', 'chat'], label: 'send' }],
            inspect: [{ label: 'WebSocket event', content: lines('{ "type": "send", "conversationId": "c_12",', '  "clientMsgId": "6f1c9e2a-…",', '  "body": "Running 5 minutes late" }') }],
          },
          {
            title: 'The message is stored',
            caption: 'The chat service sees a new `clientMsgId`, assigns the message id and stores the message. From here it goes on to Ravi as usual, whatever happens to Priya’s phone.',
            focus: ['chat', 'msgdb'],
            activeEdges: ['chat-db'],
            nodeState: { msgdb: { tone: 'ok', badge: 'stored' } },
            packets: [
              { path: ['chat', 'msgdb'], label: 'INSERT', tone: 'data' },
              { path: ['msgdb', 'chat'], label: 'ok', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The ack is lost',
            caption: 'The auto goes under a flyover, and Priya’s signal drops just as the ack goes out. It never reaches her phone. Her app still shows the clock: it can’t tell whether the message arrived.',
            focus: ['chat', 'gwa', 'priya'],
            activeEdges: ['gwa-chat', 'a-gwa'],
            nodeState: { priya: { tone: 'error', badge: 'no signal' } },
            packets: [{ path: ['chat', 'gwa', 'priya'], label: 'ack (lost)', tone: 'error' }],
          },
          {
            title: 'Send it again',
            caption: 'The signal comes back. The app reconnects and sends the same event again, with the same `clientMsgId`. Not retrying could lose the message, so retrying has to be safe.',
            focus: ['priya', 'gwa', 'chat'],
            activeEdges: ['a-gwa', 'gwa-chat'],
            nodeState: { priya: { tone: 'busy', badge: 'resending' } },
            packets: [{ path: ['priya', 'gwa', 'chat'], label: 'send (again)' }],
          },
          {
            title: 'Spot the duplicate',
            caption: 'The chat service has already seen this `clientMsgId` from Priya. So it doesn’t store the message again and doesn’t deliver it to Ravi again. It just finds the id it assigned the first time.',
            focus: ['chat'],
            nodeState: { chat: { tone: 'busy', badge: 'duplicate' } },
            inspect: [
              {
                label: 'Checks',
                content: lines(
                  'SET seen:u_priya:6f1c9e2a NX   (nil): seen before',
                  'original messageId             1865093741203456001',
                  'store again?                   no',
                  'deliver to Ravi again?         no',
                ),
              },
            ],
          },
          {
            title: 'One tick, one copy',
            caption: 'The chat service repeats the original ack with the original message id, and the clock becomes one tick. The store holds one message and Ravi sees one copy. **A client-chosen id makes "send it again" safe.**',
            focus: ['chat', 'gwa', 'priya'],
            activeEdges: ['gwa-chat', 'a-gwa'],
            nodeState: { priya: { tone: 'ok', badge: 'sent' } },
            packets: [{ path: ['chat', 'gwa', 'priya'], label: 'ack (same id)', tone: 'response' }],
            inspect: [{ label: 'WebSocket event', content: lines('{ "type": "ack", "clientMsgId": "6f1c9e2a-…",', '  "messageId": "1865093741203456001" }') }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Ordering within a conversation' },
    {
      kind: 'text',
      text: 'Every member must see the same order. A reply must never appear above the message it answers. Phones sort messages by id, so the real question is: who hands out the ids, and do they always go up?\n\nA real post office makes no promise here. Two letters posted a day apart can arrive the other way round. Phone clocks can’t fix that for us: they’re often wrong, and two people typing at once share no clock ([time and ordering](lesson:time-clocks-and-ordering)). Server clocks are better, but not perfect. If two chat servers numbered messages for the same conversation, a few milliseconds of drift between their clocks could put a reply first.\n\nThe fix is to give each conversation one owner. The chat service routes messages by [consistent hashing](lesson:consistent-hashing) on the conversation id, so every message in `c_12` passes through one instance. That instance never hands out an id smaller than its last one: if its clock steps backward, it waits. Order from one sender is kept by the connection itself. Priya’s messages travel one WebSocket, over TCP, which delivers bytes in order.\n\n**One owner per conversation, and its numbers only go up.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'What Slack has published',
      text: 'In an [April 2023 post](https://slack.engineering/real-time-messaging/), Slack described channel servers that each own a subset of channels, assigned by consistent hashing. Gateway servers hold the clients’ WebSocket subscriptions. A channel server sends each message to every gateway subscribed to that channel. Slack wrote that the system delivers messages across the world in 500 ms.',
    },
    {
      kind: 'think',
      question: 'The chat instance that owns `c_12` crashes. Another instance takes over the conversation. How does it avoid handing out an id smaller than one already used?',
      answer:
        'Before it accepts anything, the new owner reads the newest message id in `c_12` from the store, and only assigns ids above it. Ids start with a timestamp and a takeover takes seconds, so its clock is normally well past that id anyway. The read guards against the rare clock that’s behind. During the handover, messages for `c_12` fail briefly and clients retry with the same `clientMsgId`, so nothing is duplicated or lost.',
    },
    { kind: 'heading', text: 'Key flow: a message to an offline user' },
    {
      kind: 'text',
      text: 'Now the post office’s other job: keeping letters for someone who isn’t home. This time, Ravi’s phone is in his pocket with the app closed. Priya sends him another message.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Stored now, notified, synced later',
        width: 800,
        height: 440,
        nodes: [offPriya, offGwA, offChat, offDb, offSessions, offPush, offApns, offRavi, offGwB],
        edges: offlineEdges,
        steps: [
          {
            title: 'Priya sends a message',
            caption: 'Priya sends "Are you still coming?" to Ravi. It reaches the chat service exactly as in the first flow.',
            focus: ['priya', 'gwa', 'chat'],
            activeEdges: ['a-gwa', 'gwa-chat'],
            nodeState: { ravi: { tone: 'warn', badge: 'offline' } },
            packets: [{ path: ['priya', 'gwa', 'chat'], label: 'send' }],
          },
          {
            title: 'Store it first',
            caption: 'The message is stored before anything else. Offline delivery is just normal storage: like a letter held at the post office, the message waits in Ravi’s conversation until he asks for it.',
            focus: ['chat', 'msgdb'],
            activeEdges: ['chat-db'],
            nodeState: { msgdb: { tone: 'ok', badge: 'stored' }, ravi: { tone: 'warn', badge: 'offline' } },
            packets: [{ path: ['chat', 'msgdb'], label: 'INSERT', tone: 'data' }],
          },
          {
            title: 'Priya gets one tick',
            caption: 'The chat service acks Priya through Gateway A, and her clock icon becomes one tick. "Sent" only means stored, so it doesn’t matter that Ravi’s phone is in his pocket.',
            focus: ['chat', 'gwa', 'priya'],
            activeEdges: ['gwa-chat', 'a-gwa'],
            nodeState: { priya: { tone: 'ok', badge: 'sent' }, ravi: { tone: 'warn', badge: 'offline' } },
            packets: [{ path: ['chat', 'gwa', 'priya'], label: 'ack', tone: 'response' }],
          },
          {
            title: 'Ravi has no session',
            caption: 'The session store has no entry for Ravi. His last connection closed and its entry expired, so there’s no gateway to publish to.',
            focus: ['chat', 'sessions'],
            activeEdges: ['chat-sess'],
            nodeState: { sessions: { tone: 'warn', badge: 'not found' } },
            packets: [
              { path: ['chat', 'sessions'], label: 'GET session' },
              { path: ['sessions', 'chat'], label: '(nil)', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Hand off to the push service',
            caption: 'The chat service queues a notification job and is done. The push service looks up Ravi’s registered devices and checks whether he muted this chat.',
            focus: ['chat', 'push'],
            activeEdges: ['chat-push'],
            packets: [{ path: ['chat', 'push'], label: 'notify u_ravi', tone: 'event' }],
            inspect: [
              {
                label: 'Notification job',
                content: lines(
                  '{ "userId": "u_ravi", "conversationId": "c_12",',
                  '  "messageId": "1865093790551237633",',
                  '  "title": "Priya" }',
                ),
              },
            ],
          },
          {
            title: 'Send through APNs',
            caption: 'Ravi has an iPhone, so the push service sends the notification to Apple’s push service, addressed by his device token.',
            focus: ['push', 'apns'],
            activeEdges: ['push-apns'],
            packets: [{ path: ['push', 'apns'], label: 'POST /3/device/…', tone: 'event' }],
            inspect: [
              {
                label: 'HTTP/2 request to APNs',
                content: lines(
                  'POST /3/device/<device-token>',
                  'Host: api.push.apple.com',
                  'apns-push-type: alert',
                  '',
                  '{ "aps": { "alert": { "title": "Priya",',
                  '    "body": "Are you still coming?" } } }',
                ),
              },
            ],
          },
          {
            title: 'Ravi’s phone shows it',
            caption: 'APNs delivers the notification over the phone’s own connection. It’s the "you have mail" card in Ravi’s letterbox. With end-to-end encryption, the server wouldn’t have the text; see below for how that’s handled.',
            focus: ['apns', 'ravi'],
            activeEdges: ['apns-ravi'],
            nodeState: { ravi: { tone: 'warn', badge: 'notified' } },
            packets: [{ path: ['apns', 'ravi'], label: 'notification', tone: 'event' }],
          },
          {
            title: 'Ravi opens the app',
            caption: 'The app opens a WebSocket. The load balancer, not drawn here, sends it to any gateway; this time it’s Gateway B.',
            focus: ['ravi', 'gwb'],
            activeEdges: ['ravi-gwb'],
            packets: [{ path: ['ravi', 'gwb'], label: 'connect' }],
          },
          {
            title: 'Register the session',
            caption: 'Gateway B records that Ravi is now reachable through it. From this moment, new messages for Ravi go straight to his WebSocket.',
            focus: ['gwb', 'sessions'],
            activeEdges: ['gwb-sess'],
            packets: [{ path: ['gwb', 'sessions'], label: 'SET session', tone: 'data' }],
            inspect: [{ label: 'Session store', content: 'SET session:u_ravi \'{"d_9":"gw-b-17"}\' EX 90' }],
          },
          {
            title: 'Ask for what was missed',
            caption: 'Ravi’s app keeps the id of the last message it has in each conversation. It sends those cursors so the server can work out what’s missing.',
            focus: ['ravi', 'gwb', 'chat'],
            activeEdges: ['ravi-gwb', 'gwb-chat'],
            packets: [{ path: ['ravi', 'gwb', 'chat'], label: 'sync' }],
            inspect: [
              {
                label: 'Sync request',
                content: lines(
                  '{ "type": "sync",',
                  '  "lastSyncAt": "2026-11-30T07:02:00Z",',
                  '  "cursors": { "c_12": "1865093741203456001" } }',
                ),
              },
            ],
          },
          {
            title: 'Read the missed messages',
            caption: 'The chat service checks Ravi’s inbox for conversations that changed since his last sync. For each one, it reads the messages after his cursor: one range read per conversation.',
            focus: ['chat', 'msgdb'],
            activeEdges: ['chat-db'],
            packets: [
              { path: ['chat', 'msgdb'], label: 'SELECT …' },
              { path: ['msgdb', 'chat'], label: '1 message', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'CQL',
                content: lines(
                  'SELECT conversation_id, last_message_id FROM inbox',
                  'WHERE user_id = 77;',
                  '',
                  'SELECT * FROM messages',
                  'WHERE conversation_id = 12 AND bucket = 2078',
                  '  AND message_id > 1865093741203456001;',
                ),
              },
            ],
          },
          {
            title: 'Ravi catches up',
            caption: 'Everything that waited for him goes down Ravi’s WebSocket, oldest first. His app stores the messages and clears the notification.',
            focus: ['chat', 'gwb', 'ravi'],
            activeEdges: ['gwb-chat', 'ravi-gwb'],
            nodeState: { ravi: { tone: 'ok', badge: 'caught up' } },
            packets: [{ path: ['chat', 'gwb', 'ravi'], label: 'missed messages', tone: 'response' }],
          },
          {
            title: 'Ravi’s app reports "delivered"',
            caption: 'Ravi’s app sends a delivered receipt up to the newest id it now has. The chat service records it in his member row, exactly as in the first flow.',
            focus: ['ravi', 'gwb', 'chat'],
            activeEdges: ['ravi-gwb', 'gwb-chat'],
            packets: [{ path: ['ravi', 'gwb', 'chat'], label: 'delivered' }],
          },
          {
            title: 'Priya sees two ticks',
            caption: 'The receipt reaches Priya through pub/sub (not drawn here), and her one tick becomes two. A read receipt follows when Ravi opens the chat. The message never waited in any server’s memory: it sat in the store until Ravi’s phone asked for it.',
            focus: ['chat', 'gwa', 'priya'],
            activeEdges: ['gwa-chat', 'a-gwa'],
            nodeState: { priya: { tone: 'ok', badge: 'delivered' } },
            packets: [{ path: ['chat', 'gwa', 'priya'], label: 'delivered', tone: 'event' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'A message arrives for Ravi during the half second between his gateway registering the session and his sync finishing. Could he miss it, or get it twice?',
      answer:
        'He can’t miss it. The session is registered before the sync starts, so the new message is pushed to his WebSocket. It’s also in the store for the sync to find. He might get it twice, once from each path. That’s harmless, because the app stores messages by message id and ignores an id it already has. Designing for "at least once, deduplicated by id" is much easier than trying to guarantee exactly once.',
    },
    {
      kind: 'text',
      text: '**Store first, notify second, and let the phone ask for what it missed.**',
    },
    { kind: 'heading', text: 'Key flow: a group message' },
    {
      kind: 'text',
      text: 'Priya’s Sunday cricket group has five members. A group message is stored once, then delivered to every member. The skill is in delivering it cheaply: one publish per gateway rather than one per member, and one notification per offline member.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One message, five members',
        width: 800,
        height: 480,
        nodes: [grpPriya, grpGwA, grpChat, grpDb, grpSessions, grpPubsub, grpGwB, grpGwC, grpPush, grpRavi, grpMeera, grpNeha, grpArjun],
        edges: groupEdges,
        steps: [
          {
            title: 'Priya writes to the group',
            caption: 'Priya sends "Nets at 7?" to the group `c_77`. It reaches the chat service instance that owns this conversation, as usual.',
            focus: ['priya', 'gwa', 'chat'],
            activeEdges: ['a-gwa', 'gwa-chat'],
            packets: [{ path: ['priya', 'gwa', 'chat'], label: 'send c_77' }],
          },
          {
            title: 'Store it once',
            caption: 'One row goes into the group’s partition, not one row per member. Each member’s inbox row gets the new message id.',
            focus: ['chat', 'msgdb'],
            activeEdges: ['chat-db'],
            packets: [{ path: ['chat', 'msgdb'], label: 'INSERT', tone: 'data' }],
          },
          {
            title: 'Priya sees "sent"',
            caption: 'As soon as the row is stored, Priya gets her ack and one tick. Delivering to four people takes longer, and she doesn’t wait for it.',
            focus: ['chat', 'gwa', 'priya'],
            activeEdges: ['gwa-chat', 'a-gwa'],
            nodeState: { priya: { tone: 'ok', badge: 'sent' } },
            packets: [{ path: ['chat', 'gwa', 'priya'], label: 'ack', tone: 'response' }],
          },
          {
            title: 'Who is in the group?',
            caption: 'The chat service needs the member list. It changes rarely, so the owner instance keeps it in memory and reloads it when someone joins or leaves.',
            focus: ['chat'],
            nodeState: { chat: { tone: 'busy', badge: '5 members' } },
            inspect: [{ label: 'Members of c_77 (cached)', content: 'u_priya, u_ravi, u_meera, u_neha, u_arjun' }],
          },
          {
            title: 'Where is everyone?',
            caption: 'One batched lookup returns every member’s session. Ravi and Meera share Gateway B, Neha is on Gateway C, and Arjun has no session.',
            focus: ['chat', 'sessions'],
            activeEdges: ['chat-sess'],
            packets: [
              { path: ['chat', 'sessions'], label: 'MGET 4 sessions' },
              { path: ['sessions', 'chat'], label: '3 found', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Session store',
                content: lines(
                  'MGET session:u_ravi session:u_meera',
                  '     session:u_neha session:u_arjun',
                  '→ gw-b-17, gw-b-17, gw-c-04, (nil)',
                ),
              },
            ],
          },
          {
            title: 'One publish per gateway',
            caption: 'The chat service groups recipients by gateway. Gateway B gets one message listing Ravi and Meera; Gateway C gets one for Neha. Two publishes instead of four.',
            focus: ['chat', 'pubsub'],
            activeEdges: ['chat-ps'],
            packets: [{ path: ['chat', 'pubsub'], label: '2 publishes', tone: 'event' }],
            inspect: [
              {
                label: 'Publishes',
                content: lines(
                  'PUBLISH gw:gw-b-17 { "to": ["u_ravi", "u_meera"], ... }',
                  'PUBLISH gw:gw-c-04 { "to": ["u_neha"], ... }',
                ),
              },
            ],
          },
          {
            title: 'Pub/sub reaches both gateways',
            caption: 'Each gateway receives the one message addressed to it.',
            focus: ['pubsub', 'gwb', 'gwc'],
            activeEdges: ['ps-gwb', 'ps-gwc'],
            packets: [
              { path: ['pubsub', 'gwb'], label: 'message', tone: 'event' },
              { path: ['pubsub', 'gwc'], label: 'message', tone: 'event' },
            ],
          },
          {
            title: 'Gateways write to each socket',
            caption: 'Gateway B writes the message to Ravi’s and Meera’s connections, and Gateway C to Neha’s, all at the same time.',
            focus: ['gwb', 'gwc', 'ravi', 'meera', 'neha'],
            activeEdges: ['gwb-ravi', 'gwb-meera', 'gwc-neha'],
            nodeState: { ravi: { tone: 'ok' }, meera: { tone: 'ok' }, neha: { tone: 'ok' } },
            packets: [
              { path: ['gwb', 'ravi'], label: 'message', tone: 'event' },
              { path: ['gwb', 'meera'], label: 'message', tone: 'event' },
              { path: ['gwc', 'neha'], label: 'message', tone: 'event' },
            ],
          },
          {
            title: 'Arjun gets a notification',
            caption: 'Arjun has no session, so the push service notifies him through APNs or FCM. If the group sends ten more messages in the next minute, he gets one updated notification, not ten.',
            focus: ['chat', 'push', 'arjun'],
            activeEdges: ['chat-push', 'push-arjun'],
            nodeState: { arjun: { tone: 'warn', badge: 'notified' } },
            packets: [{ path: ['chat', 'push', 'arjun'], label: 'notify', tone: 'event' }],
          },
          {
            title: 'Ravi and Meera read it',
            caption: 'Ravi and Meera open the group, and each app sends a read receipt with the newest id it has shown. The chat service records each one as that member’s `last_read_id`.',
            focus: ['ravi', 'meera', 'gwb', 'chat'],
            activeEdges: ['gwb-ravi', 'gwb-meera', 'gwb-chat'],
            nodeState: { ravi: { tone: 'ok', badge: 'read' }, meera: { tone: 'ok', badge: 'read' } },
            packets: [
              { path: ['ravi', 'gwb', 'chat'], label: 'read' },
              { path: ['meera', 'gwb', 'chat'], label: 'read' },
            ],
            inspect: [{ label: 'Receipt', content: '{ "type": "read", "conversationId": "c_77", "upTo": "1865…441" }' }],
          },
          {
            title: 'Receipts in a group',
            caption: 'The receipts reach Priya through pub/sub, like any message. Her app counts members whose `last_read_id` is at or above her message id: two of four so far. When every member is, the message is "read by all".',
            focus: ['chat', 'pubsub', 'gwa', 'priya'],
            activeEdges: ['chat-ps', 'ps-gwa', 'a-gwa'],
            packets: [{ path: ['chat', 'pubsub', 'gwa', 'priya'], label: 'read × 2', tone: 'event' }],
            nodeState: { priya: { tone: 'ok', badge: 'read by 2 of 4' } },
            inspect: [
              {
                label: 'members of c_77, last_read_id',
                content: lines(
                  'u_ravi    1865094002871357441   read',
                  'u_meera   1865094002871357441   read',
                  'u_neha    1865093998123008001   not yet',
                  'u_arjun   1865093741203456001   not yet',
                  '',
                  'Priya’s message: 1865094002871357441',
                ),
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'This works well up to our limit of 1,000 members. Groups with tens of thousands of members change the economics, the same way celebrities do in the [news feed](lesson:design-news-feed). Updating 50,000 inbox rows and sending 50,000 receipts per message is wasteful when most members aren’t looking. Such groups are usually handled like broadcast channels. Members fetch new messages when they open the group, and per-member receipts are turned off.\n\n**Store a group message once, then fan it out per gateway, not per member.**',
    },
    { kind: 'heading', text: 'Presence with heartbeats' },
    {
      kind: 'text',
      text: 'Presence answers one question: is Ravi online right now? The tricky part is that a phone can vanish without saying goodbye. It goes into a lift, the battery dies, and no "closing" message is ever sent. So the only reliable signal is silence. Ravi’s app sends a small **heartbeat** every 30 seconds. If none arrives for about 90 seconds, we treat him as offline.\n\nDeciding a peer is gone because it stopped sending heartbeats is the core idea of [failure detection](lesson:failure-detection-and-gossip). The WebSocket version is in [heartbeats and reconnection](lesson:real-time-communication).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Ravi goes online, then silently disappears',
        width: 800,
        height: 340,
        nodes: [presRavi, presGwB, presSessions, presPubsub, presGwA, presPriya],
        edges: presenceEdges,
        steps: [
          {
            title: 'Ravi connects',
            caption: 'When Ravi’s WebSocket opens, Gateway B writes his presence with a TTL (time to live) of 90 seconds. If nothing refreshes it, the entry disappears by itself.',
            focus: ['ravi', 'gwb', 'sessions'],
            activeEdges: ['ravi-gwb', 'gwb-sess'],
            packets: [{ path: ['gwb', 'sessions'], label: 'SET … EX 90', tone: 'data' }],
            inspect: [{ label: 'Session store', content: 'SET presence:u_ravi \'{"status":"online"}\' EX 90' }],
          },
          {
            title: 'Heartbeats keep him online',
            caption: 'Ravi’s app sends a tiny heartbeat to its gateway every 30 seconds. This also stops proxies from closing a connection that looks idle.',
            focus: ['ravi', 'gwb'],
            activeEdges: ['ravi-gwb'],
            loop: true,
            packets: [{ path: ['ravi', 'gwb'], label: 'heartbeat' }],
          },
          {
            title: 'The gateway refreshes in batches',
            caption: 'Gateway B doesn’t write once per heartbeat. Every 30 seconds it extends the TTLs of all its live users’ session and presence entries in one pipelined batch: it sends all the commands together without waiting for each reply. So 50,000 connections cost about one round trip, not 100,000.',
            focus: ['gwb', 'sessions'],
            activeEdges: ['gwb-sess'],
            loop: true,
            packets: [{ path: ['gwb', 'sessions'], label: 'EXPIRE batch', tone: 'data' }],
            inspect: [
              {
                label: 'One pipelined batch',
                content: lines(
                  'EXPIRE session:u_ravi 90',
                  'EXPIRE presence:u_ravi 90',
                  'EXPIRE session:u_kabir 90',
                  'EXPIRE presence:u_kabir 90',
                  '... the same for 49,998 more users,',
                  '    all sent together',
                ),
              },
            ],
          },
          {
            title: 'Priya opens her chat with Ravi',
            caption: 'Priya’s gateway reads Ravi’s current presence once, and her app shows "online" under his name.',
            focus: ['priya', 'gwa', 'sessions'],
            activeEdges: ['gwa-sess'],
            nodeState: { priya: { badge: 'Ravi: online' } },
            packets: [
              { path: ['gwa', 'sessions'], label: 'GET presence' },
              { path: ['sessions', 'gwa'], label: 'online', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Subscribe to changes',
            caption: 'Gateway A subscribes to Ravi’s presence channel, but only while Priya has the chat open. Pushing every change to every contact would multiply presence traffic for no benefit.',
            focus: ['gwa', 'pubsub'],
            activeEdges: ['ps-gwa'],
            packets: [{ path: ['gwa', 'pubsub'], label: 'SUBSCRIBE' }],
          },
          {
            title: 'Ravi’s phone goes silent',
            caption: 'Ravi steps into a lift. No close message is sent; the heartbeats just stop. For now, everyone still sees him as online.',
            focus: ['ravi', 'gwb'],
            nodeState: { ravi: { tone: 'error', badge: 'no signal' }, gwb: { tone: 'warn', badge: 'waiting' } },
          },
          {
            title: 'The gateway gives up',
            caption: 'After 90 seconds with no heartbeat, Gateway B closes the connection, deletes Ravi’s session and records his "last seen" time. If Gateway B itself had crashed, the TTL would expire and remove him anyway.',
            focus: ['gwb', 'sessions'],
            activeEdges: ['gwb-sess'],
            nodeState: { gwb: { tone: 'warn', badge: 'timed out' } },
            packets: [{ path: ['gwb', 'sessions'], label: 'last seen 10:42', tone: 'data' }],
            inspect: [
              {
                label: 'Session store',
                content: lines(
                  'DEL session:u_ravi',
                  'SET presence:u_ravi',
                  '  \'{"status":"offline","lastSeen":"10:42"}\'',
                ),
              },
            ],
          },
          {
            title: 'Announce the change',
            caption: 'Gateway B publishes the change on Ravi’s presence channel.',
            focus: ['gwb', 'pubsub'],
            activeEdges: ['gwb-ps'],
            packets: [{ path: ['gwb', 'pubsub'], label: 'offline', tone: 'event' }],
          },
          {
            title: 'Priya sees "last seen"',
            caption: 'Gateway A is subscribed, so it forwards the change and Priya’s app shows "last seen 10:42". Presence is always a little behind reality, which is fine for a status dot.',
            focus: ['pubsub', 'gwa', 'priya'],
            activeEdges: ['ps-gwa', 'gwa-priya'],
            nodeState: { priya: { tone: 'ok', badge: 'last seen 10:42' } },
            packets: [{ path: ['pubsub', 'gwa', 'priya'], label: 'offline', tone: 'event' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The timeout is a trade-off. A short one marks people offline quickly, but a phone switching from Wi-Fi to mobile data would flicker between online and offline. A long one is stable but slow to notice a dead phone. Presence is also the first thing to give up under load: if the session store is struggling, showing no status at all is better than delaying messages.\n\n**Phones don’t say goodbye. Ninety seconds of silence says it for them.**',
    },
    { kind: 'heading', text: 'End-to-end encryption, at a high level' },
    {
      kind: 'text',
      text: 'With TLS ([HTTPS and TLS](lesson:https-and-tls)), each hop is encrypted, but the server decrypts messages to process them. It’s a post office that opens every letter to sort it. End-to-end encryption seals the letter so only the people in the chat can open it: only their devices hold the keys. Here’s the idea. Building it correctly takes published, peer-reviewed protocols and expert review.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Each device makes its own keys.** When the app is installed, it creates a key pair. The private key never leaves the device. The public key is uploaded to a key directory on the server.',
        '**Starting a chat while Ravi is offline.** Ravi’s device uploads extra one-time public keys in advance. Priya’s app downloads Ravi’s public keys and combines them with her own to compute a shared secret. Ravi computes the same secret when he comes online and receives her first message, which carries her public keys. The server only ever saw public keys.',
        '**A new key for every message.** From that shared secret, both apps derive a fresh key for each message and then discard it. A key stolen later can’t decrypt messages from before.',
        '**The server relays ciphertext.** The `body` column holds bytes the server can’t read. Routing, storage, receipts and push still work, because they only need the conversation id, message id and recipients.',
      ],
    },
    {
      kind: 'text',
      text: 'Steps 2 and 3 describe two published protocols, both specified by Signal. The X3DH key agreement starts a session with an offline user. The Double Ratchet algorithm derives a fresh key for every message. Some things get harder with encryption:',
    },
    {
      kind: 'table',
      columns: ['Feature', 'What changes with end-to-end encryption'],
      rows: [
        ['Several devices per user', 'Each device has its own keys. A message is encrypted so each recipient device can decrypt it, which adds work and storage per device.'],
        ['Groups', 'Every member’s devices need the key. The sender either encrypts once per member device, or shares a group key with each member over their one-to-one sessions and then encrypts each message once.'],
        ['Media', 'A common approach: the sender encrypts the file with a fresh random key, uploads the encrypted file, and sends that key inside the encrypted message. The CDN only ever stores encrypted bytes.'],
        ['Push notifications', 'The server cannot put the text in the notification. It sends a generic alert, or the ciphertext for the app to decrypt on the phone before showing it.'],
        ['History on a new phone', 'The server’s copy is unreadable without keys, so history moves by an encrypted backup or a transfer from the old device.'],
        ['Server-side search, spam filtering', 'Not possible on content. Search runs on the device; abuse handling relies on user reports and metadata.'],
        ['Trust in keys', 'A malicious server could hand out a fake public key. Apps let users compare a key fingerprint, often called a safety number or security code, to detect this.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      text: 'End-to-end encryption hides message content, not everything. In this design the server still sees metadata: who messages whom, when, how often, and how large each message is. Hiding metadata needs further techniques that are beyond this lesson.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'What Signal and WhatsApp have published',
      text: 'Signal [announced in April 2016](https://signal.org/blog/whatsapp-complete/) that WhatsApp had completed its integration of the Signal Protocol. It said over a billion monthly active users were using it for end-to-end encryption, covering chats, group chats, attachments, voice notes and voice calls. The protocol’s specifications, including [X3DH](https://signal.org/docs/specifications/x3dh/) and the [Double Ratchet](https://signal.org/docs/specifications/doubleratchet/), are public.',
    },
    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'list',
      items: [
        '**Gateway deploys and crashes.** Restarting a gateway drops tens of thousands of connections at once. Drain gateways one at a time ([deployment strategies](lesson:deployment-strategies)), and have clients reconnect after a random delay with [exponential backoff](lesson:timeouts-retries-and-backoff), so reconnections don’t arrive as one spike.',
        '**Reconnect storms.** After a network blip in one region, millions of clients sync at once. Sync reads only from each device’s cursor, and the inbox table makes "what changed?" one partition read per user, so a reconnect costs little.',
        '**Hot conversations.** A huge, busy group concentrates load on one chat instance and one partition. Buckets cap partition size, and very large groups switch to channel-style pull delivery.',
        '**Receipt traffic.** Receipts carry an `upTo` id and are batched per conversation, so one receipt covers many messages. Read receipts can wait a second or two before sending, which merges bursts.',
        '**History reads.** Recent messages of active conversations are the most read. Each owner instance can keep the last few dozen messages per conversation in memory, as Slack’s channel servers keep recent history.',
        '**Cross-region chats.** If Priya is in London and Ravi in Bengaluru, each connects to a nearby gateway region. The conversation’s owner and its data live in one home region, and gateways forward to it ([multi-region](lesson:multi-region-architecture)).',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Connections', 'Separate gateway fleet', 'Chat logic in the same servers', 'Deploy chat logic without dropping connections; scale each separately. Costs one extra hop per message.'],
        ['Routing', 'Session store plus per-gateway channels', 'Per-user pub/sub channels', 'Also answers "is Ravi online?" for push. Costs one lookup per message.'],
        ['Ordering', 'One owner per conversation, server-assigned ids', 'Client timestamps', 'Same order for everyone. Costs a brief pause for a conversation during failover.'],
        ['Storage', 'Wide-column store, partitioned by conversation and bucket', 'Relational tables', 'Fast appends and recent-history reads at huge scale. Ad-hoc queries across conversations are hard.'],
        ['Delivery', 'At least once, deduplicated by id', 'Exactly once', 'Simple and correct with retries. Clients must ignore duplicate ids.'],
        ['Presence', 'In memory with TTLs, pushed only to open chats', 'Stored in the database, pushed to all contacts', 'Handles a million heartbeats per second. Status can lag by up to the timeout.'],
        ['Encryption', 'End-to-end, optional per product', 'TLS only', 'The server cannot read messages. Costs server-side search, previews and easy history transfer.'],
      ],
    },
  ],
  takeaways: [
    'Gateway servers hold long-lived WebSockets and nothing else. A session store maps each online user to their gateway, and pub/sub carries messages between servers.',
    '"Sent" means stored. "Delivered" and "read" are receipts that carry an up-to id, so one receipt covers many messages.',
    'Messages are partitioned by conversation and time bucket and sorted by time-ordered ids, so recent history is one sequential read.',
    'One owner per conversation hands out ids that only go up, so every member sees the same order. A client-chosen id makes resends harmless.',
    'Offline users get a push notification and catch up on reconnect by sending the last message id they have in each conversation.',
    'Presence comes from heartbeats and TTLs in memory. End-to-end encryption hides content from the server, but not metadata.',
  ],
  references: [
    {
      title: 'Real-time Messaging',
      url: 'https://slack.engineering/real-time-messaging/',
      source: 'Slack Engineering',
      note: 'How Slack routes messages through channel servers and gateway servers using consistent hashing. Intermediate.',
    },
    {
      title: 'How Discord Stores Billions of Messages',
      url: 'https://discord.com/blog/how-discord-stores-billions-of-messages',
      source: 'Discord',
      note: 'Choosing Cassandra and designing a partition key with time buckets for chat messages. Intermediate.',
    },
    {
      title: 'How Discord Stores Trillions of Messages',
      url: 'https://discord.com/blog/how-discord-stores-trillions-of-messages',
      source: 'Discord',
      note: 'The follow-up: data services with request coalescing, and the move to ScyllaDB. Advanced.',
    },
    {
      title: 'The X3DH Key Agreement Protocol',
      url: 'https://signal.org/docs/specifications/x3dh/',
      source: 'Signal',
      note: 'How two devices agree on a shared secret while one of them is offline. Advanced.',
    },
    {
      title: 'The Double Ratchet Algorithm',
      url: 'https://signal.org/docs/specifications/doubleratchet/',
      source: 'Signal',
      note: 'How each message gets a fresh key, so a stolen key cannot decrypt earlier messages. Advanced.',
    },
  ],
  explainIt:
    'Clients hold a WebSocket to one of many gateway servers, which only manage connections. A chat service owns each conversation through consistent hashing, so one instance assigns increasing, time-ordered message ids. A message is stored in a wide-column store, partitioned by conversation and time bucket, before the sender sees "sent". The chat service then finds each recipient’s gateway in an in-memory session store and publishes to that gateway’s pub/sub channel. Offline recipients get a push notification through APNs or FCM and catch up on reconnect by sending the last message id they have. Delivered and read receipts carry an up-to id. Presence comes from heartbeats with TTLs, and optional end-to-end encryption keeps message content on the devices.',
});
