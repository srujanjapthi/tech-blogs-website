import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: Checkout, cleaned up one change at a time ---------- */

const CHECKOUT_X = 400;
const CHECKOUT_Y = 130;

const cV0: DiagramNode = {
  id: 'v0',
  label: 'Checkout',
  kind: 'class',
  x: CHECKOUT_X,
  y: CHECKOUT_Y,
  members: ['+ proc(l: List<OrderItem>, c: String, f: boolean): long'],
  info: '**Checkout** as first written. One method with a vague name, one-letter parameters and a `boolean` that changes what it does.',
};

const cV1: DiagramNode = {
  id: 'v1',
  label: 'Checkout',
  kind: 'class',
  x: CHECKOUT_X,
  y: CHECKOUT_Y,
  members: ['+ totalPaise(items: List<OrderItem>, promoCode: String, express: boolean): long'],
  hidden: true,
  info: '**Checkout** after renaming. The method name says what it returns, and each parameter name says what the argument is.',
};

const cV2: DiagramNode = {
  id: 'v2',
  label: 'Checkout',
  kind: 'class',
  x: CHECKOUT_X,
  y: CHECKOUT_Y,
  members: ['+ totalPaise(items: List<OrderItem>, promoCode: String, speed: DeliverySpeed): long'],
  hidden: true,
  info: '**Checkout** after replacing the flag. The last parameter is now a `DeliverySpeed`, so a call reads `DeliverySpeed.EXPRESS` instead of `true`.',
};

const cV3: DiagramNode = {
  id: 'v3',
  label: 'Checkout',
  kind: 'class',
  x: CHECKOUT_X,
  y: CHECKOUT_Y,
  members: [
    '- static PROMO_CODE: String',
    '- static PROMO_PERCENT_OFF: long',
    '- static STANDARD_FEE_PAISE: long',
    '- static EXPRESS_FEE_PAISE: long',
    '---',
    '+ totalPaise(items: List<OrderItem>, promoCode: String, speed: DeliverySpeed): long',
  ],
  hidden: true,
  info: '**Checkout** with named constants. The underlined fields are static: they belong to the class, and each one names a number that used to appear bare in the code.',
};

const cV4: DiagramNode = {
  id: 'v4',
  label: 'Checkout',
  kind: 'class',
  x: CHECKOUT_X,
  y: CHECKOUT_Y,
  members: [
    '- static PROMO_CODE: String',
    '- static PROMO_PERCENT_OFF: long',
    '- static STANDARD_FEE_PAISE: long',
    '- static EXPRESS_FEE_PAISE: long',
    '---',
    '+ totalPaise(items: List<OrderItem>, promoCode: String, speed: DeliverySpeed): long',
    '- requireItems(items: List<OrderItem>): void',
    '- subtotalPaise(items: List<OrderItem>): long',
    '- applyPromo(paise: long, promoCode: String): long',
    '- deliveryFeePaise(speed: DeliverySpeed): long',
  ],
  hidden: true,
  info: '**Checkout**, finished. One public method that reads like a summary, and four small private methods, each doing one step.',
};

const cSpeed: DiagramNode = {
  id: 'speed',
  label: 'DeliverySpeed',
  kind: 'class',
  stereotype: 'enum',
  x: CHECKOUT_X,
  y: 360,
  members: ['STANDARD', 'EXPRESS'],
  hidden: true,
  info: '**DeliverySpeed** is an enum with the two delivery options. It replaces the `boolean` flag.',
};

/* ---------- Diagram 2: a query that changes state ---------- */

const oCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'screen, then payment',
  kind: 'generic',
  x: 140,
  y: 160,
  w: 180,
  info: 'The checkout code. It checks the coupon once to show it on screen, and again when the customer pays.',
};

const oCouponOld: DiagramNode = {
  id: 'old',
  label: 'coupon: Coupon',
  sublabel: 'with isValid()',
  kind: 'object',
  x: 560,
  y: 160,
  w: 180,
  info: 'A coupon whose `isValid` method both answers a question and uses up the coupon.',
};

