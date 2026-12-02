import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const DISCOUNT_PAISE = '+ discountPaise(subtotal: long): long';
const DESCRIBE = '+ describe(): String';

const cCalc: DiagramNode = {
  id: 'calc',
  label: 'PriceCalculator',
  kind: 'class',
  x: 140,
  y: 90,
  members: ['- discount: DiscountPolicy', '- logger: Logger', '---', '+ totalPaise(subtotal: long): long', DESCRIBE],
  info: '**PriceCalculator** is the cashier of our app: it works out what a customer pays. It holds one discount policy and one logger, and calls both while it works.',
};

const cPolicy: DiagramNode = {
  id: 'policy',
  label: 'DiscountPolicy',
  kind: 'class',
  stereotype: 'interface',
  x: 480,
  y: 80,
  members: [DISCOUNT_PAISE, DESCRIBE],
  hidden: true,
  info: '**DiscountPolicy** is the promise every coupon card makes. Given a subtotal in paise, it says how many paise to take off, and it can describe itself for the receipt.',
};

const cPercent: DiagramNode = {
  id: 'percent',
  label: 'PercentageDiscount',
  kind: 'class',
  x: 330,
  y: 330,
  members: ['- percent: int', '---', DISCOUNT_PAISE, DESCRIBE],
  hidden: true,
  info: '**PercentageDiscount** is a real coupon card, such as Arjun’s 10% member discount. It does real work.',
};

const cNone: DiagramNode = {
  id: 'none',
  label: 'NoDiscount',
  kind: 'class',
  x: 640,
  y: 330,
  members: ['+ static INSTANCE: NoDiscount', '---', DISCOUNT_PAISE, DESCRIBE],
  hidden: true,
  info: '**NoDiscount** is the NO COUPON card taped to the counter: the null object. It keeps the same promise and gives the neutral answer, 0 paise off and the word "none". It has no state, so one shared instance serves every guest.',
};

/* ---------- Diagram 2: a guest checkout at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the checkout',
  kind: 'generic',
  x: 100,
  y: 200,
  w: 150,
  info: 'The checkout screen. It built Neha’s calculator for a guest with no discount, on a server where price logging is switched off.',
};

const rCalc: DiagramNode = {
  id: 'calc',
  label: 'calc: PriceCalculator',
  kind: 'object',
  x: 375,
  y: 200,
  w: 214,
  info: 'Neha’s calculator. Its `discount` field holds the shared `NoDiscount` object and its `logger` field holds the shared `NullLogger`. Neither field is ever `null`.',
};

const rNone: DiagramNode = {
  id: 'none',
  label: 'NoDiscount.INSTANCE',
  kind: 'object',
  x: 660,
  y: 95,
  w: 200,
  info: 'The one shared `NoDiscount` object. Every calculator without a discount points to it, the way every customer without a coupon gets the same card on the counter.',
};

const rNullLog: DiagramNode = {
  id: 'nulllog',
  label: 'NullLogger.INSTANCE',
  kind: 'object',
  x: 660,
  y: 305,
  w: 200,
  info: 'The one shared `NullLogger` object. Its `log` method accepts a message and throws it away.',
};

const calcFields = 'discount = NoDiscount.INSTANCE\nlogger   = NullLogger.INSTANCE';

/* ---------- Before the null object: a guest checkout with null fields ---------- */

const nCalc: DiagramNode = {
  ...rCalc,
  info: 'Neha’s calculator in the first version. Both of its fields are `null`, so every method has to remember to check them.',
};

const nDiscount: DiagramNode = {
  id: 'nodisc',
  label: 'null',
  sublabel: 'the discount field',
  kind: 'generic',
  x: 660,
  y: 95,
  w: 170,
  info: 'Not an object at all. The `discount` field points nowhere, and any method called through it throws.',
};

