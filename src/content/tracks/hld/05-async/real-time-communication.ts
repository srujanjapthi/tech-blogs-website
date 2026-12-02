import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

/* ---------- Shared nodes for the polling, SSE and WebSocket diagrams ---------- */

const priya: DiagramNode = {
  id: 'priya',
  label: 'Priya',
  sublabel: 'browser',
  kind: 'browser',
  x: 110,
  y: 150,
  info: 'Priya has the team chat open in her browser. She wants Ravi’s messages the moment he sends them.',
};

const server: DiagramNode = {
  id: 'server',
  label: 'Chat server',
  sublabel: 'stores messages',
  kind: 'server',
  x: 400,
  y: 150,
  w: 150,
  info: 'Receives new messages and saves them. The whole question is how it gets them to Priya.',
};

const ravi: DiagramNode = {
  id: 'ravi',
  label: 'Ravi',
  sublabel: 'phone',
  kind: 'mobile',
  x: 690,
  y: 150,
  info: 'Ravi sends Priya a message. His app simply POSTs it to the chat server.',
};

const chatEdges: DiagramEdge[] = [
  { id: 'p-s', from: 'priya', to: 'server' },
  { id: 'r-s', from: 'ravi', to: 'server' },
];

const raviSends = '{ "id": 42, "from": "ravi", "text": "Lunch at 1?" }';

/* ---------- Scaling diagram ---------- */

const priyaS: DiagramNode = { ...priya, id: 'priya', x: 90, y: 75 };
const raviS: DiagramNode = {
  id: 'ravi',
  label: 'Ravi',
  sublabel: 'browser',
  kind: 'browser',
  x: 90,
  y: 265,
  info: 'Ravi also has a WebSocket open, but the load balancer happened to send his connection to a different server.',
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
  sublabel: 'holds Priya',
  kind: 'server',
  x: 510,
  y: 75,
  info: 'One of several identical WebSocket servers. It holds the open connections of the users sent to it, including Priya’s.',
};

const wsB: DiagramNode = {
  id: 'ws-b',
  label: 'WS server B',
  sublabel: 'holds Ravi',
  kind: 'server',
  x: 510,
  y: 265,
  info: 'Another WebSocket server. Ravi’s connection lives here, so only server B can push data to Ravi.',
};

const redis: DiagramNode = {
  id: 'redis',
  label: 'Redis',
  sublabel: 'pub/sub',
  kind: 'cache',
  x: 700,
  y: 170,
  info: 'Used here as a **backplane**, a shared channel between servers. Servers publish to channels, and Redis forwards each message to every server subscribed to that channel. Redis Pub/Sub doesn’t store messages.',
};

const messagesDb: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'messages',
  kind: 'database',
  x: 510,
  y: 170,
  info: 'Stores every chat message with an increasing id. Redis only passes messages along; the database is what remembers them, so a user who was offline can catch up.',
};

