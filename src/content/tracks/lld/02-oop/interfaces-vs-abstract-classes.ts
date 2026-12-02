import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: an interface and a skeletal abstract class ---------- */

const PAY = '+ pay(amountPaise: long): boolean';
const CHARGE = '# charge(amountPaise: long): boolean';

const cFake: DiagramNode = {
  id: 'fake',
  label: 'FakePayment',
  kind: 'class',
  x: 135,
  y: 75,
  members: ['- approve: boolean', '- lastAmountPaise: long', '---', PAY, '+ getLastAmountPaise(): long'],
  hidden: true,
  info: '**FakePayment**, a payment method for tests. It implements the interface directly and skips the abstract class, because it wants none of the shared code.',
};

const cPm: DiagramNode = {
  id: 'pm',
  label: 'PaymentMethod',
  kind: 'class',
  stereotype: 'interface',
  x: 470,
  y: 75,
  members: [PAY],
  info: '**PaymentMethod**: the contract from [Abstraction and interfaces](lesson:abstraction-and-interfaces). Code that takes payments depends on this type only.',
};

const cAbs: DiagramNode = {
  id: 'abs',
  label: 'AbstractPaymentMethod',
  kind: 'class',
  stereotype: 'abstract',
  x: 260,
  y: 250,
  members: ['- totalPaidPaise: long', '---', PAY, '+ getTotalPaidPaise(): long', '# abstract charge(amountPaise: long): boolean'],
  hidden: true,
  info: '**AbstractPaymentMethod** implements the interface and holds the code every real payment method shares: it checks the amount, calls `charge`, and keeps a running total.',
};

const cRef: DiagramNode = {
  id: 'ref',
  label: 'Refundable',
  kind: 'class',
  stereotype: 'interface',
  x: 670,
  y: 250,
  members: ['+ refund(amountPaise: long): void'],
  hidden: true,
  info: '**Refundable**: a second, separate ability. Only some payment methods have it.',
};

const cUpi: DiagramNode = {
  id: 'upi',
  label: 'UpiPayment',
  kind: 'class',
  x: 150,
  y: 440,
  members: ['- upiId: String', '---', CHARGE],
  hidden: true,
  info: '**UpiPayment** extends the abstract class and writes only `charge`. The checks and the total come from its parent.',
};

const cCard: DiagramNode = {
  id: 'card',
  label: 'CardPayment',
  kind: 'class',
  x: 520,
  y: 440,
  members: ['- cardNumber: String', '---', CHARGE, '+ refund(amountPaise: long): void'],
  hidden: true,
  info: '**CardPayment** extends the abstract class and also implements `Refundable`. One parent class, plus any number of interfaces.',
};

