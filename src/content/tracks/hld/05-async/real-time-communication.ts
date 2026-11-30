import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

/* ---------- Shared nodes for the polling, SSE and WebSocket diagrams ---------- */

const alice: DiagramNode = {
  id: 'alice',
  label: 'Alice',
  sublabel: 'browser',
  kind: 'browser',
  x: 110,
  y: 150,
  info: 'Alice has the chat open in her browser and wants to see new messages as soon as they are sent.',
};

const server: DiagramNode = {
  id: 'server',
  label: 'Chat server',
  sublabel: 'stores messages',
  kind: 'server',
  x: 400,
  y: 150,
  w: 150,
  info: 'Receives new messages and saves them. The question in this lesson is how it gets them to Alice.',
};

const bob: DiagramNode = {
  id: 'bob',
  label: 'Bob',
  sublabel: 'phone',
  kind: 'mobile',
  x: 690,
  y: 150,
  info: 'Bob sends Alice a message. His app simply POSTs it to the chat server.',
};

const chatEdges: DiagramEdge[] = [
  { id: 'a-s', from: 'alice', to: 'server' },
  { id: 'b-s', from: 'bob', to: 'server' },
];

const bobSends = '{ "id": 42, "from": "bob", "text": "Lunch at 1?" }';

/* ---------- Scaling diagram ---------- */

const aliceS: DiagramNode = { ...alice, id: 'alice', x: 90, y: 75 };
const bobS: DiagramNode = {
  id: 'bob',
  label: 'Bob',
  sublabel: 'browser',
  kind: 'browser',
  x: 90,
  y: 265,
  info: 'Bob also has a WebSocket open, but the load balancer happened to send his connection to a different server.',
};

const lb: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  sublabel: 'least connections',
  kind: 'loadbalancer',
  x: 290,
  y: 170,
  w: 160,
  info: 'Chooses a server when a connection opens. After that, every frame on that connection goes to the same server until the connection closes.',
};

const wsA: DiagramNode = {
  id: 'ws-a',
  label: 'WS server A',
  sublabel: 'holds Alice',
  kind: 'server',
  x: 510,
  y: 75,
  info: 'One of several identical WebSocket servers. It holds the open connections of the users routed to it, including Alice.',
};

const wsB: DiagramNode = {
  id: 'ws-b',
  label: 'WS server B',
  sublabel: 'holds Bob',
  kind: 'server',
  x: 510,
  y: 265,
  info: 'Another WebSocket server. Bob’s connection lives here, so only server B can push data to Bob.',
};

