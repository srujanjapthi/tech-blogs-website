import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 0: the first version knows every sender ---------- */

const bNotifier: DiagramNode = {
  id: 'notifier',
  label: 'OrderNotifier',
  kind: 'class',
  x: 400,
  y: 70,
  members: ['---', '+ notifyStatus(channel: Channel, to: String, status: String): void'],
  info: '**OrderNotifier**, first version. It sends order updates, and inside `notifyStatus` a switch also picks and builds the sender.',
};

const bEmail: DiagramNode = {
  id: 'email',
  label: 'EmailSender',
  kind: 'class',
  x: 100,
  y: 300,
  hidden: true,
  members: ['- fromAddress: String'],
  info: '**EmailSender** needs the address emails come from. In this version, the notifier writes that address.',
};

const bSms: DiagramNode = {
  id: 'sms',
  label: 'SmsSender',
  kind: 'class',
  x: 300,
  y: 300,
  hidden: true,
  members: ['- senderId: String'],
  info: '**SmsSender** needs a sender ID such as `FOODAPP`. In this version, the notifier writes it.',
};

const bWhatsApp: DiagramNode = {
  id: 'whatsapp',
  label: 'WhatsAppSender',
  kind: 'class',
  x: 500,
  y: 300,
  hidden: true,
  members: [],
  info: '**WhatsAppSender** needs no setup in this sketch, but the notifier still has to name its class.',
};

const bPush: DiagramNode = {
  id: 'push',
  label: 'PushSender',
  kind: 'class',
  x: 700,
  y: 300,
  hidden: true,
  members: [],
  info: 'A push notification sender the app team ships this month. Adding it means editing `OrderNotifier`.',
};

/* ---------- Diagram 1: the structure, built up ---------- */

const CREATE = '# createSender(): NotificationSender';

const cSender: DiagramNode = {
  id: 'sender',
  label: 'NotificationSender',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 410,
  members: ['+ send(to: String, text: String): void'],
  info: 'The **product** interface: anything that can deliver a short message to a recipient. In the coffee chain, it is “a cup”. The creator only ever talks to this type.',
};

const cEmail: DiagramNode = {
  id: 'email',
  label: 'EmailSender',
  kind: 'class',
  x: 110,
  y: 410,
  hidden: true,
  members: [],
  info: 'A **concrete product**. It sends the message by email from a configured address. The box shows only its name: inside, it has a `fromAddress` field and implements `send`.',
};

const cSms: DiagramNode = {
  id: 'sms',
  label: 'SmsSender',
  kind: 'class',
  x: 690,
  y: 410,
  hidden: true,
  members: [],
  info: 'A second **concrete product**. It sends a text message under a sender ID such as `FOODAPP`. `WhatsAppSender`, the third, follows the same shape.',
};

const cNotifierBase: DiagramNode = {
  id: 'notifier1',
  label: 'OrderNotifier',
  kind: 'class',
  stereotype: 'abstract',
  x: 400,
  y: 75,
  hidden: true,
  members: ['---', '+ notifyStatus(to: String, status: String): void'],
  info: 'The **creator**. Its real job is `notifyStatus`: check the recipient, write the message, send it. To send, it needs a sender, but it should not decide which kind.',
};

const cNotifier: DiagramNode = {
  id: 'notifier2',
  label: 'OrderNotifier',
  kind: 'class',
  stereotype: 'abstract',
  x: 400,
  y: 75,
  hidden: true,
  members: ['---', '+ notifyStatus(to: String, status: String): void', '# abstract createSender(): NotificationSender'],
  info: 'The **creator** with its **factory method**, `createSender()`. It is abstract (in italics) and protected (`#`): subclasses must provide it, and outside code never calls it directly.',
};

const cEmailNotifier: DiagramNode = {
  id: 'emailN',
  label: 'EmailOrderNotifier',
  kind: 'class',
  x: 150,
  y: 245,
  hidden: true,
  members: ['---', CREATE],
  info: 'A **concrete creator**, like one outlet of the coffee chain. It inherits `notifyStatus` unchanged and overrides only `createSender()`, which returns a new `EmailSender`.',
};

const cSmsNotifier: DiagramNode = {
  id: 'smsN',
  label: 'SmsOrderNotifier',
  kind: 'class',
  x: 650,
  y: 245,
  hidden: true,
  members: ['- senderId: String', '---', CREATE],
  info: 'A second **concrete creator**. It knows the SMS sender ID, so the knowledge of how to build an `SmsSender` lives here and nowhere else.',
};