/* ---------- Diagram 2: who runs which code ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 130,
  y: 130,
  w: 130,
  info: 'Code that holds the card in two variables: one of type `PaymentMethod`, one of type `Refundable`.',
};

const rCard: DiagramNode = {
  id: 'card',
  label: 'card: CardPayment',
  kind: 'object',
  x: 600,
  y: 130,
  w: 210,
  info: 'One `CardPayment` object. Its methods come from two classes: `pay` and `getTotalPaidPaise` from `AbstractPaymentMethod`, `charge` and `refund` from `CardPayment`.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Priya and Rohan on the payments team are arguing over one line. Priya wants `public interface PaymentMethod`. Rohan wants `public abstract class PaymentMethod`, so that every payment class can share the same amount check. Both have a point, and the choice is hard to undo once fifty classes depend on it.\n\nYou now have two ways to describe what a group of classes has in common. `PaymentMethod` is an **interface**: a list of method signatures. `NotificationSender` from [Inheritance](lesson:inheritance) is an **abstract class**: a class with fields and working code, but with some methods left for subclasses.\n\nBoth can stand for "any payment method" or "any sender" in a parameter. Neither can be created with `new`. So which should you use?',
    },
    {
      kind: 'text',
      text: 'Suppose `PaymentMethod` had been written as an abstract class, and so had `Refundable`. A card must be both. But a class can extend only one class, so `class CardPayment extends PaymentMethod, Refundable` doesn’t compile, in Java or in TypeScript. One of the two would have to become an interface anyway.\n\nNow suppose the opposite: every payment method needs the same amount check and a running total of what it has collected. An interface can’t hold that field. Each class would copy the same lines, the problem [Inheritance](lesson:inheritance) set out to fix. Each tool is good at one of these jobs.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Interface', meaning: 'A type that lists methods a class promises to provide. It holds no instance fields.' },
        { term: 'Abstract class', meaning: 'A class that cannot be created with `new`. It can hold fields, constructors and working methods, and leave some methods abstract.' },
        { term: 'State', meaning: 'The data an object stores in its fields, such as a running total.' },
        { term: 'Multiple inheritance of type', meaning: 'One class having several types at once by implementing several interfaces. Allowed in both Java and TypeScript.' },
        { term: 'Skeletal implementation', meaning: 'An abstract class that implements an interface and does most of the work, so each concrete class writes only a few methods.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Licences and family',
      text: 'Think of a person and the papers they hold. Asha has a driving licence, a food-handling certificate and a swimming certificate. Each one says what she is allowed to do, and anyone who passes the test can hold it, from a college student to a retired bank manager. Her family is different. She has exactly one, and it handed her real things: a surname, a house and her grandmother’s recipes.',
    },
    {
      kind: 'table',
      caption: 'How the analogy maps to interfaces and abstract classes.',
      columns: ['In Asha’s life', 'In the code'],
      rows: [
        ['A licence or certificate', 'An interface: a promise of what you can do, with no belongings'],
        ['Anyone who passes the test can hold it', 'Unrelated classes can implement the same interface'],
        ['One person, many licences', 'One class, many interfaces'],
        ['The family you are born into', 'The parent class, often abstract'],
        ['The house and the recipes it hands down', 'Fields and working methods the subclass inherits'],
        ['Only one family', 'Only one parent class'],
      ],
    },
    { kind: 'heading', text: 'What each one can hold' },
    {
      kind: 'text',
      text: 'The deepest difference is state. An abstract class can have instance fields, so it can remember things for its subclasses, and a constructor to set them up. An interface can’t. The Java Language Specification says it plainly: "Interfaces have no instance variables". Any field written in a Java interface is automatically `public`, `static` and `final`: a shared constant, not per-object data.\n\nThat difference explains the rule about parents. Oracle’s tutorial gives it as one reason Java allows only one superclass. Suppose a class could inherit fields from two parents, and constructors in both set the same field. Which one would win? Interfaces have no fields, so a class can implement as many as it likes.',
    },
    {
      kind: 'table',
      caption: 'Interfaces and abstract classes compared, for Java 21 and TypeScript.',
      columns: ['', 'Interface', 'Abstract class'],
      rows: [
        ['Instance fields (state)', 'No. Java fields are `public static final` constants', 'Yes, with any visibility'],
        ['Constructor', 'No', 'Yes, run by subclasses through `super(...)`'],
        ['Methods with code', 'Java: `default`, `static` and `private` methods. TypeScript: none', 'Yes, any mix of abstract and concrete methods'],
        ['Member visibility', 'Java: `public` (plus private helpers). TypeScript: public only', '`public`, `protected` or `private`'],
        ['How many per class', 'A class can implement any number', 'A class can extend only one'],
        ['Can extend', 'Any number of other interfaces', 'One class, plus implement interfaces'],
        ['Exists at run time (TypeScript)', 'No: erased, so no `instanceof`', 'Yes: `instanceof` works'],
      ],
    },
    {
      kind: 'text',
      text: 'Since Java 8, an interface may contain **default methods**: methods with a body that implementing classes get for free. They let an interface grow without breaking every class that implements it, as [Abstraction and interfaces](lesson:abstraction-and-interfaces) showed. They still can’t touch instance fields, because there are none. To reach the object’s data, a default method has to call other methods.\n\nIf a class implements two interfaces that both supply a default method with the same signature, Java refuses to guess. The class must override the method itself, and it may call one of them with a form such as `Refundable.super.refund(...)`.\n\n**An interface says what you can do. An abstract class also brings what you have.**',
    },
    { kind: 'heading', text: 'Using both: the interface as the type, the abstract class for shared code' },
    {
      kind: 'text',
      text: 'You rarely have to pick just one. A common design uses both. The interface is the type that the rest of the program depends on. An abstract class implements that interface and holds the code most implementations share. Concrete classes extend the abstract class, and any class that doesn’t fit can still implement the interface directly.\n\nHere’s that design for payments. The interface is unchanged from [Abstraction and interfaces](lesson:abstraction-and-interfaces).',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentMethod.java',
      caption: 'The contract the rest of the app depends on.',
      code: `public interface PaymentMethod {
    /** Takes amountPaise from the customer. Returns true if the money was taken. */
    boolean pay(long amountPaise);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paymentMethod.ts',
          code: `interface PaymentMethod {
  /** Takes amountPaise from the customer. Returns true if the money was taken. */
  pay(amountPaise: number): boolean;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'One method, no fields, no code: that is the whole promise a payment method makes. Refunds are a separate ability, so they get a separate interface.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Refundable.java',
      caption: 'A second, independent contract.',
      code: `public interface Refundable {
    void refund(long amountPaise);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'refundable.ts',
          code: `interface Refundable {
  refund(amountPaise: number): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Cards will keep both promises. UPI keeps only the first.\n\nNow the abstract class. It implements `PaymentMethod`, so every subclass is a `PaymentMethod` too. It holds what an interface can’t: a private field, `totalPaidPaise`. Its `pay` method is final and does the shared work: reject an amount that is not positive, call `charge`, and add to the total if the charge succeeded. Subclasses write only `charge`, the step that differs.\n\nJava convention names such a class after its interface with `Abstract` in front. The JDK does the same, as you will see below.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AbstractPaymentMethod.java',
      caption: 'Shared state and shared steps, written once.',
      code: `public abstract class AbstractPaymentMethod implements PaymentMethod {
    private long totalPaidPaise;

    @Override
    public final boolean pay(long amountPaise) {
        if (amountPaise <= 0) {
            throw new IllegalArgumentException("amount must be positive: " + amountPaise);
        }
        boolean paid = charge(amountPaise);
        if (paid) {
            totalPaidPaise += amountPaise;
        }
        return paid;
    }

    public long getTotalPaidPaise() {
        return totalPaidPaise;
    }

    /** Takes the money. Called only after the amount has been checked. */
    protected abstract boolean charge(long amountPaise);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'abstractPaymentMethod.ts',
          code: `abstract class AbstractPaymentMethod implements PaymentMethod {
  private totalPaidPaise = 0;

  // TypeScript has no final methods: a subclass could still override pay.
  pay(amountPaise: number): boolean {
    if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
      throw new RangeError(\`amount must be positive: \${amountPaise}\`);
    }
    const paid = this.charge(amountPaise);
    if (paid) {
      this.totalPaidPaise += amountPaise;
    }
    return paid;
  }

  getTotalPaidPaise(): number {
    return this.totalPaidPaise;
  }

  /** Takes the money. Called only after the amount has been checked. */
  protected abstract charge(amountPaise: number): boolean;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Every payment now goes through the same final `pay`. The amount is checked, `charge` runs, and the total grows only if the charge worked. No subclass can skip a step.\n\n`UpiPayment` extends the abstract class and writes one method. It gets the check and the total without a line of its own.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'UpiPayment.java',
      caption: 'A concrete class: only the part that differs.',
      code: `import java.util.Objects;

public class UpiPayment extends AbstractPaymentMethod {
    private final String upiId;

    public UpiPayment(String upiId) {
        this.upiId = Objects.requireNonNull(upiId, "upiId");
    }

    @Override
    protected boolean charge(long amountPaise) {
        System.out.println("Collected " + amountPaise + " paise from UPI ID " + upiId);
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'upiPayment.ts',
          code: `class UpiPayment extends AbstractPaymentMethod {
  private readonly upiId: string;

  constructor(upiId: string) {
    super();
    this.upiId = upiId;
  }

  protected override charge(amountPaise: number): boolean {
    console.log(\`Collected \${amountPaise} paise from UPI ID \${this.upiId}\`);
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'When your code calls `upi.pay(24000)`, the parent’s `pay` checks the amount, then calls this `charge`, which collects the money and returns `true`. The parent adds 24,000 to the total.\n\n`CardPayment` extends the same abstract class and also implements `Refundable`. This is the combination that two abstract classes could never give you: one parent class for shared code, plus as many interfaces as the class has abilities.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CardPayment.java',
      caption: 'One parent class, one extra interface.',
      code: `public class CardPayment extends AbstractPaymentMethod implements Refundable {
    private final String cardNumber;

    public CardPayment(String cardNumber) {
        this.cardNumber = Objects.requireNonNull(cardNumber, "cardNumber");
    }

    @Override
    protected boolean charge(long amountPaise) {
        System.out.println("Charged " + amountPaise + " paise to card ending " + last4());
        return true;
    }

    @Override
    public void refund(long amountPaise) {
        System.out.println("Refunded " + amountPaise + " paise to card ending " + last4());
    }

    private String last4() {
        return cardNumber.substring(cardNumber.length() - 4);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cardPayment.ts',
          code: `class CardPayment extends AbstractPaymentMethod implements Refundable {
  private readonly cardNumber: string;

  constructor(cardNumber: string) {
    super();
    this.cardNumber = cardNumber;
  }

  protected override charge(amountPaise: number): boolean {
    console.log(\`Charged \${amountPaise} paise to card ending \${this.last4()}\`);
    return true;
  }

  refund(amountPaise: number): void {
    console.log(\`Refunded \${amountPaise} paise to card ending \${this.last4()}\`);
  }

  private last4(): string {
    return this.cardNumber.slice(-4);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A card object now answers to three types: `CardPayment`, `PaymentMethod` (through its parent) and `Refundable`. Code that takes payments and code that issues refunds can both use it.\n\nNot every implementation wants the shared code. The test fake from [Abstraction and interfaces](lesson:abstraction-and-interfaces) implements the interface directly. Because the rest of the app depends on `PaymentMethod`, not on `AbstractPaymentMethod`, the fake is still accepted everywhere.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FakePayment.java',
      caption: 'Implementing the interface directly, with no parent class.',
      code: `public class FakePayment implements PaymentMethod {
    private final boolean approve;
    private long lastAmountPaise = -1;

    public FakePayment(boolean approve) {
        this.approve = approve;
    }

    @Override
    public boolean pay(long amountPaise) {
        lastAmountPaise = amountPaise;
        return approve;
    }

    public long getLastAmountPaise() {
        return lastAmountPaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'fakePayment.ts',
          code: `class FakePayment implements PaymentMethod {
  private readonly approve: boolean;
  private lastAmountPaise = -1;

  constructor(approve: boolean) {
    this.approve = approve;
  }

  pay(amountPaise: number): boolean {
    this.lastAmountPaise = amountPaise;
    return this.approve;
  }

  getLastAmountPaise(): number {
    return this.lastAmountPaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The fake records the amount and approves or declines as told. It skips the amount check, which is fine for a test, and it’s still a `PaymentMethod`. Here’s how all the pieces connect.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'An interface for the type, an abstract class for the shared code',
        width: 800,
        height: 510,
        nodes: [cFake, cPm, cAbs, cRef, cUpi, cCard],
        edges: [
          { id: 'abs-pm', from: 'abs', to: 'pm', relation: 'implements', hidden: true },
          { id: 'upi-abs', from: 'upi', to: 'abs', relation: 'inherits', hidden: true },
          { id: 'card-abs', from: 'card', to: 'abs', relation: 'inherits', hidden: true },
          { id: 'card-ref', from: 'card', to: 'ref', relation: 'implements', hidden: true },
          { id: 'fake-pm', from: 'fake', to: 'pm', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'The type everyone depends on',
            caption: '`PaymentMethod` is an interface with one method. `Order` and every other caller depend on this type and nothing below it.',
            focus: ['pm'],
          },
          {
            title: 'An abstract class implements it',
            caption: '`AbstractPaymentMethod` implements the interface (dashed line, hollow triangle). It adds what an interface cannot hold: a private field and a final `pay` that every subclass shares.',
            show: ['abs', 'abs-pm'],
            focus: ['abs', 'pm'],
            activeEdges: ['abs-pm'],
          },
          {
            title: 'UpiPayment extends the abstract class',
            caption: 'Solid line, hollow triangle: `UpiPayment` is a subclass. It writes only `charge`. Through its parent, it is also a `PaymentMethod`.',
            show: ['upi', 'upi-abs'],
            focus: ['upi', 'abs'],
            activeEdges: ['upi-abs'],
          },
          {
            title: 'So does CardPayment',
            caption: '`CardPayment` also extends `AbstractPaymentMethod` and writes its own `charge`. Neither subclass repeats the amount check or the total.',
            show: ['card', 'card-abs'],
            focus: ['card', 'abs'],
            activeEdges: ['card-abs'],
          },
          {
            title: 'A second interface for a second ability',
            caption: '`CardPayment` also implements `Refundable`. It has one parent class and two types from interfaces. Two abstract parents would not be allowed.',
            show: ['ref', 'card-ref'],
            focus: ['card', 'ref', 'abs'],
            activeEdges: ['card-abs', 'card-ref'],
          },
          {
            title: 'Skipping the abstract class',
            caption: '`FakePayment` implements `PaymentMethod` directly. The abstract class is a convenience for implementers, not something callers depend on, so nothing forces a class to use it.',
            show: ['fake', 'fake-pm'],
            focus: ['fake', 'pm'],
            activeEdges: ['fake-pm'],
          },
          {
            title: 'Reading the whole picture',
            caption: 'Callers see only the interfaces at the top. Shared code lives one level down, in the abstract class. Each concrete class adds only what is special about it.',
            focus: ['pm', 'ref', 'abs', 'upi', 'card', 'fake'],
            activeEdges: ['abs-pm', 'upi-abs', 'card-abs', 'card-ref', 'fake-pm'],
            inspect: [
              {
                label: 'Types each object has',
                content: 'UpiPayment   UpiPayment, AbstractPaymentMethod,\n             PaymentMethod\nCardPayment  CardPayment, AbstractPaymentMethod,\n             PaymentMethod, Refundable\nFakePayment  FakePayment, PaymentMethod',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now all three at work. The loop sees each one only as a `PaymentMethod`. After the loop, the card pays once more and gives a refund, through two different interface types.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Three payment methods behind one interface. The total counts payments, not refunds.',
      code: `import java.util.List;

public class Main {
    public static void main(String[] args) {
        CardPayment card = new CardPayment("4242424242424242");
        UpiPayment upi = new UpiPayment("asha@examplebank");
        FakePayment fake = new FakePayment(true);

        List<PaymentMethod> methods = List.of(card, upi, fake);
        for (PaymentMethod method : methods) {
            method.pay(24000);
        }

        PaymentMethod payer = card;
        Refundable refunder = card;
        payer.pay(45000);
        refunder.refund(9000);

        System.out.println(card.getTotalPaidPaise() + " " + upi.getTotalPaidPaise() + " " + fake.getLastAmountPaise());
        // Charged 24000 paise to card ending 4242
        // Collected 24000 paise from UPI ID asha@examplebank
        // Charged 45000 paise to card ending 4242
        // Refunded 9000 paise to card ending 4242
        // 69000 24000 24000
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const card = new CardPayment('4242424242424242');
const upi = new UpiPayment('asha@examplebank');
const fake = new FakePayment(true);

const methods: PaymentMethod[] = [card, upi, fake];
for (const method of methods) {
  method.pay(24000);
}

const payer: PaymentMethod = card;
const refunder: Refundable = card;
payer.pay(45000);
refunder.refund(9000);

console.log(\`\${card.getTotalPaidPaise()} \${upi.getTotalPaidPaise()} \${fake.getLastAmountPaise()}\`);
// Charged 24000 paise to card ending 4242
// Collected 24000 paise from UPI ID asha@examplebank
// Charged 45000 paise to card ending 4242
// Refunded 9000 paise to card ending 4242
// 69000 24000 24000`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The loop asked each of the three for ₹240 through the same interface type, and each object handled it its own way. The fake printed nothing, but remembered the amount. The card’s total is 69,000 paise (₹690): two payments. The ₹90 refund doesn’t reduce it, because the total counts payments only.\n\nOne call deserves a closer look: `payer.pay(45000)`. The variable has an interface type, the `pay` code comes from the abstract class, and the `charge` it calls comes from `CardPayment`. Step through it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One object, code from two classes',
        width: 800,
        height: 250,
        nodes: [rCode, rCard],
        edges: [{ id: 'c-k', from: 'code', to: 'card' }],
        steps: [
          {
            title: 'Two views of one card',
            caption: 'Your code holds the same `CardPayment` object in a `PaymentMethod` variable and in a `Refundable` variable. It already paid ₹240 (24,000 paise) in the loop.',
            focus: ['code', 'card'],
            inspect: [
              { label: 'card', content: 'cardNumber     = "4242424242424242"\ntotalPaidPaise = 24000', language: 'text' },
              { label: 'Your variables', content: 'PaymentMethod payer    -> card\nRefundable    refunder -> card', language: 'text' },
            ],
          },
          {
            title: 'Pay through the interface',
            caption: 'Your code calls `payer.pay(45000)`. All it knows is that a `PaymentMethod` has a `pay` method.',
            focus: ['code', 'card'],
            activeEdges: ['c-k'],
            packets: [{ path: ['code', 'card'], label: 'pay(45000)' }],
          },
          {
            title: 'The abstract class’s code runs',
            caption: '`CardPayment` does not declare `pay`, so the inherited version from `AbstractPaymentMethod` runs. It checks that 45,000 paise (₹450) is a positive amount.',
            focus: ['card'],
            nodeState: { card: { tone: 'busy', badge: 'pay: shared' } },
            inspect: [{ label: 'Running', content: 'AbstractPaymentMethod.pay(45000)\n  45000 > 0 ? yes', language: 'text' }],
          },
          {
            title: 'It calls charge, the subclass’s code',
            caption: '`pay` calls `charge(45000)`. `charge` is abstract in the parent, so the `CardPayment` version runs and charges the card.',
            focus: ['card'],
            nodeState: { card: { tone: 'busy', badge: 'charge: card' } },
            inspect: [
              { label: 'Running', content: 'CardPayment.charge(45000)', language: 'text' },
              { label: 'Console', content: 'Charged 45000 paise to card ending 4242', language: 'text' },
            ],
          },
          {
            title: 'The shared code updates the total',
            caption: '`charge` returned `true`, so `pay` adds 45,000 to the private `totalPaidPaise` field. Only the abstract class’s code can touch that field.',
            focus: ['card'],
            nodeState: { card: { tone: 'ok', badge: 'total updated' } },
            inspect: [{ label: 'card', content: 'cardNumber     = "4242424242424242"\ntotalPaidPaise = 69000', language: 'text' }],
          },
          {
            title: 'true comes back',
            caption: '`pay` returns `true` to your code, exactly as the `PaymentMethod` contract describes.',
            focus: ['code', 'card'],
            activeEdges: ['c-k'],
            packets: [{ path: ['card', 'code'], label: 'true', tone: 'response' }],
          },
          {
            title: 'Refund through the other interface',
            caption: 'Your code calls `refunder.refund(9000)`. `refund` is declared by `Refundable` and written in `CardPayment`. The abstract class plays no part.',
            focus: ['code', 'card'],
            activeEdges: ['c-k'],
            packets: [{ path: ['code', 'card'], label: 'refund(9000)' }],
            inspect: [{ label: 'Console', content: 'Refunded 9000 paise to card ending 4242', language: 'text' }],
          },
          {
            title: 'Payments counted, refunds not',
            caption: 'The refund left `totalPaidPaise` at 69,000, because only the shared `pay` code adds to it. One object answered through two interface types and ran code from two classes.',
            focus: ['code', 'card'],
            nodeState: { card: { tone: 'ok', badge: 'total 69000' } },
            inspect: [
              { label: 'card', content: 'cardNumber     = "4242424242424242"\ntotalPaidPaise = 69000   (24000 + 45000)', language: 'text' },
              { label: 'Who ran what', content: 'pay      AbstractPaymentMethod\ncharge   CardPayment\nrefund   CardPayment', language: 'text' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Callers depend on the interface. Implementers lean on the abstract class. Each side gets exactly what it needs.**',
    },
    { kind: 'heading', text: 'The same design in the JDK' },
    {
      kind: 'text',
      text: 'Java’s collections are built exactly this way. `List` is an interface. `AbstractList` is an abstract class that implements it, and `ArrayList` extends `AbstractList`. The `AbstractList` documentation describes the class as "a skeletal implementation of the List interface". It also says: "To implement an unmodifiable list, the programmer needs only to extend this class and provide implementations for the get(int) and size() methods."\n\nThat claim is easy to test. The class below writes two methods and gets a complete, read-only list. This example is Java only: TypeScript has no skeletal base class like `AbstractList`. (The `<String>` means "a list of strings", the same notation as `List<OrderItem>`. [Generics](lesson:generics) explains it.)',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryStages.java',
      caption: 'Two methods written, the rest of List inherited.',
      code: `import java.util.AbstractList;

public class DeliveryStages extends AbstractList<String> {
    private final String[] stages = {"PLACED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED"};

    @Override
    public String get(int index) {
        return stages[index];
    }

    @Override
    public int size() {
        return stages.length;
    }
}`,
    },
    {
      kind: 'text',
      text: '`DeliveryStages` wrote two methods. Now use it through the `List` interface, and call methods it never wrote.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Methods DeliveryStages never wrote.',
      code: `List<String> stages = new DeliveryStages();

System.out.println(stages);                      // [PLACED, PREPARING, OUT_FOR_DELIVERY, DELIVERED]
System.out.println(stages.contains("PREPARING")); // true
System.out.println(stages.indexOf("DELIVERED"));  // 3
try {
    stages.add("REFUNDED");
} catch (UnsupportedOperationException e) {
    System.out.println("add is not supported");  // add is not supported
}`,
    },
    {
      kind: 'text',
      text: '**What just happened.** `toString`, `contains`, `indexOf`, iteration and many more come from `AbstractList` and its own parent, written in terms of `get` and `size`. `add` throws `UnsupportedOperationException` unless a subclass overrides it, which is how this list stays read-only.\n\nJoshua Bloch recommends this pairing in *Effective Java* (third edition, Item 20, "Prefer interfaces to abstract classes"): define the type as an interface, and offer an abstract skeletal implementation class to go with it.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'A TypeScript difference worth knowing',
      text: 'TypeScript interfaces disappear when the code is compiled to JavaScript, so `x instanceof PaymentMethod` is impossible. An abstract class is a real JavaScript class at run time, so `x instanceof AbstractPaymentMethod` works. And because TypeScript compares types by shape, any object with a matching `pay` method already fits the `PaymentMethod` interface, with or without `implements`.',
    },
    { kind: 'heading', text: 'How to choose' },
    {
      kind: 'text',
      text: 'Start from what the shared thing is. If it’s a **capability** that very different classes might have, it’s an interface. Oracle’s tutorial gives `Comparable` as an example of an interface that many unrelated classes implement. A string, a number and a date have little else in common, yet all three can be compared.\n\nIf it’s **shared code and state** for a family of closely related classes, it’s an abstract class. **If it’s both, use both.**',
    },
    {
      kind: 'table',
      caption: 'A decision guide. When several rows apply, use an interface for the type and an abstract class beneath it.',
      columns: ['If this is true', 'Lean toward', 'Why'],
      rows: [
        ['Unrelated classes should share the type', 'Interface', 'A class can implement many interfaces whatever its parent is'],
        ['A class needs several of these abilities at once', 'Interfaces', 'A class can extend only one class'],
        ['Implementations share fields or a constructor', 'Abstract class', 'Interfaces cannot hold instance state'],
        ['Implementations share protected or private helper code', 'Abstract class', 'Interface members are public (Java also allows private helpers)'],
        ['The shared steps must always run in a fixed order', 'Abstract class with a final method', 'Subclasses fill in steps but cannot skip them'],
        ['You will add methods later and have many implementers', 'Abstract class, or a Java default method', 'Both can add a method with a body without breaking subclasses'],
        ['You are designing a public API or a test seam', 'Interface', 'Callers and test fakes do not inherit any implementation'],
      ],
    },
    {
      kind: 'think',
      question: 'The team wants a `DeliveryPartner` to be both `Trackable` (it reports a location) and `Payable` (it receives payouts). A `Restaurant` is also `Payable`. Should these be interfaces or abstract classes?',
      answer: 'Interfaces. A delivery partner needs both abilities, and a class can extend only one class, so at least one must be an interface. Restaurants and delivery partners are unrelated, so a shared parent class would make no sense either. If every payable thing later needs the same payout bookkeeping, add an abstract `AbstractPayable` that implements `Payable`, and let the classes that want that code extend it. Callers keep depending on the interface.',
    },
  ],
  takeaways: [
    'An **interface** is a type with method signatures and no instance state. A class can implement any number of them.',
    'An **abstract class** can hold fields, a constructor, protected members and working code, but a class can extend only one.',
    'Use an interface for a capability that unrelated classes might share, and an abstract class for code and state shared by a close family.',
    'The common design uses both: callers depend on the interface, and an abstract skeletal class implements it for the classes that want the shared code.',
    'The JDK does this with `List` and `AbstractList`: extend `AbstractList`, write `get` and `size`, and you have a read-only list.',
  ],
  explainIt:
    'An interface defines a type through method signatures and holds no instance state, so a class can implement many of them. An abstract class can hold fields, constructors and working methods, but a class can extend only one. I use an interface when unrelated classes should share a capability, and an abstract class when a close family of classes shares code and state. Often I use both: a `PaymentMethod` interface that callers depend on, and an `AbstractPaymentMethod` that implements it, checks the amount and keeps a total, leaving one abstract `charge` method to each subclass. A test fake can still implement the interface directly. The JDK follows the same pattern with `List` and `AbstractList`.',
  references: [
    {
      title: 'Abstract Methods and Classes',
      url: 'https://docs.oracle.com/javase/tutorial/java/IandI/abstract.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'Includes a short section comparing abstract classes with interfaces and when to use each.',
    },
    {
      title: 'Multiple Inheritance of State, Implementation, and Type',
      url: 'https://docs.oracle.com/javase/tutorial/java/IandI/multipleinheritance.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'Why Java allows many interfaces but only one superclass.',
    },
    {
      title: 'AbstractList (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractList.html',
      source: 'Java SE 21 API documentation',
      note: 'A real skeletal implementation: what a subclass must write and what it inherits.',
    },
    {
      title: 'Chapter 9. Interfaces',
      url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html',
      source: 'The Java Language Specification, Java SE 21',
      note: 'The exact rules for interface fields, methods and default methods. Formal reading.',
    },
    {
      title: 'Effective Java, Third Edition',
      url: 'https://www.informit.com/store/effective-java-9780134686097',
      source: 'Joshua Bloch (Addison-Wesley, 2018)',
      note: 'Item 20 argues for interfaces plus skeletal implementations. Intermediate to advanced.',
    },
  ],
});
