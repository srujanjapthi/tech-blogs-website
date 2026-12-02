import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: pulling the shared part into a superclass ---------- */

const SEND = '+ send(to: String, text: String): void';
const COUNT = '+ getSentCount(): int';
const DELIVER = '# deliver(to: String, message: String): void';

const cEmailOld: DiagramNode = {
  id: 'email-old',
  label: 'EmailSender',
  kind: 'class',
  x: 200,
  y: 330,
  members: ['- appName: String', '- fromAddress: String', '- sentCount: int', '---', SEND, COUNT],
  info: '**EmailSender** before the change. It holds the app name, the counter and the checks in `send`, exactly like `SmsSender` does.',
};

const cSmsOld: DiagramNode = {
  id: 'sms-old',
  label: 'SmsSender',
  kind: 'class',
  x: 600,
  y: 330,
  members: ['- appName: String', '- sentCount: int', '---', SEND, COUNT],
  info: '**SmsSender** before the change. Apart from the line that prints the SMS, its code is a copy of `EmailSender`’s.',
};

const cBase: DiagramNode = {
  id: 'base',
  label: 'NotificationSender',
  kind: 'class',
  x: 400,
  y: 100,
  members: ['- appName: String', '- sentCount: int', '---', SEND, COUNT, DELIVER],
  hidden: true,
  info: '**NotificationSender**, the superclass. It holds everything every sender shares: the app name, the counter, the checks in `send`, and a `deliver` step that subclasses replace.',
};

const cEmail: DiagramNode = {
  id: 'email',
  label: 'EmailSender',
  kind: 'class',
  x: 200,
  y: 330,
  members: ['- fromAddress: String', '---', DELIVER],
  hidden: true,
  info: '**EmailSender** after the change. It declares only what is different about email: the address it sends from, and how `deliver` works.',
};

const cSms: DiagramNode = {
  id: 'sms',
  label: 'SmsSender',
  kind: 'class',
  x: 600,
  y: 330,
  members: [SEND, DELIVER],
  hidden: true,
  info: '**SmsSender** after the change. It replaces `send` to add a length check, then calls the superclass version. It replaces `deliver` to print an SMS.',
};

/* ---------- Diagram 2: constructor chaining ---------- */

const kCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 75,
  y: 130,
  w: 120,
  info: 'The code that runs `new EmailSender("FoodApp", "orders@example.com")`.',
};

const kEmail: DiagramNode = {
  id: 'k-email',
  label: 'EmailSender()',
  sublabel: 'constructor',
  kind: 'generic',
  x: 270,
  y: 130,
  w: 170,
  info: 'The `EmailSender` constructor. Its first line is `super(appName)`, which hands the app name to the parent constructor.',
};

const kBase: DiagramNode = {
  id: 'k-base',
  label: 'NotificationSender()',
  sublabel: 'constructor',
  kind: 'generic',
  x: 495,
  y: 130,
  w: 200,
  info: 'The `NotificationSender` constructor. It checks and stores the app name, the part of the object that belongs to the superclass.',
};

const kObject: DiagramNode = {
  id: 'k-object',
  label: 'Object()',
  sublabel: 'Java only',
  kind: 'generic',
  x: 695,
  y: 130,
  w: 110,
  info: 'In Java, every class without `extends` silently extends `Object`, so its constructor runs at the top of every chain. A TypeScript class without `extends` has no parent constructor to call.',
};

/* ---------- Diagram 3: the finished family ---------- */

const DELIVER_FULL = '# deliver(to: String, message: String): void';

const gBase: DiagramNode = {
  id: 'f-base',
  label: 'NotificationSender',
  kind: 'class',
  stereotype: 'abstract',
  x: 400,
  y: 112,
  members: [
    '- appName: String',
    '- sentCount: int',
    '---',
    '# NotificationSender(appName: String)',
    '+ send(to: String, text: String): void',
    '+ getSentCount(): int',
    '# maxLength(): int',
    '# abstract deliver(to: String, message: String): void',
  ],
  info: '**NotificationSender**, finished. It is abstract, its constructor is protected, and in the code `send` and `getSentCount` are `final`. `maxLength` sets no limit unless a subclass overrides it.',
};

const gEmail: DiagramNode = {
  id: 'f-email',
  label: 'EmailSender',
  kind: 'class',
  x: 175,
  y: 322,
  members: ['- fromAddress: String', '---', DELIVER_FULL],
  hidden: true,
  info: '**EmailSender**: the address it sends from, and its own `deliver`. Email has no length limit here, so it keeps the parent’s `maxLength`.',
};

const gSms: DiagramNode = {
  id: 'f-sms',
  label: 'SmsSender',
  kind: 'class',
  x: 625,
  y: 322,
  members: ['# maxLength(): int', DELIVER_FULL],
  hidden: true,
  info: '**SmsSender**, a `final` class in the Java code. It no longer overrides `send`. `maxLength` returns 160, and `deliver` prints an SMS.',
};

const gPush: DiagramNode = {
  id: 'f-push',
  label: 'PushSender',
  kind: 'class',
  x: 400,
  y: 462,
  members: [DELIVER_FULL],
  hidden: true,
  info: '**PushSender**: one constructor and one method. Everything else comes with `extends`.',
};

/* ---------- Diagrams 4 and 5: the fragile base class ---------- */

const fCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 80,
  y: 175,
  w: 120,
  info: 'The code that creates a `CountingOrderHistory` and calls `addAll` with three order IDs.',
};

const fSubAddAll: DiagramNode = {
  id: 'sub-addall',
  label: 'addAll(ids)',
  sublabel: 'in CountingOrderHistory',
  kind: 'generic',
  x: 335,
  y: 85,
  w: 200,
  info: 'The subclass’s `addAll`. It adds the number of IDs to its counter, then calls the superclass version with `super.addAll(ids)`.',
};

const fBaseAddAll: DiagramNode = {
  id: 'base-addall',
  label: 'addAll(ids)',
  sublabel: 'in OrderHistory',
  kind: 'generic',
  x: 640,
  y: 85,
  w: 200,
  info: 'The superclass’s `addAll`. It loops over the IDs and calls `add` for each one. That loop is an internal detail, written in no contract.',
};

const fSubAdd: DiagramNode = {
  id: 'sub-add',
  label: 'add(id)',
  sublabel: 'in CountingOrderHistory',
  kind: 'generic',
  x: 335,
  y: 265,
  w: 200,
  info: 'The subclass’s `add`. It adds 1 to its counter, then calls `super.add(id)` to store the ID.',
};