/* ---------- Diagram 2: one call at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 100,
  y: 190,
  info: 'The code that uses the notifier. It holds the object in a variable of type `OrderNotifier` and calls `notifyStatus`.',
};

const rNotifier: DiagramNode = {
  id: 'notifier',
  label: 'notifier: SmsOrderNotifier',
  kind: 'object',
  x: 400,
  y: 190,
  w: 250,
  info: 'Asha’s notifier: an `SmsOrderNotifier` created with the sender ID `FOODAPP`. Its `notifyStatus` method is inherited from `OrderNotifier`; its `createSender` is its own.',
};

const rSender: DiagramNode = {
  id: 'sender',
  label: 'sender: SmsSender',
  kind: 'object',
  x: 680,
  y: 190,
  w: 190,
  hidden: true,
  info: 'The `SmsSender` that the factory method created. `notifyStatus` holds it in a variable of type `NotificationSender` and never learns its class.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'At 8:10 pm, Asha’s phone buzzes. An SMS from FOODAPP: “Your order is out for delivery.” In Kochi, her father Joseph ordered from the same app, and his update arrives on WhatsApp, the only app he really opens. Her colleague Arjun turned SMS alerts off long ago, so his comes by email.\n\nSame news, three channels. Behind each channel is its own sender class, and each one needs different setup before it can send anything. Somewhere, the app has to decide which sender to build. Where should that decision live?',
    },
    { kind: 'heading', text: 'The first version: the notifier builds everything' },
    {
      kind: 'text',
      text: 'Start with what every sender can do. `NotificationSender` is an interface with one method: send this text to this recipient.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NotificationSender.java',
      caption: 'The promise every sender makes.',
      code: `public interface NotificationSender {
    void send(String to, String text);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'notificationSender.ts',
          code: `interface NotificationSender {
  send(to: string, text: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The email sender needs the address the email comes from. Each sender here only prints a line. A real one would call an email, SMS or WhatsApp provider over the network.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'EmailSender.java',
      caption: 'Sends by email, from a configured address.',
      code: `public class EmailSender implements NotificationSender {
    private final String fromAddress;

    public EmailSender(String fromAddress) {
        this.fromAddress = fromAddress;
    }

    @Override
    public void send(String to, String text) {
        System.out.println("Email from " + fromAddress + " to " + to + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'emailSender.ts',
          code: `class EmailSender implements NotificationSender {
  private readonly fromAddress: string;

  constructor(fromAddress: string) {
    this.fromAddress = fromAddress;
  }

  send(to: string, text: string): void {
    console.log(\`Email from \${this.fromAddress} to \${to}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The SMS sender needs a sender ID: the short name that appears instead of a phone number, such as `FOODAPP`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsSender.java',
      caption: 'Sends a text message under a sender ID.',
      code: `public class SmsSender implements NotificationSender {
    private final String senderId;

    public SmsSender(String senderId) {
        this.senderId = senderId;
    }

    @Override
    public void send(String to, String text) {
        System.out.println("SMS from " + senderId + " to " + to + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'smsSender.ts',
          code: `class SmsSender implements NotificationSender {
  private readonly senderId: string;

  constructor(senderId: string) {
    this.senderId = senderId;
  }

  send(to: string, text: string): void {
    console.log(\`SMS from \${this.senderId} to \${to}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The WhatsApp sender needs no setup in this sketch. A real one would also need the business account’s ID from its WhatsApp provider.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'WhatsAppSender.java',
      caption: 'Sends a WhatsApp message to a phone number.',
      code: `public class WhatsAppSender implements NotificationSender {
    @Override
    public void send(String to, String text) {
        System.out.println("WhatsApp to " + to + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'whatsAppSender.ts',
          code: `class WhatsAppSender implements NotificationSender {
  send(to: string, text: string): void {
    console.log(\`WhatsApp to \${to}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The channels are a fixed list, so they are an enum in Java and a union of string literals in TypeScript.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Channel.java',
      caption: 'The three ways to reach a customer.',
      code: `public enum Channel {
    EMAIL, SMS, WHATSAPP
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'channel.ts',
          code: `type Channel = 'EMAIL' | 'SMS' | 'WHATSAPP';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the class with the problem. `OrderNotifier` sends status updates, and it also picks and builds the sender.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderNotifier.java',
      caption: 'The problem: sending logic and creation logic in one class.',
      code: `public class OrderNotifier {
    public void notifyStatus(Channel channel, String to, String status) {
        if (to.isBlank()) {
            throw new IllegalArgumentException("recipient is required");
        }
        NotificationSender sender = switch (channel) {
            case EMAIL -> new EmailSender("orders@foodapp.example");
            case SMS -> new SmsSender("FOODAPP");
            case WHATSAPP -> new WhatsAppSender();
        };
        sender.send(to, "Your order is " + status);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderNotifier.ts',
          code: `class OrderNotifier {
  notifyStatus(channel: Channel, to: string, status: string): void {
    if (to.trim() === '') {
      throw new RangeError('recipient is required');
    }
    let sender: NotificationSender;
    switch (channel) {
      case 'EMAIL':
        sender = new EmailSender('orders@foodapp.example');
        break;
      case 'SMS':
        sender = new SmsSender('FOODAPP');
        break;
      case 'WHATSAPP':
        sender = new WhatsAppSender();
        break;
    }
    sender.send(to, \`Your order is \${status}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Read `notifyStatus` from top to bottom. It checks the recipient, then spends five lines choosing and building a sender, with the from address and the sender ID written right there. Only the last line is about order updates again.\n\nOn day one, this works. Then the month happens.',
    },
    {
      kind: 'list',
      items: [
        '**The app team ships push notifications.** Supporting them means opening `OrderNotifier`, a class about order updates, to edit code about building senders.',
        '**The login screen needs OTPs.** The code that sends “Your OTP is 4821” needs the same choice, so the switch gets copied. Soon it lives in five places, and the copies drift apart.',
        '**It knows every concrete class.** `OrderNotifier` depends on `EmailSender`, `SmsSender` and `WhatsAppSender`, and on the setup each one needs. A change to any of them can break it.',
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The first OrderNotifier knows every sender',
        width: 800,
        height: 380,
        nodes: [bNotifier, bEmail, bSms, bWhatsApp, bPush],
        edges: [
          { id: 'n-email', from: 'notifier', to: 'email', relation: 'dependency', label: '«create»', hidden: true },
          { id: 'n-sms', from: 'notifier', to: 'sms', relation: 'dependency', label: '«create»', hidden: true },
          { id: 'n-whatsapp', from: 'notifier', to: 'whatsapp', relation: 'dependency', label: '«create»', hidden: true },
          { id: 'n-push', from: 'notifier', to: 'push', relation: 'dependency', label: '«create»', hidden: true },
        ],
        steps: [
          {
            title: 'A class about order updates',
            caption: 'The first `OrderNotifier` has one public method. Its job is order updates. Watch how much else it has to know.',
            focus: ['notifier'],
          },
          {
            title: 'It builds email senders',
            caption: 'For `EMAIL`, its switch runs `new EmailSender("orders@foodapp.example")`. The dashed arrow labelled «create» is UML’s way of saying “creates instances of”. The from address is written inside the notifier.',
            show: ['email', 'n-email'],
            focus: ['notifier', 'email'],
            activeEdges: ['n-email'],
          },
          {
            title: 'And SMS senders',
            caption: 'For `SMS` it runs `new SmsSender("FOODAPP")`, so the sender ID lives in the notifier too.',
            show: ['sms', 'n-sms'],
            focus: ['notifier', 'sms'],
            activeEdges: ['n-sms'],
          },
          {
            title: 'And WhatsApp senders',
            caption: 'For `WHATSAPP` it runs `new WhatsAppSender()`. Three concrete classes, three arrows, all starting at the class that sends order updates.',
            show: ['whatsapp', 'n-whatsapp'],
            focus: ['notifier', 'whatsapp'],
            activeEdges: ['n-whatsapp'],
          },
          {
            title: 'Push notifications arrive',
            caption: 'The app team ships push notifications. Supporting them means opening `OrderNotifier`, a class about order updates, to add a fourth case to its switch.',
            show: ['push', 'n-push'],
            focus: ['notifier', 'push'],
            activeEdges: ['n-push'],
            nodeState: { notifier: { tone: 'warn', badge: 'edited again' }, push: { badge: 'new' } },
          },
          {
            title: 'Two jobs in one place',
            caption: 'Every arrow starts at `OrderNotifier`, and a change to any sender can break it. When the login screen copies the switch for OTPs, it draws all these arrows again.',
            focus: ['notifier', 'email', 'sms', 'whatsapp', 'push'],
            activeEdges: ['n-email', 'n-sms', 'n-whatsapp', 'n-push'],
            inspect: [{ label: 'What OrderNotifier must know', content: 'EmailSender      and its from address\nSmsSender        and its sender ID\nWhatsAppSender\nPushSender       (new this month)', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Three problems, one root: the class that *uses* a sender also *builds* it. **Using an object and choosing its class are two different jobs.**',
    },
    { kind: 'heading', text: 'Leave one step open' },
    {
      kind: 'text',
      text: 'What if `OrderNotifier` kept its real job, checking the recipient and writing the message, and left exactly one step open: “get me a sender”? Subclasses would fill in that step. An SMS notifier would build an SMS sender, an email notifier an email sender. The sending logic would be written once, and it would never name a concrete class.\n\nThis idea has a name: the **Factory Method** pattern. The *Design Patterns* book (1994) gives its intent as: "Define an interface for creating an object, but let subclasses decide which class to instantiate. Factory Method lets a class defer instantiation to subclasses." The book also lists a second name for it: "Virtual Constructor".',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Head office says “a cup”',
      text: 'A filter coffee chain has outlets all over the city. Head office writes one card with the serving steps: take the order, brew the decoction, add hot milk, pour into a cup, serve. Every outlet follows it.\n\nOne step is left open: “Pour into a cup. Each outlet chooses the cup.” The old outlet near the temple uses a steel tumbler and dabara. The airport kiosk uses a paper cup with a lid. Head office never says “steel tumbler”. It says “a cup”, and every later step works with any cup.',
    },
    {
      kind: 'table',
      caption: 'Each part of the coffee chain has a partner in the design.',
      columns: ['At the coffee chain', 'In the pattern', 'In the food app'],
      rows: [
        ['Head office’s card of steps', 'The **creator**, with its fixed logic', '`OrderNotifier.notifyStatus`'],
        ['“Pour into a cup: each outlet chooses”', 'The **factory method**', '`createSender()`'],
        ['The temple outlet, the airport kiosk', '**Concrete creators**', '`SmsOrderNotifier`, `EmailOrderNotifier`'],
        ['“A cup”: anything that holds coffee', 'The **product** interface', '`NotificationSender`'],
        ['A steel tumbler, a paper cup', '**Concrete products**', '`SmsSender`, `EmailSender`'],
      ],
    },
    {
      kind: 'text',
      text: '**Head office writes “a cup”. Each outlet decides which cup.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Product', meaning: 'The type of object being created, described by an interface. Here, `NotificationSender`.' },
        { term: 'Concrete product', meaning: 'A class that implements the product interface: `EmailSender`, `SmsSender`, `WhatsAppSender`.' },
        { term: 'Creator', meaning: 'The class that declares the factory method and uses the product in its own logic. Here, `OrderNotifier`.' },
        { term: 'Factory method', meaning: 'A method that creates and returns a product. The creator declares it, and subclasses override it to decide which concrete product to create.' },
        { term: 'Concrete creator', meaning: 'A subclass of the creator that overrides the factory method: `SmsOrderNotifier` returns an `SmsSender`.' },
        { term: 'Simple factory', meaning: 'One method, usually static, that takes a parameter and returns the right object. A common idiom, but not one of the 23 classic patterns.' },
      ],
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'Here are the parts, added one at a time. Watch which lines appear, and which never do.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The parts of Factory Method',
        width: 800,
        height: 470,
        nodes: [cSender, cEmail, cSms, cNotifierBase, cNotifier, cEmailNotifier, cSmsNotifier],
        edges: [
          { id: 'email-sender', from: 'email', to: 'sender', relation: 'implements', hidden: true },
          { id: 'sms-sender', from: 'sms', to: 'sender', relation: 'implements', hidden: true },
          { id: 'notifier-sender', from: 'notifier2', to: 'sender', relation: 'dependency', hidden: true },
          { id: 'emailN-notifier', from: 'emailN', to: 'notifier2', relation: 'inherits', hidden: true },
          { id: 'smsN-notifier', from: 'smsN', to: 'notifier2', relation: 'inherits', hidden: true },
          { id: 'emailN-email', from: 'emailN', to: 'email', relation: 'dependency', label: '«create»', hidden: true },
          { id: 'smsN-sms', from: 'smsN', to: 'sms', relation: 'dependency', label: '«create»', hidden: true },
        ],
        steps: [
          {
            title: 'The product',
            caption: '`NotificationSender` is the **product** interface: one method, `send`. It is the “cup” of our app. Everything the creator does with a sender goes through it.',
            focus: ['sender'],
          },
          {
            title: 'Concrete products',
            caption: '`EmailSender` and `SmsSender` implement it. Their boxes show only their names. `WhatsAppSender` follows the same shape.',
            show: ['email', 'sms', 'email-sender', 'sms-sender'],
            focus: ['email', 'sms', 'sender'],
            activeEdges: ['email-sender', 'sms-sender'],
          },
          {
            title: 'The creator and its real job',
            caption: '`OrderNotifier` is the **creator**, like head office’s card. Its main job is `notifyStatus`: check the recipient, write the message, send it. Creating senders is not its job, but it needs one.',
            show: ['notifier1'],
            focus: ['notifier1'],
          },
          {
            title: 'The factory method',
            caption: 'So it declares `createSender()`, which returns a `NotificationSender`. The method is abstract (in italics) and protected (`#`), which makes `OrderNotifier` abstract too. It cannot pick a sender, so it leaves the step open.',
            hide: ['notifier1'],
            show: ['notifier2'],
            focus: ['notifier2'],
          },
          {
            title: 'The creator knows only the interface',
            caption: 'Inside `notifyStatus`, the creator calls `createSender()` and then `send` on the result. The dashed arrow shows its only link to senders: the interface.',
            show: ['notifier-sender'],
            focus: ['notifier2', 'sender'],
            activeEdges: ['notifier-sender'],
          },
          {
            title: 'A concrete creator for email',
            caption: '`EmailOrderNotifier` extends `OrderNotifier` (solid line, hollow triangle). It inherits `notifyStatus` unchanged and overrides only `createSender()`.',
            show: ['emailN', 'emailN-notifier'],
            focus: ['emailN', 'notifier2'],
            activeEdges: ['emailN-notifier'],
          },
          {
            title: 'It decides which product',
            caption: 'Its `createSender()` returns `new EmailSender(…)`. The «create» arrow now starts here, in a small subclass, instead of in `OrderNotifier`.',
            show: ['emailN-email'],
            focus: ['emailN', 'email'],
            activeEdges: ['emailN-email'],
          },
          {
            title: 'A concrete creator for SMS',
            caption: '`SmsOrderNotifier` does the same for SMS. It also holds the sender ID, so the setup for SMS lives in exactly one class.',
            show: ['smsN', 'smsN-notifier', 'smsN-sms'],
            focus: ['smsN', 'notifier2', 'sms'],
            activeEdges: ['smsN-notifier', 'smsN-sms'],
          },
          {
            title: 'The lines that are not there',
            caption: 'No line joins `OrderNotifier` to any concrete sender. When push notifications arrive, they are a new sender and a new concrete creator next to the others. `OrderNotifier` and its sending logic stay untouched.',
            focus: ['notifier2', 'sender', 'emailN', 'smsN'],
            activeEdges: ['notifier-sender', 'emailN-notifier', 'smsN-notifier'],
            inspect: [{ label: 'Adding push', content: 'new:      PushOrderNotifier extends OrderNotifier\nnew:      PushSender implements NotificationSender\nchanged:  nothing else', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Every line from the creator ends at the interface. **The creator knows what a sender can do, never which sender it is.**',
    },
    { kind: 'heading', text: 'At run time' },
    {
      kind: 'text',
      text: 'Here is Asha’s update, call by call. Your code holds her notifier as an `OrderNotifier` and calls `notifyStatus`.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Who creates the sender',
        width: 800,
        height: 330,
        nodes: [rCode, rNotifier, rSender],
        edges: [
          { id: 'c-n', from: 'code', to: 'notifier' },
          { id: 'n-s', from: 'notifier', to: 'sender' },
        ],
        steps: [
          {
            title: 'A notifier for SMS',
            caption: 'Your code has created an `SmsOrderNotifier` with the sender ID `FOODAPP`, and holds it in a variable of type `OrderNotifier`. No sender exists yet.',
            focus: ['code', 'notifier'],
            inspect: [{ label: 'notifier', content: 'class    = SmsOrderNotifier\nsenderId = "FOODAPP"', language: 'text' }],
          },
          {
            title: 'Ask for an update',
            caption: 'The rider has picked up Asha’s food, so your code calls `notifyStatus("98765 43210", "out for delivery")`. The method that runs was written in `OrderNotifier` and inherited by `SmsOrderNotifier`.',
            focus: ['code', 'notifier'],
            activeEdges: ['c-n'],
            packets: [{ path: ['code', 'notifier'], label: 'notifyStatus(…)' }],
          },
          {
            title: 'The creator calls its factory method',
            caption: 'The recipient is not blank, so `notifyStatus` calls `createSender()` on itself. The object is an `SmsOrderNotifier`, so the subclass’s version runs. This is dynamic dispatch, from [Polymorphism](lesson:polymorphism).',
            focus: ['notifier'],
            nodeState: { notifier: { tone: 'busy', badge: 'createSender()' } },
            inspect: [{ label: 'Which createSender() runs', content: 'declared in   OrderNotifier (abstract)\nruns from     SmsOrderNotifier', language: 'text' }],
          },
          {
            title: 'The subclass picks the product',
            caption: '`SmsOrderNotifier.createSender()` runs `new SmsSender(senderId)`. This is the only place in the app that knows how to build an SMS sender.',
            show: ['sender'],
            focus: ['notifier', 'sender'],
            activeEdges: ['n-s'],
            packets: [{ path: ['notifier', 'sender'], label: 'new SmsSender()' }],
            inspect: [{ label: 'sender', content: 'class    = SmsSender\nsenderId = "FOODAPP"', language: 'text' }],
          },
          {
            title: 'Back as the interface type',
            caption: 'The factory method returns the new object as a `NotificationSender`. From here on, `notifyStatus` sees only the interface: a cup, not a steel tumbler.',
            focus: ['notifier', 'sender'],
            activeEdges: ['n-s'],
            packets: [{ path: ['sender', 'notifier'], label: 'sender', tone: 'response' }],
          },
          {
            title: 'Send the message',
            caption: '`notifyStatus` builds the text and calls `sender.send("98765 43210", "Your order is out for delivery")`.',
            focus: ['notifier', 'sender'],
            activeEdges: ['n-s'],
            packets: [{ path: ['notifier', 'sender'], label: 'send(…)' }],
          },
          {
            title: 'The SMS goes out',
            caption: '`SmsSender` prints its line, and the calls return to your code. Asha’s phone buzzes. The sending logic in `OrderNotifier` ran without ever naming `SmsSender`.',
            focus: ['code', 'notifier', 'sender'],
            activeEdges: ['n-s', 'c-n'],
            nodeState: { sender: { tone: 'ok', badge: 'sent' } },
            packets: [{ path: ['sender', 'notifier', 'code'], label: 'returns', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'SMS from FOODAPP to 98765 43210:\n  Your order is out for delivery', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Building it, one piece at a time' },
    {
      kind: 'text',
      text: '`OrderNotifier` becomes abstract. Its `notifyStatus` is the same sending logic as before, except for one line: where the switch was, it now calls `createSender()`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderNotifier.java',
      caption: 'The creator: business logic plus one abstract factory method.',
      code: `public abstract class OrderNotifier {
    public void notifyStatus(String to, String status) {
        if (to.isBlank()) {
            throw new IllegalArgumentException("recipient is required");
        }
        NotificationSender sender = createSender();
        sender.send(to, "Your order is " + status);
    }

    protected abstract NotificationSender createSender();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderNotifier.ts',
          code: `abstract class OrderNotifier {
  notifyStatus(to: string, status: string): void {
    if (to.trim() === '') {
      throw new RangeError('recipient is required');
    }
    const sender = this.createSender();
    sender.send(to, \`Your order is \${status}\`);
  }

  protected abstract createSender(): NotificationSender;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that `createSender()` is `protected`: subclasses provide it, but outside code never calls it. Callers only ever see `notifyStatus`.\n\nEach concrete creator is small. It overrides the factory method and nothing else. The email creator writes the from address inline to stay short; a real one would take it in its constructor, as the SMS creator does with its sender ID.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'EmailOrderNotifier.java',
      caption: 'Concrete creator: decides that the product is an EmailSender.',
      code: `public class EmailOrderNotifier extends OrderNotifier {
    @Override
    protected NotificationSender createSender() {
        return new EmailSender("orders@foodapp.example");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'emailOrderNotifier.ts',
          code: `class EmailOrderNotifier extends OrderNotifier {
  protected createSender(): NotificationSender {
    return new EmailSender('orders@foodapp.example');
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsOrderNotifier.java',
      caption: 'Concrete creator: owns the SMS setup and builds an SmsSender.',
      code: `public class SmsOrderNotifier extends OrderNotifier {
    private final String senderId;

    public SmsOrderNotifier(String senderId) {
        this.senderId = senderId;
    }

    @Override
    protected NotificationSender createSender() {
        return new SmsSender(senderId);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'smsOrderNotifier.ts',
          code: `class SmsOrderNotifier extends OrderNotifier {
  private readonly senderId: string;

  constructor(senderId: string) {
    super();
    this.senderId = senderId;
  }

  protected createSender(): NotificationSender {
    return new SmsSender(this.senderId);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The SMS setup now lives in exactly one class. The third channel is one more small class, and nothing written earlier changes.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'WhatsAppOrderNotifier.java',
      caption: 'Another channel is another small subclass.',
      code: `public class WhatsAppOrderNotifier extends OrderNotifier {
    @Override
    protected NotificationSender createSender() {
        return new WhatsAppSender();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'whatsAppOrderNotifier.ts',
          code: `class WhatsAppOrderNotifier extends OrderNotifier {
  protected createSender(): NotificationSender {
    return new WhatsAppSender();
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the three people from the start. Each gets a notifier for their channel, and your code holds all three as plain `OrderNotifier` variables.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Same call, three channels.',
      code: `OrderNotifier forAsha = new SmsOrderNotifier("FOODAPP");
OrderNotifier forArjun = new EmailOrderNotifier();
OrderNotifier forJoseph = new WhatsAppOrderNotifier();

forAsha.notifyStatus("98765 43210", "out for delivery");
forArjun.notifyStatus("arjun@example.com", "out for delivery");
forJoseph.notifyStatus("98470 12345", "out for delivery");
// SMS from FOODAPP to 98765 43210: Your order is out for delivery
// Email from orders@foodapp.example to arjun@example.com: Your order is out for delivery
// WhatsApp to 98470 12345: Your order is out for delivery`,
      alternatives: [
        {
          language: 'ts',
          code: `const forAsha: OrderNotifier = new SmsOrderNotifier('FOODAPP');
const forArjun: OrderNotifier = new EmailOrderNotifier();
const forJoseph: OrderNotifier = new WhatsAppOrderNotifier();

forAsha.notifyStatus('98765 43210', 'out for delivery');
forArjun.notifyStatus('arjun@example.com', 'out for delivery');
forJoseph.notifyStatus('98470 12345', 'out for delivery');
// SMS from FOODAPP to 98765 43210: Your order is out for delivery
// Email from orders@foodapp.example to arjun@example.com: Your order is out for delivery
// WhatsApp to 98470 12345: Your order is out for delivery`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Three variables of the same type, and the same `notifyStatus` code ran three times. Each time it reached `createSender()`, the object’s own class answered: an SMS sender, an email sender, a WhatsApp sender. The sending logic never named any of them.\n\n**Write the steps once. Let each subclass choose the one object those steps need.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'The factory method is a step in a bigger method',
      text: '`notifyStatus` fixes the order of the steps, and one of those steps is left to subclasses. That shape is the [Template Method](lesson:template-method) pattern. A factory method is very often called from inside a template method, as it is here. Head office’s card is a template method; “choose the cup” is the factory method inside it.',
    },
    { kind: 'heading', text: 'A lighter alternative: the simple factory' },
    {
      kind: 'text',
      text: 'Go back to the switch in the first `OrderNotifier`. The simplest fix is to move it into a class of its own whose only job is creating senders. It has one static method, and any class that needs a sender calls it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NotificationFactory.java',
      caption: 'A simple factory: the switch and the setup now live in one place.',
      code: `public final class NotificationFactory {
    private NotificationFactory() {
    }

    public static NotificationSender create(Channel channel) {
        return switch (channel) {
            case EMAIL -> new EmailSender("orders@foodapp.example");
            case SMS -> new SmsSender("FOODAPP");
            case WHATSAPP -> new WhatsAppSender();
        };
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'notificationFactory.ts',
          code: `class NotificationFactory {
  private constructor() {}

  static create(channel: Channel): NotificationSender {
    switch (channel) {
      case 'EMAIL':
        return new EmailSender('orders@foodapp.example');
      case 'SMS':
        return new SmsSender('FOODAPP');
      case 'WHATSAPP':
        return new WhatsAppSender();
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The private constructor stops anyone from creating a `NotificationFactory` object: it is only a home for the static method.\n\nIn Java, a `switch` expression over an enum must cover every constant. Add `PUSH` to `Channel` and this method stops compiling until it handles it. TypeScript gives the same check here: if a case is missing, the method can end without returning a sender, and strict mode reports it.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The login screen asks for a channel and gets back the interface type.',
      code: `NotificationSender sender = NotificationFactory.create(Channel.SMS);
sender.send("98765 43210", "Your OTP is 4821");
// SMS from FOODAPP to 98765 43210: Your OTP is 4821`,
      alternatives: [
        {
          language: 'ts',
          code: `const sender = NotificationFactory.create('SMS');
sender.send('98765 43210', 'Your OTP is 4821');
// SMS from FOODAPP to 98765 43210: Your OTP is 4821`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The login code asked for the SMS channel by value and got back a `NotificationSender`. It never wrote `new SmsSender`. The order updates and the OTP code can now share this one switch instead of copying it.\n\nOften that is all you need. It still has limits. The factory is one class that knows every product, so a new channel still means editing it. And callers name `NotificationFactory` directly, so a test cannot slip in a different factory.',
    },
    { kind: 'heading', text: 'Simple factory or Factory Method?' },
    {
      kind: 'table',
      columns: ['', 'Simple factory', 'Factory Method'],
      rows: [
        ['What picks the class', 'A switch on a parameter', 'Which subclass of the creator you use'],
        ['Kind of method', 'Usually `static`', 'An instance method that subclasses override'],
        ['Adding a product', 'Edit the factory’s switch', 'Add a new concrete creator; existing code is untouched'],
        ['Where creation sits', 'Outside the class that uses the product', 'Inside the creator’s own class tree, next to the logic that uses it'],
        ['A classic GoF pattern?', 'No, a common idiom', 'Yes'],
        ['Good fit', 'A few products chosen by a value (from config, a request, user input)', 'A base class with real logic that leaves one creation step to subclasses'],
      ],
    },
    {
      kind: 'text',
      text: 'Do not confuse either with a **static factory method**: any static method that returns an object instead of a constructor, such as Java’s `List.of(…)`. Joshua Bloch’s *Effective Java* (3rd edition) recommends them in Item 1, "Consider static factory methods instead of constructors." A static factory method can return different classes, has a descriptive name, and need not create a new object each time. It is a useful habit, and not the Factory Method pattern.\n\n**A simple factory chooses by value. Factory Method chooses by subclass.**',
    },
    {
      kind: 'think',
      question: 'Instead of a subclass per channel, why not pass the sender into the `OrderNotifier` constructor?',
      answer: 'Often that is the better design. Passing in a ready object is dependency injection, from [Dependency inversion and injection](lesson:dependency-inversion), and it avoids a subclass per product. Factory Method earns its place in two cases. First, when the creator must decide *when* to create, for example a fresh object for every call, or none at all until it is needed. Second, when you are writing a base class or framework that others extend: they override one method and inherit the rest. In modern Java you can also pass a `Supplier<NotificationSender>`, a small object whose `get()` creates a sender, which gives the “when” without subclasses.',
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'list',
      items: [
        '**Use it** when a class has real logic that needs a product, and different subclasses need different products.',
        '**Use it** when you write a base class or framework and want users to plug in their own product by overriding one method.',
        '**Use a simple factory instead** when the choice depends on a value at run time, such as each customer’s preferred channel stored in the database. A subclass per value would not help there.',
        '**Skip both** when there is only one product class. `new EmailSender(…)` in one place is clear. Add a factory when a second product or a real need appears.',
        '**Watch the cost:** one concrete creator per product. With many products, the two parallel class trees get tiresome, and injection or a simple factory may be lighter.',
      ],
    },
    { kind: 'heading', text: 'In real libraries' },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'In the JDK',
      text: '**Factory Method.** `Iterable.iterator()` is a factory method. Every Java collection class implements it to return its own iterator class, and a for-each loop works only with the `Iterator` interface. The loop never learns which class it got.\n\n**Static factory.** `EnumSet.noneOf(…)` returns a different class depending on the enum’s size. In the OpenJDK 21 source, it returns a `RegularEnumSet` when the enum has 64 constants or fewer, and a `JumboEnumSet` otherwise. Callers only ever see `EnumSet`.',
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '**[Abstract Factory](lesson:abstract-factory)**: the next lesson. An abstract factory is often a set of factory methods, one per product in a family.',
        '**[Template Method](lesson:template-method)**: factory methods are usually called from template methods, as `notifyStatus` calls `createSender`.',
        '**[Iterator](lesson:iterator)**: `iterator()` is the classic factory method; each collection returns its own iterator.',
        '**[Prototype](lesson:prototype)**: creates objects by copying a ready-made one instead of subclassing a creator.',
        '**[Builder](lesson:builder)**: for when creating one object takes many steps, not when the question is which class to create.',
      ],
    },
  ],
  takeaways: [
    'Factory Method lets a creator class use a product while its subclasses decide which concrete class that product is.',
    'The creator has real logic. It calls its own factory method, `createSender()`, instead of using `new` on a concrete class.',
    'Each concrete creator overrides only the factory method. A new product means a new subclass, with no edits to existing code.',
    'A simple factory, a static method with a switch, is a common idiom and often enough. It chooses by value; Factory Method chooses by subclass.',
    'Prefer injecting a ready object when the creator does not need to control when products are created.',
  ],
  explainIt:
    'Factory Method separates the code that uses an object from the decision of which class to create. Think of a coffee chain whose head office writes the serving steps but lets each outlet choose the cup. The creator, an abstract `OrderNotifier`, has the real logic in `notifyStatus`, and where it needs a sender it calls its own abstract `createSender()` method. Subclasses such as `SmsOrderNotifier` override just that method to return an `SmsSender`, so the sending logic never names a concrete class. Adding a channel means adding one subclass rather than editing a switch. A simple factory, a static method with a switch, is lighter when the choice comes from a value at run time. `Iterable.iterator()` is a real factory method: each Java collection returns its own iterator.',
  references: [
    {
      title: 'Factory Method',
      url: 'https://refactoring.guru/design-patterns/factory-method',
      source: 'Refactoring.Guru',
      note: 'An illustrated walkthrough with structure, pros and cons, and code in many languages.',
    },
    {
      title: 'Effective Java, 3rd Edition (table of contents)',
      url: 'https://www.informit.com/store/effective-java-9780134686097',
      source: 'InformIT (Pearson)',
      note: 'Item 1 covers static factory methods and why they often beat constructors.',
    },
    {
      title: 'Interface Iterable<T>',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Iterable.html',
      source: 'Java SE 21 API documentation',
      note: 'The `iterator()` factory method that every collection implements.',
    },
  ],
});