const redis: DiagramNode = {
  id: 'redis',
  label: 'Redis',
  sublabel: 'pub/sub',
  kind: 'cache',
  x: 700,
  y: 170,
  info: 'Used here as a **backplane**, a shared channel between servers. Servers publish to channels, and Redis forwards each message to every server subscribed to that channel. Redis Pub/Sub does not store messages.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Bob sends Alice a chat message. The server has it within milliseconds. But how does Alice’s browser find out? In [HTTP](lesson:http-and-request-lifecycle) the client always speaks first. The browser sends a request and the server answers it. A server cannot send a response nobody asked for.\n\nChat, live sports scores, notifications, shared editors and dashboards all need the server to **push** news to the client. There are four common ways to do it, from the simplest to the most capable. We follow the same message through each one.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Short polling', meaning: 'The client asks "anything new?" on a fixed timer.' },
        { term: 'Long polling', meaning: 'The client asks, and the server holds the request open until it has something to send or a time limit passes.' },
        { term: 'Server-Sent Events (SSE)', meaning: 'One long-lived HTTP response that the server keeps writing events into. Server to client only.' },
        { term: 'WebSocket', meaning: 'A connection that starts as an HTTP request and then switches to a different protocol where both sides can send messages at any time.' },
        { term: 'Full-duplex', meaning: 'Both sides can send at the same time, independently.' },
      ],
    },
    { kind: 'heading', text: 'Short polling: keep asking' },
    {
      kind: 'diagram',
      diagram: {
        title: 'Short polling every 5 seconds',
        width: 800,
        height: 300,
        nodes: [alice, server, bob],
        edges: chatEdges,
        steps: [
          {
            title: 'Alice’s browser asks for new messages',
            caption: 'The page asks for messages newer than the last one it has, id 41. There are none, so the server answers with an empty list.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            packets: [
              { path: ['alice', 'server'], label: 'GET ?after=41' },
              { path: ['server', 'alice'], label: '200 []', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'HTTP request', content: 'GET /messages?after=41 HTTP/1.1\nHost: chat.example.com' },
              { label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n[]' },
            ],
          },
          {
            title: 'Five seconds later, it asks again',
            caption: 'A timer fires and the browser sends the same request. Still nothing. Each poll is a complete request and response, headers and all.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            nodeState: { alice: { badge: 'poll #2' } },
            packets: [
              { path: ['alice', 'server'], label: 'GET ?after=41' },
              { path: ['server', 'alice'], label: '200 []', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Bob sends a message',
            caption: 'One second after that poll, Bob’s message reaches the server and is saved as message 42. Alice’s browser will not know until its next poll.',
            focus: ['server', 'bob'],
            activeEdges: ['b-s'],
            nodeState: { server: { tone: 'ok', badge: 'has msg 42' }, alice: { note: 'unaware' } },
            packets: [{ path: ['bob', 'server'], label: 'POST /messages' }],
            inspect: [{ label: 'Saved message', content: bobSends }],
          },
          {
            title: 'The next poll picks it up',
            caption: 'Four seconds later the timer fires again. This time the response contains message 42. The message sat on the server for about 4 seconds. On average, a message waits half the interval.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            nodeState: { alice: { tone: 'ok', badge: 'msg 42', note: 'about 4 s late' } },
            packets: [
              { path: ['alice', 'server'], label: 'GET ?after=41' },
              { path: ['server', 'alice'], label: '200 [msg 42]', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n[' + bobSends + ']' }],
          },
          {
            title: 'Most polls are wasted',
            caption: 'Polling faster cuts the delay but multiplies the load. 100,000 open chat tabs polling every 5 seconds make 20,000 requests per second. Nearly all of them return an empty list.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            loop: true,
            nodeState: { server: { tone: 'warn', badge: '20,000 req/s' } },
            packets: [
              { path: ['alice', 'server'], label: 'anything new?' },
              { path: ['server', 'alice'], label: 'no', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Short polling is easy to build. It works through every proxy and firewall, because it is just ordinary requests. It is a fine choice when a delay of several seconds is acceptable, such as checking whether a report is ready.',
    },
    { kind: 'heading', text: 'Long polling: ask, and let the server wait' },
    {
      kind: 'diagram',
      diagram: {
        title: 'Long polling with a 30-second hold',
        width: 800,
        height: 300,
        nodes: [alice, server, bob],
        edges: chatEdges,
        steps: [
          {
            title: 'Alice’s browser asks, prepared to wait',
            caption: 'The request looks almost the same. But if there is nothing new, the server will not answer straight away. Here the app’s API lets the client ask the server to wait up to 30 seconds.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            packets: [{ path: ['alice', 'server'], label: 'GET ?after=41' }],
            inspect: [{ label: 'HTTP request', content: 'GET /messages?after=41&wait=30 HTTP/1.1\nHost: chat.example.com' }],
          },
          {
            title: 'The server holds the request open',
            caption: 'There are no new messages, so the server keeps the request open without responding. The browser just waits. That is exactly what we want: no repeated requests.',
            focus: ['alice', 'server'],
            nodeState: { server: { tone: 'busy', badge: 'holding' }, alice: { note: 'request open' } },
          },
          {
            title: 'Bob sends a message',
            caption: 'Bob’s message arrives and is saved as message 42. The server knows a request from Alice is waiting for exactly this.',
            focus: ['server', 'bob'],
            activeEdges: ['b-s'],
            nodeState: { server: { tone: 'busy', badge: 'holding' }, alice: { note: 'request open' } },
            packets: [{ path: ['bob', 'server'], label: 'POST /messages' }],
          },
          {
            title: 'The held request is answered immediately',
            caption: 'The server responds to Alice’s waiting request with message 42. The delay is now roughly one network trip instead of up to 5 seconds.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            nodeState: { alice: { tone: 'ok', badge: 'msg 42' } },
            packets: [{ path: ['server', 'alice'], label: '200 [msg 42]', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n[' + bobSends + ']' }],
          },
          {
            title: 'The browser asks again at once',
            caption: 'Each long poll delivers one batch and ends. So the browser sends the next one right away, now asking for messages after 42.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            nodeState: { server: { tone: 'busy', badge: 'holding' } },
            packets: [{ path: ['alice', 'server'], label: 'GET ?after=42' }],
          },
          {
            title: 'If nothing happens, the request times out',
            caption: 'If 30 seconds pass with no news, the server sends an empty response and the browser asks again. Proxies and load balancers have an **idle timeout**: how long a connection may sit with no data before they close it. The hold must be shorter, or they cut the request off first.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            packets: [
              { path: ['server', 'alice'], label: '204 No Content', tone: 'response' },
              { path: ['alice', 'server'], label: 'GET ?after=42', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Long polling gives near-instant delivery using only normal HTTP. It has three costs. The server holds one open request per waiting client. Every delivery is followed by a fresh request, with its headers. And messages that arrive between one response and the next request must be kept on the server so they are not missed. The `after=42` cursor is what makes that safe.',
    },
    { kind: 'heading', text: 'Server-Sent Events: one response that never ends' },
    {
      kind: 'text',
      text: 'With **Server-Sent Events**, the browser makes one request and the server sends back a response that stays open. Whenever it has news, the server writes another event into it. Browsers support this with the built-in `EventSource` API, which also reconnects automatically if the connection drops.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Server-Sent Events',
        width: 800,
        height: 300,
        nodes: [alice, server, bob],
        edges: chatEdges,
        steps: [
          {
            title: 'The browser opens an event stream',
            caption: 'The page runs `new EventSource("/events")`. The browser sends an ordinary GET request that says it accepts an event stream.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            packets: [{ path: ['alice', 'server'], label: 'GET /events' }],
            inspect: [{ label: 'HTTP request', content: 'GET /events HTTP/1.1\nHost: chat.example.com\nAccept: text/event-stream' }],
          },
          {
            title: 'The server starts a response and keeps it open',
            caption: 'The server sends the status and headers, with the content type `text/event-stream`. Then it simply does not finish the response.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            nodeState: { alice: { tone: 'ok', badge: 'stream open' }, server: { badge: 'stream open' } },
            packets: [{ path: ['server', 'alice'], label: '200 (stream)', tone: 'response' }],
            inspect: [{ label: 'HTTP response headers', content: 'HTTP/1.1 200 OK\nContent-Type: text/event-stream\nCache-Control: no-cache' }],
          },
          {
            title: 'Bob sends a message',
            caption: 'Bob’s message reaches the server and is saved as message 42.',
            focus: ['server', 'bob'],
            activeEdges: ['b-s'],
            nodeState: { alice: { badge: 'stream open' } },
            packets: [{ path: ['bob', 'server'], label: 'POST /messages' }],
          },
          {
            title: 'The server writes an event into the stream',
            caption: 'The server writes a few lines of text to the open response. A blank line ends the event. The `id` line lets the browser remember how far it got.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            nodeState: { alice: { tone: 'ok', badge: 'msg 42' } },
            packets: [{ path: ['server', 'alice'], label: 'event id 42', tone: 'event' }],
            inspect: [{ label: 'Bytes added to the response', content: 'id: 42\nevent: message\ndata: {"from":"bob","text":"Lunch at 1?"}\n\n' }],
          },
          {
            title: 'The connection drops',
            caption: 'Alice’s laptop switches Wi-Fi networks and the connection is lost.',
            focus: ['alice'],
            nodeState: { alice: { tone: 'warn', badge: 'disconnected' } },
          },
          {
            title: 'The browser reconnects by itself',
            caption: 'Without any code from you, `EventSource` reconnects after a short delay and sends the last id it saw. If the server supports resuming, it sends anything after message 42, so nothing is missed.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            nodeState: { alice: { tone: 'ok', badge: 'stream open' } },
            packets: [{ path: ['alice', 'server'], label: 'GET /events' }],
            inspect: [{ label: 'HTTP request', content: 'GET /events HTTP/1.1\nHost: chat.example.com\nAccept: text/event-stream\nLast-Event-ID: 42' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'SSE is one-way: the server talks, the client listens. When Alice sends a message, her browser uses a normal `POST`. That fits many products well: notifications, live scores and progress bars. It also fits streaming text from an AI model as it is generated, a word or part of a word at a time (see [Serving Large Language Models](lesson:serving-llms)). Events are text (UTF-8), so binary data must be encoded.\n\nOne limit to know: over HTTP/1.1, browsers allow only about six connections per domain. Each open stream uses one, which causes trouble when a user opens many tabs. Over HTTP/2, many streams share one connection, so this is much less of a problem.',
    },
    { kind: 'heading', text: 'WebSockets: a two-way connection' },
    {
      kind: 'text',
      text: 'A **WebSocket** connection starts as an HTTP request asking to switch protocols. If the server agrees, the same TCP connection stops carrying HTTP. It starts carrying WebSocket **frames**: small messages that either side can send at any moment.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Opening and using a WebSocket',
        width: 800,
        height: 300,
        nodes: [alice, server],
        edges: [{ id: 'a-s', from: 'alice', to: 'server' }],
        steps: [
          {
            title: 'The browser asks to upgrade',
            caption: 'The page runs `new WebSocket("wss://chat.example.com/ws")`. Because the URL is `wss://`, this goes over TLS. The request is a GET with headers asking to switch to the WebSocket protocol.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            packets: [{ path: ['alice', 'server'], label: 'GET (Upgrade)' }],
            inspect: [
              {
                label: 'HTTP request',
                content: 'GET /ws HTTP/1.1\nHost: chat.example.com\nUpgrade: websocket\nConnection: Upgrade\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\nSec-WebSocket-Version: 13\nOrigin: https://chat.example.com',
              },
            ],
          },
          {
            title: 'The server agrees: 101 Switching Protocols',
            caption: 'The server replies `101 Switching Protocols`. It computes `Sec-WebSocket-Accept` from the client’s key, which proves it really understood the WebSocket handshake. From now on, this connection carries no more HTTP.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            nodeState: { alice: { tone: 'ok', badge: 'open' }, server: { tone: 'ok', badge: 'open' } },
            packets: [{ path: ['server', 'alice'], label: '101 Switching', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 101 Switching Protocols\nUpgrade: websocket\nConnection: Upgrade\nSec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=' }],
          },
          {
            title: 'Alice sends a message frame',
            caption: 'Alice sends a chat message as a text frame. There is no request line and no headers, just a few bytes of frame header and the payload. Frames from the browser are always **masked**: scrambled with a random 4-byte key carried in the frame. This is not encryption. It stops older proxies from mistaking the bytes for HTTP.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            nodeState: { alice: { badge: 'open' }, server: { badge: 'open' } },
            packets: [{ path: ['alice', 'server'], label: 'text frame' }],
            inspect: [{ label: 'Frame: browser → server', content: 'opcode:  0x1 (text)       <- kind of frame\nmasked:  yes (4-byte random key)\npayload: {"type":"send","to":"bob",\n          "text":"Sure, see you there"}' }],
          },
          {
            title: 'The server pushes a frame, unprompted',
            caption: 'When Bob’s next message arrives, the server sends a frame to Alice straight away. Nobody asked. The server can send whenever it likes, and that is the difference from HTTP.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            nodeState: { alice: { tone: 'ok', badge: 'msg 43' }, server: { badge: 'open' } },
            packets: [{ path: ['server', 'alice'], label: 'text frame', tone: 'event' }],
            inspect: [{ label: 'Frame: server → browser', content: 'opcode:  0x1 (text)\nmasked:  no\npayload: {"type":"message","id":43,\n          "from":"bob","text":"Great"}' }],
          },
          {
            title: 'Heartbeat: ping and pong',
            caption: 'Every 30 seconds or so the server sends a **ping** control frame. The browser answers with a **pong** automatically. This stops proxies from closing the quiet connection, and tells the server the client is still there.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            nodeState: { alice: { badge: 'open' }, server: { badge: 'open' } },
            packets: [
              { path: ['server', 'alice'], label: 'ping', tone: 'data' },
              { path: ['alice', 'server'], label: 'pong', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Control frames', content: 'server → client   opcode 0x9 (ping)\nclient → server   opcode 0xA (pong)' }],
          },
          {
            title: 'Closing the connection',
            caption: 'When Alice closes the tab, the browser sends a **close** frame with a status code. The server replies with its own close frame, and the TCP connection shuts down.',
            focus: ['alice', 'server'],
            activeEdges: ['a-s'],
            nodeState: { alice: { badge: 'closed' }, server: { badge: 'closed' } },
            packets: [
              { path: ['alice', 'server'], label: 'close 1001' },
              { path: ['server', 'alice'], label: 'close 1001', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Close frame', content: 'opcode:      0x8 (close)\nstatus code: 1001 (going away)' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Browsers do not reconnect WebSockets for you',
      text: 'Unlike `EventSource`, the browser’s `WebSocket` API does not reconnect when a connection drops. It only fires a `close` event. Your code must notice, reconnect, and fetch whatever it missed.',
    },
    { kind: 'heading', text: 'Comparing the four' },
    {
      kind: 'table',
      columns: ['Technique', 'Direction', 'Delay', 'Overhead', 'Proxies and load balancers'],
      rows: [
        ['Short polling', 'Client asks, server answers', 'Up to one polling interval', 'High: frequent full requests, mostly empty', 'Works everywhere: ordinary requests'],
        ['Long polling', 'Client asks, server answers when ready', 'About one network trip', 'Medium: a new request after every delivery', 'Works with normal HTTP; hold time must be under idle timeouts'],
        ['Server-Sent Events', 'Server → client only', 'About one network trip', 'Low: one open response, a few bytes per event', 'Plain HTTP, but proxies must pass each event on at once, not hold the response until it is complete'],
        ['WebSockets', 'Both ways, any time', 'About one network trip', 'Lowest: frame headers of 2–14 bytes', 'Every hop must support the upgrade and allow long idle connections'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**Updates every few seconds are fine?** Short polling. Least code, least to go wrong.',
        '**Server pushes, client rarely talks back?** SSE. Notifications, feeds, progress, streamed AI responses.',
        '**Both sides send often, with low delay?** WebSockets. Chat, multiplayer games, shared editing.',
        '**Long polling** is mostly a fallback for networks where SSE or WebSockets are blocked.',
      ],
    },
    { kind: 'heading', text: 'Scaling WebSocket servers' },
    {
      kind: 'text',
      text: 'In [Stateless Services and Sessions](lesson:stateless-services-and-sessions) you made servers interchangeable, so any server could handle any request. Long-lived connections break that. A WebSocket is open to one particular server, and only that server can push data down it. With many servers, a message for Bob may arrive at a server that does not hold Bob’s connection.\n\nA common fix is a **pub/sub backplane**. Every server subscribes to channels for the users or chat rooms it holds. To send a message, a server publishes it to the right channel. Redis Pub/Sub is a popular choice because it is fast and simple. It is the fire-and-forget feature from [Pub/Sub and Event Streaming](lesson:pub-sub-and-event-streaming). It delivers only to servers listening at that moment and stores nothing.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'One server can hold a very large number of open connections. In a January 2012 post, [1 million is so 2011](https://blog.whatsapp.com/1-million-is-so-2011), WhatsApp reported one server holding over 2 million TCP connections at once. The lesson carries over to WebSocket servers. For real-time systems, plan capacity in open connections per server, not only requests per second.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Routing a message to the server that holds the connection',
        width: 800,
        height: 330,
        nodes: [aliceS, bobS, lb, wsA, wsB, redis],
        edges: [
          { id: 'al-lb', from: 'alice', to: 'lb' },
          { id: 'bo-lb', from: 'bob', to: 'lb' },
          { id: 'lb-a', from: 'lb', to: 'ws-a' },
          { id: 'lb-b', from: 'lb', to: 'ws-b' },
          { id: 'a-r', from: 'ws-a', to: 'redis' },
          { id: 'b-r', from: 'ws-b', to: 'redis' },
        ],
        steps: [
          {
            title: 'Alice’s connection lives on server A',
            caption: 'When Alice connected, the load balancer chose server A. Her WebSocket stays open to A, through the load balancer, until it closes.',
            focus: ['alice', 'lb', 'ws-a'],
            activeEdges: ['al-lb', 'lb-a'],
            nodeState: { alice: { badge: 'on A' }, 'ws-a': { badge: '1 connection' } },
          },
          {
            title: 'Bob connects to server B, which subscribes for him',
            caption: 'Bob’s connection landed on server B. As soon as he connects, B subscribes to the Redis channel `user:bob`. This means "send me anything for Bob".',
            focus: ['bob', 'lb', 'ws-b', 'redis'],
            activeEdges: ['bo-lb', 'lb-b', 'b-r'],
            nodeState: { bob: { badge: 'on B' }, alice: { badge: 'on A' } },
            packets: [{ path: ['ws-b', 'redis'], label: 'SUBSCRIBE', tone: 'data' }],
            inspect: [{ label: 'Redis command from server B', content: 'SUBSCRIBE user:bob' }],
          },
          {
            title: 'Alice sends Bob a message',
            caption: 'Alice’s frame travels over her connection to server A. Server A saves the message to the database so it is never lost. The database is not shown.',
            focus: ['alice', 'lb', 'ws-a'],
            activeEdges: ['al-lb', 'lb-a'],
            packets: [{ path: ['alice', 'lb', 'ws-a'], label: 'text frame' }],
            inspect: [{ label: 'WebSocket frame', content: '{"type":"send","to":"bob","text":"Running late"}' }],
          },
          {
            title: 'Server A publishes to Bob’s channel',
            caption: 'Server A does not hold Bob’s connection. It does not need to know which server does. It just publishes the message to `user:bob`.',
            focus: ['ws-a', 'redis'],
            activeEdges: ['a-r'],
            packets: [{ path: ['ws-a', 'redis'], label: 'PUBLISH', tone: 'event' }],
            inspect: [{ label: 'Redis command from server A', content: 'PUBLISH user:bob\n  \'{"id":44,"from":"alice","text":"Running late"}\'' }],
          },
          {
            title: 'Redis forwards it to the subscriber',
            caption: 'Redis delivers the message to every connection subscribed to `user:bob`. That is server B.',
            focus: ['redis', 'ws-b'],
            activeEdges: ['b-r'],
            packets: [{ path: ['redis', 'ws-b'], label: 'user:bob', tone: 'event' }],
          },
          {
            title: 'Server B pushes it to Bob',
            caption: 'Server B finds Bob’s open connection and sends him a frame. Bob sees the message a few milliseconds after Alice sent it.',
            focus: ['ws-b', 'lb', 'bob'],
            activeEdges: ['lb-b', 'bo-lb'],
            nodeState: { bob: { tone: 'ok', badge: 'msg 44' } },
            packets: [{ path: ['ws-b', 'lb', 'bob'], label: 'text frame', tone: 'event' }],
          },
          {
            title: 'If Bob is offline, nobody is listening',
            caption: 'Redis Pub/Sub does not store messages. If Bob were offline, no server would be subscribed to `user:bob`, and the publish would reach no one. That is why the message was saved to the database first. When Bob reconnects, his app asks for everything after the last id it saw.',
            focus: ['ws-a', 'redis'],
            nodeState: { redis: { tone: 'warn', badge: '0 subscribers' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'There are variations. You can use one channel per chat room instead of per user. Or a registry can record which server holds each user, so messages can be sent directly. The idea is the same: connections are state, so something must route messages to where the state lives. Connections are long-lived and unevenly busy. So a least-connections algorithm usually balances them better than round robin (see [Load Balancing Algorithms](lesson:load-balancing-algorithms)).',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'How Slack delivers messages',
      text: 'Slack described its version of this design in [Real-time Messaging](https://slack.engineering/real-time-messaging/) (April 2023). Every Slack client keeps a WebSocket open to the nearest edge region, a group of Slack servers close to the user. **Gateway servers** hold those connections and know which channels each user is subscribed to.\n\nA message for a channel goes to the **channel server** responsible for it, found with a [consistent hash ring](lesson:consistent-hashing). That server sends it to every gateway server subscribed to the channel. Each gateway server then pushes it to its connected clients in the channel. It is the backplane idea above, built as Slack’s own service. The post describes it serving tens of millions of connected clients.',
    },
    { kind: 'heading', text: 'Heartbeats and reconnection' },
    {
      kind: 'list',
      items: [
        '**Heartbeats.** A connection can die silently. For example, a phone loses signal and no close frame is ever sent. Send ping/pong frames, or small heartbeat messages of your own, every 20–30 seconds. They let both sides detect a dead connection. They also stop proxies from cutting a quiet connection, which they often do after about 60 seconds.',
        '**Reconnect with growing, randomized delays.** If a server restarts, thousands of clients disconnect at the same instant. If they all reconnect immediately, they can overload the servers that are left. Wait a little longer after each failed attempt and add randomness. See [Timeouts, Retries and Backoff](lesson:timeouts-retries-and-backoff).',
        '**Resume, do not assume.** After reconnecting, the client should tell the server the last message id it has. Then it fetches what it missed, exactly like `Last-Event-ID` in SSE.',
        '**Deploys close connections.** When you deploy new servers, the old connections close and clients reconnect to new ones. Make that routine and smooth, not a surprise. For example, stop sending new connections to a server before shutting it down. Then close its existing connections a few at a time, so clients reconnect in a steady trickle instead of all at once.',
      ],
    },
    {
      kind: 'think',
      question: 'You use long polling, and your load balancer uses round robin. Alice’s first poll goes to server 1 and her next poll goes to server 2. Is that a problem? Would it be with WebSockets?',
      answer:
        'With long polling it is fine, as long as the servers are stateless. Each poll carries the cursor (`after=42`), and any server can look up newer messages in the shared database. What matters is that a message arriving between polls is stored, not just held in one server’s memory.\n\nWith WebSockets the question changes. There is one long-lived connection pinned to one server. So the problem is not which server handles the next request. It is how a message reaches the server holding the connection. That is what the pub/sub backplane solves.',
    },
  ],
  takeaways: [
    'In HTTP the client always speaks first, so pushing news to a browser needs an extra technique: polling, long polling, SSE or WebSockets.',
    '**Short polling** is simple but slow and wasteful. **Long polling** holds a request open until there is news.',
    '**SSE** is one long HTTP response that the server writes events into. It is one-way and text only. Browsers reconnect automatically and send `Last-Event-ID`.',
    '**WebSockets** start with an HTTP `Upgrade: websocket` request and a `101 Switching Protocols` response, then carry frames in both directions. You must handle reconnection yourself.',
    'Long-lived connections make servers stateful. Route messages to the right server with a **pub/sub backplane** such as Redis, and store messages so offline users can catch up.',
  ],
  explainIt:
    'In HTTP the client always speaks first, so the server needs a trick to push updates. Short polling asks on a timer and wastes requests. Long polling holds each request open until there is news. Server-Sent Events keep one HTTP response open and stream events from server to client, and the browser reconnects automatically. WebSockets turn an HTTP request into a two-way connection with a 101 Switching Protocols response. For a chat app I would use WebSockets, with heartbeats and client-side reconnection that fetches missed messages. Each connection lives on one server, so I would save each message to the database and publish it through a Redis pub/sub backplane. Then whichever server holds the recipient’s connection can push it to them.',
  references: [
    {
      title: 'RFC 6455: The WebSocket Protocol',
      url: 'https://www.rfc-editor.org/rfc/rfc6455.html',
      source: 'IETF',
      note: 'The specification: the upgrade handshake, frame format, ping/pong, close codes, and why client frames are masked.',
    },
    {
      title: 'Server-sent events',
      url: 'https://html.spec.whatwg.org/multipage/server-sent-events.html',
      source: 'WHATWG HTML Living Standard',
      note: 'The `EventSource` API and the event stream format, including `Last-Event-ID` and the `retry` field.',
    },
    {
      title: 'Real-time Messaging',
      url: 'https://slack.engineering/real-time-messaging/',
      source: 'Slack Engineering',
      note: 'How Slack routes each message to the servers holding its recipients’ WebSocket connections (2023).',
    },
    {
      title: '1 million is so 2011',
      url: 'https://blog.whatsapp.com/1-million-is-so-2011',
      source: 'WhatsApp blog',
      note: 'A short 2012 note on holding over 2 million TCP connections on one server.',
    },
  ],
});
