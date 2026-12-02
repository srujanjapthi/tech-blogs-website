import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: a refund run meets a payment that cannot refund ---------- */

const refundCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'refund loop',
  kind: 'generic',
  x: 110,
  y: 200,
  w: 150,
  info: 'The job that refunds every order from Meera’s flooded kitchen. It holds a `List<PaymentMethod>` and calls `refund` on each one.',
};

const payObj = (id: string, label: string, y: number, info: string): DiagramNode => ({ id, label, kind: 'object', x: 600, y, w: 250, info });

const card1 = payObj('card1', 'nehaCard: CardPayment', 80, 'Neha’s order, paid by the card ending in 4242.');
const cashObj = payObj('cash', 'imranCash: CashOnDelivery', 200, 'Imran’s order. He chose cash on delivery, so the app never held his money.');
const card2 = payObj('card2', 'rohanCard: CardPayment', 320, 'Rohan’s order, paid by the card ending in 4444.');

/* ---------- Diagram 2: separate abstractions ---------- */

const PAY = '+ pay(amountPaise: long): boolean';
const REFUND = '+ refund(amountPaise: long): void';

const pmOld: DiagramNode = {
  id: 'pm-old',
  label: 'PaymentMethod',
  kind: 'class',
  stereotype: 'interface',
  x: 220,
  y: 90,
  members: [PAY, REFUND],
  info: 'The first design: one interface that promises both `pay` and `refund`. Every implementation must keep both promises.',
};

const pmNew: DiagramNode = {
  id: 'pm-new',
  label: 'PaymentMethod',
  kind: 'class',
  stereotype: 'interface',
  x: 220,
  y: 90,
  members: [PAY],
  hidden: true,
  info: '**PaymentMethod** now promises only what every payment can do: take money.',
};

const refundable: DiagramNode = {
  id: 'refundable',
  label: 'Refundable',
  kind: 'class',
  stereotype: 'interface',
  x: 600,
  y: 90,
  members: [REFUND],
  hidden: true,
  info: '**Refundable**, as in [Abstraction and interfaces](lesson:abstraction-and-interfaces): a separate promise, made only by payments that can really give money back.',
};

const cashBox: DiagramNode = {
  id: 'cash',
  label: 'CashOnDelivery',
  kind: 'class',
  x: 150,
  y: 320,
  members: [],
  hidden: true,
  info: '**CashOnDelivery**: the rider collects cash at the door. It has no fields. It can take a payment, but the app cannot hand cash back.',
};

const cardBox: DiagramNode = {
  id: 'card',
  label: 'CardPayment',
  kind: 'class',
  x: 450,
  y: 320,
  members: ['- cardNumber: String'],
  hidden: true,
  info: '**CardPayment** can both charge and refund a card.',
};

/* ---------- Diagram 3: Square inside code written for Rectangle ---------- */

const shapeCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'checkResize(r)',
  kind: 'generic',
  x: 120,
  y: 190,
  w: 160,
  info: 'A method written for `Rectangle`. It sets the width to 5 and the height to 4, and expects an area of 20.',
};

const rectObj: DiagramNode = {
  id: 'rect',
  label: 'r: Rectangle',
  kind: 'object',
  x: 560,
  y: 90,
  w: 200,
  info: 'A plain `Rectangle`, created as 2 by 3.',
};

