import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: one call, three objects ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'notifyCustomer',
  kind: 'generic',
  x: 110,
  y: 180,
  w: 140,
  info: 'The `notifyCustomer` method. Its parameter has the type `NotificationSender`, and its body is one line: `sender.send(to, text)`.',
};

const rEmail: DiagramNode = {
  id: 'email',
  label: 'email: EmailSender',
  kind: 'object',
  x: 590,
  y: 70,
  w: 210,
  info: 'An `EmailSender` object. It inherits `send` from `NotificationSender` and has its own `deliver`.',
};

const rSms: DiagramNode = {
  id: 'sms',
  label: 'sms: SmsSender',
  kind: 'object',
  x: 590,
  y: 180,
  w: 210,
  info: 'An `SmsSender` object. Same inherited `send`, different `deliver`.',
};

const rPush: DiagramNode = {
  id: 'push',
  label: 'push: PushSender',
  kind: 'object',
  x: 590,
  y: 290,
  w: 210,
  info: 'A `PushSender` object. Same inherited `send`, different `deliver` again.',
};

/* ---------- Diagram 2: the type checks disappear ---------- */

const SEND = '+ send(to: String, text: String): void';
const DELIVER = '# abstract deliver(to: String, text: String): void';
const ACCEPTS = '+ accepts(to: String): boolean';

const cNotifier: DiagramNode = {
  id: 'notifier',
  label: 'OrderNotifier',
  kind: 'class',
  x: 160,
  y: 85,
  members: ['+ notifyCustomer(sender, to, text): void'],
  hidden: true,
  info: '**OrderNotifier** sends an order update through whichever sender it is given. Its full signature is `notifyCustomer(NotificationSender sender, String to, String text)`.',
};

const cBase: DiagramNode = {
  id: 'base',
  label: 'NotificationSender',
  kind: 'class',
  stereotype: 'abstract',
  x: 545,
  y: 85,
  members: [SEND, DELIVER],
  info: '**NotificationSender**, the abstract superclass from [Inheritance](lesson:inheritance), trimmed. `send` is final and calls the abstract `deliver`.',
};

const cBase2: DiagramNode = {
  id: 'base2',
  label: 'NotificationSender',
  kind: 'class',
  stereotype: 'abstract',
  x: 545,
  y: 85,
  members: [SEND, '+ abstract accepts(to: String): boolean', DELIVER],
  hidden: true,
  info: '**NotificationSender** with a new abstract method, `accepts`. Every sender must now say which addresses it can deliver to, and `send` checks it.',
};

const sub = (id: string, label: string, x: number, after: boolean, info: string): DiagramNode => ({
  id,
  label,
  kind: 'class',
  x,
  y: 330,
  members: after ? [ACCEPTS] : [],
  hidden: after,
  info,
});

const cEmail = sub('email', 'EmailSender', 135, false, '**EmailSender** delivers by email. Its `deliver` method is not drawn here.');
const cSms = sub('sms', 'SmsSender', 400, false, '**SmsSender** delivers by SMS.');
const cPush = sub('push', 'PushSender', 665, false, '**PushSender** delivers a push notification to a device.');
const cEmail2 = sub('email2', 'EmailSender', 135, true, '**EmailSender** now knows its own rule: an email address contains `@`.');
const cSms2 = sub('sms2', 'SmsSender', 400, true, '**SmsSender** now knows its own rule: a phone number is digits and spaces.');
const cPush2 = sub('push2', 'PushSender', 665, true, '**PushSender** now knows its own rule: a device token starts with `device-`.');

/* ---------- Diagram 3: the compiler picks the overload ---------- */

const oVarSms: DiagramNode = {
  id: 'v-sms',
  label: 'sms',
  sublabel: 'declared SmsSender',
  kind: 'generic',
  x: 130,
  y: 90,
  w: 230,
  info: 'The variable `sms`, declared with the type `SmsSender`. It refers to the one `SmsSender` object.',
};

const oVarSender: DiagramNode = {
  id: 'v-sender',
  label: 'sender',
  sublabel: 'declared NotificationSender',
  kind: 'generic',
  x: 130,
  y: 250,
  w: 230,
  info: 'The variable `sender`, declared with the type `NotificationSender`. It refers to the same `SmsSender` object as `sms`.',
};

const oObject: DiagramNode = {
  id: 'obj',
  label: 'SmsSender object',
  kind: 'object',
  x: 400,
  y: 170,
  w: 180,
  info: 'The one object both variables refer to. Its class is `SmsSender`, but the compiler never looks at objects, only at declared types.',
};

const oSpecific: DiagramNode = {
  id: 'o-sms',
  label: 'channelOf(SmsSender)',
  sublabel: 'returns "SMS"',
  kind: 'generic',
  x: 658,
  y: 100,
  w: 240,
  info: 'The specific overload in `SupportScreen`. The compiler chooses it only when the argument’s declared type is `SmsSender`.',
};

