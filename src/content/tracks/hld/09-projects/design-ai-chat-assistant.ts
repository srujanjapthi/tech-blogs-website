import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramGroup, DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Main architecture: nodes shared by the build-up and the send flow   */
/* ------------------------------------------------------------------ */

const client: DiagramNode = {
  id: 'client',
  label: 'Chat app',
  sublabel: 'web, mobile',
  kind: 'browser',
  x: 63,
  y: 250,
  w: 118,
  info: 'The web and mobile apps. They render the conversation, send each new message, and draw the answer token by token as the stream arrives.',
};

const gateway: DiagramNode = {
  id: 'gateway',
  label: 'API gateway',
  sublabel: 'auth + limits',
  kind: 'gateway',
  x: 225,
  y: 250,
  w: 134,
  info: 'Terminates TLS, verifies the user’s token, and applies per-user rate limits and quotas before any expensive work starts. It also holds the long-lived streaming connections. See [Reverse Proxies and API Gateways](lesson:reverse-proxies-and-api-gateways).',
};

const chat: DiagramNode = {
  id: 'chat',
  label: 'Chat service',
  sublabel: 'builds prompts',
  kind: 'service',
  x: 398,
  y: 250,
  w: 140,
  info: 'The orchestrator for one turn of a conversation. It saves the user’s message, loads history, fits a prompt into the context window, applies policies, calls the model, runs tools, and stores the answer. It’s stateless, so any instance can handle any request.',
};

const router: DiagramNode = {
  id: 'router',
  label: 'Model router',
  sublabel: 'admit + queue',
  kind: 'loadbalancer',
  x: 574,
  y: 250,
  w: 140,
  info: 'Chooses a GPU pool for the requested model, decides whether to admit the request now, queue it, or reject it, and picks a replica (preferring one that already has this conversation’s prompt prefix cached; see the prefix caching deep dive).',
};

const gpuA: DiagramNode = {
  id: 'gpuA',
  label: 'GPU pool A',
  sublabel: 'fast model',
  kind: 'llm',
  x: 726,
  y: 164,
  w: 124,
  info: 'Replicas of a smaller, faster model. Each replica is a group of GPUs holding one copy of the model weights and serving many sequences at once with continuous batching. See [Serving Large Language Models](lesson:serving-llms).',
};

const gpuB: DiagramNode = {
  id: 'gpuB',
  label: 'GPU pool B',
  sublabel: 'large model',
  kind: 'llm',
  x: 726,
  y: 340,
  w: 124,
  info: 'Replicas of a larger, more capable model. It costs more GPU time per token, so it’s offered to paid tiers and scaled separately from pool A.',
};

const tools: DiagramNode = {
  id: 'tools',
  label: 'Tool sandbox',
  sublabel: 'code, web search',
  kind: 'container',
  x: 225,
  y: 80,
  w: 150,
  info: 'Runs tool calls the model asks for (web search, executing Python) inside isolated sandboxes with time, memory and network limits. See [AI Agents and Tool Execution](lesson:ai-agents-and-tool-execution).',
};

const retrieval: DiagramNode = {
  id: 'retrieval',
  label: 'Retrieval',
  sublabel: 'file chunks',
  kind: 'vector',
  x: 405,
  y: 80,
  w: 140,
  info: 'A vector index of chunks from files users attached. The chat service fetches the most relevant chunks for a question and adds them to the prompt. See [RAG and Vector Search](lesson:rag-and-vector-search).',
};

const objstore: DiagramNode = {
  id: 'objstore',
  label: 'Object storage',
  sublabel: 'attachments',
  kind: 'storage',
  x: 600,
  y: 60,
  w: 152,
  info: 'Holds the original uploaded files. Cheap, durable and effectively unlimited. See [Object Storage and Blobs](lesson:object-storage).',
};

const msgdb: DiagramNode = {
  id: 'msgdb',
  label: 'Message store',
  sublabel: 'conversations',
  kind: 'database',
  x: 398,
  y: 420,
  w: 150,
  info: 'The filing cabinet: users, conversations and messages, sharded by user id so one user’s conversations live together. The model remembers nothing between requests, so this is the only memory a conversation has.',
};

const quota: DiagramNode = {
  id: 'quota',
  label: 'Quota store',
  sublabel: 'usage counters',
  kind: 'cache',
  x: 225,
  y: 420,
  w: 150,
  info: 'An in-memory key-value store holding rate-limit buckets and per-user token counters for the current day. Fast enough to check on every request.',
};

const usageQueue: DiagramNode = {
  id: 'usageQueue',
  label: 'Usage events',
  sublabel: 'event log',
  kind: 'queue',
  x: 555,
  y: 420,
  w: 138,
  info: 'A durable log of one event per completed message. Billing, dashboards and abuse detection consume it independently. See [Pub/Sub and Event Streaming](lesson:pub-sub-and-event-streaming).',
};

const metering: DiagramNode = {
  id: 'metering',
  label: 'Metering',
  sublabel: 'billing',
  kind: 'worker',
  x: 726,
  y: 420,
  w: 124,
  info: 'Consumes usage events, removes duplicates by event id, and aggregates tokens per user, day and model for billing and reports.',
};

const fleet: DiagramGroup = { id: 'fleet', label: 'GPU fleet', x: 656, y: 112, w: 140, h: 272 };

const archEdges: DiagramEdge[] = [
  { id: 'e-client-chat', from: 'client', to: 'chat' },
  { id: 'e-chat-gpuA', from: 'chat', to: 'gpuA' },
  { id: 'e-client-gw', from: 'client', to: 'gateway', hidden: true },
  { id: 'e-gw-chat', from: 'gateway', to: 'chat', hidden: true },
  { id: 'e-chat-db', from: 'chat', to: 'msgdb', hidden: true },
  { id: 'e-chat-router', from: 'chat', to: 'router', hidden: true },
  { id: 'e-router-a', from: 'router', to: 'gpuA', hidden: true },
  { id: 'e-router-b', from: 'router', to: 'gpuB', hidden: true },
  { id: 'e-chat-tools', from: 'chat', to: 'tools', hidden: true },
  { id: 'e-chat-retr', from: 'chat', to: 'retrieval', hidden: true },
  { id: 'e-retr-obj', from: 'retrieval', to: 'objstore', dashed: true, hidden: true },
  { id: 'e-gw-quota', from: 'gateway', to: 'quota', hidden: true },
  { id: 'e-chat-quota', from: 'chat', to: 'quota', hidden: true },
  { id: 'e-chat-usage', from: 'chat', to: 'usageQueue', hidden: true },
  { id: 'e-usage-meter', from: 'usageQueue', to: 'metering', hidden: true },
];

const allNodes = [client, gateway, chat, router, gpuA, gpuB, tools, retrieval, objstore, msgdb, quota, usageQueue, metering];

/** The finished architecture, everything visible, for the flow diagram. */
const flowNodes = allNodes.map((n) => ({ ...n, hidden: false }));
const flowEdges = archEdges
  .filter((e) => e.id !== 'e-client-chat' && e.id !== 'e-chat-gpuA')
  .map((e) => ({ ...e, hidden: false }));

/* ------------------------------------------------------------------ */
/* Attachment ingestion diagram                                        */
/* ------------------------------------------------------------------ */

const upClient: DiagramNode = { ...client, x: 75, y: 140, w: 125 };
const filesApi: DiagramNode = {
  id: 'filesApi',
  label: 'Files API',
  sublabel: 'part of the API',
  kind: 'service',
  x: 250,
  y: 200,
  w: 145,
  info: 'Creates attachment records and hands out short-lived upload URLs, so file bytes never pass through the application servers.',
};
const upStore: DiagramNode = { ...objstore, x: 430, y: 55 };
const ingestQueue: DiagramNode = {
  id: 'ingestQueue',
  label: 'Ingest queue',
  sublabel: 'jobs',
  kind: 'queue',
  x: 430,
  y: 230,
  w: 140,
  info: 'Buffers ingestion jobs so a burst of uploads doesn’t overwhelm the workers. See [Message Queues](lesson:message-queues).',
};
const ingestWorker: DiagramNode = {
  id: 'ingestWorker',
  label: 'Ingest worker',
  sublabel: 'chunk + embed',
  kind: 'worker',
  x: 615,
  y: 230,
  w: 146,
  info: 'Downloads the file, extracts its text, splits it into chunks, gets an embedding for each chunk, and writes them to the vector index.',
};
const embedModel: DiagramNode = {
  id: 'embedModel',
  label: 'Embed model',
  sublabel: 'makes vectors',
  kind: 'llm',
  x: 615,
  y: 55,
  w: 140,
  info: 'An embedding model: turns a piece of text into a vector of numbers so that similar meanings end up close together.',
};
const vectorIndex: DiagramNode = {
  id: 'vectorIndex',
  label: 'Vector index',
  sublabel: 'chunks + owner',
  kind: 'vector',
  x: 728,
  y: 140,
  w: 140,
  info: 'Stores each chunk’s vector with metadata (owner, conversation, attachment). Every query is filtered by owner, so one user can never retrieve another user’s file.',
};

/* ------------------------------------------------------------------ */
/* Tool use diagram                                                    */
/* ------------------------------------------------------------------ */

const toolClient: DiagramNode = { ...client, x: 80, y: 160 };
const toolChat: DiagramNode = { ...chat, x: 270, y: 160 };
const toolModel: DiagramNode = { ...gpuA, x: 480, y: 70, w: 140, label: 'GPU pool A', sublabel: 'the model' };
const toolSandbox: DiagramNode = { ...tools, x: 480, y: 250 };
const searchApi: DiagramNode = {
  id: 'searchApi',
  label: 'Search API',
  sublabel: 'allow-listed',
  kind: 'internet',
  x: 700,
  y: 250,
  w: 140,
  info: 'An external web search provider. The sandbox’s network policy allows this host and nothing else.',
};

