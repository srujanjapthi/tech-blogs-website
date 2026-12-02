import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: from an event to the service ---------- */

const aBus: DiagramNode = {
  id: 'bus',
  label: 'EventBus',
  kind: 'class',
  x: 135,
  y: 70,
  members: ['- subscribers: List<EventSubscriber>', '---', '+ subscribe(s: EventSubscriber)', '+ publish(e: AppEvent)'],
  info: '**EventBus**: the place where the shop announces things that happened, such as "order shipped". It doesn’t know who is listening.',
};

const aEvent: DiagramNode = {
  id: 'event',
  label: 'AppEvent',
  kind: 'class',
  stereotype: 'record',
  x: 130,
  y: 260,
  hidden: true,
  members: ['- id: String', '- type: String', '- category: Category', '- userId: String', '- data: Map<String, String>'],
  info: '**AppEvent**: one thing that happened, with a unique id, a type such as `ORDER_SHIPPED`, the user it’s about, and the details a message needs.',
};

const aSubscriber: DiagramNode = {
  id: 'subscriber',
  label: 'EventSubscriber',
  kind: 'class',
  stereotype: 'interface',
  x: 450,
  y: 70,
  hidden: true,
  members: ['+ onEvent(e: AppEvent): void'],
  info: '**EventSubscriber**: anything that wants to hear about events. The bus only knows this one method.',
};

const aService: DiagramNode = {
  id: 'service',
  label: 'NotificationService',
  kind: 'class',
  x: 480,
  y: 230,
  hidden: true,
  members: [
    '- seenEventIds: Set<String>',
    '- recipients: Map<String, Recipient>',
    '- templates: TemplateStore',
    '---',
    '+ onEvent(e: AppEvent): void',
    '+ processDueRetries(): void',
  ],
  info: '**NotificationService**: turns one event into messages on the right channels, and retries the ones that fail.',
};

const aRecipient: DiagramNode = {
  id: 'recipient',
  label: 'Recipient',
  kind: 'class',
  x: 157,
  y: 430,
  hidden: true,
  members: [
    '- name: String',
    '- phone: String',
    '- email: String',
    '- channels: Map<Category, List<Channel>>',
    '---',
    '+ setChannels(c, chosen): void',
    '+ getChannels(c: Category): List<Channel>',
    '+ addressFor(c: Channel): String',
  ],
  info: '**Recipient**: a person who can receive messages, with their phone, email and the channels they chose for each kind of message.',
};

const aTemplates: DiagramNode = {
  id: 'templates',
  label: 'TemplateStore',
  kind: 'class',
  x: 650,
  y: 440,
  hidden: true,
  members: ['- templates: Map<String, String>', '---', '+ add(type, channel, text): void', '+ has(type, channel): boolean', '+ render(type, channel, values): String'],
  info: '**TemplateStore**: the wording of every message, one text per event type and channel, with blanks such as `{name}` to fill in.',
};

const aCategory: DiagramNode = {
  id: 'category',
  label: 'Category',
  kind: 'class',
  stereotype: 'enum',
  x: 690,
  y: 70,
  hidden: true,
  members: ['TRANSACTIONAL', 'PROMOTIONAL'],
  info: '**Category**: what kind of message an event leads to. OTPs and order updates are transactional; offers are promotional.',
};

const aChannel: DiagramNode = {
  id: 'channel',
  label: 'Channel',
  kind: 'class',
  stereotype: 'enum',
  x: 425,
  y: 446,
  hidden: true,
  members: ['SMS', 'EMAIL', 'PUSH', 'WHATSAPP'],
  info: '**Channel**: the four ways to reach a person. Templates are stored per channel, and a recipient lists the channels they chose.',
};

/* ---------- Diagram 2: sending and retrying ---------- */

const bRetry: DiagramNode = {
  id: 'retry',
  label: 'RetryPolicy',
  kind: 'class',
  x: 130,
  y: 95,
  members: ['- maxAttempts: int', '- baseDelayMs: long', '- maxDelayMs: long', '---', '+ canRetry(n: int): boolean', '+ delayAfter(n: int): long'],
  info: '**RetryPolicy**: how many times to try a message, and how long to wait between tries.',
};

const bService: DiagramNode = {
  id: 'service',
  label: 'NotificationService',
  kind: 'class',
  x: 400,
  y: 84,
  members: ['- deliveries: List<Delivery>', '- retryQueue: List<Delivery>', '---', '+ onEvent(e: AppEvent): void', '+ processDueRetries(): void'],
  info: '**NotificationService**, seen from the sending side: it owns every delivery and the queue of retries waiting for their time.',
};

const bLimiter: DiagramNode = {
  id: 'limiter',
  label: 'UserRateLimiter',
  kind: 'class',
  x: 675,
  y: 90,
  hidden: true,
  members: ['- limit: int', '- windowMs: long', '---', '+ tryAcquire(user, now): boolean'],
  info: '**UserRateLimiter**: counts offers per person per day and says no once the limit is reached.',
};

const bSender: DiagramNode = {
  id: 'sender',
  label: 'ChannelSender',
  kind: 'class',
  stereotype: 'interface',
  x: 130,
  y: 300,
  hidden: true,
  members: ['+ send(m: Message): void'],
  info: '**ChannelSender**: one method that hands a message to a provider: an SMS gateway, an email service, a push service or WhatsApp.',
};

const bFake: DiagramNode = {
  id: 'fake',
  label: 'FakeSender',
  kind: 'class',
  x: 130,
  y: 455,
  hidden: true,
  members: ['- failuresLeft: int', '---', '+ failNext(n: int): void', '+ send(m: Message): void'],
  info: '**FakeSender**: a stand-in provider for tests and the demo. It prints the message, and it can be told to fail the next few sends.',
};

const bDelivery: DiagramNode = {
  id: 'delivery',
  label: 'Delivery',
  kind: 'class',
  x: 400,
  y: 322,
  hidden: true,
  members: [
    '- id: int',
    '- attempts: int',
    '- status: DeliveryStatus',
    '- nextAttemptAtMs: long',
    '- message: Message',
    '---',
    '+ recordAttempt(): void',
    '+ markSent(): void',
    '+ scheduleRetry(atMs: long): void',
    '+ markFailed(): void',
  ],
  info: '**Delivery**: one message on its way to one person on one channel, with how many times it has been tried and what happened.',
};

const bMessage: DiagramNode = {
  id: 'message',
  label: 'Message',
  kind: 'class',
  stereotype: 'record',
  x: 650,
  y: 290,
  hidden: true,
  members: ['- channel: Channel', '- to: String', '- text: String'],
  info: '**Message**: the finished text and the address it goes to. It never changes.',
};

const bStatus: DiagramNode = {
  id: 'status',
  label: 'DeliveryStatus',
  kind: 'class',
  stereotype: 'enum',
  x: 650,
  y: 455,
  hidden: true,
  members: ['PENDING', 'SENT', 'FAILED'],
  info: '**DeliveryStatus**: waiting for a try, delivered to the provider, or given up.',
};

/* ---------- Diagrams 3 and 4: objects at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'order service',
  kind: 'generic',
  x: 100,
  y: 230,
  w: 150,
  info: 'The part of the shop that marks orders as shipped. It publishes an event and moves on. It never sends a message itself.',
};

const rBus: DiagramNode = {
  id: 'bus',
  label: 'events: EventBus',
  kind: 'object',
  x: 330,
  y: 90,
  w: 190,
  info: 'The event bus. Its only subscriber in this demo is the notification service.',
};

const rService: DiagramNode = {
  id: 'service',
  label: 'notifier: NotificationService',
  kind: 'object',
  x: 360,
  y: 330,
  w: 270,
  info: 'The notification service, holding Neha’s and Arjun’s preferences, the templates and the retry queue.',
};

const rWhatsApp: DiagramNode = {
  id: 'whatsapp',
  label: 'whatsapp: FakeSender',
  kind: 'object',
  x: 660,
  y: 150,
  w: 200,
  info: 'The WhatsApp sender. In this demo it has been told to fail its next two sends, the way a real provider sometimes times out.',
};

const rPush: DiagramNode = {
  id: 'push',
  label: 'push: FakeSender',
  kind: 'object',
  x: 660,
  y: 330,
  w: 200,
  info: 'The push notification sender. It works first time.',
};

const tTimer: DiagramNode = {
  id: 'timer',
  label: 'Your code',
  sublabel: 'a timer',
  kind: 'generic',
  x: 100,
  y: 190,
  w: 140,
  info: 'A timer that calls `processDueRetries()` every few hundred milliseconds. In the demo, we move a fake clock by hand.',
};

const tService: DiagramNode = { ...rService, x: 380, y: 190 };
const tWhatsApp: DiagramNode = { ...rWhatsApp, x: 670, y: 190 };

/* ---------- Diagram 5: the offer limit and an OTP ---------- */

const lCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the shop',
  kind: 'generic',
  x: 100,
  y: 220,
  w: 150,
  info: 'The parts of the shop that publish events: the marketing job that sends weekend offers, and the login page that asks for an OTP.',
};
const lBus: DiagramNode = { ...rBus, x: 330, y: 80 };
const lService: DiagramNode = { ...rService, x: 360, y: 330 };
const lLimiter: DiagramNode = {
  id: 'limiter',
  label: 'promoLimiter: UserRateLimiter',
  kind: 'object',
  x: 655,
  y: 120,
  w: 270,
  info: 'The offer limit: at most 2 promotional messages per person in a 24-hour window that starts with their first offer.',
};
const lSms: DiagramNode = {
  id: 'sms',
  label: 'sms: FakeSender',
  kind: 'object',
  x: 660,
  y: 330,
  w: 200,
  info: 'The SMS sender. It works first time.',
};