const fBaseAdd: DiagramNode = {
  id: 'base-add',
  label: 'add(id)',
  sublabel: 'in OrderHistory',
  kind: 'generic',
  x: 640,
  y: 265,
  w: 200,
  info: 'The superclass’s `add`. It stores one ID in the private list.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Asha’s biryani has just left the restaurant, and her phone buzzes: "[FoodApp] Your order is out for delivery." Behind that one message sits a class whose only job is sending updates. The app started with email. When SMS came along, a developer copied the email class and changed one line.\n\nEach sender puts the app’s name in front of the text, refuses a blank message, and counts how many messages it has sent. Here’s the email sender.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'EmailSender.java',
      caption: 'The first sender. Only one line in it is really about email.',
      code: `import java.util.Objects;

public class EmailSender {
    private final String appName;
    private final String fromAddress;
    private int sentCount;

    public EmailSender(String appName, String fromAddress) {
        this.appName = Objects.requireNonNull(appName, "appName");
        this.fromAddress = Objects.requireNonNull(fromAddress, "fromAddress");
    }

    public void send(String to, String text) {
        if (text.isBlank()) {
            throw new IllegalArgumentException("text cannot be blank");
        }
        String message = "[" + appName + "] " + text;
        System.out.println("Email from " + fromAddress + " to " + to + ": " + message);
        sentCount++;
    }

    public int getSentCount() {
        return sentCount;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'emailSender.ts',
          code: `class EmailSender {
  private readonly appName: string;
  private readonly fromAddress: string;
  private sentCount = 0;

  constructor(appName: string, fromAddress: string) {
    this.appName = appName;
    this.fromAddress = fromAddress;
  }

  send(to: string, text: string): void {
    if (text.trim() === '') {
      throw new RangeError('text cannot be blank');
    }
    const message = \`[\${this.appName}] \${text}\`;
    console.log(\`Email from \${this.fromAddress} to \${to}: \${message}\`);
    this.sentCount++;
  }

  getSentCount(): number {
    return this.sentCount;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Read `send` from top to bottom. It refuses a blank text, puts `[FoodApp]` in front, prints the email and adds one to the counter. Four steps, and only the print line has anything to do with email.\n\nNow the SMS sender, written by copying that class. Compare the two line by line.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsSender.java',
      caption: 'The copy. Everything except the print line is repeated.',
      code: `public class SmsSender {
    private final String appName;
    private int sentCount;

    public SmsSender(String appName) {
        this.appName = Objects.requireNonNull(appName, "appName");
    }

    public void send(String to, String text) {
        if (text.isBlank()) {
            throw new IllegalArgumentException("text cannot be blank");
        }
        String message = "[" + appName + "] " + text;
        System.out.println("SMS to " + to + ": " + message);
        sentCount++;
    }

    public int getSentCount() {
        return sentCount;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'smsSender.ts',
          code: `class SmsSender {
  private readonly appName: string;
  private sentCount = 0;

  constructor(appName: string) {
    this.appName = appName;
  }

  send(to: string, text: string): void {
    if (text.trim() === '') {
      throw new RangeError('text cannot be blank');
    }
    const message = \`[\${this.appName}] \${text}\`;
    console.log(\`SMS to \${to}: \${message}\`);
    this.sentCount++;
  }

  getSentCount(): number {
    return this.sentCount;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The only real difference is the print line. Everything else was copied, and copies cost something later:',
    },
    {
      kind: 'list',
      items: [
        '**Every fix is made twice.** If the blank check must also reject very long messages, both classes change, and it’s easy to forget one.',
        '**Push notifications mean a third copy.** Each new channel repeats the same twenty lines.',
        '**Nothing says they belong together.** To the compiler, the two classes are unrelated. Code can’t accept "any sender" without listing each class.',
      ],
    },
    {
      kind: 'text',
      text: 'The two classes are the same kind of thing. An email sender *is a* notification sender, and so is an SMS sender. **Inheritance** lets you write the shared part once, in one class, and build each sender on top of it.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Inheritance', meaning: 'Building a new class on top of an existing one. The new class gets the existing class’s fields and methods, and adds or changes some.' },
        { term: 'Superclass', meaning: 'The class that is built on. Also called the **parent** class or **base** class.' },
        { term: 'Subclass', meaning: 'The class built on top of it. Also called the **child** class or **derived** class.' },
        { term: 'extends', meaning: 'The keyword that makes a subclass, in both Java and TypeScript: `class EmailSender extends NotificationSender`.' },
        { term: 'Override', meaning: 'To replace an inherited method with a new version that has the same name and parameters.' },
        { term: 'Is-a relationship', meaning: 'The test for inheritance: every object of the subclass is also, truly, an object of the superclass.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A restaurant chain',
      text: 'Think of a restaurant chain. Head office writes one operations manual: how to take an order, how to bill, how to pack. Each outlet follows that manual and adds only its local menu and its own way of doing the few steps head office leaves open. A new outlet opens in a week, because it doesn’t rewrite the manual. That’s inheritance: head office is the superclass, each outlet is a subclass.',
    },
    {
      kind: 'table',
      caption: 'How the restaurant chain maps to the code in this lesson.',
      columns: ['In the chain', 'In the code'],
      rows: [
        ['Head office’s operations manual', 'The superclass, `NotificationSender`'],
        ['An outlet in Pune or Kochi', 'A subclass, such as `SmsSender`'],
        ['A step each outlet does its own way', 'An overridden method, `deliver`'],
        ['A rule no outlet may change, such as billing', 'A `final` method, `send`'],
        ['Head office itself serves no food', 'An abstract class: it cannot be created on its own'],
        ['Head office sets up before the outlet adds its touches', 'Constructor chaining: the parent’s constructor runs first'],
      ],
    },
    { kind: 'heading', text: 'A superclass holds what is shared' },
    {
      kind: 'text',
      text: 'Start by moving everything the two senders share into one class, `NotificationSender`. It keeps the app name, the counter and the checks. The one part that differs, actually delivering the message, moves into its own method, `deliver`.\n\n`deliver` is marked `protected`. A protected member can be used by the class itself and by its subclasses, but not by other code. (In Java, other classes in the same package may use it too.) Other code should call `send`, which runs the checks. Only subclasses need to touch `deliver`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NotificationSender.java',
      caption: 'The superclass: the shared fields and steps, written once.',
      code: `public class NotificationSender {
    private final String appName;
    private int sentCount;

    public NotificationSender(String appName) {
        this.appName = Objects.requireNonNull(appName, "appName");
    }

    public void send(String to, String text) {
        if (text.isBlank()) {
            throw new IllegalArgumentException("text cannot be blank");
        }
        deliver(to, "[" + appName + "] " + text);
        sentCount++;
    }

    public int getSentCount() {
        return sentCount;
    }

    // Subclasses replace this with real delivery.
    protected void deliver(String to, String message) {
        System.out.println("(no channel) " + to + ": " + message);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'notificationSender.ts',
          code: `class NotificationSender {
  private readonly appName: string;
  private sentCount = 0;

  constructor(appName: string) {
    this.appName = appName;
  }

  send(to: string, text: string): void {
    if (text.trim() === '') {
      throw new RangeError('text cannot be blank');
    }
    this.deliver(to, \`[\${this.appName}] \${text}\`);
    this.sentCount++;
  }

  getSentCount(): number {
    return this.sentCount;
  }

  // Subclasses replace this with real delivery.
  protected deliver(to: string, message: string): void {
    console.log(\`(no channel) \${to}: \${message}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`NotificationSender` now owns every rule. `send` checks the text, builds the message, calls `deliver` and counts. `deliver` does almost nothing yet: it’s the one step each channel will fill in.\n\nNow the email sender. `extends NotificationSender` makes it a subclass, so it gets `send` and `getSentCount` without writing them. It adds one field, `fromAddress`, and **overrides** `deliver` with a version that sends email.\n\nTwo details are worth reading slowly. The constructor’s first line, `super(appName)`, runs the superclass constructor, which stores the app name. And `@Override` asks the Java compiler to check that `deliver` really replaces an inherited method. TypeScript’s `override` keyword does the same job: if no parent method has that name, compiling fails.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'EmailSender.java',
      caption: 'A subclass declares only what is different.',
      code: `public class EmailSender extends NotificationSender {
    private final String fromAddress;

    public EmailSender(String appName, String fromAddress) {
        super(appName);
        this.fromAddress = Objects.requireNonNull(fromAddress, "fromAddress");
    }

    @Override
    protected void deliver(String to, String message) {
        System.out.println("Email from " + fromAddress + " to " + to + ": " + message);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'emailSender.ts',
          code: `class EmailSender extends NotificationSender {
  private readonly fromAddress: string;

  constructor(appName: string, fromAddress: string) {
    super(appName);
    this.fromAddress = fromAddress;
  }

  protected override deliver(to: string, message: string): void {
    console.log(\`Email from \${this.fromAddress} to \${to}: \${message}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`EmailSender` went from twenty-odd lines to one field, a constructor and one method. The checks, the prefix and the counter now come from its parent.\n\nThe SMS sender shows the other use of `super`. A single SMS holds at most 160 plain characters, so `SmsSender` overrides `send` to check the length first. Then it calls `super.send(to, text)`: "now run the superclass’s version of this method". The blank check and the counter still happen, in one place.\n\n`SmsSender` can’t write `sentCount++` itself. The field is private to `NotificationSender`. Every `SmsSender` object has that field, but only `NotificationSender`’s own code may touch it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsSender.java',
      caption: 'Overriding send to add a check, then calling the parent’s version.',
      code: `public class SmsSender extends NotificationSender {
    private static final int MAX_LENGTH = 160;

    public SmsSender(String appName) {
        super(appName);
    }

    @Override
    public void send(String to, String text) {
        if (text.length() > MAX_LENGTH) {
            throw new IllegalArgumentException("SMS is limited to " + MAX_LENGTH + " characters");
        }
        super.send(to, text);
    }

    @Override
    protected void deliver(String to, String message) {
        System.out.println("SMS to " + to + ": " + message);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'smsSender.ts',
          code: `class SmsSender extends NotificationSender {
  private static readonly MAX_LENGTH = 160;

  constructor(appName: string) {
    super(appName);
  }

  override send(to: string, text: string): void {
    if (text.length > SmsSender.MAX_LENGTH) {
      throw new RangeError(\`SMS is limited to \${SmsSender.MAX_LENGTH} characters\`);
    }
    super.send(to, text);
  }

  protected override deliver(to: string, message: string): void {
    console.log(\`SMS to \${to}: \${message}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'When your code calls `sms.send(...)`, three pieces run in order. `SmsSender`’s own `send` checks the length. `super.send` runs the shared checks and adds the prefix. Then `deliver` runs, and because the object is an `SmsSender`, it’s `SmsSender`’s version that prints.\n\nThis first version has two flaws, and we’ll fix both before the lesson ends. The check measures only `text`, but the SMS also carries the `[FoodApp] ` prefix, so a 160-character text goes out as 170 characters. And `NotificationSender` accepts any text that isn’t blank, while `SmsSender` quietly refuses long ones. Code written for the parent has no reason to expect that. A subclass that demands more than its parent before a method will run has a stricter precondition, and [Liskov substitution](lesson:liskov-substitution) shows why that breaks code.\n\nHere’s the whole change as a class diagram. In UML, inheritance is a solid line with a hollow triangle, and the triangle always points at the superclass.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From two copies to one superclass',
        width: 800,
        height: 440,
        nodes: [cEmailOld, cSmsOld, cBase, cEmail, cSms],
        edges: [
          { id: 'email-base', from: 'email', to: 'base', relation: 'inherits', hidden: true },
          { id: 'sms-base', from: 'sms', to: 'base', relation: 'inherits', hidden: true },
        ],
        steps: [
          {
            title: 'Two unrelated classes',
            caption: 'Before the change, `EmailSender` and `SmsSender` stand alone. No line joins them, so to the compiler they have nothing in common.',
            focus: ['email-old', 'sms-old'],
          },
          {
            title: 'The same lines, twice',
            caption: 'Every member of `SmsSender` also appears in `EmailSender`. Only `fromAddress` and one print line inside `send` differ.',
            focus: ['email-old', 'sms-old'],
            nodeState: { 'email-old': { tone: 'warn', badge: 'copy' }, 'sms-old': { tone: 'warn', badge: 'copy' } },
            inspect: [
              {
                label: 'Repeated in both classes',
                content: '- appName: String\n- sentCount: int\n+ send(to, text)      (all but one line)\n+ getSentCount(): int',
                language: 'text',
              },
            ],
          },
          {
            title: 'A superclass for the shared part',
            caption: '`NotificationSender` takes the shared fields and methods. The one step that differs between channels becomes its own method, `deliver`. The `#` in front of it means protected.',
            show: ['base'],
            focus: ['base'],
          },
          {
            title: 'EmailSender extends it',
            caption: '`EmailSender` shrinks to what is special about email: `fromAddress` and its own `deliver`. The solid line with a hollow triangle at `NotificationSender` means "is a kind of".',
            hide: ['email-old'],
            show: ['email', 'email-base'],
            focus: ['email', 'base'],
            activeEdges: ['email-base'],
          },
          {
            title: 'SmsSender extends it too',
            caption: '`SmsSender` keeps two methods. It overrides `send` to add a length check, and `deliver` to print an SMS. Its own fields are gone: they live in the superclass now.',
            hide: ['sms-old'],
            show: ['sms', 'sms-base'],
            focus: ['sms', 'base'],
            activeEdges: ['sms-base'],
          },
          {
            title: 'A method listed again means overridden',
            caption: 'By convention, a subclass box does not repeat the members it inherits. When a subclass lists a method its parent already has, as both do with `deliver`, it overrides that method.',
            focus: ['base', 'email', 'sms'],
            activeEdges: ['email-base', 'sms-base'],
          },
          {
            title: 'What one EmailSender object holds',
            caption: 'An `EmailSender` object has all three fields, two of them declared by its superclass. It can answer every public method of both classes.',
            focus: ['email', 'base'],
            activeEdges: ['email-base'],
            inspect: [
              {
                label: 'email: EmailSender',
                content: 'appName     = "FoodApp"     (from NotificationSender)\nsentCount   = 0             (from NotificationSender)\nfromAddress = "orders@example.com"',
                language: 'text',
              },
              {
                label: 'Methods it can run',
                content: 'send(to, text)     inherited\ngetSentCount()     inherited\ndeliver(to, msg)   its own version',
                language: 'text',
              },
            ],
          },
          {
            title: 'Adding a channel',
            caption: 'A push sender is now one small subclass with one method. The checks, the prefix and the counter come for free, and a fix to them is made once.',
            focus: ['base', 'email', 'sms'],
            activeEdges: ['email-base', 'sms-base'],
            inspect: [
              {
                label: 'Adding push notifications',
                content: 'new:      PushSender extends NotificationSender\nwrites:   deliver(to, message)\ninherits: send, getSentCount, appName, sentCount',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A subclass says only what is different. Everything it shares lives in the parent, written once.**',
    },
    { kind: 'heading', text: 'Constructor chaining' },
    {
      kind: 'text',
      text: 'Constructors aren’t inherited. `EmailSender` doesn’t get `NotificationSender`’s constructor. Instead, each constructor must first let its parent set up the parent’s part of the object. That is what `super(appName)` does.\n\nIn Java 21, a call to `super(...)` must be the first statement of a constructor. If you leave it out, the compiler inserts `super()` with no arguments, and compiling fails if the parent has no such constructor. TypeScript has a similar rule: a subclass constructor must call `super(...)` before it uses `this`. Each constructor calls its parent’s in turn, all the way up. This is called **constructor chaining**.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'new EmailSender(...) runs three constructors',
        width: 800,
        height: 250,
        nodes: [kCode, kEmail, kBase, kObject],
        edges: [
          { id: 'c-e', from: 'code', to: 'k-email' },
          { id: 'e-b', from: 'k-email', to: 'k-base' },
          { id: 'b-o', from: 'k-base', to: 'k-object' },
        ],
        steps: [
          {
            title: 'new creates an empty object',
            caption: 'Your code runs `new EmailSender("FoodApp", "orders@example.com")`. Memory for the whole object is set aside, and every field starts at its default value. Then the `EmailSender` constructor starts.',
            focus: ['code', 'k-email'],
            activeEdges: ['c-e'],
            packets: [{ path: ['code', 'k-email'], label: 'new EmailSender' }],
            inspect: [{ label: 'The new object', content: 'appName     = null\nsentCount   = 0\nfromAddress = null', language: 'text' }],
          },
          {
            title: 'super(appName) goes first',
            caption: 'The first line of the `EmailSender` constructor passes the app name up to `NotificationSender`’s constructor. The rest of the `EmailSender` constructor waits.',
            focus: ['k-email', 'k-base'],
            activeEdges: ['e-b'],
            packets: [{ path: ['k-email', 'k-base'], label: 'super("FoodApp")' }],
          },
          {
            title: 'One more level up (Java)',
            caption: '`NotificationSender` has no `extends`, so in Java its parent is `Object`. Its constructor has no `super` line, so the compiler added `super()` for it, and `Object`’s constructor runs.',
            focus: ['k-base', 'k-object'],
            activeEdges: ['b-o'],
            packets: [{ path: ['k-base', 'k-object'], label: 'super()' }],
          },
          {
            title: 'The top of the chain returns',
            caption: '`Object`’s constructor has nothing to set up for us. It returns, and control comes back down one level.',
            focus: ['k-base', 'k-object'],
            activeEdges: ['b-o'],
            packets: [{ path: ['k-object', 'k-base'], label: 'done', tone: 'response' }],
          },
          {
            title: 'The parent sets up its part',
            caption: 'The rest of `NotificationSender`’s constructor runs. It checks the app name and stores it. The superclass’s part of the object is now ready.',
            focus: ['k-base'],
            nodeState: { 'k-base': { tone: 'ok', badge: 'appName set' } },
            inspect: [{ label: 'The new object', content: 'appName     = "FoodApp"\nsentCount   = 0\nfromAddress = null', language: 'text' }],
          },
          {
            title: 'Back to the subclass',
            caption: '`NotificationSender`’s constructor returns to the line after `super(appName)` in the `EmailSender` constructor.',
            focus: ['k-email', 'k-base'],
            activeEdges: ['e-b'],
            packets: [{ path: ['k-base', 'k-email'], label: 'done', tone: 'response' }],
          },
          {
            title: 'The subclass sets up its part',
            caption: 'The `EmailSender` constructor stores `fromAddress`. Because the parent ran first, a subclass constructor can rely on the parent’s fields being ready.',
            focus: ['k-email'],
            nodeState: { 'k-email': { tone: 'ok', badge: 'from set' } },
            inspect: [{ label: 'The new object', content: 'appName     = "FoodApp"\nsentCount   = 0\nfromAddress = "orders@example.com"', language: 'text' }],
          },
          {
            title: 'A finished object',
            caption: '`new` hands your code a reference to the finished `EmailSender`. Every constructor in its family ran exactly once, from the top of the chain down.',
            focus: ['code', 'k-email'],
            activeEdges: ['c-e'],
            packets: [{ path: ['k-email', 'code'], label: 'reference', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Here are both senders in use. Notice that `getSentCount()` works on each, though neither subclass declares it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Two subclasses, one shared set of rules.',
      code: `public class Main {
    public static void main(String[] args) {
        EmailSender email = new EmailSender("FoodApp", "orders@example.com");
        SmsSender sms = new SmsSender("FoodApp");

        email.send("asha@example.com", "Your order is confirmed.");
        sms.send("98765 43210", "Your order is out for delivery.");
        sms.send("98765 43210", "Your order has arrived.");

        System.out.println(email.getSentCount() + " email, " + sms.getSentCount() + " SMS");
        // Email from orders@example.com to asha@example.com: [FoodApp] Your order is confirmed.
        // SMS to 98765 43210: [FoodApp] Your order is out for delivery.
        // SMS to 98765 43210: [FoodApp] Your order has arrived.
        // 1 email, 2 SMS
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const email = new EmailSender('FoodApp', 'orders@example.com');
const sms = new SmsSender('FoodApp');

email.send('asha@example.com', 'Your order is confirmed.');
sms.send('98765 43210', 'Your order is out for delivery.');
sms.send('98765 43210', 'Your order has arrived.');

console.log(\`\${email.getSentCount()} email, \${sms.getSentCount()} SMS\`);
// Email from orders@example.com to asha@example.com: [FoodApp] Your order is confirmed.
// SMS to 98765 43210: [FoodApp] Your order is out for delivery.
// SMS to 98765 43210: [FoodApp] Your order has arrived.
// 1 email, 2 SMS`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Three messages went out, each in its own channel’s format, and each sender kept its own count. Neither subclass wrote a single check.\n\nOne line inside `send` deserves a closer look: `deliver(to, …)`. The code for `send` lives in `NotificationSender`, yet for the email object it ran `EmailSender`’s `deliver`. A call to an overridden method runs the version that belongs to the object’s actual class, even when the call is written in the superclass. [Polymorphism](lesson:polymorphism) is all about this rule.\n\n**Constructors run from the top of the family down. An overridden method is looked up from the object’s own class up.**',
    },
    { kind: 'heading', text: 'Abstract classes and final' },
    {
      kind: 'text',
      text: 'Three weak spots remain. First, nothing stops anyone from writing `new NotificationSender("FoodApp")`. That object would print "(no channel)" and deliver nothing, because a plain notification sender makes no sense. Second, `SmsSender` overrides `send`. A future subclass could override it too and forget to call `super.send`, silently skipping the blank check and the counter. Third, the SMS length check still has both flaws from earlier.\n\nAll three fixes go into `NotificationSender`:',
    },
    {
      kind: 'list',
      items: [
        '**`abstract class`**: an **abstract class** cannot be created with `new`. It exists only to be extended.',
        '**`abstract` on `deliver`**: an **abstract method** has a signature but no body. Every subclass that is not itself abstract must provide one, or it does not compile.',
        '**A `maxLength()` method**: the length limit becomes the parent’s own rule. `send` checks the full message, prefix included, against `maxLength()`. The parent’s version sets no limit, and a channel that has one overrides it.',
        '**`final` on `send` and `getSentCount`**: subclasses can no longer override them, so the checks and the counter always run.',
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NotificationSender.java',
      caption: 'The finished superclass: cannot be created on its own, and its rules cannot be skipped.',
      code: `public abstract class NotificationSender {
    private final String appName;
    private int sentCount;

    protected NotificationSender(String appName) {
        this.appName = Objects.requireNonNull(appName, "appName");
    }

    // Refuses a blank text, or a message longer than this channel can carry.
    public final void send(String to, String text) {
        if (text.isBlank()) {
            throw new IllegalArgumentException("text cannot be blank");
        }
        String message = "[" + appName + "] " + text;
        if (message.length() > maxLength()) {
            throw new IllegalArgumentException(
                    "message is limited to " + maxLength() + " characters, got " + message.length());
        }
        deliver(to, message);
        sentCount++;
    }

    public final int getSentCount() {
        return sentCount;
    }

    // The longest message this channel can carry. No limit unless a subclass sets one.
    protected int maxLength() {
        return Integer.MAX_VALUE;
    }

    protected abstract void deliver(String to, String message);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'notificationSender.ts',
          code: `abstract class NotificationSender {
  private readonly appName: string;
  private sentCount = 0;

  protected constructor(appName: string) {
    this.appName = appName;
  }

  // Refuses a blank text, or a message longer than this channel can carry.
  // TypeScript has no final methods: a subclass could still override send.
  send(to: string, text: string): void {
    if (text.trim() === '') {
      throw new RangeError('text cannot be blank');
    }
    const message = \`[\${this.appName}] \${text}\`;
    if (message.length > this.maxLength()) {
      throw new RangeError(
        \`message is limited to \${this.maxLength()} characters, got \${message.length}\`,
      );
    }
    this.deliver(to, message);
    this.sentCount++;
  }

  getSentCount(): number {
    return this.sentCount;
  }

  // The longest message this channel can carry. No limit unless a subclass sets one.
  protected maxLength(): number {
    return Infinity;
  }

  protected abstract deliver(to: string, message: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'This is the class behind the `NotificationSender` box in [Reading class diagrams](lesson:reading-class-diagrams), where its name and `deliver` are drawn in italics because they’re abstract. An abstract class can still have fields, a constructor and working methods. Its constructor is `protected` because only subclasses call it, through `super`.\n\nThe length check now sits in `send`, next to the blank check, and it measures the full message. Refusing a message that is too long is now part of what every `NotificationSender` promises, not a surprise one subclass adds. `SmsSender` only has to say what its limit is.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsSender.java',
      caption: 'SmsSender no longer overrides send. It states its limit, and it is final now.',
      code: `public final class SmsSender extends NotificationSender {
    public SmsSender(String appName) {
        super(appName);
    }

    // One SMS holds at most 160 plain characters.
    @Override
    protected int maxLength() {
        return 160;
    }

    @Override
    protected void deliver(String to, String message) {
        System.out.println("SMS to " + to + ": " + message);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'smsSender.ts',
          code: `// TypeScript has no final keyword for classes.
class SmsSender extends NotificationSender {
  constructor(appName: string) {
    super(appName);
  }

  // One SMS holds at most 160 plain characters.
  protected override maxLength(): number {
    return 160;
  }

  protected override deliver(to: string, message: string): void {
    console.log(\`SMS to \${to}: \${message}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`SmsSender` no longer overrides `send`, so the shared `send` always runs in full. It overrides two small methods instead: `maxLength`, to give its limit, and `deliver`, to print an SMS.\n\n`public final class SmsSender` means no class may extend `SmsSender`. Java’s own `String` class is final. Oracle’s Java tutorial says this is particularly useful for an immutable class like `String`. If `String` could be extended, a subclass could behave as if a string’s value had changed. A final class is the same idea as a final method, applied to the whole class.\n\nAdding push notifications is now a small subclass. If it forgot `deliver`, it wouldn’t compile.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PushSender.java',
      caption: 'A third channel: one constructor and one method.',
      code: `public final class PushSender extends NotificationSender {
    public PushSender(String appName) {
        super(appName);
    }

    @Override
    protected void deliver(String to, String message) {
        System.out.println("Push to device " + to + ": " + message);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'pushSender.ts',
          code: `class PushSender extends NotificationSender {
  constructor(appName: string) {
    super(appName);
  }

  protected override deliver(to: string, message: string): void {
    console.log(\`Push to device \${to}: \${message}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`PushSender` wrote one method. The checks, the prefix and the counter came with `extends`. Here’s the finished family at work: a push message, and an SMS that is too long to send.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The finished family in use, including a message SMS refuses.',
      code: `public class Main {
    public static void main(String[] args) {
        PushSender push = new PushSender("FoodApp");
        push.send("device-7f3a", "Your rider is 2 minutes away.");

        SmsSender sms = new SmsSender("FoodApp");
        try {
            sms.send("98765 43210", "x".repeat(200));
        } catch (IllegalArgumentException e) {
            System.out.println("Refused: " + e.getMessage());
        }
        System.out.println(sms.getSentCount());

        // NotificationSender plain = new NotificationSender("FoodApp");
        // does not compile: NotificationSender is abstract

        // Push to device device-7f3a: [FoodApp] Your rider is 2 minutes away.
        // Refused: message is limited to 160 characters, got 210
        // 0
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const push = new PushSender('FoodApp');
push.send('device-7f3a', 'Your rider is 2 minutes away.');

const sms = new SmsSender('FoodApp');
try {
  sms.send('98765 43210', 'x'.repeat(200));
} catch (e) {
  if (!(e instanceof RangeError)) throw e;
  console.log(\`Refused: \${e.message}\`);
}
console.log(sms.getSentCount());

// @ts-expect-error: Cannot create an instance of an abstract class.
const plain = new NotificationSender('FoodApp');

// Push to device device-7f3a: [FoodApp] Your rider is 2 minutes away.
// Refused: message is limited to 160 characters, got 210
// 0`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The push message went out. The long SMS was refused, and it wasn’t counted, because `send` threw an exception before it reached `deliver` or `sentCount++`. The app name prefix, `[FoodApp] `, adds 10 characters to the 200 typed, which is why the error says 210.\n\n**Abstract says "fill in this step". Final says "never change this step". Together they let a parent class keep its promises.**\n\nHere’s the finished family as a class diagram, one class at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The finished sender family',
        width: 800,
        height: 520,
        nodes: [gBase, gEmail, gSms, gPush],
        edges: [
          { id: 'f-email-base', from: 'f-email', to: 'f-base', relation: 'inherits', hidden: true },
          { id: 'f-sms-base', from: 'f-sms', to: 'f-base', relation: 'inherits', hidden: true },
          { id: 'f-push-base', from: 'f-push', to: 'f-base', relation: 'inherits', hidden: true },
        ],
        steps: [
          {
            title: 'An abstract parent',
            caption: 'The finished `NotificationSender` is abstract, so «abstract» sits above its name and nobody can create one with `new`. Its constructor has a `#`: it is protected, because only subclasses call it, through `super`.',
            focus: ['f-base'],
          },
          {
            title: 'Rules that can’t be skipped',
            caption: 'In the code, `send` and `getSentCount` are `final`, so no subclass can replace them. `send` owns every check, including the length check, which asks `maxLength()`. The italic `deliver` is the one gap each channel must fill.',
            focus: ['f-base'],
            inspect: [
              {
                label: 'What send does, in order',
                content: '1. refuse a blank text\n2. message = "[" + appName + "] " + text\n3. refuse it if longer than maxLength()\n4. deliver(to, message)\n5. sentCount++',
                language: 'text',
              },
            ],
          },
          {
            title: 'EmailSender fills in the gap',
            caption: '`EmailSender` adds its `fromAddress` and writes `deliver`. It keeps the parent’s `maxLength`, so an email has no length limit.',
            show: ['f-email', 'f-email-base'],
            focus: ['f-email', 'f-base'],
            activeEdges: ['f-email-base'],
          },
          {
            title: 'SmsSender states its limit',
            caption: '`SmsSender` no longer overrides `send`. It overrides two small methods instead: `maxLength`, which returns 160, and `deliver`. In Java it is a `final` class, so nothing can extend it.',
            show: ['f-sms', 'f-sms-base'],
            focus: ['f-sms', 'f-base'],
            activeEdges: ['f-sms-base'],
          },
          {
            title: 'PushSender writes one method',
            caption: 'A third channel is one small subclass. Leave out `deliver` and it would not compile, because the parent’s `deliver` is abstract.',
            show: ['f-push', 'f-push-base'],
            focus: ['f-push', 'f-base'],
            activeEdges: ['f-push-base'],
          },
          {
            title: 'A 200-character SMS',
            caption: 'The rule lives in the parent, the number in the child. The shared `send` builds a 210-character message, asks `maxLength()`, gets 160 from `SmsSender`, and throws before `deliver` or the counter run.',
            focus: ['f-sms', 'f-base'],
            activeEdges: ['f-sms-base'],
            nodeState: { 'f-sms': { tone: 'error', badge: 'refused' } },
            inspect: [
              {
                label: 'sms.send(to, 200 characters)',
                content: 'message length   = 10 + 200 = 210\nmaxLength()      = 160   (SmsSender’s version)\n210 > 160        -> IllegalArgumentException\ndeliver          not called\nsentCount        still 0',
                language: 'text',
              },
            ],
          },
          {
            title: 'The whole family',
            caption: 'Each channel fills in one gap and may state its limit. The checks, the prefix and the counter live in one place, and no subclass can skip them.',
            focus: ['f-base', 'f-email', 'f-sms', 'f-push'],
            activeEdges: ['f-email-base', 'f-sms-base', 'f-push-base'],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'The inheritance keywords in both languages.',
      columns: ['Keyword', 'Meaning', 'Java', 'TypeScript'],
      rows: [
        ['`extends`', 'Make this class a subclass of that one', 'Yes, one class only', 'Yes, one class only'],
        ['`super(...)`', 'Run the parent constructor', 'First statement of the constructor', 'Before any use of `this`'],
        ['`super.method()`', 'Run the parent’s version of a method', 'Yes', 'Yes'],
        ['`protected`', 'Visible to the class and its subclasses', 'Also to the same package', 'Checked at compile time only'],
        ['`@Override` / `override`', 'Check that a method really replaces an inherited one', '`@Override` annotation', '`override` keyword'],
        ['`abstract`', 'Class cannot be created; method has no body', 'Yes', 'Yes'],
        ['`final`', 'Class cannot be extended; method cannot be overridden', 'Yes', 'No such keyword'],
      ],
    },
    { kind: 'heading', text: 'Is-a, and only one parent' },
    {
      kind: 'text',
      text: 'Use inheritance only when the subclass passes the **is-a** test in every situation. "An SMS sender is a notification sender" is true: anywhere the program needs a notification sender, an SMS sender will do. It keeps every promise `NotificationSender` makes, and even its length limit is a rule the parent declares, through `maxLength()`. That’s the real promise of `extends`, and [Liskov substitution](lesson:liskov-substitution) states it as a rule.\n\nSharing some fields isn’t enough. A customer and a delivery partner both have a name and a phone number. But a delivery partner isn’t a customer, and shouldn’t get `placeOrder()` just because it was inherited.\n\n**Shared fields are not a reason to inherit. A shared identity is.**',
    },
    {
      kind: 'text',
      text: 'A class can extend **only one** class, in both Java and TypeScript. `class A extends B, C` doesn’t compile. A class can implement many interfaces, as [Abstraction and interfaces](lesson:abstraction-and-interfaces) showed, but it has one parent class.\n\nIn Java, a class with no `extends` still has a parent: `Object`. Every class inherits from it, directly or through its ancestors. That is where `toString`, `equals` and `hashCode` come from, which is why [Classes and objects](lesson:classes-and-objects) could override `toString` with `@Override`.',
    },
    {
      kind: 'think',
      question: 'A teammate suggests `class DeliveryPartner extends Customer`, because both need a name, a phone number and an address. What do you say?',
      answer: 'Ask the is-a question: is every delivery partner a customer? No. A partner would inherit customer behavior such as placing orders and order history, which makes no sense for them. And any change to `Customer` would now ripple into `DeliveryPartner`. The shared part is contact details, not identity. Put it in its own small class, say `ContactInfo`, and give both classes a field of that type. Holding an object instead of extending a class is called composition, the subject of [Composition over inheritance](lesson:composition-over-inheritance).',
    },
    { kind: 'heading', text: 'The fragile base class problem' },
    {
      kind: 'text',
      text: 'Inheritance couples a subclass tightly to its superclass. The subclass depends not only on what the parent’s methods promise, but often on *how* they are written. A change inside the parent that keeps every promise can still break a subclass. This is called the **fragile base class problem**.\n\nHere’s a small example. `OrderHistory` stores order IDs. Its `addAll` method happens to call `add` once per ID.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderHistory.java',
      caption: 'A superclass. Notice that addAll is written on top of add.',
      code: `import java.util.ArrayList;
import java.util.List;

public class OrderHistory {
    private final List<String> orderIds = new ArrayList<>();

    public void add(String orderId) {
        orderIds.add(orderId);
    }

    public void addAll(List<String> ids) {
        for (String id : ids) {
            add(id);
        }
    }

    public int size() {
        return orderIds.size();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderHistory.ts',
          code: `class OrderHistory {
  private readonly orderIds: string[] = [];

  add(orderId: string): void {
    this.orderIds.push(orderId);
  }

  addAll(ids: readonly string[]): void {
    for (const id of ids) {
      this.add(id);
    }
  }

  size(): number {
    return this.orderIds.length;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`OrderHistory` keeps the IDs in a private list. `addAll` simply loops and calls `add` for each one, a detail no caller ever sees.\n\nSomeone needs to know how many IDs were ever added, so they write a subclass that counts. It overrides both methods, adds to its counter, and calls the parent’s version. Each method looks correct on its own.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CountingOrderHistory.java',
      caption: 'A subclass that counts additions. Can you spot the bug?',
      code: `public class CountingOrderHistory extends OrderHistory {
    private int addedCount;

    @Override
    public void add(String orderId) {
        addedCount++;
        super.add(orderId);
    }

    @Override
    public void addAll(List<String> ids) {
        addedCount += ids.size();
        super.addAll(ids);
    }

    public int getAddedCount() {
        return addedCount;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'countingOrderHistory.ts',
          code: `class CountingOrderHistory extends OrderHistory {
  private addedCount = 0;

  override add(orderId: string): void {
    this.addedCount++;
    super.add(orderId);
  }

  override addAll(ids: readonly string[]): void {
    this.addedCount += ids.length;
    super.addAll(ids);
  }

  getAddedCount(): number {
    return this.addedCount;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each method adds to the counter, then passes the real work up with `super`. Now add three order IDs in one call, and compare the two numbers.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Three IDs go in. The counter says six.',
      code: `CountingOrderHistory history = new CountingOrderHistory();
history.addAll(List.of("A-1001", "A-1002", "A-1003"));

System.out.println(history.size());           // 3
System.out.println(history.getAddedCount());  // 6`,
      alternatives: [
        {
          language: 'ts',
          code: `const history = new CountingOrderHistory();
history.addAll(['A-1001', 'A-1002', 'A-1003']);

console.log(history.size()); // 3
console.log(history.getAddedCount()); // 6`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Three IDs were stored, but the counter says six. Here’s where the extra three came from.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Why three additions count as six',
        width: 800,
        height: 330,
        nodes: [fCode, fSubAddAll, fBaseAddAll, fSubAdd, fBaseAdd],
        edges: [
          { id: 'c-sa', from: 'code', to: 'sub-addall' },
          { id: 'sa-ba', from: 'sub-addall', to: 'base-addall' },
          { id: 'ba-s', from: 'base-addall', to: 'sub-add' },
          { id: 's-b', from: 'sub-add', to: 'base-add' },
        ],
        steps: [
          {
            title: 'Add three IDs at once',
            caption: 'Your code calls `addAll` on a `CountingOrderHistory`. The object’s class overrides `addAll`, so the subclass’s version runs.',
            focus: ['code', 'sub-addall'],
            activeEdges: ['c-sa'],
            packets: [{ path: ['code', 'sub-addall'], label: 'addAll(3 IDs)' }],
            inspect: [{ label: 'history', content: 'orderIds   = []\naddedCount = 0', language: 'text' }],
          },
          {
            title: 'The subclass counts three',
            caption: 'The subclass adds the size of the list to its counter. So far, so good.',
            focus: ['sub-addall'],
            nodeState: { 'sub-addall': { tone: 'ok', badge: '+3' } },
            inspect: [{ label: 'history', content: 'orderIds   = []\naddedCount = 3', language: 'text' }],
          },
          {
            title: 'super.addAll runs the parent’s loop',
            caption: 'The subclass hands the list to the superclass’s `addAll`, which loops over the IDs.',
            focus: ['sub-addall', 'base-addall'],
            activeEdges: ['sa-ba'],
            packets: [{ path: ['sub-addall', 'base-addall'], label: 'super.addAll' }],
          },
          {
            title: 'The loop calls add, and add is overridden',
            caption: 'The parent’s loop calls `add("A-1001")`. The object is a `CountingOrderHistory`, so this call goes to the subclass’s `add`, not the parent’s.',
            focus: ['base-addall', 'sub-add'],
            activeEdges: ['ba-s'],
            packets: [{ path: ['base-addall', 'sub-add'], label: 'add("A-1001")' }],
          },
          {
            title: 'The same ID is counted again',
            caption: 'The subclass’s `add` adds 1 to the counter. This ID was already counted by `addAll`.',
            focus: ['sub-add'],
            nodeState: { 'sub-add': { tone: 'warn', badge: '+1 again' } },
            inspect: [{ label: 'history', content: 'orderIds   = []\naddedCount = 4', language: 'text' }],
          },
          {
            title: 'The ID is stored',
            caption: 'The subclass’s `add` calls `super.add`, and the parent stores the ID.',
            focus: ['sub-add', 'base-add'],
            activeEdges: ['s-b'],
            packets: [{ path: ['sub-add', 'base-add'], label: 'super.add' }],
            inspect: [{ label: 'history', content: 'orderIds   = [A-1001]\naddedCount = 4', language: 'text' }],
          },
          {
            title: 'The second ID takes the same path',
            caption: 'The loop calls `add("A-1002")`. It passes through the subclass, which counts it again, and is stored.',
            focus: ['base-addall', 'sub-add', 'base-add'],
            activeEdges: ['ba-s', 's-b'],
            packets: [{ path: ['base-addall', 'sub-add', 'base-add'], label: 'add("A-1002")' }],
            inspect: [{ label: 'history', content: 'orderIds   = [A-1001, A-1002]\naddedCount = 5', language: 'text' }],
          },
          {
            title: 'And so does the third',
            caption: 'The same happens for `"A-1003"`.',
            focus: ['base-addall', 'sub-add', 'base-add'],
            activeEdges: ['ba-s', 's-b'],
            packets: [{ path: ['base-addall', 'sub-add', 'base-add'], label: 'add("A-1003")' }],
            inspect: [{ label: 'history', content: 'orderIds   = [A-1001, A-1002, A-1003]\naddedCount = 6', language: 'text' }],
          },
          {
            title: 'Three stored, six counted',
            caption: 'The subclass counted every ID twice: once in its `addAll`, and once more in its `add`, which the parent’s loop called without the subclass knowing.',
            focus: ['code', 'sub-addall'],
            activeEdges: ['c-sa'],
            nodeState: { 'sub-addall': { tone: 'error', badge: 'wrong count' } },
            inspect: [{ label: 'history', content: 'size()          = 3\ngetAddedCount() = 6', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The bug isn’t in either class alone. It comes from a detail of `OrderHistory`: that `addAll` calls `add`. Nothing in its public methods promises that. So the obvious fix is fragile too. Remove the subclass’s `addAll` override, and the count is right today. Then, if a later version of `OrderHistory` stores the list directly without calling `add`, batch additions stop being counted at all. Here are both halves of that story.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The obvious fix, and the parent’s next version',
        width: 800,
        height: 330,
        nodes: [fCode, fBaseAddAll, fSubAdd, fBaseAdd],
        edges: [
          { id: 'c-ba', from: 'code', to: 'base-addall' },
          { id: 'ba-s', from: 'base-addall', to: 'sub-add' },
          { id: 's-b', from: 'sub-add', to: 'base-add' },
        ],
        steps: [
          {
            title: 'The fix: delete the subclass’s addAll',
            caption: 'With no `addAll` of its own, a `CountingOrderHistory` runs the inherited one. Your code adds the same three IDs.',
            focus: ['code', 'base-addall'],
            activeEdges: ['c-ba'],
            packets: [{ path: ['code', 'base-addall'], label: 'addAll(3 IDs)' }],
            inspect: [{ label: 'history', content: 'orderIds   = []\naddedCount = 0', language: 'text' }],
          },
          {
            title: 'Each ID passes through add once',
            caption: 'The parent’s loop calls `add` for each ID. Each call reaches the subclass’s `add`, which counts 1 and then stores the ID with `super.add`.',
            focus: ['base-addall', 'sub-add', 'base-add'],
            activeEdges: ['ba-s', 's-b'],
            nodeState: { 'sub-add': { tone: 'ok', badge: '+1 each' } },
            packets: [{ path: ['base-addall', 'sub-add', 'base-add'], label: 'add(id) x3' }],
            inspect: [{ label: 'history', content: 'orderIds   = [A-1001, A-1002, A-1003]\naddedCount = 3', language: 'text' }],
          },
          {
            title: 'Right, for today',
            caption: 'Three stored, three counted. But the count is right only because the parent’s `addAll` happens to call `add`, and nothing promises that.',
            focus: ['code', 'base-addall', 'sub-add'],
            nodeState: { 'sub-add': { tone: 'ok', badge: 'count 3' } },
            inspect: [{ label: 'history', content: 'size()          = 3\ngetAddedCount() = 3', language: 'text' }],
          },
          {
            title: 'The parent changes inside',
            caption: 'A later version of `OrderHistory` stores the whole list in one go. Every public method still does what it promised, so nobody thinks to tell the subclass.',
            focus: ['base-addall'],
            nodeState: { 'base-addall': { tone: 'warn', badge: 'new version' } },
            inspect: [{ label: 'OrderHistory.addAll, version 2', content: 'public void addAll(List<String> ids) {\n    orderIds.addAll(ids);  // no loop, no add\n}', language: 'java' }],
          },
          {
            title: 'The same call takes a new path',
            caption: 'Your code adds three IDs again. The new `addAll` stores them itself and never calls `add`, so the subclass’s `add` never runs.',
            focus: ['code', 'base-addall', 'sub-add'],
            activeEdges: ['c-ba'],
            nodeState: { 'base-addall': { tone: 'warn', badge: 'new version' }, 'sub-add': { badge: 'never called' } },
            packets: [{ path: ['code', 'base-addall'], label: 'addAll(3 IDs)' }],
            inspect: [{ label: 'history', content: 'orderIds   = [A-1001, A-1002, A-1003]\naddedCount = 0', language: 'text' }],
          },
          {
            title: 'Three stored, none counted',
            caption: 'The parent kept every promise and still broke a subclass it has never seen. That is the fragile base class problem.',
            focus: ['code', 'sub-add'],
            nodeState: { 'sub-add': { tone: 'error', badge: 'count 0' } },
            inspect: [{ label: 'history', content: 'size()          = 3\ngetAddedCount() = 0', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The subclass has to know the parent’s private habits, and the parent can’t change them without breaking subclasses it has never seen. **Inheritance shares code, and it also shares every hidden assumption inside that code.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'The same trap in the JDK',
      text: 'Joshua Bloch’s *Effective Java* (third edition, Item 18, "Favor composition over inheritance") shows this exact bug with Java’s `HashSet`. `HashSet` inherits `addAll` from `AbstractCollection`, whose documentation says it iterates over the collection and adds each object in turn, which means calling `add`. A subclass that counts in both methods counts double. Item 19 gives the matching advice to class authors: "Design and document for inheritance or else prohibit it". The usual way to prohibit it is to make the class `final`.',
    },
    {
      kind: 'list',
      items: [
        '**Inheritance fits** when the is-a test truly holds, the parent was designed to be extended (its overridable methods and their self-calls are documented), and both classes are maintained together, ideally in the same codebase.',
        '**Be careful** when extending a class you don’t control, such as one from a library. Its internals can change in the next version.',
        '**Prefer an alternative** when you only want to reuse some code, or need to mix several behaviors. Holding another object and calling it usually works better. [Composition over inheritance](lesson:composition-over-inheritance) shows how, including a fix for `CountingOrderHistory`.',
      ],
    },
  ],
  takeaways: [
    'A subclass `extends` a superclass and inherits its fields and methods. Put the shared part in the superclass and only the differences in each subclass.',
    'Override a method to replace it; use `@Override` in Java and `override` in TypeScript so the compiler checks it. `super.method()` runs the parent’s version.',
    'Constructors are not inherited. Each one calls its parent’s first with `super(...)`, so construction runs from the top of the family down.',
    'An `abstract` class cannot be created and may leave methods for subclasses to fill in. A `final` class or method (Java only) cannot be extended or overridden.',
    'A class has exactly one parent class. Use inheritance only for a true is-a relationship.',
    'Subclasses depend on how the parent is written, not just on what it promises. That is the fragile base class problem.',
  ],
  explainIt:
    'Inheritance lets a subclass build on a superclass: it inherits the parent’s fields and methods and overrides the ones that should behave differently. In a food delivery app I would put the shared sending logic in an abstract `NotificationSender`, and let `EmailSender`, `SmsSender` and `PushSender` each override one protected `deliver` method. Each subclass constructor calls `super(...)` first, so the parent sets up its part of the object before the child does. I would mark `send` final so no subclass can skip the checks. I use inheritance only for true is-a relationships, because subclasses depend on the parent’s internals and can break when it changes: the fragile base class problem. When I only want to reuse code, I prefer composition.',
  references: [
    {
      title: 'Inheritance',
      url: 'https://docs.oracle.com/javase/tutorial/java/IandI/subclasses.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'Subclasses, superclasses, what is inherited and what is not, with Java syntax.',
    },
    {
      title: 'Using the Keyword super',
      url: 'https://docs.oracle.com/javase/tutorial/java/IandI/super.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'Calling the parent’s methods and constructors, and constructor chaining.',
    },
    {
      title: 'Abstract Methods and Classes',
      url: 'https://docs.oracle.com/javase/tutorial/java/IandI/abstract.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'What abstract classes and methods are, with a short example.',
    },
    {
      title: 'Classes',
      url: 'https://www.typescriptlang.org/docs/handbook/2/classes.html',
      source: 'TypeScript Handbook',
      note: 'The TypeScript side: `extends`, `super`, `protected` and abstract classes.',
    },
    {
      title: 'Effective Java, Third Edition',
      url: 'https://www.informit.com/store/effective-java-9780134686097',
      source: 'Joshua Bloch (Addison-Wesley, 2018)',
      note: 'Items 18 and 19 explain the fragile base class problem and how to design classes for inheritance. Intermediate to advanced.',
    },
  ],
});
