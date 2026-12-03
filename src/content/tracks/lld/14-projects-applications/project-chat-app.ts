import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: conversations and messages ---------- */

const aUser: DiagramNode = {
  id: 'user',
  label: 'User',
  kind: 'class',
  stereotype: 'record',
  x: 150,
  y: 450,
  members: ['- id: String', '- name: String'],
  info: '**User**: someone with an account, such as Priya. Conversations refer to users by id.',
};

const aConversation: DiagramNode = {
  id: 'conversation',
  label: 'Conversation',
  kind: 'class',
  x: 150,
  y: 170,
  hidden: true,
  members: [
    '- id: String',
    '- type: ConversationType',
    '- members: Set<String>',
    '- messages: List<Message>',
    '- lastRead: Map<String, Long>',
    '- mutedUntil: Map<String, Instant>',
    '- nextSequence: long',
    '---',
    '~ append(...): Message',
    '~ markRead(user, upTo): List<Message>',
    '+ unreadCount(user): int',
    '+ isMuted(user, now): boolean',
  ],
  info: '**Conversation**: one chat, between two people or a group. It numbers its messages and remembers how far each member has read and who has muted it.',
};

const aType: DiagramNode = {
  id: 'type',
  label: 'ConversationType',
  kind: 'class',
  stereotype: 'enum',
  x: 380,
  y: 440,
  hidden: true,
  members: ['DIRECT', 'GROUP'],
  info: '**ConversationType**: a direct chat has exactly two members, forever. A group has a title and can have many.',
};

const aMessage: DiagramNode = {
  id: 'message',
  label: 'Message',
  kind: 'class',
  x: 590,
  y: 150,
  hidden: true,
  members: [
    '- sequence: long',
    '- senderId: String',
    '- clientMessageId: String',
    '- text: String',
    '- states: Map<String, DeliveryState>',
    '---',
    '~ advance(user, next): boolean',
    '+ stateFor(user): DeliveryState',
    '+ overallState(): DeliveryState',
  ],
  info: '**Message**: one message in one conversation, with its place in the order and a delivery state for each recipient.',
};

const aState: DiagramNode = {
  id: 'state',
  label: 'DeliveryState',
  kind: 'class',
  stereotype: 'enum',
  x: 630,
  y: 430,
  hidden: true,
  members: ['SENT', 'DELIVERED', 'READ'],
  info: '**DeliveryState**: one tick, two ticks, blue ticks. The order matters: a state only ever moves forward.',
};

/* ---------- Diagram 2: the service ---------- */

const bService: DiagramNode = {
  id: 'service',
  label: 'ChatService',
  kind: 'class',
  x: 420,
  y: 140,
  members: [
    '- conversations: Map<String, Conversation>',
    '- online: Map<String, ChatClient>',
    '- pending: Map<String, Deque<Message>>',
    '---',
    '+ startDirect(a, b): Conversation',
    '+ createGroup(title, creator, others): Conversation',
    '+ send(sender, conv, clientId, text): Message',
    '+ connect(user, client)',
    '+ disconnect(user)',
    '+ markRead(user, conv, upTo)',
    '+ mute(user, conv, duration)',
  ],
  info: '**ChatService**: the one entry point. It stores and numbers messages, delivers them to phones that are online, keeps them for phones that are not, and passes receipts back.',
};

const bClock: DiagramNode = {
  id: 'clock',
  label: 'Clock',
  kind: 'class',
  stereotype: 'interface',
  x: 95,
  y: 140,
  hidden: true,
  members: ['+ now(): Instant'],
  info: '**Clock**: the current time, for message times and for deciding whether a mute has run out.',
};

const bConversation: DiagramNode = {
  id: 'conversation',
  label: 'Conversation',
  kind: 'class',
  x: 140,
  y: 420,
  hidden: true,
  members: ['~ append(...): Message', '~ markRead(user, upTo): List<Message>'],
  info: '**Conversation**, from the first diagram. The service owns every conversation.',
};

const bClient: DiagramNode = {
  id: 'client',
  label: 'ChatClient',
  kind: 'class',
  stereotype: 'interface',
  x: 430,
  y: 420,
  hidden: true,
  members: ['+ onMessage(m: Message)', '+ onReceipt(m, ticks: DeliveryState)'],
  info: '**ChatClient**: a phone that is connected right now. The service calls it with new messages, and with new ticks for messages its owner sent.',
};

const bPush: DiagramNode = {
  id: 'push',
  label: 'PushNotifier',
  kind: 'class',
  stereotype: 'interface',
  x: 690,
  y: 420,
  hidden: true,
  members: ['+ push(userId, text)'],
  info: '**PushNotifier**: sends a notification to a phone that is not connected, through the platform’s push service (APNs on iPhones, FCM on Android).',
};

/* ---------- Diagram 3: one direct message ---------- */

const rPriya: DiagramNode = {
  id: 'priya',
  label: 'Your code',
  sublabel: 'Priya’s app',
  kind: 'generic',
  x: 85,
  y: 200,
  w: 130,
  info: 'The app on Priya’s phone. It sends her messages and shows the ticks the service reports back.',
};

const rService: DiagramNode = {
  id: 'service',
  label: 'chat: ChatService',
  kind: 'object',
  x: 330,
  y: 200,
  w: 190,
  info: 'The chat service. It runs one change at a time.',
};

const rConv: DiagramNode = {
  id: 'conv',
  label: 'c-1: Conversation',
  kind: 'object',
  x: 330,
  y: 60,
  w: 190,
  info: 'The direct chat between Priya and Ravi. It has no messages yet, so its next sequence number is 1.',
};

const rRavi: DiagramNode = {
  id: 'ravi',
  label: 'ravi: PhoneScreen',
  kind: 'object',
  x: 640,
  y: 200,
  w: 190,
  info: 'Ravi’s phone, connected right now. It shows new messages and tells the service when Ravi opens the chat.',
};

/* ---------- Diagram 4: a group message and an offline member ---------- */

const gRavi: DiagramNode = { ...rPriya, id: 'ravi', sublabel: 'Ravi’s app', x: 85, y: 210, info: 'The app on Ravi’s phone. Ravi is asking the group about Sunday’s match.' };
const gService: DiagramNode = { ...rService, x: 330, y: 210 };
const gConv: DiagramNode = { ...rConv, label: 'c-2: Conversation', x: 330, y: 60, info: 'The group "Sunday cricket": Ravi, Priya and Arjun. Arjun has muted it for 8 hours.' };
const gPriya: DiagramNode = { ...rRavi, id: 'priyaphone', label: 'priya: PhoneScreen', x: 640, y: 60, info: 'Priya’s phone, connected.' };
const gPending: DiagramNode = {
  id: 'pending',
  label: 'pending: Map',
  kind: 'object',
  x: 640,
  y: 210,
  w: 190,
  info: 'Messages waiting for users who are offline, one queue per user, in the order they arrived.',
};
const gPush: DiagramNode = {
  id: 'push',
  label: 'push: PushNotifier',
  kind: 'object',
  x: 330,
  y: 360,
  w: 190,
  info: 'Sends a notification to a phone that isn’t connected, unless its owner muted the conversation.',
};
const gArjun: DiagramNode = {
  id: 'arjun',
  label: 'arjun: PhoneScreen',
  kind: 'object',
  x: 640,
  y: 360,
  w: 190,
  hidden: true,
  info: 'Arjun’s phone. It was switched off and connects at 19:05.',
};

/* ---------- Diagram 5: two people type at once ---------- */

