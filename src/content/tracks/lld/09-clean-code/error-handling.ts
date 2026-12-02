import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the exception hierarchy, built up ---------- */

const exceptionBox: DiagramNode = {
  id: 'exception',
  label: 'Exception',
  kind: 'class',
  x: 400,
  y: 50,
  members: [],
  info: 'Java’s `java.lang.Exception`. It and every subclass are **checked** exceptions, except the `RuntimeException` branch.',
};

const runtimeBox: DiagramNode = {
  id: 'runtime',
  label: 'RuntimeException',
  kind: 'class',
  x: 600,
  y: 165,
  members: [],
  info: 'Java’s `java.lang.RuntimeException`. It and its subclasses are **unchecked**: the compiler does not force anyone to catch or declare them.',
};

const illegalArgBox: DiagramNode = {
  id: 'illegal',
  label: 'IllegalArgumentException',
  kind: 'class',
  x: 690,
  y: 440,
  hidden: true,
  members: [],
  info: 'A JDK exception for a bad argument, as in [Encapsulation](lesson:encapsulation). It signals a programming error, so it is unchecked.',
};

const orderExBox: DiagramNode = {
  id: 'order-ex',
  label: 'OrderException',
  kind: 'class',
  stereotype: 'abstract',
  x: 200,
  y: 165,
  hidden: true,
  members: [],
  info: 'The app’s own base class for business failures that a caller can act on. It is abstract: code throws one of its subclasses, never an `OrderException` itself.',
};

const declinedBox: DiagramNode = {
  id: 'declined',
  label: 'PaymentDeclinedException',
  kind: 'class',
  x: 106,
  y: 320,
  hidden: true,
  members: ['- reason: String', '---', '+ getReason(): String'],
  info: 'The bank said no. Rohan can recover by choosing another card, so the caller must handle it.',
};

const unavailableBox: DiagramNode = {
  id: 'unavailable',
  label: 'ItemUnavailableException',
  kind: 'class',
  x: 322,
  y: 320,
  hidden: true,
  members: ['- itemName: String', '---', '+ getItemName(): String'],
  info: 'A dish is not on the menu or is sold out. The customer can recover by choosing something else.',
};

const gatewayExBox: DiagramNode = {
  id: 'gateway-ex',
  label: 'PaymentGatewayException',
  kind: 'class',
  x: 540,
  y: 320,
  hidden: true,
  members: [],
  info: 'The payment provider could not be reached. No code in the checkout can fix a network problem, so it is unchecked and travels up to the top of the request.',
};

/* ---------- Diagram 2: an exception travels up the call stack ---------- */

const code: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 80,
  y: 160,
  w: 130,
  info: 'Whatever receives the customer’s checkout request, such as a web framework. Here it is the demo below.',
};

const controller: DiagramNode = {
  id: 'controller',
  label: 'controller',
  sublabel: 'CheckoutController',
  kind: 'object',
  x: 275,
  y: 160,
  w: 170,
  info: 'The boundary of the app, like the doctor who talks to the patient. It turns exceptions into messages a customer can understand, and logs failures that need an engineer.',
};

const service: DiagramNode = {
  id: 'service',
  label: 'service',
  sublabel: 'CheckoutService',
  kind: 'object',
  x: 490,
  y: 160,
  w: 150,
  info: 'Runs the checkout. It catches nothing, because it cannot decide what to tell the customer.',
};

