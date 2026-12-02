import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the object adapter, built up ---------- */

const CHARGE = '+ charge(cardNumber: String, amountPaise: long): boolean';

const cClient: DiagramNode = {
  id: 'client',
  label: 'CheckoutService',
  kind: 'class',
  x: 150,
  y: 70,
  members: ['- gateway: PaymentGateway', '---', '+ checkout(...): void'],
  info: '**CheckoutService**, the **client**: the phone in the charger picture. It holds a `PaymentGateway` and calls `charge` on it. Its `checkout` method takes the order ID, the card number and the total in paise.',
};

const cTarget: DiagramNode = {
  id: 'target',
  label: 'PaymentGateway',
  kind: 'class',
  stereotype: 'interface',
  x: 565,
  y: 70,
  members: [CHARGE],
  hidden: true,
  info: '**PaymentGateway**, the **target**: the interface the client expects, like the phone’s USB-C port. It is the app’s own interface, written in the app’s own terms: paise as a `long`, and a `boolean` result.',
};

const cAdapter: DiagramNode = {
  id: 'adapter',
  label: 'LegacyPayAdapter',
  kind: 'class',
  x: 565,
  y: 255,
  members: ['- client: LegacyPayClient', '---', CHARGE],
  hidden: true,
  info: '**LegacyPayAdapter**, the **adapter**: the charger. It implements `PaymentGateway` and holds a `LegacyPayClient`. Its `charge` method translates each call into a `makePayment` call.',
};

const cAdaptee: DiagramNode = {
  id: 'adaptee',
  label: 'LegacyPayClient',
  kind: 'class',
  x: 565,
  y: 420,
  members: ['+ makePayment(cardNo: String, amountInRupees: double): String'],
  hidden: true,
  info: '**LegacyPayClient**, the **adaptee**: the wall socket. It is a class from a third-party SDK. It can take payments, but its method has a different name, different types and a different result. You cannot change its code.',
};

/* ---------- Diagram 2: one payment at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the main method',
  kind: 'generic',
  x: 105,
  y: 90,
  w: 150,
  info: 'The code that wires the objects together and starts a checkout.',
};

const rCheckout: DiagramNode = {
  id: 'checkout',
  label: 'checkout: CheckoutService',
  kind: 'object',
  x: 400,
  y: 90,
  w: 240,
  info: 'The checkout service. Its `gateway` field is typed `PaymentGateway`. It has no idea that LegacyPay exists.',
};

const rAdapter: DiagramNode = {
  id: 'adapter',
  label: 'adapter: LegacyPayAdapter',
  kind: 'object',
  x: 400,
  y: 280,
  w: 240,
  info: 'The adapter object. To the checkout it is just "a `PaymentGateway`". Inside, it holds the SDK client.',
};

const rSdk: DiagramNode = {
  id: 'sdk',
  label: 'sdk: LegacyPayClient',
  kind: 'object',
  x: 680,
  y: 280,
  w: 210,
  info: 'The SDK object that really talks to LegacyPay. Here it only prints a line and applies the test account’s ₹5,000 limit.',
};

/* ---------- The tempting fix at run time (before the adapter) ---------- */

const tCheckout: DiagramNode = {
  id: 'checkout',
  label: 'checkout: CheckoutService',
  kind: 'object',
  x: 400,
  y: 90,
  w: 240,
  info: 'The quick version of the checkout. Its field is a `LegacyPayClient`, so it has to do LegacyPay’s conversions itself.',
};

const tSdk: DiagramNode = { ...rSdk, y: 200 };

const tSubs: DiagramNode = {
  id: 'subs',
  label: 'Subscriptions',
  sublabel: 'also takes payments',
  kind: 'generic',
  x: 400,
  y: 200,
  w: 180,
  hidden: true,
  info: 'Another part of the app that charges cards. With no shared interface, it calls the SDK directly too.',
};

const tTips: DiagramNode = {
  id: 'tips',
  label: 'Tips',
  sublabel: 'also takes payments',
  kind: 'generic',
  x: 400,
  y: 310,
  w: 180,
  hidden: true,
  info: 'Tipping the rider charges a card as well, so it repeats the same conversion and the same string check.',
};

/* ---------- Diagram 3: the class adapter ---------- */

const kAdaptee: DiagramNode = {
  id: 'adaptee',
  label: 'LegacyPayClient',
  kind: 'class',
  x: 210,
  y: 70,
  members: ['+ makePayment(...): String'],
  info: '**LegacyPayClient**, the SDK class, with its parameters shortened. A class adapter extends it.',
};

const kTarget: DiagramNode = {
  id: 'target',
  label: 'PaymentGateway',
  kind: 'class',
  stereotype: 'interface',
  x: 600,
  y: 70,
  members: ['+ charge(...): boolean'],
  info: '**PaymentGateway**, the interface the checkout expects, with its parameters shortened.',
};