const oRavi: DiagramNode = { ...rPriya, id: 'ravi', sublabel: 'Ravi’s app', x: 90, y: 90, info: 'Ravi’s app, sending "Who brings the stumps?"' };
const oPriya: DiagramNode = { ...rPriya, x: 90, y: 330, info: 'Priya’s app, sending "Me" in the same instant.' };
const oService: DiagramNode = { ...rService, x: 360, y: 210 };
const oConv: DiagramNode = { ...rConv, label: 'c-2: Conversation', x: 690, y: 210, info: 'The "Sunday cricket" group. Messages #1 and #2 are already in it, so the next number is 3.' };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 6:55 pm and Priya is in an auto, stuck at a signal. She types "Running 5 minutes late" to Ravi. One tick. Two ticks. Blue ticks. Meanwhile her Sunday cricket group is planning the match, and Arjun’s phone is switched off at the bottom of his bag. When he turns it on, every message must be there, in the right order, and the group’s ticks must finally turn blue.\n\nIn the [System Design chat app](lesson:system-design/design-chat-app) we spread that across gateways, queues and databases. Here we zoom in on the classes inside: what a conversation, a message and a receipt look like as objects, and which object owns each rule.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The society notice board and the watchman',
      text: 'Picture an apartment society. Each building has a notice board, and every notice gets the next number: notice 41, notice 42. The watchman delivers a copy of each notice to every flat. If a family is away, he keeps their copies in a pigeonhole and hands them over, oldest first, when they’re back. Each family signs his register when they receive a notice, and again when they’ve read it. A family that asked not to be disturbed still gets the notices, but he doesn’t ring their bell.',
    },
    {
      kind: 'table',
      columns: ['In the society', 'In the design'],
      rows: [
        ['A notice board for one building', '`Conversation`'],
        ['The notice number', 'The message’s `sequence`'],
        ['The watchman', '`ChatService`'],
        ['The pigeonhole for a family that’s away', 'The `pending` queue for an offline user'],
        ['Signing for a notice, then for reading it', '`DELIVERED`, then `READ`'],
        ['"Don’t ring our bell"', 'A muted conversation: no push notification'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Conversation', meaning: 'One chat: a direct chat between two people, or a group.' },
        { term: 'Sequence number', meaning: 'A message’s position in its conversation: 1, 2, 3 and so on, given out by one counter.' },
        { term: 'Delivery state', meaning: 'Where a message is for one recipient: sent, delivered to their phone, or read.' },
        { term: 'Read receipt', meaning: 'The news, sent back to the sender, that a recipient has read a message.' },
        { term: 'Client message id', meaning: 'An id the sender’s app creates for each message, so a resend of the same message can be recognized.' },
        { term: 'Mute', meaning: 'A member’s choice to get no notifications from a conversation for a while. Messages still arrive.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'text',
      text: '"Design WhatsApp" is far too big for an hour. At the class level, ask what the objects must guarantee.',
    },
    {
      kind: 'table',
      columns: ['Question', 'Answer for this design'],
      rows: [
        ['What kinds of chat?', 'Direct chats between two users, and groups with a title and two or more members.'],
        ['What order do messages appear in?', 'The same order for every member, decided by the conversation, never by phone clocks.'],
        ['What ticks does the sender see?', 'Sent, delivered, read. In a group, the lowest state across all recipients.'],
        ['What if a recipient is offline?', 'The message waits and is delivered, in order, when they connect. A push notification goes out unless they muted the chat.'],
        ['What if the sender’s app resends?', 'The same client message id gives back the same message. Nothing is stored or delivered twice.'],
        ['What does mute do?', 'Stops notifications until a given time. Messages still arrive and still count as unread.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** users, direct and group conversations, messages, sequence numbers, per-recipient delivery states, read receipts, unread counts, muting, offline delivery, resends.',
        '**Out of scope:** networks, servers and storage (the System Design lesson), media, editing and deleting messages, typing indicators, encryption, and changing group members. The Extensions section shows where some fit.',
      ],
    },
    {
      kind: 'text',
      text: 'The answer that shapes everything: **a conversation hands out the numbers, and a message keeps a state for each person it was sent to.**',
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'table',
      columns: ['Entity', 'Responsibility'],
      rows: [
        ['`User` (record)', 'An id and a name.'],
        ['`Conversation`, `ConversationType`', 'Members, messages in order, the next sequence number, how far each member has read, and mutes.'],
        ['`Message`', 'Text, sender, sequence, client message id, and a `DeliveryState` per recipient.'],
        ['`DeliveryState`', '`SENT`, `DELIVERED`, `READ`, in that order.'],
        ['`ChatClient` (interface)', 'A connected phone that receives messages and receipts.'],
        ['`PushNotifier` (interface)', 'Notifies a phone that isn’t connected.'],
        ['`Clock` (interface)', 'The current time, so mutes can be tested.'],
        ['`ChatService`', 'The entry point: stores, numbers, delivers or queues, and passes receipts back.'],
      ],
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'text',
      text: 'First, conversations and messages. A filled diamond means the whole owns the part; a plain arrow means one class refers to another. `~` marks package-private methods, which only the service may call.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Conversations and messages',
        width: 800,
        height: 520,
        nodes: [aUser, aConversation, aType, aMessage, aState],
        edges: [
          { id: 'c-u', from: 'conversation', to: 'user', relation: 'association', toLabel: '2..*', hidden: true },
          { id: 'c-t', from: 'conversation', to: 'type', relation: 'association', hidden: true },
          { id: 'c-m', from: 'conversation', to: 'message', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'm-s', from: 'message', to: 'state', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'People',
            caption: 'A `User` is a small record: an id like `priya` and a name like Priya.',
            focus: ['user'],
          },
          {
            title: 'A conversation has members',
            caption: 'A `Conversation` refers to its members by user id. Every chat has at least two people: `2..*`. It also remembers, per member, the last message they’ve read and when their mute runs out.',
            show: ['conversation', 'c-u'],
            focus: ['conversation', 'user'],
            activeEdges: ['c-u'],
          },
          {
            title: 'Direct or group',
            caption: 'A `ConversationType` says which rules apply. A `DIRECT` chat has exactly two members and no title. A `GROUP` has a title, like "Sunday cricket".',
            show: ['type', 'c-t'],
            focus: ['conversation', 'type'],
            activeEdges: ['c-t'],
          },
          {
            title: 'The conversation owns its messages',
            caption: 'Messages live only inside their conversation, so it’s composition. A new chat has none: `0..*`.',
            show: ['message', 'c-m'],
            focus: ['conversation', 'message'],
            activeEdges: ['c-m'],
          },
          {
            title: 'One counter, one order',
            caption: '`append` gives each message the conversation’s next sequence number. Every member sorts by that number, so everyone sees the same order, whatever their phone’s clock says.',
            focus: ['conversation', 'message'],
            activeEdges: ['c-m'],
            inspect: [{ label: 'c-2 "Sunday cricket"', content: '#1  ravi   Match at 7 am?\n#2  priya  I\'m in\nnextSequence = 3', language: 'text' }],
          },
          {
            title: 'Ticks per person',
            caption: 'Each message keeps a `DeliveryState` for every recipient. The order of the values matters: `advance` moves a state forward and refuses to move it back.',
            show: ['state', 'm-s'],
            focus: ['message', 'state'],
            activeEdges: ['m-s'],
          },
          {
            title: 'What the sender sees',
            caption: '`overallState` is the lowest state across all recipients. In a group, Ravi sees blue ticks only when everyone has read his message.',
            focus: ['message', 'state'],
            activeEdges: ['m-s'],
            inspect: [{ label: 'c-2 #1 "Match at 7 am?"', content: 'priya  READ\narjun  SENT\noverallState() = SENT   (one tick)', language: 'text' }],
          },
          {
            title: 'Conversations and messages, whole',
            caption: 'A conversation owns the order; a message owns its ticks. Nothing about phones or networks appears here, so these classes can be tested on their own.',
            focus: ['user', 'conversation', 'type', 'message', 'state'],
            activeEdges: ['c-u', 'c-t', 'c-m', 'm-s'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the service that connects conversations to phones.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The chat service',
        width: 800,
        height: 520,
        nodes: [bService, bClock, bConversation, bClient, bPush],
        edges: [
          { id: 's-c', from: 'service', to: 'conversation', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 's-cl', from: 'service', to: 'client', relation: 'association', toLabel: '0..*', hidden: true },
          { id: 's-p', from: 'service', to: 'push', relation: 'association', hidden: true },
          { id: 's-k', from: 'service', to: 'clock', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'One entry point',
            caption: '`ChatService` is what the apps talk to. Starting chats, sending, connecting, reading and muting are all its methods.',
            focus: ['service'],
          },
          {
            title: 'It owns the conversations',
            caption: 'The service creates every conversation and keeps them by id. Only it calls `append` and `markRead`, so every message gets its number in one place.',
            show: ['conversation', 's-c'],
            focus: ['service', 'conversation'],
            activeEdges: ['s-c'],
          },
          {
            title: 'Phones that are online',
            caption: 'A connected phone is a `ChatClient`. The `online` map goes from user id to their client. The service calls `onMessage` with new messages and `onReceipt` with new ticks.',
            show: ['client', 's-cl'],
            focus: ['service', 'client'],
            activeEdges: ['s-cl'],
          },
          {
            title: 'Phones that are not',
            caption: 'For a user with no client, messages go into their queue in `pending`, in the order they arrived. `connect` hands the whole queue over, oldest first.',
            focus: ['service'],
            inspect: [{ label: 'pending', content: 'arjun -> [c-2 #1, c-2 #2, c-3 #1]', language: 'text' }],
          },
          {
            title: 'Ringing the bell',
            caption: 'When a message is queued, the service asks a `PushNotifier` to notify the phone, unless its owner muted that conversation.',
            show: ['push', 's-p'],
            focus: ['service', 'push'],
            activeEdges: ['s-p'],
          },
          {
            title: 'Time',
            caption: 'A mute lasts until a moment in time, and every message records when it was sent, so the service asks a `Clock`. The demo uses a clock moved by hand.',
            show: ['clock', 's-k'],
            focus: ['service', 'clock'],
            activeEdges: ['s-k'],
          },
          {
            title: 'The whole service',
            caption: 'Conversations decide order and ticks. The service decides where each message goes: straight to a phone, or into a queue with a notification.',
            focus: ['service', 'clock', 'conversation', 'client', 'push'],
            activeEdges: ['s-c', 's-cl', 's-p', 's-k'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'One line for both diagrams: **conversations own the order and the ticks; the service owns where each message goes.**',
    },
    { kind: 'heading', text: 'Key flows' },
    {
      kind: 'text',
      text: 'Priya and Ravi are both online. Follow her message through the objects, then watch what happens when her app sends it a second time because the first reply got lost on a weak signal.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Priya’s message to Ravi: sent, delivered, read, resent',
        width: 800,
        height: 300,
        nodes: [rPriya, rService, rConv, rRavi],
        edges: [
          { id: 'p-s', from: 'priya', to: 'service' },
          { id: 's-c', from: 'service', to: 'conv' },
          { id: 's-r', from: 'service', to: 'ravi' },
        ],
        steps: [
          {
            title: 'Priya taps send',
            caption: 'Her app shows the message with a clock icon and calls `send`. It made up the client message id `p-1` when she tapped, and keeps it for any resend.',
            focus: ['priya', 'service'],
            activeEdges: ['p-s'],
            packets: [{ path: ['priya', 'service'], label: 'send(c-1, p-1)' }],
            inspect: [{ label: 'request', content: 'sender          = priya\nconversation    = c-1\nclientMessageId = p-1\ntext            = Running 5 minutes late', language: 'text' }],
          },
          {
            title: 'Seen this one before?',
            caption: 'The service asks the conversation whether Priya already sent `p-1`. She hasn’t, so this is a new message.',
            focus: ['service', 'conv'],
            activeEdges: ['s-c'],
            packets: [
              { path: ['service', 'conv'], label: 'findSent(p-1)' },
              { path: ['conv', 'service'], label: 'none', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Number it',
            caption: 'The conversation appends the message with the next sequence number, 1. Its only recipient, Ravi, starts at `SENT`: one tick.',
            focus: ['service', 'conv'],
            activeEdges: ['s-c'],
            nodeState: { conv: { tone: 'ok', badge: '#1' } },
            packets: [
              { path: ['service', 'conv'], label: 'append(...)' },
              { path: ['conv', 'service'], label: '#1', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'c-1 #1', content: 'ravi  SENT\noverallState() = SENT', language: 'text' }],
          },
          {
            title: 'Ravi is online',
            caption: 'Ravi has a connected client, so the service hands the message straight to his phone.',
            focus: ['service', 'ravi'],
            activeEdges: ['s-r'],
            packets: [{ path: ['service', 'ravi'], label: 'onMessage(#1)', tone: 'event' }],
            inspect: [{ label: 'Console', content: '[ravi] c-1 #1 from priya: Running 5 minutes late', language: 'text' }],
          },
          {
            title: 'Two ticks',
            caption: 'The phone has it, so Ravi’s state moves to `DELIVERED`. The overall state changed, so the service tells Priya’s app.',
            focus: ['service', 'priya'],
            activeEdges: ['p-s'],
            nodeState: { priya: { tone: 'ok', badge: 'two ticks' } },
            packets: [{ path: ['service', 'priya'], label: 'onReceipt(#1)', tone: 'event' }],
            inspect: [{ label: 'Console', content: '[priya] ticks on c-1 #1: DELIVERED', language: 'text' }],
          },
          {
            title: '#1 goes back',
            caption: '`send` returns the stored message. That reply is how Priya’s app knows the service has it, so the clock icon can go.',
            focus: ['priya', 'service'],
            activeEdges: ['p-s'],
            packets: [{ path: ['service', 'priya'], label: '#1', tone: 'response' }],
          },
          {
            title: 'The same message again',
            caption: 'Suppose that reply never reached Priya’s phone. Her app sends the message again, with the same `p-1`.',
            focus: ['priya', 'service'],
            activeEdges: ['p-s'],
            packets: [{ path: ['priya', 'service'], label: 'send(c-1, p-1)' }],
          },
          {
            title: 'Already here',
            caption: 'This time the conversation finds `p-1` from Priya: message #1. Nothing is appended and nothing is delivered.',
            focus: ['service', 'conv'],
            activeEdges: ['s-c'],
            packets: [
              { path: ['service', 'conv'], label: 'findSent(p-1)' },
              { path: ['conv', 'service'], label: '#1', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Same answer',
            caption: 'The service returns #1 again. Ravi saw the message once, and the chat still has one message.',
            focus: ['priya', 'service'],
            activeEdges: ['p-s'],
            packets: [{ path: ['service', 'priya'], label: '#1', tone: 'response' }],
          },
          {
            title: 'Ravi opens the chat',
            caption: 'Opening the chat means "I’ve seen everything up to #1". Ravi’s phone calls `markRead` with that number.',
            focus: ['service', 'ravi'],
            activeEdges: ['s-r'],
            packets: [{ path: ['ravi', 'service'], label: 'markRead(c-1, 1)' }],
          },
          {
            title: 'Which messages?',
            caption: 'The conversation moves Ravi’s read mark to 1 and returns the messages from others he hadn’t read: just #1.',
            focus: ['service', 'conv'],
            activeEdges: ['s-c'],
            packets: [
              { path: ['service', 'conv'], label: 'markRead(ravi, 1)' },
              { path: ['conv', 'service'], label: '[#1]', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Blue ticks',
            caption: 'Ravi’s state on #1 moves to `READ`, and Priya’s app hears about it. One tick, two ticks, blue: three states, each told to the sender as it happened.',
            focus: ['service', 'priya', 'ravi'],
            activeEdges: ['p-s', 's-r'],
            nodeState: { priya: { tone: 'ok', badge: 'blue ticks' } },
            packets: [
              { path: ['service', 'priya'], label: 'onReceipt(#1)', tone: 'event' },
              { path: ['service', 'ravi'], label: 'markRead returns', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: '[priya] ticks on c-1 #1: READ', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Remember it as: **the app names each message once, and a resend with the same name is answered, not repeated.** This is the [idempotency key](lesson:system-design/delivery-guarantees-and-idempotency) idea again, chosen by the client.\n\nNow the harder case. Ravi asks the Sunday cricket group about the match, and Arjun’s phone is off. A few minutes ago Arjun muted the group for 8 hours, because it gets noisy.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A group message while Arjun is offline',
        width: 800,
        height: 420,
        nodes: [gRavi, gService, gConv, gPriya, gPending, gPush, gArjun],
        edges: [
          { id: 'r-s', from: 'ravi', to: 'service' },
          { id: 's-c', from: 'service', to: 'conv' },
          { id: 's-p', from: 'service', to: 'priyaphone' },
          { id: 's-q', from: 'service', to: 'pending' },
          { id: 's-n', from: 'service', to: 'push' },
          { id: 's-a', from: 'service', to: 'arjun', hidden: true },
        ],
        steps: [
          {
            title: 'Ravi asks the group',
            caption: 'Ravi sends "Match at 7 am?" to c-2, the Sunday cricket group of three.',
            focus: ['ravi', 'service'],
            activeEdges: ['r-s'],
            packets: [{ path: ['ravi', 'service'], label: 'send(c-2, r-1)' }],
          },
          {
            title: 'Numbered, two recipients',
            caption: 'The group appends it as #1. It has two recipients, Priya and Arjun, and each starts at `SENT`.',
            focus: ['service', 'conv'],
            activeEdges: ['s-c'],
            nodeState: { conv: { tone: 'ok', badge: '#1' } },
            packets: [
              { path: ['service', 'conv'], label: 'append(...)' },
              { path: ['conv', 'service'], label: '#1', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'c-2 #1', content: 'priya  SENT\narjun  SENT', language: 'text' }],
          },
          {
            title: 'Priya gets it',
            caption: 'Priya is online, so her phone gets the message and her state moves to `DELIVERED`. Ravi’s ticks don’t change: Arjun is still at `SENT`, and the lowest state wins.',
            focus: ['service', 'priyaphone'],
            activeEdges: ['s-p'],
            packets: [{ path: ['service', 'priyaphone'], label: 'onMessage(#1)', tone: 'event' }],
            inspect: [{ label: 'c-2 #1', content: 'priya  DELIVERED\narjun  SENT\noverallState() = SENT', language: 'text' }],
          },
          {
            title: 'Arjun’s pigeonhole',
            caption: 'Arjun has no connected client, so the message goes into his pending queue.',
            focus: ['service', 'pending'],
            activeEdges: ['s-q'],
            packets: [{ path: ['service', 'pending'], label: 'add(c-2 #1)', tone: 'data' }],
            inspect: [{ label: 'pending', content: 'arjun -> [c-2 #1]', language: 'text' }],
          },
          {
            title: 'Muted: no bell',
            caption: 'Arjun muted this group until 02:55 tonight, and it’s 18:58. So the service sends no push notification. The message is still waiting for him, and it will still count as unread.',
            focus: ['service', 'push'],
            nodeState: { push: { tone: 'neutral', badge: 'skipped' } },
            inspect: [{ label: 'mute check', content: 'arjun muted c-2 until 02:55\nnow 18:58  ->  muted, no push', language: 'text' }],
          },
          {
            title: 'One tick for Ravi',
            caption: '`send` returns #1. Ravi’s phone shows one tick, because not every member has the message yet.',
            focus: ['ravi', 'service'],
            activeEdges: ['r-s'],
            packets: [{ path: ['service', 'ravi'], label: '#1', tone: 'response' }],
          },
          {
            title: 'Priya replies',
            caption: 'Priya reads the question and replies "I’m in" as c-2 #2. Ravi’s phone gets it at once. For Arjun it joins the queue, and the mute still means no push.',
            focus: ['service', 'pending'],
            activeEdges: ['s-q'],
            nodeState: { push: { tone: 'neutral', badge: 'skipped' } },
            packets: [{ path: ['service', 'pending'], label: 'add(c-2 #2)', tone: 'data' }],
            inspect: [{ label: 'pending', content: 'arjun -> [c-2 #1, c-2 #2]', language: 'text' }],
          },
          {
            title: 'A direct message rings the bell',
            caption: 'Then Priya messages Arjun directly in c-3: "Bring the bat". It joins his queue too. That chat isn’t muted, so his phone gets a push.',
            focus: ['service', 'push', 'pending'],
            activeEdges: ['s-n', 's-q'],
            nodeState: { push: { tone: 'ok', badge: 'sent' } },
            packets: [{ path: ['service', 'push'], label: 'push(arjun, ...)', tone: 'event' }],
            inspect: [
              { label: 'pending', content: 'arjun -> [c-2 #1, c-2 #2, c-3 #1]', language: 'text' },
              { label: 'Console', content: '[push to arjun] Priya: Bring the bat', language: 'text' },
            ],
          },
          {
            title: 'Arjun comes online',
            caption: 'At 19:05 Arjun turns his phone on. It connects and registers itself as his client.',
            show: ['arjun', 's-a'],
            focus: ['service', 'arjun'],
            activeEdges: ['s-a'],
            packets: [{ path: ['arjun', 'service'], label: 'connect(arjun)' }],
          },
          {
            title: 'Oldest first',
            caption: 'The service takes Arjun’s whole queue and hands it to his phone in the order it arrived. Within each chat, that’s sequence order.',
            focus: ['service', 'arjun', 'pending'],
            activeEdges: ['s-a', 's-q'],
            nodeState: { pending: { badge: 'empty' } },
            packets: [{ path: ['service', 'arjun'], label: '3 queued messages', tone: 'event' }],
            inspect: [{ label: 'Console', content: '[arjun] c-2 #1 from ravi: Match at 7 am?\n[arjun] c-2 #2 from priya: I\'m in\n[arjun] c-3 #1 from priya: Bring the bat', language: 'text' }],
          },
          {
            title: 'Two ticks for Ravi',
            caption: 'Arjun’s state on c-2 #1 moves to `DELIVERED`. Now both recipients have it, so the lowest state is `DELIVERED`, and Ravi’s phone shows two ticks. Priya’s phone gets two ticks for her two messages the same way.',
            focus: ['service', 'ravi', 'arjun', 'priyaphone'],
            activeEdges: ['r-s', 's-a', 's-p'],
            nodeState: { ravi: { tone: 'ok', badge: 'two ticks' } },
            packets: [
              { path: ['service', 'ravi'], label: 'onReceipt(#1)', tone: 'event' },
              { path: ['service', 'priyaphone'], label: 'onReceipt x2', tone: 'event' },
              { path: ['service', 'arjun'], label: 'connect returns', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'c-2 #1', content: 'priya  READ        (before she replied)\narjun  DELIVERED\noverallState() = DELIVERED', language: 'text' }],
          },
          {
            title: 'Arjun reads the group',
            caption: 'Arjun opens the group, and his phone calls `markRead` up to #2. Both messages move to `READ` for him.',
            focus: ['service', 'arjun', 'conv'],
            activeEdges: ['s-a', 's-c'],
            packets: [{ path: ['arjun', 'service'], label: 'markRead(c-2, 2)' }],
          },
          {
            title: 'Blue ticks for Ravi',
            caption: 'Everyone has now read "Match at 7 am?", so Ravi sees blue ticks. Priya’s "I’m in" stays at two ticks until Ravi opens the group: the lowest state still wins.',
            focus: ['service', 'ravi', 'arjun'],
            activeEdges: ['r-s', 's-a'],
            nodeState: { ravi: { tone: 'ok', badge: 'blue ticks' } },
            packets: [
              { path: ['service', 'ravi'], label: 'onReceipt(#1)', tone: 'event' },
              { path: ['service', 'arjun'], label: 'markRead returns', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'c-2 after 19:05', content: '#1 ravi  -> READ       (priya READ, arjun READ)\n#2 priya -> DELIVERED  (ravi DELIVERED, arjun READ)', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Two rules came out of that. **Offline isn’t an error: the message waits, in order, and the receipt follows when it’s delivered.** And **muting silences the bell, not the message.**\n\nOne more case. At 19:10 Ravi asks "Who brings the stumps?" and Priya types "Me" in the same instant. Which comes first?',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two people type at once',
        width: 800,
        height: 420,
        nodes: [oRavi, oPriya, oService, oConv],
        edges: [
          { id: 'r-s', from: 'ravi', to: 'service' },
          { id: 'p-s', from: 'priya', to: 'service' },
          { id: 's-c', from: 'service', to: 'conv' },
        ],
        steps: [
          {
            title: 'Two sends at once',
            caption: 'Both calls reach the service together. The next number in c-2 is 3.',
            focus: ['ravi', 'priya', 'service'],
            activeEdges: ['r-s', 'p-s'],
            packets: [
              { path: ['ravi', 'service'], label: 'send(c-2, r-2)' },
              { path: ['priya', 'service'], label: 'send(c-2, p-4)' },
            ],
          },
          {
            title: 'One at a time',
            caption: 'The service runs one change at a time. Ravi’s call gets the lock first; Priya’s waits.',
            focus: ['ravi', 'service', 'priya'],
            nodeState: { service: { tone: 'busy', badge: 'ravi' }, priya: { tone: 'warn', badge: 'waiting' } },
          },
          {
            title: 'Ravi gets #3',
            caption: 'The conversation hands out 3 and moves its counter to 4. No other call can read the counter in between.',
            focus: ['service', 'conv'],
            activeEdges: ['s-c'],
            nodeState: { conv: { tone: 'ok', badge: 'next 4' }, priya: { tone: 'warn', badge: 'waiting' } },
            packets: [
              { path: ['service', 'conv'], label: 'append(...)' },
              { path: ['conv', 'service'], label: '#3', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Ravi’s call returns',
            caption: 'Ravi’s message goes to Priya’s and Arjun’s phones, both online now. Then `send` returns #3 and the lock is free.',
            focus: ['ravi', 'service'],
            activeEdges: ['r-s'],
            nodeState: { priya: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['service', 'ravi'], label: '#3', tone: 'response' }],
          },
          {
            title: 'Priya gets #4',
            caption: 'Priya’s call runs now. The counter says 4, so "Me" is #4.',
            focus: ['service', 'conv'],
            activeEdges: ['s-c'],
            nodeState: { conv: { tone: 'ok', badge: 'next 5' }, service: { tone: 'busy', badge: 'priya' } },
            packets: [
              { path: ['service', 'conv'], label: 'append(...)' },
              { path: ['conv', 'service'], label: '#4', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Priya’s call returns',
            caption: '`send` returns #4 to Priya’s app.',
            focus: ['priya', 'service'],
            activeEdges: ['p-s'],
            packets: [{ path: ['service', 'priya'], label: '#4', tone: 'response' }],
          },
          {
            title: 'Same order everywhere',
            caption: 'Every phone sorts c-2 by sequence number, so all three show the question before the answer. Phone clocks never decided anything.',
            focus: ['ravi', 'priya', 'service', 'conv'],
            inspect: [{ label: 'c-2 on every phone', content: '#1 ravi   Match at 7 am?\n#2 priya  I\'m in\n#3 ravi   Who brings the stumps?\n#4 priya  Me', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The rule: **one counter per conversation, used by one call at a time.** Two messages can never share a number, and nobody’s phone can disagree about the order.',
    },
    {
      kind: 'think',
      question: 'Why not sort messages by the time on the sender’s phone? Every message has one.',
      answer: 'Because phone clocks are often wrong, sometimes by minutes, and two people typing at once share no clock. If Priya’s clock runs a minute fast, her "Me" could appear above Ravi’s question for some members and below it for others, depending on when each phone sorted. A sequence number from the one conversation is the same for everyone. The phone’s time is still worth showing next to the message, just never used to decide the order ([Time, Clocks and Ordering](lesson:system-design/time-clocks-and-ordering)).',
    },
    { kind: 'heading', text: 'Code' },
    {
      kind: 'text',
      text: 'We build it one type at a time. Time is a Java `Instant`; the TypeScript tab uses `Date`. As in the [Inventory System](lesson:project-inventory-system), a one-method `Clock` interface of our own keeps both tabs alike, and a clock moved by hand makes the demo repeatable.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Clock.java',
      caption: 'Where the service gets the current time.',
      code: `import java.time.Instant;

public interface Clock {
    Instant now();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'clock.ts',
          code: `interface Clock {
  now(): Date;
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ManualClock.java',
      caption: 'A clock you move by hand, for tests and the demo.',
      code: `import java.time.Duration;

public class ManualClock implements Clock {
    private Instant now;

    public ManualClock(Instant start) {
        this.now = start;
    }

    @Override
    public Instant now() {
        return now;
    }

    public void advanceMinutes(long minutes) {
        if (minutes < 0) {
            throw new IllegalArgumentException("time cannot go backwards: " + minutes);
        }
        now = now.plus(Duration.ofMinutes(minutes));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'manualClock.ts',
          code: `class ManualClock implements Clock {
  private current: Date;

  constructor(start: Date) {
    this.current = start;
  }

  now(): Date {
    return this.current;
  }

  advanceMinutes(minutes: number): void {
    if (minutes < 0) {
      throw new RangeError(\`time cannot go backwards: \${minutes}\`);
    }
    this.current = new Date(this.current.getTime() + minutes * 60_000);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A `User` is a record: a class whose fields are set once, with accessors like `user.name()`. In TypeScript it’s a type with `readonly` fields.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'User.java',
      caption: 'Someone with an account.',
      code: `import java.util.Objects;

public record User(String id, String name) {
    public User {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(name, "name");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'user.ts',
          code: `type User = {
  readonly id: string;
  readonly name: string;
};`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ConversationType.java',
      caption: 'Two kinds of chat.',
      code: `public enum ConversationType {
    DIRECT, GROUP
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'conversationType.ts',
          code: `type ConversationType = 'DIRECT' | 'GROUP';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The order of the delivery states is the whole point, so it must be written down. A Java enum’s values compare in the order they’re declared. A TypeScript union has no order, so a small function gives each state its rank.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryState.java',
      caption: 'One tick, two ticks, blue ticks, in that order.',
      code: `public enum DeliveryState {
    SENT,      // stored by the service: one tick
    DELIVERED, // on the recipient's phone: two ticks
    READ       // seen by the recipient: blue ticks
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deliveryState.ts',
          code: `// SENT: one tick. DELIVERED: two ticks. READ: blue ticks.
type DeliveryState = 'SENT' | 'DELIVERED' | 'READ';

function deliveryRank(state: DeliveryState): number {
  return ['SENT', 'DELIVERED', 'READ'].indexOf(state);
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A `Message` never changes its text, sender or number. What changes is the state for each recipient, and only through `advance`, which moves a state forward and quietly ignores a move backward or sideways. Why ignore instead of throw? Because receipts can arrive late or twice: a phone may report "delivered" after it already reported "read", and that must change nothing.\n\n`overallState` is the lowest state across recipients, which is what the sender’s ticks show.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Message.java',
      caption: 'One message, with a delivery state per recipient.',
      code: `import java.util.Collection;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;

public class Message {
    private final String conversationId;
    private final long sequence;
    private final String senderId;
    private final String clientMessageId;
    private final String text;
    private final Instant sentAt;
    private final Map<String, DeliveryState> states = new LinkedHashMap<>();

    public Message(String conversationId, long sequence, String senderId, String clientMessageId,
                   String text, Instant sentAt, Collection<String> recipients) {
        if (recipients.isEmpty()) {
            throw new IllegalArgumentException("a message needs at least one recipient");
        }
        this.conversationId = Objects.requireNonNull(conversationId, "conversationId");
        this.sequence = sequence;
        this.senderId = Objects.requireNonNull(senderId, "senderId");
        this.clientMessageId = Objects.requireNonNull(clientMessageId, "clientMessageId");
        this.text = Objects.requireNonNull(text, "text");
        this.sentAt = Objects.requireNonNull(sentAt, "sentAt");
        for (String recipient : recipients) {
            states.put(recipient, DeliveryState.SENT);
        }
    }

    /** Moves one recipient's state forward. Returns false, changing nothing, if it is already there or further. */
    boolean advance(String recipientId, DeliveryState next) {
        if (next.compareTo(stateFor(recipientId)) <= 0) {
            return false;
        }
        states.put(recipientId, next);
        return true;
    }

    public DeliveryState stateFor(String recipientId) {
        DeliveryState state = states.get(recipientId);
        if (state == null) {
            throw new IllegalArgumentException(recipientId + " is not a recipient of " + this);
        }
        return state;
    }

    /** The sender's ticks: the lowest state across all recipients. */
    public DeliveryState overallState() {
        return Collections.min(states.values());
    }

    public Set<String> getRecipients() {
        return Collections.unmodifiableSet(states.keySet());
    }

    public String getConversationId() {
        return conversationId;
    }

    public long getSequence() {
        return sequence;
    }

    public String getSenderId() {
        return senderId;
    }

    public String getClientMessageId() {
        return clientMessageId;
    }

    public String getText() {
        return text;
    }

    public Instant getSentAt() {
        return sentAt;
    }

    @Override
    public String toString() {
        return conversationId + " #" + sequence;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'message.ts',
          code: `class Message {
  private readonly conversationId: string;
  private readonly sequence: number;
  private readonly senderId: string;
  private readonly clientMessageId: string;
  private readonly text: string;
  private readonly sentAt: Date;
  private readonly states = new Map<string, DeliveryState>();

  constructor(conversationId: string, sequence: number, senderId: string, clientMessageId: string,
              text: string, sentAt: Date, recipients: Iterable<string>) {
    this.conversationId = conversationId;
    this.sequence = sequence;
    this.senderId = senderId;
    this.clientMessageId = clientMessageId;
    this.text = text;
    this.sentAt = sentAt;
    for (const recipient of recipients) {
      this.states.set(recipient, 'SENT');
    }
    if (this.states.size === 0) {
      throw new RangeError('a message needs at least one recipient');
    }
  }

  /** Called only by ChatService. Moves one recipient's state forward; returns false if it is already there or further. */
  advance(recipientId: string, next: DeliveryState): boolean {
    if (deliveryRank(next) <= deliveryRank(this.stateFor(recipientId))) {
      return false;
    }
    this.states.set(recipientId, next);
    return true;
  }

  stateFor(recipientId: string): DeliveryState {
    const state = this.states.get(recipientId);
    if (state === undefined) {
      throw new RangeError(\`\${recipientId} is not a recipient of \${this}\`);
    }
    return state;
  }

  /** The sender's ticks: the lowest state across all recipients. */
  overallState(): DeliveryState {
    let lowest: DeliveryState = 'READ';
    for (const state of this.states.values()) {
      if (deliveryRank(state) < deliveryRank(lowest)) {
        lowest = state;
      }
    }
    return lowest;
  }

  getRecipients(): readonly string[] {
    return [...this.states.keys()];
  }

  getConversationId(): string {
    return this.conversationId;
  }

  getSequence(): number {
    return this.sequence;
  }

  getSenderId(): string {
    return this.senderId;
  }

  getClientMessageId(): string {
    return this.clientMessageId;
  }

  getText(): string {
    return this.text;
  }

  getSentAt(): Date {
    return this.sentAt;
  }

  toString(): string {
    return \`\${this.conversationId} #\${this.sequence}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A `Conversation` is built through two factory methods, `direct` and `group`, so a direct chat with three people can’t even be created. Then notice: `append` hands out `nextSequence` and adds one, so numbers never skip or repeat. `findSent` remembers each message by sender and client message id, which is how a resend is recognized. And a mute is just a moment in time, so it ends by itself.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Conversation.java',
      caption: 'One chat: members, messages in order, read marks and mutes.',
      code: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;

public class Conversation {
    private final String id;
    private final ConversationType type;
    private final String title;   // null for a direct chat
    private final Set<String> members;
    private final List<Message> messages = new ArrayList<>();
    private final Map<String, Message> bySenderAndClientId = new HashMap<>();
    private final Map<String, Long> lastRead = new HashMap<>();
    private final Map<String, Instant> mutedUntil = new HashMap<>();
    private long nextSequence = 1;

    private Conversation(String id, ConversationType type, String title, Collection<String> members) {
        this.id = Objects.requireNonNull(id, "id");
        this.type = type;
        this.title = title;
        this.members = Collections.unmodifiableSet(new LinkedHashSet<>(members));
        if (this.members.size() < 2) {
            throw new IllegalArgumentException("a conversation needs at least two different members");
        }
    }

    public static Conversation direct(String id, String userA, String userB) {
        return new Conversation(id, ConversationType.DIRECT, null, List.of(userA, userB));
    }

    public static Conversation group(String id, String title, Collection<String> members) {
        return new Conversation(id, ConversationType.GROUP, Objects.requireNonNull(title, "title"), members);
    }

    Optional<Message> findSent(String senderId, String clientMessageId) {
        return Optional.ofNullable(bySenderAndClientId.get(senderId + "/" + clientMessageId));
    }

    Message append(String senderId, String clientMessageId, String text, Instant at) {
        requireMember(senderId);
        String key = senderId + "/" + clientMessageId;
        if (bySenderAndClientId.containsKey(key)) {
            throw new IllegalStateException("already sent: " + key);
        }
        List<String> recipients = members.stream().filter(m -> !m.equals(senderId)).toList();
        Message message = new Message(id, nextSequence++, senderId, clientMessageId, text, at, recipients);
        messages.add(message);
        bySenderAndClientId.put(key, message);
        return message;
    }

    /** Moves the member's read mark up to upTo and returns the messages from others it newly covers. */
    List<Message> markRead(String userId, long upTo) {
        requireMember(userId);
        if (upTo < 1 || upTo > lastSequence()) {
            throw new IllegalArgumentException("no message #" + upTo + " in " + id);
        }
        long from = lastRead.getOrDefault(userId, 0L);
        List<Message> covered = new ArrayList<>();
        for (long sequence = from + 1; sequence <= upTo; sequence++) {
            Message message = messages.get((int) (sequence - 1));
            if (!message.getSenderId().equals(userId)) {
                covered.add(message);
            }
        }
        lastRead.put(userId, Math.max(from, upTo));
        return covered;
    }

    public int unreadCount(String userId) {
        requireMember(userId);
        int unread = 0;
        for (long sequence = lastRead.getOrDefault(userId, 0L) + 1; sequence <= lastSequence(); sequence++) {
            if (!messages.get((int) (sequence - 1)).getSenderId().equals(userId)) {
                unread++;
            }
        }
        return unread;
    }

    void mute(String userId, Instant until) {
        requireMember(userId);
        mutedUntil.put(userId, Objects.requireNonNull(until, "until"));
    }

    public boolean isMuted(String userId, Instant now) {
        Instant until = mutedUntil.get(userId);
        return until != null && now.isBefore(until);
    }

    public long lastSequence() {
        return nextSequence - 1;
    }

    public List<Message> getMessages() {
        return Collections.unmodifiableList(messages);
    }

    public String getId() {
        return id;
    }

    public ConversationType getType() {
        return type;
    }

    public Optional<String> getTitle() {
        return Optional.ofNullable(title);
    }

    public Set<String> getMembers() {
        return members;
    }

    private void requireMember(String userId) {
        if (!members.contains(userId)) {
            throw new IllegalArgumentException(userId + " is not a member of " + id);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'conversation.ts',
          code: `class Conversation {
  private readonly id: string;
  private readonly type: ConversationType;
  private readonly title: string | null;
  private readonly members: ReadonlySet<string>;
  private readonly messages: Message[] = [];
  private readonly bySenderAndClientId = new Map<string, Message>();
  private readonly lastRead = new Map<string, number>();
  private readonly mutedUntil = new Map<string, Date>();
  private nextSequence = 1;

  private constructor(id: string, type: ConversationType, title: string | null, members: Iterable<string>) {
    this.id = id;
    this.type = type;
    this.title = title;
    this.members = new Set(members);
    if (this.members.size < 2) {
      throw new RangeError('a conversation needs at least two different members');
    }
  }

  static direct(id: string, userA: string, userB: string): Conversation {
    return new Conversation(id, 'DIRECT', null, [userA, userB]);
  }

  static group(id: string, title: string, members: Iterable<string>): Conversation {
    return new Conversation(id, 'GROUP', title, members);
  }

  // findSent, append, markRead and mute are called only by ChatService.
  findSent(senderId: string, clientMessageId: string): Message | null {
    return this.bySenderAndClientId.get(\`\${senderId}/\${clientMessageId}\`) ?? null;
  }

  append(senderId: string, clientMessageId: string, text: string, at: Date): Message {
    this.requireMember(senderId);
    const key = \`\${senderId}/\${clientMessageId}\`;
    if (this.bySenderAndClientId.has(key)) {
      throw new Error(\`already sent: \${key}\`);
    }
    const recipients = [...this.members].filter((m) => m !== senderId);
    const message = new Message(this.id, this.nextSequence++, senderId, clientMessageId, text, at, recipients);
    this.messages.push(message);
    this.bySenderAndClientId.set(key, message);
    return message;
  }

  /** Moves the member's read mark up to upTo and returns the messages from others it newly covers. */
  markRead(userId: string, upTo: number): Message[] {
    this.requireMember(userId);
    if (!Number.isInteger(upTo) || upTo < 1 || upTo > this.lastSequence()) {
      throw new RangeError(\`no message #\${upTo} in \${this.id}\`);
    }
    const from = this.lastRead.get(userId) ?? 0;
    const covered = this.messages.slice(from, upTo).filter((m) => m.getSenderId() !== userId);
    this.lastRead.set(userId, Math.max(from, upTo));
    return covered;
  }

  unreadCount(userId: string): number {
    this.requireMember(userId);
    const from = this.lastRead.get(userId) ?? 0;
    return this.messages.slice(from).filter((m) => m.getSenderId() !== userId).length;
  }

  mute(userId: string, until: Date): void {
    this.requireMember(userId);
    this.mutedUntil.set(userId, until);
  }

  isMuted(userId: string, now: Date): boolean {
    const until = this.mutedUntil.get(userId);
    return until !== undefined && now.getTime() < until.getTime();
  }

  lastSequence(): number {
    return this.nextSequence - 1;
  }

  getMessages(): readonly Message[] {
    return this.messages;
  }

  getId(): string {
    return this.id;
  }

  getType(): ConversationType {
    return this.type;
  }

  getTitle(): string | null {
    return this.title;
  }

  getMembers(): ReadonlySet<string> {
    return this.members;
  }

  private requireMember(userId: string): void {
    if (!this.members.has(userId)) {
      throw new RangeError(\`\${userId} is not a member of \${this.id}\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Because numbers have no gaps, message #n sits at position n - 1 in the list, so `markRead` and `unreadCount` can walk the list by number. `markRead` returns only the messages from others that the new mark covers, and `Math.max` stops a read mark moving backward.\n\nThe service talks to phones through two small interfaces. A connected phone is a `ChatClient`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ChatClient.java',
      caption: 'A phone that is connected right now.',
      code: `public interface ChatClient {
    void onMessage(Message message);

    /** The ticks on a message this client's owner sent have changed. */
    void onReceipt(Message message, DeliveryState ticks);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'chatClient.ts',
          code: `interface ChatClient {
  onMessage(message: Message): void;

  /** The ticks on a message this client's owner sent have changed. */
  onReceipt(message: Message, ticks: DeliveryState): void;
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PushNotifier.java',
      caption: 'Wakes up a phone that isn’t connected.',
      code: `public interface PushNotifier {
    void push(String userId, String text);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'pushNotifier.ts',
          code: `interface PushNotifier {
  push(userId: string, text: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the `ChatService`. Read `send` in three parts. A resend returns the stored message and stops. A new message is appended, which numbers it. Then each recipient gets it at once if connected, or it joins their pending queue, with a push unless they muted the chat.\n\nOne private method, `advance`, handles every state change. It tells the sender only when their ticks actually change. Every public method is `synchronized`, so one call runs at a time and each conversation’s counter is never shared.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ChatService.java',
      caption: 'Stores, numbers, delivers or queues, and reports ticks.',
      code: `import java.util.ArrayDeque;
import java.util.Deque;

public class ChatService {
    private final Clock clock;
    private final PushNotifier push;
    private final Map<String, User> users = new HashMap<>();
    private final Map<String, Conversation> conversations = new HashMap<>();
    private final Map<String, String> directByPair = new HashMap<>();
    private final Map<String, ChatClient> online = new HashMap<>();
    private final Map<String, Deque<Message>> pending = new HashMap<>();
    private int nextConversation = 1;

    public ChatService(Clock clock, PushNotifier push) {
        this.clock = Objects.requireNonNull(clock, "clock");
        this.push = Objects.requireNonNull(push, "push");
    }

    public synchronized void register(User user) {
        if (users.putIfAbsent(user.id(), user) != null) {
            throw new IllegalArgumentException("user already exists: " + user.id());
        }
    }

    /** Returns the direct chat between the two users, starting it if needed. */
    public synchronized Conversation startDirect(String userA, String userB) {
        user(userA);
        user(userB);
        String pair = userA.compareTo(userB) < 0 ? userA + "|" + userB : userB + "|" + userA;
        String existing = directByPair.get(pair);
        if (existing != null) {
            return conversations.get(existing);
        }
        Conversation conversation = Conversation.direct("c-" + nextConversation++, userA, userB);
        conversations.put(conversation.getId(), conversation);
        directByPair.put(pair, conversation.getId());
        return conversation;
    }

    public synchronized Conversation createGroup(String title, String creatorId, List<String> otherIds) {
        List<String> members = new ArrayList<>();
        members.add(creatorId);
        members.addAll(otherIds);
        members.forEach(this::user);
        Conversation conversation = Conversation.group("c-" + nextConversation++, title, members);
        conversations.put(conversation.getId(), conversation);
        return conversation;
    }

    public synchronized Message send(String senderId, String conversationId, String clientMessageId, String text) {
        Conversation conversation = conversation(conversationId);
        Optional<Message> earlier = conversation.findSent(senderId, clientMessageId);
        if (earlier.isPresent()) {
            return earlier.get();   // a resend: answer it, don't repeat it
        }
        Message message = conversation.append(senderId, clientMessageId, text, clock.now());
        for (String recipientId : message.getRecipients()) {
            ChatClient client = online.get(recipientId);
            if (client != null) {
                client.onMessage(message);
                advance(message, recipientId, DeliveryState.DELIVERED);
            } else {
                pending.computeIfAbsent(recipientId, id -> new ArrayDeque<>()).add(message);
                if (!conversation.isMuted(recipientId, clock.now())) {
                    push.push(recipientId, user(senderId).name() + ": " + text);
                }
            }
        }
        return message;
    }

    /** The phone is online: hand over everything that waited, oldest first. */
    public synchronized void connect(String userId, ChatClient client) {
        user(userId);
        online.put(userId, Objects.requireNonNull(client, "client"));
        Deque<Message> waiting = pending.remove(userId);
        if (waiting != null) {
            for (Message message : waiting) {
                client.onMessage(message);
                advance(message, userId, DeliveryState.DELIVERED);
            }
        }
    }

    public synchronized void disconnect(String userId) {
        online.remove(userId);
    }

    /** The user has seen everything up to upToSequence in this conversation. */
    public synchronized void markRead(String userId, String conversationId, long upToSequence) {
        for (Message message : conversation(conversationId).markRead(userId, upToSequence)) {
            advance(message, userId, DeliveryState.READ);
        }
    }

    public synchronized void mute(String userId, String conversationId, Duration duration) {
        conversation(conversationId).mute(userId, clock.now().plus(duration));
    }

    public synchronized int unreadCount(String userId, String conversationId) {
        return conversation(conversationId).unreadCount(userId);
    }

    /** Moves one recipient forward, and tells the sender's phone if the ticks changed. */
    private void advance(Message message, String recipientId, DeliveryState next) {
        DeliveryState before = message.overallState();
        if (message.advance(recipientId, next) && message.overallState() != before) {
            ChatClient sender = online.get(message.getSenderId());
            if (sender != null) {
                sender.onReceipt(message, message.overallState());
            }
        }
    }

    private User user(String userId) {
        User user = users.get(userId);
        if (user == null) {
            throw new IllegalArgumentException("unknown user: " + userId);
        }
        return user;
    }

    private Conversation conversation(String conversationId) {
        Conversation conversation = conversations.get(conversationId);
        if (conversation == null) {
            throw new IllegalArgumentException("unknown conversation: " + conversationId);
        }
        return conversation;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'chatService.ts',
          code: `// One JavaScript thread runs this code, and no method awaits, so each call finishes before another starts.
class ChatService {
  private readonly clock: Clock;
  private readonly push: PushNotifier;
  private readonly users = new Map<string, User>();
  private readonly conversations = new Map<string, Conversation>();
  private readonly directByPair = new Map<string, string>();
  private readonly online = new Map<string, ChatClient>();
  private readonly pending = new Map<string, Message[]>();
  private nextConversation = 1;

  constructor(clock: Clock, push: PushNotifier) {
    this.clock = clock;
    this.push = push;
  }

  register(user: User): void {
    if (this.users.has(user.id)) {
      throw new RangeError(\`user already exists: \${user.id}\`);
    }
    this.users.set(user.id, user);
  }

  /** Returns the direct chat between the two users, starting it if needed. */
  startDirect(userA: string, userB: string): Conversation {
    this.user(userA);
    this.user(userB);
    const pair = userA < userB ? \`\${userA}|\${userB}\` : \`\${userB}|\${userA}\`;
    const existing = this.directByPair.get(pair);
    if (existing !== undefined) {
      return this.conversations.get(existing)!;
    }
    const conversation = Conversation.direct(\`c-\${this.nextConversation++}\`, userA, userB);
    this.conversations.set(conversation.getId(), conversation);
    this.directByPair.set(pair, conversation.getId());
    return conversation;
  }

  createGroup(title: string, creatorId: string, otherIds: readonly string[]): Conversation {
    const members = [creatorId, ...otherIds];
    members.forEach((id) => this.user(id));
    const conversation = Conversation.group(\`c-\${this.nextConversation++}\`, title, members);
    this.conversations.set(conversation.getId(), conversation);
    return conversation;
  }

  send(senderId: string, conversationId: string, clientMessageId: string, text: string): Message {
    const conversation = this.conversation(conversationId);
    const earlier = conversation.findSent(senderId, clientMessageId);
    if (earlier !== null) {
      return earlier; // a resend: answer it, don't repeat it
    }
    const message = conversation.append(senderId, clientMessageId, text, this.clock.now());
    for (const recipientId of message.getRecipients()) {
      const client = this.online.get(recipientId);
      if (client !== undefined) {
        client.onMessage(message);
        this.advance(message, recipientId, 'DELIVERED');
      } else {
        const queue = this.pending.get(recipientId) ?? [];
        queue.push(message);
        this.pending.set(recipientId, queue);
        if (!conversation.isMuted(recipientId, this.clock.now())) {
          this.push.push(recipientId, \`\${this.user(senderId).name}: \${text}\`);
        }
      }
    }
    return message;
  }

  /** The phone is online: hand over everything that waited, oldest first. */
  connect(userId: string, client: ChatClient): void {
    this.user(userId);
    this.online.set(userId, client);
    const waiting = this.pending.get(userId) ?? [];
    this.pending.delete(userId);
    for (const message of waiting) {
      client.onMessage(message);
      this.advance(message, userId, 'DELIVERED');
    }
  }

  disconnect(userId: string): void {
    this.online.delete(userId);
  }

  /** The user has seen everything up to upToSequence in this conversation. */
  markRead(userId: string, conversationId: string, upToSequence: number): void {
    for (const message of this.conversation(conversationId).markRead(userId, upToSequence)) {
      this.advance(message, userId, 'READ');
    }
  }

  mute(userId: string, conversationId: string, durationMinutes: number): void {
    const until = new Date(this.clock.now().getTime() + durationMinutes * 60_000);
    this.conversation(conversationId).mute(userId, until);
  }

  unreadCount(userId: string, conversationId: string): number {
    return this.conversation(conversationId).unreadCount(userId);
  }

  /** Moves one recipient forward, and tells the sender's phone if the ticks changed. */
  private advance(message: Message, recipientId: string, next: DeliveryState): void {
    const before = message.overallState();
    if (message.advance(recipientId, next) && message.overallState() !== before) {
      this.online.get(message.getSenderId())?.onReceipt(message, message.overallState());
    }
  }

  private user(userId: string): User {
    const user = this.users.get(userId);
    if (user === undefined) {
      throw new RangeError(\`unknown user: \${userId}\`);
    }
    return user;
  }

  private conversation(conversationId: string): Conversation {
    const conversation = this.conversations.get(conversationId);
    if (conversation === undefined) {
      throw new RangeError(\`unknown conversation: \${conversationId}\`);
    }
    return conversation;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look at what `send` does for an offline recipient: nothing fails. The message is stored, numbered and queued, and the sender’s ticks simply stay at one until `connect` runs. In TypeScript, `mute` takes minutes instead of a Java `Duration`, and there is no lock, because no method `await`s.\n\nFor the demo, a phone is a class that prints what it receives.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PhoneScreen.java',
      caption: 'A pretend phone that prints messages and ticks.',
      code: `public class PhoneScreen implements ChatClient {
    private final String owner;

    public PhoneScreen(String owner) {
        this.owner = Objects.requireNonNull(owner, "owner");
    }

    @Override
    public void onMessage(Message message) {
        System.out.println("  [" + owner + "] " + message + " from " + message.getSenderId() + ": " + message.getText());
    }

    @Override
    public void onReceipt(Message message, DeliveryState ticks) {
        System.out.println("  [" + owner + "] ticks on " + message + ": " + ticks);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'phoneScreen.ts',
          code: `class PhoneScreen implements ChatClient {
  private readonly owner: string;

  constructor(owner: string) {
    this.owner = owner;
  }

  onMessage(message: Message): void {
    console.log(\`  [\${this.owner}] \${message} from \${message.getSenderId()}: \${message.getText()}\`);
  }

  onReceipt(message: Message, ticks: DeliveryState): void {
    console.log(\`  [\${this.owner}] ticks on \${message}: \${ticks}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the evening from the opening, as a demo: Priya’s message and its resend, the group while Arjun is offline, and Arjun coming back.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Ticks, a resend, an offline member, a muted group and a push.',
      code: `public class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-11-08T18:55:00Z"));
        ChatService chat = new ChatService(clock, (userId, text) -> System.out.println("  [push to " + userId + "] " + text));
        chat.register(new User("priya", "Priya"));
        chat.register(new User("ravi", "Ravi"));
        chat.register(new User("arjun", "Arjun"));
        Conversation direct = chat.startDirect("priya", "ravi");                                       // c-1
        Conversation cricket = chat.createGroup("Sunday cricket", "ravi", List.of("priya", "arjun")); // c-2
        Conversation bat = chat.startDirect("arjun", "priya");                                         // c-3
        chat.mute("arjun", cricket.getId(), Duration.ofHours(8));
        chat.connect("priya", new PhoneScreen("priya"));
        chat.connect("ravi", new PhoneScreen("ravi"));

        System.out.println("Priya messages Ravi:");
        Message late = chat.send("priya", direct.getId(), "p-1", "Running 5 minutes late");
        Message resent = chat.send("priya", direct.getId(), "p-1", "Running 5 minutes late");
        System.out.println("Resend returned " + resent + ", same message: " + (resent == late)
                + ", messages in c-1: " + direct.lastSequence());
        chat.markRead("ravi", direct.getId(), 1);

        clock.advanceMinutes(3);                                                                      // 18:58
        System.out.println("The group, with Arjun offline:");
        chat.send("ravi", cricket.getId(), "r-1", "Match at 7 am?");
        chat.markRead("priya", cricket.getId(), 1);
        chat.send("priya", cricket.getId(), "p-2", "I'm in");
        chat.send("priya", bat.getId(), "p-3", "Bring the bat");

        clock.advanceMinutes(7);                                                                      // 19:05
        System.out.println("Arjun comes online:");
        chat.connect("arjun", new PhoneScreen("arjun"));
        System.out.println("Arjun's unread: Sunday cricket " + chat.unreadCount("arjun", cricket.getId())
                + ", chat with Priya " + chat.unreadCount("arjun", bat.getId()));
        chat.markRead("arjun", cricket.getId(), 2);

        System.out.println("Ticks in Sunday cricket:");
        for (Message m : cricket.getMessages()) {
            List<String> each = new ArrayList<>();
            for (String recipient : m.getRecipients()) {
                each.add(recipient + " " + m.stateFor(recipient));
            }
            System.out.println("  " + m + " " + m.getSenderId() + ": " + m.getText() + " -> " + m.overallState()
                    + " (" + String.join(", ", each) + ")");
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const clock = new ManualClock(new Date('2026-11-08T18:55:00Z'));
const chat = new ChatService(clock, { push: (userId, text) => console.log(\`  [push to \${userId}] \${text}\`) });
chat.register({ id: 'priya', name: 'Priya' });
chat.register({ id: 'ravi', name: 'Ravi' });
chat.register({ id: 'arjun', name: 'Arjun' });
const direct = chat.startDirect('priya', 'ravi'); // c-1
const cricket = chat.createGroup('Sunday cricket', 'ravi', ['priya', 'arjun']); // c-2
const bat = chat.startDirect('arjun', 'priya'); // c-3
chat.mute('arjun', cricket.getId(), 8 * 60);
chat.connect('priya', new PhoneScreen('priya'));
chat.connect('ravi', new PhoneScreen('ravi'));

console.log('Priya messages Ravi:');
const late = chat.send('priya', direct.getId(), 'p-1', 'Running 5 minutes late');
const resent = chat.send('priya', direct.getId(), 'p-1', 'Running 5 minutes late');
console.log(\`Resend returned \${resent}, same message: \${resent === late}, messages in c-1: \${direct.lastSequence()}\`);
chat.markRead('ravi', direct.getId(), 1);

clock.advanceMinutes(3); // 18:58
console.log('The group, with Arjun offline:');
chat.send('ravi', cricket.getId(), 'r-1', 'Match at 7 am?');
chat.markRead('priya', cricket.getId(), 1);
chat.send('priya', cricket.getId(), 'p-2', "I'm in");
chat.send('priya', bat.getId(), 'p-3', 'Bring the bat');

clock.advanceMinutes(7); // 19:05
console.log('Arjun comes online:');
chat.connect('arjun', new PhoneScreen('arjun'));
console.log(\`Arjun's unread: Sunday cricket \${chat.unreadCount('arjun', cricket.getId())}, chat with Priya \${chat.unreadCount('arjun', bat.getId())}\`);
chat.markRead('arjun', cricket.getId(), 2);

console.log('Ticks in Sunday cricket:');
for (const m of cricket.getMessages()) {
  const each = m.getRecipients().map((recipient) => \`\${recipient} \${m.stateFor(recipient)}\`);
  console.log(\`  \${m} \${m.getSenderId()}: \${m.getText()} -> \${m.overallState()} (\${each.join(', ')})\`);
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Output (the same from the Java and TypeScript versions).',
      code: `Priya messages Ravi:
  [ravi] c-1 #1 from priya: Running 5 minutes late
  [priya] ticks on c-1 #1: DELIVERED
Resend returned c-1 #1, same message: true, messages in c-1: 1
  [priya] ticks on c-1 #1: READ
The group, with Arjun offline:
  [priya] c-2 #1 from ravi: Match at 7 am?
  [ravi] c-2 #2 from priya: I'm in
  [push to arjun] Priya: Bring the bat
Arjun comes online:
  [arjun] c-2 #1 from ravi: Match at 7 am?
  [ravi] ticks on c-2 #1: DELIVERED
  [arjun] c-2 #2 from priya: I'm in
  [priya] ticks on c-2 #2: DELIVERED
  [arjun] c-3 #1 from priya: Bring the bat
  [priya] ticks on c-3 #1: DELIVERED
Arjun's unread: Sunday cricket 2, chat with Priya 1
  [ravi] ticks on c-2 #1: READ
Ticks in Sunday cricket:
  c-2 #1 ravi: Match at 7 am? -> READ (priya READ, arjun READ)
  c-2 #2 priya: I'm in -> DELIVERED (ravi DELIVERED, arjun READ)`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Priya’s message went from one tick to two to blue, each change reported once. The resend returned the same `c-1 #1`. In the group, Ravi’s ticks stayed at one while Arjun was away, and the muted group sent no push while the direct chat did.\n\nWhen Arjun connected, his three messages arrived oldest first, and each sender saw two ticks. He still had 2 unread in the muted group. Once he read it, Ravi’s question turned blue, while Priya’s answer waits for Ravi.',
    },
    {
      kind: 'text',
      text: 'The last demo uses real threads, so it’s Java only. Four members of a group each send 250 messages at once, while Arjun’s phone records the order in which it receives them.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ConcurrentDemo.java',
      caption: 'Java only: four people send 250 messages each, at the same time.',
      code: `import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class ConcurrentDemo {
    static class RecordingPhone implements ChatClient {
        private final List<Long> received = new ArrayList<>();

        @Override
        public void onMessage(Message message) {
            received.add(message.getSequence());
        }

        @Override
        public void onReceipt(Message message, DeliveryState ticks) {
        }
    }

    public static void main(String[] args) throws Exception {
        ChatService chat = new ChatService(new ManualClock(Instant.parse("2026-11-08T19:10:00Z")), (userId, text) -> { });
        List<String> senders = List.of("ravi", "priya", "kabir", "neha");
        for (String id : senders) {
            chat.register(new User(id, id));
        }
        chat.register(new User("arjun", "Arjun"));
        Conversation group = chat.createGroup("Sunday cricket", "arjun", senders);
        RecordingPhone arjunPhone = new RecordingPhone();
        chat.connect("arjun", arjunPhone);

        List<Future<?>> tasks = new ArrayList<>();
        try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
            for (String sender : senders) {
                tasks.add(pool.submit(() -> {
                    for (int i = 1; i <= 250; i++) {
                        chat.send(sender, group.getId(), sender + "-" + i, "message " + i);
                    }
                }));
            }
        } // close() waits for all four
        for (Future<?> task : tasks) {
            task.get(); // rethrows anything a task threw
        }

        boolean inOrder = true;
        for (int i = 0; i < arjunPhone.received.size(); i++) {
            inOrder &= arjunPhone.received.get(i) == i + 1;
        }
        System.out.println("messages: " + group.lastSequence() + ", Arjun's phone got " + arjunPhone.received.size()
                + ", numbered 1 to " + group.lastSequence() + " in order: " + inOrder);
    }
}
// messages: 1000, Arjun's phone got 1000, numbered 1 to 1000 in order: true`,
    },
    {
      kind: 'text',
      text: '**What just happened.** The four threads interleave differently from run to run, so who gets which numbers changes. But the result is always the same: 1,000 messages numbered 1 to 1,000, no gaps, no repeats, and Arjun’s phone received them in exactly that order. One counter, used by one call at a time, is the whole trick.',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      columns: ['Decision', 'Principle or pattern', 'Why'],
      rows: [
        ['Members never call each other; everything goes through `ChatService`', '[Mediator](lesson:mediator)', 'Adding a member, a queue or a push changes one class.'],
        ['The conversation numbers its messages', 'One owner per sequence', 'The same order for everyone, with no gaps or repeats.'],
        ['A state per recipient, plus `overallState`', 'Keep the detail, derive the summary', 'Group ticks and "info" screens both come from the same data.'],
        ['States and read marks only move forward', 'Monotonic state', 'Late or repeated receipts change nothing.'],
        ['Client message id on every send', 'Idempotent receiver', 'A resend is answered, never stored twice.'],
        ['Phones behind `ChatClient`, push behind `PushNotifier`', '[Dependency inversion](lesson:dependency-inversion)', 'The core can be tested with pretend phones, as the demo does.'],
        ['Mute as a time, checked with a `Clock`', '[Designing for testability](lesson:designing-for-testability)', 'A mute ends by itself, and tests can prove it.'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** Separate `DirectConversation` and `GroupConversation` subclasses would suit a design where groups grow many features, such as admins and invite links. Here the difference is one rule about member count, so a type field and two factory methods are enough. Storing receipts as one row per message per member, instead of a map inside each message, is what a database would do for big groups; the class shape stays the same.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'One lock for the whole service keeps every rule simple: numbering, queuing and receipts never interleave. But a slow phone callback would now hold up every chat. The next step is a lock per conversation for `send` and `markRead`, and a separate lock per user for their queue and connection, so `connect` can’t interleave with a message being queued for the same person.\n\nAcross many servers, a lock in one process can’t help. The [System Design chat app](lesson:system-design/design-chat-app) routes every message of a conversation to one owner, which hands out ids that only go up, and lets phones sort and remove duplicates by id. It’s the same rule as our counter, spread over machines.',
    },
    {
      kind: 'table',
      columns: ['Edge case', 'What the design does'],
      rows: [
        ['Two members send at the same instant', 'The lock lets one `append` run at a time, so they get consecutive numbers.'],
        ['The sender’s app resends after a lost reply', '`findSent` returns the first message; nothing is stored twice.'],
        ['A recipient is offline', 'The message waits in their queue until `connect`.'],
        ['The sender is offline when a receipt happens', 'No `onReceipt` call, but the state is kept on the message for when their app next loads the chat.'],
        ['A receipt arrives late or twice', '`advance` ignores any move that isn’t forward.'],
        ['A muted chat gets a message', 'No push, but the message is delivered and counts as unread.'],
        ['Someone outside the chat tries to send', '`append` refuses: not a member.'],
      ],
    },
    {
      kind: 'think',
      question: 'Why does `markRead` take "read up to #5" instead of a list of message ids?',
      answer: 'Because that’s how reading works. When Ravi opens a chat, he sees everything up to the newest message, so one number says it all. It’s also small and safe to repeat: if his phone sends "up to 5" twice, or an old "up to 3" arrives late, the read mark just stays at 5. A list of ids would grow with every message and could arrive with holes in it.',
    },
    {
      kind: 'think',
      question: 'In a group of 200, Ravi’s message shows two ticks for hours because one member’s phone is off. Is the "lowest state wins" rule wrong?',
      answer: 'It’s honest: two ticks means "not everyone has it yet". An app can add a message info screen listing each member’s state, which `stateFor` already supports, or stop showing read receipts in very large groups. Both are choices about what to show. The data, one state per recipient, stays the same.',
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**Adding and removing members.** A new member’s read mark starts at the last sequence, so nothing is unread, and older messages don’t list them as a recipient.',
        '**Several devices per user.** Make `online` map a user to a list of clients. The first device to get a message makes it `DELIVERED`; a read on any device moves the read mark.',
        '**Edits and deletes.** An edit is a new event that points at the original sequence number, so the order never changes.',
        '**Typing indicators.** Short-lived events for online members only, never queued or numbered: a stale "Priya is typing" is worse than none.',
        '**Read receipts off.** A per-user setting checked in `advance`: the state still moves to `READ`, but the sender isn’t told.',
      ],
    },
    {
      kind: 'text',
      text: '`Message`, `Conversation` and their two rules survive all five. **Number messages in one place, keep a state per recipient, and let everything only move forward.**',
    },
  ],
  takeaways: [
    'A conversation hands out sequence numbers one call at a time, so every member sees the same order; phone clocks never decide it.',
    'A message keeps a delivery state per recipient, and the sender’s ticks are the lowest of them.',
    'States and read marks only move forward, so late or repeated receipts are harmless.',
    'A client message id makes resends safe: the same id gets the same message back.',
    'An offline recipient isn’t an error: queue the message, deliver it oldest first on connect, and push unless the chat is muted.',
  ],
  explainIt:
    'A `Conversation` is either direct, with exactly two members, or a group. It owns its messages and numbers them with its own counter, so everyone sees the same order. Each `Message` keeps a `DeliveryState` per recipient that only moves forward, and the sender’s ticks are the lowest state across recipients. A `ChatService` is the single entry point: it ignores a resend with the same client message id, appends new ones, delivers them to connected `ChatClient`s, and queues them for offline users, with a push unless the chat is muted. Read receipts are "read up to sequence N", which moves a read mark and the affected states. Everything runs under one lock; at scale I’d lock per conversation, and across servers route each conversation to one owner that assigns increasing ids.',
  references: [
    {
      title: 'Mediator',
      url: 'https://refactoring.guru/design-patterns/mediator',
      source: 'Refactoring.Guru',
      note: 'The pattern behind `ChatService`: members talk through one object instead of to each other.',
    },
    {
      title: 'Observer',
      url: 'https://refactoring.guru/design-patterns/observer',
      source: 'Refactoring.Guru',
      note: 'The subscription idea behind `ChatClient` callbacks for messages and receipts.',
    },
    {
      title: 'Idempotent requests',
      url: 'https://docs.stripe.com/api/idempotent_requests',
      source: 'Stripe API Reference',
      note: 'How a production API uses client-generated keys so retries never repeat an operation: the same idea as the client message id.',
    },
  ],
});