const oGeneral: DiagramNode = {
  id: 'o-gen',
  label: 'channelOf(NotificationSender)',
  sublabel: 'returns "some channel"',
  kind: 'generic',
  x: 658,
  y: 250,
  w: 270,
  info: 'The general overload in `SupportScreen`. The compiler chooses it for any argument declared as a `NotificationSender`.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'An order is out for delivery, and three customers hear about it in three ways. Asha gets an SMS. Meera gets a push notification on her phone. Kabir, who ordered for his office, gets an email. The code that sends the update is one line, and it never asks which kind of message it’s sending.\n\nYou have already seen this trick twice. In [Abstraction and interfaces](lesson:abstraction-and-interfaces), one line inside `Order`, the call to `method.pay`, ran the wallet’s code once and the card’s code the next time. In [Inheritance](lesson:inheritance), `send` was written once in `NotificationSender`, yet each sender delivered its own way.\n\nThat behavior has a name: **polymorphism**, from the Greek for "many forms". One piece of code works with objects of many classes, and each object responds in its own way. Let’s see how the language decides which code runs, meet a second kind of polymorphism that is decided earlier, and learn the most common sign that a design is missing it.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Polymorphism', meaning: 'One piece of code working with objects of different classes through a shared type, with each object behaving in its own way.' },
        { term: 'Declared type', meaning: 'The type written for a variable or parameter, such as `NotificationSender sender`. Also called the static type.' },
        { term: 'Run-time class', meaning: 'The class of the object a variable actually refers to while the program runs, such as `SmsSender`.' },
        { term: 'Dynamic dispatch', meaning: 'Choosing which version of an overridden method to run from the object’s run-time class, at the moment of the call.' },
        { term: 'Overloading', meaning: 'Several methods in one class with the same name but different parameter lists. The compiler picks one.' },
        { term: 'Upcast and downcast', meaning: 'Treating an object as its superclass type (upcast) or, back again, as a more specific subclass type (downcast).' },
      ],
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A power socket',
      text: 'Think of the power sockets in your home. The electrician fitted them without knowing what you would plug in. A phone charger, a kettle and a table fan all fit the same socket, and each does something different when you switch it on. The socket decides what can be plugged in. The appliance decides what happens.',
    },
    {
      kind: 'table',
      caption: 'How the socket maps to the code in this lesson.',
      columns: ['At home', 'In the code'],
      rows: [
        ['The socket’s standard shape', 'The declared type, `NotificationSender`'],
        ['A charger, a kettle, a fan', 'Objects of `EmailSender`, `SmsSender`, `PushSender`'],
        ['What happens when you switch on', 'The overridden `deliver` that runs'],
        ['The electrician, who wired it once for any appliance', '`notifyCustomer`, written once for any sender'],
        ['Picking the 2-pin or 3-pin hole by the plug’s shape', 'Overloading: chosen from declared types, before anything runs'],
      ],
    },
    { kind: 'heading', text: 'One call, many behaviors' },
    {
      kind: 'text',
      text: 'Here are the senders from [Inheritance](lesson:inheritance). We keep them small, without the app name and the counter, so we can focus on which code runs. The superclass first. `send` is final and calls `deliver`, which each subclass must provide.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NotificationSender.java',
      caption: 'The abstract superclass, trimmed.',
      code: `public abstract class NotificationSender {
    public final void send(String to, String text) {
        if (text.isBlank()) {
            throw new IllegalArgumentException("text cannot be blank");
        }
        deliver(to, text);
    }

    protected abstract void deliver(String to, String text);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'notificationSender.ts',
          code: `abstract class NotificationSender {
  send(to: string, text: string): void {
    if (text.trim() === '') {
      throw new RangeError('text cannot be blank');
    }
    this.deliver(to, text);
  }

  protected abstract deliver(to: string, text: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`send` checks the text and calls `deliver`. It never says which channel: that’s left to the subclasses.\n\nEach subclass overrides `deliver` and nothing else. Here they print instead of really sending. First, email.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'EmailSender.java',
      caption: 'One form: email.',
      code: `public class EmailSender extends NotificationSender {
    @Override
    protected void deliver(String to, String text) {
        System.out.println("Email to " + to + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'emailSender.ts',
          code: `class EmailSender extends NotificationSender {
  protected override deliver(to: string, text: string): void {
    console.log(\`Email to \${to}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`EmailSender` adds exactly one method, the one `send` was waiting for. Then SMS, with the same method signature and a different body.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsSender.java',
      caption: 'A second form: SMS.',
      code: `public class SmsSender extends NotificationSender {
    @Override
    protected void deliver(String to, String text) {
        System.out.println("SMS to " + to + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'smsSender.ts',
          code: `class SmsSender extends NotificationSender {
  protected override deliver(to: string, text: string): void {
    console.log(\`SMS to \${to}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Same signature again, and this body prints an SMS. Last, push notifications, sent to a device token: an ID the phone’s operating system gives the app, shown here as `device-7f3a`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PushSender.java',
      caption: 'A third form: push.',
      code: `public class PushSender extends NotificationSender {
    @Override
    protected void deliver(String to, String text) {
        System.out.println("Push to device " + to + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'pushSender.ts',
          code: `class PushSender extends NotificationSender {
  protected override deliver(to: string, text: string): void {
    console.log(\`Push to device \${to}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'That’s three classes with one shape, like three appliances with the same plug. Now a method that uses them. Its parameter is declared as `NotificationSender`, and its body is a single line. The program calls it three times with three different objects.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The same line runs three different deliver methods.',
      code: `public class Main {
    static void notifyCustomer(NotificationSender sender, String to) {
        sender.send(to, "Your order is on its way.");
    }

    public static void main(String[] args) {
        notifyCustomer(new EmailSender(), "asha@example.com");
        notifyCustomer(new SmsSender(), "98765 43210");
        notifyCustomer(new PushSender(), "device-7f3a");
        // Email to asha@example.com: Your order is on its way.
        // SMS to 98765 43210: Your order is on its way.
        // Push to device device-7f3a: Your order is on its way.
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function notifyCustomer(sender: NotificationSender, to: string): void {
  sender.send(to, 'Your order is on its way.');
}

notifyCustomer(new EmailSender(), 'asha@example.com');
notifyCustomer(new SmsSender(), '98765 43210');
notifyCustomer(new PushSender(), 'device-7f3a');
// Email to asha@example.com: Your order is on its way.
// SMS to 98765 43210: Your order is on its way.
// Push to device device-7f3a: Your order is on its way.`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Three calls, three different outputs, and the body of `notifyCustomer` never changed. How does one line know what to do?\n\nTwo different questions are answered at two different times. The **compiler** checks the declared type: does `NotificationSender` have a `send` method? It does, so the call is allowed. The **running program** looks at the actual object: which class is it, and which `deliver` does that class have? Here’s one call after another.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The object decides which code runs',
        width: 800,
        height: 350,
        nodes: [rCode, rEmail, rSms, rPush],
        edges: [
          { id: 'c-e', from: 'code', to: 'email' },
          { id: 'c-s', from: 'code', to: 'sms' },
          { id: 'c-p', from: 'code', to: 'push' },
        ],
        steps: [
          {
            title: 'One declared type, three classes',
            caption: '`notifyCustomer` only knows its parameter as a `NotificationSender`. Three objects of three different classes will be passed in, one at a time.',
            focus: ['code', 'email', 'sms', 'push'],
            inspect: [
              {
                label: 'Declared type vs run-time class',
                content: 'parameter:  NotificationSender sender\ncall 1:     an EmailSender object\ncall 2:     an SmsSender object\ncall 3:     a PushSender object',
                language: 'text',
              },
            ],
          },
          {
            title: 'First call: an EmailSender',
            caption: 'The method runs `sender.send(to, text)`. The compiler allowed this line because `NotificationSender` declares `send`.',
            focus: ['code', 'email'],
            activeEdges: ['c-e'],
            packets: [{ path: ['code', 'email'], label: 'send(...)' }],
          },
          {
            title: 'The object’s class picks deliver',
            caption: '`send` calls `deliver`. Java looks at the object’s class, `EmailSender`, finds its `deliver`, and runs it. This lookup at the moment of the call is **dynamic dispatch**.',
            focus: ['email'],
            nodeState: { email: { tone: 'ok', badge: 'EmailSender' } },
            inspect: [
              { label: 'Lookup for deliver', content: 'run-time class:  EmailSender\ndeclares deliver? yes -> run EmailSender.deliver', language: 'text' },
              { label: 'Console', content: 'Email to asha@example.com: Your order is on its way.', language: 'text' },
            ],
          },
          {
            title: 'Second call: an SmsSender',
            caption: 'The very same line runs again, now with an `SmsSender` object behind `sender`.',
            focus: ['code', 'sms'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'sms'], label: 'send(...)' }],
          },
          {
            title: 'A different deliver runs',
            caption: 'The lookup starts from `SmsSender` this time, so `SmsSender`’s `deliver` runs.',
            focus: ['sms'],
            nodeState: { sms: { tone: 'ok', badge: 'SmsSender' } },
            inspect: [
              { label: 'Lookup for deliver', content: 'run-time class:  SmsSender\ndeclares deliver? yes -> run SmsSender.deliver', language: 'text' },
              { label: 'Console', content: 'SMS to 98765 43210: Your order is on its way.', language: 'text' },
            ],
          },
          {
            title: 'Third call: a PushSender',
            caption: 'Same line, third object.',
            focus: ['code', 'push'],
            activeEdges: ['c-p'],
            packets: [{ path: ['code', 'push'], label: 'send(...)' }],
          },
          {
            title: 'And a third deliver',
            caption: '`PushSender`’s `deliver` runs. If a class did not override a method, the lookup would move up to its superclass and use the inherited version.',
            focus: ['push'],
            nodeState: { push: { tone: 'ok', badge: 'PushSender' } },
            inspect: [
              { label: 'Lookup for deliver', content: 'run-time class:  PushSender\ndeclares deliver? yes -> run PushSender.deliver', language: 'text' },
              { label: 'Console', content: 'Push to device device-7f3a: Your order is on its way.', language: 'text' },
            ],
          },
          {
            title: 'Code that never changes',
            caption: '`notifyCustomer` contains no `if` about the kind of sender, and a new sender class needs no change to it. The variable’s type decides which methods you may call. The object’s class decides which code runs.',
            focus: ['code', 'email', 'sms', 'push'],
            activeEdges: ['c-e', 'c-s', 'c-p'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Oracle’s Java tutorial puts the rule in two sentences: "The Java virtual machine (JVM) calls the appropriate method for the object that is referred to in each variable. It does not call the method that is defined by the variable’s type." TypeScript behaves the same way, because JavaScript looks a method up on the object when it is called.\n\nThis kind is called **run-time polymorphism** (also subtype polymorphism). It works through overriding, as here, and through interfaces, as with `PaymentMethod`.\n\n**The variable decides what you may call. The object decides what actually runs.**',
    },
    { kind: 'heading', text: 'Upcasting and downcasting' },
    {
      kind: 'text',
      text: 'Passing a `new SmsSender()` where a `NotificationSender` is expected is an **upcast**: the object is viewed through a more general type. It’s automatic and always safe, because every `SmsSender` is a `NotificationSender`. The object itself doesn’t change. Only the view does, so through that variable you can call only what `NotificationSender` declares.\n\nGoing back the other way is a **downcast**, and you must ask for it. In Java, `(SmsSender) sender` is checked while the program runs. If the object is not really an `SmsSender`, Java throws a `ClassCastException`. TypeScript’s `sender as SmsSender` is different. The Handbook says type assertions are removed by the compiler, so "there is no runtime checking associated with a type assertion." Use `instanceof` when you need a real check.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'An upcast is free. A downcast can fail.',
      code: `NotificationSender sender = new SmsSender();  // upcast: automatic
SmsSender sms = (SmsSender) sender;           // downcast: checked at run time
System.out.println("Same object: " + (sms == sender));

NotificationSender other = new EmailSender();
try {
    SmsSender wrong = (SmsSender) other;
} catch (ClassCastException e) {
    System.out.println("ClassCastException: an EmailSender is not an SmsSender");
}
// Same object: true
// ClassCastException: an EmailSender is not an SmsSender`,
      alternatives: [
        {
          language: 'ts',
          code: `const sender: NotificationSender = new SmsSender(); // upcast: automatic
const sms = sender as SmsSender; // downcast: NOT checked at run time
console.log(\`Same object: \${sms === sender}\`);

const other: NotificationSender = new EmailSender();
if (other instanceof SmsSender) {
  console.log('other is an SmsSender');
} else {
  console.log('instanceof: an EmailSender is not an SmsSender');
}
// Same object: true
// instanceof: an EmailSender is not an SmsSender`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The upcast cost nothing. In Java, the wrong downcast was caught the moment it ran. In TypeScript, `as` checks nothing, so the code had to ask with `instanceof` instead.\n\nNeeding many downcasts is a warning sign. It usually means code wants to treat objects differently by class, which is exactly the job polymorphism does better.',
    },
    { kind: 'heading', text: 'The smell: asking an object what it is' },
    {
      kind: 'text',
      text: 'Now a new requirement. Before sending, the app must check that the address suits the channel. An email address must contain `@`. A phone number may contain only digits and spaces. A device token starts with `device-`. A first attempt puts the check in the code that sends the update, and asks each sender which class it is.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderNotifier.java',
      caption: 'The problem: a chain of instanceof checks.',
      code: `public class OrderNotifier {
    public void notifyCustomer(NotificationSender sender, String to, String text) {
        boolean valid;
        if (sender instanceof EmailSender) {
            valid = to.contains("@");
        } else if (sender instanceof SmsSender) {
            valid = to.matches("[0-9 ]+");
        } else if (sender instanceof PushSender) {
            valid = to.startsWith("device-");
        } else {
            throw new IllegalArgumentException("Unknown sender: " + sender);
        }
        if (!valid) {
            throw new IllegalArgumentException("Not a valid address for this channel: " + to);
        }
        sender.send(to, text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderNotifier.ts',
          code: `class OrderNotifier {
  notifyCustomer(sender: NotificationSender, to: string, text: string): void {
    let valid: boolean;
    if (sender instanceof EmailSender) {
      valid = to.includes('@');
    } else if (sender instanceof SmsSender) {
      valid = /^[0-9 ]+$/.test(to);
    } else if (sender instanceof PushSender) {
      valid = to.startsWith('device-');
    } else {
      throw new RangeError(\`Unknown sender: \${sender}\`);
    }
    if (!valid) {
      throw new RangeError(\`Not a valid address for this channel: \${to}\`);
    }
    sender.send(to, text);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'It works today. Every call asks the sender what it is, then picks a rule. Here’s what that costs:',
    },
    {
      kind: 'list',
      items: [
        '**Knowledge in the wrong place.** What a valid phone number looks like is SMS knowledge, yet it lives in `OrderNotifier`.',
        '**Every new channel edits this class.** Adding WhatsApp messages means a new branch here, and in every other method that asks the same question.',
        '**Forgetting fails late.** A new sender class compiles fine without a branch. The mistake shows up only when the program runs and reaches the final `else`.',
        '**It spreads.** Once one method switches on type, the next feature tends to copy the pattern somewhere else.',
      ],
    },
    {
      kind: 'text',
      text: 'The fix is a refactoring that Martin Fowler names **Replace Conditional with Polymorphism**. Each branch moves into the class it was asking about, as an overriding method. The `if` chain disappears, and dynamic dispatch picks the right branch.\n\nStep 1: give the superclass an abstract method, `accepts`, and make `send` refuse addresses its subclass does not accept.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NotificationSender.java',
      caption: 'Every sender must now say which addresses it accepts.',
      code: `public abstract class NotificationSender {
    public final void send(String to, String text) {
        if (text.isBlank()) {
            throw new IllegalArgumentException("text cannot be blank");
        }
        if (!accepts(to)) {
            throw new IllegalArgumentException("Not a valid address for this channel: " + to);
        }
        deliver(to, text);
    }

    public abstract boolean accepts(String to);

    protected abstract void deliver(String to, String text);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'notificationSender.ts',
          code: `abstract class NotificationSender {
  send(to: string, text: string): void {
    if (text.trim() === '') {
      throw new RangeError('text cannot be blank');
    }
    if (!this.accepts(to)) {
      throw new RangeError(\`Not a valid address for this channel: \${to}\`);
    }
    this.deliver(to, text);
  }

  abstract accepts(to: string): boolean;

  protected abstract deliver(to: string, text: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`send` now asks the object itself whether the address fits, and it has no idea how each sender decides.\n\nStep 2: move each branch into its class. The email rule goes into `EmailSender`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'EmailSender.java',
      caption: 'The email branch, now where it belongs.',
      code: `public class EmailSender extends NotificationSender {
    @Override
    public boolean accepts(String to) {
        return to.contains("@");
    }

    @Override
    protected void deliver(String to, String text) {
        System.out.println("Email to " + to + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'emailSender.ts',
          code: `class EmailSender extends NotificationSender {
  override accepts(to: string): boolean {
    return to.includes('@');
  }

  protected override deliver(to: string, text: string): void {
    console.log(\`Email to \${to}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The first branch of the old `if` chain is now `EmailSender`’s own method. The phone number rule goes into `SmsSender`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsSender.java',
      caption: 'The SMS branch.',
      code: `public class SmsSender extends NotificationSender {
    @Override
    public boolean accepts(String to) {
        return to.matches("[0-9 ]+");
    }

    @Override
    protected void deliver(String to, String text) {
        System.out.println("SMS to " + to + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'smsSender.ts',
          code: `class SmsSender extends NotificationSender {
  override accepts(to: string): boolean {
    return /^[0-9 ]+$/.test(to);
  }

  protected override deliver(to: string, text: string): void {
    console.log(\`SMS to \${to}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'SMS now knows what a phone number looks like, and nothing else in the app has to. The device token rule goes into `PushSender`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PushSender.java',
      caption: 'The push branch.',
      code: `public class PushSender extends NotificationSender {
    @Override
    public boolean accepts(String to) {
        return to.startsWith("device-");
    }

    @Override
    protected void deliver(String to, String text) {
        System.out.println("Push to device " + to + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'pushSender.ts',
          code: `class PushSender extends NotificationSender {
  override accepts(to: string): boolean {
    return to.startsWith('device-');
  }

  protected override deliver(to: string, text: string): void {
    console.log(\`Push to device \${to}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each class now holds exactly one branch of the old `if` chain, next to the code that sends on that channel.\n\nStep 3: `OrderNotifier` no longer needs to know any sender class. Its method shrinks to one line.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderNotifier.java',
      caption: 'No type checks left.',
      code: `public class OrderNotifier {
    public void notifyCustomer(NotificationSender sender, String to, String text) {
        sender.send(to, text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderNotifier.ts',
          code: `class OrderNotifier {
  notifyCustomer(sender: NotificationSender, to: string, text: string): void {
    sender.send(to, text);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Try it with an SMS sender: once with a phone number, once with an email address.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The SMS sender refuses an email address on its own.',
      code: `OrderNotifier notifier = new OrderNotifier();
NotificationSender sms = new SmsSender();

notifier.notifyCustomer(sms, "98765 43210", "Your order is on its way.");
try {
    notifier.notifyCustomer(sms, "asha@example.com", "Your order is on its way.");
} catch (IllegalArgumentException e) {
    System.out.println("Refused: " + e.getMessage());
}
// SMS to 98765 43210: Your order is on its way.
// Refused: Not a valid address for this channel: asha@example.com`,
      alternatives: [
        {
          language: 'ts',
          code: `const notifier = new OrderNotifier();
const sms: NotificationSender = new SmsSender();

notifier.notifyCustomer(sms, '98765 43210', 'Your order is on its way.');
try {
  notifier.notifyCustomer(sms, 'asha@example.com', 'Your order is on its way.');
} catch (e) {
  if (!(e instanceof RangeError)) throw e;
  console.log(\`Refused: \${e.message}\`);
}
// SMS to 98765 43210: Your order is on its way.
// Refused: Not a valid address for this channel: asha@example.com`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The SMS sender accepted the phone number and refused the email address by itself. `OrderNotifier` checked nothing. The class diagram shows what changed. Watch the lines leaving `OrderNotifier`.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Replacing type checks with an overridden method',
        width: 800,
        height: 400,
        nodes: [cNotifier, cBase, cBase2, cEmail, cSms, cPush, cEmail2, cSms2, cPush2],
        edges: [
          { id: 'email-base', from: 'email', to: 'base', relation: 'inherits' },
          { id: 'sms-base', from: 'sms', to: 'base', relation: 'inherits' },
          { id: 'push-base', from: 'push', to: 'base', relation: 'inherits' },
          { id: 'n-base', from: 'notifier', to: 'base', relation: 'dependency', hidden: true },
          { id: 'n-email', from: 'notifier', to: 'email', relation: 'dependency', hidden: true },
          { id: 'n-sms', from: 'notifier', to: 'sms', relation: 'dependency', hidden: true },
          { id: 'n-push', from: 'notifier', to: 'push', relation: 'dependency', hidden: true },
          { id: 'email2-base2', from: 'email2', to: 'base2', relation: 'inherits', hidden: true },
          { id: 'sms2-base2', from: 'sms2', to: 'base2', relation: 'inherits', hidden: true },
          { id: 'push2-base2', from: 'push2', to: 'base2', relation: 'inherits', hidden: true },
          { id: 'n-base2', from: 'notifier', to: 'base2', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'The sender family',
            caption: 'An abstract `NotificationSender` with three subclasses. Its name and `deliver` are in italics because they are abstract.',
            focus: ['base', 'email', 'sms', 'push'],
            activeEdges: ['email-base', 'sms-base', 'push-base'],
          },
          {
            title: 'OrderNotifier uses the superclass',
            caption: '`OrderNotifier` takes a `NotificationSender` as a parameter. The dashed arrow means "uses". So far, a clean dependency on one general type.',
            show: ['notifier', 'n-base'],
            focus: ['notifier', 'base'],
            activeEdges: ['n-base'],
          },
          {
            title: 'But it asks: are you an EmailSender?',
            caption: 'The first `instanceof` check adds a dependency on a concrete subclass. `OrderNotifier` now knows about email addresses.',
            show: ['n-email'],
            focus: ['notifier', 'email'],
            activeEdges: ['n-email'],
            nodeState: { notifier: { tone: 'warn', badge: 'instanceof' } },
          },
          {
            title: 'And the other two',
            caption: 'The next two checks add dependencies on `SmsSender` and `PushSender`. Any change to any channel can now affect `OrderNotifier`.',
            show: ['n-sms', 'n-push'],
            focus: ['notifier', 'sms', 'push'],
            activeEdges: ['n-sms', 'n-push'],
            nodeState: { notifier: { tone: 'warn', badge: 'instanceof x3' } },
          },
          {
            title: 'A new channel means editing it',
            caption: 'A fourth sender class would compile without complaint, then fail at run time in the final `else`, until someone edits `OrderNotifier`.',
            focus: ['notifier', 'email', 'sms', 'push'],
            activeEdges: ['n-email', 'n-sms', 'n-push'],
            nodeState: { notifier: { tone: 'error', badge: 'must change' } },
            inspect: [{ label: 'Adding WhatsApp', content: 'new:      WhatsAppSender extends NotificationSender\nchanged:  OrderNotifier (a new branch)\nforgot?   fails when the program runs', language: 'text' }],
          },
          {
            title: 'Move the question into the family',
            caption: '`NotificationSender` gains an abstract method, `accepts(to)`. Each subclass overrides it with the rule that used to be one branch of the `if` chain.',
            hide: ['base', 'email', 'sms', 'push', 'email-base', 'sms-base', 'push-base', 'n-base', 'n-email', 'n-sms', 'n-push'],
            show: ['base2', 'email2', 'sms2', 'push2', 'email2-base2', 'sms2-base2', 'push2-base2'],
            focus: ['base2', 'email2', 'sms2', 'push2'],
            activeEdges: ['email2-base2', 'sms2-base2', 'push2-base2'],
          },
          {
            title: 'Each sender answers for itself',
            caption: '`send` asks the object, and dynamic dispatch runs that object’s `accepts`. Given an SMS sender, a phone number passes and an email address is refused, without a single `instanceof`.',
            focus: ['base2', 'sms2'],
            activeEdges: ['sms2-base2'],
            nodeState: { sms2: { tone: 'warn', badge: 'refuses email' } },
            inspect: [
              {
                label: 'Two calls on an SmsSender',
                content: 'send("98765 43210", text)\n  accepts(...) -> true    deliver runs\nsend("asha@example.com", text)\n  accepts(...) -> false   IllegalArgumentException',
                language: 'text',
              },
            ],
          },
          {
            title: 'One line left',
            caption: '`OrderNotifier` depends only on `NotificationSender` again. Adding a channel now means writing one subclass with its own `accepts` and `deliver`, and nothing else changes.',
            show: ['n-base2'],
            focus: ['notifier', 'base2', 'email2', 'sms2', 'push2'],
            activeEdges: ['n-base2', 'email2-base2', 'sms2-base2', 'push2-base2'],
            nodeState: { notifier: { tone: 'ok', badge: 'no type checks' } },
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Is every `switch` or `instanceof` on a type a mistake?',
      answer: 'No. It depends on what changes more often. Polymorphism makes adding a new **class** easy, but adding a new **operation** means touching every class. If the set of classes is fixed and new operations keep arriving, a switch can be the better fit. Java 21 makes that safe: with a sealed interface, which lists every class allowed to implement it, a `switch` over its subtypes must cover every one, and the compiler checks this. [Visitor](lesson:visitor) covers that trade-off. Also, checking a type at a system boundary, such as code that reads untyped input, is normal. The smell is the same type check repeated in many places.',
    },
    {
      kind: 'text',
      text: '**Every `instanceof` chain is a question the object could have answered itself.**',
    },
    { kind: 'heading', text: 'Compile-time polymorphism: overloading' },
    {
      kind: 'text',
      text: 'There’s a second, simpler kind. **Overloading** means a class has several methods with the same name and different parameter lists. You’ve used it since your first program: Java’s `System.out.println` has separate versions for `int`, `long`, `double`, `char`, `boolean`, `String`, `Object` and more.\n\nThe key difference is *when* the choice is made. For an overloaded method, the compiler picks the version, using only the declared types of the arguments. The Java Language Specification says the compile-time types of the arguments are used, at compile time, to determine the signature of the method that will be invoked. So overloading is called **compile-time polymorphism**.',
    },
    {
      kind: 'text',
      text: 'That rule leads to a classic surprise. The support team’s screen shows which channel sent each update. Its `SupportScreen` class has two overloads of `channelOf`: a general one for any `NotificationSender`, and a more specific one for `SmsSender`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SupportScreen.java',
      caption: 'Two methods with the same name: one general, one specific.',
      code: `public class SupportScreen {
    public String channelOf(NotificationSender sender) {
        return "some channel";
    }

    public String channelOf(SmsSender sender) {
        return "SMS";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'supportScreen.ts',
          code: `class SupportScreen {
  // Two overload signatures, then the one implementation.
  channelOf(sender: SmsSender): string;
  channelOf(sender: NotificationSender): string;
  channelOf(sender: NotificationSender): string {
    return sender instanceof SmsSender ? 'SMS' : 'some channel';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'In Java, these are two separate methods, and the compiler picks one at each call.\n\nThe TypeScript tab looks different, because TypeScript has no true overloading. A TypeScript method may list several **overload signatures**, but it has exactly one implementation. The compiler uses the signatures only to check types. The one body runs every time, so it has to look at the argument itself, here with `instanceof`.\n\nNow pass the same `SmsSender` object twice: once through a variable of type `SmsSender`, once through a variable of type `NotificationSender`.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The overload is chosen from the declared type, not from the object.',
      code: `SupportScreen support = new SupportScreen();
SmsSender sms = new SmsSender();
NotificationSender sender = sms;

System.out.println(support.channelOf(sms));     // SMS
System.out.println(support.channelOf(sender));  // some channel`,
      alternatives: [
        {
          language: 'ts',
          code: `const support = new SupportScreen();
const sms = new SmsSender();
const sender: NotificationSender = sms;

console.log(support.channelOf(sms)); // SMS
console.log(support.channelOf(sender)); // SMS (the one body checks the object)`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** In Java, the second call printed "some channel", even though the object is an SMS sender. The compiler chose the overload by looking at the variable’s declared type, `NotificationSender`, long before the program ran. The support screen would tell someone that an SMS went out through "some channel". If you want the object to decide, use an overridden method, not an overload. In TypeScript, both calls printed "SMS", because the single body checked the object.\n\nThe TypeScript Handbook gives a simple rule for overloads: "Always prefer parameters with union types instead of overloads when possible". In Java, keep overloads for methods that do the same job with different inputs, such as `println`, and never let them differ in meaning.\n\nHere are the two Java calls side by side. Watch what the compiler looks at, and what it ignores.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Java picks the overload before the program runs',
        width: 800,
        height: 330,
        groups: [{ id: 'screen', label: 'SupportScreen', x: 515, y: 40, w: 280, h: 270 }],
        nodes: [oVarSms, oVarSender, oObject, oSpecific, oGeneral],
        edges: [
          { id: 'r-sms', from: 'v-sms', to: 'obj' },
          { id: 'r-sender', from: 'v-sender', to: 'obj' },
          { id: 'pick-1', from: 'v-sms', to: 'o-sms', dashed: true, hidden: true },
          { id: 'pick-2', from: 'v-sender', to: 'o-gen', dashed: true, hidden: true },
        ],
        steps: [
          {
            title: 'One object, two declared types',
            caption: '`sms` and `sender` refer to the same `SmsSender` object. The only difference is the type each variable was declared with.',
            focus: ['v-sms', 'v-sender', 'obj'],
            activeEdges: ['r-sms', 'r-sender'],
          },
          {
            title: 'Two methods with one name',
            caption: '`SupportScreen` has two overloads of `channelOf`: a specific one for `SmsSender`, and a general one for any `NotificationSender`. In Java they are two separate methods.',
            focus: ['o-sms', 'o-gen'],
          },
          {
            title: 'channelOf(sms): the compiler chooses',
            caption: 'While compiling, Java looks at the declared type of the argument. `sms` is declared `SmsSender`, so the call is fixed to the specific overload, before anything runs.',
            show: ['pick-1'],
            focus: ['v-sms', 'o-sms'],
            activeEdges: ['pick-1'],
            inspect: [{ label: 'What javac sees', content: 'support.channelOf(sms)\n  declared type of sms:  SmsSender\n  chosen:                channelOf(SmsSender)', language: 'text' }],
          },
          {
            title: 'It runs and answers "SMS"',
            caption: 'When the program runs, the chosen method gets the object and returns "SMS".',
            focus: ['v-sms', 'o-sms'],
            activeEdges: ['pick-1'],
            packets: [
              { path: ['v-sms', 'o-sms'], label: 'channelOf(sms)', tone: 'request' },
              { path: ['o-sms', 'v-sms'], label: '"SMS"', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'channelOf(sender): a different choice',
            caption: 'Same object, but `sender` is declared `NotificationSender`. The compiler sees only that type, so this call is fixed to the general overload.',
            show: ['pick-2'],
            focus: ['v-sender', 'o-gen'],
            activeEdges: ['pick-2'],
            inspect: [{ label: 'What javac sees', content: 'support.channelOf(sender)\n  declared type of sender:  NotificationSender\n  chosen:                   channelOf(NotificationSender)', language: 'text' }],
          },
          {
            title: 'The object never got a say',
            caption: 'It returns "some channel", though the object is an SMS sender. An overload is chosen from declared types before the program runs. Only an overridden method looks at the object.',
            focus: ['v-sender', 'o-gen', 'obj'],
            activeEdges: ['pick-2'],
            nodeState: { 'o-gen': { tone: 'warn', badge: 'wrong channel' } },
            packets: [
              { path: ['v-sender', 'o-gen'], label: 'channelOf(sender)', tone: 'request' },
              { path: ['o-gen', 'v-sender'], label: '"some channel"', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'The two kinds of polymorphism side by side.',
      columns: ['', 'Overriding (run time)', 'Overloading (compile time)'],
      rows: [
        ['What it is', 'A subclass replaces an inherited method with the same signature', 'One class has methods with the same name and different parameters'],
        ['Who chooses', 'The running program, from the object’s run-time class', 'The compiler, from the arguments’ declared types'],
        ['Needs inheritance or an interface', 'Yes', 'No'],
        ['Example here', '`deliver` and `accepts` in each sender', '`channelOf(SmsSender)` and `channelOf(NotificationSender)`'],
        ['In TypeScript', 'Works the same way', 'Several signatures, one implementation that checks at run time'],
      ],
    },
    {
      kind: 'text',
      text: '**Overriding is decided by the object, while the program runs. Overloading is decided by the compiler, before it runs.**',
    },
  ],
  takeaways: [
    '**Polymorphism** lets one piece of code work with many classes through a shared type, and each object behaves in its own way.',
    'The declared type decides which methods you may call. The object’s run-time class decides which code runs: that is **dynamic dispatch**.',
    'An upcast is automatic and safe. A downcast is checked at run time in Java, and not checked at all with TypeScript’s `as`.',
    'A chain of `instanceof` checks or a `switch` on type is a smell. Move each branch into its class as an overriding method.',
    'Overloading is chosen by the compiler from declared types. Do not expect the object to influence which overload runs.',
  ],
  explainIt:
    'Polymorphism means one piece of code works with objects of many classes through a common type, and each object responds in its own way. With run-time polymorphism, the variable’s declared type decides which methods I may call, and the object’s actual class decides which implementation runs, which is called dynamic dispatch. In a food delivery app, `OrderNotifier` calls `send` on any `NotificationSender`, and each subclass delivers in its own way. When I see code that checks `instanceof` and branches, I move each branch into the matching class as an overriding method, so adding a channel means adding a class rather than editing every `if` chain. Overloading is different: the compiler picks among same-named methods using the declared argument types, so it never looks at the run-time object.',
  references: [
    {
      title: 'Polymorphism',
      url: 'https://docs.oracle.com/javase/tutorial/java/IandI/polymorphism.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'A short example of overriding and virtual method invocation in Java.',
    },
    {
      title: 'Replace Conditional with Polymorphism',
      url: 'https://refactoring.com/catalog/replaceConditionalWithPolymorphism.html',
      source: 'Martin Fowler, Refactoring catalog',
      note: 'The refactoring used in this lesson, with a before-and-after example.',
    },
    {
      title: 'Chapter 8. Classes (section 8.4.9, Overloading)',
      url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html#jls-8.4.9',
      source: 'The Java Language Specification, Java SE 21',
      note: 'The exact rule: overloads are chosen at compile time, overridden methods at run time. Formal reading.',
    },
    {
      title: 'More on Functions (Function Overloads)',
      url: 'https://www.typescriptlang.org/docs/handbook/2/functions.html',
      source: 'TypeScript Handbook',
      note: 'How overload signatures work in TypeScript, and when to use a union type instead.',
    },
  ],
});