const kAdapter: DiagramNode = {
  id: 'cadapter',
  label: 'LegacyPayClassAdapter',
  kind: 'class',
  x: 405,
  y: 270,
  members: ['+ charge(...): boolean'],
  hidden: true,
  info: '**LegacyPayClassAdapter** is a `LegacyPayClient` and a `PaymentGateway` at the same time. Its `charge` calls the `makePayment` method it inherited.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'The food delivery app has just signed with a new payment provider, LegacyPay. Its fees are lower, and the business wants it live by Friday. On Monday morning, Priya downloads LegacyPay’s Java library and opens it to see how it takes a payment.\n\nThe app’s checkout code has never talked to a provider directly. It talks to the app’s own interface, `PaymentGateway`, which has one method: charge this card this many paise, and say whether it worked. Money in the app is always whole paise, so ₹255.50 is 25550.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentGateway.java',
      caption: 'The interface the checkout code expects.',
      code: `public interface PaymentGateway {
    /** Charges amountPaise to the card. Returns true if the payment was approved. */
    boolean charge(String cardNumber, long amountPaise);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paymentGateway.ts',
          code: `interface PaymentGateway {
  /** Charges amountPaise to the card. Returns true if the payment was approved. */
  charge(cardNumber: string, amountPaise: number): boolean;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'LegacyPay’s library is an SDK, short for software development kit, with a class called `LegacyPayClient`. It is third-party code: you download it as a compiled library, and the next release would overwrite any edit you made. Compare its method with `charge` above. The name is different. The amount is in rupees, as a `double`, so ₹255.50 arrives as 255.5. The result is a status word, not a `boolean`.\n\nHere the SDK only prints a line. It approves payments up to ₹5,000, the limit of a test account.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LegacyPayClient.java',
      caption: 'Third-party code. You cannot change it.',
      code: `public class LegacyPayClient {
    private static final double LIMIT_RUPEES = 5000.00;

    /** Returns "APPROVED" or "DECLINED". */
    public String makePayment(String cardNo, double amountInRupees) {
        String last4 = cardNo.substring(cardNo.length() - 4);
        System.out.println("LegacyPay: charging " + amountInRupees + " INR to card ending " + last4);
        return amountInRupees <= LIMIT_RUPEES ? "APPROVED" : "DECLINED";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'legacyPayClient.ts',
          code: `class LegacyPayClient {
  private static readonly LIMIT_RUPEES = 5000.0;

  /** Returns "APPROVED" or "DECLINED". */
  makePayment(cardNo: string, amountInRupees: number): string {
    console.log(\`LegacyPay: charging \${amountInRupees} INR to card ending \${cardNo.slice(-4)}\`);
    return amountInRupees <= LegacyPayClient.LIMIT_RUPEES ? 'APPROVED' : 'DECLINED';
  }
}`,
        },
      ],
    },
    { kind: 'heading', text: 'The tempting fix' },
    {
      kind: 'text',
      text: 'The quickest change is to make the checkout call the SDK directly. It works by Friday. It is also exactly the problem we need to solve.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutService.java',
      caption: 'The problem: the checkout now speaks LegacyPay’s language.',
      code: `public class CheckoutService {
    private final LegacyPayClient legacyPay;

    public CheckoutService(LegacyPayClient legacyPay) {
        this.legacyPay = legacyPay;
    }

    public void checkout(String orderId, String cardNumber, long totalPaise) {
        double rupees = totalPaise / 100.0;
        String status = legacyPay.makePayment(cardNumber, rupees);
        if ("APPROVED".equals(status)) {
            System.out.println("Order " + orderId + " paid");
        } else {
            System.out.println("Order " + orderId + " declined");
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutService.ts',
          code: `class CheckoutService {
  private readonly legacyPay: LegacyPayClient;

  constructor(legacyPay: LegacyPayClient) {
    this.legacyPay = legacyPay;
  }

  checkout(orderId: string, cardNumber: string, totalPaise: number): void {
    const rupees = totalPaise / 100;
    const status = this.legacyPay.makePayment(cardNumber, rupees);
    if (status === 'APPROVED') {
      console.log(\`Order \${orderId} paid\`);
    } else {
      console.log(\`Order \${orderId} declined\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The tempting fix: the checkout speaks LegacyPay',
        width: 800,
        height: 370,
        nodes: [rCode, tCheckout, tSdk, tSubs, tTips],
        edges: [
          { id: 'c-ch', from: 'code', to: 'checkout' },
          { id: 'ch-s', from: 'checkout', to: 'sdk' },
          { id: 'subs-s', from: 'subs', to: 'sdk', hidden: true },
          { id: 'tips-s', from: 'tips', to: 'sdk', hidden: true },
        ],
        steps: [
          {
            title: 'The checkout holds the SDK itself',
            caption: 'In the quick version, your code hands a `LegacyPayClient` straight to the checkout. There is no `PaymentGateway` in between.',
            focus: ['checkout', 'sdk'],
            activeEdges: ['ch-s'],
            inspect: [{ label: 'References', content: 'checkout.legacyPay -> sdk  (type LegacyPayClient)', language: 'text' }],
          },
          {
            title: 'Your code starts a checkout',
            caption: 'Your code calls `checkout("A-1001", "4242424242424242", 25550)` for Ravi’s ₹255.50 dinner.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-ch'],
            packets: [{ path: ['code', 'checkout'], label: 'checkout(A-1001)' }],
          },
          {
            title: 'The checkout does LegacyPay’s maths',
            caption: 'Before it can pay, the checkout has to think in LegacyPay’s terms. It divides by 100.0 to get rupees as a `double`.',
            focus: ['checkout'],
            nodeState: { checkout: { tone: 'busy', badge: 'vendor maths' } },
            inspect: [{ label: 'Inside checkout', content: 'totalPaise = 25550\nrupees     = 255.5', language: 'text' }],
          },
          {
            title: 'The checkout calls the SDK',
            caption: 'The checkout calls `makePayment(cardNumber, 255.5)`, the SDK’s own method, in the SDK’s own terms.',
            focus: ['checkout', 'sdk'],
            activeEdges: ['ch-s'],
            packets: [{ path: ['checkout', 'sdk'], label: 'makePayment(255.5)' }],
          },
          {
            title: 'The SDK answers in its own words',
            caption: '₹255.50 is under the ₹5,000 limit. The SDK prints its line and returns the string `"APPROVED"`.',
            focus: ['checkout', 'sdk'],
            activeEdges: ['ch-s'],
            nodeState: { sdk: { tone: 'ok', badge: 'approved' } },
            packets: [{ path: ['sdk', 'checkout'], label: '"APPROVED"', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'LegacyPay: charging 255.5 INR to card ending 4242', language: 'text' }],
          },
          {
            title: 'The checkout reads a vendor’s word',
            caption: 'The checkout compares the status with `"APPROVED"`, prints its message and returns. It works, but business code now knows rupees, doubles and LegacyPay’s status words.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-ch'],
            nodeState: { checkout: { tone: 'warn', badge: 'knows LegacyPay' } },
            packets: [{ path: ['checkout', 'code'], label: 'done', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Order A-1001 paid', language: 'text' }],
          },
          {
            title: 'The same lines, again and again',
            caption: 'Subscriptions and tips take payments too. Each one repeats the division and the string check, and each copy is one more chance to get the conversion wrong.',
            show: ['subs', 'tips', 'subs-s', 'tips-s'],
            focus: ['checkout', 'subs', 'tips', 'sdk'],
            activeEdges: ['ch-s', 'subs-s', 'tips-s'],
            nodeState: {
              checkout: { tone: 'warn', badge: 'own conversion' },
              subs: { tone: 'warn', badge: 'own conversion' },
              tips: { tone: 'warn', badge: 'own conversion' },
            },
          },
          {
            title: 'A new provider means editing all of them',
            caption: 'If the company moves to another provider next year, every one of these business classes changes. None of them can be tested with a fake gateway either, because there is no interface to fake.',
            focus: ['checkout', 'subs', 'tips', 'sdk'],
            activeEdges: ['ch-s', 'subs-s', 'tips-s'],
            nodeState: {
              checkout: { tone: 'error', badge: 'must change' },
              subs: { tone: 'error', badge: 'must change' },
              tips: { tone: 'error', badge: 'must change' },
            },
          },
        ],
      },
    },
    {
      kind: 'list',
      items: [
        '**Business code learns a vendor’s details.** Rupees as a `double`, the word `"APPROVED"`: none of this is about checking out. It is about LegacyPay.',
        '**The details spread.** Refunds, subscriptions and tips all take payments too. Each place repeats the same conversion and the same string check, and each is one more chance to get the conversion wrong.',
        '**Switching providers means editing business code.** If the company moves to another provider next year, every one of those places changes again.',
        '**Tests need the SDK.** The checkout can no longer run with a fake gateway, because it no longer uses the `PaymentGateway` interface.',
      ],
    },
    {
      kind: 'text',
      text: 'Neither side can change. The SDK belongs to someone else. The checkout code is right as it was: it should depend on the app’s own interface, as [Dependency inversion](lesson:dependency-inversion) recommends. What is missing is a small piece in between that speaks both languages.',
    },
    { kind: 'heading', text: 'A charger between the wall and the phone' },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The phone charger',
      text: 'The socket in your wall gives 230 volts of alternating current, and it takes a plug with round pins. Your phone wants a few volts of direct current through a USB-C port. Neither side will change: nobody rewires the building for one phone, and nobody redesigns the phone for one building.\n\nSo a charger sits in between. One side fits the socket, the other fits the phone, and inside, it converts one form of power into the other. It makes no power of its own. And it has to get the conversion right, because a charger that gets it wrong can harm the phone.',
    },
    {
      kind: 'table',
      caption: 'Every part of the charger has a partner in the payment code.',
      columns: ['Charging a phone', 'In the pattern', 'In the app'],
      rows: [
        ['The phone', 'The **client**: the code that needs the work done', '`CheckoutService`'],
        ['The USB-C port the phone expects', 'The **target**: the interface the client expects', '`PaymentGateway`: paise as a `long`, a `boolean` back'],
        ['The wall socket: power, but in the wrong form', 'The **adaptee**: does the work, with the wrong interface', '`LegacyPayClient`: rupees as a `double`, a status word back'],
        ['The charger', 'The **adapter**: fits both sides and converts in between', '`LegacyPayAdapter`'],
        ['It makes no power of its own', 'An adapter adds no business rules', 'It only translates calls and results'],
      ],
    },
    { kind: 'heading', text: 'The Adapter pattern' },
    {
      kind: 'text',
      text: 'An **adapter** is a class that implements the interface your code expects, and does the work by calling an existing class that has a different interface. It translates each call on the way in and each result on the way out.\n\nRefactoring.Guru states the intent in one line: "Adapter is a structural design pattern that allows objects with incompatible interfaces to collaborate." *Structural* patterns are about how classes and objects are put together. Adapter is the first of seven in this module.\n\n**An adapter changes how a class is called, not what it does.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Target', meaning: 'The interface the client code expects. Here: `PaymentGateway`.' },
        { term: 'Adaptee', meaning: 'An existing class that does the needed work but has the wrong interface. Here: `LegacyPayClient`.' },
        { term: 'Adapter', meaning: 'A class that implements the target and does the work by calling the adaptee. Here: `LegacyPayAdapter`.' },
        { term: 'Client', meaning: 'The code that uses the target interface. Here: `CheckoutService`.' },
        { term: 'Object adapter', meaning: 'An adapter that holds the adaptee in a field and calls it. This is the usual kind.' },
        { term: 'Class adapter', meaning: 'An adapter that extends the adaptee class and implements the target interface. More on it below.' },
      ],
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'Here is the shape of the design before any code. Watch where the lines go, and notice the one line that never appears.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'An object adapter between the checkout and the SDK',
        width: 800,
        height: 480,
        nodes: [cClient, cTarget, cAdapter, cAdaptee],
        edges: [
          { id: 'client-target', from: 'client', to: 'target', relation: 'association', toLabel: '1', hidden: true },
          { id: 'adapter-target', from: 'adapter', to: 'target', relation: 'implements', hidden: true },
          { id: 'adapter-adaptee', from: 'adapter', to: 'adaptee', relation: 'association', toLabel: '1', hidden: true },
        ],
        steps: [
          {
            title: 'The client',
            caption: '`CheckoutService` is the code that needs a payment taken. It keeps a reference to a gateway in a private field.',
            focus: ['client'],
          },
          {
            title: 'The target interface',
            caption: 'The field’s type is `PaymentGateway`, the app’s own interface. The solid line with an open arrowhead is an association: the client holds a reference to exactly one gateway.',
            show: ['target', 'client-target'],
            focus: ['client', 'target'],
            activeEdges: ['client-target'],
          },
          {
            title: 'The adaptee does not fit',
            caption: '`LegacyPayClient` can take payments, but no line can join it to `PaymentGateway`. It does not implement the interface, and you cannot edit it so that it does.',
            show: ['adaptee'],
            focus: ['target', 'adaptee'],
            inspect: [
              {
                label: 'Expected versus offered',
                content: 'expects: charge(String, long paise)         -> boolean\noffers:  makePayment(String, double rupees) -> String',
                language: 'text',
              },
            ],
          },
          {
            title: 'The adapter implements the target',
            caption: '`LegacyPayAdapter` implements `PaymentGateway` (dashed line, hollow triangle). Anywhere a `PaymentGateway` is expected, an adapter can be passed in, the way a charger fits any phone with that port.',
            show: ['adapter', 'adapter-target'],
            focus: ['adapter', 'target'],
            activeEdges: ['adapter-target'],
          },
          {
            title: 'The adapter holds the adaptee',
            caption: 'The adapter keeps one `LegacyPayClient` in a private field. Its `charge` method converts the arguments, calls `makePayment`, and converts the result back.',
            show: ['adapter-adaptee'],
            focus: ['adapter', 'adaptee'],
            activeEdges: ['adapter-adaptee'],
          },
          {
            title: 'The line that is not there',
            caption: 'No line connects `CheckoutService` to `LegacyPayClient`. Only the adapter knows LegacyPay exists. Moving to another provider means writing another adapter. The checkout does not change.',
            focus: ['client', 'target', 'adapter', 'adaptee'],
            activeEdges: ['client-target', 'adapter-target', 'adapter-adaptee'],
            inspect: [
              {
                label: 'Roles',
                content: 'Client:  CheckoutService\nTarget:  PaymentGateway\nAdapter: LegacyPayAdapter\nAdaptee: LegacyPayClient',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The phone never touches the wall, and the checkout never touches LegacyPay. **Only the adapter knows both sides.**',
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'The adapter is short, which is typical. It receives the SDK client through its constructor, so a test can pass in something else. Its `charge` method does three translations: paise to rupees, the call itself, and the status word to a `boolean`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LegacyPayAdapter.java',
      caption: 'The adapter: PaymentGateway on the outside, LegacyPay on the inside.',
      code: `public class LegacyPayAdapter implements PaymentGateway {
    private final LegacyPayClient client;

    public LegacyPayAdapter(LegacyPayClient client) {
        this.client = client;
    }

    @Override
    public boolean charge(String cardNumber, long amountPaise) {
        double amountInRupees = amountPaise / 100.0;
        String status = client.makePayment(cardNumber, amountInRupees);
        return "APPROVED".equals(status);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'legacyPayAdapter.ts',
          code: `class LegacyPayAdapter implements PaymentGateway {
  private readonly client: LegacyPayClient;

  constructor(client: LegacyPayClient) {
    this.client = client;
  }

  charge(cardNumber: string, amountPaise: number): boolean {
    const amountInRupees = amountPaise / 100;
    const status = this.client.makePayment(cardNumber, amountInRupees);
    return status === 'APPROVED';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The money line deserves a slow read. Like the charger, the adapter has to get the conversion right.\n\n**Divide by `100.0`, not `100`.** In Java, `amountPaise / 100` divides two whole numbers, so the result is a whole number too: 25550 / 100 is 255, and the 50 paise vanish without an error. Writing `100.0` makes it a decimal division, which gives 255.5. TypeScript has only one number type, so `/ 100` already keeps the fraction.\n\n**The result is the closest `double`, not always the exact amount.** ₹6,499.90 has no exact `double`, so the SDK gets a number a tiny fraction below 6499.9. It still prints as 6499.9, and it is the best a `double` can do. What matters is that this conversion now lives in one place, at the edge of the app. Everywhere else, money stays in whole paise.',
    },
    {
      kind: 'text',
      text: 'The checkout goes back to what it was before LegacyPay arrived. It depends only on `PaymentGateway`, and it has no idea which provider is behind it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutService.java',
      caption: 'The client, unchanged by the new provider.',
      code: `public class CheckoutService {
    private final PaymentGateway gateway;

    public CheckoutService(PaymentGateway gateway) {
        this.gateway = gateway;
    }

    public void checkout(String orderId, String cardNumber, long totalPaise) {
        if (gateway.charge(cardNumber, totalPaise)) {
            System.out.println("Order " + orderId + " paid");
        } else {
            System.out.println("Order " + orderId + " declined");
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutService.ts',
          code: `class CheckoutService {
  private readonly gateway: PaymentGateway;

  constructor(gateway: PaymentGateway) {
    this.gateway = gateway;
  }

  checkout(orderId: string, cardNumber: string, totalPaise: number): void {
    if (this.gateway.charge(cardNumber, totalPaise)) {
      console.log(\`Order \${orderId} paid\`);
    } else {
      console.log(\`Order \${orderId} declined\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'One line in the program decides which provider is used: the line that creates the adapter and hands it to the checkout. The first order is Ravi’s dinner, ₹255.50. The second is an office lunch for Priya’s team, ₹6,499.90, over the test account’s limit.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Wiring the adapter in, and what the program prints.',
      code: `public class Main {
    public static void main(String[] args) {
        PaymentGateway gateway = new LegacyPayAdapter(new LegacyPayClient());
        CheckoutService checkout = new CheckoutService(gateway);

        checkout.checkout("A-1001", "4242424242424242", 25550);
        checkout.checkout("A-1002", "4242424242424242", 649990);
    }
}

// Output:
// LegacyPay: charging 255.5 INR to card ending 4242
// Order A-1001 paid
// LegacyPay: charging 6499.9 INR to card ending 4242
// Order A-1002 declined`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const gateway: PaymentGateway = new LegacyPayAdapter(new LegacyPayClient());
const checkout = new CheckoutService(gateway);

checkout.checkout('A-1001', '4242424242424242', 25550);
checkout.checkout('A-1002', '4242424242424242', 649990);

// Output:
// LegacyPay: charging 255.5 INR to card ending 4242
// Order A-1001 paid
// LegacyPay: charging 6499.9 INR to card ending 4242
// Order A-1002 declined`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Twice, the checkout handed paise to a `PaymentGateway` and got a `boolean` back. Inside, the adapter turned 25550 paise into 255.5 rupees for LegacyPay, and turned `"APPROVED"` into `true`. The second order was over the ₹5,000 limit, so `"DECLINED"` became `false`. The checkout never saw a rupee as a decimal or a status word.',
    },
    { kind: 'heading', text: 'One payment, step by step' },
    {
      kind: 'text',
      text: 'Follow Ravi’s order through the objects. Watch the amount change form as it crosses the adapter, and the result change form on the way back.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Charging 25550 paise through the adapter',
        width: 800,
        height: 350,
        nodes: [rCode, rCheckout, rAdapter, rSdk],
        edges: [
          { id: 'c-ch', from: 'code', to: 'checkout' },
          { id: 'ch-a', from: 'checkout', to: 'adapter' },
          { id: 'a-s', from: 'adapter', to: 'sdk' },
        ],
        steps: [
          {
            title: 'Three objects, wired together',
            caption: 'Your code created the SDK client, wrapped it in an adapter, and gave the adapter to the checkout. Each object holds a reference to the next one.',
            focus: ['checkout', 'adapter', 'sdk'],
            inspect: [
              {
                label: 'References',
                content: 'checkout.gateway -> adapter  (type PaymentGateway)\nadapter.client   -> sdk      (type LegacyPayClient)',
                language: 'text',
              },
            ],
          },
          {
            title: 'Your code starts a checkout',
            caption: 'Your code calls `checkout("A-1001", "4242424242424242", 25550)`. The total is in paise, like every amount in the app.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-ch'],
            packets: [{ path: ['code', 'checkout'], label: 'checkout(A-1001)' }],
          },
          {
            title: 'The checkout calls the interface',
            caption: 'The checkout calls `gateway.charge(cardNumber, 25550)`. It is calling a `PaymentGateway`. The object behind it happens to be the adapter.',
            focus: ['checkout', 'adapter'],
            activeEdges: ['ch-a'],
            packets: [{ path: ['checkout', 'adapter'], label: 'charge(…, 25550)' }],
          },
          {
            title: 'The adapter converts the amount',
            caption: 'The adapter divides by 100.0. The SDK wants rupees as a `double`, so 25550 paise becomes 255.5.',
            focus: ['adapter'],
            nodeState: { adapter: { tone: 'busy', badge: 'translating' } },
            inspect: [{ label: 'Inside charge', content: 'amountPaise    = 25550\namountInRupees = 255.5', language: 'text' }],
          },
          {
            title: 'The adapter calls the SDK',
            caption: 'The adapter calls `makePayment(cardNumber, 255.5)`, the SDK’s own method, in the SDK’s own terms.',
            focus: ['adapter', 'sdk'],
            activeEdges: ['a-s'],
            packets: [{ path: ['adapter', 'sdk'], label: 'makePayment(255.5)' }],
          },
          {
            title: 'The SDK takes the payment',
            caption: '₹255.50 is under the ₹5,000 limit, so the SDK approves it and prints a line.',
            focus: ['sdk'],
            nodeState: { sdk: { tone: 'ok', badge: 'approved' } },
            inspect: [{ label: 'Console', content: 'LegacyPay: charging 255.5 INR to card ending 4242', language: 'text' }],
          },
          {
            title: 'The SDK answers in its own words',
            caption: 'The SDK returns the string `"APPROVED"`. The checkout would not understand that, and it never sees it.',
            focus: ['adapter', 'sdk'],
            activeEdges: ['a-s'],
            packets: [{ path: ['sdk', 'adapter'], label: '"APPROVED"', tone: 'response' }],
          },
          {
            title: 'The adapter translates the result',
            caption: 'The adapter compares the status with `"APPROVED"` and returns `true`, the answer the `PaymentGateway` contract promises.',
            focus: ['checkout', 'adapter'],
            activeEdges: ['ch-a'],
            packets: [{ path: ['adapter', 'checkout'], label: 'true', tone: 'response' }],
          },
          {
            title: 'The order is paid',
            caption: 'The checkout sees `true`, prints its message and returns to your code. It worked with LegacyPay without a single line that mentions LegacyPay.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-ch'],
            nodeState: { checkout: { tone: 'ok', badge: 'paid' } },
            packets: [{ path: ['checkout', 'code'], label: 'done', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Order A-1001 paid', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Priya’s team lunch takes the same path. This time the SDK says no, and its answer changes form on the way back too.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The ₹6,499.90 lunch is declined',
        width: 800,
        height: 350,
        nodes: [rCode, rCheckout, rAdapter, rSdk],
        edges: [
          { id: 'c-ch', from: 'code', to: 'checkout' },
          { id: 'ch-a', from: 'checkout', to: 'adapter' },
          { id: 'a-s', from: 'adapter', to: 'sdk' },
        ],
        steps: [
          {
            title: 'A bigger order',
            caption: 'Your code calls `checkout("A-1002", "4242424242424242", 649990)` for the team lunch. ₹6,499.90 is 649990 paise.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-ch'],
            packets: [{ path: ['code', 'checkout'], label: 'checkout(A-1002)' }],
          },
          {
            title: 'The checkout calls the interface',
            caption: 'Same code as before: the checkout calls `gateway.charge(cardNumber, 649990)` and has no idea an adapter is behind it.',
            focus: ['checkout', 'adapter'],
            activeEdges: ['ch-a'],
            packets: [{ path: ['checkout', 'adapter'], label: 'charge(…, 649990)' }],
          },
          {
            title: 'The adapter converts the amount',
            caption: '649990 / 100.0 gives the closest `double` to 6499.9, a tiny fraction below it. It still prints as 6499.9.',
            focus: ['adapter'],
            nodeState: { adapter: { tone: 'busy', badge: 'translating' } },
            inspect: [{ label: 'Inside charge', content: 'amountPaise    = 649990\namountInRupees = 6499.9   (closest double)', language: 'text' }],
          },
          {
            title: 'The adapter calls the SDK',
            caption: 'The adapter calls `makePayment(cardNumber, 6499.9)`.',
            focus: ['adapter', 'sdk'],
            activeEdges: ['a-s'],
            packets: [{ path: ['adapter', 'sdk'], label: 'makePayment(…)' }],
          },
          {
            title: 'The SDK declines',
            caption: 'The amount is over the test account’s ₹5,000 limit. The SDK prints its line and returns `"DECLINED"`.',
            focus: ['adapter', 'sdk'],
            activeEdges: ['a-s'],
            nodeState: { sdk: { tone: 'error', badge: 'declined' } },
            packets: [{ path: ['sdk', 'adapter'], label: '"DECLINED"', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'LegacyPay: charging 6499.9 INR to card ending 4242', language: 'text' }],
          },
          {
            title: 'The adapter translates the refusal',
            caption: '`"DECLINED"` is not `"APPROVED"`, so the adapter returns `false`. A refusal crosses the adapter in the same shape as an approval: a `boolean`.',
            focus: ['checkout', 'adapter'],
            activeEdges: ['ch-a'],
            packets: [{ path: ['adapter', 'checkout'], label: 'false', tone: 'error' }],
          },
          {
            title: 'The order is declined',
            caption: 'The checkout takes its `else` branch, prints the decline and returns. It handled LegacyPay’s refusal without ever seeing LegacyPay’s word for it.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-ch'],
            nodeState: { checkout: { tone: 'warn', badge: 'declined' } },
            packets: [{ path: ['checkout', 'code'], label: 'done', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Order A-1002 declined', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'An adapter can translate more than units. Typical jobs are:',
    },
    {
      kind: 'list',
      items: [
        '**Names:** `charge` becomes `makePayment`.',
        '**Units and types:** paise as a `long` become rupees as a `double`, or a date object becomes a text date.',
        '**Results:** a status word becomes a `boolean`, or a vendor’s response object becomes the app’s own type.',
        '**Errors:** the vendor’s exception types become the exceptions your app already handles, so vendor types never leak out.',
        '**Call shape:** one call on the target can become two calls on the adaptee, such as "log in, then pay".',
      ],
    },
    {
      kind: 'text',
      text: 'An adapter should not add business rules, just as a charger makes no power of its own. If it starts deciding discounts or retry policies, it has become something else, and those rules are hidden in a class whose name promises only translation.',
    },
    {
      kind: 'think',
      question: 'The course stores money as whole paise and warns against `double`. Isn’t the adapter breaking that rule?',
      answer: 'It is following the rule as far as it can. The SDK’s method only accepts a `double`, and you cannot change the SDK. So the conversion has to happen somewhere. The adapter is the best place for it: one line, at the boundary. The rest of the app never sees a `double`. If LegacyPay later adds a method that takes paise, only the adapter changes.\n\nThe way back needs the same care. If the SDK ever reported an amount as a `double`, convert it to paise with `Math.round(rupees * 100)`, not a plain cast. In Java, `(long) (2.55 * 100)` is 254, because 2.55 × 100 comes out as 254.99999999999997 and the cast drops the fraction. Keeping a vendor’s awkward choices inside one class is a large part of what adapters are for.',
    },
    { kind: 'heading', text: 'Object adapter or class adapter' },
    {
      kind: 'text',
      text: 'The adapter above holds the SDK client in a field. That is an **object adapter**: it uses composition. There is a second form, the **class adapter**, which uses inheritance instead. It extends the adaptee and implements the target, so it *is* a `LegacyPayClient` and calls `makePayment` on itself.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LegacyPayClassAdapter.java',
      caption: 'A class adapter: extends the SDK class, implements the app’s interface.',
      code: `public class LegacyPayClassAdapter extends LegacyPayClient implements PaymentGateway {
    @Override
    public boolean charge(String cardNumber, long amountPaise) {
        return "APPROVED".equals(makePayment(cardNumber, amountPaise / 100.0));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'legacyPayClassAdapter.ts',
          code: `class LegacyPayClassAdapter extends LegacyPayClient implements PaymentGateway {
  charge(cardNumber: string, amountPaise: number): boolean {
    return this.makePayment(cardNumber, amountPaise / 100) === 'APPROVED';
  }
}`,
        },
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The class adapter has two parents',
        width: 800,
        height: 330,
        nodes: [kAdaptee, kTarget, kAdapter],
        edges: [
          { id: 'ca-adaptee', from: 'cadapter', to: 'adaptee', relation: 'inherits', hidden: true },
          { id: 'ca-target', from: 'cadapter', to: 'target', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'The same two sides',
            caption: 'On the left, the SDK class. On the right, the interface the checkout expects. Both show their methods with the parameters shortened to `...`.',
            focus: ['adaptee', 'target'],
          },
          {
            title: 'It extends the SDK class',
            caption: 'The solid line with a hollow triangle means "inherits". `LegacyPayClassAdapter` is a kind of `LegacyPayClient`, so it gets `makePayment` without holding any field.',
            show: ['cadapter', 'ca-adaptee'],
            focus: ['cadapter', 'adaptee'],
            activeEdges: ['ca-adaptee'],
          },
          {
            title: 'It implements the target',
            caption: 'The dashed line with a hollow triangle means "implements". The same class is also a `PaymentGateway`, so the checkout can use it.',
            show: ['ca-target'],
            focus: ['cadapter', 'target'],
            activeEdges: ['ca-target'],
          },
          {
            title: 'The SDK method leaks out',
            caption: 'Inheritance brings every public method along. Any code holding a `LegacyPayClassAdapter` can call `makePayment` directly and skip the translation.',
            focus: ['cadapter', 'adaptee'],
            activeEdges: ['ca-adaptee'],
            nodeState: { cadapter: { tone: 'warn', badge: 'leaks' } },
            inspect: [
              {
                label: 'Public methods it offers',
                content: 'charge(String, long)        -> boolean   (its own)\nmakePayment(String, double) -> String    (inherited)',
                language: 'text',
              },
            ],
          },
          {
            title: 'It can only wrap itself',
            caption: 'A class adapter is a new object. It cannot adapt a `LegacyPayClient` that already exists, such as one the SDK built and configured for you. An object adapter can wrap any existing instance.',
            focus: ['cadapter'],
            nodeState: { cadapter: { tone: 'warn', badge: 'fixed parent' } },
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Prefer the object adapter. The class adapter only saves one field.',
      columns: ['', 'Object adapter', 'Class adapter'],
      rows: [
        ['How it reaches the adaptee', 'Holds it in a field (composition)', 'Extends it (inheritance)'],
        ['Wraps an existing adaptee object', 'Yes, any instance passed in', 'No, it is its own instance'],
        ['Adaptee methods visible to callers', 'No, only the target’s methods', 'Yes, every public method it inherits'],
        ['Works when the adaptee class is `final`', 'Yes', 'No, a `final` class cannot be extended'],
        ['Uses up the one superclass allowed in Java and TypeScript', 'No', 'Yes'],
        ['Easy to test with a fake adaptee', 'Yes, pass one to the constructor', 'Harder, the parent is fixed'],
      ],
    },
    {
      kind: 'text',
      text: 'The class adapter comes from C++, where a class can inherit from several classes at once. In Java and TypeScript it works only when the target is an interface, as here. This is a direct case of [Composition over inheritance](lesson:composition-over-inheritance).\n\n**Hold the adaptee; don’t become it.**',
    },
    { kind: 'heading', text: 'When to use an adapter, and when not' },
    {
      kind: 'list',
      items: [
        '**Use one** when you must use a class you cannot change (a third-party SDK, a legacy module, generated code) and its interface does not match the one your code depends on.',
        '**Use one** to keep a vendor’s types, units and errors out of your business code, even when the interfaces are close. Swapping vendors then means writing a new adapter.',
        '**Use one** when several similar libraries must sit behind one interface: one adapter per library, all implementing the same target.',
        '**Skip it** when you own both sides. Changing the class to fit, or renaming a method, is simpler than adding a translator.',
        '**Skip it** when the interfaces already match. An adapter that only forwards calls adds a class and teaches nothing.',
      ],
    },
    { kind: 'heading', text: 'Adapters in the JDK' },
    {
      kind: 'text',
      text: 'Java’s standard library has several adapters. `Arrays.asList(array)` makes an array usable wherever a `List` is expected. The JDK documentation says it "Returns a fixed-size list backed by the specified array." It does not copy anything: changes to the list show up in the array, and the other way round. Methods that would change the size, such as `add`, throw `UnsupportedOperationException`.\n\n`InputStreamReader` adapts a byte stream into a character stream. Its documentation calls it "a bridge from byte streams to character streams: It reads bytes and decodes them into characters using a specified charset." Code that expects a `Reader` can then read from any `InputStream`, such as a file or a network connection.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Refactoring.Guru’s list of adapters in the Java core libraries also includes `Collections.list(enumeration)`, which turns an old-style `Enumeration` into an `ArrayList`, and `Collections.enumeration(collection)`, which goes the other way. Both exist so that code written for Java’s early collection types can work with the newer ones.',
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'text',
      text: 'Several structural patterns wrap one object in another. What tells them apart is what happens to the interface. The next lessons cover each one, and [Choosing the right pattern](lesson:choosing-the-right-pattern) compares them side by side.',
    },
    {
      kind: 'table',
      columns: ['Pattern', 'Interface the caller sees', 'Purpose'],
      rows: [
        ['**Adapter**', 'A different one: the target, not the adaptee’s', 'Make an existing class usable by code that expects another interface'],
        ['[Decorator](lesson:decorator)', 'The same one as the wrapped object', 'Add behavior, such as compression, around an object'],
        ['[Proxy](lesson:proxy)', 'The same one as the real object', 'Control access to an object: load it lazily, cache it, check permissions'],
        ['[Facade](lesson:facade)', 'A new, simpler one', 'Give one entry point to a whole group of classes'],
        ['[Bridge](lesson:bridge)', 'Designed up front', 'Keep two class hierarchies independent from the start, rather than fixing a mismatch later'],
      ],
    },
  ],
  takeaways: [
    'An **adapter** implements the interface your code expects and does the work by calling a class with a different interface, like a charger between the wall and a phone.',
    'Reach for it when you cannot change either side: the third-party or legacy class, or the client code that rightly depends on its own interface.',
    'The adapter translates names, units, types, results and errors, and keeps every vendor detail in one class at the edge of the app. Convert money there with care.',
    'Prefer the **object adapter** (holds the adaptee in a field) over the class adapter (extends it): it can wrap any existing instance and does not leak the adaptee’s methods.',
    'Adapter changes the interface. Decorator and Proxy keep it. Facade simplifies a whole group of classes.',
  ],
  explainIt:
    'Adapter lets a class with the wrong interface work with code that expects another one, the way a charger lets a phone use a wall socket. In a food delivery app, the checkout depends on our own `PaymentGateway` with `charge(cardNumber, amountPaise)`, but a new provider’s SDK offers `makePayment(cardNo, amountInRupees)` with a `double`, and returns a status string. I would write a `LegacyPayAdapter` that implements `PaymentGateway`, holds the SDK client, and converts paise to rupees and the status string to a boolean. That conversion needs care, such as dividing by `100.0` so no paise are lost, and now it lives in one place. The checkout does not change, and switching providers means one new adapter. I prefer an object adapter, which uses composition, over a class adapter, which exposes the adaptee’s public methods.',
  references: [
    {
      title: 'Adapter',
      url: 'https://refactoring.guru/design-patterns/adapter',
      source: 'Refactoring.Guru',
      note: 'The pattern with diagrams, object and class adapters, and how it relates to other patterns.',
    },
    {
      title: 'Adapter in Java',
      url: 'https://refactoring.guru/design-patterns/adapter/java/example',
      source: 'Refactoring.Guru',
      note: 'A complete Java example, plus a list of adapters in the Java core libraries.',
    },
    {
      title: 'Arrays (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html',
      source: 'Oracle JDK documentation',
      note: 'See `asList`: a list view backed by an array, and which operations it supports.',
    },
    {
      title: 'InputStreamReader (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/InputStreamReader.html',
      source: 'Oracle JDK documentation',
      note: 'The JDK’s bridge from byte streams to character streams.',
    },
  ],
});