const gateway: DiagramNode = {
  id: 'gateway',
  label: 'gateway',
  sublabel: 'CardGateway',
  kind: 'object',
  x: 695,
  y: 160,
  w: 140,
  info: 'Talks to the payment provider, like the lab that runs the test. It throws when the card is declined or the provider does not answer.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is 9:40 pm. Rohan orders dinner for ₹450 and pays by card. The app says “Order confirmed”, the restaurant cooks, and a rider brings the food to his door. Two days later, the finance team notices the order was never paid for. Rohan’s card had been declined, and not a single log line says so.\n\nHere is how it happened. The card gateway below stands in for a real payment provider. To keep it runnable, it declines any card number that ends in 0002.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CardGateway.java',
      caption: 'A first card gateway. It throws a plain RuntimeException on a decline.',
      code: `public class CardGateway {
    public String charge(String cardNumber, long amountPaise) {
        if (cardNumber.endsWith("0002")) {
            throw new RuntimeException("card declined: insufficient funds");
        }
        return "ch_" + cardNumber.substring(cardNumber.length() - 4) + "_" + amountPaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cardGateway.ts',
          code: `class CardGateway {
  charge(cardNumber: string, amountPaise: number): string {
    if (cardNumber.endsWith('0002')) {
      throw new Error('card declined: insufficient funds');
    }
    return \`ch_\${cardNumber.slice(-4)}_\${amountPaise}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The checkout service calls it. Months ago, a decline crashed a demo in front of the team. Someone “fixed” it in a hurry with an empty `catch` and a note to come back later.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutService.java',
      caption: 'The problem: an exception caught and thrown away.',
      code: `import java.util.Objects;

public class CheckoutService {
    private final CardGateway gateway;

    public CheckoutService(CardGateway gateway) {
        this.gateway = Objects.requireNonNull(gateway, "gateway");
    }

    public String checkout(String orderId, String cardNumber, long amountPaise) {
        try {
            gateway.charge(cardNumber, amountPaise);
        } catch (Exception e) {
            // TODO: handle this later
        }
        return "Order " + orderId + " confirmed";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutService.ts',
          code: `class CheckoutService {
  private readonly gateway: CardGateway;

  constructor(gateway: CardGateway) {
    this.gateway = gateway;
  }

  checkout(orderId: string, cardNumber: string, amountPaise: number): string {
    try {
      this.gateway.charge(cardNumber, amountPaise);
    } catch (e) {
      // TODO: handle this later
    }
    return \`Order \${orderId} confirmed\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Rohan is told his ₹450 order is confirmed. Nobody was paid.',
      code: `CheckoutService service = new CheckoutService(new CardGateway());
System.out.println(service.checkout("o-1002", "4000000000000002", 45000));
// Order o-1002 confirmed`,
      alternatives: [
        {
          language: 'ts',
          code: `const service = new CheckoutService(new CardGateway());
console.log(service.checkout('o-1002', '4000000000000002', 45000));
// Order o-1002 confirmed`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The gateway threw an exception that said exactly what went wrong: “card declined: insufficient funds”. The empty `catch` dropped it on the floor, and the method carried on to “confirmed”.\n\nWe will fix this code step by step: when to fail, which kind of exception to throw, where to catch it, and when a return value beats an exception.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A good clinic',
      text: 'Think of a well-run clinic. The receptionist checks your name and phone number before you see anyone. A doctor who spots a worrying symptom acts on it today, not after it turns serious.\n\nYour blood goes to the lab. If a result looks wrong, the technician does not treat you herself. She writes a report that names the test and the value, and sends it to your doctor, who decides. A lab that loses your sample and says nothing is the worst lab of all.',
    },
    {
      kind: 'table',
      caption: 'Every part of the clinic has a partner in the design.',
      columns: ['At the clinic', 'In error handling', 'In the food app'],
      rows: [
        ['The front desk checks your details', '**Validate at the boundary**', 'Check the quantity Rohan typed'],
        ['The doctor acts on an early symptom', '**Fail fast**', 'Refuse an amount of 0 paise at once'],
        ['The lab reports to your doctor', '**Throw low, catch high**', 'The gateway throws; the controller decides'],
        ['A report naming the test and value', 'An exception type with fields', '`PaymentDeclinedException` with a `reason`'],
        ['A lost sample, and silence', 'A **swallowed** exception', 'The empty `catch` above'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Fail fast', meaning: 'Stop at the first sign of a problem, close to its cause, instead of carrying on with bad data.' },
        { term: 'Boundary', meaning: 'The edge where data enters your code from outside: a web request, a file, a user’s typing, another company’s API.' },
        { term: 'Checked exception', meaning: 'In Java, an exception the compiler makes every caller either catch or declare with `throws`.' },
        { term: 'Unchecked exception', meaning: 'A `RuntimeException` or one of its subclasses. The compiler does not track it.' },
        { term: 'Propagate', meaning: 'An exception propagates when it passes up from a method to its caller, then to that caller’s caller, until a `catch` handles it.' },
        { term: 'Result type', meaning: 'A return type that holds either a value or an error, so the caller must look at which one it got.' },
      ],
    },
    { kind: 'heading', text: 'Fail fast, and validate at the boundary' },
    {
      kind: 'text',
      text: 'A bad value that gets accepted travels. Say a quantity of -3 slips in through a form. It could be saved, cooked, billed and refunded before anything breaks. When it finally breaks, the error points at the refund code, far from the form that let it in.\n\nTo **fail fast** is to refuse the bad value at the first place you can check it. You already do this inside objects: in [Encapsulation](lesson:encapsulation), constructors threw `IllegalArgumentException` before an invalid object could exist.\n\nFor data from outside, check it at the **boundary**, like the clinic’s front desk. Turn raw input, such as the strings from a web form, into checked domain values once, at the edge. Code inside the boundary can then trust its inputs, instead of checking everything again everywhere.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Two kinds of checks',
      text: 'At the boundary, bad input is normal. People mistype, and old app versions send old formats. Expect it, and answer with a clear message. Inside the domain, a bad argument means a bug in your own code. Throw at once, with a message that names the value, and let it fail loudly in testing.',
    },
    {
      kind: 'text',
      text: '**The closer to the cause you fail, the cheaper the fix.**',
    },
    { kind: 'heading', text: 'Checked and unchecked exceptions in Java' },
    {
      kind: 'text',
      text: 'Java sorts exceptions into two groups. A **checked** exception is any subclass of `Exception` outside the `RuntimeException` branch. A method that can throw one must say so with `throws` in its signature, and every caller must catch it or declare it in turn. An **unchecked** exception is a `RuntimeException` or one of its subclasses. The compiler does not track it.\n\nSo which should you use? Oracle’s Java Tutorials give the rule of thumb in [Unchecked Exceptions: The Controversy](https://docs.oracle.com/javase/tutorial/essential/exceptions/runtime.html): "If a client can reasonably be expected to recover from an exception, make it a checked exception. If a client cannot do anything to recover from the exception, make it an unchecked exception."',
    },
    {
      kind: 'table',
      caption: 'Which kind to use. Simplified: teams draw the line in slightly different places.',
      columns: ['Situation', 'Kind', 'Example'],
      rows: [
        ['A bug in the calling code', 'Unchecked', '`IllegalArgumentException` for a negative amount, `IllegalStateException` for adding to a delivered order'],
        ['An expected business outcome the caller must handle', 'Checked (or a result type)', '`PaymentDeclinedException`: ask Rohan for another card'],
        ['A failure of infrastructure that nearby code cannot fix', 'Unchecked', '`PaymentGatewayException`: the provider timed out; report it and let Rohan retry'],
        ['A value that may simply be missing', 'Neither: return `Optional`', 'Looking up a dish that is not on the menu'],
      ],
    },
    {
      kind: 'text',
      text: 'Checked exceptions have a cost. Every method between the thrower and the handler must list them in its signature, which spreads one detail across many files. They also fit badly inside lambdas, which later lessons use. Partly for these reasons, many modern Java libraries and frameworks use unchecked exceptions only. The rule that matters most holds either way: a caller must be able to tell a business outcome from a bug.\n\nTypeScript has no checked exceptions. Any function may throw anything, and its signature cannot say so. That is one reason TypeScript code often returns result values for expected failures, as you will see below.\n\n**Checked says “you must plan for this”. Unchecked says “this should never happen, or nobody nearby can fix it”.**',
    },
    { kind: 'heading', text: 'A custom exception hierarchy' },
    {
      kind: 'text',
      text: 'A plain `RuntimeException("card declined")` is a lab note that says “something is wrong”: callers must read the text to find out what. Your own exception classes are the proper report. Each failure gets a type that a `catch` can pick out, plus fields for the details. Here is the hierarchy for the checkout.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Exception classes for the checkout',
        width: 800,
        height: 480,
        nodes: [exceptionBox, runtimeBox, illegalArgBox, orderExBox, declinedBox, unavailableBox, gatewayExBox],
        edges: [
          { id: 'rt-ex', from: 'runtime', to: 'exception', relation: 'inherits' },
          { id: 'ia-rt', from: 'illegal', to: 'runtime', relation: 'inherits', hidden: true },
          { id: 'oe-ex', from: 'order-ex', to: 'exception', relation: 'inherits', hidden: true },
          { id: 'pd-oe', from: 'declined', to: 'order-ex', relation: 'inherits', hidden: true },
          { id: 'iu-oe', from: 'unavailable', to: 'order-ex', relation: 'inherits', hidden: true },
          { id: 'pg-rt', from: 'gateway-ex', to: 'runtime', relation: 'inherits', hidden: true },
        ],
        steps: [
          {
            title: 'Two branches in the JDK',
            caption: '`RuntimeException` inherits from `Exception`. Everything under `RuntimeException` is unchecked. Everything else under `Exception` is checked.',
            focus: ['exception', 'runtime'],
            activeEdges: ['rt-ex'],
            nodeState: { exception: { tone: 'busy', badge: 'checked' }, runtime: { tone: 'warn', badge: 'unchecked' } },
          },
          {
            title: 'Bugs stay on the unchecked side',
            caption: 'For programming errors, use the JDK’s own exceptions. `IllegalArgumentException` and `IllegalStateException` already say “you called me wrongly”.',
            show: ['illegal', 'ia-rt'],
            focus: ['illegal', 'runtime'],
            activeEdges: ['ia-rt'],
          },
          {
            title: 'A base class for business failures',
            caption: '`OrderException` is the app’s own abstract base, so its name is in italics. It extends `Exception`, so it is checked: callers must decide what to do about it.',
            show: ['order-ex', 'oe-ex'],
            focus: ['order-ex', 'exception'],
            activeEdges: ['oe-ex'],
          },
          {
            title: 'One subclass per outcome',
            caption: 'Each failure a customer can recover from gets its own class, with the details as fields. A declined card carries the bank’s `reason`, so a handler never has to pick it out of the message.',
            show: ['declined', 'pd-oe'],
            focus: ['order-ex', 'declined'],
            activeEdges: ['pd-oe'],
            inspect: [{ label: 'What it carries', content: 'PaymentDeclinedException   reason = "insufficient funds"', language: 'text' }],
          },
          {
            title: 'A second business failure',
            caption: 'A dish that cannot be ordered gets its own class too, carrying the dish’s name. A handler can catch either subclass, or catch `OrderException` to handle both.',
            show: ['unavailable', 'iu-oe'],
            focus: ['order-ex', 'unavailable'],
            activeEdges: ['iu-oe'],
            inspect: [{ label: 'What it carries', content: 'ItemUnavailableException   itemName = "Biryani"', language: 'text' }],
          },
          {
            title: 'Infrastructure failures are unchecked',
            caption: 'A provider timeout is not Rohan’s fault, and nothing in the checkout can fix it. `PaymentGatewayException` extends `RuntimeException`, so it passes up without cluttering every signature on the way.',
            show: ['gateway-ex', 'pg-rt'],
            focus: ['gateway-ex', 'runtime'],
            activeEdges: ['pg-rt'],
          },
          {
            title: 'The whole picture',
            caption: 'Left: outcomes the caller must handle. Right: bugs and outages that travel to the top. Keep the hierarchy shallow. A few classes that callers actually catch beat dozens they never do.',
            focus: ['order-ex', 'declined', 'unavailable', 'runtime', 'illegal', 'gateway-ex'],
            activeEdges: ['pd-oe', 'iu-oe', 'ia-rt', 'pg-rt'],
            nodeState: { 'order-ex': { tone: 'ok', badge: 'must handle' }, runtime: { tone: 'warn', badge: 'travels up' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the code, one class per file. The base class is abstract, and its constructor is `protected`, so only subclasses can call it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderException.java',
      caption: 'The base of the app’s business exceptions.',
      code: `public abstract class OrderException extends Exception {
    protected OrderException(String message) {
        super(message);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderException.ts',
          code: `abstract class OrderException extends Error {
  protected constructor(message: string) {
    super(message);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A declined payment keeps the bank’s reason as a field, so the handler never has to pick it out of the message text. In TypeScript, setting `name` makes logs show the class name instead of a plain “Error”. TypeScript code usually ends error class names with `Error`; here both languages use the Java names so the two versions match.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentDeclinedException.java',
      caption: 'The bank refused the charge. The customer can try another card.',
      code: `public class PaymentDeclinedException extends OrderException {
    private final String reason;

    public PaymentDeclinedException(String reason) {
        super("payment declined: " + reason);
        this.reason = reason;
    }

    public String getReason() {
        return reason;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paymentDeclinedException.ts',
          code: `class PaymentDeclinedException extends OrderException {
  private readonly reason: string;

  constructor(reason: string) {
    super(\`payment declined: \${reason}\`);
    this.name = 'PaymentDeclinedException';
    this.reason = reason;
  }

  getReason(): string {
    return this.reason;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The second business failure has the same shape: a dish that cannot be ordered, with its name as a field.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ItemUnavailableException.java',
      caption: 'A dish that cannot be ordered. The customer can pick another.',
      code: `public class ItemUnavailableException extends OrderException {
    private final String itemName;

    public ItemUnavailableException(String itemName) {
        super(itemName + " is not on the menu");
        this.itemName = itemName;
    }

    public String getItemName() {
        return itemName;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'itemUnavailableException.ts',
          code: `class ItemUnavailableException extends OrderException {
  private readonly itemName: string;

  constructor(itemName: string) {
    super(\`\${itemName} is not on the menu\`);
    this.name = 'ItemUnavailableException';
    this.itemName = itemName;
  }

  getItemName(): string {
    return this.itemName;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The gateway exception takes a second argument: the **cause**. When you catch a low-level exception and throw your own, pass the original along. The stack trace then shows both, and nothing about the real failure is lost. It is the lab attaching the original reading to its report. Java calls this exception chaining. JavaScript supports it with the `cause` option of `Error`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentGatewayException.java',
      caption: 'The provider could not be reached. Unchecked, with the original cause attached.',
      code: `public class PaymentGatewayException extends RuntimeException {
    public PaymentGatewayException(String message, Throwable cause) {
        super(message, cause);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paymentGatewayException.ts',
          code: `class PaymentGatewayException extends Error {
  constructor(message: string, cause: unknown) {
    super(message, { cause });
    this.name = 'PaymentGatewayException';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**An exception’s type says what went wrong. Its fields say the details. Its cause says why.**',
    },
    { kind: 'heading', text: 'Throw low, catch high' },
    {
      kind: 'text',
      text: 'An exception should be thrown where the problem is found and caught where someone can act on it. Those are rarely the same place, just as the lab and the doctor are in different rooms.\n\nThe gateway finds out about a decline, but it cannot talk to Rohan. The checkout service cannot decide whether to show a message, retry or wake up an engineer. The **controller**, the class at the boundary that receives the customer’s request, can. So the gateway throws, the service lets the exception pass, and the controller catches.\n\nHere is the gateway again. It now fails fast on a bad amount, throws the specific exception for a decline, and wraps a timeout. In this stand-in, card numbers ending in 0119 time out.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CardGateway.java',
      caption: 'The gateway, with a specific exception for each failure.',
      code: `import java.net.SocketTimeoutException;

public class CardGateway {
    public String charge(String cardNumber, long amountPaise) throws PaymentDeclinedException {
        if (amountPaise <= 0) {
            throw new IllegalArgumentException("amount must be positive, got " + amountPaise);
        }
        if (cardNumber.endsWith("0002")) {
            throw new PaymentDeclinedException("insufficient funds");
        }
        if (cardNumber.endsWith("0119")) {
            throw new PaymentGatewayException("bank did not answer",
                    new SocketTimeoutException("read timed out"));
        }
        return "ch_" + cardNumber.substring(cardNumber.length() - 4) + "_" + amountPaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cardGateway.ts',
          code: `class CardGateway {
  charge(cardNumber: string, amountPaise: number): string {
    if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
      throw new RangeError(\`amount must be positive, got \${amountPaise}\`);
    }
    if (cardNumber.endsWith('0002')) {
      throw new PaymentDeclinedException('insufficient funds');
    }
    if (cardNumber.endsWith('0119')) {
      throw new PaymentGatewayException('bank did not answer', new Error('read timed out'));
    }
    return \`ch_\${cardNumber.slice(-4)}_\${amountPaise}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice the three kinds of failure in one method: a bad amount is a bug (unchecked), a decline is a business outcome (checked, so it is in the signature), and a timeout is an outage, wrapped with its cause.\n\nThe service gets simpler, not more complex. It has no `try` at all. Its `throws PaymentDeclinedException` tells every caller that a decline can come out of `checkout`. If the charge throws, the method stops there, and the “confirmed” line never runs.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutService.java',
      caption: 'The service lets exceptions pass to code that can act on them.',
      code: `public class CheckoutService {
    private final CardGateway gateway;

    public CheckoutService(CardGateway gateway) {
        this.gateway = Objects.requireNonNull(gateway, "gateway");
    }

    public String checkout(String orderId, String cardNumber, long amountPaise)
            throws PaymentDeclinedException {
        String chargeId = gateway.charge(cardNumber, amountPaise);
        return "Order " + orderId + " confirmed, charge " + chargeId;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutService.ts',
          code: `class CheckoutService {
  private readonly gateway: CardGateway;

  constructor(gateway: CardGateway) {
    this.gateway = gateway;
  }

  checkout(orderId: string, cardNumber: string, amountPaise: number): string {
    const chargeId = this.gateway.charge(cardNumber, amountPaise);
    return \`Order \${orderId} confirmed, charge \${chargeId}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The controller is the doctor. It catches exactly the exceptions it knows how to handle. A decline becomes a friendly message. An outage is logged for engineers, with its cause, and the customer is asked to retry. Anything else, such as an `IllegalArgumentException` from a bug, travels further up, to code that reports unexpected errors. (Real code would log with a logging library, not the console.)',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutController.java',
      caption: 'The boundary turns exceptions into answers.',
      code: `public class CheckoutController {
    private final CheckoutService checkout;

    public CheckoutController(CheckoutService checkout) {
        this.checkout = Objects.requireNonNull(checkout, "checkout");
    }

    public String handle(String orderId, String cardNumber, long amountPaise) {
        try {
            return checkout.checkout(orderId, cardNumber, amountPaise);
        } catch (PaymentDeclinedException e) {
            return "Payment declined: " + e.getReason() + ". Please try another card.";
        } catch (PaymentGatewayException e) {
            System.out.println("LOG checkout " + orderId + " failed: " + e.getMessage()
                    + " (cause: " + e.getCause().getMessage() + ")");
            return "Payment service unavailable. Please try again in a minute.";
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutController.ts',
          code: `class CheckoutController {
  private readonly checkout: CheckoutService;

  constructor(checkout: CheckoutService) {
    this.checkout = checkout;
  }

  handle(orderId: string, cardNumber: string, amountPaise: number): string {
    try {
      return this.checkout.checkout(orderId, cardNumber, amountPaise);
    } catch (e) {
      // e has type unknown: anything at all can be thrown in JavaScript.
      if (e instanceof PaymentDeclinedException) {
        return \`Payment declined: \${e.getReason()}. Please try another card.\`;
      }
      if (e instanceof PaymentGatewayException) {
        const cause = e.cause instanceof Error ? e.cause.message : String(e.cause);
        console.log(\`LOG checkout \${orderId} failed: \${e.message} (cause: \${cause})\`);
        return 'Payment service unavailable. Please try again in a minute.';
      }
      throw e; // not ours to handle: pass it on unchanged
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'TypeScript allows only one `catch` per `try`, with no way to pick exceptions by type. So its tab tests each case with `instanceof`, and throws anything else on with `throw e`. In strict mode the caught value `e` has the type `unknown`, which forces those checks. The [TSConfig reference](https://www.typescriptlang.org/tsconfig/#useUnknownInCatchVariables) explains why: "you cannot guarantee that the object being thrown *is* a Error subclass ahead of time." JavaScript lets code throw a string, a number or even `undefined`.\n\nNow follow three requests through the objects: a good card, a declined card and a timeout.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Exceptions travel up to the code that can act',
        width: 800,
        height: 280,
        nodes: [code, controller, service, gateway],
        edges: [
          { id: 'c-ctl', from: 'code', to: 'controller' },
          { id: 'ctl-s', from: 'controller', to: 'service' },
          { id: 's-g', from: 'service', to: 'gateway' },
        ],
        steps: [
          {
            title: 'First, a card that works',
            caption: 'Order `o-1001` for ₹450 goes down the chain: your code calls the controller, the controller calls the service, and the service asks the gateway to charge 45000 paise.',
            focus: ['code', 'controller', 'service', 'gateway'],
            activeEdges: ['c-ctl', 'ctl-s', 's-g'],
            packets: [{ path: ['code', 'controller', 'service', 'gateway'], label: 'handle(o-1001)' }],
          },
          {
            title: 'The charge id comes back up',
            caption: 'Nothing throws. The gateway returns a charge id, the service builds its “confirmed” message, and the controller passes it straight through. No `catch` ran.',
            focus: ['code', 'controller', 'service', 'gateway'],
            activeEdges: ['c-ctl', 'ctl-s', 's-g'],
            nodeState: { gateway: { tone: 'ok', badge: 'charged' } },
            packets: [{ path: ['gateway', 'service', 'controller', 'code'], label: 'ch_4242_45000', tone: 'response' }],
            inspect: [{ label: 'Returned', content: 'Order o-1001 confirmed, charge ch_4242_45000', language: 'text' }],
          },
          {
            title: 'A checkout request arrives',
            caption: 'Now Rohan’s order `o-1002` for ₹450 reaches the controller. His card ends in 0002, so it will be declined.',
            focus: ['code', 'controller'],
            activeEdges: ['c-ctl'],
            packets: [{ path: ['code', 'controller'], label: 'handle(o-1002)' }],
          },
          {
            title: 'The controller calls the service',
            caption: 'The call sits inside the controller’s `try` block, so the controller will get a chance to catch whatever comes back.',
            focus: ['controller', 'service'],
            activeEdges: ['ctl-s'],
            packets: [{ path: ['controller', 'service'], label: 'checkout(…)' }],
          },
          {
            title: 'The service asks for the charge',
            caption: 'The service has no `try`. It simply calls the gateway with 45000 paise.',
            focus: ['service', 'gateway'],
            activeEdges: ['s-g'],
            packets: [{ path: ['service', 'gateway'], label: 'charge(…, 45000)' }],
          },
          {
            title: 'The gateway throws',
            caption: 'The amount is valid, but the card is declined. The gateway creates a `PaymentDeclinedException` and throws it. The method stops here and returns nothing.',
            focus: ['gateway'],
            nodeState: { gateway: { tone: 'error', badge: 'throws' } },
            inspect: [{ label: 'Exception thrown', content: 'PaymentDeclinedException: payment declined:\n  insufficient funds\nreason = "insufficient funds"', language: 'text' }],
          },
          {
            title: 'It passes through the service',
            caption: 'The service has no handler, so its `checkout` method also stops at once. The “confirmed” line never runs. The exception moves on to the service’s caller.',
            focus: ['service', 'gateway'],
            activeEdges: ['s-g'],
            nodeState: { service: { tone: 'warn', badge: 'stopped' } },
            packets: [{ path: ['gateway', 'service'], label: 'declined', tone: 'error' }],
          },
          {
            title: 'It reaches the controller',
            caption: 'The exception arrives inside the controller’s `try` block. Java checks the `catch` clauses in order, looking for one whose type matches.',
            focus: ['controller', 'service'],
            activeEdges: ['ctl-s'],
            packets: [{ path: ['service', 'controller'], label: 'declined', tone: 'error' }],
          },
          {
            title: 'Caught and turned into a message',
            caption: 'The first clause, `catch (PaymentDeclinedException e)`, matches. It reads the `reason` field and builds a message Rohan can act on.',
            focus: ['controller'],
            nodeState: { controller: { tone: 'ok', badge: 'handled' } },
            inspect: [{ label: 'Handler', content: 'catch (PaymentDeclinedException e)\n  e.getReason() -> "insufficient funds"', language: 'text' }],
          },
          {
            title: 'Rohan gets an honest answer',
            caption: 'The controller returns a normal string, and the program carries on as usual. No order was confirmed, so no kitchen starts cooking an unpaid dinner.',
            focus: ['code', 'controller'],
            activeEdges: ['c-ctl'],
            packets: [{ path: ['controller', 'code'], label: 'try another card', tone: 'response' }],
            inspect: [{ label: 'Returned', content: 'Payment declined: insufficient funds.\nPlease try another card.', language: 'text' }],
          },
          {
            title: 'A second request: card ending 0119',
            caption: 'Order `o-1003` goes down the same chain of calls to the gateway.',
            focus: ['code', 'controller', 'service', 'gateway'],
            activeEdges: ['c-ctl', 'ctl-s', 's-g'],
            packets: [{ path: ['code', 'controller', 'service', 'gateway'], label: 'handle(o-1003)' }],
          },
          {
            title: 'A timeout, wrapped with its cause',
            caption: 'The bank does not answer. The gateway throws a `PaymentGatewayException` that carries the original timeout as its cause. Being unchecked, it passes up through the service.',
            focus: ['gateway', 'service', 'controller'],
            activeEdges: ['s-g', 'ctl-s'],
            nodeState: { gateway: { tone: 'error', badge: 'throws' } },
            packets: [{ path: ['gateway', 'service', 'controller'], label: 'gateway error', tone: 'error' }],
            inspect: [{ label: 'Exception thrown', content: 'PaymentGatewayException: bank did not answer\nCaused by: SocketTimeoutException:\n  read timed out', language: 'text' }],
          },
          {
            title: 'Logged once, answered politely',
            caption: 'The second `catch` matches. It logs the failure with its cause for engineers, then asks the customer to retry. The customer never sees a stack trace.',
            focus: ['code', 'controller'],
            activeEdges: ['c-ctl'],
            nodeState: { controller: { tone: 'ok', badge: 'logged' } },
            packets: [{ path: ['controller', 'code'], label: 'please retry', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'LOG checkout o-1003 failed: bank did not answer\n  (cause: read timed out)', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Three checkouts of ₹450: approved, declined, and a timeout.',
      code: `CheckoutController controller = new CheckoutController(new CheckoutService(new CardGateway()));

System.out.println(controller.handle("o-1001", "4242424242424242", 45000));
System.out.println(controller.handle("o-1002", "4000000000000002", 45000));
System.out.println(controller.handle("o-1003", "4000000000000119", 45000));

// Order o-1001 confirmed, charge ch_4242_45000
// Payment declined: insufficient funds. Please try another card.
// LOG checkout o-1003 failed: bank did not answer (cause: read timed out)
// Payment service unavailable. Please try again in a minute.`,
      alternatives: [
        {
          language: 'ts',
          code: `const controller = new CheckoutController(new CheckoutService(new CardGateway()));

console.log(controller.handle('o-1001', '4242424242424242', 45000));
console.log(controller.handle('o-1002', '4000000000000002', 45000));
console.log(controller.handle('o-1003', '4000000000000119', 45000));

// Order o-1001 confirmed, charge ch_4242_45000
// Payment declined: insufficient funds. Please try another card.
// LOG checkout o-1003 failed: bank did not answer (cause: read timed out)
// Payment service unavailable. Please try again in a minute.`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The good card came back with a charge id. Rohan’s declined card now gets an honest message instead of a fake confirmation. The timeout printed one log line for engineers, with the real cause, and a polite answer for the customer. Each failure found its way to the one class that knew what to do with it.\n\n**Throw where you find the problem. Catch where you can do something about it.**',
    },
    { kind: 'heading', text: 'Never swallow an exception' },
    {
      kind: 'text',
      text: 'An empty `catch` block hides the failure from everyone: the user, the logs and the next developer. It is the lost lab sample. If you catch an exception, do one of these three things with it.',
    },
    {
      kind: 'list',
      items: [
        '**Handle it.** Do something that makes the failure acceptable: show a message, use a sensible default, or retry a call that is safe to repeat.',
        '**Translate it.** Throw your own exception that fits the caller’s level, and pass the original as the cause, as the gateway does with the timeout.',
        '**Let it pass.** If you cannot do either, do not catch it at all. A method that declares `throws` is honest; one that catches and ignores is not.',
      ],
    },
    {
      kind: 'text',
      text: 'A few habits follow. Catch the narrowest type you can handle, not `Exception`: a broad `catch` also traps the bugs you want to see. Catching everything is right in one place only, at the very top of a request or thread, where unknown errors are logged and turned into a generic answer. And log an exception once, where it is handled. If every layer logs and rethrows, one failure fills the log with the same stack trace three times.',
    },
    {
      kind: 'think',
      question: 'Why not catch `PaymentDeclinedException` inside `CheckoutService` and return the string "declined" instead?',
      answer: 'Because the service would then decide how failures are shown, and it does not know. A web controller wants one message, a mobile app another, and a nightly batch job wants to skip the order and carry on. A magic string also loses the type. A caller who forgets to compare the string treats a decline as a success, which is the opening bug all over again. Letting the exception reach the boundary keeps the decision with the code that knows the context, and the compiler reminds every caller that declines happen.',
    },
    { kind: 'heading', text: 'When not to throw: Optional and result types' },
    {
      kind: 'text',
      text: 'Exceptions are for failures that interrupt the normal flow. Some “failures” are perfectly normal outcomes, and an exception is the wrong tool for them.\n\n**A value that may be missing.** Looking up a dish that is not on the menu is not exceptional. Returning `null` invites a `NullPointerException` later, far from the lookup. Java’s `Optional<T>` makes the absence part of the return type. The JDK documentation says `Optional` "is primarily intended for use as a method return type where there is a clear need to represent ‘no result,’ and where using null is likely to cause errors." TypeScript expresses the same idea with `T | null`, and strict mode makes callers check for `null` before use.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuCatalog.java',
      caption: 'A lookup that may find nothing says so in its return type.',
      code: `import java.util.Map;
import java.util.Optional;

public class MenuCatalog {
    private final Map<String, Long> pricesPaise;

    public MenuCatalog(Map<String, Long> pricesPaise) {
        this.pricesPaise = Map.copyOf(pricesPaise);
    }

    public Optional<Long> findPricePaise(String itemName) {
        return Optional.ofNullable(pricesPaise.get(itemName));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'menuCatalog.ts',
          code: `class MenuCatalog {
  private readonly pricesPaise: ReadonlyMap<string, number>;

  constructor(pricesPaise: ReadonlyMap<string, number>) {
    this.pricesPaise = new Map(pricesPaise);
  }

  findPricePaise(itemName: string): number | null {
    return this.pricesPaise.get(itemName) ?? null;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The caller decides what absence means. On a menu screen, a missing dish might simply be hidden. At checkout, it is a real business failure, so the code turns it into an `ItemUnavailableException`. In Java, `orElseThrow` does exactly that. Its argument `() -> new ItemUnavailableException("Biryani")` is a **lambda**: a small function passed as an argument. It creates the exception only if it is needed. Lambdas get a full treatment in [Strategy](lesson:strategy).',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Present, absent, and absent-as-an-error at a dosa place.',
      code: `MenuCatalog catalog = new MenuCatalog(Map.of("Masala Dosa", 9000L, "Filter Coffee", 4000L));

Optional<Long> coffee = catalog.findPricePaise("Filter Coffee");
if (coffee.isPresent()) {
    System.out.println("Filter Coffee costs " + coffee.get() + " paise");  // Filter Coffee costs 4000 paise
}
System.out.println(catalog.findPricePaise("Biryani").isEmpty());  // true

try {
    long price = catalog.findPricePaise("Biryani")
            .orElseThrow(() -> new ItemUnavailableException("Biryani"));
    System.out.println(price);
} catch (OrderException e) {
    System.out.println("Rejected: " + e.getMessage());  // Rejected: Biryani is not on the menu
}`,
      alternatives: [
        {
          language: 'ts',
          code: `const catalog = new MenuCatalog(new Map([['Masala Dosa', 9000], ['Filter Coffee', 4000]]));

const coffee = catalog.findPricePaise('Filter Coffee');
if (coffee !== null) {
  console.log(\`Filter Coffee costs \${coffee} paise\`); // Filter Coffee costs 4000 paise
}
console.log(catalog.findPricePaise('Biryani') === null); // true

try {
  const price = catalog.findPricePaise('Biryani');
  if (price === null) {
    throw new ItemUnavailableException('Biryani');
  }
  console.log(price);
} catch (e) {
  if (!(e instanceof OrderException)) throw e;
  console.log(\`Rejected: \${e.message}\`); // Rejected: Biryani is not on the menu
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Filter coffee was found: 4000 paise, or ₹40. Biryani is not on a dosa place’s menu, so the lookup returned an empty `Optional` instead of `null`. Then `orElseThrow` turned that same absence into a business failure. One lookup, two meanings, and the caller chose.\n\n**An expected failure with a reason.** At the boundary, bad input is routine. When someone types “two” into the quantity box, the code needs to say *why* it was rejected, and the caller should not be able to ignore it. A **result type** fits: a value that is either a success holding the result, or a failure holding the error.',
    },
    {
      kind: 'text',
      text: 'Java has no built-in result type, but it takes only a few lines with a **sealed interface**. A sealed type lists every class that may implement it. Here the two records are nested inside the interface, which counts as listing them. They share one block on purpose: `Ok` and `Err` mean nothing apart from `Result`. TypeScript uses a union of two object shapes, plus two small helper functions to build them.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Result.java',
      caption: 'A result is either Ok with a value or Err with an error, and nothing else.',
      code: `public sealed interface Result<T, E> {

    record Ok<T, E>(T value) implements Result<T, E> {
    }

    record Err<T, E>(E error) implements Result<T, E> {
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'result.ts',
          code: `type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

function ok<T, E>(value: T): Result<T, E> {
  return { ok: true, value };
}

function err<T, E>(error: E): Result<T, E> {
  return { ok: false, error };
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The parser checks the raw text from a form field. Look at the `catch` in the Java version: `Integer.parseInt` throws `NumberFormatException` for text like “two”. The parser catches it and translates it into an `Err` with a clear message. That is not swallowing: the failure is still reported, just in a different form. The TypeScript version checks the text with a pattern instead, because `Number("two")` returns `NaN` rather than throwing.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'QuantityParser.java',
      caption: 'Boundary validation that returns a result instead of throwing.',
      code: `public final class QuantityParser {
    public static final int MAX_QUANTITY = 20;

    private QuantityParser() {
    }

    public static Result<Integer, String> parse(String raw) {
        if (raw == null || raw.isBlank()) {
            return new Result.Err<>("quantity is required");
        }
        int value;
        try {
            value = Integer.parseInt(raw.trim());
        } catch (NumberFormatException e) {
            return new Result.Err<>("quantity must be a whole number, got \\"" + raw + "\\"");
        }
        if (value < 1 || value > MAX_QUANTITY) {
            return new Result.Err<>("quantity must be 1 to " + MAX_QUANTITY + ", got " + value);
        }
        return new Result.Ok<>(value);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'quantityParser.ts',
          code: `class QuantityParser {
  static readonly MAX_QUANTITY = 20;

  static parse(raw: string | null): Result<number, string> {
    if (raw === null || raw.trim() === '') {
      return err('quantity is required');
    }
    const text = raw.trim();
    if (!/^[+-]?\\d+$/.test(text)) {
      return err(\`quantity must be a whole number, got "\${raw}"\`);
    }
    const value = Number(text);
    if (value < 1 || value > QuantityParser.MAX_QUANTITY) {
      return err(\`quantity must be 1 to \${QuantityParser.MAX_QUANTITY}, got \${value}\`);
    }
    return ok(value);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The caller cannot get at the number without first finding out which case it has. In Java, a `switch` over a sealed type must cover every permitted class. If someone adds a third kind of result later, every such `switch` stops compiling until it handles the new case. In TypeScript, checking `result.ok` narrows the type, so `result.value` is reachable only on the success side.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Every caller must handle both outcomes.',
      code: `import java.util.List;

for (String input : List.of("2", "two", "0", " ")) {
    String message = switch (QuantityParser.parse(input)) {
        case Result.Ok<Integer, String> ok -> "accepted " + ok.value();
        case Result.Err<Integer, String> err -> "rejected: " + err.error();
    };
    System.out.println(message);
}
// accepted 2
// rejected: quantity must be a whole number, got "two"
// rejected: quantity must be 1 to 20, got 0
// rejected: quantity is required`,
      alternatives: [
        {
          language: 'ts',
          code: `for (const input of ['2', 'two', '0', ' ']) {
  const result = QuantityParser.parse(input);
  console.log(result.ok ? \`accepted \${result.value}\` : \`rejected: \${result.error}\`);
}
// accepted 2
// rejected: quantity must be a whole number, got "two"
// rejected: quantity must be 1 to 20, got 0
// rejected: quantity is required`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Four inputs, four answers, and no exception escaped. "2" was accepted. "two", "0" and a lone space were each rejected with a message ready to show under the input box. And the `switch` could not forget the failure case: without the `Err` branch, it would not compile.\n\n**Exceptions are for surprises. Expected failures belong in the return type.**',
    },
    {
      kind: 'table',
      caption: 'Choosing how to report a problem.',
      columns: ['Situation', 'Use', 'Why'],
      rows: [
        ['A value may legitimately be missing', '`Optional<T>` / `T | null`', 'Absence is normal, and the type makes callers deal with it'],
        ['Expected failure with a reason, handled by the direct caller', 'A result type', 'Cheap, explicit, and hard to ignore; common for input validation'],
        ['A business failure handled several calls up', 'A custom exception', 'It travels up on its own, without every layer passing it along'],
        ['A bug or broken assumption', '`IllegalArgumentException`, `IllegalStateException`', 'Fail fast and loudly; nobody should catch it nearby'],
        ['Infrastructure is down', 'An unchecked exception with a cause', 'Nothing nearby can fix it; report it at the top'],
      ],
    },
    { kind: 'heading', text: 'Cleaning up: try-with-resources' },
    {
      kind: 'text',
      text: 'Some objects hold something that must be given back: a file, a network connection, a database connection. If an exception is thrown halfway through, the line that gives it back can be skipped, and the resource leaks.\n\nJava’s **try-with-resources** statement solves this. You create the resource in parentheses after `try`. Oracle’s tutorial on [the try-with-resources statement](https://docs.oracle.com/javase/tutorial/essential/exceptions/tryResourceClose.html) says it "ensures that each resource is closed at the end of the statement." Any class that implements `AutoCloseable` can be used. Here is a receipt printer for a restaurant kitchen.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ReceiptPrinter.java',
      caption: 'A resource: it must be closed after use.',
      code: `public class ReceiptPrinter implements AutoCloseable {
    private final String name;

    public ReceiptPrinter(String name) {
        this.name = name;
        System.out.println(name + ": connected");
    }

    public void print(String line) {
        if (line.isBlank()) {
            throw new IllegalArgumentException("nothing to print");
        }
        System.out.println(name + ": " + line);
    }

    @Override
    public void close() {
        System.out.println(name + ": disconnected");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'receiptPrinter.ts',
          code: `class ReceiptPrinter {
  private readonly name: string;

  constructor(name: string) {
    this.name = name;
    console.log(\`\${name}: connected\`);
  }

  print(line: string): void {
    if (line.trim() === '') {
      throw new RangeError('nothing to print');
    }
    console.log(\`\${this.name}: \${line}\`);
  }

  close(): void {
    console.log(\`\${this.name}: disconnected\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The demo prints one good line, then tries to print a blank one, which throws. The TypeScript tab gets the same effect with `try` and `finally`, because a `finally` block runs whether or not the `try` block threw.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The printer is released even though printing failed.',
      code: `try (ReceiptPrinter printer = new ReceiptPrinter("kitchen-1")) {
    printer.print("o-1001: 2 x Masala Dosa");
    printer.print(" ");
} catch (IllegalArgumentException e) {
    System.out.println("Caught: " + e.getMessage());
}
// kitchen-1: connected
// kitchen-1: o-1001: 2 x Masala Dosa
// kitchen-1: disconnected
// Caught: nothing to print`,
      alternatives: [
        {
          language: 'ts',
          code: `try {
  const printer = new ReceiptPrinter('kitchen-1');
  try {
    printer.print('o-1001: 2 x Masala Dosa');
    printer.print(' ');
  } finally {
    printer.close();
  }
} catch (e) {
  if (e instanceof Error) console.log(\`Caught: \${e.message}\`);
}
// kitchen-1: connected
// kitchen-1: o-1001: 2 x Masala Dosa
// kitchen-1: disconnected
// Caught: nothing to print`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Watch the order of the output. The blank line threw, and the printer was closed *before* the `catch` block ran: Oracle’s tutorial says any `catch` or `finally` block runs after the resources are closed. If `close` itself had thrown, Java would keep the first exception and attach the second as a **suppressed** exception, readable with `getSuppressed()`.\n\n**Whatever you open, close in a way that survives an exception.**',
    },
    {
      kind: 'think',
      question: 'A teammate writes `catch (Exception e) { throw new RuntimeException(e); }` around every call that throws a checked exception. What is good about it, and what is lost?',
      answer: 'The good part: the exception is not swallowed, and the original is kept as the cause, so the stack trace still shows what happened. What is lost is the type. A caller can no longer write `catch (PaymentDeclinedException e)` to handle declines, because everything arrives as a plain `RuntimeException`. And because it catches `Exception`, it also wraps bugs such as a `NullPointerException`, so their real type is buried one level down in the cause. Better: let the checked exception propagate, or translate it into a specific unchecked type such as `PaymentGatewayException`, and only for the exceptions you mean to translate.',
    },
  ],
  takeaways: [
    '**Fail fast**: refuse bad values at the first place you can check them. Validate outside data once at the boundary, so code inside can trust its inputs.',
    'In Java, use **checked** exceptions for outcomes a caller can recover from, and **unchecked** ones for bugs and infrastructure failures. TypeScript has no checked exceptions.',
    'Give each recoverable failure its own exception class, with its details as fields. Keep the hierarchy shallow, and chain the original exception as the cause.',
    '**Throw low, catch high**: throw where you find the problem, catch where someone can act on it, usually at the boundary. Never leave a `catch` block empty.',
    'Use `Optional` or `T | null` for values that may be missing, and a result type for expected failures that the direct caller must handle.',
    'Release resources with try-with-resources in Java and `try`/`finally` in TypeScript. In TypeScript, a caught value is `unknown`: check it with `instanceof` and rethrow what you cannot handle.',
  ],
  explainIt:
    'I design errors around who can act on them, like a clinic where the front desk checks details, the lab reports and the doctor decides. Bugs fail fast with unchecked exceptions such as `IllegalArgumentException`, and outside input is validated once at the boundary, often into a result type the caller must check. For business outcomes a caller can recover from, like a declined card, I define specific exception classes under one shallow base, with details as fields. Infrastructure failures, like a timeout, are unchecked exceptions that wrap the original cause. I throw where the problem is found and catch at the boundary, where it becomes a message for the user and one log line. I never swallow exceptions, I use `Optional` for missing values, and I close resources with try-with-resources.',
  references: [
    {
      title: 'Unchecked Exceptions: The Controversy',
      url: 'https://docs.oracle.com/javase/tutorial/essential/exceptions/runtime.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'Oracle’s short guideline on when to use checked and unchecked exceptions.',
    },
    {
      title: 'The try-with-resources Statement',
      url: 'https://docs.oracle.com/javase/tutorial/essential/exceptions/tryResourceClose.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'How resources are closed, in which order, and what suppressed exceptions are.',
    },
    {
      title: 'Optional (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html',
      source: 'Oracle JDK documentation',
      note: 'The API, with the JDK’s own note on what `Optional` is for and what it is not for.',
    },
    {
      title: 'TSConfig Reference: useUnknownInCatchVariables',
      url: 'https://www.typescriptlang.org/tsconfig/#useUnknownInCatchVariables',
      source: 'TypeScript documentation',
      note: 'Why caught values are `unknown` in strict mode, and what that forces you to check.',
    },
  ],
});
