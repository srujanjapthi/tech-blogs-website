import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: one class per pair ---------- */

function pair(id: string, label: string, x: number, y: number, hidden: boolean, info: string): DiagramNode {
  return { id, label, kind: 'class', x, y, members: [], hidden, info };
}

const COL_OTP = 155;
const COL_UPDATE = 400;
const COL_OFFER = 645;
const ROW_SMS = 100;
const ROW_EMAIL = 165;
const ROW_WHATSAPP = 230;
const ROW_PUSH = 295;

const explosionNodes: DiagramNode[] = [
  pair('so', 'SmsOtp', COL_OTP, ROW_SMS, false, '**SmsOtp**: the OTP wording plus the SMS delivery code, in one class.'),
  pair('eo', 'EmailOtp', COL_OTP, ROW_EMAIL, false, '**EmailOtp**: the same OTP wording again, plus the email delivery code.'),
  pair('su', 'SmsOrderUpdate', COL_UPDATE, ROW_SMS, true, '**SmsOrderUpdate**: order update wording plus a second copy of the SMS code.'),
  pair('eu', 'EmailOrderUpdate', COL_UPDATE, ROW_EMAIL, true, '**EmailOrderUpdate**: order update wording plus a second copy of the email code.'),
  pair('sf', 'SmsOffer', COL_OFFER, ROW_SMS, true, '**SmsOffer**: one new kind forces one new class per channel.'),
  pair('ef', 'EmailOffer', COL_OFFER, ROW_EMAIL, true, '**EmailOffer**: the offer wording, written a second time.'),
  pair('wo', 'WhatsAppOtp', COL_OTP, ROW_WHATSAPP, true, '**WhatsAppOtp**: one new channel forces one new class per kind.'),
  pair('wu', 'WhatsAppOrderUpdate', COL_UPDATE, ROW_WHATSAPP, true, '**WhatsAppOrderUpdate**: the WhatsApp code, written a second time.'),
  pair('wf', 'WhatsAppOffer', COL_OFFER, ROW_WHATSAPP, true, '**WhatsAppOffer**: the WhatsApp code, written a third time.'),
  pair('po', 'PushOtp', COL_OTP, ROW_PUSH, true, '**PushOtp**: the OTP wording, now in four classes.'),
  pair('pu', 'PushOrderUpdate', COL_UPDATE, ROW_PUSH, true, '**PushOrderUpdate**: the order update wording, now in four classes.'),
  pair('pf', 'PushOffer', COL_OFFER, ROW_PUSH, true, '**PushOffer**: the twelfth class for three kinds and four channels.'),
];

/* ---------- Diagram 2: the structure, built up ---------- */

const cNotification: DiagramNode = {
  id: 'notification',
  label: 'Notification',
  kind: 'class',
  stereotype: 'abstract',
  x: 190,
  y: 85,
  members: ['# channel: Channel', '---', '+ abstract send(to: String): void'],
  info: '**Notification** is the abstraction: the side the rest of the app talks to. It keeps a reference to a `Channel` and leaves `send` to its subclasses.',
};

const cOtp: DiagramNode = {
  id: 'otp',
  label: 'Otp',
  kind: 'class',
  x: 75,
  y: 315,
  members: ['- code: String'],
  hidden: true,
  info: '**Otp** is a refined abstraction. It knows the words of a login code message and nothing about SMS or email.',
};

const cUpdate: DiagramNode = {
  id: 'update',
  label: 'OrderUpdate',
  kind: 'class',
  x: 222,
  y: 315,
  members: ['- orderId: String', '- minutesAway: int'],
  hidden: true,
  info: '**OrderUpdate** is a refined abstraction. It picks its sentence from how far away the rider is, then hands it to the channel.',
};

const cOffer: DiagramNode = {
  id: 'offer',
  label: 'Offer',
  kind: 'class',
  x: 390,
  y: 315,
  members: ['- discountPaise: long', '- minOrderPaise: long'],
  hidden: true,
  info: '**Offer**, added later. It needed no change to any channel.',
};

const cChannel: DiagramNode = {
  id: 'channel',
  label: 'Channel',
  kind: 'class',
  stereotype: 'interface',
  x: 590,
  y: 85,
  members: ['+ deliver(to: String, title: String, body: String): void'],
  hidden: true,
  info: '**Channel** is the implementation interface. It offers one basic operation that every channel can provide: deliver a title and a body to an address.',
};

const cSms: DiagramNode = {
  id: 'sms',
  label: 'SmsChannel',
  kind: 'class',
  x: 520,
  y: 230,
  members: [],
  hidden: true,
  info: '**SmsChannel** sends text messages. An SMS has no title field, so it joins the title and the body into one line.',
};

const cEmail: DiagramNode = {
  id: 'email',
  label: 'EmailChannel',
  kind: 'class',
  x: 700,
  y: 230,
  members: ['- fromAddress: String'],
  hidden: true,
  info: '**EmailChannel** sends emails. The title becomes the subject, and its one field is the address the email comes from.',
};