const nLogger: DiagramNode = {
  id: 'nolog',
  label: 'null',
  sublabel: 'the logger field',
  kind: 'generic',
  x: 660,
  y: 305,
  w: 170,
  info: 'Logging is switched off on this server, so the `logger` field is `null` too.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is 9:40 pm, and Neha is trying the food app for the first time. She adds a paneer butter masala and two butter rotis, ₹450 in all, and taps **Continue as guest**. She has no discount code, so she leaves that box empty and pays. The money leaves her account. Then the receipt screen says “Something went wrong”.\n\nFive minutes earlier, Arjun ordered the same dinner with his 10% member discount, and his receipt came up fine. Somewhere in the code, “no discount” was stored as `null`, which means “no object at all”, and one line forgot to check for it. Let’s find that line, and make sure it can never happen again.',
    },
    { kind: 'heading', text: 'The first version: null means “no discount”' },
    {
      kind: 'text',
      text: 'The price calculator works with two small contracts. The first is `DiscountPolicy`. Given a subtotal in paise, it says how many paise to take off. It can also describe itself in words, for the receipt. Money is stored as whole paise, so Neha’s ₹450 is 45000.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DiscountPolicy.java',
      caption: 'The promise every discount makes.',
      code: `public interface DiscountPolicy {
    /** How many paise to take off this subtotal. Never more than the subtotal. */
    long discountPaise(long subtotalPaise);

    String describe();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'discountPolicy.ts',
          code: `interface DiscountPolicy {
  /** How many paise to take off this subtotal. Never more than the subtotal. */
  discountPaise(subtotalPaise: number): number;

  describe(): string;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice the comment on `discountPaise`: a discount can never be bigger than the bill. Every policy must keep that promise.\n\nThe real policy for members takes a percentage off. Its constructor rejects anything outside 0 to 100.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PercentageDiscount.java',
      caption: 'A real discount: a fixed percentage off.',
      code: `public class PercentageDiscount implements DiscountPolicy {
    private final int percent;

    public PercentageDiscount(int percent) {
        if (percent < 0 || percent > 100) {
            throw new IllegalArgumentException("percent must be 0 to 100, got " + percent);
        }
        this.percent = percent;
    }

    @Override
    public long discountPaise(long subtotalPaise) {
        return subtotalPaise * percent / 100;
    }

    @Override
    public String describe() {
        return percent + "% off";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'percentageDiscount.ts',
          code: `class PercentageDiscount implements DiscountPolicy {
  private readonly percent: number;

  constructor(percent: number) {
    if (!Number.isInteger(percent) || percent < 0 || percent > 100) {
      throw new RangeError(\`percent must be 0 to 100, got \${percent}\`);
    }
    this.percent = percent;
  }

  discountPaise(subtotalPaise: number): number {
    return Math.floor((subtotalPaise * this.percent) / 100);
  }

  describe(): string {
    return \`\${this.percent}% off\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look at the division. Whole-number division rounds down, so 10% of 45001 paise comes out as 4500, not 4500.1. The discount is never a fraction of a paisa.\n\nThe second contract is for logging. `Logger` has a single method, `log`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Logger.java',
      caption: 'The contract for writing log lines.',
      code: `public interface Logger {
    void log(String message);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'logger.ts',
          code: `interface Logger {
  log(message: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`ConsoleLogger` is the real one. It prints each message with a `[log]` prefix. In production it would write to a file or a log service instead.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ConsoleLogger.java',
      caption: 'A real logger: prints every message.',
      code: `public class ConsoleLogger implements Logger {
    @Override
    public void log(String message) {
        System.out.println("[log] " + message);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'consoleLogger.ts',
          code: `class ConsoleLogger implements Logger {
  log(message: string): void {
    console.log(\`[log] \${message}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the first version of the calculator. A guest has no discount, so the checkout passes `null`. On some servers price logging is switched off, so that field can be `null` too. That means every method has to guard every field. Read `describe` closely.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PriceCalculator.java',
      caption: 'The first version: every use of a field needs its own null check.',
      code: `public class PriceCalculator {
    private final DiscountPolicy discount; // null when the customer has no discount
    private final Logger logger;           // null when logging is switched off

    public PriceCalculator(DiscountPolicy discount, Logger logger) {
        this.discount = discount;
        this.logger = logger;
    }

    public long totalPaise(long subtotalPaise) {
        long off = 0;
        if (discount != null) {
            off = discount.discountPaise(subtotalPaise);
        }
        if (logger != null) {
            logger.log("Discount: " + off + " paise");
        }
        return subtotalPaise - off;
    }

    public String describe() {
        return "Discount: " + discount.describe(); // forgot the null check
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'priceCalculator.ts',
          code: `class PriceCalculator {
  private readonly discount: DiscountPolicy | null; // null when the customer has no discount
  private readonly logger: Logger | null; // null when logging is switched off

  constructor(discount: DiscountPolicy | null, logger: Logger | null) {
    this.discount = discount;
    this.logger = logger;
  }

  totalPaise(subtotalPaise: number): number {
    let off = 0;
    if (this.discount !== null) {
      off = this.discount.discountPaise(subtotalPaise);
    }
    if (this.logger !== null) {
      this.logger.log(\`Discount: \${off} paise\`);
    }
    return subtotalPaise - off;
  }

  describe(): string {
    // @ts-expect-error: 'this.discount' is possibly 'null'
    return \`Discount: \${this.discount.describe()}\`; // forgot the null check
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice what each method has to remember. `totalPaise` checks both fields before it touches them. `describe` checks neither, and Java compiles it without a word of warning. Here is Neha’s checkout.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'A guest checkout works until something calls describe().',
      code: `PriceCalculator guest = new PriceCalculator(null, null);
System.out.println(guest.totalPaise(45000)); // 45000
System.out.println(guest.describe());        // throws NullPointerException`,
      alternatives: [
        {
          language: 'ts',
          code: `const guest = new PriceCalculator(null, null);
console.log(guest.totalPaise(45000)); // 45000
console.log(guest.describe()); // throws TypeError: Cannot read properties of null (reading 'describe')`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** `totalPaise` had both of its checks, so Neha was charged the right amount: 45000 paise, ₹450. Then the receipt screen called `describe`, which called a method on `null`. Java threw a `NullPointerException`, and the screen crashed after the payment had gone through.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A guest checkout with null fields',
        width: 800,
        height: 380,
        nodes: [rCode, nCalc, nDiscount, nLogger],
        edges: [
          { id: 'c-calc', from: 'code', to: 'calc' },
          { id: 'calc-disc', from: 'calc', to: 'nodisc', dashed: true },
          { id: 'calc-log', from: 'calc', to: 'nolog', dashed: true },
        ],
        steps: [
          {
            title: 'A calculator built with null',
            caption: 'The checkout builds Neha’s calculator with `new PriceCalculator(null, null)`. Both fields point to no object at all.',
            focus: ['calc', 'nodisc', 'nolog'],
            activeEdges: ['calc-disc', 'calc-log'],
            inspect: [{ label: 'calc', content: 'discount = null\nlogger   = null', language: 'text' }],
          },
          {
            title: 'Ask for the total',
            caption: 'Your code calls `totalPaise(45000)` for Neha’s ₹450 dinner.',
            focus: ['code', 'calc'],
            activeEdges: ['c-calc'],
            packets: [{ path: ['code', 'calc'], label: 'totalPaise(45000)' }],
          },
          {
            title: 'Two checks, two skips',
            caption: '`totalPaise` remembers both checks. `discount` is `null`, so `off` stays 0. `logger` is `null`, so nothing is logged.',
            focus: ['calc', 'nodisc', 'nolog'],
            nodeState: { calc: { tone: 'busy', badge: 'checked twice' } },
            inspect: [{ label: 'Inside totalPaise', content: 'discount != null   false, so off = 0\nlogger   != null   false, so no log line', language: 'text' }],
          },
          {
            title: 'The total is right',
            caption: 'It returns 45000. Neha pays ₹450, and the money leaves her account.',
            focus: ['code', 'calc'],
            activeEdges: ['c-calc'],
            packets: [{ path: ['calc', 'code'], label: '45000', tone: 'response' }],
          },
          {
            title: 'The receipt asks for a description',
            caption: 'The receipt screen calls `describe()` to print the discount line.',
            focus: ['code', 'calc'],
            activeEdges: ['c-calc'],
            packets: [{ path: ['code', 'calc'], label: 'describe()' }],
          },
          {
            title: 'No check this time',
            caption: '`describe` calls `discount.describe()` without a check. There is no object to call, so Java throws a `NullPointerException`.',
            focus: ['calc', 'nodisc'],
            activeEdges: ['calc-disc'],
            nodeState: { nodisc: { tone: 'error', badge: 'no object' } },
            packets: [{ path: ['calc', 'nodisc'], label: 'describe()', tone: 'error' }],
          },
          {
            title: 'The receipt crashes',
            caption: 'The exception reaches the receipt screen, which shows “Something went wrong”. Neha has already paid. One forgotten check out of three was enough.',
            focus: ['code', 'calc'],
            activeEdges: ['c-calc'],
            nodeState: { code: { tone: 'error', badge: 'crashed' } },
            packets: [{ path: ['calc', 'code'], label: 'NullPointer…', tone: 'error' }],
          },
        ],
      },
    },
    {
      kind: 'list',
      items: [
        '**Checks multiply.** Two fields that may be `null` and two methods already need three checks. Every new method adds more.',
        '**One missed check is a crash.** Nothing reminded the author of `describe` that `discount` can be missing.',
        '**The meaning is scattered.** “No discount means 0 paise off” is a business rule. Here it hides in the `long off = 0;` line inside one method, and every other method must repeat it.',
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'TypeScript catches this one',
      text: 'With strict mode on, TypeScript knows the field’s type is `DiscountPolicy | null`. It refuses to compile `this.discount.describe()` until you add a check, which is why the TypeScript version needs `@ts-expect-error` to show the bug. The compiler stops the crash, but you still write a check at every use. Java has no such check built in.',
    },
    {
      kind: 'text',
      text: '**Every `null` is a question that every caller must remember to ask. Sooner or later, one forgets.**',
    },
    { kind: 'heading', text: 'Fill the gap with an object' },
    {
      kind: 'text',
      text: 'What does the calculator really need? Not to know whether a discount *exists*. It asks one question: how many paise should I take off? For a guest, the honest answer is 0.\n\nSo don’t store “no object”. Store an object whose answer is 0, and whose `describe` says “none”. It implements the same interface as the real policies, so the calculator calls it without asking first, and every `if` disappears.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The NO COUPON card at the billing counter',
      text: 'Picture the billing counter at a busy supermarket on a Sunday evening. The cashier’s routine is fixed: scan the items, scan the customer’s coupon card, take the payment. Some customers have no card.\n\nThe cashier could stop and skip a step for each of them. In a long queue, sooner or later the cashier forgets, presses the coupon key with no card, and the till shows an error. So the store tapes a card to the counter that says NO COUPON. It scans like any other card and takes ₹0 off. Every customer goes through the same three steps.',
    },
    {
      kind: 'table',
      caption: 'Every part of the counter has a partner in the code.',
      columns: ['At the billing counter', 'In the pattern', 'In the code'],
      rows: [
        ['The cashier’s fixed routine', 'The **client**, which never checks first', '`PriceCalculator.totalPaise`'],
        ['A customer’s 10% coupon card', 'A real implementation', '`PercentageDiscount`'],
        ['The NO COUPON card on the counter', 'The **null object**: same interface, neutral behavior', '`NoDiscount`, which takes 0 paise off'],
        ['One card for every customer without a coupon', 'One shared instance, because it holds no state', '`NoDiscount.INSTANCE`'],
        ['The cashier never stops to ask', 'No null checks', 'The `if (discount != null)` lines disappear'],
      ],
    },
    {
      kind: 'text',
      text: 'This idea has a name: the **Null Object** pattern. Bobby Woolf described it in *Pattern Languages of Program Design 3* (1998). It is not one of the 23 patterns in the original *Design Patterns* book.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Null reference', meaning: 'A variable or field that points to no object. In Java and TypeScript it is written `null`.' },
        { term: 'NullPointerException', meaning: 'The error Java throws when code calls a method on `null`. TypeScript’s run-time equivalent is a `TypeError`.' },
        { term: 'Null Object', meaning: 'An object that implements the same interface as the real ones and does the neutral thing, such as nothing, zero or an empty list. It replaces `null`.' },
        { term: 'Neutral behavior', meaning: 'What “nothing” means for one particular method: take 0 paise off, write no log line, return an empty list.' },
        { term: 'Special Case', meaning: 'Martin Fowler’s broader name for the same idea: a subclass that handles one particular case, of which “missing” is only one.' },
      ],
    },
    {
      kind: 'text',
      text: 'Here is the design before the code. Watch the small label near the arrow from the calculator to the interface.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The null object is one more implementation',
        width: 800,
        height: 420,
        nodes: [cCalc, cPolicy, cPercent, cNone],
        edges: [
          { id: 'calc-policy-01', from: 'calc', to: 'policy', relation: 'association', toLabel: '0..1', hidden: true },
          { id: 'calc-policy-1', from: 'calc', to: 'policy', relation: 'association', toLabel: '1', hidden: true },
          { id: 'percent-policy', from: 'percent', to: 'policy', relation: 'implements', hidden: true },
          { id: 'none-policy', from: 'none', to: 'policy', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'The calculator needs a discount',
            caption: '`PriceCalculator` has a `discount` field and a `logger` field. Its `totalPaise` method asks the discount how much to take off, the way the cashier scans a coupon card.',
            focus: ['calc'],
          },
          {
            title: 'Today the discount may be missing',
            caption: 'The field refers to a `DiscountPolicy`. The multiplicity `0..1` near the arrowhead says the calculator holds zero or one of them. Zero means `null`, and every method has to check for it.',
            show: ['policy', 'calc-policy-01'],
            focus: ['calc', 'policy'],
            activeEdges: ['calc-policy-01'],
          },
          {
            title: 'A real policy',
            caption: '`PercentageDiscount` implements the interface. Arjun, a member with 10% off, gets one of these.',
            show: ['percent', 'percent-policy'],
            focus: ['percent', 'policy'],
            activeEdges: ['percent-policy'],
          },
          {
            title: 'The null object',
            caption: '`NoDiscount` implements the same interface. It takes 0 paise off and describes itself as "none". It has no fields, so one shared instance, `NoDiscount.INSTANCE`, serves every guest. The underlined member is static.',
            show: ['none', 'none-policy'],
            focus: ['none', 'policy'],
            activeEdges: ['none-policy'],
          },
          {
            title: 'Exactly one, always',
            caption: 'Neha now gets `NoDiscount` instead of `null`. The multiplicity changes from `0..1` to `1`: the calculator always has a policy. Every `discount != null` check can go.',
            hide: ['calc-policy-01'],
            show: ['calc-policy-1'],
            focus: ['calc', 'policy'],
            activeEdges: ['calc-policy-1'],
          },
          {
            title: 'The calculator cannot tell',
            caption: 'No line connects `PriceCalculator` to `NoDiscount`. The calculator calls the interface and never knows whether it holds a real discount or the null object. `Logger`, `ConsoleLogger` and `NullLogger` follow exactly the same shape.',
            focus: ['calc', 'policy', 'percent', 'none'],
            activeEdges: ['calc-policy-1', 'percent-policy', 'none-policy'],
            inspect: [
              {
                label: 'The same shape, for logging',
                content: 'Logger          interface\nConsoleLogger   real: prints the message\nNullLogger      null object: ignores the message',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '`0..1` became `1`. **Don’t ask whether there is a discount. Ask the discount, and let “none” answer.**',
    },
    { kind: 'heading', text: 'Building it' },
    {
      kind: 'text',
      text: 'First, the NO COUPON card itself. It has no fields, so every copy would behave exactly the same. One shared instance is enough, and its private constructor stops other code from making more.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NoDiscount.java',
      caption: 'The null object for discounts.',
      code: `public final class NoDiscount implements DiscountPolicy {
    public static final NoDiscount INSTANCE = new NoDiscount();

    private NoDiscount() {
    }

    @Override
    public long discountPaise(long subtotalPaise) {
        return 0;
    }

    @Override
    public String describe() {
        return "none";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'noDiscount.ts',
          code: `class NoDiscount implements DiscountPolicy {
  static readonly INSTANCE = new NoDiscount();

  private constructor() {}

  discountPaise(subtotalPaise: number): number {
    return 0;
  }

  describe(): string {
    return 'none';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each method gives the neutral answer for its job: 0 paise off, and “none” for the receipt. Sharing one stateless instance is a small, safe use of [Singleton](lesson:singleton).\n\nThe null logger is even simpler.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NullLogger.java',
      caption: 'The null object for logging.',
      code: `public final class NullLogger implements Logger {
    public static final NullLogger INSTANCE = new NullLogger();

    private NullLogger() {
    }

    @Override
    public void log(String message) {
        // Logging is switched off: ignore the message.
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'nullLogger.ts',
          code: `class NullLogger implements Logger {
  static readonly INSTANCE = new NullLogger();

  private constructor() {}

  log(message: string): void {
    // Logging is switched off: ignore the message.
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'That empty `log` body is the whole point: “logging is off” is written once, in one place, instead of as an `if` at every call.\n\nNow the calculator. Its constructor refuses `null`, so a mistake fails at once, on the line that made it. `Objects.requireNonNull` does that check in Java. TypeScript’s strict mode already refuses `null` for these parameter types.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PriceCalculator.java',
      caption: 'The calculator after the change: no null checks.',
      code: `import java.util.Objects;

public class PriceCalculator {
    private final DiscountPolicy discount;
    private final Logger logger;

    public PriceCalculator(DiscountPolicy discount, Logger logger) {
        this.discount = Objects.requireNonNull(discount, "use NoDiscount.INSTANCE for no discount");
        this.logger = Objects.requireNonNull(logger, "use NullLogger.INSTANCE to switch logging off");
    }

    public long totalPaise(long subtotalPaise) {
        long off = discount.discountPaise(subtotalPaise);
        logger.log("Discount: " + off + " paise");
        return subtotalPaise - off;
    }

    public String describe() {
        return "Discount: " + discount.describe();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'priceCalculator.ts',
          code: `class PriceCalculator {
  private readonly discount: DiscountPolicy;
  private readonly logger: Logger;

  constructor(discount: DiscountPolicy, logger: Logger) {
    this.discount = discount;
    this.logger = logger;
  }

  totalPaise(subtotalPaise: number): number {
    const off = this.discount.discountPaise(subtotalPaise);
    this.logger.log(\`Discount: \${off} paise\`);
    return subtotalPaise - off;
  }

  describe(): string {
    return \`Discount: \${this.discount.describe()}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Every `if` is gone. Neither method can crash on a missing discount, because a missing discount no longer exists. The error messages even tell the next developer what to pass instead of `null`.\n\nNow Arjun and Neha check out again. Same dinner, same class.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'One calculator class, real objects or null objects.',
      code: `PriceCalculator member = new PriceCalculator(new PercentageDiscount(10), new ConsoleLogger());
PriceCalculator guest = new PriceCalculator(NoDiscount.INSTANCE, NullLogger.INSTANCE);

System.out.println(member.totalPaise(45000));
System.out.println(member.describe());
System.out.println(guest.totalPaise(45000));
System.out.println(guest.describe());
// [log] Discount: 4500 paise
// 40500
// Discount: 10% off
// 45000
// Discount: none`,
      alternatives: [
        {
          language: 'ts',
          code: `const member = new PriceCalculator(new PercentageDiscount(10), new ConsoleLogger());
const guest = new PriceCalculator(NoDiscount.INSTANCE, NullLogger.INSTANCE);

console.log(member.totalPaise(45000));
console.log(member.describe());
console.log(guest.totalPaise(45000));
console.log(guest.describe());
// [log] Discount: 4500 paise
// 40500
// Discount: 10% off
// 45000
// Discount: none`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Arjun’s calculator took 4500 paise (₹45) off, logged it, and returned 40500, which is ₹405. Neha’s ran exactly the same lines. Her `NoDiscount` answered 0, her `NullLogger` swallowed the log line (so only one `[log]` line appears), and her receipt says “Discount: none”.\n\nStep through Neha’s call to see where the “nothing” happens.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A guest checkout: every call lands on a real object',
        width: 800,
        height: 380,
        nodes: [rCode, rCalc, rNone, rNullLog],
        edges: [
          { id: 'c-calc', from: 'code', to: 'calc' },
          { id: 'calc-none', from: 'calc', to: 'none' },
          { id: 'calc-log', from: 'calc', to: 'nulllog' },
        ],
        steps: [
          {
            title: 'A calculator for a guest',
            caption: 'The checkout built Neha’s calculator with the two shared null objects. Both fields point to real objects. Neither is `null`.',
            focus: ['calc', 'none', 'nulllog'],
            inspect: [{ label: 'calc', content: calcFields, language: 'text' }],
          },
          {
            title: 'Ask for the total',
            caption: 'Your code calls `totalPaise(45000)` for Neha’s ₹450 dinner.',
            focus: ['code', 'calc'],
            activeEdges: ['c-calc'],
            packets: [{ path: ['code', 'calc'], label: 'totalPaise(45000)' }],
          },
          {
            title: 'Ask the discount, no check first',
            caption: 'The calculator calls `discount.discountPaise(45000)` straight away. There is no `if`: the field always holds an object.',
            focus: ['calc', 'none'],
            activeEdges: ['calc-none'],
            packets: [{ path: ['calc', 'none'], label: 'discountPaise' }],
            inspect: [{ label: 'Argument', content: 'subtotalPaise = 45000', language: 'text' }],
          },
          {
            title: 'The null object answers 0',
            caption: '`NoDiscount` returns 0. That is the neutral answer for this method: nothing comes off the price, like the NO COUPON card taking ₹0 off.',
            focus: ['calc', 'none'],
            activeEdges: ['calc-none'],
            packets: [{ path: ['none', 'calc'], label: '0', tone: 'response' }],
          },
          {
            title: 'Log the discount',
            caption: 'The calculator calls `logger.log(...)`, again with no check.',
            focus: ['calc', 'nulllog'],
            activeEdges: ['calc-log'],
            packets: [{ path: ['calc', 'nulllog'], label: 'log("Discount…")' }],
            inspect: [{ label: 'Argument', content: '"Discount: 0 paise"', language: 'text' }],
          },
          {
            title: 'The null logger ignores it',
            caption: '`NullLogger.log` runs its empty body and returns. Nothing is printed. That is exactly what "logging is off" should do.',
            focus: ['nulllog'],
            nodeState: { nulllog: { badge: 'ignored' } },
            inspect: [{ label: 'Console', content: '(nothing printed)', language: 'text' }],
          },
          {
            title: 'Return the total',
            caption: 'The calculator subtracts 0 from 45000 and returns 45000. Neha pays ₹450, the same lines as Arjun’s checkout ran.',
            focus: ['code', 'calc'],
            activeEdges: ['c-calc'],
            nodeState: { calc: { tone: 'ok', badge: '45000' } },
            packets: [{ path: ['calc', 'code'], label: '45000', tone: 'response' }],
          },
          {
            title: 'The receipt asks for a description',
            caption: 'The receipt screen calls `describe()`, the call that crashed in the first version.',
            focus: ['code', 'calc'],
            activeEdges: ['c-calc'],
            packets: [{ path: ['code', 'calc'], label: 'describe()' }],
          },
          {
            title: 'Ask the discount, still no check',
            caption: 'The calculator calls `discount.describe()`. This time the field holds an object, so there is something to answer.',
            focus: ['calc', 'none'],
            activeEdges: ['calc-none'],
            packets: [{ path: ['calc', 'none'], label: 'describe()' }],
          },
          {
            title: 'The null object answers',
            caption: '`NoDiscount` returns `"none"`, the neutral answer for a receipt line.',
            focus: ['calc', 'none'],
            activeEdges: ['calc-none'],
            packets: [{ path: ['none', 'calc'], label: '"none"', tone: 'response' }],
          },
          {
            title: 'The receipt prints',
            caption: 'The receipt reads “Discount: none”. The call that crashed before now lands on a real object, and no null check ran anywhere.',
            focus: ['code', 'calc'],
            activeEdges: ['c-calc'],
            nodeState: { code: { tone: 'ok', badge: 'receipt shown' } },
            packets: [{ path: ['calc', 'code'], label: '"Discount: none"', tone: 'response' }],
            inspect: [{ label: 'Receipt', content: 'Discount: none', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Payment works the same way: a `PaymentMethod` interface with `pay(amountPaise)`. Should a guest who has not chosen a payment method get a `NullPaymentMethod` whose `pay` does nothing and returns `true`?',
      answer: 'No. That would deliver Neha’s dinner for free and report success. A null object is right only when “do nothing” is a correct answer, as with no discount or no logging. A missing payment method is an error the customer must fix, so the code should refuse to place the order until a method is chosen. Hiding a real error behind a quiet object makes the bug harder to find, not easier.',
    },
    { kind: 'heading', text: 'Null Object or Optional?' },
    {
      kind: 'text',
      text: 'Java 8 added `Optional<T>`: a small box that either holds one value or is empty. Its documentation says it is meant mainly as a method return type, where there is a clear need to represent “no result” and where `null` would likely cause errors. TypeScript usually writes the same idea as `DiscountPolicy | null`, which strict mode forces callers to check.\n\nThe two tools answer different questions. `Optional` says “this might be missing, and **you** decide what to do”. A null object says “missing has a sensible meaning, and **I** already decided”. They often work together: a lookup returns an `Optional`, and the caller turns “empty” into the null object once, at the edge.',
    },
    {
      kind: 'text',
      text: 'Here is that combination, back at Neha’s checkout. The discount code box sends whatever she typed. `DiscountCodes` looks the code up and returns an `Optional`, because an unknown code is a normal result that the screen may want to report.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DiscountCodes.java',
      caption: 'A lookup that may find nothing returns Optional (Java) or a union with null (TypeScript).',
      code: `import java.util.Map;
import java.util.Optional;

public class DiscountCodes {
    private final Map<String, DiscountPolicy> codes;

    public DiscountCodes(Map<String, DiscountPolicy> codes) {
        this.codes = Map.copyOf(codes);
    }

    public Optional<DiscountPolicy> find(String code) {
        return Optional.ofNullable(codes.get(code));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'discountCodes.ts',
          code: `class DiscountCodes {
  private readonly codes: ReadonlyMap<string, DiscountPolicy>;

  constructor(codes: ReadonlyMap<string, DiscountPolicy>) {
    this.codes = new Map(codes);
  }

  find(code: string): DiscountPolicy | null {
    return this.codes.get(code) ?? null;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`find` only reports “found” or “not found”. The checkout decides what that means, exactly once. `orElse` returns the value if there is one, and otherwise the value you pass it. In TypeScript, `??` does the same for `null`. Say a friend sends Neha the code WELCOME10 on WhatsApp, and she types the last zero as a capital O.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Optional at the edge, null object inside.',
      code: `DiscountCodes codes = new DiscountCodes(Map.of("WELCOME10", new PercentageDiscount(10)));

DiscountPolicy typed = codes.find("WELCOME10").orElse(NoDiscount.INSTANCE);
DiscountPolicy typo = codes.find("WELCOME1O").orElse(NoDiscount.INSTANCE);

System.out.println(new PriceCalculator(typed, NullLogger.INSTANCE).totalPaise(45000)); // 40500
System.out.println(new PriceCalculator(typo, NullLogger.INSTANCE).totalPaise(45000));  // 45000`,
      alternatives: [
        {
          language: 'ts',
          code: `const codes = new DiscountCodes(new Map([['WELCOME10', new PercentageDiscount(10)]]));

const typed = codes.find('WELCOME10') ?? NoDiscount.INSTANCE;
const typo = codes.find('WELCOME1O') ?? NoDiscount.INSTANCE;

console.log(new PriceCalculator(typed, NullLogger.INSTANCE).totalPaise(45000)); // 40500
console.log(new PriceCalculator(typo, NullLogger.INSTANCE).totalPaise(45000)); // 45000`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The correct code found the 10% policy, so the ₹450 dinner came to 40500 paise. The typo found nothing, `orElse` swapped in `NoDiscount.INSTANCE`, and the price stayed at 45000. Because `find` said “not found” first, the screen could still tell Neha her code was not valid. After that line, the calculator only sees a real policy.\n\n**`Optional` at the edge asks the question once. The null object inside means nobody has to ask it again.**',
    },
    {
      kind: 'table',
      caption: 'Four ways to handle “nothing here”, and when each fits.',
      columns: ['Approach', 'What the caller does', 'Good for'],
      rows: [
        ['Plain `null`', 'Checks before every use, and crashes if it forgets', 'Very local code where the check sits right next to the value'],
        ['`Optional<T>` / `T | null`', 'Is forced to decide what “empty” means at this call', 'Lookups and searches where “not found” needs handling: show an error, try another source'],
        ['Optional chaining `a?.b()` (TypeScript)', 'Skips the call when the value is missing', 'A quick guard at a few call sites; each site still knows the value can be missing'],
        ['Null object', 'Calls the method like any other; nothing to decide', 'Collaborators with a clear neutral behavior: no discount, no logging, no listeners'],
      ],
    },
    { kind: 'heading', text: 'When not to use it' },
    {
      kind: 'list',
      items: [
        '**When missing is an error.** A missing payment method, customer or address must be noticed and reported. A quiet object would hide the bug, as the payment question above shows.',
        '**When there is no obvious neutral behavior.** What should a null `Restaurant` return from `getName()`? An empty string? “Unknown”? If every answer is a guess, callers need to know the value is missing, so use `Optional`.',
        '**When callers keep testing for it.** Code full of `if (policy instanceof NoDiscount)` has brought the null check back under a new name. Either the null object’s behavior is wrong, or the caller really needs `Optional`.',
        '**When the interface is large.** A null object must implement every method. If the interface has twenty methods, the null version is twenty guesses. That is often a sign the interface should be split ([Interface segregation](lesson:interface-segregation)).',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Null objects in real libraries',
      text: 'Since Java 11, `OutputStream.nullOutputStream()` returns a stream that discards all bytes. Code that writes to a stream can be given it when the output is not wanted, with no checks in the writing code. `Collections.emptyList()` returns an empty, immutable list, so a method can return “no results” without returning `null`.\n\nSLF4J, a widely used Java logging API, has a `NOPLogger` class, documented as a no-operation implementation of its `Logger`. Its documentation also says that when no logging provider is installed, SLF4J defaults to a no-operation logger. That is the `NullLogger` idea at library scale.',
    },
    {
      kind: 'text',
      text: 'Martin Fowler generalizes the idea as **Special Case**, which he defines as "A subclass that provides special behavior for particular cases." A null object handles one case: “missing”. A special case can handle others too, such as an `UnknownCustomer` whose name prints as “occupant” on a utility bill. His refactoring catalog lists the step that gets you there as *Introduce Special Case*, also known as *Introduce Null Object*.',
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '**[Strategy](lesson:strategy).** `DiscountPolicy` is a strategy interface, and `NoDiscount` is the strategy that does nothing. Many null objects are “do nothing” strategies.',
        '**[Singleton](lesson:singleton).** A null object has no state, so one shared instance is enough. This is one of the few places where a single shared instance carries no hidden risk.',
        '**[Proxy](lesson:proxy) and [Decorator](lesson:decorator).** These also implement the same interface as the real object. They add or control behavior around a real object. A null object stands in for an object that is not there.',
        '**[Open/closed principle](lesson:open-closed).** Adding “no discount” as a new class, instead of an `if` in the calculator, is extension without modification.',
      ],
    },
  ],
  takeaways: [
    'A **null object** implements the same interface as the real objects and does the neutral thing: nothing, zero or an empty result. It is the NO COUPON card.',
    'It replaces scattered `if (x != null)` checks with one class, so a forgotten check can no longer crash a guest’s receipt.',
    'Use it only when “do nothing” is a correct answer. When missing is an error, such as no payment method, fail fast.',
    'Use `Optional` (or `T | null`) when the caller must decide what “not found” means. Turn it into a null object once, at the edge.',
    'Null objects have no state, so one shared instance, such as `NoDiscount.INSTANCE`, serves everyone.',
  ],
  explainIt:
    'The Null Object pattern replaces `null` with an object that implements the same interface and does the neutral thing. In a food delivery app, a `PriceCalculator` holds a `DiscountPolicy`. A guest with no discount code gets `NoDiscount`, which takes 0 paise off, so the calculator needs no null checks and the receipt cannot crash. A `NullLogger` with an empty `log` method does the same for switched-off logging. I use it only when doing nothing is genuinely correct: a missing payment method is an error, so it should fail fast. For lookups that may find nothing, I return `Optional` and turn an empty result into the null object once, at the edge.',
  references: [
    {
      title: 'Special Case',
      url: 'https://martinfowler.com/eaaCatalog/specialCase.html',
      source: 'Martin Fowler, Patterns of Enterprise Application Architecture catalog',
      note: 'The general form of the pattern, with the "occupant" example of an unknown customer.',
    },
    {
      title: 'Introduce Special Case',
      url: 'https://refactoring.com/catalog/introduceSpecialCase.html',
      source: 'Martin Fowler, Refactoring catalog',
      note: 'The refactoring that replaces repeated checks for a special value with a special-case class.',
    },
    {
      title: 'Optional (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html',
      source: 'Oracle, Java SE 21 API documentation',
      note: 'What `Optional` is for, and its methods such as `orElse`, `map` and `ifPresent`.',
    },
    {
      title: 'OutputStream (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/OutputStream.html',
      source: 'Oracle, Java SE 21 API documentation',
      note: 'See `nullOutputStream()`: a null object for output, built into the JDK since Java 11.',
    },
  ],
});