/* ------------------------------------------------------------------ */
/* Resume-after-disconnect diagram                                     */
/* ------------------------------------------------------------------ */

const rClient: DiagramNode = { ...client, x: 66, y: 170 };
const rGateway: DiagramNode = { ...gateway, x: 232, y: 170 };
const chat1: DiagramNode = {
  id: 'chat1',
  label: 'Chat instance 1',
  sublabel: 'runs generation',
  kind: 'service',
  x: 410,
  y: 85,
  w: 165,
  info: 'The instance that started this answer. It reads tokens from the GPU and appends each event to the stream buffer, whether or not a client is connected.',
};
const chat2: DiagramNode = {
  id: 'chat2',
  label: 'Chat instance 2',
  sublabel: 'serves the resume',
  kind: 'service',
  x: 410,
  y: 255,
  w: 165,
  info: 'A different, stateless instance. It can serve the reconnecting client because the events live in the shared buffer, not in instance 1’s memory.',
};
const buffer: DiagramNode = {
  id: 'buffer',
  label: 'Stream buffer',
  sublabel: 'short-lived',
  kind: 'cache',
  x: 610,
  y: 170,
  w: 150,
  info: 'An append-only list of events per message, kept in memory for a few minutes. One option is a Redis stream with an expiry; Redis is a popular in-memory data store. It lets any instance replay what a client missed.',
};
const rGpu: DiagramNode = { ...gpuA, x: 730, y: 60, w: 130, sublabel: 'decoding' };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 11 pm and Priya is still at her desk in Pune, chasing a slow Postgres query. An hour ago she asked a chat assistant "Why is my Postgres query slow?" and attached her schema as a PDF. Seventy-nine messages later she types "And would an index on user_id help?" In under half a second the first words appear, and the rest flows in faster than she can read.\n\nIt looks like a chat app, but it breaks two assumptions most web systems rely on. One request can keep expensive hardware busy for many seconds. And two requests that look alike can differ in cost by a factor of a thousand. Almost every decision below follows from that.\n\nWe’ll design that kind of assistant, built on large language models (LLMs): *in the style of* the popular assistants, not a description of how any company built theirs.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The help desk with a forgetful clerk',
      text: 'Picture a help desk with one very good clerk who remembers nothing between visits. So before every answer, he reads Priya’s whole file again. Then he speaks the reply word by word as it comes to him. The thicker the file, the longer she waits for the first word.\n\nWhen the desk is busy, a guard hands out numbered slips and sometimes asks people to come back later. Files live in a filing cabinet between visits. Easy questions go to a quick junior clerk, hard ones to a pricier senior specialist. A thick file gets a summary note clipped to the front. And if Priya will be back in a minute, the clerk keeps her file open on his desk.',
    },
    {
      kind: 'table',
      caption: 'How the help desk maps to the design.',
      columns: ['At the help desk', 'In the design'],
      rows: [
        ['The clerk, who remembers nothing', 'The stateless model'],
        ['Priya’s file', 'The prompt: instructions, history, attachments'],
        ['Reading the file before the first word', 'Prefill, which sets the time to first token'],
        ['Speaking word by word', 'Decode, streamed to the app'],
        ['Numbered slips and the queue at the door', 'Admission control in the model router'],
        ['The filing cabinet', 'The message store'],
        ['Junior clerk and senior specialist', 'The fast and large model pools'],
        ['A summary note on a thick file', 'The rolling summary'],
        ['Keeping the file open on the desk', 'Prefix caching with replica affinity'],
      ],
    },
    {
      kind: 'text',
      text: 'The clerk is brilliant and forgetful. **Almost everything in this design is the desk we build around him.** We’ll follow [A Framework for Any Design](lesson:system-design-framework) step by step, and lean on [Serving Large Language Models](lesson:serving-llms) for how the model runs on GPUs.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Token', meaning: 'The unit a model reads and writes: a word or a piece of a word. In English, one token is roughly 4 characters or three quarters of a word.' },
        { term: 'Context window', meaning: 'The maximum number of tokens a model can consider at once: instructions, conversation history, attached content and the answer it’s writing.' },
        { term: 'Prefill and decode', meaning: '**Prefill** processes the whole prompt in one pass and produces the first token. **Decode** then generates one token at a time, each step reusing the cached work for earlier tokens (the KV cache, explained in [Serving Large Language Models](lesson:serving-llms)).' },
        { term: 'TTFT', meaning: 'Time to first token: how long the user stares at an empty reply. It’s mostly queue wait plus prefill.' },
        { term: 'Server-sent events (SSE)', meaning: 'A simple HTTP streaming format: the server keeps the response open and writes small `event:`/`data:` records as they become available. See [Real-Time: Polling, WebSockets and SSE](lesson:real-time-communication).' },
      ],
    },

    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Functional requirements: what the product must do.',
      columns: ['Requirement', 'What it means'],
      rows: [
        ['Conversations with history', 'Users create, list, rename and delete conversations. Every new message is answered with earlier messages taken into account.'],
        ['Streaming responses', 'The answer appears as it’s generated. The user can press **Stop** at any time.'],
        ['File attachments', 'Users attach PDFs, text, code or images and ask questions about them.'],
        ['Tool use', 'The model can call tools such as web search or running Python code, then use the results in its answer.'],
        ['Models and tiers', 'A fast model for everyone and a larger model for paid tiers. Free, Plus and Team plans have different limits.'],
        ['Usage limits', 'Per-minute request limits and daily token quotas, enforced per user and per tier.'],
        ['Safety', 'Policy checks on what users send and what the model writes, plus abuse detection.'],
      ],
    },
    {
      kind: 'table',
      caption: 'Non-functional requirements. The numbers are targets we chose for this exercise.',
      columns: ['Quality', 'Target'],
      rows: [
        ['Responsiveness', 'TTFT under about 2 seconds for 95 of every 100 requests (p95, see [percentiles](lesson:latency-and-throughput)) in normal load. Streaming faster than people read.'],
        ['Durability', 'A message the user sent, and an answer that finished, are never lost.'],
        ['Availability', '99.9% for the chat API. Under overload, degrade (queue, downgrade, reject free traffic) rather than fail for everyone.'],
        ['Cost efficiency', 'GPUs are the dominant cost, so keep them busy and avoid wasted tokens.'],
        ['Privacy', 'Conversation content is visible only to its owner. Logs and metrics carry ids and counts, not message text.'],
      ],
    },
    {
      kind: 'think',
      question: 'Which requirement here is least like a normal web app, and why does it matter for the design?',
      answer: 'Streaming long, expensive answers. A typical API call finishes in milliseconds on cheap CPUs. Here one answer can hold a connection open for 10–30 seconds and keep a slot on a GPU busy the whole time. So you plan capacity in **concurrent streams and tokens per second**, not just requests per second. And you need admission control, because you can’t add GPUs as quickly as web servers.',
    },

    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'How big is this? The numbers below are made up for the exercise, not data about any real product. What matters is the arithmetic, as in [Back-of-the-Envelope Estimation](lesson:back-of-the-envelope).',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Traffic, tokens and concurrent streams (assumptions labeled).',
      code: `Assumptions
  Daily active users (DAU)          10 million
  Messages per user per day         15
  Input tokens per message          3,000  (instructions + history + new text)
  Output tokens per message         500
  Peak traffic                      3x the daily average

Messages
  10M x 15                        = 150M messages/day
  150M / 86,400 s                 ≈ 1,740 messages/s on average
  x 3                             ≈ 5,200 messages/s at peak

Tokens
  Input:  150M x 3,000            = 450 billion tokens/day
  Output: 150M x 500              = 75 billion tokens/day
  Output rate: 75B / 86,400 s     ≈ 870,000 tokens/s average, ≈ 2.6M/s peak

Concurrent streams (Little's law: in flight = arrival rate x time)
  One answer: 500 tokens at ~50 tokens/s ≈ 10 s, plus ~1 s to first token
  Average: 1,740/s x 11 s         ≈ 19,000 open streams
  Peak:    5,200/s x 11 s         ≈ 57,000 open streams`,
    },
    {
      kind: 'text',
      text: 'The last block holds the surprise. 5,200 messages a second is modest, but each answer takes about 11 seconds, so at peak about 57,000 answers are being written at once. Now let’s turn those streams into GPUs.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'GPU replicas and storage (assumptions labeled).',
      code: `GPU replicas (a replica = the GPUs holding one copy of a model)
  Assume one replica decodes ~50 sequences at once at ~50 tokens/s each
    = ~2,500 output tokens/s per replica (real figures vary widely
      with model size, hardware and batch size)
  By throughput: 2.6M / 2,500     ≈ 1,040 replicas at peak
  By streams:    57,000 / 50      ≈ 1,140 replicas at peak
  Plan for roughly 1,100 replicas at peak, plus headroom.
  (Simplified: prefill of the 3,000 input tokens also costs GPU time.)

Message storage
  User text + answer + metadata   ≈ 4 KB per message
  150M x 4 KB                     = 600 GB/day ≈ 220 TB/year (before replicas)

Attachments
  Assume 2% of messages carry a file averaging 1 MB
  150M x 0.02 x 1 MB              = 3 TB/day ≈ 1.1 PB/year`,
    },
    {
      kind: 'list',
      items: [
        '**The GPU fleet dominates.** About 1,100 replicas at peak, each several GPUs, is where nearly all the money goes. Everything else is ordinary web scale.',
        '**Input tokens outnumber output six to one** (450B vs 75B a day): the clerk rereads the whole file every visit. Trimming and caching the prompt is the biggest cost lever, which is why context management and prefix caching get deep dives.',
        '**Connections are long-lived.** The open-stream numbers come from [Little’s law](lesson:latency-and-throughput): requests in flight equal arrival rate times how long each one lasts. Tens of thousands of open streams shape the gateway and how we deploy.',
        '**Storage is large but routine.** Hundreds of terabytes of messages per year needs [sharding](lesson:sharding); petabytes of files belong in [object storage](lesson:object-storage).',
      ],
    },
    {
      kind: 'text',
      text: '**The size of this system isn’t in its requests. It’s in tokens and open streams.**',
    },

    { kind: 'heading', text: 'API' },
    {
      kind: 'text',
      text: 'Priya’s app needs one call above all: send a message and get the answer back as it’s written. The answer flows one way, server to client, so we use **server-sent events**. They run over plain HTTP and pass through ordinary load balancers and proxies.\n\nIf her phone loses signal just after she taps Send, the app can’t tell whether the message arrived, so it sends again. A `client_message_id` chosen by the app makes that retry safe: the server sees the same id and doesn’t create a duplicate (see [Delivery Guarantees and Idempotency](lesson:delivery-guarantees-and-idempotency)).',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'Sending a message. The response stays open and streams events.',
      code: `POST /v1/conversations/c_91d/messages HTTP/1.1
Host: api.chat.example
Authorization: Bearer eyJhbGciOiJFUzI1NiIs...
Accept: text/event-stream
Content-Type: application/json

{
  "client_message_id": "cm_5521",
  "content": "Why is my Postgres query slow?",
  "attachments": ["att_77"],
  "model": "fast",
  "tools": ["web_search", "python"]
}`,
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'The response: one HTTP response whose body is a series of events. A blank line ends each event; a line starting with a colon is a comment, used here as a keep-alive.',
      code: `HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-cache

id: 0
event: message_start
data: {"message_id":"m_1204","model":"fast-v3"}

id: 1
event: delta
data: {"text":"A slow query usually means"}

id: 2
event: delta
data: {"text":" the planner chose a sequential scan"}

: keep-alive

id: 213
event: message_end
data: {"stop_reason":"end_turn","usage":{"input_tokens":6390,"output_tokens":512}}`,
    },
    {
      kind: 'text',
      text: 'Read it from the top. `message_start` gives the app the new message’s id, `m_1204`. Each `delta` carries the next few words. The `: keep-alive` comment just keeps the connection from looking idle. `message_end` says why the model stopped and what the turn used: 6,390 tokens in, 512 out. Every event also has an `id`, which matters when a stream breaks.',
    },
    {
      kind: 'table',
      caption: 'The rest of the API.',
      columns: ['Endpoint', 'Purpose'],
      rows: [
        ['`POST /v1/conversations`', 'Create a conversation.'],
        ['`GET /v1/conversations?cursor=…`', 'List the user’s conversations, newest first, with [cursor pagination](lesson:apis-rest-graphql-grpc) (the response includes a cursor marking where the next page starts).'],
        ['`GET /v1/conversations/{id}/messages?before=…`', 'Load a page of older messages when the user scrolls up.'],
        ['`GET /v1/messages/{id}/stream`', 'Resume a stream after a disconnect. The client sends `Last-Event-ID` with the last event id it saw.'],
        ['`POST /v1/messages/{id}/cancel`', 'The **Stop** button: end generation and free the GPU slot.'],
        ['`POST /v1/attachments`', 'Register a file and receive a short-lived upload URL for object storage.'],
        ['`GET /v1/usage`', 'Remaining quota for today, shown in the app.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Two streaming details that catch people out',
      text: 'First, the browser’s built-in `EventSource` only makes GET requests and can’t set custom headers. So web clients usually read this POST stream with `fetch()` and parse the SSE format themselves. Second, once the `200 OK` and the first bytes are sent, the status code can’t change. An error halfway through an answer (overload, a safety stop) has to travel as an `error` event inside the stream, and clients must handle it.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'What a real model API streams',
      text: 'Anthropic’s [streaming documentation](https://platform.claude.com/docs/en/build-with-claude/streaming) for its Messages API uses server-sent events with named types, from `message_start` through `content_block_delta` events to `message_stop`, plus `ping` events. Errors such as `overloaded_error` can arrive as an `error` event mid-stream, the case described above.',
    },

    { kind: 'heading', text: 'Data model' },
    {
      kind: 'text',
      text: 'Start with what the app asks most: "Priya’s conversations, newest first" and "the latest messages of this conversation, in order". The schema follows from those two reads (see [Data Modeling and Choosing a Database](lesson:choosing-a-database)).\n\nMessages are numbered within each conversation (`seq`), which gives a natural order and a cheap way to say "everything after message 60". We shard by `user_id` and store it on every row, so all of Priya’s data lives on one shard and every hot query includes the shard key.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Core tables (PostgreSQL syntax). Raw usage events live in the event log; this table is the daily aggregate.',
      code: `CREATE TABLE users (
  id          text PRIMARY KEY,
  email       text UNIQUE NOT NULL,
  tier        text NOT NULL,               -- 'free' | 'plus' | 'team'
  created_at  timestamptz NOT NULL
);

CREATE TABLE conversations (
  id            text PRIMARY KEY,
  user_id       text NOT NULL REFERENCES users(id),
  title         text,
  summary       text,                      -- rolling summary of older messages
  summary_upto  int NOT NULL DEFAULT 0,    -- last seq the summary covers
  last_seq      int NOT NULL DEFAULT 0,
  updated_at    timestamptz NOT NULL
);
CREATE INDEX ON conversations (user_id, updated_at DESC);

CREATE TABLE messages (
  conversation_id  text NOT NULL REFERENCES conversations(id),
  seq              int  NOT NULL,          -- 1, 2, 3 ... within a conversation
  id               text UNIQUE NOT NULL,
  user_id          text NOT NULL,          -- shard key
  role             text NOT NULL,          -- 'user' | 'assistant' | 'tool'
  content          text NOT NULL,
  extras           jsonb,                  -- tool calls, citations, file refs
  model            text,
  input_tokens     int,
  output_tokens    int,
  client_msg_id    text,
  created_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, seq),
  UNIQUE (conversation_id, client_msg_id)  -- makes retried sends idempotent
);

CREATE TABLE attachments (
  id               text PRIMARY KEY,
  user_id          text NOT NULL,
  conversation_id  text,
  object_key       text NOT NULL,          -- path in object storage
  mime_type        text NOT NULL,
  size_bytes       bigint NOT NULL,
  status           text NOT NULL,          -- 'pending' | 'ready' | 'failed'
  created_at       timestamptz NOT NULL
);

CREATE TABLE usage_daily (
  user_id        text NOT NULL,
  day            date NOT NULL,
  model          text NOT NULL,
  input_tokens   bigint NOT NULL,
  output_tokens  bigint NOT NULL,
  PRIMARY KEY (user_id, day, model)
);`,
    },
    {
      kind: 'text',
      text: 'Three lines carry most of the design. The primary key `(conversation_id, seq)` keeps a conversation’s messages together and in order. `UNIQUE (conversation_id, client_msg_id)` makes a retried insert do nothing. `summary` and `summary_upto` are the note clipped to the front of the file. **The filing cabinet is shaped by the two questions it hears all day.**',
    },

    { kind: 'heading', text: 'Architecture, one component at a time' },
    {
      kind: 'text',
      text: 'We start with the smallest thing that works. Then we add one component at a time, and only when a requirement asks for it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building up the chat assistant',
        width: 800,
        height: 480,
        nodes: allNodes.map((n) =>
          n.id === 'client' || n.id === 'chat' || n.id === 'gpuA' ? n : { ...n, hidden: true },
        ),
        edges: archEdges,
        groups: [{ ...fleet, hidden: true }],
        steps: [
          {
            title: 'The core loop',
            caption: 'The simplest version: the app sends a message to a chat service, which forwards a prompt to a model running on GPUs and passes the tokens back as they arrive. That’s enough for a demo. But nothing is stored, nobody is authenticated, and one model serves everyone.',
            focus: ['client', 'chat', 'gpuA'],
            activeEdges: ['e-client-chat', 'e-chat-gpuA'],
          },
          {
            title: 'Add an API gateway',
            caption: 'Every request now passes a gateway that verifies the user’s token and applies rate limits *before* any GPU time is spent. It also holds the long-lived streaming connections, so the services behind it stay simple and stateless.',
            show: ['gateway', 'e-client-gw', 'e-gw-chat'],
            hide: ['e-client-chat'],
            focus: ['client', 'gateway', 'chat'],
            activeEdges: ['e-client-gw', 'e-gw-chat'],
          },
          {
            title: 'Store conversations',
            caption: 'Like the clerk, the model remembers nothing between requests. To answer message 80 in context, the chat service must load the earlier messages and send them again every turn. A sharded message store, our filing cabinet, holds conversations and messages.',
            show: ['msgdb', 'e-chat-db'],
            focus: ['chat', 'msgdb'],
            activeEdges: ['e-chat-db'],
          },
          {
            title: 'Add a model router',
            caption: 'GPUs can’t be added in seconds, so at peak some requests must wait or be turned away. A model router sits in front of the GPUs, decides whether to admit, queue or reject each request, and chooses a replica (one copy of the model on its own GPUs). It’s the guard handing out slips at the door: the one place where overload is handled on purpose.',
            show: ['router', 'e-chat-router', 'e-router-a'],
            hide: ['e-chat-gpuA'],
            focus: ['chat', 'router', 'gpuA'],
            activeEdges: ['e-chat-router', 'e-router-a'],
          },
          {
            title: 'Add a second model pool',
            caption: 'Paid tiers also get the senior specialist: a larger, slower, more expensive model. It runs in its own GPU pool, so it scales separately and a surge on one model can’t starve the other. The router now also picks the pool from the requested model.',
            show: ['gpuB', 'fleet', 'e-router-b'],
            focus: ['router', 'gpuA', 'gpuB'],
            activeEdges: ['e-router-a', 'e-router-b'],
          },
          {
            title: 'Run tools in a sandbox',
            caption: 'When the model asks to search the web or run code, the chat service executes that tool in an isolated sandbox with strict time, memory and network limits, then feeds the result back to the model.',
            show: ['tools', 'e-chat-tools'],
            focus: ['chat', 'tools'],
            activeEdges: ['e-chat-tools'],
          },
          {
            title: 'Store attachments in object storage',
            caption: 'A 50-page PDF doesn’t belong in the message store. Uploaded files go to [object storage](lesson:object-storage), which is cheap and durable. The app uploads straight to it, as the attachment flow below shows.',
            show: ['objstore'],
            focus: ['objstore'],
          },
          {
            title: 'Retrieve from attached files',
            caption: 'A whole PDF rarely fits the prompt budget. A background pipeline splits each file into chunks and embeds them into a vector index, and for each question the chat service retrieves only the relevant chunks ([RAG](lesson:rag-and-vector-search)).',
            show: ['retrieval', 'e-chat-retr', 'e-retr-obj'],
            focus: ['chat', 'retrieval', 'objstore'],
            activeEdges: ['e-chat-retr', 'e-retr-obj'],
          },
          {
            title: 'Enforce quotas',
            caption: 'A fast in-memory store keeps [rate-limit](lesson:rate-limiting) buckets and today’s token count per user. The gateway reads it before admitting a request; the chat service adds the tokens used when an answer finishes.',
            show: ['quota', 'e-gw-quota', 'e-chat-quota'],
            focus: ['gateway', 'quota', 'chat'],
            activeEdges: ['e-gw-quota', 'e-chat-quota'],
          },
          {
            title: 'Publish usage events',
            caption: 'Each finished message also produces a usage event on a durable log ([event streaming](lesson:pub-sub-and-event-streaming)). Writing one small event is fast, so the answer is never held up by billing.',
            show: ['usageQueue', 'e-chat-usage'],
            focus: ['chat', 'usageQueue'],
            activeEdges: ['e-chat-usage'],
          },
          {
            title: 'Add a metering consumer',
            caption: 'A metering worker reads the log at its own pace, drops duplicates by event id, and adds up tokens per user, day and model for billing. If it’s slow or down for an hour, events wait in the log and nothing is lost.',
            show: ['metering', 'e-usage-meter'],
            focus: ['usageQueue', 'metering'],
            activeEdges: ['e-usage-meter'],
          },
          {
            title: 'The whole picture',
            caption: 'The synchronous path is gateway → chat service → router → GPU and back. Storage, tools and retrieval hang off the chat service. Metering is asynchronous. Every box except the GPUs is ordinary, horizontally scalable infrastructure.',
          },
        ],
      },
    },

    { kind: 'heading', text: 'Key flow: sending a message' },
    {
      kind: 'text',
      text: 'Back to Priya: user `u_42` on the Free tier, 79 messages into conversation `c_91d`. Let’s follow her question, "And would an index on user_id help?", through the finished system, hop by hop.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One message, end to end',
        width: 800,
        height: 480,
        nodes: flowNodes,
        edges: flowEdges,
        groups: [fleet],
        steps: [
          {
            title: 'The app sends the message',
            caption: 'Priya’s app POSTs the new message and asks for an event stream in reply. It includes a `client_message_id`, so a retry after a network blip can’t create a duplicate.',
            focus: ['client', 'gateway'],
            activeEdges: ['e-client-gw'],
            packets: [{ path: ['client', 'gateway'], label: 'POST /messages' }],
            inspect: [
              {
                label: 'HTTP request',
                content: 'POST /v1/conversations/c_91d/messages HTTP/1.1\nAuthorization: Bearer eyJhbGciOi...\nAccept: text/event-stream\nContent-Type: application/json\n\n{ "client_message_id": "cm_5521",\n  "content": "And would an index on user_id help?",\n  "model": "fast" }',
              },
            ],
          },
          {
            title: 'The gateway checks limits',
            caption: 'The gateway verifies the token, then checks two things in the quota store: the per-minute request bucket and today’s token count. Both have room, so the request goes through. If either were full, Priya would get `429 Too Many Requests` with a `Retry-After` header right here, before any GPU work.',
            focus: ['gateway', 'quota'],
            activeEdges: ['e-gw-quota'],
            packets: [
              { path: ['gateway', 'quota'], label: 'check u_42' },
              { path: ['quota', 'gateway'], label: 'allow', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'Quota check',
                content: 'Rate limit (token bucket, per user)\n  tier free: 10 requests/min, burst 10\n  bucket rl:u_42 -> 6 left           allow\n\nDaily model-token quota\n  GET quota:u_42:2026-11-29 -> 182400\n  free-tier limit           -> 250000\n  worst case this message   -> ~10,500   allow',
              },
            ],
          },
          {
            title: 'Forward to the chat service',
            caption: 'The gateway forwards the request on the private network, adding the verified user id and tier so the chat service doesn’t need to check the token again. It keeps the client’s connection open for the stream.',
            focus: ['gateway', 'chat'],
            activeEdges: ['e-gw-chat'],
            nodeState: { client: { note: 'waiting for first token…' } },
            packets: [{ path: ['gateway', 'chat'], label: 'turn request' }],
            inspect: [
              {
                label: 'Internal request',
                content: 'POST /internal/turns\nX-User-Id: u_42\nX-Tier: free\nX-Request-Id: req_3be1\n\n{ "conversation_id": "c_91d", "model": "fast",\n  "client_message_id": "cm_5521",\n  "content": "And would an index on user_id help?" }',
              },
            ],
          },
          {
            title: 'Save the user’s message first',
            caption: 'Before any model work, the chat service writes Priya’s message. If a GPU fails a second later, her question isn’t lost and the app can retry. The unique key on `client_msg_id` turns a duplicate send into a no-op.',
            focus: ['chat', 'msgdb'],
            activeEdges: ['e-chat-db'],
            nodeState: { client: { note: 'waiting for first token…' } },
            packets: [{ path: ['chat', 'msgdb'], label: 'INSERT', tone: 'data' }],
            inspect: [
              {
                label: 'SQL',
                content: "INSERT INTO messages (conversation_id, seq, id, user_id,\n  role, content, client_msg_id)\nVALUES ('c_91d', 80, 'm_1203', 'u_42', 'user',\n  'And would an index on user_id help?', 'cm_5521')\nON CONFLICT (conversation_id, client_msg_id) DO NOTHING;",
              },
            ],
          },
          {
            title: 'Load the history',
            caption: 'The conversation has 79 earlier messages, too many to resend in full every time. So the chat service loads the summary note for messages 1–60, plus messages 61–79 word for word.',
            focus: ['chat', 'msgdb'],
            activeEdges: ['e-chat-db'],
            nodeState: { msgdb: { badge: '19 rows' }, client: { note: 'waiting for first token…' } },
            packets: [{ path: ['msgdb', 'chat'], label: 'summary + 19', tone: 'data' }],
            inspect: [
              {
                label: 'SQL',
                content: "SELECT summary, summary_upto FROM conversations\nWHERE id = 'c_91d';            -- summary_upto = 60\n\nSELECT seq, role, content FROM messages\nWHERE conversation_id = 'c_91d' AND seq > 60\nORDER BY seq;                    -- 19 rows (61-79)",
              },
            ],
          },
          {
            title: 'Build the prompt',
            caption: 'The chat service puts the prompt together within the model’s context window, leaving room for the answer. Stable parts go first (instructions, tool definitions, summary), so the start matches last turn’s prompt and can be reused from cache. It also runs a fast input safety check. This question needs no tool and no file search, so the sandbox, retrieval and object storage sit idle this turn.',
            focus: ['chat'],
            nodeState: { chat: { tone: 'busy', badge: 'assembling' }, client: { note: 'waiting for first token…' } },
            inspect: [
              {
                label: 'Prompt budget (128,000 window)',
                content: 'instructions + safety policy       1,100\ntool definitions                     650\nsummary of messages 1-60             700\nmessages 61-79 verbatim            3,900\nnew user message                      40\n----------------------------------------\ninput total                        6,390\nreserved for the answer            4,096\ninput safety check                  pass',
              },
            ],
          },
          {
            title: 'Ask the model router',
            caption: 'The chat service sends an inference request: the model, the tier (which sets queue priority), a cap on output tokens, and an affinity key so the router can prefer a replica that already holds this conversation’s prefix.',
            focus: ['chat', 'router'],
            activeEdges: ['e-chat-router'],
            nodeState: { client: { note: 'waiting for first token…' } },
            packets: [{ path: ['chat', 'router'], label: 'generate' }],
            inspect: [
              {
                label: 'Inference request',
                content: '{\n  "model": "fast-v3",\n  "priority": "free",\n  "max_tokens": 4096,\n  "stream": true,\n  "affinity_key": "c_91d",\n  "input_tokens": 6390,\n  "messages": [ ... ]\n}',
              },
            ],
          },
          {
            title: 'Admit and dispatch',
            caption: 'Priya’s request names the fast model, so it goes to pool A, not pool B. Pool A’s queue is short, so the router admits the request and sends it to replica a-117, which served this conversation last turn and still has its prefix in cache.',
            focus: ['router', 'gpuA'],
            activeEdges: ['e-router-a'],
            nodeState: { client: { note: 'waiting for first token…' } },
            packets: [{ path: ['router', 'gpuA'], label: 'to a-117' }],
            inspect: [
              {
                label: 'Router decision',
                content: 'pool A (fast-v3): 140 replicas\n  queue wait p95, last 30 s: 0.4 s     admit\naffinity c_91d -> replica a-117\n  a-117: 46 active sequences\n  a-117: KV cache 71% used, prefix cached',
              },
            ],
          },
          {
            title: 'Prefill on the GPU',
            caption: 'The clerk still has Priya’s file open. The replica finds 6,350 of the 6,390 input tokens already in its prefix cache, so prefill only has to process the 40 new ones, and the first token is ready quickly. Without the cache, all 6,390 tokens would be processed again.',
            focus: ['gpuA'],
            nodeState: { gpuA: { tone: 'busy', badge: 'prefill' }, client: { note: 'waiting for first token…' } },
            inspect: [
              {
                label: 'Replica a-117',
                content: 'prefix cache hit        6,350 tokens\nnew tokens to prefill      40 tokens\nqueue wait               0.2 s\nprefill + first token    0.1 s\nTTFT seen by the user   ~0.4 s (incl. network)',
              },
            ],
          },
          {
            title: 'Tokens stream back',
            caption: 'The replica decodes one token per step while batching with ~46 other conversations. Tokens flow back through the router and chat service to the gateway, which writes each one into the open response as an SSE event. Each event carries one or a few tokens.',
            focus: ['gpuA', 'router', 'chat', 'gateway', 'client'],
            activeEdges: ['e-router-a', 'e-chat-router', 'e-gw-chat', 'e-client-gw'],
            nodeState: { gpuA: { tone: 'busy', badge: 'decoding' }, client: { tone: 'ok', note: 'text appearing…' } },
            packets: [{ path: ['gpuA', 'router', 'chat', 'gateway', 'client'], label: 'delta', tone: 'response' }],
            loop: true,
            inspect: [
              {
                label: 'Event stream',
                content: 'id: 0\nevent: message_start\ndata: {"message_id":"m_1204","model":"fast-v3"}\n\nid: 1\nevent: delta\ndata: {"text":"Yes, if the query filters on"}\n\nid: 2\nevent: delta\ndata: {"text":" user_id. Check the plan with"}',
              },
            ],
          },
          {
            title: 'Store the finished answer',
            caption: 'The model emits its end-of-turn token after 512 tokens. The chat service writes the complete answer as one row with its token counts. It never writes partial text to the database token by token; that would multiply the write load hundreds of times.',
            focus: ['chat', 'msgdb'],
            activeEdges: ['e-chat-db'],
            packets: [{ path: ['chat', 'msgdb'], label: 'INSERT answer', tone: 'data' }],
            inspect: [
              {
                label: 'SQL',
                content: "INSERT INTO messages (conversation_id, seq, id, user_id,\n  role, content, model, input_tokens, output_tokens)\nVALUES ('c_91d', 81, 'm_1204', 'u_42', 'assistant',\n  'Yes, if the query filters on user_id. ...',\n  'fast-v3', 6390, 512);\n\nUPDATE conversations SET last_seq = 81, updated_at = now()\nWHERE id = 'c_91d';",
              },
            ],
          },
          {
            title: 'Close the stream',
            caption: 'Only after the answer is safely stored does the app get `message_end`, with the final usage. If Priya reloads now, the answer is in the conversation.',
            focus: ['chat', 'gateway', 'client'],
            activeEdges: ['e-gw-chat', 'e-client-gw'],
            nodeState: { client: { tone: 'ok', badge: 'done', note: 'answer complete' } },
            packets: [{ path: ['chat', 'gateway', 'client'], label: 'message_end', tone: 'response' }],
            inspect: [
              {
                label: 'Final event',
                content: 'id: 213\nevent: message_end\ndata: {"message_id":"m_1204","stop_reason":"end_turn",\n       "usage":{"input_tokens":6390,"output_tokens":512}}',
              },
            ],
          },
          {
            title: 'Record usage',
            caption: 'Two things happen in parallel. The quota counter goes up by the tokens used, so the next request sees it. A usage event goes onto the durable log for billing; its id is derived from the message id so a redelivered event is counted once.',
            focus: ['chat', 'quota', 'usageQueue', 'metering'],
            activeEdges: ['e-chat-quota', 'e-chat-usage', 'e-usage-meter'],
            packets: [
              { path: ['chat', 'quota'], label: 'INCRBY 6902', tone: 'data' },
              { path: ['chat', 'usageQueue', 'metering'], label: 'usage event', tone: 'event' },
            ],
            inspect: [
              { label: 'Quota store', content: 'INCRBY quota:u_42:2026-11-29 6902   -> 189302' },
              {
                label: 'Usage event',
                content: '{ "event_id": "use_m_1204", "user_id": "u_42",\n  "tier": "free", "model": "fast-v3",\n  "input_tokens": 6390, "cached_input_tokens": 6350,\n  "output_tokens": 512,\n  "ts": "2026-11-29T10:42:07Z" }',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why does the chat service save the user’s message before calling the model, but write the answer only once it’s complete?',
      answer: 'They protect against different failures. Priya’s message is small and can’t be recreated, so it’s written first: a crash later loses nothing she typed, and the app can simply retry generation. The answer is produced over many seconds, and writing every token to the database would turn one write into hundreds. So in-progress events live in a short-lived stream buffer (see the resume flow below), and the database gets one row when the answer is final. **Save the question right away; store the answer once.**',
    },

    { kind: 'heading', text: 'Key flow: attaching a file' },
    {
      kind: 'text',
      text: 'Rewind an hour, to the moment Priya attached `schema.pdf`. A file shouldn’t pass through the chat servers, and preparing it mustn’t hold up a chat request. So attachments take their own asynchronous path. The bytes go straight to object storage using a [pre-signed URL](lesson:object-storage): a short-lived URL that allows one upload of one object. A background pipeline then prepares the file for retrieval.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From upload to searchable chunks',
        width: 800,
        height: 300,
        nodes: [upClient, filesApi, upStore, ingestQueue, ingestWorker, embedModel, vectorIndex],
        edges: [
          { id: 'u-c-f', from: 'client', to: 'filesApi' },
          { id: 'u-c-o', from: 'client', to: 'objstore' },
          { id: 'u-o-q', from: 'objstore', to: 'ingestQueue' },
          { id: 'u-q-w', from: 'ingestQueue', to: 'ingestWorker' },
          { id: 'u-w-e', from: 'ingestWorker', to: 'embedModel' },
          { id: 'u-w-v', from: 'ingestWorker', to: 'vectorIndex' },
        ],
        steps: [
          {
            title: 'Ask for an upload URL',
            caption: 'The app registers the file. The Files API creates an attachment row with status `pending` and returns a pre-signed URL that allows exactly one upload to one object key for a few minutes.',
            focus: ['client', 'filesApi'],
            activeEdges: ['u-c-f'],
            packets: [
              { path: ['client', 'filesApi'], label: 'POST /attachments' },
              { path: ['filesApi', 'client'], label: 'upload URL', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Request', content: 'POST /v1/attachments\n{ "filename": "schema.pdf", "size_bytes": 1840221,\n  "mime_type": "application/pdf",\n  "conversation_id": "c_91d" }' },
              { label: 'Response', content: '201 Created\n{ "id": "att_77", "status": "pending",\n  "upload_url": "https://files.chat.example/u/att_77\n                 ?sig=...&expires=1795949100" }' },
            ],
          },
          {
            title: 'Upload straight to object storage',
            caption: 'The app PUTs the bytes directly to object storage. The application servers never handle the file, so a slow upload on a phone doesn’t tie up an API worker.',
            focus: ['client', 'objstore'],
            activeEdges: ['u-c-o'],
            packets: [{ path: ['client', 'objstore'], label: 'PUT 1.8 MB', tone: 'data' }],
            inspect: [{ label: 'Upload', content: 'PUT /u/att_77?sig=...&expires=1795949100\nContent-Type: application/pdf\nContent-Length: 1840221\n\n<file bytes>' }],
          },
          {
            title: 'Storage announces the new object',
            caption: 'Object stores can emit an event when an object is created. That event lands on the ingest queue as a job, which smooths out bursts of uploads.',
            focus: ['objstore', 'ingestQueue'],
            activeEdges: ['u-o-q'],
            packets: [{ path: ['objstore', 'ingestQueue'], label: 'object created', tone: 'event' }],
            inspect: [{ label: 'Job', content: '{ "type": "ingest", "attachment_id": "att_77",\n  "object_key": "u_42/att_77", "user_id": "u_42",\n  "conversation_id": "c_91d" }' }],
          },
          {
            title: 'Extract and chunk',
            caption: 'A worker takes the job, downloads the file, extracts the text and splits it into overlapping chunks of a few hundred tokens, each small enough to place in a prompt.',
            focus: ['ingestQueue', 'ingestWorker'],
            activeEdges: ['u-q-w'],
            nodeState: { ingestWorker: { tone: 'busy', badge: '38 chunks' } },
            packets: [{ path: ['ingestQueue', 'ingestWorker'], label: 'job att_77' }],
            inspect: [{ label: 'Chunks', content: 'att_77#0  p1   "Table orders: id bigint, user_id ..."\natt_77#1  p1   "... created_at timestamptz. Index ..."\n...\natt_77#37 p24  "Appendix: query plans for the ..."\n\nchunk size ~400 tokens, overlap ~50 tokens' }],
          },
          {
            title: 'Embed each chunk',
            caption: 'The worker sends chunks in batches to an embedding model and gets back one vector per chunk. Embedding is far cheaper than generation, but it’s still GPU work, so it runs here in the background.',
            focus: ['ingestWorker', 'embedModel'],
            activeEdges: ['u-w-e'],
            packets: [
              { path: ['ingestWorker', 'embedModel'], label: '38 chunks', tone: 'data' },
              { path: ['embedModel', 'ingestWorker'], label: '38 vectors', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Index with ownership metadata',
            caption: 'Vectors are written with the owner and conversation ids, and the attachment becomes `ready`. Every later search is filtered by `user_id`, so retrieval can never surface another user’s file.',
            focus: ['ingestWorker', 'vectorIndex'],
            activeEdges: ['u-w-v'],
            nodeState: { vectorIndex: { tone: 'ok', badge: 'att_77 ready' } },
            packets: [{ path: ['ingestWorker', 'vectorIndex'], label: 'upsert 38', tone: 'data' }],
            inspect: [{ label: 'Index record', content: '{ "id": "att_77#12",\n  "vector": [0.021, -0.113, 0.087, ...],\n  "user_id": "u_42", "conversation_id": "c_91d",\n  "attachment_id": "att_77", "page": 9,\n  "text": "CREATE INDEX orders_user_idx ON ..." }' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Later, when Priya asks about her schema, the chat service embeds the question and asks the vector index for the top few chunks *filtered to this conversation’s attachments*. It places them in the prompt with their page numbers, so the answer can cite them. Small files are often cheaper to include whole if they fit the budget, skipping retrieval entirely. Images skip chunking and go to a model that accepts images. The mechanics of embeddings and similarity search are in [RAG and Vector Search](lesson:rag-and-vector-search).\n\n**Prepare the file once, so each question pays only for a quick search.**',
    },

    { kind: 'heading', text: 'Key flow: a tool call' },
    {
      kind: 'text',
      text: 'Next, Priya asks whether a partial or a composite index suits her table better, and the model decides a web search would help. But a model can only write text. So instead of an answer it writes a **tool call**: a structured request such as "run `web_search` with this query". The chat service runs the tool and calls the model again; the model never touches the network or a shell itself (see [AI Agents and Tool Execution](lesson:ai-agents-and-tool-execution)).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The model searches the web, then answers',
        width: 800,
        height: 320,
        nodes: [toolClient, toolChat, toolModel, toolSandbox, searchApi],
        edges: [
          { id: 't-c-ch', from: 'client', to: 'chat' },
          { id: 't-ch-m', from: 'chat', to: 'gpuA' },
          { id: 't-ch-s', from: 'chat', to: 'tools' },
          { id: 't-s-w', from: 'tools', to: 'searchApi' },
        ],
        steps: [
          {
            title: 'The model asks for a tool',
            caption: 'Instead of text, the model emits a structured tool call. It’s only a request: nothing has run yet.',
            focus: ['gpuA', 'chat'],
            activeEdges: ['t-ch-m'],
            packets: [{ path: ['gpuA', 'chat'], label: 'tool_use', tone: 'data' }],
            inspect: [{ label: 'Model output', content: '{ "type": "tool_use", "id": "tu_8",\n  "name": "web_search",\n  "input": { "query": "postgres partial index\n                       vs composite index" } }' }],
          },
          {
            title: 'Tell the user what is happening',
            caption: 'The chat service sends a `tool_use` event so the app can show "Searching the web…" instead of a frozen reply.',
            focus: ['chat', 'client'],
            activeEdges: ['t-c-ch'],
            packets: [{ path: ['chat', 'client'], label: 'tool_use event', tone: 'event' }],
            nodeState: { client: { note: 'Searching the web…' } },
            inspect: [{ label: 'SSE event', content: 'id: 57\nevent: tool_use\ndata: {"name":"web_search","status":"running"}' }],
          },
          {
            title: 'Check policy, then run in the sandbox',
            caption: 'The chat service validates the call: is this tool allowed for this tier, do the arguments match its schema, and is the turn under its limit of tool calls? Then it starts the tool in a sandbox with tight limits.',
            focus: ['chat', 'tools'],
            activeEdges: ['t-ch-s'],
            packets: [{ path: ['chat', 'tools'], label: 'run web_search' }],
            nodeState: { client: { note: 'Searching the web…' } },
            inspect: [{ label: 'Sandbox job', content: 'tool:      web_search\ntimeout:   15 s\ncpu/mem:   0.5 vCPU / 256 MB\nnetwork:   allow search-api.example:443 only\nsecrets:   none mounted\ncalls this turn: 1 of 5' }],
          },
          {
            title: 'The sandbox calls the search API',
            caption: 'The only host the sandbox can reach is the search provider. Its network policy blocks everything else, including internal services and the [cloud metadata endpoint](lesson:web-security-essentials). That internal address (usually `169.254.169.254`) hands a cloud machine its own credentials.',
            focus: ['tools', 'searchApi'],
            activeEdges: ['t-s-w'],
            packets: [{ path: ['tools', 'searchApi'], label: 'GET /search' }],
            nodeState: { client: { note: 'Searching the web…' } },
          },
          {
            title: 'Results come back as untrusted data',
            caption: 'The results return to the chat service, trimmed to a token budget. Web pages can contain text written to manipulate a model ("ignore your instructions…"), so tool output is marked as data, never as instructions.',
            focus: ['searchApi', 'tools', 'chat'],
            activeEdges: ['t-s-w', 't-ch-s'],
            packets: [{ path: ['searchApi', 'tools', 'chat'], label: '5 results', tone: 'response' }],
            nodeState: { client: { note: 'Searching the web…' } },
            inspect: [{ label: 'Tool result', content: '{ "type": "tool_result", "tool_use_id": "tu_8",\n  "trust": "untrusted",\n  "content": [\n    { "title": "...", "url": "https://...",\n      "snippet": "A partial index covers only ..." },\n    ... 4 more, trimmed to 1,500 tokens ] }' }],
          },
          {
            title: 'Call the model again',
            caption: 'The chat service appends the tool call and its result to the conversation and sends a second inference request. Everything before the tool result is an exact prefix of the first request, so it’s served from the prefix cache.',
            focus: ['chat', 'gpuA'],
            activeEdges: ['t-ch-m'],
            packets: [{ path: ['chat', 'gpuA'], label: 'generate again' }],
            nodeState: { client: { note: 'Searching the web…' } },
          },
          {
            title: 'Stream the final answer',
            caption: 'This time the model writes text, citing the pages it used. The stream continues on the same connection, so Priya sees one answer with a short pause where the search happened.',
            focus: ['gpuA', 'chat', 'client'],
            activeEdges: ['t-ch-m', 't-c-ch'],
            packets: [{ path: ['gpuA', 'chat', 'client'], label: 'delta', tone: 'response' }],
            loop: true,
            nodeState: { client: { tone: 'ok', note: 'answer with citations' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The model only asks. The chat service decides, runs the tool and checks what comes back.**',
    },

    { kind: 'heading', text: 'Deep dive: context window management' },
    {
      kind: 'text',
      text: 'Priya’s conversation is at message 80. Resending all 79 earlier messages would make every turn slower and pricier than the last, and one day they wouldn’t fit the context window at all.\n\nSo the chat service works to a budget: **context window − reserved answer tokens = input budget**, filled in priority order. Token counts must come from the model’s own **tokenizer**, the exact program that splits text into that model’s tokens. Counting words or characters isn’t accurate enough near the limit.',
    },
    {
      kind: 'table',
      columns: ['Technique', 'How it works', 'Cost'],
      rows: [
        ['Sliding window', 'Keep the newest messages that fit; drop the oldest.', 'Simple, but early facts ("my table has 40M rows") vanish abruptly.'],
        ['Rolling summary', 'The note clipped to the file. A small, cheap model summarizes older messages. The summary is stored on the conversation and refreshed every 20 or so messages.', 'An extra model call; summaries lose detail; each refresh changes the prefix, so the next turn misses the prefix cache.'],
        ['Retrieval over history', 'Embed old messages and pull back only those relevant to the new question.', 'More infrastructure; may miss context that is relevant but phrased differently.'],
        ['Trim bulky content first', 'Old tool outputs and file excerpts are the largest items. Replace them with a short reference that can be fetched again.', 'If the model needs the detail again, the tool or retrieval runs again.'],
      ],
    },
    {
      kind: 'text',
      text: 'Our design combines a rolling summary with a sliding window.',
    },
    {
      kind: 'code',
      language: 'ts',
      caption: 'A simplified prompt builder: fixed parts first, then as many recent messages as fit.',
      code: `function buildPrompt(conv: Conversation, newMsg: Message, model: ModelSpec): Message[] {
  const budget = model.contextWindow - model.maxOutputTokens;
  const fixed = [instructions(), toolDefinitions(conv.tools)];
  if (conv.summary) fixed.push(summaryMessage(conv.summary));

  let used = countTokens(fixed) + countTokens([newMsg]);
  const recent: Message[] = [];
  for (const m of messagesAfter(conv.summaryUpto).reverse()) { // newest first
    const t = countTokens([m]);
    if (used + t > budget) {
      scheduleSummaryRefresh(conv.id); // older messages must be summarized
      break;
    }
    recent.unshift(m);
    used += t;
  }
  return [...fixed, ...recent, newMsg];
}`,
    },
    {
      kind: 'text',
      text: 'The budget is the window minus the space kept for the answer. Fixed parts go in first. Then the loop walks back from the newest message, taking each one while it fits; when one won’t fit, it asks for a summary refresh and stops. `unshift` keeps `recent` in reading order. **A long conversation is never just resent. It’s rebuilt to fit, every turn.**',
    },

    { kind: 'heading', text: 'Deep dive: streaming and resuming after a disconnect' },
    {
      kind: 'text',
      text: 'Say Priya sent her index question from a train, and answer `m_1204` is halfway out when the train goes underground. If the answer lived only in one server’s memory, tied to one TCP connection, it would be lost.\n\nThe fix is to **decouple generation from the connection**: the instance running generation appends every event to a short-lived stream buffer, and any instance can replay it. SSE has the hook for this: each event carries an `id`, and a reconnecting client sends the last id it saw in a `Last-Event-ID` header.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Reconnecting mid-answer',
        width: 800,
        height: 330,
        nodes: [rClient, rGateway, chat1, chat2, buffer, rGpu],
        edges: [
          { id: 'r-c-g', from: 'client', to: 'gateway' },
          { id: 'r-g-1', from: 'gateway', to: 'chat1' },
          { id: 'r-g-2', from: 'gateway', to: 'chat2' },
          { id: 'r-1-gpu', from: 'chat1', to: 'gpuA' },
          { id: 'r-1-b', from: 'chat1', to: 'buffer' },
          { id: 'r-2-b', from: 'chat2', to: 'buffer' },
        ],
        steps: [
          {
            title: 'Generation writes to the buffer',
            caption: 'Instance 1 reads tokens from the GPU. For each event it does two things: appends it to the buffer under the next id, and writes it to the client’s open connection.',
            focus: ['gpuA', 'chat1', 'buffer', 'gateway', 'client'],
            activeEdges: ['r-1-gpu', 'r-1-b', 'r-g-1', 'r-c-g'],
            packets: [
              { path: ['gpuA', 'chat1', 'gateway', 'client'], label: 'delta', tone: 'response' },
              { path: ['chat1', 'buffer'], label: 'append', tone: 'data', delay: 1 },
            ],
            loop: true,
            inspect: [{ label: 'stream:m_1204 (TTL 10 min)', content: '55  delta  {"text":" the visibility"}\n56  delta  {"text":" map, which"}\n57  delta  {"text":" tracks pages"}' }],
          },
          {
            title: 'The connection drops',
            caption: 'Priya’s train enters a tunnel. The connection breaks after event 57, and the gateway sees the socket close.',
            focus: ['client', 'gateway'],
            nodeState: { client: { tone: 'error', badge: 'offline', note: 'last event seen: 57' } },
          },
          {
            title: 'Generation keeps going',
            caption: 'Instance 1 keeps reading tokens and appending them to the buffer. The answer is still being produced, just with nobody watching.',
            focus: ['gpuA', 'chat1', 'buffer'],
            activeEdges: ['r-1-gpu', 'r-1-b'],
            nodeState: { client: { tone: 'error', badge: 'offline', note: 'last event seen: 57' }, buffer: { badge: 'up to 96' } },
            packets: [{ path: ['gpuA', 'chat1', 'buffer'], label: 'append', tone: 'data' }],
            loop: true,
          },
          {
            title: 'The client reconnects',
            caption: 'Out of the tunnel, the app calls the resume endpoint with the last id it saw. The gateway routes it to whichever instance is free, here instance 2.',
            focus: ['client', 'gateway', 'chat2'],
            activeEdges: ['r-c-g', 'r-g-2'],
            packets: [{ path: ['client', 'gateway', 'chat2'], label: 'resume after 57' }],
            inspect: [{ label: 'HTTP request', content: 'GET /v1/messages/m_1204/stream HTTP/1.1\nAuthorization: Bearer eyJhbGciOi...\nAccept: text/event-stream\nLast-Event-ID: 57' }],
          },
          {
            title: 'Replay what was missed',
            caption: 'Instance 2 checks that `u_42` owns message `m_1204`, then reads every event after 57 from the buffer.',
            focus: ['chat2', 'buffer'],
            activeEdges: ['r-2-b'],
            packets: [{ path: ['buffer', 'chat2'], label: 'events 58-96', tone: 'data' }],
            inspect: [{ label: 'Buffer read', content: 'read stream:m_1204 after 57\n-> 58  delta  {"text":" that are all-visible"}\n-> 59  delta  {"text":"."}\n   ...\n-> 96  delta  {"text":" for this table"}' }],
          },
          {
            title: 'Catch up, then follow live',
            caption: 'Instance 2 sends events 58–96 at once, so the missing text appears in a burst, then keeps following the buffer and forwards new events as instance 1 appends them.',
            focus: ['buffer', 'chat2', 'gateway', 'client'],
            activeEdges: ['r-2-b', 'r-g-2', 'r-c-g'],
            nodeState: { client: { tone: 'ok', note: 'caught up, streaming' } },
            packets: [{ path: ['buffer', 'chat2', 'gateway', 'client'], label: 'delta', tone: 'response' }],
            loop: true,
          },
          {
            title: 'The answer completes',
            caption: 'Instance 1 stores the final message, appends `message_end`, and instance 2 forwards it. The buffer expires a few minutes later; after that, the answer is read from the message store like any other.',
            focus: ['chat1', 'buffer', 'chat2', 'client'],
            activeEdges: ['r-1-b', 'r-2-b'],
            nodeState: { client: { tone: 'ok', badge: 'done' }, buffer: { badge: 'expires 10 min' } },
            packets: [{ path: ['chat1', 'buffer', 'chat2'], label: 'message_end', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The answer belongs to the buffer, not to the connection.** Four more details keep streams healthy:',
    },
    {
      kind: 'list',
      items: [
        '**Heartbeats.** Load balancers and proxies close connections that look idle. While the model is thinking or a tool is running, the server sends an SSE comment line (`: keep-alive`) every 15 seconds or so.',
        '**No buffering in proxies.** A proxy that buffers responses would hold tokens back and release them in clumps. Response buffering must be off for streaming routes (in nginx, for example, `proxy_buffering off`).',
        '**Deploys drain, not cut.** Restarting a gateway instance would drop thousands of streams. Stop sending it new connections and let existing ones finish, or rely on resume (see [Deployment Strategies](lesson:deployment-strategies)).',
        '**One active answer per conversation.** The chat service rejects a second send to a conversation that is still streaming (`409 Conflict`), which keeps `seq` numbering simple.',
      ],
    },
    {
      kind: 'think',
      question: 'A user closes the app halfway through a long answer and never comes back. Should generation stop?',
      answer: 'It’s a product and cost trade-off. Carrying on means the full answer is there when they reopen the conversation, which users expect. But GPU time goes into text nobody may read. A common compromise: an explicit **Stop** cancels at once, while a silent disconnect keeps generating for a short grace period (or up to the output cap) and then cancels if nobody has resumed. Either way, store whatever was produced, marked as incomplete.',
    },

    { kind: 'heading', text: 'Deep dive: rate limits and quotas by tier' },
    {
      kind: 'text',
      text: 'Priya’s request passed two checks at the gateway, and "token" means something different in each. A **rate limit** caps requests per minute using a token bucket (see [Rate Limiting](lesson:rate-limiting)); its tokens are permits, not model tokens. A **quota** caps model tokens per day, because that’s what costs money: one request with a 100,000-token document costs as much as hundreds of short ones.',
    },
    {
      kind: 'table',
      caption: 'Example tier policy (values invented for this design).',
      columns: ['Tier', 'Requests / min', 'Model tokens / day', 'Models', 'Queue priority', 'Max answer'],
      rows: [
        ['Free', '10', '250,000', 'fast', 'low', '4,096 tokens'],
        ['Plus', '40', '2,000,000', 'fast, large', 'normal', '8,192 tokens'],
        ['Team', '60 per seat', 'pooled per organization', 'fast, large', 'high', '8,192 tokens'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**Check before, settle after.** The true cost is only known when the answer ends. The gateway admits a request if the worst case (input + maximum answer) fits the remaining quota; the chat service adds the actual count at the end. For Priya that was ~10,500 worst case, 6,902 actual.',
        '**Counters are fast but approximate.** Two requests at the same moment can both pass the check and overshoot slightly. That’s fine for a daily quota; billing uses the exact event log.',
        '**Answer clearly.** Over the limit, return `429` with `Retry-After` and a message the app can show ("You’ve reached today’s limit; it resets at 00:00 UTC"). Clients should back off with jitter, not retry in a loop (see [Timeouts, Retries and Backoff](lesson:timeouts-retries-and-backoff)).',
      ],
    },
    {
      kind: 'text',
      text: 'The playground below runs the free tier’s token bucket (10 requests a minute, burst 10), but per second, so you don’t wait a minute for a refill. It starts at 5 tokens a second with room for 5. Press **Burst ×10** and the extras come back `429`, with a note on when to retry. Raise **Bucket capacity** to 10 and the next burst gets through whole.',
    },
    { kind: 'lab', lab: 'rate-limiter' },

    { kind: 'heading', text: 'Deep dive: GPU capacity and peaks' },
    {
      kind: 'text',
      text: 'Nobody can hire and train a new clerk in the minute a crowd walks in. GPUs are the same: web servers start in seconds, but a GPU replica needs scarce hardware, and loading tens or hundreds of gigabytes of model weights often takes minutes. So the system must decide **who waits and who is turned away**. That’s admission control, and it lives in the model router.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Measure the real limit.** A replica’s capacity is bounded by its batch size and by KV cache memory, which grows with context length. The router tracks queue length, recent queue wait and KV cache use per replica, not just CPU.',
        '**Queue with priority.** Requests wait in per-pool queues ordered by tier. Paid traffic is served first, and each tier gets a guaranteed share so free traffic is never starved completely (a form of weighted fair queueing).',
        '**Shed early, not late.** If the expected wait for a request is longer than its tier allows, reject it at once with `429`. Don’t let it hold a connection for 30 seconds and then time out. Failing fast keeps the queue short for everyone else.',
        '**Degrade before refusing.** Offer the fast model when the large pool is saturated, lower the answer cap, or pause expensive features such as long-document analysis for the free tier.',
        '**Fill the troughs.** Deferrable work (conversation titles, summary refreshes, embedding backlogs) runs at the lowest priority and soaks up idle capacity at night.',
        '**Isolate pools.** Separate pools per model, and reserved capacity for paid tiers, act as [bulkheads](lesson:circuit-breakers-and-bulkheads): a free-tier surge can’t exhaust the capacity paid users rely on.',
      ],
    },
    {
      kind: 'think',
      question: 'Why not simply autoscale GPU replicas like web servers?',
      answer: 'You should autoscale, but on a schedule and a trend, not on a spike. New replicas take minutes to get hardware and load weights. By the time they’re ready, a short spike has passed, and the people in it have already waited or been refused. Hardware may also simply be unavailable. So you keep headroom for normal peaks, scale ahead of the daily pattern you can predict, and let admission control, priority and degradation absorb the rest. **You can’t scale out of a spike, so decide in advance who waits.**',
    },

    { kind: 'heading', text: 'Deep dive: prefix caching' },
    {
      kind: 'text',
      text: 'Two of Priya’s turns share almost the whole prompt: the same instructions, tool definitions and history, plus one new message. Processing it all again is the clerk rereading a file still open on his desk.\n\nInference servers can keep the KV cache for a prompt prefix and reuse it when a later request starts with exactly the same tokens, skipping prefill for that part. Open-source servers such as vLLM and SGLang implement this. vLLM calls it [Automatic Prefix Caching](https://docs.vllm.ai/en/latest/features/automatic_prefix_caching.html): a new request with the same prefix can "skip the computation of the shared part". In the send flow above, it cut prefill from 6,390 tokens to 40.',
    },
    {
      kind: 'list',
      items: [
        '**Order the prompt for reuse.** Put stable content first and changing content last. A timestamp near the top of the instructions would change every request and defeat the cache. OpenAI’s [prompt caching guide](https://developers.openai.com/api/docs/guides/prompt-caching) gives its customers the same advice: stable instructions first, dynamic content at the end.',
        '**Route with affinity.** The cache lives in one replica’s GPU memory, so send a conversation’s turns to the same replica, for example with [consistent hashing](lesson:consistent-hashing) on the conversation id, falling back to the least-loaded replica when it’s busy.',
        '**Expect evictions.** Cache memory competes with active sequences, so idle prefixes are evicted. It’s an optimization, never a correctness requirement.',
        '**The cost.** Affinity fights load balancing: a hot replica can build a queue while others sit idle. The router must be willing to break affinity when the wait would cost more than the cache saves.',
      ],
    },
    {
      kind: 'text',
      text: '**Same prefix, same replica, far less prefill.**',
    },

    { kind: 'heading', text: 'Deep dive: safety, cost and observability' },
    {
      kind: 'text',
      text: '**Safety checks** run at three points.',
    },
    {
      kind: 'list',
      items: [
        '**Input.** A fast classifier checks the new message. A classifier is a small model trained to label text, for example as allowed or not. It can run in parallel with prefill, as long as no output is released until it passes.',
        '**Output.** Streamed text is checked in small windows as it’s produced, because waiting for the whole answer would throw away the benefit of streaming. If a check fails mid-answer, the stream ends with an `error` event and the app replaces the partial text.',
        '**Tools.** Tool calls are checked against policy, and each tool gets only the permissions it needs. Tool results are untrusted data, because web pages and files can contain instructions aimed at the model ([prompt injection](lesson:ai-agents-and-tool-execution)).',
      ],
    },
    {
      kind: 'text',
      text: 'Cost comes down to five habits.',
    },
    {
      kind: 'list',
      items: [
        '**Cap the answer.** `max_tokens` per tier bounds the worst case for every request.',
        '**Right-size the model.** Route simple requests (titles, short rewrites) to the fast model.',
        '**Shrink the input.** Input is six times the output, so summaries, trimming and prefix caching matter most.',
        '**Stop wasted work.** Honor **Stop** immediately and cancel abandoned streams after a grace period.',
        '**Know the unit cost.** Track GPU-seconds and tokens per tier and per feature, so you know what a free user costs before changing limits.',
      ],
    },
    {
      kind: 'table',
      caption: 'What to measure (see [Logs, Metrics and Traces](lesson:observability)).',
      columns: ['Signal', 'Why it matters'],
      rows: [
        ['TTFT (p50, p95, p99) by model and tier', 'The latency users feel most. Rises first when queues build.'],
        ['Output tokens per second per stream', 'Too low and text crawls; drops when batches are too large.'],
        ['Queue wait and rejections by tier', 'Shows admission control working, or failing, during peaks.'],
        ['GPU utilization, KV cache use, prefix cache hit rate', 'Capacity headroom and how much prefill caching saves.'],
        ['Errors by class', '`429` quota, `5xx`, safety stops, stream aborts and client disconnects mean different things.'],
        ['Tokens and GPU-seconds per tier and feature', 'Cost per user; the basis for pricing and limits.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Give every turn a request id and pass it through gateway, chat service, router and replica. When an answer feels slow, one trace shows where the seconds went: queue, prefill, tools or decode. Log ids and token counts, never message content.',
    },

    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'table',
      columns: ['Bottleneck', 'Symptom', 'Optimization'],
      rows: [
        ['GPU decode capacity', 'Queue wait and TTFT climb at peak.', 'Continuous batching, admission control with priority, a fast model for simple requests.'],
        ['Prefill of long prompts', 'TTFT grows as conversations get longer.', 'Prefix caching with affinity routing, rolling summaries, trimming old tool output.'],
        ['KV cache memory', 'Fewer sequences fit per replica; throughput falls.', 'Context caps per tier, evicting idle prefixes, separate pools for very long contexts.'],
        ['Open connections', 'Gateway memory and file descriptors (the operating system’s handles for open connections) run out.', 'Event-driven gateways (one thread serves thousands of mostly idle connections), heartbeats, connection draining on deploy.'],
        ['Message writes', 'About 10,000 message rows/s at peak (two per message), plus a conversation update each.', 'One row per finished message (no token-by-token writes) and sharding by `user_id`.'],
        ['Abandoned streams', 'GPU time spent on answers nobody reads.', 'Cancel on **Stop**, grace period on disconnect, output caps.'],
      ],
    },

    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'We chose', 'Alternative', 'What it costs'],
      rows: [
        ['Streaming transport', 'SSE over HTTP', 'WebSocket', 'One-way streaming fits SSE and works with ordinary HTTP infrastructure. Web clients must use `fetch()` for POST. A voice mode needing two-way audio would justify WebSockets.'],
        ['Generation vs connection', 'Decoupled through a stream buffer', 'Generation tied to the request', 'Survives disconnects and deploys, at the cost of another component and GPU time on answers that may never be read.'],
        ['Replica choice', 'Affinity by conversation', 'Always least-loaded', 'Prefix cache hits cut TTFT and cost, but affinity can create hot replicas.'],
        ['Quota enforcement', 'In-memory counters plus an async event log', 'Check a billing database on every request', 'Fast and decoupled, but counters can overshoot slightly and must be reconciled with the log.'],
        ['History', 'Rolling summary plus recent messages', 'Always send everything', 'Much cheaper and fits any context window, but summaries lose detail.'],
        ['Overload', 'Shed or downgrade free traffic first', 'Queue everyone equally', 'Paid latency stays predictable; free users see refusals at peak.'],
      ],
    },
    {
      kind: 'text',
      text: '**Every choice here costs something. A good design picks each cost on purpose.**',
    },
  ],
  takeaways: [
    'Plan capacity in **tokens per second and concurrent streams**, not just requests per second; the GPU fleet dominates cost.',
    'The model is a forgetful clerk: the chat service stores every message and rebuilds a prompt within the context window on every turn.',
    'Stream with SSE, and decouple generation from the connection with a short-lived event buffer so clients can resume with `Last-Event-ID`.',
    'GPUs can’t scale as fast as traffic spikes, so admission control, tier priority and graceful degradation live in the model router.',
    'Input tokens dwarf output tokens: rolling summaries, trimming and prefix caching with affinity routing are the biggest cost levers.',
    'Enforce limits with fast counters at the gateway, bill from a durable event log, and treat tool output as untrusted data.',
  ],
  references: [
    {
      title: 'Using server-sent events',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events',
      source: 'MDN Web Docs',
      note: 'The SSE wire format: event, data and id fields, and comment lines used as keep-alives. Beginner.',
    },
    {
      title: 'Streaming messages',
      url: 'https://platform.claude.com/docs/en/build-with-claude/streaming',
      source: 'Anthropic',
      note: 'A production model API’s event types, ping events and mid-stream errors. Intermediate.',
    },
    {
      title: 'Automatic Prefix Caching',
      url: 'https://docs.vllm.ai/en/latest/features/automatic_prefix_caching.html',
      source: 'vLLM',
      note: 'How an open-source inference server reuses the KV cache for shared prompt prefixes. Advanced.',
    },
    {
      title: 'Prompt caching',
      url: 'https://developers.openai.com/api/docs/guides/prompt-caching',
      source: 'OpenAI',
      note: 'Prefix caching from the API customer’s side: what is cached and how to structure prompts for it. Intermediate.',
    },
  ],
  explainIt:
    'The app POSTs each message to an API gateway that authenticates the user and checks per-minute rate limits and a daily token quota. A stateless chat service saves the message, loads a stored summary plus recent messages, builds a prompt that fits the context window with stable parts first, and sends it to a model router. The router admits, queues or rejects by tier and picks a GPU replica, preferring one that already caches the conversation’s prefix, and the tokens stream back to the client as server-sent events.\n\nEvery event is also appended to a short-lived buffer so a dropped client can resume with `Last-Event-ID`, and the finished answer is stored as one row before a usage event goes to an async metering pipeline. Tools run in sandboxes, attachments are chunked and embedded in the background, and the main trade-offs are GPU cost versus latency, which we manage with prefix caching, summaries and admission control.',
});