const cWhatsApp: DiagramNode = {
  id: 'whatsapp',
  label: 'WhatsAppChannel',
  kind: 'class',
  x: 610,
  y: 345,
  members: [],
  hidden: true,
  info: '**WhatsAppChannel** sends WhatsApp messages. It wraps the title in asterisks, so WhatsApp shows it in bold. No notification class changed when it was added.',
};

/* ---------- Diagram 3: two notifications, one channel, at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 80,
  y: 190,
  w: 130,
  info: 'The code that created the notifications and the channel, and now asks each notification to send itself.',
};

const rOtp: DiagramNode = {
  id: 'otp',
  label: 'otp: Otp',
  kind: 'object',
  x: 310,
  y: 95,
  w: 165,
  info: 'Ravi’s login code, 482913. Its `channel` field points to the SMS channel.',
};

const rUpdate: DiagramNode = {
  id: 'update',
  label: 'update: OrderUpdate',
  kind: 'object',
  x: 310,
  y: 285,
  w: 200,
  info: 'An update for order A-1001, with the rider 12 minutes away. Its `channel` field points to the same SMS channel.',
};

const rSms: DiagramNode = {
  id: 'sms',
  label: 'sms: SmsChannel',
  kind: 'object',
  x: 640,
  y: 190,
  w: 190,
  info: 'One `SmsChannel`, shared by both notifications. It knows how to pack a text message, and nothing about OTPs or orders.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Ravi taps Log in on his food app, and an SMS brings him a six-digit OTP. That evening, a message says his dinner is twelve minutes away. On Sunday, an email offers him ₹100 off his next order.\n\nBehind those moments sit two separate questions. *What kind of message is it?* An OTP, an order update or an offer. *Which channel carries it?* SMS, WhatsApp, email or a push notification. Neha builds this part of the app, and her first design answers both with one class tree. Let’s watch it grow.',
    },
    {
      kind: 'text',
      text: 'Her first two classes send an OTP: one by SMS and one by email. Here they are side by side, so you can compare them line by line.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsOtp.java',
      caption: 'The first version: two classes that differ only in how they deliver.',
      code: `public class SmsOtp {
    private final String code;

    public SmsOtp(String code) {
        this.code = code;
    }

    public void send(String phone) {
        System.out.println("SMS to " + phone);
        System.out.println("  Login code: " + code + " is your OTP. Do not share it.");
    }
}

class EmailOtp {
    private final String code;
    private final String fromAddress;

    public EmailOtp(String code, String fromAddress) {
        this.code = code;
        this.fromAddress = fromAddress;
    }

    public void send(String email) {
        System.out.println("Email to " + email);
        System.out.println("  From: " + fromAddress);
        System.out.println("  Subject: Login code");
        System.out.println("  " + code + " is your OTP. Do not share it.");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'smsOtp.ts',
          code: `class SmsOtp {
  private readonly code: string;

  constructor(code: string) {
    this.code = code;
  }

  send(phone: string): void {
    console.log(\`SMS to \${phone}\`);
    console.log(\`  Login code: \${this.code} is your OTP. Do not share it.\`);
  }
}

class EmailOtp {
  private readonly code: string;
  private readonly fromAddress: string;

  constructor(code: string, fromAddress: string) {
    this.code = code;
    this.fromAddress = fromAddress;
  }

  send(email: string): void {
    console.log(\`Email to \${email}\`);
    console.log(\`  From: \${this.fromAddress}\`);
    console.log('  Subject: Login code');
    console.log(\`  \${this.code} is your OTP. Do not share it.\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Both classes store the same OTP and write the same words. Only the delivery differs: the SMS puts everything on one line, and the email adds a subject and a From line, which needs a setting of its own.\n\nHarmless with two classes. Now the app grows.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One class for every kind and every channel',
        width: 800,
        height: 370,
        nodes: explosionNodes,
        groups: [
          { id: 'g-otp', label: 'OTP', x: 45, y: 45, w: 220, h: 300 },
          { id: 'g-update', label: 'Order updates', x: 290, y: 45, w: 220, h: 300, hidden: true },
          { id: 'g-offer', label: 'Offers', x: 535, y: 45, w: 220, h: 300, hidden: true },
        ],
        steps: [
          {
            title: 'OTPs, sent two ways',
            caption: 'One kind of message and two channels need two classes: `SmsOtp` and `EmailOtp`.',
            focus: ['so', 'eo'],
            inspect: [{ label: 'Classes', content: '1 kind x 2 channels = 2', language: 'text' }],
          },
          {
            title: 'Add order updates',
            caption: 'Order updates need a class for each channel too. Two kinds and two channels make four classes.',
            show: ['g-update', 'su', 'eu'],
            focus: ['su', 'eu'],
            inspect: [{ label: 'Classes', content: '2 kinds x 2 channels = 4', language: 'text' }],
          },
          {
            title: 'The same code in two places',
            caption: 'Each column repeats one kind’s wording, and each row repeats one channel’s delivery code. When the security team asks to change the OTP text, Neha must edit every OTP class.',
            focus: ['so', 'eo', 'su', 'eu'],
            nodeState: {
              so: { tone: 'warn', badge: 'OTP wording' },
              eo: { tone: 'warn', badge: 'OTP wording' },
            },
          },
          {
            title: 'Add offers',
            caption: 'One new kind of message means one new class for every channel that exists.',
            show: ['g-offer', 'sf', 'ef'],
            focus: ['sf', 'ef'],
            inspect: [{ label: 'Classes', content: '3 kinds x 2 channels = 6', language: 'text' }],
          },
          {
            title: 'Add WhatsApp',
            caption: 'One new channel means one new class for every kind that exists.',
            show: ['wo', 'wu', 'wf'],
            focus: ['wo', 'wu', 'wf'],
            inspect: [{ label: 'Classes', content: '3 kinds x 3 channels = 9', language: 'text' }],
          },
          {
            title: 'Add push notifications',
            caption: 'Push needs three more classes. The app now has twelve classes for three kinds and four channels.',
            show: ['po', 'pu', 'pf'],
            focus: ['po', 'pu', 'pf'],
            inspect: [{ label: 'Classes', content: '3 kinds x 4 channels = 12', language: 'text' }],
          },
          {
            title: 'Growth by multiplication',
            caption: 'The number of classes is the number of kinds times the number of channels. Six kinds and five channels would need thirty classes. Two ideas that could change separately have been welded together.',
            focus: ['so', 'eo', 'wo', 'po', 'su', 'eu', 'wu', 'pu', 'sf', 'ef', 'wf', 'pf'],
            inspect: [{ label: 'Classes needed', content: 'kinds x channels\n6 kinds, 5 channels = 30 classes', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A shared base class would not help: the pair classes would still multiply under it. One class tree is trying to vary in two directions at once.\n\nSo give each question its own tree. One for *what to say*: OTP, order update, offer. One for *how to send it*: SMS, email, WhatsApp, push. Each notification holds a reference to a channel and hands it the finished words. Three kinds and four channels become seven classes, not twelve.\n\nThis idea has a name: the **Bridge** pattern, and that reference is the bridge. The *Design Patterns* book (1994) states the intent as decoupling an abstraction from its implementation so that the two can vary independently.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Letters and the post',
      text: 'Meera has three things to send this week: a wedding invitation, a rent receipt and a birthday card for her nephew in Kochi. Any of them can go by post, by courier, or with a friend who is travelling.\n\nThe courier does not care what the envelope holds, and Meera writes no special courier version of her invitation. The two sides agree on one thing only: an envelope with an address. Any letter fits in one, and every service carries them.',
    },
    {
      kind: 'table',
      caption: 'Every part of the post has a partner in the design.',
      columns: ['Sending a letter', 'In the pattern', 'In the app'],
      rows: [
        ['An invitation, a receipt, a card', 'The **abstraction** and its kinds', '`Notification`: `Otp`, `OrderUpdate`, `Offer`'],
        ['Post, courier, a travelling friend', 'The **implementations**', '`SmsChannel`, `EmailChannel`, `WhatsAppChannel`'],
        ['An envelope with an address', 'The **implementation interface**', '`Channel.deliver(to, title, body)`'],
        ['Handing a letter to one service', 'The **bridge**: one reference', 'The `channel` field'],
        ['A new courier company', 'A new implementation', 'One `PushChannel` class'],
        ['A new kind of card', 'A new refined abstraction', 'One `Offer` class'],
      ],
    },
    {
      kind: 'text',
      text: 'The letter never knows the courier. **What you say and how it travels change separately, joined by one reference.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Abstraction', meaning: 'In Bridge, the side the rest of the code uses: here, `Notification`. It hands the low-level work to an implementation object. This is a role in the pattern, not the same thing as a Java abstract class.' },
        { term: 'Refined abstraction', meaning: 'A subclass of the abstraction, such as `Otp` or `OrderUpdate`.' },
        { term: 'Implementation', meaning: 'The interface for the low-level work, which the abstraction calls: here, `Channel`. Also called the implementor.' },
        { term: 'Concrete implementation', meaning: 'A class that implements that interface for one platform or medium, such as `SmsChannel`.' },
        { term: 'Bridge', meaning: 'The reference from the abstraction to the implementation. Either side can change without the other.' },
      ],
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'Here is the shape of the design. The kinds and channels below each fill in one method; their boxes show only their fields.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two class trees, joined by one reference',
        width: 800,
        height: 400,
        nodes: [cNotification, cOtp, cUpdate, cOffer, cChannel, cSms, cEmail, cWhatsApp],
        edges: [
          { id: 'otp-notification', from: 'otp', to: 'notification', relation: 'inherits', hidden: true },
          { id: 'update-notification', from: 'update', to: 'notification', relation: 'inherits', hidden: true },
          { id: 'offer-notification', from: 'offer', to: 'notification', relation: 'inherits', hidden: true },
          { id: 'sms-channel', from: 'sms', to: 'channel', relation: 'implements', hidden: true },
          { id: 'email-channel', from: 'email', to: 'channel', relation: 'implements', hidden: true },
          { id: 'whatsapp-channel', from: 'whatsapp', to: 'channel', relation: 'implements', hidden: true },
          { id: 'bridge', from: 'notification', to: 'channel', relation: 'association', toLabel: '1', hidden: true },
        ],
        steps: [
          {
            title: 'The abstraction',
            caption: '`Notification` is abstract, so its name is in italics, and so is `send`. Its field `channel` has a `#`: protected, so subclasses can use it.',
            focus: ['notification'],
          },
          {
            title: 'The kinds tree',
            caption: '`Otp` and `OrderUpdate` extend `Notification`. Each one knows what it wants to say. Neither contains a word about SMS or email.',
            show: ['otp', 'update', 'otp-notification', 'update-notification'],
            focus: ['notification', 'otp', 'update'],
            activeEdges: ['otp-notification', 'update-notification'],
          },
          {
            title: 'The implementation interface',
            caption: '`Channel` offers one basic operation: deliver a title and a body to an address. It is the envelope. Any channel that can do this much can carry every kind of notification.',
            show: ['channel'],
            focus: ['channel'],
          },
          {
            title: 'The channels tree',
            caption: '`SmsChannel` and `EmailChannel` implement `Channel`. They know how to pack a title and a body for their medium, and nothing about which kind of notification asked.',
            show: ['sms', 'email', 'sms-channel', 'email-channel'],
            focus: ['channel', 'sms', 'email'],
            activeEdges: ['sms-channel', 'email-channel'],
          },
          {
            title: 'The bridge',
            caption: '`Notification` holds exactly one `Channel`: an association with multiplicity `1`. Any kind can be paired with any channel when it is created. No class exists for any particular pair.',
            show: ['bridge'],
            focus: ['notification', 'channel'],
            activeEdges: ['bridge'],
          },
          {
            title: 'A new kind is one class',
            caption: 'Adding `Offer` means writing one class. All it needs from a channel is `deliver`, so it works with every channel at once. No channel class changes.',
            show: ['offer', 'offer-notification'],
            focus: ['offer', 'notification', 'channel', 'sms', 'email'],
            activeEdges: ['offer-notification', 'bridge'],
            inspect: [{ label: 'Classes', content: 'one per pair:  3 kinds x 2 channels = 6\nBridge:        3 kinds + 2 channels = 5', language: 'text' }],
          },
          {
            title: 'A new channel is one class',
            caption: 'The other direction works the same way. `WhatsAppChannel` implements `Channel`, and at once it can carry an OTP, an order update or an offer. No notification class changes.',
            show: ['whatsapp', 'whatsapp-channel'],
            focus: ['whatsapp', 'channel', 'notification', 'otp', 'update', 'offer'],
            activeEdges: ['whatsapp-channel', 'bridge'],
            inspect: [{ label: 'Classes', content: 'one per pair:  3 kinds x 3 channels = 9\nBridge:        3 kinds + 3 channels = 6', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Each tree grows on its own; the bridge is the only link.**',
    },
    { kind: 'heading', text: 'Building it, one piece at a time' },
    {
      kind: 'text',
      text: 'Start with the envelope: the interface every channel must provide.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Channel.java',
      caption: 'The implementation interface: one basic operation.',
      code: `public interface Channel {
    void deliver(String to, String title, String body);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'channel.ts',
          code: `interface Channel {
  deliver(to: string, title: string, body: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'One method: deliver this title and this body to this address. Every channel can do that much, which is the point, and the word OTP appears nowhere.\n\nAn SMS has no title field, so the SMS channel joins the title and the body into one line. That knowledge lives here, and only here.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsChannel.java',
      caption: 'One channel: text messages.',
      code: `public class SmsChannel implements Channel {
    @Override
    public void deliver(String to, String title, String body) {
        System.out.println("SMS to " + to);
        System.out.println("  " + title + ": " + body);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'smsChannel.ts',
          code: `class SmsChannel implements Channel {
  deliver(to: string, title: string, body: string): void {
    console.log(\`SMS to \${to}\`);
    console.log(\`  \${title}: \${body}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each channel here only prints what it would send; a real one would call an SMS or email provider.\n\nAn email has a From line and a subject, so the title becomes the subject. The From address is this channel’s own setting, checked once, here, instead of in every email class.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'EmailChannel.java',
      caption: 'A second channel: email.',
      code: `public class EmailChannel implements Channel {
    private final String fromAddress;

    public EmailChannel(String fromAddress) {
        if (!fromAddress.contains("@")) {
            throw new IllegalArgumentException("not an email address: " + fromAddress);
        }
        this.fromAddress = fromAddress;
    }

    @Override
    public void deliver(String to, String title, String body) {
        System.out.println("Email to " + to);
        System.out.println("  From: " + fromAddress);
        System.out.println("  Subject: " + title);
        System.out.println("  " + body);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'emailChannel.ts',
          code: `class EmailChannel implements Channel {
  private readonly fromAddress: string;

  constructor(fromAddress: string) {
    if (!fromAddress.includes('@')) {
      throw new RangeError(\`not an email address: \${fromAddress}\`);
    }
    this.fromAddress = fromAddress;
  }

  deliver(to: string, title: string, body: string): void {
    console.log(\`Email to \${to}\`);
    console.log(\`  From: \${this.fromAddress}\`);
    console.log(\`  Subject: \${title}\`);
    console.log(\`  \${body}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the other tree. `Notification` takes its channel in the constructor and keeps it in a protected field. `Objects.requireNonNull` throws at once if the channel is missing, instead of failing later inside `send`. TypeScript’s type checker already rejects a missing argument, so its version has no such line.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Notification.java',
      caption: 'The abstraction: holds the bridge to a channel.',
      code: `import java.util.Objects;

public abstract class Notification {
    protected final Channel channel;

    protected Notification(Channel channel) {
        this.channel = Objects.requireNonNull(channel, "channel");
    }

    public abstract void send(String to);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'notification.ts',
          code: `abstract class Notification {
  protected readonly channel: Channel;

  protected constructor(channel: Channel) {
    this.channel = channel;
  }

  abstract send(to: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'An OTP has nothing to work out. It writes its words and hands them across the bridge.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Otp.java',
      caption: 'A refined abstraction: the words of a login code.',
      code: `public class Otp extends Notification {
    private final String code;

    public Otp(Channel channel, String code) {
        super(channel);
        this.code = code;
    }

    @Override
    public void send(String to) {
        channel.deliver(to, "Login code", code + " is your OTP. Do not share it.");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'otp.ts',
          code: `class Otp extends Notification {
  private readonly code: string;

  constructor(channel: Channel, code: string) {
    super(channel);
    this.code = code;
  }

  send(to: string): void {
    this.channel.deliver(to, 'Login code', \`\${this.code} is your OTP. Do not share it.\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The OTP wording now lives in exactly one place.\n\nAn order update does a little work of its own: it picks its sentence from how far away the rider is. Choosing the words is the notification’s job; packing them is the channel’s.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderUpdate.java',
      caption: 'A refined abstraction: the words of an order update.',
      code: `public class OrderUpdate extends Notification {
    private final String orderId;
    private final int minutesAway;

    public OrderUpdate(Channel channel, String orderId, int minutesAway) {
        super(channel);
        if (minutesAway < 0) {
            throw new IllegalArgumentException("minutesAway cannot be negative: " + minutesAway);
        }
        this.orderId = orderId;
        this.minutesAway = minutesAway;
    }

    @Override
    public void send(String to) {
        String body = minutesAway == 0
                ? "Your rider is at the gate."
                : "On the way. Arriving in about " + minutesAway + " min.";
        channel.deliver(to, "Order " + orderId, body);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderUpdate.ts',
          code: `class OrderUpdate extends Notification {
  private readonly orderId: string;
  private readonly minutesAway: number;

  constructor(channel: Channel, orderId: string, minutesAway: number) {
    super(channel);
    if (!Number.isInteger(minutesAway) || minutesAway < 0) {
      throw new RangeError(\`minutesAway must be a whole number, 0 or more: \${minutesAway}\`);
    }
    this.orderId = orderId;
    this.minutesAway = minutesAway;
  }

  send(to: string): void {
    const body =
      this.minutesAway === 0 ? 'Your rider is at the gate.' : \`On the way. Arriving in about \${this.minutesAway} min.\`;
    this.channel.deliver(to, \`Order \${this.orderId}\`, body);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Here is every pairing, with no class written for any pair. One channel object can serve many notifications. The caller passes the address that suits the channel: a phone number for SMS, an email address for email.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Two kinds and two channels, combined freely.',
      code: `Channel sms = new SmsChannel();
Channel email = new EmailChannel("no-reply@eats.example");

new Otp(sms, "482913").send("98765 43210");
new Otp(email, "482913").send("ravi@example.com");
new OrderUpdate(sms, "A-1001", 12).send("98765 43210");
new OrderUpdate(email, "A-1001", 12).send("ravi@example.com");
// SMS to 98765 43210
//   Login code: 482913 is your OTP. Do not share it.
// Email to ravi@example.com
//   From: no-reply@eats.example
//   Subject: Login code
//   482913 is your OTP. Do not share it.
// SMS to 98765 43210
//   Order A-1001: On the way. Arriving in about 12 min.
// Email to ravi@example.com
//   From: no-reply@eats.example
//   Subject: Order A-1001
//   On the way. Arriving in about 12 min.`,
      alternatives: [
        {
          language: 'ts',
          code: `const sms: Channel = new SmsChannel();
const email: Channel = new EmailChannel('no-reply@eats.example');

new Otp(sms, '482913').send('98765 43210');
new Otp(email, '482913').send('ravi@example.com');
new OrderUpdate(sms, 'A-1001', 12).send('98765 43210');
new OrderUpdate(email, 'A-1001', 12).send('ravi@example.com');
// SMS to 98765 43210
//   Login code: 482913 is your OTP. Do not share it.
// Email to ravi@example.com
//   From: no-reply@eats.example
//   Subject: Login code
//   482913 is your OTP. Do not share it.
// SMS to 98765 43210
//   Order A-1001: On the way. Arriving in about 12 min.
// Email to ravi@example.com
//   From: no-reply@eats.example
//   Subject: Order A-1001
//   On the way. Arriving in about 12 min.`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Four different messages, from two notification classes and two channel classes. The OTP words are written once, in `Otp`, and the SMS packing once, in `SmsChannel`. A bigger design would let each channel pick the right address from the customer; we pass it directly to keep the bridge in focus.',
    },
    { kind: 'heading', text: 'At run time' },
    {
      kind: 'text',
      text: 'Follow the two SMS sends from the demo. Both notifications share one `SmsChannel` object.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Each notification writes its words, the channel delivers them',
        width: 800,
        height: 380,
        nodes: [rCode, rOtp, rUpdate, rSms],
        edges: [
          { id: 'code-otp', from: 'code', to: 'otp' },
          { id: 'code-update', from: 'code', to: 'update' },
          { id: 'otp-sms', from: 'otp', to: 'sms' },
          { id: 'update-sms', from: 'update', to: 'sms' },
        ],
        steps: [
          {
            title: 'Two notifications, one channel',
            caption: 'Both notifications were created with the same `SmsChannel`. Each keeps a reference to it in its `channel` field.',
            focus: ['otp', 'update', 'sms'],
            activeEdges: ['otp-sms', 'update-sms'],
            inspect: [
              { label: 'otp', content: 'code        = "482913"\nchannel     = sms', language: 'text' },
              { label: 'update', content: 'orderId     = "A-1001"\nminutesAway = 12\nchannel     = sms', language: 'text' },
            ],
          },
          {
            title: 'Send the OTP',
            caption: 'Ravi taps Log in, and your code calls `send` on the OTP with his phone number. It holds the OTP as a `Notification` and does not know which channel is inside.',
            focus: ['code', 'otp'],
            activeEdges: ['code-otp'],
            packets: [{ path: ['code', 'otp'], label: 'send(98765 43210)' }],
          },
          {
            title: 'The OTP crosses the bridge',
            caption: 'The OTP has nothing to work out. It passes the address, its title and its body to its channel through the `Channel` interface.',
            focus: ['otp', 'sms'],
            activeEdges: ['otp-sms'],
            packets: [{ path: ['otp', 'sms'], label: 'deliver(…)' }],
            inspect: [{ label: 'Arguments', content: 'to    = "98765 43210"\ntitle = "Login code"\nbody  = "482913 is your OTP. Do not share it."', language: 'text' }],
          },
          {
            title: 'The channel packs it as an SMS',
            caption: 'An SMS has no title field, so the channel joins the title and the body into one line. Text-message rules live only here.',
            focus: ['sms'],
            nodeState: { sms: { tone: 'busy', badge: 'one line' } },
            inspect: [{ label: 'Console', content: 'SMS to 98765 43210\n  Login code: 482913 is your OTP. Do not share it.', language: 'text' }],
          },
          {
            title: 'Send the order update',
            caption: 'Later, the rider picks up Ravi’s food. Your code calls `send` on the order update, in exactly the same way.',
            focus: ['code', 'update'],
            activeEdges: ['code-update'],
            packets: [{ path: ['code', 'update'], label: 'send(98765 43210)' }],
          },
          {
            title: 'The update works out its words',
            caption: 'The rider is 12 minutes away, not 0, so the update picks the “on the way” sentence. Choosing words is the notification’s job, so it happens on this side of the bridge.',
            focus: ['update'],
            nodeState: { update: { tone: 'busy', badge: '12 min away' } },
            inspect: [{ label: 'Words', content: 'title = "Order A-1001"\nbody  = "On the way. Arriving in about 12 min."', language: 'text' }],
          },
          {
            title: 'The update crosses the bridge',
            caption: 'The update sends its address, title and body to the same channel the OTP used, through the same interface.',
            focus: ['update', 'sms'],
            activeEdges: ['update-sms'],
            packets: [{ path: ['update', 'sms'], label: 'deliver(…)' }],
          },
          {
            title: 'One channel, every kind',
            caption: 'The channel packs the message exactly as before. It never learned that this was an order update, so a future offer will work with no change here.',
            focus: ['sms'],
            nodeState: { sms: { tone: 'ok', badge: 'one line' } },
            inspect: [{ label: 'Console', content: 'SMS to 98765 43210\n  Order A-1001: On the way. Arriving in about 12 min.', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Growing in either direction' },
    {
      kind: 'text',
      text: 'Now the two changes that cost five classes in the first design. First, offers: one class, no channel changes. Its one bit of work is money: it stores paise and writes rupees through a small private helper, so 10000 paise prints as ₹100.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Offer.java',
      caption: 'A new kind. No channel changes.',
      code: `public class Offer extends Notification {
    private final long discountPaise;
    private final long minOrderPaise;

    public Offer(Channel channel, long discountPaise, long minOrderPaise) {
        super(channel);
        if (discountPaise <= 0) {
            throw new IllegalArgumentException("discount must be positive: " + discountPaise);
        }
        this.discountPaise = discountPaise;
        this.minOrderPaise = minOrderPaise;
    }

    @Override
    public void send(String to) {
        channel.deliver(to, "Weekend offer",
                "Flat " + rupees(discountPaise) + " off on orders above " + rupees(minOrderPaise) + ".");
    }

    private static String rupees(long paise) {
        return paise % 100 == 0 ? "₹" + paise / 100 : String.format("₹%d.%02d", paise / 100, paise % 100);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'offer.ts',
          code: `class Offer extends Notification {
  private readonly discountPaise: number;
  private readonly minOrderPaise: number;

  constructor(channel: Channel, discountPaise: number, minOrderPaise: number) {
    super(channel);
    if (discountPaise <= 0) {
      throw new RangeError(\`discount must be positive: \${discountPaise}\`);
    }
    this.discountPaise = discountPaise;
    this.minOrderPaise = minOrderPaise;
  }

  send(to: string): void {
    this.channel.deliver(
      to,
      'Weekend offer',
      \`Flat \${Offer.rupees(this.discountPaise)} off on orders above \${Offer.rupees(this.minOrderPaise)}.\`,
    );
  }

  private static rupees(paise: number): string {
    const rest = paise % 100;
    return rest === 0 ? \`₹\${paise / 100}\` : \`₹\${Math.floor(paise / 100)}.\${String(rest).padStart(2, '0')}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the other direction: a new channel. WhatsApp shows a title in bold when it is wrapped in asterisks, so this channel does exactly that. It is one class, and it needs no changes to any notification.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'WhatsAppChannel.java',
      caption: 'A new channel. No notification changes.',
      code: `public class WhatsAppChannel implements Channel {
    @Override
    public void deliver(String to, String title, String body) {
        System.out.println("WhatsApp to " + to);
        System.out.println("  *" + title + "*");
        System.out.println("  " + body);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'whatsAppChannel.ts',
          code: `class WhatsAppChannel implements Channel {
  deliver(to: string, title: string, body: string): void {
    console.log(\`WhatsApp to \${to}\`);
    console.log(\`  *\${title}*\`);
    console.log(\`  \${body}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The new kind on an old channel, and the new channel with an old kind.',
      code: `Channel email = new EmailChannel("no-reply@eats.example");
Channel whatsApp = new WhatsAppChannel();

new Offer(email, 10000, 49900).send("ravi@example.com");
new Offer(whatsApp, 10000, 49900).send("98765 43210");
new Otp(whatsApp, "731056").send("98765 43210");
// Email to ravi@example.com
//   From: no-reply@eats.example
//   Subject: Weekend offer
//   Flat ₹100 off on orders above ₹499.
// WhatsApp to 98765 43210
//   *Weekend offer*
//   Flat ₹100 off on orders above ₹499.
// WhatsApp to 98765 43210
//   *Login code*
//   731056 is your OTP. Do not share it.`,
      alternatives: [
        {
          language: 'ts',
          code: `const email: Channel = new EmailChannel('no-reply@eats.example');
const whatsApp: Channel = new WhatsAppChannel();

new Offer(email, 10000, 49900).send('ravi@example.com');
new Offer(whatsApp, 10000, 49900).send('98765 43210');
new Otp(whatsApp, '731056').send('98765 43210');
// Email to ravi@example.com
//   From: no-reply@eats.example
//   Subject: Weekend offer
//   Flat ₹100 off on orders above ₹499.
// WhatsApp to 98765 43210
//   *Weekend offer*
//   Flat ₹100 off on orders above ₹499.
// WhatsApp to 98765 43210
//   *Login code*
//   731056 is your OTP. Do not share it.`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The new `Offer` went out by email, and `EmailChannel` was never opened. The new `WhatsAppChannel` carried the new offer and the old OTP, and neither notification changed. Push is the same story: one `PushChannel` class, usable by all three kinds.',
    },
    {
      kind: 'table',
      caption: 'Classes to write for each change.',
      columns: ['Change', 'One class per pair', 'Bridge'],
      rows: [
        ['Start: 2 kinds, 2 channels', '4', '4 (plus `Notification` and `Channel`)'],
        ['Add offers', '2 more', '1 more'],
        ['Add WhatsApp', '3 more', '1 more'],
        ['Add push', '3 more', '1 more'],
        ['6 kinds, 5 channels', '30', '11 (plus `Notification` and `Channel`)'],
      ],
    },
    {
      kind: 'think',
      question: 'Why does `Channel` have one general `deliver`, and not `sendOtp`, `sendOrderUpdate` and `sendOffer`?',
      answer: 'With one method per kind, adding offers would mean adding `sendOffer` to the interface and to every channel. The two trees would be tied together again. Keeping the implementation interface to a few basic operations, which every kind can use, is what lets the two sides grow separately. The cost is that those operations must be general enough for every future kind. An order update that needs a Track order button would force a new operation, such as `deliverWithAction`, onto every channel.',
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'list',
      items: [
        '**Use it when a class varies in two independent directions**, and subclassing for both would multiply classes: notification kinds and channels, shapes and the ways to draw them, reports and export formats.',
        '**Use it when the low-level side must be swappable**: different operating systems, different databases, different vendors’ APIs. The high-level code stays the same.',
        '**Use it when you want to choose the pairing at run time**, from configuration or user settings, rather than at compile time.',
        '**Do not use it when there is only one direction of change.** An app that only ever sends SMS is simpler as plain classes. Splitting a class that has no second dimension only adds indirection.',
        '**Plan the implementation interface carefully.** It is the hardest part to change later, because every concrete implementation must follow it.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'The same shape in the JDK',
      text: 'Java’s built-in logging, `java.util.logging`, has two separate class trees. A `Handler` decides where log records go: `ConsoleHandler`, `FileHandler` and `SocketHandler` are some of its subclasses. A `Formatter` decides what a record looks like: `SimpleFormatter` for plain text or `XMLFormatter`. Each of these handlers holds a formatter, set with `setFormatter`, so any destination can use any format. The JDK documentation does not call this Bridge, but the structure is the same: two hierarchies joined by one reference, instead of one class for every pairing of destination and format.',
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '[Adapter](lesson:adapter) also puts an interface between two parts, but it is usually added afterward, to make an existing class fit. Bridge is designed up front, so that two parts can be built and changed separately.',
        '[Strategy](lesson:strategy) has a similar class diagram: an object holding an interface with several implementations. Strategy swaps one algorithm inside one object. Bridge splits a whole class tree into two.',
        '[Abstract Factory](lesson:abstract-factory) can create matching pairs when some abstractions work only with certain implementations.',
        '[Composition over inheritance](lesson:composition-over-inheritance) is the principle behind Bridge: the second direction of change moves out of the class tree and into a field.',
      ],
    },
  ],
  takeaways: [
    'When a class tree varies in two directions, one class per combination makes the class count multiply.',
    '**Bridge** splits it into two trees: an **abstraction** (`Notification`) and an **implementation** (`Channel`). The abstraction holds a reference to the implementation.',
    'Each side then grows by one class per new variant, and any abstraction can be paired with any implementation, even at run time.',
    'Keep the implementation interface to a few basic operations, or the two trees become tied together again.',
    'Do not use it when a class has only one direction of change.',
  ],
  explainIt:
    'Bridge is for a class that varies in two independent directions, such as notification kinds and the channels that carry them. Subclassing for both gives one class per pair, so three kinds on four channels need twelve classes. Bridge splits this into two trees: a `Notification` abstraction with subclasses such as `Otp`, and a `Channel` interface with implementations such as `SmsChannel`. Each notification holds a channel and calls one basic operation on it, `deliver`, so a new kind or a new channel is one class. The main design work is keeping that interface basic, so new kinds do not force changes on every channel.',
  references: [
    {
      title: 'Bridge',
      url: 'https://refactoring.guru/design-patterns/bridge',
      source: 'Refactoring.Guru',
      note: 'The class explosion problem with shapes and colors, the solution, and how Bridge differs from Adapter and Strategy.',
    },
    {
      title: 'Class Handler (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.logging/java/util/logging/Handler.html',
      source: 'Oracle JDK 21 API documentation',
      note: 'The logging handler class, its subclasses and its setFormatter method.',
    },
    {
      title: 'Class Formatter (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.logging/java/util/logging/Formatter.html',
      source: 'Oracle JDK 21 API documentation',
      note: 'The second tree in java.util.logging: formatters that turn a log record into text.',
    },
  ],
});