const scaleEdges: DiagramEdge[] = [
  { id: 'pr-lb', from: 'priya', to: 'lb' },
  { id: 'ra-lb', from: 'ravi', to: 'lb' },
  { id: 'lb-a', from: 'lb', to: 'ws-a' },
  { id: 'lb-b', from: 'lb', to: 'ws-b' },
  { id: 'a-r', from: 'ws-a', to: 'redis' },
  { id: 'b-r', from: 'ws-b', to: 'redis' },
  { id: 'a-d', from: 'ws-a', to: 'db' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 12:40 pm. Ravi types "Lunch at 1?" into the team chat and taps send. The chat server saves it within milliseconds. Priya has the chat open in her browser two floors up. How does her screen find out?\n\nHere’s the catch. In [HTTP](lesson:http-and-request-lifecycle), the client always speaks first: the browser sends a request, and the server answers it. A server can’t send a response nobody asked for. So the server is holding Ravi’s message, with no way to hand it to Priya.\n\nChat, live cricket scores, delivery tracking, shared documents and dashboards all hit this wall. They need the server to **push** news to the client. There are four common ways to do it, from the simplest to the most capable. We’ll follow Ravi’s one message through each.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Are we there yet?',
      text: 'On a bus trip from Bengaluru to Mysuru, little Kabir sits up front and asks the driver "Are we there yet?" every few minutes. The answer is almost always "no". Then the driver has an idea: "Ask me once, and I’ll answer when we reach the next stop." Kabir asks, waits quietly, and gets his answer the moment the bus stops. Then he asks again.\n\nA better bus has a speaker. The driver announces each stop as it comes ("Mandya"), and nobody has to ask. And if Kabir sits right behind the driver, either of them can speak whenever they like.',
    },
    {
      kind: 'table',
      caption: 'Each way of riding the bus is one of the four techniques.',
      columns: ['On the bus', 'In the chat app'],
      rows: [
        ['Kabir and the driver', 'Priya’s browser and the chat server'],
        ['"Are we there yet?" every few minutes', 'Short polling'],
        ['"Tell me at the next stop", then quiet until it comes', 'Long polling'],
        ['The driver announcing each stop over the speaker', 'Server-Sent Events'],
        ['Sitting behind the driver, both talking whenever they like', 'WebSocket'],
      ],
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
    { kind: 'heading', text: 'Short polling: are we there yet?' },
    {
      kind: 'text',
      text: 'The simplest idea is Kabir’s: keep asking. A timer in Priya’s page asks the server for new messages every 5 seconds.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Short polling every 5 seconds',
        width: 800,
        height: 300,
        nodes: [priya, server, ravi],
        edges: chatEdges,
        steps: [
          {
            title: 'Priya’s browser asks for new messages',
            caption: 'The page asks for anything newer than message 41, the last one it has. There’s nothing yet, so the server answers with an empty list.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            packets: [
              { path: ['priya', 'server'], label: 'GET ?after=41' },
              { path: ['server', 'priya'], label: '200 []', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'HTTP request', content: 'GET /messages?after=41 HTTP/1.1\nHost: chat.example.com' },
              { label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n[]' },
            ],
          },
          {
            title: 'Five seconds later, it asks again',
            caption: 'The timer fires and the browser sends the same request. Still nothing. Each poll is a complete request and response, headers and all, just to hear "no".',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            nodeState: { priya: { badge: 'poll #2' } },
            packets: [
              { path: ['priya', 'server'], label: 'GET ?after=41' },
              { path: ['server', 'priya'], label: '200 []', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Ravi sends a message',
            caption: 'One second after that poll, Ravi’s message reaches the server and is saved as message 42. Priya’s browser has no idea. It won’t find out until its next poll.',
            focus: ['server', 'ravi'],
            activeEdges: ['r-s'],
            nodeState: { server: { tone: 'ok', badge: 'has msg 42' }, priya: { note: 'unaware' } },
            packets: [
              { path: ['ravi', 'server'], label: 'POST /messages' },
              { path: ['server', 'ravi'], label: '201 Created', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Saved message', content: raviSends }],
          },
          {
            title: 'The next poll picks it up',
            caption: 'Four seconds later the timer fires again, and this time the answer holds message 42. The message sat on the server for about 4 seconds. On average, a message waits half the polling interval.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            nodeState: { priya: { tone: 'ok', badge: 'msg 42', note: 'about 4 s late' } },
            packets: [
              { path: ['priya', 'server'], label: 'GET ?after=41' },
              { path: ['server', 'priya'], label: '200 [msg 42]', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n[' + raviSends + ']' }],
          },
          {
            title: 'Most polls are wasted',
            caption: 'Poll faster and the delay shrinks, but the load grows. 100,000 open chat tabs polling every 5 seconds make 20,000 requests per second, and nearly all of them get an empty list back.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            loop: true,
            nodeState: { server: { tone: 'warn', badge: '20,000 req/s' } },
            packets: [
              { path: ['priya', 'server'], label: 'anything new?' },
              { path: ['server', 'priya'], label: 'no', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Short polling is easy to build, and it works through every proxy and firewall, because it’s just ordinary requests. It’s a fine choice when a few seconds of delay don’t matter, such as checking whether a report is ready to download.\n\n**Short polling is Kabir asking every few minutes: simple, but most answers are "no".**',
    },
    { kind: 'heading', text: 'Long polling: ask once, and let the server wait' },
    {
      kind: 'text',
      text: 'Now the driver’s idea. The browser still asks, but if there’s no news, the server doesn’t answer straight away. It waits until it has something to say.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Long polling with a 30-second hold',
        width: 800,
        height: 300,
        nodes: [priya, server, ravi],
        edges: chatEdges,
        steps: [
          {
            title: 'Priya’s browser asks, ready to wait',
            caption: 'The request looks almost the same. But if there’s nothing new, the server won’t answer straight away. In this app’s API, `wait=30` asks the server to hold on for up to 30 seconds.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            packets: [{ path: ['priya', 'server'], label: 'GET ?after=41' }],
            inspect: [{ label: 'HTTP request', content: 'GET /messages?after=41&wait=30 HTTP/1.1\nHost: chat.example.com' }],
          },
          {
            title: 'The server holds the request open',
            caption: 'There are no new messages, so the server keeps the request open and says nothing. The browser just waits. That’s the point: no repeated requests, no stream of "no".',
            focus: ['priya', 'server'],
            nodeState: { server: { tone: 'busy', badge: 'holding' }, priya: { note: 'request open' } },
          },
          {
            title: 'Ravi sends a message',
            caption: 'Ravi’s message arrives and is saved as message 42. The server knows a request from Priya is waiting for exactly this.',
            focus: ['server', 'ravi'],
            activeEdges: ['r-s'],
            nodeState: { server: { tone: 'busy', badge: 'holding' }, priya: { note: 'request open' } },
            packets: [
              { path: ['ravi', 'server'], label: 'POST /messages' },
              { path: ['server', 'ravi'], label: '201 Created', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The waiting request is answered at once',
            caption: 'The server answers Priya’s held request with message 42. The delay is now about one network trip, instead of up to 5 seconds.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            nodeState: { priya: { tone: 'ok', badge: 'msg 42' } },
            packets: [{ path: ['server', 'priya'], label: '200 [msg 42]', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n[' + raviSends + ']' }],
          },
          {
            title: 'The browser asks again right away',
            caption: 'Each long poll delivers one batch and ends. So the browser sends the next one immediately, now asking for messages after 42.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            nodeState: { server: { tone: 'busy', badge: 'holding' } },
            packets: [{ path: ['priya', 'server'], label: 'GET ?after=42' }],
          },
          {
            title: 'If nothing happens, the request times out',
            caption: 'After 30 quiet seconds, the server sends an empty response and the browser asks again. Why not wait forever? Proxies and load balancers have an **idle timeout**: how long a connection may sit with no data before they close it. The hold must be shorter, or they cut the request off first.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            packets: [
              { path: ['server', 'priya'], label: '204 No Content', tone: 'response' },
              { path: ['priya', 'server'], label: 'GET ?after=42', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Long polling gives near-instant delivery with nothing but normal HTTP. It has three costs. The server holds one open request for every waiting client. Every delivery is followed by a fresh request, headers and all. And a message that arrives between one response and the next request must wait on the server, so it isn’t missed. The `after=42` cursor makes that safe: the next request picks up exactly where the last one stopped.\n\n**Long polling swaps a stream of "no" for one patient wait.**',
    },
    { kind: 'heading', text: 'Server-Sent Events: one response that never ends' },
    {
      kind: 'text',
      text: 'Now the bus with a speaker. With **Server-Sent Events**, the browser makes one request, and the server sends back a response that stays open. Whenever there’s news, the server writes another event into it. Browsers support this with the built-in `EventSource` API, which also reconnects by itself if the connection drops.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Server-Sent Events',
        width: 800,
        height: 300,
        nodes: [priya, server, ravi],
        edges: chatEdges,
        steps: [
          {
            title: 'The browser opens an event stream',
            caption: 'The page runs `new EventSource("/events")`. The browser sends an ordinary GET request that says it accepts an event stream.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            packets: [{ path: ['priya', 'server'], label: 'GET /events' }],
            inspect: [{ label: 'HTTP request', content: 'GET /events HTTP/1.1\nHost: chat.example.com\nAccept: text/event-stream' }],
          },
          {
            title: 'The server starts a response and keeps it open',
            caption: 'The server sends the status line and headers, with the content type `text/event-stream`. Then it simply never finishes the response.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            nodeState: { priya: { tone: 'ok', badge: 'stream open' }, server: { badge: 'stream open' } },
            packets: [{ path: ['server', 'priya'], label: '200 (stream)', tone: 'response' }],
            inspect: [{ label: 'HTTP response headers', content: 'HTTP/1.1 200 OK\nContent-Type: text/event-stream\nCache-Control: no-cache' }],
          },
          {
            title: 'Ravi sends a message',
            caption: 'Ravi’s message reaches the server and is saved as message 42.',
            focus: ['server', 'ravi'],
            activeEdges: ['r-s'],
            nodeState: { priya: { badge: 'stream open' } },
            packets: [
              { path: ['ravi', 'server'], label: 'POST /messages' },
              { path: ['server', 'ravi'], label: '201 Created', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The server writes an event into the stream',
            caption: 'The server writes a few lines of text into the open response. A blank line ends the event. The `id` line lets the browser remember how far it got.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            nodeState: { priya: { tone: 'ok', badge: 'msg 42' } },
            packets: [{ path: ['server', 'priya'], label: 'event id 42', tone: 'event' }],
            inspect: [{ label: 'Bytes added to the response', content: 'id: 42\nevent: message\ndata: {"from":"ravi","text":"Lunch at 1?"}\n\n' }],
          },
          {
            title: 'The connection drops',
            caption: 'Priya’s laptop switches from the office Wi-Fi to her phone’s hotspot, and the connection is lost.',
            focus: ['priya'],
            nodeState: { priya: { tone: 'warn', badge: 'disconnected' } },
          },
          {
            title: 'Ravi sends another message',
            caption: 'While Priya is cut off, Ravi adds "I’ll book a table". The server saves it as message 43, but there’s no open stream to write it into.',
            focus: ['server', 'ravi'],
            activeEdges: ['r-s'],
            nodeState: { server: { tone: 'ok', badge: 'has msg 43' }, priya: { tone: 'warn', badge: 'disconnected' } },
            packets: [
              { path: ['ravi', 'server'], label: 'POST /messages' },
              { path: ['server', 'ravi'], label: '201 Created', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Saved message', content: '{ "id": 43, "from": "ravi", "text": "I’ll book a table" }' }],
          },
          {
            title: 'The browser reconnects by itself',
            caption: 'Without any code from you, `EventSource` reconnects after a short delay. It sends the id of the last event it received, 42, in a `Last-Event-ID` header.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            nodeState: { priya: { tone: 'busy', badge: 'reconnecting' }, server: { badge: 'has msg 43' } },
            packets: [{ path: ['priya', 'server'], label: 'GET /events' }],
            inspect: [{ label: 'HTTP request', content: 'GET /events HTTP/1.1\nHost: chat.example.com\nAccept: text/event-stream\nLast-Event-ID: 42' }],
          },
          {
            title: 'The server catches her up',
            caption: 'This server supports resuming, so it opens a new stream and first writes everything after 42: message 43. Priya missed nothing, and nobody wrote any reconnect code.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            nodeState: { priya: { tone: 'ok', badge: 'msg 43' }, server: { badge: 'stream open' } },
            packets: [
              { path: ['server', 'priya'], label: '200 (stream)', tone: 'response' },
              { path: ['server', 'priya'], label: 'event id 43', tone: 'event', delay: 1 },
            ],
            inspect: [{ label: 'Response', content: 'HTTP/1.1 200 OK\nContent-Type: text/event-stream\n\nid: 43\nevent: message\ndata: {"from":"ravi","text":"I’ll book a table"}\n\n' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'SSE is one-way: the server talks and the client listens, like passengers hearing the stop announcements. When Priya sends a message, her browser uses a normal `POST`, the way a passenger walks up to the driver to ask something. That fits many products well: notifications, live scores and progress bars. It also fits streaming an AI model’s answer as it’s generated, a word or part of a word at a time (see [Serving Large Language Models](lesson:serving-llms)). Events are text (UTF-8), so binary data must be encoded first.\n\nOne limit to know: over HTTP/1.1, browsers allow only about six connections per domain. Each open stream uses one, which causes trouble when a user opens many tabs. Over HTTP/2, many streams share one connection, so this is much less of a problem.\n\n**SSE is the speaker on the bus: the server announces, the client listens.**',
    },
    { kind: 'heading', text: 'WebSockets: a two-way connection' },
    {
      kind: 'text',
      text: 'Chat goes both ways, though. Priya doesn’t just read Ravi’s message; she types back within seconds. A **WebSocket** gives both sides one open line, like Kabir sitting right behind the driver.\n\nIt starts as an HTTP request asking to switch protocols. If the server agrees, the same TCP connection stops carrying HTTP. It starts carrying WebSocket **frames**: small messages that either side can send at any moment.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Opening and using a WebSocket',
        width: 800,
        height: 300,
        nodes: [priya, server],
        edges: [{ id: 'p-s', from: 'priya', to: 'server' }],
        steps: [
          {
            title: 'The browser asks to upgrade',
            caption: 'The page runs `new WebSocket("wss://chat.example.com/ws")`. The `wss://` means this goes over TLS. The request is a GET, with headers asking to switch to the WebSocket protocol.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            packets: [{ path: ['priya', 'server'], label: 'GET (Upgrade)' }],
            inspect: [
              {
                label: 'HTTP request',
                content: 'GET /ws HTTP/1.1\nHost: chat.example.com\nUpgrade: websocket\nConnection: Upgrade\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\nSec-WebSocket-Version: 13\nOrigin: https://chat.example.com',
              },
            ],
          },
          {
            title: 'The server agrees: 101 Switching Protocols',
            caption: 'The server replies `101 Switching Protocols`. It computes `Sec-WebSocket-Accept` from the client’s key, which proves it really understood the WebSocket handshake. From here on, this connection carries no more HTTP.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            nodeState: { priya: { tone: 'ok', badge: 'open' }, server: { tone: 'ok', badge: 'open' } },
            packets: [{ path: ['server', 'priya'], label: '101 Switching', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 101 Switching Protocols\nUpgrade: websocket\nConnection: Upgrade\nSec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=' }],
          },
          {
            title: 'Priya sends a message frame',
            caption: 'Priya replies with a text frame. No request line, no headers: just a few bytes of frame header and the payload. Frames from the browser are always **masked**, scrambled with a random 4-byte key carried in the frame. It isn’t encryption. It stops older proxies from mistaking the bytes for HTTP.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            nodeState: { priya: { badge: 'open' }, server: { badge: 'open' } },
            packets: [{ path: ['priya', 'server'], label: 'text frame' }],
            inspect: [{ label: 'Frame: browser → server', content: 'opcode:  0x1 (text)       <- kind of frame\nmasked:  yes (4-byte random key)\npayload: {"type":"send","to":"ravi",\n          "text":"Sure, see you there"}' }],
          },
          {
            title: 'The server pushes a frame, unprompted',
            caption: 'When Ravi’s next message arrives, the server sends Priya a frame straight away. Nobody asked. The server can speak whenever it likes, and that’s the big difference from HTTP.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            nodeState: { priya: { tone: 'ok', badge: 'msg 43' }, server: { badge: 'open' } },
            packets: [{ path: ['server', 'priya'], label: 'text frame', tone: 'event' }],
            inspect: [{ label: 'Frame: server → browser', content: 'opcode:  0x1 (text)\nmasked:  no\npayload: {"type":"message","id":43,\n          "from":"ravi","text":"Great"}' }],
          },
          {
            title: 'Heartbeat: ping and pong',
            caption: 'Every 30 seconds or so, the server sends a **ping** control frame, and the browser answers with a **pong** by itself. This keeps proxies from closing a quiet connection, and tells the server Priya is still there.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            nodeState: { priya: { badge: 'open' }, server: { badge: 'open' } },
            packets: [
              { path: ['server', 'priya'], label: 'ping', tone: 'data' },
              { path: ['priya', 'server'], label: 'pong', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Control frames', content: 'server → client   opcode 0x9 (ping)\nclient → server   opcode 0xA (pong)' }],
          },
          {
            title: 'Closing the connection',
            caption: 'When Priya closes the tab, the browser sends a **close** frame with a status code. The server replies with its own close frame, and the TCP connection shuts down. One handshake opened it, and every message after that cost only a few bytes of framing.',
            focus: ['priya', 'server'],
            activeEdges: ['p-s'],
            nodeState: { priya: { badge: 'closed' }, server: { badge: 'closed' } },
            packets: [
              { path: ['priya', 'server'], label: 'close 1001' },
              { path: ['server', 'priya'], label: 'close 1001', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Close frame', content: 'opcode:      0x8 (close)\nstatus code: 1001 (going away)' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Browsers don’t reconnect WebSockets for you',
      text: 'Unlike `EventSource`, the browser’s `WebSocket` API doesn’t reconnect when a connection drops. It only fires a `close` event. Your code must notice, reconnect, and fetch whatever it missed.',
    },
    { kind: 'heading', text: 'Comparing the four' },
    {
      kind: 'table',
      columns: ['Technique', 'Direction', 'Delay', 'Overhead', 'Proxies and load balancers'],
      rows: [
        ['Short polling', 'Client asks, server answers', 'Up to one polling interval', 'High: frequent full requests, mostly empty', 'Works everywhere: ordinary requests'],
        ['Long polling', 'Client asks, server answers when ready', 'About one network trip', 'Medium: a new request after every delivery', 'Works with normal HTTP; hold time must be under idle timeouts'],
        ['Server-Sent Events', 'Server → client only', 'About one network trip', 'Low: one open response, a few bytes per event', 'Plain HTTP, but proxies must pass each event on at once, not hold the response until it’s complete'],
        ['WebSockets', 'Both ways, any time', 'About one network trip', 'Lowest: frame headers of 2–14 bytes', 'Every hop must support the upgrade and allow long idle connections'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**A few seconds of delay is fine?** Short polling. Least code, least to go wrong.',
        '**The server pushes, and the client rarely talks back?** SSE. Notifications, feeds, progress bars, streamed AI answers.',
        '**Both sides send often, with low delay?** WebSockets. Chat, multiplayer games, shared editing.',
        '**Long polling** is mostly a fallback for networks where SSE or WebSockets are blocked.',
      ],
    },
    {
      kind: 'text',
      text: '**Ask two questions: who needs to talk, and how fast? The answers pick the technique.**',
    },
    { kind: 'heading', text: 'Scaling WebSocket servers' },
    {
      kind: 'text',
      text: 'Your chat app takes off. Even a big server holds only so many connections, and you need more than one anyway in case a server dies. In [Stateless Services and Sessions](lesson:stateless-services-and-sessions) you made servers interchangeable, so any server could handle any request. Long-lived connections break that. A WebSocket is open to one particular server, and only that server can push data down it.\n\nSo picture several chat servers behind a load balancer. Priya’s connection is on server A, and Ravi’s is on server B. Priya sends Ravi "Running late". Server A has the message, but it can’t write into a connection it doesn’t hold.\n\nA common fix is a **pub/sub backplane**. Every server subscribes to channels for the users or chat rooms it holds. To send a message, a server publishes it to the right channel. Redis Pub/Sub is a popular choice because it’s fast and simple. It’s the fire-and-forget feature from [Pub/Sub and Event Streaming](lesson:pub-sub-and-event-streaming): it delivers only to servers listening at that moment, and stores nothing.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'One server can hold a very large number of open connections. In a January 2012 post, [1 million is so 2011](https://blog.whatsapp.com/1-million-is-so-2011), WhatsApp reported one server holding over 2 million TCP connections at once. The lesson carries over to WebSocket servers: for real-time systems, plan capacity in open connections per server, not only requests per second.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Routing a message to the server that holds the connection',
        width: 800,
        height: 330,
        nodes: [priyaS, raviS, lb, wsA, wsB, redis, messagesDb],
        edges: scaleEdges,
        steps: [
          {
            title: 'Priya’s connection lives on server A',
            caption: 'When Priya connected, the load balancer chose server A. Her WebSocket stays open to A, through the load balancer, until it closes.',
            focus: ['priya', 'lb', 'ws-a'],
            activeEdges: ['pr-lb', 'lb-a'],
            nodeState: { priya: { badge: 'on A' }, 'ws-a': { badge: '1 connection' } },
          },
          {
            title: 'Ravi connects to server B, which subscribes for him',
            caption: 'Ravi’s connection landed on server B. As soon as he connects, B subscribes to the Redis channel `user:ravi`. That means "send me anything for Ravi".',
            focus: ['ravi', 'lb', 'ws-b', 'redis'],
            activeEdges: ['ra-lb', 'lb-b', 'b-r'],
            nodeState: { ravi: { badge: 'on B' }, priya: { badge: 'on A' } },
            packets: [{ path: ['ws-b', 'redis'], label: 'SUBSCRIBE', tone: 'data' }],
            inspect: [{ label: 'Redis command from server B', content: 'SUBSCRIBE user:ravi' }],
          },
          {
            title: 'Priya sends Ravi a message',
            caption: 'Priya types "Running late". The frame travels over her connection, through the load balancer, to server A.',
            focus: ['priya', 'lb', 'ws-a'],
            activeEdges: ['pr-lb', 'lb-a'],
            packets: [{ path: ['priya', 'lb', 'ws-a'], label: 'text frame' }],
            inspect: [{ label: 'WebSocket frame', content: '{"type":"send","to":"ravi","text":"Running late"}' }],
          },
          {
            title: 'Server A saves it first',
            caption: 'Before anything else, server A stores the message. The database gives it id 44. From now on it can’t be lost, whatever happens next.',
            focus: ['ws-a', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'ok', badge: 'msg 44 saved' } },
            packets: [
              { path: ['ws-a', 'db'], label: 'INSERT', tone: 'data' },
              { path: ['db', 'ws-a'], label: 'id 44', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: "INSERT INTO messages (sender, recipient, text)\nVALUES ('priya', 'ravi', 'Running late')\nRETURNING id;   -- 44" }],
          },
          {
            title: 'Server A publishes to Ravi’s channel',
            caption: 'Server A doesn’t hold Ravi’s connection, and it doesn’t need to know which server does. It just publishes the message to `user:ravi`.',
            focus: ['ws-a', 'redis'],
            activeEdges: ['a-r'],
            packets: [{ path: ['ws-a', 'redis'], label: 'PUBLISH', tone: 'event' }],
            inspect: [{ label: 'Redis command from server A', content: 'PUBLISH user:ravi\n  \'{"id":44,"from":"priya","text":"Running late"}\'' }],
          },
          {
            title: 'Redis forwards it to the subscriber',
            caption: 'Redis delivers the message to every connection subscribed to `user:ravi`. That’s server B.',
            focus: ['redis', 'ws-b'],
            activeEdges: ['b-r'],
            packets: [{ path: ['redis', 'ws-b'], label: 'user:ravi', tone: 'event' }],
          },
          {
            title: 'Server B pushes it to Ravi',
            caption: 'Server B finds Ravi’s open connection and sends him a frame. Ravi sees the message a few milliseconds after Priya sent it, and server A never had to know where he was connected.',
            focus: ['ws-b', 'lb', 'ravi'],
            activeEdges: ['lb-b', 'ra-lb'],
            nodeState: { ravi: { tone: 'ok', badge: 'msg 44' } },
            packets: [{ path: ['ws-b', 'lb', 'ravi'], label: 'text frame', tone: 'event' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'That early save matters most when Ravi isn’t connected at all, because Redis Pub/Sub stores nothing. Here’s that case.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Ravi is offline, then catches up',
        width: 800,
        height: 330,
        nodes: [priyaS, raviS, lb, wsA, wsB, redis, messagesDb],
        edges: [...scaleEdges, { id: 'b-d', from: 'ws-b', to: 'db' }],
        steps: [
          {
            title: 'Ravi drops offline',
            caption: 'Ravi’s laptop falls off the Wi-Fi. Server B notices that his heartbeats have stopped, closes his connection and unsubscribes from `user:ravi`.',
            focus: ['ravi', 'ws-b', 'redis'],
            activeEdges: ['b-r'],
            nodeState: { ravi: { tone: 'error', badge: 'offline' }, redis: { badge: '0 subscribers' } },
            packets: [{ path: ['ws-b', 'redis'], label: 'UNSUBSCRIBE', tone: 'data' }],
            inspect: [{ label: 'Redis command from server B', content: 'UNSUBSCRIBE user:ravi' }],
          },
          {
            title: 'Priya sends another message',
            caption: 'Priya, still connected to server A, sends Ravi "Where are you?".',
            focus: ['priya', 'lb', 'ws-a'],
            activeEdges: ['pr-lb', 'lb-a'],
            nodeState: { ravi: { tone: 'error', badge: 'offline' } },
            packets: [{ path: ['priya', 'lb', 'ws-a'], label: 'text frame' }],
            inspect: [{ label: 'WebSocket frame', content: '{"type":"send","to":"ravi","text":"Where are you?"}' }],
          },
          {
            title: 'Server A saves it',
            caption: 'Exactly as before, server A stores the message first. It becomes message 45.',
            focus: ['ws-a', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'ok', badge: 'msg 45 saved' }, ravi: { tone: 'error', badge: 'offline' } },
            packets: [
              { path: ['ws-a', 'db'], label: 'INSERT', tone: 'data' },
              { path: ['db', 'ws-a'], label: 'id 45', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The publish reaches no one',
            caption: 'Server A publishes to `user:ravi` as usual. No server is subscribed, so Redis delivers it to nobody and keeps nothing. Its reply, 0, is the number of subscribers that got it.',
            focus: ['ws-a', 'redis'],
            activeEdges: ['a-r'],
            nodeState: { redis: { tone: 'warn', badge: '0 subscribers' }, ravi: { tone: 'error', badge: 'offline' } },
            packets: [{ path: ['ws-a', 'redis'], label: 'PUBLISH', tone: 'event' }],
            inspect: [{ label: 'Redis command from server A', content: 'PUBLISH user:ravi\n  \'{"id":45,"from":"priya","text":"Where are you?"}\'\n(integer) 0      <- subscribers that received it' }],
          },
          {
            title: 'Ravi reconnects',
            caption: 'Ravi is back online. His app opens a new WebSocket, and the load balancer sends it to server B. As soon as he connects, B subscribes to `user:ravi` again.',
            focus: ['ravi', 'lb', 'ws-b'],
            activeEdges: ['ra-lb', 'lb-b'],
            nodeState: { ravi: { tone: 'ok', badge: 'on B' }, redis: { badge: '1 subscriber' } },
            packets: [
              { path: ['ravi', 'lb', 'ws-b'], label: 'GET (Upgrade)' },
              { path: ['ws-b', 'lb', 'ravi'], label: '101 Switching', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'His app asks what it missed',
            caption: 'The app’s first frame names the last message id it saw, 44, and asks for anything newer. It’s the same idea as `Last-Event-ID` in SSE.',
            focus: ['ravi', 'lb', 'ws-b'],
            activeEdges: ['ra-lb', 'lb-b'],
            nodeState: { ravi: { badge: 'last seen: 44' } },
            packets: [{ path: ['ravi', 'lb', 'ws-b'], label: 'sync after 44' }],
            inspect: [{ label: 'WebSocket frame', content: '{"type":"sync","after":44}' }],
          },
          {
            title: 'Server B reads the database',
            caption: 'Server B looks up Ravi’s messages with an id above 44 and finds message 45, saved while he was away.',
            focus: ['ws-b', 'db'],
            activeEdges: ['b-d'],
            nodeState: { db: { badge: '1 newer message' } },
            packets: [
              { path: ['ws-b', 'db'], label: 'SELECT', tone: 'data' },
              { path: ['db', 'ws-b'], label: 'msg 45', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: "SELECT id, sender, text\nFROM messages\nWHERE recipient = 'ravi' AND id > 44\nORDER BY id;\n-- 45 | priya | Where are you?" }],
          },
          {
            title: 'Ravi catches up',
            caption: 'Server B sends message 45, and Ravi sees "Where are you?". Redis carries messages to whoever is online right now. The database remembers them for whoever isn’t.',
            focus: ['ws-b', 'lb', 'ravi'],
            activeEdges: ['lb-b', 'ra-lb'],
            nodeState: { ravi: { tone: 'ok', badge: 'msg 45' } },
            packets: [
              { path: ['ws-b', 'lb', 'ravi'], label: 'text frame', tone: 'response' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'There are variations. You can use one channel per chat room instead of one per user. Or a registry can record which server holds each user, so messages go there directly. The idea stays the same: connections are state, so something must route each message to where that state lives.\n\nOne more detail: connections are long-lived and unevenly busy. So a least-connections algorithm usually balances them better than round robin (see [Load Balancing Algorithms](lesson:load-balancing-algorithms)).\n\n**A WebSocket ties each user to one server, so every message needs a way to reach that server.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'How Slack delivers messages',
      text: 'Slack described its version of this design in [Real-time Messaging](https://slack.engineering/real-time-messaging/) (April 2023). Every Slack client keeps a WebSocket open to the nearest edge region, a group of Slack servers close to the user. **Gateway servers** hold those connections and know which channels each user is subscribed to.\n\nA message for a channel goes to the **channel server** responsible for it, found with a [consistent hash ring](lesson:consistent-hashing). That server sends it to every gateway server subscribed to the channel. Each gateway server then pushes it to its connected clients in the channel. It’s the backplane idea above, built as Slack’s own service. The post describes it serving tens of millions of connected clients.',
    },
    { kind: 'heading', text: 'Heartbeats and reconnection' },
    {
      kind: 'list',
      items: [
        '**Heartbeats.** A connection can die silently. Say Ravi’s phone loses signal in a lift: no close frame is ever sent. Send ping/pong frames, or small heartbeat messages of your own, every 20–30 seconds. They let both sides detect a dead connection. They also stop proxies from cutting a quiet connection, which they often do after about 60 seconds.',
        '**Reconnect with growing, randomized delays.** If a server restarts, thousands of clients disconnect at the same instant. If they all reconnect immediately, they can overload the servers that are left. Wait a little longer after each failed attempt, and add randomness. See [Timeouts, Retries and Backoff](lesson:timeouts-retries-and-backoff).',
        '**Resume, don’t assume.** After reconnecting, the client tells the server the last message id it has, then fetches what it missed, exactly like `Last-Event-ID` in SSE.',
        '**Deploys close connections.** When you deploy new servers, the old connections close and clients reconnect to new ones. Make that routine, not a surprise. For example, stop sending new connections to a server before shutting it down. Then close its existing connections a few at a time, so clients come back in a steady trickle instead of all at once.',
      ],
    },
    {
      kind: 'text',
      text: '**Connections will drop. Plan for it, and make catching up a normal step.**',
    },
    {
      kind: 'think',
      question: 'You use long polling, and your load balancer uses round robin. Priya’s first poll goes to server 1 and her next poll goes to server 2. Is that a problem? Would it be with WebSockets?',
      answer:
        'With long polling it’s fine, as long as the servers are stateless. Each poll carries the cursor (`after=42`), and any server can look up newer messages in the shared database. What matters is that a message arriving between polls is stored, not just held in one server’s memory.\n\nWith WebSockets the question changes. There’s one long-lived connection pinned to one server. So the problem isn’t which server handles the next request. It’s how a message reaches the server holding the connection. That’s what the pub/sub backplane solves.',
    },
  ],
  takeaways: [
    'In HTTP the client always speaks first, so pushing news to a browser needs an extra technique: polling, long polling, SSE or WebSockets.',
    '**Short polling** keeps asking "anything new?" and wastes most requests. **Long polling** holds one request open until there’s news.',
    '**SSE** is one long HTTP response that the server writes events into. It’s one-way and text only. Browsers reconnect by themselves and send `Last-Event-ID`.',
    '**WebSockets** start with an HTTP `Upgrade: websocket` request and a `101 Switching Protocols` response, then carry frames both ways. You handle reconnection yourself.',
    'Long-lived connections make servers stateful. Route messages to the right server with a **pub/sub backplane** such as Redis, and store messages so offline users can catch up.',
  ],
  explainIt:
    'In HTTP the client always speaks first, so the server needs a technique to push updates. Short polling asks on a timer and wastes requests. Long polling holds each request open until there’s news. Server-Sent Events keep one HTTP response open and stream events from server to client, and the browser reconnects by itself. WebSockets turn an HTTP request into a two-way connection with a 101 Switching Protocols response. For a chat app I’d use WebSockets, with heartbeats and client-side reconnection that fetches missed messages. Each connection lives on one server, so I’d save each message to the database and publish it through a Redis pub/sub backplane. Then whichever server holds the recipient’s connection can push it to them.',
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