const squareObj: DiagramNode = {
  id: 'square',
  label: 'r: Square',
  kind: 'object',
  x: 560,
  y: 290,
  w: 200,
  info: 'A `Square`, created with side 2. Its type is also `Rectangle`, so `checkResize` accepts it.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s a wet Friday night in Kochi. At 8 pm, rainwater gets into the kitchen of Meera’s restaurant, and she shuts it with three orders still waiting. A small job must cancel all three and refund each payment, ₹180 per order.\n\nNeha, the first customer, gets her refund message within seconds. Then the job stops. Rohan, the third customer, paid by card just like Neha. His ₹180 doesn’t come back that night, or the next day. Nothing about his order was unusual. The order before his was.',
    },
    {
      kind: 'text',
      text: 'The code compiled. Every class implemented the interface it claimed to. Earlier lessons relied on exactly that: `Order` accepted any `PaymentMethod`, and the price calculator in [Open/closed](lesson:open-closed) accepted any `DiscountPolicy`. Both designs assume that every class behind an interface keeps the interface’s promises.\n\nRohan’s missing refund is what happens when one class doesn’t. The rule against it is the **Liskov substitution principle**, the L in SOLID.',
    },
    { kind: 'heading', text: 'The code behind the missing refund' },
    {
      kind: 'text',
      text: 'Suppose the food app’s payment interface had been designed with refunds inside it. Every payment method must be able to pay and to refund.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentMethod.java',
      caption: 'A contract with two promises.',
      code: `public interface PaymentMethod {
    /** Takes amountPaise from the customer. Returns true if the money was taken. */
    boolean pay(long amountPaise);

    /** Gives amountPaise back to the customer. */
    void refund(long amountPaise);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paymentMethod.ts',
          code: `interface PaymentMethod {
  /** Takes amountPaise from the customer. Returns true if the money was taken. */
  pay(amountPaise: number): boolean;

  /** Gives amountPaise back to the customer. */
  refund(amountPaise: number): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Cards keep both promises easily.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CardPayment.java',
      caption: 'A card can be charged and refunded.',
      code: `public class CardPayment implements PaymentMethod {
    private final String cardNumber;

    public CardPayment(String cardNumber) {
        this.cardNumber = cardNumber;
    }

    @Override
    public boolean pay(long amountPaise) {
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
          code: `class CardPayment implements PaymentMethod {
  private readonly cardNumber: string;

  constructor(cardNumber: string) {
    this.cardNumber = cardNumber;
  }

  pay(amountPaise: number): boolean {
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
      text: 'Then the app adds cash on delivery: the rider collects cash at the door. Paying works. Refunding can’t, because the app never held the money. The interface forces the class to have a `refund` method anyway, so the developer makes it throw `UnsupportedOperationException`, Java’s standard exception for “this object does not support that operation”. TypeScript has no such class, so its version throws a plain `Error`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CashOnDelivery.java',
      caption: 'The problem: a refund method that cannot refund.',
      code: `public class CashOnDelivery implements PaymentMethod {
    @Override
    public boolean pay(long amountPaise) {
        System.out.println("Rider will collect " + amountPaise + " paise in cash");
        return true;
    }

    @Override
    public void refund(long amountPaise) {
        throw new UnsupportedOperationException("Cash orders cannot be refunded in the app");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cashOnDelivery.ts',
          code: `class CashOnDelivery implements PaymentMethod {
  pay(amountPaise: number): boolean {
    console.log(\`Rider will collect \${amountPaise} paise in cash\`);
    return true;
  }

  refund(amountPaise: number): void {
    throw new Error('Cash orders cannot be refunded in the app');
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'It compiles, and for months nobody notices. Then Meera’s kitchen floods. The refund job was written against `PaymentMethod`, exactly as it should be. Neha paid by card, Imran chose cash, and Rohan paid by card.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Refunding every order from the flooded kitchen.',
      code: `import java.util.List;

List<PaymentMethod> paidOrders = List.of(
        new CardPayment("4242424242424242"), // Neha
        new CashOnDelivery(),                // Imran
        new CardPayment("5555555555554444")); // Rohan

try {
    for (PaymentMethod payment : paidOrders) {
        payment.refund(18000);
    }
} catch (UnsupportedOperationException e) {
    System.out.println("Refund run stopped: " + e.getMessage());
}
// Refunded 18000 paise to card ending 4242
// Refund run stopped: Cash orders cannot be refunded in the app`,
      alternatives: [
        {
          language: 'ts',
          code: `const paidOrders: PaymentMethod[] = [
  new CardPayment('4242424242424242'), // Neha
  new CashOnDelivery(), // Imran
  new CardPayment('5555555555554444'), // Rohan
];

try {
  for (const payment of paidOrders) {
    payment.refund(18000);
  }
} catch (e) {
  if (e instanceof Error) {
    console.log(\`Refund run stopped: \${e.message}\`);
  }
}
// Refunded 18000 paise to card ending 4242
// Refund run stopped: Cash orders cannot be refunded in the app`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The loop refunded Neha’s card, then called `refund` on Imran’s cash payment. That threw an exception, and the exception jumped straight out of the loop. Rohan’s refund never ran. Nothing in the loop looks wrong, and nothing in Rohan’s order was wrong. One class broke a promise that the loop had every right to trust.\n\nHere is the run again, call by call.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One broken promise stops the whole run',
        width: 800,
        height: 400,
        nodes: [refundCode, card1, cashObj, card2],
        edges: [
          { id: 'c-1', from: 'code', to: 'card1' },
          { id: 'c-cash', from: 'code', to: 'cash' },
          { id: 'c-2', from: 'code', to: 'card2' },
        ],
        steps: [
          {
            title: 'Three orders to refund',
            caption: 'Your code holds three payments in a `List<PaymentMethod>` and will call `refund(18000)` on each, in order. To the loop, each one is just “a `PaymentMethod`”, and the interface promises `refund`.',
            focus: ['code', 'card1', 'cash', 'card2'],
            activeEdges: ['c-1', 'c-cash', 'c-2'],
          },
          {
            title: 'Refund Neha',
            caption: 'The loop calls `refund(18000)` on the first payment, Neha’s card.',
            focus: ['code', 'card1'],
            activeEdges: ['c-1'],
            packets: [{ path: ['code', 'card1'], label: 'refund(18000)' }],
          },
          {
            title: 'Neha gets ₹180 back',
            caption: 'The card gives the money back and the method returns normally.',
            focus: ['code', 'card1'],
            activeEdges: ['c-1'],
            nodeState: { card1: { tone: 'ok', badge: 'refunded' } },
            packets: [{ path: ['card1', 'code'], label: 'returns', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Refunded 18000 paise to card ending 4242', language: 'text' }],
          },
          {
            title: 'Refund Imran',
            caption: 'The loop makes the same call on the second payment. Nothing in the type says this one is different.',
            focus: ['code', 'cash'],
            activeEdges: ['c-cash'],
            packets: [{ path: ['code', 'cash'], label: 'refund(18000)' }],
          },
          {
            title: 'An exception nobody expected',
            caption: '`CashOnDelivery` throws `UnsupportedOperationException`. The interface never warned that `refund` might refuse, so the loop was not written to handle it.',
            focus: ['code', 'cash'],
            activeEdges: ['c-cash'],
            nodeState: { cash: { tone: 'error', badge: 'throws' } },
            packets: [{ path: ['cash', 'code'], label: 'exception', tone: 'error' }],
          },
          {
            title: 'Rohan is never refunded',
            caption: 'The exception jumps straight out of the loop, so the call to Rohan’s card never happens. His order, a normal card payment, is skipped. He waits all weekend for ₹180 that never comes.',
            focus: ['code', 'card2'],
            nodeState: { card1: { tone: 'ok', badge: 'refunded' }, card2: { tone: 'warn', badge: 'skipped' } },
            inspect: [{ label: 'Console', content: 'Refunded 18000 paise to card ending 4242\nRefund run stopped: Cash orders cannot be refunded in the app', language: 'text' }],
          },
          {
            title: 'Not a true substitute',
            caption: '`CashOnDelivery` claims to be a `PaymentMethod`, but code written for `PaymentMethod` breaks when it receives one. That is exactly what the Liskov substitution principle forbids.',
            focus: ['code', 'cash'],
            activeEdges: ['c-cash'],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The stand-in cook',
      text: 'Priya’s family has a cook, Fatima, who comes every morning. One week Fatima is away for a wedding and sends her sister to stand in. The family expects the stand-in to do whatever Fatima does.\n\nThat means four things. She cooks anything the family usually asks for. She serves full portions, not half plates. She follows the house rules, like switching off the gas. And she doesn’t announce at 8 am that she doesn’t make rotis. A stand-in who quietly does less ruins the morning.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Subtype', meaning: 'A type that can be used where another type, its supertype, is expected. A subclass, or a class that implements an interface.' },
        { term: 'Contract', meaning: 'Everything callers may rely on about a method: what it needs, what it promises, and what it may throw.' },
        { term: 'Precondition', meaning: 'What must be true before a method is called, such as “the amount is above 0”. The caller is responsible for it.' },
        { term: 'Postcondition', meaning: 'What the method promises is true after it returns, such as “true means the full amount was taken”.' },
        { term: 'Invariant', meaning: 'A rule about an object that is true whenever no method is running, such as “the wallet balance is never negative”.' },
      ],
    },
    { kind: 'heading', text: 'Barbara Liskov’s rule' },
    {
      kind: 'text',
      text: 'Barbara Liskov stated the idea in a keynote at the OOPSLA conference in 1987, published as *Data Abstraction and Hierarchy*. She called it a **substitution property**. Type S is a subtype of type T if each object o1 of type S can stand in for some object o2 of type T. The test covers every program P written in terms of T. In her words, S passes when "the behavior of P is unchanged when o1 is substituted for o2".',
    },
    {
      kind: 'text',
      text: 'In plain words: if code was written for type T, giving it an object of type S instead must not change whether that code works. The refund loop was written for `PaymentMethod`. Giving it a `CashOnDelivery` changed its behavior, so by this rule `CashOnDelivery` is not a real subtype of that interface, whatever the `implements` keyword says. Fatima’s sister is a true stand-in only if breakfast still works.\n\nIn 1994, Liskov and Jeannette Wing made the rule precise in the paper *A Behavioral Notion of Subtyping*. Its core is the subtype requirement: a property you can prove about objects of the supertype should also hold for objects of the subtype.',
    },
    {
      kind: 'text',
      text: 'Robert C. Martin restated the principle for everyday object-oriented code in a 1996 article. He described his version as a paraphrase of Liskov’s: "Functions that use pointers or references to base classes must be able to use objects of derived classes without knowing it."\n\n**Code that works with the parent must keep working with every child, without asking which child it got.**',
    },
    { kind: 'heading', text: 'The fix: promise only what you can keep' },
    {
      kind: 'text',
      text: 'Stop claiming a promise the behavior cannot support. `PaymentMethod` keeps only what every payment can do: take money. Refunds move to their own interface, `Refundable`, which is the design [Abstraction and interfaces](lesson:abstraction-and-interfaces) used from the start.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentMethod.java',
      caption: 'One promise every payment can keep.',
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
      kind: 'code',
      language: 'java',
      filename: 'Refundable.java',
      caption: 'A separate promise, only for payments that can give money back.',
      code: `public interface Refundable {
    /** Gives amountPaise back to the customer. */
    void refund(long amountPaise);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'refundable.ts',
          code: `interface Refundable {
  /** Gives amountPaise back to the customer. */
  refund(amountPaise: number): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`CardPayment` keeps both promises, so it implements both interfaces. Its code is the same as before.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CardPayment.java',
      caption: 'A card: a payment method that is also refundable.',
      code: `public class CardPayment implements PaymentMethod, Refundable {
    private final String cardNumber;

    public CardPayment(String cardNumber) {
        this.cardNumber = cardNumber;
    }

    @Override
    public boolean pay(long amountPaise) {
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
          code: `class CardPayment implements PaymentMethod, Refundable {
  private readonly cardNumber: string;

  constructor(cardNumber: string) {
    this.cardNumber = cardNumber;
  }

  pay(amountPaise: number): boolean {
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
      text: '`CashOnDelivery` implements only `PaymentMethod`. It no longer has a `refund` method at all, so it can’t break a promise it never made.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CashOnDelivery.java',
      caption: 'Cash: a payment method, and nothing more.',
      code: `public class CashOnDelivery implements PaymentMethod {
    @Override
    public boolean pay(long amountPaise) {
        System.out.println("Rider will collect " + amountPaise + " paise in cash");
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cashOnDelivery.ts',
          code: `class CashOnDelivery implements PaymentMethod {
  pay(amountPaise: number): boolean {
    console.log(\`Rider will collect \${amountPaise} paise in cash\`);
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The refund job now takes a list of `Refundable`. Putting the cash payment in that list is a compile error, so the mistake is caught before the code ever runs. Cash orders take a different path, such as simply cancelling the order or crediting the customer’s wallet, handled elsewhere.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Only refundable payments can reach the refund loop.',
      code: `CardPayment nehaCard = new CardPayment("4242424242424242");
CardPayment rohanCard = new CardPayment("5555555555554444");
CashOnDelivery imranCash = new CashOnDelivery();

List<Refundable> refundable = List.of(nehaCard, rohanCard);
// List.of(nehaCard, imranCash, rohanCard) would not compile here:
// CashOnDelivery is not a Refundable.

for (Refundable payment : refundable) {
    payment.refund(18000);
}
// Refunded 18000 paise to card ending 4242
// Refunded 18000 paise to card ending 4444`,
      alternatives: [
        {
          language: 'ts',
          code: `const nehaCard = new CardPayment('4242424242424242');
const rohanCard = new CardPayment('5555555555554444');
const imranCash = new CashOnDelivery();

const refundable: Refundable[] = [nehaCard, rohanCard];
// @ts-expect-error CashOnDelivery has no refund method, so it is not a Refundable.
const wrong: Refundable[] = [imranCash];

for (const payment of refundable) {
  payment.refund(18000);
}
// Refunded 18000 paise to card ending 4242
// Refunded 18000 paise to card ending 4444`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Both card payments were refunded, Neha’s and then Rohan’s. Imran’s cash payment never reached the loop, because the compiler would not let it in. The TypeScript tab shows that error for real: the line marked `@ts-expect-error` fails to type-check, and the marker tells the compiler that this failure is intended.\n\nHere is the new run, call by call.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Every refund runs',
        width: 800,
        height: 400,
        nodes: [refundCode, card1, cashObj, card2],
        edges: [
          { id: 'c-1', from: 'code', to: 'card1' },
          { id: 'c-2', from: 'code', to: 'card2' },
        ],
        steps: [
          {
            title: 'Only refundable payments',
            caption: 'The refund job now holds a `List<Refundable>`. Neha’s and Rohan’s cards go in. Imran’s cash payment cannot: the compiler rejects it, so his order is handled elsewhere.',
            focus: ['code', 'card1', 'card2', 'cash'],
            activeEdges: ['c-1', 'c-2'],
            nodeState: { cash: { badge: 'not Refundable' } },
            inspect: [{ label: 'The list', content: 'List<Refundable> refundable =\n        List.of(nehaCard, rohanCard);', language: 'java' }],
          },
          {
            title: 'Refund Neha',
            caption: 'The loop calls `refund(18000)` on Neha’s card, exactly as before.',
            focus: ['code', 'card1'],
            activeEdges: ['c-1'],
            packets: [{ path: ['code', 'card1'], label: 'refund(18000)' }],
          },
          {
            title: 'Neha gets ₹180 back',
            caption: 'The card gives the money back and the method returns normally.',
            focus: ['code', 'card1'],
            activeEdges: ['c-1'],
            nodeState: { card1: { tone: 'ok', badge: 'refunded' } },
            packets: [{ path: ['card1', 'code'], label: 'returns', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Refunded 18000 paise to card ending 4242', language: 'text' }],
          },
          {
            title: 'Refund Rohan',
            caption: 'There is no cash payment in the way this time. The next item is Rohan’s card, and the loop calls `refund(18000)` on it.',
            focus: ['code', 'card2'],
            activeEdges: ['c-2'],
            nodeState: { card1: { tone: 'ok', badge: 'refunded' } },
            packets: [{ path: ['code', 'card2'], label: 'refund(18000)' }],
          },
          {
            title: 'Rohan gets ₹180 back',
            caption: 'Rohan’s card is refunded too, the same night. Nothing about his order changed. The object before it simply can no longer be in the list.',
            focus: ['code', 'card2'],
            activeEdges: ['c-2'],
            nodeState: { card1: { tone: 'ok', badge: 'refunded' }, card2: { tone: 'ok', badge: 'refunded' } },
            packets: [{ path: ['card2', 'code'], label: 'returns', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Refunded 18000 paise to card ending 4242\nRefunded 18000 paise to card ending 4444', language: 'text' }],
          },
          {
            title: 'Every promise kept',
            caption: 'The loop itself did not change, only the type of its list. Every object in that list really can refund, so the loop can trust each one. The class that cannot refund never promised to.',
            focus: ['code', 'card1', 'card2', 'cash'],
            activeEdges: ['c-1', 'c-2'],
            nodeState: { card1: { tone: 'ok', badge: 'refunded' }, card2: { tone: 'ok', badge: 'refunded' }, cash: { badge: 'never promised' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'And here is the change as a class diagram.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From one broken promise to two honest ones',
        width: 800,
        height: 400,
        nodes: [pmOld, pmNew, refundable, cashBox, cardBox],
        edges: [
          { id: 'card-old', from: 'card', to: 'pm-old', relation: 'implements', hidden: true },
          { id: 'cash-old', from: 'cash', to: 'pm-old', relation: 'implements', hidden: true },
          { id: 'card-new', from: 'card', to: 'pm-new', relation: 'implements', hidden: true },
          { id: 'card-ref', from: 'card', to: 'refundable', relation: 'implements', hidden: true },
          { id: 'cash-new', from: 'cash', to: 'pm-new', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'One interface, two promises',
            caption: 'The first design: `PaymentMethod` promises both `pay` and `refund`. Every implementation must keep both.',
            focus: ['pm-old'],
          },
          {
            title: 'Cards keep both',
            caption: '`CardPayment` implements the interface, and both of its methods really work.',
            show: ['card', 'card-old'],
            focus: ['card', 'pm-old'],
            activeEdges: ['card-old'],
          },
          {
            title: 'Cash keeps only one',
            caption: '`CashOnDelivery` also implements it, but its `refund` throws. The diagram looks fine. The broken promise stays invisible until the code runs on a rainy Friday.',
            show: ['cash', 'cash-old'],
            focus: ['cash', 'pm-old'],
            activeEdges: ['cash-old'],
            nodeState: { cash: { tone: 'error', badge: 'refund throws' } },
          },
          {
            title: 'Split the promises',
            caption: '`PaymentMethod` keeps only `pay`. A new interface, `Refundable`, holds `refund`.',
            hide: ['pm-old', 'card-old', 'cash-old'],
            show: ['pm-new', 'refundable'],
            focus: ['pm-new', 'refundable'],
          },
          {
            title: 'Cards make both promises',
            caption: '`CardPayment` implements both interfaces, because it can do both.',
            show: ['card-new', 'card-ref'],
            focus: ['card', 'pm-new', 'refundable'],
            activeEdges: ['card-new', 'card-ref'],
          },
          {
            title: 'Cash makes only the one it keeps',
            caption: '`CashOnDelivery` implements only `PaymentMethod`. There is no line to `Refundable`, so no code that needs a refund can ever receive it.',
            show: ['cash-new'],
            focus: ['cash', 'pm-new'],
            activeEdges: ['cash-new'],
            nodeState: { cash: { tone: 'ok', badge: 'honest' } },
          },
          {
            title: 'Every subtype keeps every promise',
            caption: 'Each class now implements only contracts it fully honors. Code written for either interface works with every class behind it, which is the Liskov substitution principle.',
            focus: ['pm-new', 'refundable', 'card', 'cash'],
            activeEdges: ['card-new', 'card-ref', 'cash-new'],
            inspect: [{ label: 'Who can be passed where', content: 'PaymentMethod:  CardPayment, CashOnDelivery\nRefundable:     CardPayment', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Splitting a large interface into smaller ones like this is the subject of [Interface segregation](lesson:interface-segregation), the next principle.',
    },
    { kind: 'heading', text: 'The contract rules' },
    {
      kind: 'text',
      text: 'Behavior is a vague word. Contracts make it concrete. Bertrand Meyer’s **design by contract** describes each method by its preconditions and postconditions. Martin quotes Meyer’s rule for subclasses: "...when redefining a routine [in a derivative], you may only replace its precondition by a weaker one, and its postcondition by a stronger one."\n\nA weaker precondition accepts at least everything the parent accepted. A stronger postcondition promises at least everything the parent promised. Liskov and Wing’s rules say the same, and add rules for invariants and exceptions. Each rule has a kitchen version, and each can be broken in the food app.',
    },
    {
      kind: 'table',
      caption: 'The four rules a subtype must keep, at home and in code.',
      columns: ['Rule', 'For the stand-in cook', 'Broken in the food app by'],
      rows: [
        ['**Preconditions cannot be strengthened.** Accept every input the supertype accepts.', 'Cooks anything the family usually asks for.', 'A `UpiPayment` that throws for amounts under ₹10. The contract allows any amount above 0, so a ₹5 tip for the rider crashes.'],
        ['**Postconditions cannot be weakened.** Deliver everything the supertype promises.', 'Serves full portions.', 'A `WalletPayment` that takes whatever balance is left and still returns `true`. Asha’s wallet has ₹150, her order is ₹180, and the order is marked paid with ₹30 missing.'],
        ['**Invariants must be kept.** Rules that always hold for the supertype hold for the subtype.', 'Follows the house rules.', 'A subclass of a wallet whose balance is never negative, which allows an overdraft. Screens that show “available balance” break.'],
        ['**No new exceptions.** Throw nothing the supertype’s callers don’t expect.', 'Never says “I don’t make rotis”.', '`CashOnDelivery.refund` throwing `UnsupportedOperationException`.'],
      ],
    },
    {
      kind: 'text',
      text: 'On exceptions, Liskov and Wing give the reason in one line: "a caller of a method on a supertype object should not expect to handle an unknown exception." The paper also protects **history properties**: rules about how an object may change over time. Its constraint rule, often called the history rule, says a subtype must not allow changes that the supertype rules out. For example, if a class promises its objects never change, a subclass must not add a setter that changes what the parent’s methods return.\n\nA short way to remember the first two rules: **require no more, promise no less.** The first `SmsSender` in [Inheritance](lesson:inheritance) required more: it refused long texts its parent accepted. The finished version makes the limit the parent’s own rule, a `maxLength()` that `send` checks for every channel.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'A quick test',
      text: 'If code written against the supertype needs an `instanceof` check, a special case or a try/catch to cope with one particular subtype, that subtype is probably breaking the principle.',
    },
    { kind: 'heading', text: 'The classic: a square is a rectangle' },
    {
      kind: 'text',
      text: 'The most famous example of this principle looks harmless, and you will meet it in books and interviews alike. In geometry, every square is a rectangle. So `Square extends Rectangle` seems right. Start with the rectangle. Its width and height can be changed separately.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Rectangle.java',
      caption: 'A rectangle whose sides change independently.',
      code: `public class Rectangle {
    private int width;
    private int height;

    public Rectangle(int width, int height) {
        this.width = width;
        this.height = height;
    }

    public void setWidth(int width) {
        this.width = width;
    }

    public void setHeight(int height) {
        this.height = height;
    }

    public int getArea() {
        return width * height;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'rectangle.ts',
          code: `class Rectangle {
  private width: number;
  private height: number;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  setWidth(width: number): void {
    this.width = width;
  }

  setHeight(height: number): void {
    this.height = height;
  }

  getArea(): number {
    return this.width * this.height;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A square must keep its sides equal. So `Square` overrides both setters to change both sides at once, calling the parent’s setters through `super`, as in [Inheritance](lesson:inheritance).',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Square.java',
      caption: 'The problem: a square that keeps its own rule by breaking its parent’s.',
      code: `public class Square extends Rectangle {
    public Square(int side) {
        super(side, side);
    }

    @Override
    public void setWidth(int width) {
        super.setWidth(width);
        super.setHeight(width);
    }

    @Override
    public void setHeight(int height) {
        super.setWidth(height);
        super.setHeight(height);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'square.ts',
          code: `class Square extends Rectangle {
  constructor(side: number) {
    super(side, side);
  }

  setWidth(width: number): void {
    super.setWidth(width);
    super.setHeight(width);
  }

  setHeight(height: number): void {
    super.setWidth(height);
    super.setHeight(height);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now some code written for rectangles. It sets a 5 by 4 size and checks the area. In Java, `getClass().getSimpleName()` gives the class name of the actual object. TypeScript reads it from `constructor.name`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Code written for Rectangle, given a Square.',
      code: `public class Main {
    static void checkResize(Rectangle r) {
        r.setWidth(5);
        r.setHeight(4);
        System.out.println(r.getClass().getSimpleName() + " area = " + r.getArea() + " (expected 20)");
    }

    public static void main(String[] args) {
        checkResize(new Rectangle(2, 3));
        checkResize(new Square(2));
    }
}
// Rectangle area = 20 (expected 20)
// Square area = 16 (expected 20)`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const checkResize = (r: Rectangle): void => {
  r.setWidth(5);
  r.setHeight(4);
  console.log(\`\${r.constructor.name} area = \${r.getArea()} (expected 20)\`);
};

checkResize(new Rectangle(2, 3));
checkResize(new Square(2));
// Rectangle area = 20 (expected 20)
// Square area = 16 (expected 20)`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The rectangle ended up 5 by 4, with area 20. The square ended up 4 by 4, with area 16, because setting its height also changed its width. Here are both calls, step by step.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A Square where a Rectangle was expected',
        width: 800,
        height: 380,
        nodes: [shapeCode, rectObj, squareObj],
        edges: [
          { id: 'c-r', from: 'code', to: 'rect' },
          { id: 'c-s', from: 'code', to: 'square' },
        ],
        steps: [
          {
            title: 'Set the width of a rectangle',
            caption: '`checkResize` runs twice: first on a 2 by 3 `Rectangle`, then on a `Square` of side 2. It starts by setting the rectangle’s width to 5. Only the width changes.',
            focus: ['code', 'rect'],
            activeEdges: ['c-r'],
            packets: [{ path: ['code', 'rect'], label: 'setWidth(5)' }],
            inspect: [{ label: 'r: Rectangle', content: 'width  = 5\nheight = 3', language: 'text' }],
          },
          {
            title: 'Set its height',
            caption: 'It sets the height to 4. The width stays 5, as anyone using a rectangle expects.',
            focus: ['code', 'rect'],
            activeEdges: ['c-r'],
            packets: [{ path: ['code', 'rect'], label: 'setHeight(4)' }],
            inspect: [{ label: 'r: Rectangle', content: 'width  = 5\nheight = 4', language: 'text' }],
          },
          {
            title: 'Area 20, as expected',
            caption: '`checkResize` asks for the area. 5 times 4 is 20, so the check passes.',
            focus: ['code', 'rect'],
            activeEdges: ['c-r'],
            nodeState: { rect: { tone: 'ok', badge: 'area 20' } },
            packets: [
              { path: ['code', 'rect'], label: 'getArea()' },
              { path: ['rect', 'code'], label: '20', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Now give it a Square',
            caption: 'The same method receives a `Square`, which the compiler accepts as a `Rectangle`. Setting the width to 5 sets the height to 5 as well.',
            focus: ['code', 'square'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'square'], label: 'setWidth(5)' }],
            inspect: [{ label: 'r: Square', content: 'width  = 5\nheight = 5', language: 'text' }],
          },
          {
            title: 'Setting the height changes the width',
            caption: 'Setting the height to 4 also sets the width back to 4. The caller never asked for that.',
            focus: ['code', 'square'],
            activeEdges: ['c-s'],
            nodeState: { square: { tone: 'warn', badge: 'width changed' } },
            packets: [{ path: ['code', 'square'], label: 'setHeight(4)' }],
            inspect: [{ label: 'r: Square', content: 'width  = 4\nheight = 4', language: 'text' }],
          },
          {
            title: 'Area 16, not 20',
            caption: '`checkResize` asks for the area. 4 times 4 is 16. Code that was correct for every rectangle now gives the wrong answer.',
            focus: ['code', 'square'],
            activeEdges: ['c-s'],
            nodeState: { square: { tone: 'error', badge: 'area 16' } },
            packets: [
              { path: ['code', 'square'], label: 'getArea()' },
              { path: ['square', 'code'], label: '16', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'A broken postcondition',
            caption: 'Part of `setHeight`’s contract in `Rectangle` is unwritten but real: the width stays the same. `Square` weakened that postcondition. A square is a rectangle in geometry, but a mutable `Square` does not behave like a mutable `Rectangle`.',
            focus: ['code', 'rect', 'square'],
            inspect: [{ label: 'Rectangle.setHeight(h) promises', content: 'afterwards: height == h\n            width  == width before the call', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Martin used this exact example in his 1996 article. His conclusion: in object-oriented design, “is-a” is about behavior that callers depend on, not about how things are classified in the real world.\n\nThe fix is the same as for payments: give each type only the promises it can keep. Ask what callers actually share. Every shape has an area. Only rectangles have an independent width and height. So the shared type is a small interface, and `Rectangle` and `Square` become siblings instead of parent and child.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Shape.java',
      caption: 'What every shape can honestly promise.',
      code: `public interface Shape {
    int getArea();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'shape.ts',
          code: `interface Shape {
  getArea(): number;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The new `Rectangle` has no setters. Its fields are `final`, so a rectangle never changes after it is created. If you need a 5 by 4 rectangle, you create one. Marking the class `final` also stops anyone from subclassing it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Rectangle.java',
      caption: 'A rectangle that cannot change.',
      code: `public final class Rectangle implements Shape {
    private final int width;
    private final int height;

    public Rectangle(int width, int height) {
        this.width = width;
        this.height = height;
    }

    @Override
    public int getArea() {
        return width * height;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'rectangle.ts',
          code: `class Rectangle implements Shape {
  private readonly width: number;
  private readonly height: number;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  getArea(): number {
    return this.width * this.height;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A `Square` stores one side. It cannot be put where a `Rectangle` is expected, so no code written for rectangles can be surprised by it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Square.java',
      caption: 'A square, as a sibling of Rectangle.',
      code: `public final class Square implements Shape {
    private final int side;

    public Square(int side) {
        this.side = side;
    }

    @Override
    public int getArea() {
        return side * side;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'square.ts',
          code: `class Square implements Shape {
  private readonly side: number;

  constructor(side: number) {
    this.side = side;
  }

  getArea(): number {
    return this.side * this.side;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Code written for Shape works with both.',
      code: `List<Shape> shapes = List.of(new Rectangle(5, 4), new Square(4));
for (Shape shape : shapes) {
    System.out.println(shape.getClass().getSimpleName() + " area = " + shape.getArea());
}
// Rectangle area = 20
// Square area = 16`,
      alternatives: [
        {
          language: 'ts',
          code: `const shapes: Shape[] = [new Rectangle(5, 4), new Square(4)];
for (const shape of shapes) {
  console.log(\`\${shape.constructor.name} area = \${shape.getArea()}\`);
}
// Rectangle area = 20
// Square area = 16`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Both shapes report the right area, and neither can be resized behind a caller’s back.',
    },
    { kind: 'heading', text: 'What the compiler checks, and what it cannot' },
    {
      kind: 'text',
      text: 'The compiler enforces the **signature** part of substitution. In Java, an overriding method must not offer less access, and its return type may be the same type or, for object types, a subtype. It also may not declare **checked** exceptions beyond those the overridden method declares, or their subclasses. A checked exception is one the compiler makes callers either handle or declare.\n\n`UnsupportedOperationException` is unchecked, so the compiler said nothing about `CashOnDelivery.refund`. TypeScript checks even less. Its `strictFunctionTypes` option checks parameter types strictly for functions but skips methods. The TypeScript team explains that many existing class hierarchies, including parts of the browser’s DOM, would fail the strict check.',
    },
    {
      kind: 'text',
      text: 'No compiler checks **behavior**: that `setHeight` leaves the width alone, or that `true` means the full amount was taken. Those promises live in documentation comments, in tests and in the heads of the people who use the type. That is why the principle has to be learned, not just compiled.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'A deliberate exception in the JDK',
      text: 'Java’s collections bend this rule on purpose. The `Collection` documentation says certain methods are "optional": a collection that does not support one should throw `UnsupportedOperationException`. A list from `List.of(...)` is unmodifiable, and calling `add` on it always throws. Because the `List.add` contract itself lists that exception, the list keeps the letter of the contract. The cost moves to every caller, who must know which lists can change. ([List](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html), [Collection](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html))',
    },
    {
      kind: 'think',
      question: 'Could the original design have been rescued by writing in `PaymentMethod`’s comment that `refund` may throw `UnsupportedOperationException`?',
      answer: 'Technically, yes: then `CashOnDelivery` would keep the documented contract, the way unmodifiable lists keep `List.add`’s contract. But every caller must now wrap each `refund` in a try/catch, or check the type first, and the refund job has to handle it correctly forever. Forget once, and another Rohan waits for his money. The interface stops telling callers what they can rely on. Splitting it into `PaymentMethod` and `Refundable` puts the difference in the types, where the compiler checks it for free.',
    },
  ],
  takeaways: [
    'Code that works with the parent must keep working with every child, **without asking which child it got**.',
    'Barbara Liskov stated the rule in 1987; Liskov and Wing made it precise in 1994.',
    'Keep the contract: require no more, promise no less, keep the invariants, and throw no new exceptions.',
    '“Is-a” in code is about **behavior**, not real-world classification: a mutable `Square` is not a substitute for a mutable `Rectangle`.',
    'Fix violations by separating abstractions, such as `PaymentMethod` and `Refundable`, so each class promises only what it can do.',
  ],
  explainIt:
    'The Liskov substitution principle says that code written for a supertype must keep working when given any subtype, without knowing which one it got. Barbara Liskov stated it in 1987. In contract terms, a subtype cannot strengthen preconditions, weaken postconditions, break invariants or throw new exceptions. In a food delivery app, if `PaymentMethod` requires `refund`, a `CashOnDelivery` class that throws from `refund` stops a refund loop halfway, and the next customer never gets their money. The fix is to separate abstractions: cash implements only `PaymentMethod`, while cards also implement `Refundable`. The classic warning is Rectangle and Square: a mutable `Square` breaks code that expects a rectangle’s width and height to change independently. The compiler checks signatures, but behavior is up to the design and the tests.',
  references: [
    {
      title: 'A Behavioral Notion of Subtyping',
      url: 'https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf',
      source: 'Barbara Liskov and Jeannette Wing, ACM TOPLAS (1994)',
      note: 'The formal version: the subtype requirement and the rules for preconditions, postconditions, invariants and exceptions. Advanced.',
    },
    {
      title: 'Data Abstraction and Hierarchy',
      url: 'https://john.cs.olemiss.edu/~hcc/csci555/notes/localcopy/Liskov_Data_Abstraction_and_Hierarchy_1987.pdf',
      source: 'Barbara Liskov, OOPSLA ’87 keynote (1987)',
      note: 'The keynote where the substitution property first appeared, in section 3.3 on type hierarchy.',
    },
    {
      title: 'The Liskov Substitution Principle',
      url: 'https://www.cs.utexas.edu/~downing/papers/LSP-1996.pdf',
      source: 'Robert C. Martin, The C++ Report (1996)',
      note: 'The article behind the SOLID version, with the Rectangle and Square example and design by contract. Examples in C++.',
    },
    {
      title: 'Interface List<E>',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html',
      source: 'Java SE 21 API documentation (Oracle)',
      note: 'See the "Unmodifiable Lists" section and the optional operations that may throw UnsupportedOperationException.',
    },
  ],
});