const NEHA_SHIPPED = 'id       = "e1"\ntype     = "ORDER_SHIPPED"\ncategory = TRANSACTIONAL\nuserId   = "u1"   (Neha)\ndata     = { orderId: "OD-1042",\n             item: "pressure cooker" }';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Neha orders a pressure cooker on a Tuesday evening. Two days later her phone buzzes three times in one minute: three WhatsApp messages, all saying the same thing, "Your order is on its way." At 2:13 am an offer wakes her up. The next morning she tries to log in to track the parcel, and the OTP never arrives.\n\nThree different annoyances, one source: the code that sends notifications. Let’s design it so each message goes out once, on the channel the person chose, at a sensible rate, and gets tried again when a provider fails.',
    },
    {
      kind: 'text',
      text: 'Notification code usually starts like this. The class that ships an order also writes and sends the message.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderShipping.java',
      caption: 'The first version: shipping code that also sends messages.',
      code: `public class OrderShipping {
    public void markShipped(String orderId, String name, String phone, boolean wantsWhatsApp) {
        // ... update the order in the database ...
        String text = "Hi " + name + ", your order " + orderId + " is on its way.";
        if (wantsWhatsApp) {
            System.out.println("WhatsApp to " + phone + ": " + text);  // what if this times out?
        } else {
            System.out.println("SMS to " + phone + ": " + text);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderShipping.ts',
          code: `class OrderShipping {
  markShipped(orderId: string, name: string, phone: string, wantsWhatsApp: boolean): void {
    // ... update the order in the database ...
    const text = \`Hi \${name}, your order \${orderId} is on its way.\`;
    if (wantsWhatsApp) {
      console.log(\`WhatsApp to \${phone}: \${text}\`); // what if this times out?
    } else {
      console.log(\`SMS to \${phone}: \${text}\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'It works on day one. Then the month happens. "Order delivered", "refund issued", OTPs and offers each copy this `if`. Marketing wants push notifications, so every copy grows a third branch. The SMS provider times out for a few seconds, and those messages are simply lost. And if the shipping step runs twice, Neha gets two messages.\n\nThe `if` isn’t the problem. The problem is that shipping code knows *how* people are told. Let’s move that knowledge into one place that does nothing else.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Sending wedding invitations',
      text: 'Think of a family sending wedding invitations. The wording is decided once, with a blank for each guest’s name. Some relatives want a WhatsApp message, some a phone call, some a printed card. If an uncle doesn’t pick up, you call again later, waiting longer each time instead of ringing every minute. You tick off each name, so nobody is invited twice. And nobody calls the same aunt ten times in one day.',
    },
    {
      kind: 'table',
      columns: ['Invitations', 'Notification system'],
      rows: [
        ['"The date is fixed": the news', '`AppEvent`, published on the `EventBus`'],
        ['Card wording with blanks for names', '`TemplateStore`, with `{name}` placeholders'],
        ['How each relative likes to be told', '`Recipient`: chosen channels per kind of message'],
        ['Phone, WhatsApp, card by post', '`ChannelSender`: one class per channel'],
        ['Calling again later, waiting longer each time', '`RetryPolicy`: exponential backoff with jitter'],
        ['Ticking names off the list', 'Remembering event ids'],
        ['Not calling the same aunt ten times a day', '`UserRateLimiter` for offers'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Event', meaning: 'A record that something happened, such as "order OD-1042 shipped". The code where it happened publishes it and moves on.' },
        { term: 'Channel', meaning: 'A way to reach a person: SMS, email, push notification or WhatsApp.' },
        { term: 'Template', meaning: 'Message wording with blanks, such as "Hi {name}, your {item} is on its way."' },
        { term: 'Transactional and promotional', meaning: 'Transactional messages are about something the person did: an OTP, an order update. Promotional messages are offers.' },
        { term: 'Exponential backoff', meaning: 'Waiting longer after each failed try: 1 second, then 2, then 4, up to a cap.' },
        { term: 'Jitter', meaning: 'A random part added to each wait, so thousands of retries don’t fire at the same moment.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'text',
      text: '"Design a notification service" is the usual interview question. These questions turn it into something you can build in an hour.',
    },
    {
      kind: 'table',
      columns: ['Question', 'Answer for this design'],
      rows: [
        ['What triggers a notification?', 'An event from another part of the app, such as "order shipped" or "OTP requested".'],
        ['Which channels?', 'SMS, email, push and WhatsApp, with room for more.'],
        ['Who chooses the channel?', 'The user, separately for transactional messages and for offers.'],
        ['What if a provider fails?', 'Try again with growing waits, up to a fixed number of tries, then mark it failed.'],
        ['Can the same event arrive twice?', 'Yes, and it must never produce two messages.'],
        ['Any limits?', 'At most 2 offers per person per day. OTPs and order updates are never held back.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** subscribe to events, look up preferences, fill templates, send on each chosen channel, retry failures with backoff, limit offers per user, ignore repeated events, keep a record of every delivery.',
        '**Out of scope:** real provider APIs, a database, read receipts, more than one language, and quiet hours at night (section 8 shows where they fit).',
      ],
    },
    {
      kind: 'text',
      text: 'One rule matters more than the rest: **the code where something happens publishes an event; it never sends a message itself.**',
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'table',
      columns: ['Entity', 'Responsibility'],
      rows: [
        ['`Channel`, `Category` (enums)', 'The four channels; transactional or promotional.'],
        ['`AppEvent` (record)', 'What happened: id, type, category, user and details.'],
        ['`EventBus`, `EventSubscriber`', 'Hands each event to whoever subscribed.'],
        ['`Recipient`', 'A person’s addresses and chosen channels.'],
        ['`TemplateStore`', 'Wording per event type and channel; fills in the blanks.'],
        ['`Message` (record)', 'Finished text, address and channel.'],
        ['`ChannelSender` (interface)', 'Hands one message to a provider; throws `DeliveryException` on failure.'],
        ['`Delivery`, `DeliveryStatus`', 'One message’s journey: tries, next try time, status.'],
        ['`RetryPolicy`', 'How many tries, and how long to wait.'],
        ['`UserRateLimiter`', 'Offers per person per day.'],
        ['`NotificationService`', 'Ties it together: subscribes, creates deliveries, retries.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Why one `Delivery` per channel, not one per event? Because each channel succeeds or fails on its own. Neha’s push notification arrived at once, while her WhatsApp message needed three tries. One status per event couldn’t say that.',
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'text',
      text: 'We draw it in two halves. The first is about deciding: an event arrives, and the service works out who gets what. A dashed line with a hollow triangle means "implements this interface"; a plain arrow means one class keeps a reference to another.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From an event to a decision',
        width: 800,
        height: 520,
        nodes: [aBus, aEvent, aSubscriber, aService, aRecipient, aTemplates, aCategory, aChannel],
        edges: [
          { id: 'bus-event', from: 'bus', to: 'event', relation: 'dependency', hidden: true },
          { id: 'bus-subscriber', from: 'bus', to: 'subscriber', relation: 'association', toLabel: '*', hidden: true },
          { id: 'service-subscriber', from: 'service', to: 'subscriber', relation: 'implements', hidden: true },
          { id: 'service-event', from: 'service', to: 'event', relation: 'dependency', hidden: true },
          { id: 'service-recipient', from: 'service', to: 'recipient', relation: 'association', toLabel: '*', hidden: true },
          { id: 'service-templates', from: 'service', to: 'templates', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'The shop announces things',
            caption: 'The order service calls `publish` on an `EventBus` whenever something worth telling a customer happens. The bus is the only thing it knows about.',
            focus: ['bus'],
          },
          {
            title: 'An event describes what happened',
            caption: 'An `AppEvent` carries a unique id, a type such as `ORDER_SHIPPED`, a category, the user it’s about, and the details a message might need. The dashed arrow means the bus only uses events passing through; it keeps none.',
            show: ['event', 'bus-event'],
            focus: ['bus', 'event'],
            activeEdges: ['bus-event'],
            inspect: [{ label: 'Neha’s event', content: NEHA_SHIPPED, language: 'text' }],
          },
          {
            title: 'Anyone can listen',
            caption: 'The bus keeps a list of `EventSubscriber`s, any number of them. It calls `onEvent` on each one and knows nothing else about them. This is the [Observer](lesson:observer) pattern.',
            show: ['subscriber', 'bus-subscriber'],
            focus: ['bus', 'subscriber'],
            activeEdges: ['bus-subscriber'],
          },
          {
            title: 'The notification service subscribes',
            caption: '`NotificationService` implements `EventSubscriber`. Tomorrow an analytics service could subscribe too, and the order service wouldn’t change at all.',
            show: ['service', 'service-subscriber', 'service-event'],
            focus: ['service', 'subscriber', 'event'],
            activeEdges: ['service-subscriber', 'service-event'],
          },
          {
            title: 'Who wants what',
            caption: 'The service keeps a `Recipient` for every user. Each recipient says which channels they chose for each category: Neha wants order updates on WhatsApp first, then push.',
            show: ['recipient', 'service-recipient'],
            focus: ['service', 'recipient'],
            activeEdges: ['service-recipient'],
            inspect: [{ label: 'Neha’s choices', content: 'TRANSACTIONAL -> [WHATSAPP, PUSH]\nPROMOTIONAL   -> []   (no offers, thank you)', language: 'text' }],
          },
          {
            title: 'What to say',
            caption: 'The `TemplateStore` holds one text per event type and channel. A WhatsApp message can be friendly and long. A push notification must be short.',
            show: ['templates', 'service-templates'],
            focus: ['service', 'templates'],
            activeEdges: ['service-templates'],
            inspect: [{ label: 'two templates for one event', content: 'ORDER_SHIPPED/WHATSAPP\n  Hi {name}, your {item} (order {orderId}) is on its way.\nORDER_SHIPPED/PUSH\n  Your {item} is on its way', language: 'text' }],
          },
          {
            title: 'Two small enums',
            caption: '`Category` says what kind of message an event leads to, and `Channel` lists the ways to reach someone. A recipient keeps one list of channels per category, and `has` tells the service whether a template exists for a channel.',
            show: ['category', 'channel'],
            focus: ['category', 'channel', 'recipient', 'templates'],
          },
          {
            title: 'The deciding half, whole',
            caption: 'The shop only publishes. The service decides who hears about it, on which channels and with what words, from data it was given: recipients, their choices and the templates.',
            focus: ['bus', 'event', 'subscriber', 'service', 'recipient', 'templates', 'category', 'channel'],
            activeEdges: ['bus-event', 'bus-subscriber', 'service-subscriber', 'service-event', 'service-recipient', 'service-templates'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The second half is about sending: turning a decision into deliveries, handing each to a provider, and coming back later for the ones that failed.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Sending, retrying and limiting',
        width: 800,
        height: 520,
        nodes: [bRetry, bService, bLimiter, bSender, bFake, bDelivery, bMessage, bStatus],
        edges: [
          { id: 'service-retry', from: 'service', to: 'retry', relation: 'association', hidden: true },
          { id: 'service-limiter', from: 'service', to: 'limiter', relation: 'association', hidden: true },
          { id: 'service-sender', from: 'service', to: 'sender', relation: 'association', toLabel: '*', hidden: true },
          { id: 'fake-sender', from: 'fake', to: 'sender', relation: 'implements', hidden: true },
          { id: 'service-delivery', from: 'service', to: 'delivery', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'delivery-message', from: 'delivery', to: 'message', relation: 'composition', hidden: true },
          { id: 'delivery-status', from: 'delivery', to: 'status', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'The service and its retry queue',
            caption: 'Besides deciding, the service owns a queue of deliveries waiting for another try. Next to it sits the `RetryPolicy`. We connect the two once we see what a retry needs.',
            focus: ['service'],
          },
          {
            title: 'One sender per channel',
            caption: 'The service holds a map from channel to `ChannelSender`. Swapping SMS providers means writing one new class and changing one line where the map is filled.',
            show: ['sender', 'service-sender'],
            focus: ['service', 'sender'],
            activeEdges: ['service-sender'],
          },
          {
            title: 'A fake sender for tests',
            caption: 'Real senders call a provider over the network. When a provider fails, `send` throws a `DeliveryException`, the one error the service catches. `FakeSender` implements the same interface but prints instead, and it can be told to fail, so every failure path can be tested without a network.',
            show: ['fake', 'fake-sender'],
            focus: ['fake', 'sender'],
            activeEdges: ['fake-sender'],
          },
          {
            title: 'Every message becomes a delivery',
            caption: 'For each chosen channel, the service creates a `Delivery` that holds the finished `Message`. A new service has no deliveries yet, so the count is `0..*`. The service owns them, so the diamonds are filled.',
            show: ['delivery', 'message', 'service-delivery', 'delivery-message'],
            focus: ['service', 'delivery', 'message'],
            activeEdges: ['service-delivery', 'delivery-message'],
          },
          {
            title: 'Three possible outcomes',
            caption: 'A delivery starts as `PENDING`. It ends as `SENT` when a provider accepts it, or `FAILED` when the service gives up. Each of its four methods refuses to run once it has left `PENDING`, so it never moves again.',
            show: ['status', 'delivery-status'],
            focus: ['delivery', 'status'],
            activeEdges: ['delivery-status'],
          },
          {
            title: 'When to try again',
            caption: 'The service asks the `RetryPolicy` two things after a failure: may I try again, and how long should I wait?',
            show: ['service-retry'],
            focus: ['service', 'retry'],
            activeEdges: ['service-retry'],
            inspect: [{ label: 'the demo’s policy', content: 'maxAttempts = 4\nbaseDelayMs = 1000\nmaxDelayMs  = 8000', language: 'text' }],
          },
          {
            title: 'A limit on offers',
            caption: 'Before sending an offer, the service asks the `UserRateLimiter` whether this person has already had today’s two. OTPs and order updates skip this check.',
            show: ['limiter', 'service-limiter'],
            focus: ['service', 'limiter'],
            activeEdges: ['service-limiter'],
          },
          {
            title: 'The sending half, whole',
            caption: 'The service owns the deliveries and asks small helpers the hard questions: how to send, when to retry, and whether this offer is one too many. Each helper can be swapped or faked on its own.',
            focus: ['retry', 'service', 'limiter', 'sender', 'fake', 'delivery', 'message', 'status'],
            activeEdges: ['service-retry', 'service-limiter', 'service-sender', 'fake-sender', 'service-delivery', 'delivery-message', 'delivery-status'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Every arrow points away from the service, toward small classes that know nothing about events. **The service decides; every other class does one small job.**',
    },
    { kind: 'heading', text: 'Key flows' },
    {
      kind: 'text',
      text: 'Here’s Neha’s "shipped" message again. This time the WhatsApp provider times out twice, and the shipping event is published twice by mistake. Watch how each problem is handled.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Order OD-1042 ships',
        width: 800,
        height: 400,
        nodes: [rCode, rBus, rService, rWhatsApp, rPush],
        edges: [
          { id: 'c-b', from: 'code', to: 'bus' },
          { id: 'b-s', from: 'bus', to: 'service' },
          { id: 's-w', from: 'service', to: 'whatsapp' },
          { id: 's-p', from: 'service', to: 'push' },
        ],
        steps: [
          {
            title: 'The order ships',
            caption: 'The order service marks OD-1042 as shipped and publishes one event. Then it gets on with its own work. It doesn’t wait for any message to go out.',
            focus: ['code', 'bus'],
            activeEdges: ['c-b'],
            packets: [{ path: ['code', 'bus'], label: 'publish(e1)', tone: 'event' }],
            inspect: [{ label: 'event e1', content: NEHA_SHIPPED, language: 'text' }],
          },
          {
            title: 'The bus tells its subscribers',
            caption: 'The bus calls `onEvent(e1)` on every subscriber. Here there’s one: the notification service.',
            focus: ['bus', 'service'],
            activeEdges: ['b-s'],
            packets: [{ path: ['bus', 'service'], label: 'onEvent(e1)', tone: 'event' }],
          },
          {
            title: 'Have we seen e1 before?',
            caption: 'The service adds `e1` to its set of seen event ids. The set didn’t have it yet, so this is new and the work goes on.',
            focus: ['service'],
            nodeState: { service: { tone: 'busy', badge: 'new event' } },
            inspect: [{ label: 'seenEventIds', content: 'before: {}\nafter:  {"e1"}', language: 'text' }],
          },
          {
            title: 'Which channels?',
            caption: 'The event is transactional, so the offer limit doesn’t apply. Neha chose WhatsApp and push for transactional messages, and both have a sender and a template.',
            focus: ['service'],
            inspect: [{ label: 'decision', content: 'user     = Neha\ncategory = TRANSACTIONAL   (no rate limit)\nchannels = [WHATSAPP, PUSH]', language: 'text' }],
          },
          {
            title: 'Fill in the templates',
            caption: 'The service adds Neha’s name to the event details and fills in both templates. Each result becomes a `Delivery`: d1 for WhatsApp, d2 for push.',
            focus: ['service'],
            inspect: [{ label: 'd1 (WHATSAPP to 98765 43210)', content: 'Hi Neha, your pressure cooker (order OD-1042)\nis on its way.', language: 'text' }, { label: 'd2 (PUSH to app:u1)', content: 'Your pressure cooker is on its way', language: 'text' }],
          },
          {
            title: 'Try WhatsApp',
            caption: 'The service records attempt 1 on d1 and calls `send` on the WhatsApp sender.',
            focus: ['service', 'whatsapp'],
            activeEdges: ['s-w'],
            packets: [{ path: ['service', 'whatsapp'], label: 'send(d1)' }],
          },
          {
            title: 'The provider times out',
            caption: 'The sender throws a `DeliveryException`. In the old code, the message would now be lost. Here, the service catches the exception and keeps d1.',
            focus: ['service', 'whatsapp'],
            activeEdges: ['s-w'],
            nodeState: { whatsapp: { tone: 'error', badge: 'timed out' } },
            packets: [{ path: ['whatsapp', 'service'], label: 'exception', tone: 'error' }],
          },
          {
            title: 'Schedule a retry',
            caption: 'One attempt of four is used, so a retry is allowed. The backoff after the first failure is 1,000 ms. The demo’s fixed "random" number is 0.5, so the wait is 500 ms. d1 joins the retry queue.',
            focus: ['service'],
            nodeState: { service: { tone: 'warn', badge: 'd1 queued' } },
            inspect: [{ label: 'retry calculation', content: 'backoff = min(8000, 1000 x 2^0) = 1000 ms\nwait    = 1000 x 0.5 = 500 ms\nd1: attempts = 1, next try at 500 ms', language: 'text' }],
          },
          {
            title: 'Push works first time',
            caption: 'The service moves on to d2. The push sender accepts it, and d2 is marked `SENT`. One failing channel never holds up the others.',
            focus: ['service', 'push'],
            activeEdges: ['s-p'],
            nodeState: { push: { tone: 'ok', badge: 'sent' } },
            packets: [
              { path: ['service', 'push'], label: 'send(d2)' },
              { path: ['push', 'service'], label: 'ok', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The same event, again',
            caption: 'A retry in the order service publishes e1 a second time. The service tries to add `e1` to its seen set, the set already has it, and the event is ignored. Neha gets one message, not two.',
            focus: ['bus', 'service'],
            activeEdges: ['b-s'],
            nodeState: { service: { tone: 'ok', badge: 'ignored' } },
            packets: [{ path: ['bus', 'service'], label: 'onEvent(e1)', tone: 'event' }],
            inspect: [{ label: 'log', content: '[0 ms] e1 seen before, ignored', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'd1 is still waiting, but nothing sleeps: the service just remembers the time of its next try. A timer calls `processDueRetries()` every so often, and the service sends whatever is due.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Retrying d1',
        width: 800,
        height: 340,
        nodes: [tTimer, tService, tWhatsApp],
        edges: [
          { id: 't-s', from: 'timer', to: 'service' },
          { id: 's-w', from: 'service', to: 'whatsapp' },
        ],
        steps: [
          {
            title: 'Waiting in the queue',
            caption: 'At 0 ms, d1 sits in the retry queue with its next try at 500 ms. Its WhatsApp sender will fail once more.',
            focus: ['service'],
            inspect: [{ label: 'retry queue at 0 ms', content: 'd1  WHATSAPP  attempts = 1  next try at 500 ms', language: 'text' }],
          },
          {
            title: '500 ms: the timer fires',
            caption: 'The timer calls `processDueRetries()`. The service collects every delivery whose time has come: just d1.',
            focus: ['timer', 'service'],
            activeEdges: ['t-s'],
            packets: [{ path: ['timer', 'service'], label: 'processDueRetries' }],
          },
          {
            title: 'Attempt 2 fails',
            caption: 'The service records attempt 2 and calls `send`. The provider times out again.',
            focus: ['service', 'whatsapp'],
            activeEdges: ['s-w'],
            nodeState: { whatsapp: { tone: 'error', badge: 'timed out' } },
            packets: [
              { path: ['service', 'whatsapp'], label: 'send(d1)' },
              { path: ['whatsapp', 'service'], label: 'exception', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Wait longer this time',
            caption: 'Two failures, so the backoff doubles to 2,000 ms. Half of that is 1,000 ms, so the next try is at 500 + 1,000 = 1,500 ms.',
            focus: ['service'],
            nodeState: { service: { tone: 'warn', badge: 'd1 queued' } },
            inspect: [{ label: 'retry calculation', content: 'backoff = min(8000, 1000 x 2^1) = 2000 ms\nwait    = 2000 x 0.5 = 1000 ms\nd1: attempts = 2, next try at 1500 ms', language: 'text' }],
          },
          {
            title: '1,500 ms: attempt 3',
            caption: 'The timer fires again. d1 is due, so the service records attempt 3 and sends it.',
            focus: ['timer', 'service', 'whatsapp'],
            activeEdges: ['t-s', 's-w'],
            packets: [
              { path: ['timer', 'service'], label: 'processDueRetries' },
              { path: ['service', 'whatsapp'], label: 'send(d1)', delay: 1 },
            ],
          },
          {
            title: 'Delivered',
            caption: 'This time the provider accepts the message. d1 is `SENT` after 3 attempts, and Neha gets exactly one WhatsApp message.',
            focus: ['service', 'whatsapp'],
            activeEdges: ['s-w'],
            nodeState: { whatsapp: { tone: 'ok', badge: 'sent' }, service: { tone: 'ok', badge: 'd1 SENT' } },
            packets: [{ path: ['whatsapp', 'service'], label: 'ok', tone: 'response' }],
            inspect: [{ label: 'Neha’s phone', content: 'WhatsApp: Hi Neha, your pressure cooker\n(order OD-1042) is on its way.', language: 'text' }],
          },
          {
            title: 'If it had kept failing',
            caption: 'With 4 attempts allowed, a fourth failure would end it. The service would mark d1 `FAILED` and log it, instead of trying forever.',
            focus: ['service'],
            inspect: [{ label: 'if every try failed (random 0.5)', content: 'attempt 1 at    0 ms  fails, wait  500\nattempt 2 at  500 ms  fails, wait 1000\nattempt 3 at 1500 ms  fails, wait 2000\nattempt 4 at 3500 ms  fails -> FAILED', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Retrying without making things worse' },
    {
      kind: 'text',
      text: 'Why not retry at once? A provider that just timed out is often overloaded, and an instant retry adds load at the worst moment. So we wait, and the wait doubles after each failure, up to a cap. That’s exponential backoff.\n\nBackoff alone has a catch. Say the SMS provider goes down for ten seconds during a big sale, and ten thousand messages fail together. With plain backoff, all ten thousand retry after exactly 1 second, then after 2 seconds, hitting the provider in waves.',
    },
    {
      kind: 'text',
      text: 'Jitter breaks up the waves. Instead of waiting exactly the backoff, each message waits a random time between zero and the backoff, a scheme called full jitter. The Amazon Builders’ Library article on retries puts it simply: "Jitter adds some amount of randomness to the backoff to spread the retries around in time." [Timeouts, Retries and Backoff](lesson:system-design/timeouts-retries-and-backoff) shows the same idea between services.',
    },
    {
      kind: 'table',
      columns: ['After failure', 'Backoff: min(8000, 1000 x 2^(n-1))', 'Full jitter: the wait is random in', 'The demo (random = 0.5)'],
      rows: [
        ['1', '1,000 ms', '0 to 1,000 ms', '500 ms'],
        ['2', '2,000 ms', '0 to 2,000 ms', '1,000 ms'],
        ['3', '4,000 ms', '0 to 4,000 ms', '2,000 ms'],
        ['4 and later', '8,000 ms (the cap)', '0 to 8,000 ms', '4,000 ms'],
      ],
    },
    {
      kind: 'text',
      text: 'The random number comes from a function passed into `RetryPolicy`. The demo passes one that always returns 0.5, so its output is the same on every run: passing in randomness, like passing in a clock, makes code testable ([Designing for Testability](lesson:designing-for-testability)).\n\nRemember it as: **wait longer each time, and never wait in step with everyone else.**',
    },
    { kind: 'heading', text: 'Duplicates and limits' },
    {
      kind: 'text',
      text: 'Neha’s three identical messages had a simple cause: the shipping code kept timing out and publishing its event again. Many event systems deliver *at least once*, which means sometimes twice ([Delivery Guarantees and Idempotency](lesson:system-design/delivery-guarantees-and-idempotency)).\n\nThe defense is a unique id on every event and a memory of the ids already handled. In Java, `Set.add` returns `false` when the item was already there, so one call both checks and records. A real service keeps these ids in a shared store for a day or so.',
    },
    {
      kind: 'text',
      text: 'The 2:13 am offer is a different problem: too many messages. A rate limit caps offers at two per person per day, counted in a fixed window that starts with the person’s first offer. The [Rate Limiter](lesson:project-rate-limiter) project compares fixed windows with smoother algorithms such as the token bucket.\n\nThe limit applies only to promotional messages. Holding back an OTP would be absurd: it’s the one message the person is waiting for.',
    },
    {
      kind: 'text',
      text: 'Here’s Arjun’s day from the demo. Two offers have already reached him, a third one arrives, and a moment later he asks for a login OTP.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A third offer for Arjun, then his OTP',
        width: 800,
        height: 400,
        nodes: [lCode, lBus, lService, lLimiter, lSms],
        edges: [
          { id: 'c-b', from: 'code', to: 'bus' },
          { id: 'b-s', from: 'bus', to: 'service' },
          { id: 's-l', from: 'service', to: 'limiter' },
          { id: 's-sms', from: 'service', to: 'sms' },
        ],
        steps: [
          {
            title: 'Two offers so far',
            caption: 'Arjun has already had two offers today, e2 and e3, each by email and by push. The first one opened his 24-hour window, and the limiter counted both.',
            focus: ['service', 'limiter'],
            nodeState: { limiter: { tone: 'warn', badge: 'u2: 2 of 2' } },
            inspect: [{ label: 'promoLimiter, window for u2', content: 'startMs = 0\ncount   = 2      (limit 2)', language: 'text' }],
          },
          {
            title: 'A third offer arrives',
            caption: 'The marketing job publishes e4, a third SALE event for Arjun. The bus hands it to the notification service.',
            focus: ['code', 'bus', 'service'],
            activeEdges: ['c-b', 'b-s'],
            packets: [{ path: ['code', 'bus', 'service'], label: 'e4 SALE', tone: 'event' }],
            inspect: [{ label: 'event e4', content: 'id       = "e4"\ntype     = "SALE"\ncategory = PROMOTIONAL\nuserId   = "u2"   (Arjun)\ndata     = { offer: "20% off on kitchenware" }', language: 'text' }],
          },
          {
            title: 'New, and Arjun takes offers',
            caption: 'e4 hasn’t been seen before. Arjun chose email and push for offers, and both have a sender and a SALE template. It’s promotional, so the limit applies.',
            focus: ['service'],
            nodeState: { service: { tone: 'busy', badge: 'new event' } },
            inspect: [{ label: 'decision', content: 'user     = Arjun\ncategory = PROMOTIONAL   (rate limit applies)\nchannels = [EMAIL, PUSH]', language: 'text' }],
          },
          {
            title: 'Over the limit',
            caption: 'The service asks `tryAcquire("u2", 0)`. The window is still open and already holds two offers, so the answer is `false`, and the count stays at 2.',
            focus: ['service', 'limiter'],
            activeEdges: ['s-l'],
            nodeState: { limiter: { tone: 'error', badge: 'u2: 2 of 2' } },
            packets: [
              { path: ['service', 'limiter'], label: 'tryAcquire(u2)' },
              { path: ['limiter', 'service'], label: 'false', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Skipped, and logged',
            caption: 'No delivery is created and no sender is called. The log says why, so support can answer "why didn’t I get the offer?"',
            focus: ['service'],
            nodeState: { service: { tone: 'warn', badge: 'e4 skipped' } },
            inspect: [{ label: 'log', content: '[0 ms] e4 SALE for Arjun: over the daily limit, skipped', language: 'text' }],
          },
          {
            title: 'Arjun asks for an OTP',
            caption: 'A moment later Arjun tries to log in. The login page publishes e5, an OTP event.',
            focus: ['code', 'bus', 'service'],
            activeEdges: ['c-b', 'b-s'],
            packets: [{ path: ['code', 'bus', 'service'], label: 'e5 OTP', tone: 'event' }],
            inspect: [{ label: 'event e5', content: 'id       = "e5"\ntype     = "OTP"\ncategory = TRANSACTIONAL\nuserId   = "u2"   (Arjun)\ndata     = { otp: "482913" }', language: 'text' }],
          },
          {
            title: 'No limit for an OTP',
            caption: 'e5 is new and transactional, so the service never asks the limiter. Arjun chose SMS for transactional messages, and the template is filled in as delivery d7.',
            focus: ['service'],
            nodeState: { service: { tone: 'busy', badge: 'd7 created' } },
            inspect: [{ label: 'decision', content: 'user     = Arjun\ncategory = TRANSACTIONAL   (no rate limit)\nchannels = [SMS]', language: 'text' }],
          },
          {
            title: 'The OTP goes out',
            caption: 'The SMS sender accepts d7, and Arjun has his OTP within the same second the offer was refused. The limit counts only offers, and never holds back the message someone is waiting for.',
            focus: ['service', 'sms'],
            activeEdges: ['s-sms'],
            nodeState: { sms: { tone: 'ok', badge: 'sent' } },
            packets: [
              { path: ['service', 'sms'], label: 'send(d7)' },
              { path: ['sms', 'service'], label: 'ok', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Arjun’s phone', content: 'SMS: 482913 is your login OTP.\nDo not share it with anyone.', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why check the event id before the rate limit, and not after?',
      answer: 'Because a repeated event isn’t a new message. If the rate limit came first, a duplicate offer would use up one of the person’s two daily offers and then be thrown away. The person would get one offer, but the limiter would count two. Checking for duplicates first means only real, new events are counted.',
    },
    { kind: 'heading', text: 'Code' },
    {
      kind: 'text',
      text: 'We build it one type at a time, smallest first, starting with two enums.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Channel.java',
      caption: 'The four ways to reach someone.',
      code: `public enum Channel {
    SMS, EMAIL, PUSH, WHATSAPP
}`,
      alternatives: [{ language: 'ts', filename: 'channel.ts', code: `type Channel = 'SMS' | 'EMAIL' | 'PUSH' | 'WHATSAPP';` }],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Category.java',
      caption: 'Messages people asked for, and offers.',
      code: `public enum Category {
    TRANSACTIONAL, PROMOTIONAL
}`,
      alternatives: [{ language: 'ts', filename: 'category.ts', code: `type Category = 'TRANSACTIONAL' | 'PROMOTIONAL';` }],
    },
    {
      kind: 'text',
      text: 'An `AppEvent` is a fact about the past, so it’s an immutable record. The compact constructor checks the fields and copies the details map, so nobody can change an event after publishing it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AppEvent.java',
      caption: 'Something that happened, described once.',
      code: `import java.util.Map;
import java.util.Objects;

public record AppEvent(String id, String type, Category category, String userId, Map<String, String> data) {
    public AppEvent {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(type, "type");
        Objects.requireNonNull(category, "category");
        Objects.requireNonNull(userId, "userId");
        data = Map.copyOf(data);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'appEvent.ts',
          code: `class AppEvent {
  readonly id: string;
  readonly type: string;
  readonly category: Category;
  readonly userId: string;
  readonly data: Readonly<Record<string, string>>;

  constructor(id: string, type: string, category: Category, userId: string, data: Record<string, string>) {
    this.id = id;
    this.type = type;
    this.category = category;
    this.userId = userId;
    this.data = Object.freeze({ ...data });
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that the event carries details (`orderId`, `item`), not finished text. Choosing the wording is the notification service’s job, not the order service’s.\n\nNext, the observer pair: an interface for listeners and a bus that calls them.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'EventSubscriber.java',
      caption: 'Anything that wants to hear about events.',
      code: `public interface EventSubscriber {
    void onEvent(AppEvent event);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'eventSubscriber.ts',
          code: `interface EventSubscriber {
  onEvent(event: AppEvent): void;
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'EventBus.java',
      caption: 'Calls every subscriber with every event.',
      code: `import java.util.ArrayList;
import java.util.List;

public class EventBus {
    private final List<EventSubscriber> subscribers = new ArrayList<>();

    public void subscribe(EventSubscriber subscriber) {
        subscribers.add(Objects.requireNonNull(subscriber, "subscriber"));
    }

    public void publish(AppEvent event) {
        for (EventSubscriber subscriber : subscribers) {
            subscriber.onEvent(event);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'eventBus.ts',
          code: `class EventBus {
  private readonly subscribers: EventSubscriber[] = [];

  subscribe(subscriber: EventSubscriber): void {
    this.subscribers.push(subscriber);
  }

  publish(event: AppEvent): void {
    for (const subscriber of this.subscribers) {
      subscriber.onEvent(event);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The bus is a list and a loop: the [Observer](lesson:observer) pattern again. It calls subscribers one after another on the same thread; section 7 explains why a real system puts a queue here.\n\nNow the person on the other end. `Recipient` stores the channels a user chose for each category, most preferred first, and knows which address each channel needs.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Recipient.java',
      caption: 'A person, their addresses and their choices.',
      code: `import java.util.EnumMap;

public class Recipient {
    private final String userId;
    private final String name;
    private final String phone;
    private final String email;
    private final Map<Category, List<Channel>> channels = new EnumMap<>(Category.class);

    public Recipient(String userId, String name, String phone, String email) {
        this.userId = Objects.requireNonNull(userId, "userId");
        this.name = Objects.requireNonNull(name, "name");
        this.phone = Objects.requireNonNull(phone, "phone");
        this.email = Objects.requireNonNull(email, "email");
    }

    /** The channels this person wants for one category, most preferred first. */
    public void setChannels(Category category, List<Channel> chosen) {
        channels.put(category, List.copyOf(chosen));
    }

    public List<Channel> getChannels(Category category) {
        return channels.getOrDefault(category, List.of());
    }

    public String addressFor(Channel channel) {
        return switch (channel) {
            case SMS, WHATSAPP -> phone;
            case EMAIL -> email;
            case PUSH -> "app:" + userId;  // the push service finds this user's phones
        };
    }

    public String getUserId() {
        return userId;
    }

    public String getName() {
        return name;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'recipient.ts',
          code: `class Recipient {
  private readonly userId: string;
  private readonly name: string;
  private readonly phone: string;
  private readonly email: string;
  private readonly channels = new Map<Category, readonly Channel[]>();

  constructor(userId: string, name: string, phone: string, email: string) {
    this.userId = userId;
    this.name = name;
    this.phone = phone;
    this.email = email;
  }

  /** The channels this person wants for one category, most preferred first. */
  setChannels(category: Category, chosen: readonly Channel[]): void {
    this.channels.set(category, [...chosen]);
  }

  getChannels(category: Category): readonly Channel[] {
    return this.channels.get(category) ?? [];
  }

  addressFor(channel: Channel): string {
    switch (channel) {
      case 'SMS':
      case 'WHATSAPP':
        return this.phone;
      case 'EMAIL':
        return this.email;
      case 'PUSH':
        return \`app:\${this.userId}\`; // the push service finds this user's phones
    }
  }

  getUserId(): string {
    return this.userId;
  }

  getName(): string {
    return this.name;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A category with no choice gives an empty list, meaning "nothing": that’s how Neha says no to offers. The `switch` in `addressFor` has no `default`, so if someone adds a fifth channel, the compiler reports this switch as incomplete and the new channel can’t be forgotten here.\n\nThe template store holds one text per event type and channel. `render` fills each `{placeholder}` from a map of values.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'TemplateStore.java',
      caption: 'Message wording with blanks, and a strict way to fill them.',
      code: `import java.util.HashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class TemplateStore {
    private static final Pattern PLACEHOLDER = Pattern.compile("\\\\{(\\\\w+)\\\\}");
    private final Map<String, String> templates = new HashMap<>();

    public void add(String eventType, Channel channel, String text) {
        templates.put(key(eventType, channel), Objects.requireNonNull(text, "text"));
    }

    public boolean has(String eventType, Channel channel) {
        return templates.containsKey(key(eventType, channel));
    }

    /** Fills every {placeholder}. A missing value throws, so nobody ever receives "Hi {name}". */
    public String render(String eventType, Channel channel, Map<String, String> values) {
        String text = templates.get(key(eventType, channel));
        if (text == null) {
            throw new IllegalArgumentException("no template for " + key(eventType, channel));
        }
        Matcher matcher = PLACEHOLDER.matcher(text);
        StringBuilder result = new StringBuilder();
        while (matcher.find()) {
            String value = values.get(matcher.group(1));
            if (value == null) {
                throw new IllegalArgumentException("no value for {" + matcher.group(1) + "}");
            }
            matcher.appendReplacement(result, Matcher.quoteReplacement(value));
        }
        matcher.appendTail(result);
        return result.toString();
    }

    private static String key(String eventType, Channel channel) {
        return eventType + "/" + channel;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'templateStore.ts',
          code: `class TemplateStore {
  private readonly templates = new Map<string, string>();

  add(eventType: string, channel: Channel, text: string): void {
    this.templates.set(TemplateStore.key(eventType, channel), text);
  }

  has(eventType: string, channel: Channel): boolean {
    return this.templates.has(TemplateStore.key(eventType, channel));
  }

  /** Fills every {placeholder}. A missing value throws, so nobody ever receives "Hi {name}". */
  render(eventType: string, channel: Channel, values: Readonly<Record<string, string>>): string {
    const text = this.templates.get(TemplateStore.key(eventType, channel));
    if (text === undefined) {
      throw new RangeError(\`no template for \${TemplateStore.key(eventType, channel)}\`);
    }
    return text.replace(/\\{(\\w+)\\}/g, (_match: string, name: string) => {
      const value = values[name];
      if (value === undefined) {
        throw new RangeError(\`no value for {\${name}}\`);
      }
      return value;
    });
  }

  private static key(eventType: string, channel: Channel): string {
    return \`\${eventType}/\${channel}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The pattern `\\{(\\w+)\\}` finds a word in braces, such as `{item}`, and the loop swaps each one for its value. `Matcher.quoteReplacement` matters: without it, a `$` or a backslash inside a value would be read as a special replacement code. A missing value throws, because a message that says "Hi {name}" is worse than a late one.\n\nThe finished text travels in a `Message`, a plain record.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Message.java',
      caption: 'Ready to send: channel, address, text.',
      code: `public record Message(Channel channel, String to, String text) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'message.ts',
          code: `class Message {
  readonly channel: Channel;
  readonly to: string;
  readonly text: string;

  constructor(channel: Channel, to: string, text: string) {
    this.channel = channel;
    this.to = to;
    this.text = text;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Providers fail, and the sender interface says how: by throwing `DeliveryException`. Its own type lets the service catch exactly this problem and let real bugs, such as a `NullPointerException`, crash loudly ([Designing Error Handling](lesson:error-handling)).',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryException.java',
      caption: 'A provider couldn’t take the message.',
      code: `public class DeliveryException extends RuntimeException {
    public DeliveryException(String message) {
        super(message);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deliveryException.ts',
          code: `class DeliveryException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DeliveryException';
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ChannelSender.java',
      caption: 'One method per provider.',
      code: `public interface ChannelSender {
    /** Hands one message to the provider. Throws DeliveryException if the provider fails. */
    void send(Message message);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'channelSender.ts',
          code: `interface ChannelSender {
  /** Hands one message to the provider. Throws DeliveryException if the provider fails. */
  send(message: Message): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'In production, each channel has its own class that calls its provider’s API. For tests and the demo we use one `FakeSender`. It prints the message, and `failNext(2)` makes the next two sends throw, the way a busy provider sometimes does.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FakeSender.java',
      caption: 'A provider you can control.',
      code: `public class FakeSender implements ChannelSender {
    private int failuresLeft;

    /** Makes the next n sends fail, the way a real provider sometimes times out. */
    public void failNext(int n) {
        failuresLeft = n;
    }

    @Override
    public void send(Message message) {
        if (failuresLeft > 0) {
            failuresLeft--;
            throw new DeliveryException(message.channel() + " provider timed out");
        }
        System.out.println("  " + message.channel() + " to " + message.to() + ": " + message.text());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'fakeSender.ts',
          code: `class FakeSender implements ChannelSender {
  private failuresLeft = 0;

  /** Makes the next n sends fail, the way a real provider sometimes times out. */
  failNext(n: number): void {
    this.failuresLeft = n;
  }

  send(message: Message): void {
    if (this.failuresLeft > 0) {
      this.failuresLeft--;
      throw new DeliveryException(\`\${message.channel} provider timed out\`);
    }
    console.log(\`  \${message.channel} to \${message.to}: \${message.text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A real SMS gateway won’t time out on cue, so a fake like this is how retry code gets tested: call `failNext(4)`, then check that the delivery ends as `FAILED` after exactly four tries.\n\nNext, the retry rules from the table above. `canRetry` answers "may I try again?" and `delayAfter` answers "how long should I wait?"',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RetryPolicy.java',
      caption: 'Exponential backoff with full jitter.',
      code: `import java.util.function.DoubleSupplier;

public class RetryPolicy {
    private final int maxAttempts;
    private final long baseDelayMs;
    private final long maxDelayMs;
    private final DoubleSupplier random;  // returns a number from 0 (inclusive) to 1 (exclusive)

    public RetryPolicy(int maxAttempts, long baseDelayMs, long maxDelayMs, DoubleSupplier random) {
        if (maxAttempts < 1 || baseDelayMs < 1 || maxDelayMs < baseDelayMs) {
            throw new IllegalArgumentException("need maxAttempts >= 1 and 1 <= baseDelayMs <= maxDelayMs");
        }
        this.maxAttempts = maxAttempts;
        this.baseDelayMs = baseDelayMs;
        this.maxDelayMs = maxDelayMs;
        this.random = Objects.requireNonNull(random, "random");
    }

    public boolean canRetry(int attemptsSoFar) {
        return attemptsSoFar < maxAttempts;
    }

    /** Full jitter: a random wait between 0 and a backoff that doubles after every failure, up to the cap. */
    public long delayAfter(int failedAttempts) {
        long backoff = Math.min(maxDelayMs, baseDelayMs << Math.min(failedAttempts - 1, 30));
        return (long) (backoff * random.getAsDouble());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'retryPolicy.ts',
          code: `class RetryPolicy {
  private readonly maxAttempts: number;
  private readonly baseDelayMs: number;
  private readonly maxDelayMs: number;
  private readonly random: () => number; // returns a number from 0 (inclusive) to 1 (exclusive)

  constructor(maxAttempts: number, baseDelayMs: number, maxDelayMs: number, random: () => number) {
    if (maxAttempts < 1 || baseDelayMs < 1 || maxDelayMs < baseDelayMs) {
      throw new RangeError('need maxAttempts >= 1 and 1 <= baseDelayMs <= maxDelayMs');
    }
    this.maxAttempts = maxAttempts;
    this.baseDelayMs = baseDelayMs;
    this.maxDelayMs = maxDelayMs;
    this.random = random;
  }

  canRetry(attemptsSoFar: number): boolean {
    return attemptsSoFar < this.maxAttempts;
  }

  /** Full jitter: a random wait between 0 and a backoff that doubles after every failure, up to the cap. */
  delayAfter(failedAttempts: number): number {
    const backoff = Math.min(this.maxDelayMs, this.baseDelayMs * 2 ** Math.min(failedAttempts - 1, 30));
    return Math.floor(backoff * this.random());
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`baseDelayMs << k` doubles the base k times: 1,000, 2,000, 4,000. The inner `Math.min(..., 30)` stops the shift from overflowing after many failures, and the outer `Math.min` applies the 8-second cap. Real code passes `ThreadLocalRandom.current()::nextDouble` as the Java `DoubleSupplier`, and `Math.random` in TypeScript.\n\nNow the offer limit. It keeps a small window per user: when it started, and how many offers went out in it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'UserRateLimiter.java',
      caption: 'At most N messages per user per window.',
      code: `public class UserRateLimiter {
    private final int limit;
    private final long windowMs;
    private final Map<String, Window> windows = new HashMap<>();

    public UserRateLimiter(int limit, long windowMs) {
        if (limit < 1 || windowMs < 1) {
            throw new IllegalArgumentException("limit and window must be positive");
        }
        this.limit = limit;
        this.windowMs = windowMs;
    }

    /** Fixed window, started by the user's first message. Records the message if it is allowed. */
    public boolean tryAcquire(String userId, long nowMs) {
        Window window = windows.get(userId);
        if (window == null || nowMs - window.startMs >= windowMs) {
            window = new Window(nowMs);
            windows.put(userId, window);
        }
        if (window.count >= limit) {
            return false;
        }
        window.count++;
        return true;
    }

    private static final class Window {
        private final long startMs;
        private int count;

        private Window(long startMs) {
            this.startMs = startMs;
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'userRateLimiter.ts',
          code: `class UserRateLimiter {
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly windows = new Map<string, { startMs: number; count: number }>();

  constructor(limit: number, windowMs: number) {
    if (limit < 1 || windowMs < 1) {
      throw new RangeError('limit and window must be positive');
    }
    this.limit = limit;
    this.windowMs = windowMs;
  }

  /** Fixed window, started by the user's first message. Records the message if it is allowed. */
  tryAcquire(userId: string, nowMs: number): boolean {
    let window = this.windows.get(userId);
    if (window === undefined || nowMs - window.startMs >= this.windowMs) {
      window = { startMs: nowMs, count: 0 };
      this.windows.set(userId, window);
    }
    if (window.count >= this.limit) {
      return false;
    }
    window.count++;
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Arjun’s first offer opens a 24-hour window with a count of 1, and the second makes it 2. The third finds the count at the limit and is refused. Once 24 hours have passed, the next offer starts a fresh window. `Window` is a private nested class, because nobody outside the limiter needs it.\n\nNow the delivery itself. It starts as `PENDING`, and a guard in every method keeps a finished delivery from ever changing again.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryStatus.java',
      caption: 'Waiting, done, or given up.',
      code: `public enum DeliveryStatus {
    PENDING, SENT, FAILED
}`,
      alternatives: [{ language: 'ts', filename: 'deliveryStatus.ts', code: `type DeliveryStatus = 'PENDING' | 'SENT' | 'FAILED';` }],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Delivery.java',
      caption: 'One message on one channel, and its history.',
      code: `public class Delivery {
    private final int id;
    private final String eventId;
    private final Message message;
    private int attempts;
    private long nextAttemptAtMs;
    private DeliveryStatus status = DeliveryStatus.PENDING;

    public Delivery(int id, String eventId, Message message) {
        this.id = id;
        this.eventId = Objects.requireNonNull(eventId, "eventId");
        this.message = Objects.requireNonNull(message, "message");
    }

    public void recordAttempt() {
        requirePending();
        attempts++;
    }

    public void markSent() {
        requirePending();
        status = DeliveryStatus.SENT;
    }

    public void scheduleRetry(long atMs) {
        requirePending();
        nextAttemptAtMs = atMs;
    }

    public void markFailed() {
        requirePending();
        status = DeliveryStatus.FAILED;
    }

    private void requirePending() {
        if (status != DeliveryStatus.PENDING) {
            throw new IllegalStateException("delivery " + id + " is already " + status);
        }
    }

    public int getId() {
        return id;
    }

    public String getEventId() {
        return eventId;
    }

    public Message getMessage() {
        return message;
    }

    public int getAttempts() {
        return attempts;
    }

    public long getNextAttemptAtMs() {
        return nextAttemptAtMs;
    }

    public DeliveryStatus getStatus() {
        return status;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'delivery.ts',
          code: `class Delivery {
  private readonly id: number;
  private readonly eventId: string;
  private readonly message: Message;
  private attempts = 0;
  private nextAttemptAtMs = 0;
  private status: DeliveryStatus = 'PENDING';

  constructor(id: number, eventId: string, message: Message) {
    this.id = id;
    this.eventId = eventId;
    this.message = message;
  }

  recordAttempt(): void {
    this.requirePending();
    this.attempts++;
  }

  markSent(): void {
    this.requirePending();
    this.status = 'SENT';
  }

  scheduleRetry(atMs: number): void {
    this.requirePending();
    this.nextAttemptAtMs = atMs;
  }

  markFailed(): void {
    this.requirePending();
    this.status = 'FAILED';
  }

  private requirePending(): void {
    if (this.status !== 'PENDING') {
      throw new Error(\`delivery \${this.id} is already \${this.status}\`);
    }
  }

  getId(): number {
    return this.id;
  }

  getEventId(): string {
    return this.eventId;
  }

  getMessage(): Message {
    return this.message;
  }

  getAttempts(): number {
    return this.attempts;
  }

  getNextAttemptAtMs(): number {
    return this.nextAttemptAtMs;
  }

  getStatus(): DeliveryStatus {
    return this.status;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A delivery is a tiny state machine ([State Diagrams](lesson:state-diagrams)) with one rule: once it leaves `PENDING`, it stays put. Without the guard, a bug could mark a message `SENT` and later `FAILED`, and the support team wouldn’t know which to believe.\n\nEverything comes together in `NotificationService`. Read `onEvent` from top to bottom: it’s the flow from the first runtime diagram, and every reason to stop comes before any message is built.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NotificationService.java',
      caption: 'From an event to deliveries, and the retries that follow.',
      code: `import java.util.Comparator;
import java.util.HashSet;
import java.util.Set;
import java.util.function.Consumer;
import java.util.function.LongSupplier;

public class NotificationService implements EventSubscriber {
    private final TemplateStore templates;
    private final RetryPolicy retryPolicy;
    private final UserRateLimiter promoLimiter;
    private final LongSupplier clock;
    private final Consumer<String> output;
    private final Map<String, Recipient> recipients = new HashMap<>();
    private final Map<Channel, ChannelSender> senders = new EnumMap<>(Channel.class);
    private final Set<String> seenEventIds = new HashSet<>();
    private final List<Delivery> deliveries = new ArrayList<>();
    private final List<Delivery> retryQueue = new ArrayList<>();
    private int nextDeliveryId = 1;

    public NotificationService(TemplateStore templates, RetryPolicy retryPolicy,
                               UserRateLimiter promoLimiter, LongSupplier clock, Consumer<String> output) {
        this.templates = Objects.requireNonNull(templates, "templates");
        this.retryPolicy = Objects.requireNonNull(retryPolicy, "retryPolicy");
        this.promoLimiter = Objects.requireNonNull(promoLimiter, "promoLimiter");
        this.clock = Objects.requireNonNull(clock, "clock");
        this.output = Objects.requireNonNull(output, "output");
    }

    public void registerRecipient(Recipient recipient) {
        recipients.put(recipient.getUserId(), recipient);
    }

    public void registerSender(Channel channel, ChannelSender sender) {
        senders.put(channel, Objects.requireNonNull(sender, "sender"));
    }

    @Override
    public void onEvent(AppEvent event) {
        if (!seenEventIds.add(event.id())) {
            log(event.id() + " seen before, ignored");
            return;
        }
        Recipient recipient = recipients.get(event.userId());
        if (recipient == null) {
            log(event.id() + " is for unknown user " + event.userId() + ", dropped");
            return;
        }
        List<Channel> channels = new ArrayList<>();
        for (Channel channel : recipient.getChannels(event.category())) {
            if (senders.containsKey(channel) && templates.has(event.type(), channel)) {
                channels.add(channel);
            }
        }
        if (channels.isEmpty()) {
            log(event.id() + " " + event.type() + " for " + recipient.getName() + ": no channel to use, skipped");
            return;
        }
        if (event.category() == Category.PROMOTIONAL
                && !promoLimiter.tryAcquire(recipient.getUserId(), clock.getAsLong())) {
            log(event.id() + " " + event.type() + " for " + recipient.getName() + ": over the daily limit, skipped");
            return;
        }
        log(event.id() + " " + event.type() + " for " + recipient.getName() + " via " + channels);
        Map<String, String> values = new HashMap<>(event.data());
        values.put("name", recipient.getName());
        for (Channel channel : channels) {
            String text = templates.render(event.type(), channel, values);
            Message message = new Message(channel, recipient.addressFor(channel), text);
            Delivery delivery = new Delivery(nextDeliveryId++, event.id(), message);
            deliveries.add(delivery);
            attempt(delivery);
        }
    }

    /** Sends every retry whose time has come. A timer calls this every few hundred milliseconds. */
    public void processDueRetries() {
        long now = clock.getAsLong();
        List<Delivery> due = new ArrayList<>();
        for (Delivery delivery : retryQueue) {
            if (delivery.getNextAttemptAtMs() <= now) {
                due.add(delivery);
            }
        }
        retryQueue.removeAll(due);
        due.sort(Comparator.comparingLong(Delivery::getNextAttemptAtMs).thenComparingInt(Delivery::getId));
        for (Delivery delivery : due) {
            attempt(delivery);
        }
    }

    public List<Delivery> getDeliveries() {
        return List.copyOf(deliveries);
    }

    private void attempt(Delivery delivery) {
        Message message = delivery.getMessage();
        delivery.recordAttempt();
        try {
            senders.get(message.channel()).send(message);
            delivery.markSent();
        } catch (DeliveryException e) {
            String failure = "d" + delivery.getId() + " " + message.channel() + " attempt "
                    + delivery.getAttempts() + " failed (" + e.getMessage() + ")";
            if (retryPolicy.canRetry(delivery.getAttempts())) {
                long retryAt = clock.getAsLong() + retryPolicy.delayAfter(delivery.getAttempts());
                delivery.scheduleRetry(retryAt);
                retryQueue.add(delivery);
                log(failure + ", next try at " + retryAt + " ms");
            } else {
                delivery.markFailed();
                log(failure + ", giving up");
            }
        }
    }

    private void log(String line) {
        output.accept("[" + clock.getAsLong() + " ms] " + line);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'notificationService.ts',
          code: `class NotificationService implements EventSubscriber {
  private readonly templates: TemplateStore;
  private readonly retryPolicy: RetryPolicy;
  private readonly promoLimiter: UserRateLimiter;
  private readonly clock: () => number;
  private readonly output: (line: string) => void;
  private readonly recipients = new Map<string, Recipient>();
  private readonly senders = new Map<Channel, ChannelSender>();
  private readonly seenEventIds = new Set<string>();
  private readonly deliveries: Delivery[] = [];
  private retryQueue: Delivery[] = [];
  private nextDeliveryId = 1;

  constructor(templates: TemplateStore, retryPolicy: RetryPolicy, promoLimiter: UserRateLimiter,
              clock: () => number, output: (line: string) => void) {
    this.templates = templates;
    this.retryPolicy = retryPolicy;
    this.promoLimiter = promoLimiter;
    this.clock = clock;
    this.output = output;
  }

  registerRecipient(recipient: Recipient): void {
    this.recipients.set(recipient.getUserId(), recipient);
  }

  registerSender(channel: Channel, sender: ChannelSender): void {
    this.senders.set(channel, sender);
  }

  onEvent(event: AppEvent): void {
    if (this.seenEventIds.has(event.id)) {
      this.log(\`\${event.id} seen before, ignored\`);
      return;
    }
    this.seenEventIds.add(event.id);
    const recipient = this.recipients.get(event.userId);
    if (recipient === undefined) {
      this.log(\`\${event.id} is for unknown user \${event.userId}, dropped\`);
      return;
    }
    const channels = recipient.getChannels(event.category)
      .filter((channel) => this.senders.has(channel) && this.templates.has(event.type, channel));
    if (channels.length === 0) {
      this.log(\`\${event.id} \${event.type} for \${recipient.getName()}: no channel to use, skipped\`);
      return;
    }
    if (event.category === 'PROMOTIONAL'
      && !this.promoLimiter.tryAcquire(recipient.getUserId(), this.clock())) {
      this.log(\`\${event.id} \${event.type} for \${recipient.getName()}: over the daily limit, skipped\`);
      return;
    }
    this.log(\`\${event.id} \${event.type} for \${recipient.getName()} via [\${channels.join(', ')}]\`);
    const values = { ...event.data, name: recipient.getName() };
    for (const channel of channels) {
      const text = this.templates.render(event.type, channel, values);
      const message = new Message(channel, recipient.addressFor(channel), text);
      const delivery = new Delivery(this.nextDeliveryId++, event.id, message);
      this.deliveries.push(delivery);
      this.attempt(delivery);
    }
  }

  /** Sends every retry whose time has come. A timer calls this every few hundred milliseconds. */
  processDueRetries(): void {
    const now = this.clock();
    const due = this.retryQueue.filter((delivery) => delivery.getNextAttemptAtMs() <= now);
    this.retryQueue = this.retryQueue.filter((delivery) => delivery.getNextAttemptAtMs() > now);
    due.sort((a, b) => a.getNextAttemptAtMs() - b.getNextAttemptAtMs() || a.getId() - b.getId());
    for (const delivery of due) {
      this.attempt(delivery);
    }
  }

  getDeliveries(): readonly Delivery[] {
    return [...this.deliveries];
  }

  private attempt(delivery: Delivery): void {
    const message = delivery.getMessage();
    delivery.recordAttempt();
    const sender = this.senders.get(message.channel);
    if (sender === undefined) {
      throw new Error(\`no sender for \${message.channel}\`);
    }
    try {
      sender.send(message);
      delivery.markSent();
    } catch (e) {
      if (!(e instanceof DeliveryException)) {
        throw e;
      }
      const failure = \`d\${delivery.getId()} \${message.channel} attempt \${delivery.getAttempts()} failed (\${e.message})\`;
      if (this.retryPolicy.canRetry(delivery.getAttempts())) {
        const retryAt = this.clock() + this.retryPolicy.delayAfter(delivery.getAttempts());
        delivery.scheduleRetry(retryAt);
        this.retryQueue.push(delivery);
        this.log(\`\${failure}, next try at \${retryAt} ms\`);
      } else {
        delivery.markFailed();
        this.log(\`\${failure}, giving up\`);
      }
    }
  }

  private log(line: string): void {
    this.output(\`[\${this.clock()} ms] \${line}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`onEvent` stops early for four reasons: a repeated event, an unknown user, no usable channel, or an offer over the limit. Only then does it build messages, one delivery per channel, each with its own first attempt.\n\n`attempt` catches only `DeliveryException`, asks the policy, and either queues the delivery with a time or marks it failed. TypeScript can’t catch by type, so it checks `instanceof` and rethrows anything else.',
    },
    {
      kind: 'text',
      text: 'Now the demo: the opening story with a flaky WhatsApp provider and a duplicate publish, then three offers for Arjun and an OTP. An `AtomicLong` serves as a fake clock that we move to 500 ms and 1,500 ms by hand.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Neha’s order, Arjun’s offers and an OTP.',
      code: `import java.util.concurrent.atomic.AtomicLong;

public class Main {
    public static void main(String[] args) {
        AtomicLong now = new AtomicLong(0);  // a fake clock, in milliseconds

        TemplateStore templates = new TemplateStore();
        templates.add("ORDER_SHIPPED", Channel.WHATSAPP, "Hi {name}, your {item} (order {orderId}) is on its way.");
        templates.add("ORDER_SHIPPED", Channel.PUSH, "Your {item} is on its way");
        templates.add("OTP", Channel.SMS, "{otp} is your login OTP. Do not share it with anyone.");
        templates.add("SALE", Channel.EMAIL, "Hi {name}, this weekend only: {offer}");
        templates.add("SALE", Channel.PUSH, "Offer: {offer}");

        RetryPolicy retries = new RetryPolicy(4, 1000, 8000, () -> 0.5);  // fixed "random" for repeatable output
        UserRateLimiter offersPerDay = new UserRateLimiter(2, 24 * 60 * 60 * 1000L);
        NotificationService notifier = new NotificationService(templates, retries, offersPerDay, now::get, System.out::println);

        FakeSender whatsapp = new FakeSender();
        notifier.registerSender(Channel.WHATSAPP, whatsapp);
        notifier.registerSender(Channel.SMS, new FakeSender());
        notifier.registerSender(Channel.EMAIL, new FakeSender());
        notifier.registerSender(Channel.PUSH, new FakeSender());

        Recipient neha = new Recipient("u1", "Neha", "98765 43210", "neha@example.com");
        neha.setChannels(Category.TRANSACTIONAL, List.of(Channel.WHATSAPP, Channel.PUSH));
        Recipient arjun = new Recipient("u2", "Arjun", "91234 56789", "arjun@example.com");
        arjun.setChannels(Category.TRANSACTIONAL, List.of(Channel.SMS));
        arjun.setChannels(Category.PROMOTIONAL, List.of(Channel.EMAIL, Channel.PUSH));
        notifier.registerRecipient(neha);
        notifier.registerRecipient(arjun);

        EventBus events = new EventBus();
        events.subscribe(notifier);

        whatsapp.failNext(2);
        AppEvent shipped = new AppEvent("e1", "ORDER_SHIPPED", Category.TRANSACTIONAL, "u1",
                Map.of("orderId", "OD-1042", "item", "pressure cooker"));
        events.publish(shipped);
        events.publish(shipped);  // the same event arrives twice

        List<String> offers = List.of("flat ₹100 off above ₹999", "free delivery", "20% off on kitchenware");
        for (int i = 0; i < offers.size(); i++) {
            events.publish(new AppEvent("e" + (i + 2), "SALE", Category.PROMOTIONAL, "u2", Map.of("offer", offers.get(i))));
        }
        events.publish(new AppEvent("e5", "OTP", Category.TRANSACTIONAL, "u2", Map.of("otp", "482913")));

        now.set(500);
        notifier.processDueRetries();
        now.set(1500);
        notifier.processDueRetries();

        System.out.println("Deliveries:");
        for (Delivery d : notifier.getDeliveries()) {
            System.out.println("  d" + d.getId() + " " + d.getMessage().channel() + " " + d.getStatus()
                    + " after " + d.getAttempts() + " attempt(s)");
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `let now = 0; // a fake clock, in milliseconds

const templates = new TemplateStore();
templates.add('ORDER_SHIPPED', 'WHATSAPP', 'Hi {name}, your {item} (order {orderId}) is on its way.');
templates.add('ORDER_SHIPPED', 'PUSH', 'Your {item} is on its way');
templates.add('OTP', 'SMS', '{otp} is your login OTP. Do not share it with anyone.');
templates.add('SALE', 'EMAIL', 'Hi {name}, this weekend only: {offer}');
templates.add('SALE', 'PUSH', 'Offer: {offer}');

const retries = new RetryPolicy(4, 1000, 8000, () => 0.5); // fixed "random" for repeatable output
const offersPerDay = new UserRateLimiter(2, 24 * 60 * 60 * 1000);
const notifier = new NotificationService(templates, retries, offersPerDay, () => now, (line) => console.log(line));

const whatsapp = new FakeSender();
notifier.registerSender('WHATSAPP', whatsapp);
notifier.registerSender('SMS', new FakeSender());
notifier.registerSender('EMAIL', new FakeSender());
notifier.registerSender('PUSH', new FakeSender());

const neha = new Recipient('u1', 'Neha', '98765 43210', 'neha@example.com');
neha.setChannels('TRANSACTIONAL', ['WHATSAPP', 'PUSH']);
const arjun = new Recipient('u2', 'Arjun', '91234 56789', 'arjun@example.com');
arjun.setChannels('TRANSACTIONAL', ['SMS']);
arjun.setChannels('PROMOTIONAL', ['EMAIL', 'PUSH']);
notifier.registerRecipient(neha);
notifier.registerRecipient(arjun);

const events = new EventBus();
events.subscribe(notifier);

whatsapp.failNext(2);
const shipped = new AppEvent('e1', 'ORDER_SHIPPED', 'TRANSACTIONAL', 'u1', { orderId: 'OD-1042', item: 'pressure cooker' });
events.publish(shipped);
events.publish(shipped); // the same event arrives twice

const offers = ['flat ₹100 off above ₹999', 'free delivery', '20% off on kitchenware'];
offers.forEach((offer, i) => {
  events.publish(new AppEvent(\`e\${i + 2}\`, 'SALE', 'PROMOTIONAL', 'u2', { offer }));
});
events.publish(new AppEvent('e5', 'OTP', 'TRANSACTIONAL', 'u2', { otp: '482913' }));

now = 500;
notifier.processDueRetries();
now = 1500;
notifier.processDueRetries();

console.log('Deliveries:');
for (const d of notifier.getDeliveries()) {
  console.log(\`  d\${d.getId()} \${d.getMessage().channel} \${d.getStatus()} after \${d.getAttempts()} attempt(s)\`);
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Output (the same from the Java and TypeScript versions).',
      code: `[0 ms] e1 ORDER_SHIPPED for Neha via [WHATSAPP, PUSH]
[0 ms] d1 WHATSAPP attempt 1 failed (WHATSAPP provider timed out), next try at 500 ms
  PUSH to app:u1: Your pressure cooker is on its way
[0 ms] e1 seen before, ignored
[0 ms] e2 SALE for Arjun via [EMAIL, PUSH]
  EMAIL to arjun@example.com: Hi Arjun, this weekend only: flat ₹100 off above ₹999
  PUSH to app:u2: Offer: flat ₹100 off above ₹999
[0 ms] e3 SALE for Arjun via [EMAIL, PUSH]
  EMAIL to arjun@example.com: Hi Arjun, this weekend only: free delivery
  PUSH to app:u2: Offer: free delivery
[0 ms] e4 SALE for Arjun: over the daily limit, skipped
[0 ms] e5 OTP for Arjun via [SMS]
  SMS to 91234 56789: 482913 is your login OTP. Do not share it with anyone.
[500 ms] d1 WHATSAPP attempt 2 failed (WHATSAPP provider timed out), next try at 1500 ms
  WHATSAPP to 98765 43210: Hi Neha, your pressure cooker (order OD-1042) is on its way.
Deliveries:
  d1 WHATSAPP SENT after 3 attempt(s)
  d2 PUSH SENT after 1 attempt(s)
  d3 EMAIL SENT after 1 attempt(s)
  d4 PUSH SENT after 1 attempt(s)
  d5 EMAIL SENT after 1 attempt(s)
  d6 PUSH SENT after 1 attempt(s)
  d7 SMS SENT after 1 attempt(s)`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Follow Neha first. WhatsApp failed at 0 ms, but her push notification went out straight away, and the repeated `e1` was ignored. WhatsApp failed again at 500 ms and worked at 1,500 ms: one message, after 3 attempts.\n\nArjun’s first two offers went out on email and push. The third hit the daily limit, yet his OTP went out a moment later, because the limit counts only offers. Every complaint from the opening has a line here that answers it: **one event, one message per chosen channel, retried until it lands or the policy says stop.**',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      columns: ['Decision', 'Principle or pattern', 'Why'],
      rows: [
        ['Business code publishes events, never messages', '[Observer](lesson:observer); low coupling', 'Shipping, refunds and logins know nothing about channels.'],
        ['One `ChannelSender` per channel', '[Strategy](lesson:strategy)-like swapping; [Dependency Inversion](lesson:dependency-inversion)', 'A new provider is one new class. Tests use `FakeSender`.'],
        ['Wording in templates, not code', 'Separate what changes often', 'Copy changes without a release.'],
        ['One `Delivery` per channel', 'Model what fails independently', 'WhatsApp can fail while push succeeds.'],
        ['Retries scheduled, not slept', 'Don’t block a thread on waiting', 'One thread looks after thousands of retries.'],
        ['Randomness and time passed in', '[Designing for Testability](lesson:designing-for-testability)', 'Repeatable demo and tests.'],
        ['Duplicate check before the rate limit', 'Count only real messages', 'A repeat never uses up a daily allowance.'],
      ],
    },
    {
      kind: 'text',
      text: 'Two alternatives come up often. One gives `Recipient` a single preferred channel. It’s simpler, but people really do want order updates on WhatsApp and offers only by email, and one field can’t say that.\n\nThe other makes each sender retry by itself, in a loop with `Thread.sleep`. That blocks a thread for seconds and repeats the retry logic in every sender. One service with one policy means one place to change it. Notification kinds and channels also make a good example of the [Bridge](lesson:bridge) pattern, which stops the two lists from multiplying into one class per pair.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'In the demo, one thread does everything. A real service has many worker threads, and three pieces of shared state need care. The seen-ids set must make "check and add" one step: `ConcurrentHashMap.newKeySet()` gives a thread-safe set whose `add` still returns `false` for a duplicate. The rate limiter’s windows need the same care (`ConcurrentHashMap.compute`). The retry queue fits Java’s `DelayQueue`, "an unbounded blocking queue of Delayed elements" in its documentation’s words.\n\nThe bigger issue is the event bus. Ours calls subscribers directly, so a slow SMS provider would slow down the order service too. A real system puts a message queue in between: the order service writes an event and returns at once, and notification workers read at their own pace ([Message Queues](lesson:system-design/message-queues)).',
    },
    {
      kind: 'text',
      text: 'One honest limit remains. A provider can accept a message, deliver it, and then time out before telling us. We see a failure and retry, so the person gets the message twice. Retries give *at least once* delivery, never *exactly once*. If a provider’s API accepts an idempotency key, sending one lets the provider drop the repeat itself; otherwise the best we can do is keep that window small.',
    },
    {
      kind: 'table',
      columns: ['Edge case', 'What the design does'],
      rows: [
        ['The same event published twice', 'The second is ignored: its id is already in the seen set.'],
        ['A provider keeps failing', 'After the 4th attempt, the delivery is marked `FAILED` and logged.'],
        ['A channel with no template for this event', 'That channel is left out; the others still send.'],
        ['A template blank with no value', '`render` throws. No half-filled message goes out.'],
        ['A third offer in one day', 'Skipped by the rate limiter. An OTP right after it still goes out.'],
      ],
    },
    {
      kind: 'think',
      question: 'An OTP is valid for 5 minutes. With the demo’s retry policy, could an OTP SMS arrive after it has expired? What would you change?',
      answer: 'Not with this policy: the waits are under 1, 2 and 4 seconds, so the last of 4 attempts happens within 7 seconds. But a policy with 8 attempts and a 30-second cap could retry for minutes, and a late OTP is useless. The fix is an expiry time on each delivery, taken from the event: 5 minutes for an OTP, a day for an offer. `attempt` checks it first and marks the delivery `FAILED` once it has passed.',
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**Quiet hours.** Add a quiet-hours window to `Recipient`. An offer that falls inside it is scheduled for the morning on the same retry queue. OTPs ignore quiet hours.',
        '**A fallback channel.** When an order update’s WhatsApp delivery is marked `FAILED`, create a new delivery on the next channel in the person’s list, which is already in preference order.',
        '**A daily digest.** Instead of ten "price dropped" messages, hold matching events in a per-user buffer and publish one summary event at 8 pm.',
        '**Many languages.** Add a language code to the template key, such as `ORDER_SHIPPED/WHATSAPP/hi`, and store the person’s language in `Recipient`.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'WhatsApp message templates',
      text: 'Templates aren’t only a design choice. Meta’s WhatsApp Business Platform documentation says that templates "must have a status of `APPROVED` before they can be sent in template messages". It also says template messages are the only kind a business can send to a WhatsApp user outside a customer service window. A real `TemplateStore` for WhatsApp would track which templates have been approved.',
    },
    {
      kind: 'text',
      text: 'Every extension lands in one or two classes, and the order service never changes. **The code where something happens publishes an event; one service decides who hears about it, how, and when.**',
    },
  ],
  takeaways: [
    'Business code publishes events and never sends messages. One notification service decides who is told, how and when.',
    'Put each channel behind a `ChannelSender` interface, keep wording in templates, and store chosen channels per category.',
    'Track one `Delivery` per channel, so one failing channel never hides or delays another.',
    'Retry with exponential backoff and full jitter, up to a fixed number of attempts, and schedule retries instead of sleeping.',
    'Ignore repeated events by id first, and rate-limit offers but never OTPs or order updates.',
  ],
  explainIt:
    'The order service only publishes events such as `ORDER_SHIPPED` on a bus. A `NotificationService` subscribes, ignores event ids it has already handled, looks up the person’s chosen channels for that category, and fills one template per channel. Each message becomes a `Delivery` with its own attempts and status, sent through a `ChannelSender` for its channel. A failure throws `DeliveryException`, and a `RetryPolicy` with exponential backoff, full jitter and a maximum number of attempts schedules the retry instead of sleeping. Offers pass through a per-user rate limiter; OTPs never do. In production I’d put a message queue between publishers and workers, keep seen ids in a shared store, and accept that retries give at-least-once delivery.',
  references: [
    {
      title: 'Timeouts, retries, and backoff with jitter',
      url: 'https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter',
      source: 'Amazon Builders’ Library',
      note: 'How Amazon limits retries, backs off and adds jitter in real services. Intermediate.',
    },
    {
      title: 'Template fundamentals',
      url: 'https://developers.facebook.com/docs/whatsapp/business-management-api/message-templates',
      source: 'Meta for Developers (WhatsApp Business Platform)',
      note: 'How message templates work on WhatsApp, including approval before sending.',
    },
    {
      title: 'Observer',
      url: 'https://refactoring.guru/design-patterns/observer',
      source: 'Refactoring.Guru',
      note: 'The pattern behind the event bus and its subscribers, with diagrams.',
    },
    {
      title: 'DelayQueue (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/DelayQueue.html',
      source: 'Oracle Java SE 21 API documentation',
      note: 'A JDK queue whose elements become eligible for removal once their delay has expired, a natural home for retries.',
    },
  ],
});