const oCouponNew: DiagramNode = {
  id: 'new',
  label: 'coupon: Coupon',
  sublabel: 'query + command',
  kind: 'object',
  x: 560,
  y: 160,
  w: 180,
  hidden: true,
  info: 'The fixed coupon. `canRedeem` only answers. `redeem` only changes the state.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is 11:40 pm and Kabir is on call. Fatima, a customer in Chennai, has written in: she chose standard delivery but paid the ₹49 express fee. Kabir opens `Checkout.java`, the class that adds up every bill in the app. The method he needs looks like the one below. Before reading on, try to say what it does, and what `f` means.\n\nIt uses a small `OrderItem` class: a dish name, a price per plate and a quantity. Money is kept in whole paise, so ₹90 is 9000.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderItem.java',
      caption: 'One line of an order.',
      code: `public class OrderItem {
    private final String name;
    private final long unitPricePaise;
    private final int quantity;

    public OrderItem(String name, long unitPricePaise, int quantity) {
        this.name = name;
        this.unitPricePaise = unitPricePaise;
        this.quantity = quantity;
    }

    public String getName() {
        return name;
    }

    public long subtotalPaise() {
        return unitPricePaise * quantity;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderItem.ts',
          code: `class OrderItem {
  private readonly name: string;
  private readonly unitPricePaise: number;
  private readonly quantity: number;

  constructor(name: string, unitPricePaise: number, quantity: number) {
    this.name = name;
    this.unitPricePaise = unitPricePaise;
    this.quantity = quantity;
  }

  getName(): string {
    return this.name;
  }

  subtotalPaise(): number {
    return this.unitPricePaise * this.quantity;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Checkout.java',
      caption: 'Before: correct, but hard to read.',
      code: `import java.util.List;

public class Checkout {
    // process the order
    public long proc(List<OrderItem> l, String c, boolean f) {
        long t = 0;
        if (l != null) {
            if (!l.isEmpty()) {
                for (OrderItem i : l) {
                    t += i.subtotalPaise();
                }
                if (c != null && c.equals("SAVE10")) {
                    t = t - t / 10;
                }
                // add the fee
                if (f) {
                    t += 4900;
                } else {
                    t += 2900;
                }
                return t;
            } else {
                throw new IllegalArgumentException("empty");
            }
        } else {
            throw new IllegalArgumentException("null");
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkout.ts',
          code: `class Checkout {
  // process the order
  proc(l: OrderItem[] | null, c: string | null, f: boolean): number {
    let t = 0;
    if (l !== null) {
      if (l.length > 0) {
        for (const i of l) {
          t += i.subtotalPaise();
        }
        if (c !== null && c === 'SAVE10') {
          t = t - Math.floor(t / 10);
        }
        // add the fee
        if (f) {
          t += 4900;
        } else {
          t += 2900;
        }
        return t;
      } else {
        throw new RangeError('empty');
      }
    } else {
      throw new RangeError('null');
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'It adds up the items, takes 10% off for the code `SAVE10`, and adds a delivery fee: 4900 paise (₹49) for express, 2900 (₹29) for standard. Kabir had to read every line to learn that. Twenty minutes later he finds the bug, and it is not in this method. The new checkout screen calls `proc(items, code, true)`, and whoever wrote it guessed that `true` meant standard.\n\nNobody made one big mistake. Many small unclear choices added up:',
    },
    {
      kind: 'list',
      items: [
        '**Names hide the meaning.** `proc`, `l`, `c`, `f` and `t` tell the reader nothing.',
        '**The main path is buried.** The real work sits two `if` levels deep, and each error message is far from the check that causes it.',
        '**A `boolean` changes the behavior.** A call reads `proc(items, "SAVE10", true)`. True what?',
        '**Numbers have no names.** Nothing says that 4900 is a fee or that `t / 10` is the 10% discount.',
        '**One method does four jobs.** It checks input, adds up items, applies a discount and adds a fee.',
        '**The comments repeat the code.** “add the fee” sits above code that adds a fee, and says nothing about why.',
      ],
    },
    {
      kind: 'text',
      text: 'This lesson fixes each problem in turn. None of the fixes needs a pattern or a new class hierarchy. They are small habits that make every class easier to read, at 11:40 pm or any other time.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A recipe card for a first-time cook',
      text: 'Lakshmi is writing down her sambar recipe for her son, who will cook alone for the first time. A recipe a beginner can follow has the same habits as a class the next developer can follow.',
    },
    {
      kind: 'table',
      caption: 'The recipe card and the clean class.',
      columns: ['On the recipe card', 'In the class'],
      rows: [
        ['Jars labelled “haldi” and “jeera”, not five identical steel dabbas', 'Names that say what a thing is: `promoCode`, not `c`'],
        ['“Check that you have tamarind before you light the stove”', 'A guard clause: check, and stop early, before the real work'],
        ['“Spice level: mild”, not “spicy: no”', 'An enum instead of a flag argument'],
        ['Short numbered steps, one job each', 'Small methods that each do one step'],
        ['Tasting the sambar does not add salt', 'A query answers and changes nothing'],
        ['“Add tamarind only after the dal is cooked, or the dal stays hard”', 'A comment that explains why, not what'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Intention-revealing name', meaning: 'A name that says what something is for, so the reader does not need to read its code to find out.' },
        { term: 'Guard clause', meaning: 'A check at the start of a method that returns or throws at once when a special case applies.' },
        { term: 'Flag argument', meaning: 'A `boolean` parameter that makes a method do one of two different things.' },
        { term: 'Query', meaning: 'A method that returns an answer and changes nothing.' },
        { term: 'Command', meaning: 'A method that changes the state of an object and returns nothing.' },
        { term: 'Parameter object', meaning: 'A small class that groups parameters which always travel together, such as the parts of an address.' },
      ],
    },
    { kind: 'heading', text: 'Names that explain themselves' },
    {
      kind: 'text',
      text: 'A good name answers what a reader would otherwise have to ask: why the thing exists, what it does and how it is used. Robert C. Martin’s *Clean Code* puts it the same way. If a name needs a comment, choose a better name.\n\nA few working rules help. Name classes and fields with nouns: `OrderItem`, `promoCode`. Name methods that change something with verbs: `cancel`, `redeem`. Name methods that return a value after what they return: `totalPaise`, `getName`. Put the unit in the name when the type does not show it: `pricePaise`, `timeoutMillis`. Start a `boolean` name with `is`, `has` or `can`: `isAvailable`, `canRedeem`.',
    },
    {
      kind: 'table',
      caption: 'Renaming the method from the start of the lesson.',
      columns: ['Before', 'After', 'What the new name tells you'],
      rows: [
        ['`proc`', '`totalPaise`', 'It returns a total, measured in paise'],
        ['`l`', '`items`', 'The order items to add up'],
        ['`c`', '`promoCode`', 'A code the customer typed in, which may be missing'],
        ['`f`', '`speed`', 'Which delivery option was chosen (see flag arguments below)'],
        ['`t`', '`subtotal`', 'The running sum, before the fee'],
      ],
    },
    {
      kind: 'text',
      text: 'One-letter names are fine in a tiny scope where the meaning is obvious, such as `i` in a short loop. The wider a name is visible, the more it should say. **A good name saves the reader a trip into the code.**',
    },
    { kind: 'heading', text: 'Guard clauses and early return' },
    {
      kind: 'text',
      text: 'In `proc`, the normal case sits inside two checks, and each `else` with its error sits at the bottom, far from its `if`. Deep nesting like this is sometimes called arrow code, because the indentation forms an arrow pointing right.\n\nA **guard clause** turns this around. Check each special case at the top of the method and leave at once, by returning or throwing, the way the recipe checks for tamarind before anyone lights the stove. What remains below the guards is the normal case, with no nesting. Martin Fowler’s refactoring catalog calls this change Replace Nested Conditional with Guard Clauses.',
    },
    {
      kind: 'text',
      text: 'Some developers were taught that a method should have only one `return`. That rule made sense in languages where returning early could skip cleanup code, such as freeing memory by hand. In Java and TypeScript, `try`/`finally` and the garbage collector handle cleanup, so early returns are safe and usually clearer. **Deal with the odd cases first, then tell the main story without indentation.**',
    },
    { kind: 'heading', text: 'Avoid flag arguments' },
    {
      kind: 'text',
      text: 'A `boolean` parameter that switches between two behaviors is a **flag argument**. Fatima’s bug came from one: `proc(items, "SAVE10", true)` does not say what `true` controls, so the screen’s author guessed. The flag also admits that the method does two things.\n\nMartin Fowler’s advice is to avoid them, and there are two common fixes. When the flag picks between two different operations, write two methods with clear names. When it stands for a customer’s choice that may grow, use an enum. Delivery speed is that kind of choice: scheduled delivery could easily be next.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliverySpeed.java',
      caption: 'The two delivery options, replacing the boolean.',
      code: `public enum DeliverySpeed {
    STANDARD, EXPRESS
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deliverySpeed.ts',
          code: `type DeliverySpeed = 'STANDARD' | 'EXPRESS';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now a call says `DeliverySpeed.STANDARD`. Nobody can guess wrong, and the compiler rejects a typo. **If a reader has to ask “true what?”, the flag needs a name.**',
    },
    { kind: 'heading', text: 'Small methods that do one thing' },
    {
      kind: 'text',
      text: 'A method does one thing when all its lines work at the same level of detail. *Clean Code* offers a handy test: if you can pull out a piece and give it a name that is not just a restatement of its code, the method was doing more than one thing.\n\n`proc` has four such pieces. Each becomes a private method whose name says what it does, like the numbered steps on Lakshmi’s card. The public method then reads like a summary. Here are the changes to the class, one at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Cleaning up Checkout, one change at a time',
        width: 800,
        height: 430,
        nodes: [cV0, cV1, cV2, cV3, cV4, cSpeed],
        edges: [
          { id: 'v2-speed', from: 'v2', to: 'speed', relation: 'dependency', hidden: true },
          { id: 'v3-speed', from: 'v3', to: 'speed', relation: 'dependency', hidden: true },
          { id: 'v4-speed', from: 'v4', to: 'speed', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'Where we start',
            caption: 'One public method. Its signature says it takes a list, a string and a `boolean`, and returns a number. It does not say what any of them mean.',
            focus: ['v0'],
            nodeState: { v0: { tone: 'warn', badge: 'what is f?' } },
          },
          {
            title: 'Rename',
            caption: 'The method becomes `totalPaise`, and each parameter gets a name that says what it holds. The code inside has not changed yet.',
            hide: ['v0'],
            show: ['v1'],
            focus: ['v1'],
          },
          {
            title: 'Replace the flag with an enum',
            caption: 'The `boolean` becomes a `DeliverySpeed`. The dashed arrow is a dependency: `Checkout` uses the enum as a parameter type. A call now says `DeliverySpeed.EXPRESS`.',
            hide: ['v1'],
            show: ['v2', 'speed', 'v2-speed'],
            focus: ['v2', 'speed'],
            activeEdges: ['v2-speed'],
          },
          {
            title: 'Name the numbers',
            caption: 'The promo code, the 10% discount and both fees become named constants. They are `static` and underlined, because they belong to the class, not to any one object.',
            hide: ['v2', 'v2-speed'],
            show: ['v3', 'v3-speed'],
            focus: ['v3'],
          },
          {
            title: 'Extract one method per step',
            caption: 'Checking the input, adding up the items, applying the promo and choosing the fee each move into a private method. Private members have a `-` and are invisible to callers.',
            hide: ['v3', 'v3-speed'],
            show: ['v4', 'v4-speed'],
            focus: ['v4'],
          },
          {
            title: 'The public method reads like a summary',
            caption: 'Here is one order traced through `totalPaise`: two masala dosas and a filter coffee, with `SAVE10` and express delivery. Each step has a name, so the trace reads like the business rule.',
            focus: ['v4'],
            nodeState: { v4: { tone: 'ok', badge: 'reads clearly' } },
            inspect: [
              {
                label: 'One call, step by step',
                content: 'requireItems      2 order lines, OK\nsubtotalPaise     2 x 9000 + 1 x 4000 = 22000\napplyPromo        22000 - 10% = 19800\ndeliveryFeePaise  EXPRESS = 4900\nresult            19800 + 4900 = 24700',
                language: 'text',
              },
            ],
          },
          {
            title: 'No code, standard delivery',
            caption: 'Now Fatima’s choice: standard delivery, here with no promo code. `applyPromo` returns early, and the call says `DeliverySpeed.STANDARD`, so nobody can mistake it for express. She pays the ₹29 fee, not ₹49.',
            focus: ['v4', 'speed'],
            activeEdges: ['v4-speed'],
            nodeState: { v4: { tone: 'ok', badge: 'reads clearly' } },
            inspect: [
              {
                label: 'A second call',
                content: 'requireItems      2 order lines, OK\nsubtotalPaise     22000\napplyPromo        no SAVE10: early return, 22000\ndeliveryFeePaise  STANDARD = 2900\nresult            22000 + 2900 = 24900',
                language: 'text',
              },
            ],
          },
          {
            title: 'An empty order stops at the guard',
            caption: 'An empty list never reaches the arithmetic: the guard clause in `requireItems` throws at once, with a message that says what went wrong. Same three answers as the old `proc`, and each one now takes seconds to read.',
            focus: ['v4'],
            nodeState: { v4: { tone: 'warn', badge: 'guard throws' } },
            inspect: [
              {
                label: 'A third call',
                content: 'requireItems      0 order lines\n  -> IllegalArgumentException:\n     "An order needs at least one item"\n(nothing else runs)',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Here is the finished class. Read `totalPaise` first: three lines tell the whole story. Notice the guard clause in `requireItems`, and the early return in `applyPromo` for orders without the code.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Checkout.java',
      caption: 'After: the same behavior, now readable.',
      code: `import java.util.List;

public class Checkout {
    private static final String PROMO_CODE = "SAVE10";
    private static final long PROMO_PERCENT_OFF = 10;
    private static final long STANDARD_FEE_PAISE = 2900;
    private static final long EXPRESS_FEE_PAISE = 4900;

    public long totalPaise(List<OrderItem> items, String promoCode, DeliverySpeed speed) {
        requireItems(items);
        long foodPaise = applyPromo(subtotalPaise(items), promoCode);
        return foodPaise + deliveryFeePaise(speed);
    }

    private void requireItems(List<OrderItem> items) {
        if (items == null || items.isEmpty()) {
            throw new IllegalArgumentException("An order needs at least one item");
        }
    }

    private long subtotalPaise(List<OrderItem> items) {
        long subtotal = 0;
        for (OrderItem item : items) {
            subtotal += item.subtotalPaise();
        }
        return subtotal;
    }

    // The promo applies to food only. The delivery fee goes to the
    // delivery partner, so it is never discounted.
    private long applyPromo(long paise, String promoCode) {
        if (!PROMO_CODE.equals(promoCode)) {
            return paise;
        }
        return paise - paise * PROMO_PERCENT_OFF / 100;
    }

    private long deliveryFeePaise(DeliverySpeed speed) {
        return switch (speed) {
            case STANDARD -> STANDARD_FEE_PAISE;
            case EXPRESS -> EXPRESS_FEE_PAISE;
        };
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkout.ts',
          code: `class Checkout {
  private static readonly PROMO_CODE = 'SAVE10';
  private static readonly PROMO_PERCENT_OFF = 10;
  private static readonly STANDARD_FEE_PAISE = 2900;
  private static readonly EXPRESS_FEE_PAISE = 4900;

  totalPaise(items: readonly OrderItem[], promoCode: string | null, speed: DeliverySpeed): number {
    this.requireItems(items);
    const foodPaise = this.applyPromo(this.subtotalPaise(items), promoCode);
    return foodPaise + this.deliveryFeePaise(speed);
  }

  private requireItems(items: readonly OrderItem[]): void {
    if (items.length === 0) {
      throw new RangeError('An order needs at least one item');
    }
  }

  private subtotalPaise(items: readonly OrderItem[]): number {
    let subtotal = 0;
    for (const item of items) {
      subtotal += item.subtotalPaise();
    }
    return subtotal;
  }

  // The promo applies to food only. The delivery fee goes to the
  // delivery partner, so it is never discounted.
  private applyPromo(paise: number, promoCode: string | null): number {
    if (promoCode !== Checkout.PROMO_CODE) {
      return paise;
    }
    return paise - Math.floor((paise * Checkout.PROMO_PERCENT_OFF) / 100);
  }

  private deliveryFeePaise(speed: DeliverySpeed): number {
    switch (speed) {
      case 'STANDARD':
        return Checkout.STANDARD_FEE_PAISE;
      case 'EXPRESS':
        return Checkout.EXPRESS_FEE_PAISE;
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The `switch` in `deliveryFeePaise` lists every option with no `default`, so if someone adds a third delivery speed, both compilers report the missing case. Java requires a switch expression over an enum to cover every constant. TypeScript reports that the method might not return a number.\n\nThe TypeScript version has no `null` check for `items`: its type does not allow `null`, so the compiler rejects such a call. Java cannot say that in the type, so the guard checks it at run time.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The cleaned-up class gives the same answers as the original.',
      code: `import java.util.List;

public class Main {
    public static void main(String[] args) {
        Checkout checkout = new Checkout();
        List<OrderItem> items = List.of(
                new OrderItem("Masala dosa", 9000, 2),
                new OrderItem("Filter coffee", 4000, 1));

        System.out.println(checkout.totalPaise(items, "SAVE10", DeliverySpeed.EXPRESS));
        System.out.println(checkout.totalPaise(items, null, DeliverySpeed.STANDARD));
        try {
            checkout.totalPaise(List.of(), null, DeliverySpeed.STANDARD);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
        // 24700
        // 24900
        // An order needs at least one item
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const checkout = new Checkout();
const items = [new OrderItem('Masala dosa', 9000, 2), new OrderItem('Filter coffee', 4000, 1)];

console.log(checkout.totalPaise(items, 'SAVE10', 'EXPRESS'));
console.log(checkout.totalPaise(items, null, 'STANDARD'));
try {
  checkout.totalPaise([], null, 'STANDARD');
} catch (e) {
  console.log((e as Error).message);
}
// 24700
// 24900
// An order needs at least one item`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Two masala dosas and a filter coffee come to ₹220, or 22000 paise. With `SAVE10` and express delivery, the food costs 19800 and delivery 4900: 24700 paise, which is ₹247. Without the code, on standard delivery, it is 22000 plus 2900: ₹249. An empty order gets a message that says what went wrong. The old `proc` gives the same numbers. **The behavior stayed the same; only the reading got easier.**',
    },
    {
      kind: 'think',
      question: 'The cleaned-up class has five methods instead of one, and more lines in total. Is that really better?',
      answer: 'Yes, for anyone who has to read or change it. To learn what `totalPaise` does, you now read three lines instead of about twenty-five. To change the discount rule, you go straight to `applyPromo` and can ignore the rest. The total line count went up a little, but the number of lines you must read to answer a question went down a lot. The limit is when methods become so small that their names say no more than their code. Moving `subtotal += item.subtotalPaise()` into its own method would not help anyone.',
    },
    { kind: 'heading', text: 'Commands and queries' },
    {
      kind: 'text',
      text: 'Back in Lakshmi’s kitchen, tasting the sambar tells you whether it needs salt. It does not add salt. If it did, every taste would change the answer.\n\nBertrand Meyer, the designer of the Eiffel language, gave this rule a name in his book *Object-Oriented Software Construction*, first published in 1988. **Command-query separation** says every method should be one of two kinds. A query returns a result and changes nothing. A command changes state and returns nothing. In short, asking a question should not change the answer.\n\nHere is a coupon that breaks the rule. Its `isValid` method sounds like a question, but it also uses up the coupon.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Coupon.java',
      caption: 'Before: a query with a hidden side effect.',
      code: `public class Coupon {
    private final String code;
    private int usesLeft;

    public Coupon(String code, int usesLeft) {
        this.code = code;
        this.usesLeft = usesLeft;
    }

    public boolean isValid() {
        usesLeft--;
        return usesLeft >= 0;
    }

    public String getCode() {
        return code;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'coupon.ts',
          code: `class Coupon {
  private readonly code: string;
  private usesLeft: number;

  constructor(code: string, usesLeft: number) {
    this.code = code;
    this.usesLeft = usesLeft;
  }

  isValid(): boolean {
    this.usesLeft--;
    return this.usesLeft >= 0;
  }

  getCode(): string {
    return this.code;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Asking twice gives two different answers.',
      code: `public class Main {
    public static void main(String[] args) {
        Coupon coupon = new Coupon("SAVE10", 1);
        System.out.println("Shown on screen: " + coupon.isValid());
        System.out.println("Checked at payment: " + coupon.isValid());
        // Shown on screen: true
        // Checked at payment: false
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const coupon = new Coupon('SAVE10', 1);
console.log(\`Shown on screen: \${coupon.isValid()}\`);
console.log(\`Checked at payment: \${coupon.isValid()}\`);
// Shown on screen: true
// Checked at payment: false`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Meera’s coupon had one use. The checkout screen called `isValid()` to decide whether to show “coupon applied”, and got `true`. But asking used the coupon up. At payment, the same question returned `false`, and Meera was refused a coupon she never used.\n\nThe fix splits the method in two. `canRedeem` is a query: it only answers. `redeem` is a command: it changes the state, and refuses if the coupon has no uses left.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Coupon.java',
      caption: 'After: one query, one command.',
      code: `public class Coupon {
    private final String code;
    private int usesLeft;

    public Coupon(String code, int usesLeft) {
        this.code = code;
        this.usesLeft = usesLeft;
    }

    public boolean canRedeem() {
        return usesLeft > 0;
    }

    public void redeem() {
        if (!canRedeem()) {
            throw new IllegalStateException("Coupon " + code + " has no uses left");
        }
        usesLeft--;
    }

    public String getCode() {
        return code;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'coupon.ts',
          code: `class Coupon {
  private readonly code: string;
  private usesLeft: number;

  constructor(code: string, usesLeft: number) {
    this.code = code;
    this.usesLeft = usesLeft;
  }

  canRedeem(): boolean {
    return this.usesLeft > 0;
  }

  redeem(): void {
    if (!this.canRedeem()) {
      throw new Error(\`Coupon \${this.code} has no uses left\`);
    }
    this.usesLeft--;
  }

  getCode(): string {
    return this.code;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Now the screen and the payment step see the same answer.',
      code: `public class Main {
    public static void main(String[] args) {
        Coupon coupon = new Coupon("SAVE10", 1);
        System.out.println("Shown on screen: " + coupon.canRedeem());
        System.out.println("Checked at payment: " + coupon.canRedeem());
        coupon.redeem();
        System.out.println("After payment: " + coupon.canRedeem());
        // Shown on screen: true
        // Checked at payment: true
        // After payment: false
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const coupon = new Coupon('SAVE10', 1);
console.log(\`Shown on screen: \${coupon.canRedeem()}\`);
console.log(\`Checked at payment: \${coupon.canRedeem()}\`);
coupon.redeem();
console.log(\`After payment: \${coupon.canRedeem()}\`);
// Shown on screen: true
// Checked at payment: true
// After payment: false`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The screen and the payment step asked the same question and both got `true`. Only the deliberate `redeem()` call, made once the payment went through, used up the coupon. Here are both versions, call by call.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Asking a question should not change the answer',
        width: 800,
        height: 260,
        nodes: [oCode, oCouponOld, oCouponNew],
        edges: [
          { id: 'c-old', from: 'code', to: 'old' },
          { id: 'c-new', from: 'code', to: 'new', hidden: true },
        ],
        steps: [
          {
            title: 'A coupon with one use',
            caption: 'Meera has a `SAVE10` coupon that can be used once. This first version has an `isValid` method.',
            focus: ['old'],
            inspect: [{ label: 'coupon', content: 'code     = "SAVE10"\nusesLeft = 1', language: 'text' }],
          },
          {
            title: 'The screen asks',
            caption: 'To show “coupon applied”, your code calls `isValid()`. It returns `true`.',
            focus: ['code', 'old'],
            activeEdges: ['c-old'],
            packets: [
              { path: ['code', 'old'], label: 'isValid()' },
              { path: ['old', 'code'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The hidden change',
            caption: 'The question had a side effect: it used up the coupon. Nothing in the name `isValid` warned about that.',
            focus: ['old'],
            nodeState: { old: { tone: 'warn', badge: 'used up' } },
            inspect: [{ label: 'coupon', content: 'code     = "SAVE10"\nusesLeft = 0', language: 'text' }],
          },
          {
            title: 'Payment asks again',
            caption: 'At payment, your code asks the same question and gets `false`. Meera is refused a coupon she never used.',
            focus: ['code', 'old'],
            activeEdges: ['c-old'],
            nodeState: { old: { tone: 'error', badge: 'false' } },
            packets: [
              { path: ['code', 'old'], label: 'isValid()' },
              { path: ['old', 'code'], label: 'false', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Split the method',
            caption: 'The fixed `Coupon` has a query, `canRedeem()`, and a command, `redeem()`. Start again with a new coupon that has one use.',
            hide: ['old', 'c-old'],
            show: ['new', 'c-new'],
            focus: ['new'],
            inspect: [{ label: 'coupon', content: 'code     = "SAVE10"\nusesLeft = 1', language: 'text' }],
          },
          {
            title: 'The screen asks',
            caption: 'Your code calls `canRedeem()`. It returns `true` and changes nothing.',
            focus: ['code', 'new'],
            activeEdges: ['c-new'],
            packets: [
              { path: ['code', 'new'], label: 'canRedeem()' },
              { path: ['new', 'code'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'coupon', content: 'code     = "SAVE10"\nusesLeft = 1', language: 'text' }],
          },
          {
            title: 'Payment asks again',
            caption: 'The second call gets the same answer. You can ask a query as often as you like, like tasting the sambar.',
            focus: ['code', 'new'],
            activeEdges: ['c-new'],
            packets: [
              { path: ['code', 'new'], label: 'canRedeem()' },
              { path: ['new', 'code'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'One deliberate change',
            caption: 'When the payment succeeds, your code calls `redeem()`. This command is the only place the state changes, and it returns nothing.',
            focus: ['code', 'new'],
            activeEdges: ['c-new'],
            nodeState: { new: { tone: 'ok', badge: 'redeemed' } },
            packets: [{ path: ['code', 'new'], label: 'redeem()' }],
            inspect: [{ label: 'coupon', content: 'code     = "SAVE10"\nusesLeft = 0', language: 'text' }],
          },
          {
            title: 'After payment, an honest no',
            caption: 'Asked again after payment, `canRedeem()` returns `false`. The answer changed once, because of one deliberate command, never because someone asked.',
            focus: ['code', 'new'],
            activeEdges: ['c-new'],
            nodeState: { new: { tone: 'ok', badge: 'used once' } },
            packets: [
              { path: ['code', 'new'], label: 'canRedeem()' },
              { path: ['new', 'code'], label: 'false', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'coupon', content: 'code     = "SAVE10"\nusesLeft = 0', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The rule has accepted exceptions. Popping a stack both returns the top item and removes it, and Java’s `Iterator.next()` both returns an element and moves forward. Martin Fowler points to `pop` as a case where breaking the rule is worth it.\n\nConcurrency is another. If two threads run `canRedeem()` and then `redeem()`, both can see `true` before either redeems. Code shared between threads sometimes needs one method that checks and changes in a single step. [Concurrency basics](lesson:concurrency-basics) covers this kind of race. **Follow the rule by default, and break it only on purpose.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'The same idea at a larger scale',
      text: 'CQRS, command query responsibility segregation, applies this idea to whole systems: one model handles writes and another handles reads. [Event sourcing and CQRS](lesson:system-design/event-sourcing-and-cqrs) in the System Design course explains it.',
    },
    { kind: 'heading', text: 'How many parameters' },
    {
      kind: 'text',
      text: 'Each parameter is one more thing a caller must get right, in the right order. *Clean Code* ranks zero parameters as ideal, then one, then two, and advises avoiding three where possible. Treat that as a direction, not a hard limit. `totalPaise` takes three, and each one is a different idea.\n\nThe real warning sign is a group of parameters that always travel together. Consider `placeOrder(String customerId, String street, String city, String pinCode, List<OrderItem> items, DeliverySpeed speed)`. Swapping `street` and `city` compiles without a warning.',
    },
    {
      kind: 'text',
      text: 'The fix is a **parameter object**: a small class for the group. The refactoring is called Introduce Parameter Object. The address fields become one `DeliveryAddress`, and the method becomes `placeOrder(String customerId, DeliveryAddress address, List<OrderItem> items, DeliverySpeed speed)`. The new class is also a natural home for rules about addresses, such as checking that a PIN code has six digits.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryAddress.java',
      caption: 'Three parameters that always travel together become one object.',
      code: `public class DeliveryAddress {
    private final String street;
    private final String city;
    private final String pinCode;

    public DeliveryAddress(String street, String city, String pinCode) {
        if (!pinCode.matches("\\\\d{6}")) {
            throw new IllegalArgumentException("A PIN code has six digits: " + pinCode);
        }
        this.street = street;
        this.city = city;
        this.pinCode = pinCode;
    }

    public String getStreet() {
        return street;
    }

    public String getCity() {
        return city;
    }

    public String getPinCode() {
        return pinCode;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deliveryAddress.ts',
          code: `class DeliveryAddress {
  private readonly street: string;
  private readonly city: string;
  private readonly pinCode: string;

  constructor(street: string, city: string, pinCode: string) {
    if (!/^\\d{6}$/.test(pinCode)) {
      throw new RangeError(\`A PIN code has six digits: \${pinCode}\`);
    }
    this.street = street;
    this.city = city;
    this.pinCode = pinCode;
  }

  getStreet(): string {
    return this.street;
  }

  getCity(): string {
    return this.city;
  }

  getPinCode(): string {
    return this.pinCode;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The check runs in the constructor, so a `DeliveryAddress` with a broken PIN code can never exist. Every method that receives one can trust it. **Parameters that always travel together want to be one object.**',
    },
    { kind: 'heading', text: 'Comments that explain why' },
    {
      kind: 'text',
      text: 'The original method had two comments: “process the order” and “add the fee”. Both repeat what the code says, and both will go stale when the code changes. Good names made them unnecessary, so they are gone.\n\nThe finished class has one comment, above `applyPromo`. It explains something the code cannot: *why* the discount skips the delivery fee. That is a business decision, and the next developer might otherwise “fix” it, like the line on Lakshmi’s card about adding tamarind late. Write comments for reasons, warnings and surprises. Let the names explain what the code does.',
    },
    {
      kind: 'table',
      caption: 'Which comments to keep.',
      columns: ['Comment', 'Keep it?', 'Why'],
      rows: [
        ['`// add the fee`', 'No', 'Repeats the code. A clear name says the same.'],
        ['`// i is the loop counter`', 'No', 'States the obvious.'],
        ['`// The fee is never discounted: it goes to the delivery partner.`', 'Yes', 'Records a business reason the code cannot show.'],
        ['`// The gateway rejects charges under 100 paise, so round up.`', 'Yes', 'Warns about an outside rule that explains odd-looking code.'],
        ['A block of old code left commented out', 'No', 'Version control keeps the history. Delete it.'],
      ],
    },
    {
      kind: 'text',
      text: '**Code says what. A comment earns its place by saying why.**',
    },
    {
      kind: 'think',
      question: 'A teammate writes `public boolean save(Order order)` that stores the order and returns `true` if it worked. Does it break command-query separation, and what would you suggest?',
      answer: 'Strictly, yes: it changes state and also returns a value. The bigger problem is that a `boolean` result is easy to ignore, so a failed save can pass silently. A common improvement is to make `save` a plain command that returns nothing and throws an exception when it fails. Callers then cannot ignore the failure by accident. [Designing Error Handling](lesson:error-handling) covers this choice in detail.',
    },
  ],
  takeaways: [
    'Choose names that explain purpose and units, such as `totalPaise` and `promoCode`, so readers need neither comments nor the method body.',
    'Use **guard clauses**: handle special cases at the top and return or throw early, so the normal path is not nested.',
    'Replace **flag arguments** with two well-named methods or an enum.',
    'Keep methods small, with one level of detail each. The public method should read like a summary of named steps.',
    '**Command-query separation**: a query answers without changing anything, and a command changes state and returns nothing.',
    'Group parameters that travel together into a parameter object, and write comments that explain why, not what.',
  ],
  explainIt:
    'Clean code is about the next reader, so I start with names that reveal intent and units, like `totalPaise` instead of `proc`. I use guard clauses to handle invalid input at the top of a method, which keeps the main path flat. I avoid boolean flag arguments by splitting the method or using an enum, so call sites read clearly. I keep each method to one level of detail, so the public method reads like a list of named steps. I follow Bertrand Meyer’s command-query separation: queries return answers without side effects, and commands change state without returning values, with known exceptions like `pop`. Finally, I group parameters that travel together into small objects and keep comments for reasons the code cannot express.',
  references: [
    {
      title: 'Command Query Separation',
      url: 'https://martinfowler.com/bliki/CommandQuerySeparation.html',
      source: 'Martin Fowler',
      note: 'A short explanation of Meyer’s rule, with the stack `pop` exception.',
    },
    {
      title: 'Flag Argument',
      url: 'https://martinfowler.com/bliki/FlagArgument.html',
      source: 'Martin Fowler',
      note: 'Why boolean parameters that switch behavior hurt readability, and what to write instead.',
    },
    {
      title: 'Replace Nested Conditional with Guard Clauses',
      url: 'https://refactoring.com/catalog/replaceNestedConditionalWithGuardClauses.html',
      source: 'Refactoring catalog (Martin Fowler)',
      note: 'The refactoring behind guard clauses, with a before-and-after example.',
    },
    {
      title: 'Introduce Parameter Object',
      url: 'https://refactoring.com/catalog/introduceParameterObject.html',
      source: 'Refactoring catalog (Martin Fowler)',
      note: 'Grouping parameters that travel together into one object.',
    },
  ],
});
