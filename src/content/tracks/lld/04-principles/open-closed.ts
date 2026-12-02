import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const calcBox: DiagramNode = {
  id: 'calc',
  label: 'PriceCalculator',
  kind: 'class',
  x: 190,
  y: 90,
  members: ['+ totalPaise(...): long'],
  info: '**PriceCalculator**. Its `totalPaise(...)` method takes the order items and a `DiscountPolicy`, and returns the amount to charge in paise.',
};

const policyIface: DiagramNode = {
  id: 'policy',
  label: 'DiscountPolicy',
  kind: 'class',
  stereotype: 'interface',
  x: 560,
  y: 90,
  members: ['+ discountPaise(subtotalPaise: long): long'],
  hidden: true,
  info: '**DiscountPolicy**: the extension point, like a socket in the wall. One method that takes the subtotal in paise and returns how many paise to take off.',
};

const impl = (id: string, label: string, x: number, members: string[], info: string): DiagramNode => ({
  id,
  label,
  kind: 'class',
  x,
  y: 320,
  members,
  hidden: true,
  info,
});

const noneBox = impl('none', 'NoDiscount', 105, [], '**NoDiscount** implements `discountPaise` by returning 0. It has no fields, so its box has only a name.');
const percentBox = impl('percent', 'PercentOff', 290, ['- percent: int'], '**PercentOff** takes a fixed percentage off, such as 10%. Its `discountPaise` is not drawn: the triangle already says it provides every method of the interface.');
const flatBox = impl('flat', 'FlatOff', 485, ['- amountPaise: long', '- minimumPaise: long'], '**FlatOff** takes a fixed amount off, but only when the subtotal reaches a minimum. Monday’s FLAT75 is one of these.');
const cappedBox = impl('capped', 'CappedPercentOff', 690, ['- percent: int', '- capPaise: long'], '**CappedPercentOff** is Wednesday’s offer: a percentage off, but never more than a cap. It is a new class, and nothing else was edited to add it.');

const promotionsBox: DiagramNode = {
  id: 'promotions',
  label: 'Promotions',
  kind: 'class',
  x: 400,
  y: 470,
  members: ['+ static forCode(code: String): DiscountPolicy'],
  hidden: true,
  info: '**Promotions** turns a promo code typed by a customer, such as `SAVE50`, into a policy object. It is the one class that names every promotion, so a new offer adds one line here.',
};

/* ---------- Diagram 2: the same call, different policies ---------- */

const code: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'checkout',
  kind: 'generic',
  x: 100,
  y: 195,
  w: 140,
  info: 'The checkout code. It decides which policy applies to this order and passes it in.',
};

const calcObj: DiagramNode = {
  id: 'calc',
  label: 'calc: PriceCalculator',
  kind: 'object',
  x: 370,
  y: 195,
  w: 210,
  info: 'One `PriceCalculator`. It adds up the items and asks the policy it was given for the discount. It does not know which promotions exist.',
};

const tenOffObj: DiagramNode = {
  id: 'tenoff',
  label: 'tenOff: PercentOff',
  kind: 'object',
  x: 660,
  y: 95,
  w: 220,
  info: 'A `PercentOff` object with `percent = 10`.',
};

const flatObj: DiagramNode = {
  id: 'flat',
  label: 'flat75: FlatOff',
  kind: 'object',
  x: 660,
  y: 295,
  w: 220,
  info: 'A `FlatOff` object for Monday’s FLAT75: ₹75 (7500 paise) off orders of at least ₹300 (30000 paise).',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Monday, 10 am. A message from marketing lands in the team chat: “Launch FLAT75 today. ₹75 off any order of ₹300 or more.” A developer opens `PriceCalculator`, the class from [Single responsibility](lesson:single-responsibility) that only marketing’s requests touch. They add one more `case` to a `switch`, run the tests and ship it by lunch.\n\nOn Wednesday another message arrives: “Sunday is the cricket final. 50% off, up to ₹100.” The same class is opened again. Every new offer means the class that charges every customer is edited, retested and shipped again. The **open/closed principle**, the O in SOLID, is about ending that cycle.',
    },
    {
      kind: 'text',
      text: 'Here is the calculator on Monday afternoon, just after FLAT75 went in. First the two small classes it uses, `MenuItem` and `OrderItem`, as in earlier lessons.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuItem.java',
      caption: 'A dish on the menu, priced in paise.',
      code: `public class MenuItem {
    private final String name;
    private final long pricePaise;

    public MenuItem(String name, long pricePaise) {
        this.name = name;
        this.pricePaise = pricePaise;
    }

    public String getName() {
        return name;
    }

    public long getPricePaise() {
        return pricePaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'menuItem.ts',
          code: `class MenuItem {
  private readonly name: string;
  private readonly pricePaise: number;

  constructor(name: string, pricePaise: number) {
    this.name = name;
    this.pricePaise = pricePaise;
  }

  getName(): string {
    return this.name;
  }

  getPricePaise(): number {
    return this.pricePaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderItem.java',
      caption: 'One line of an order.',
      code: `public class OrderItem {
    private final MenuItem menuItem;
    private final int quantity;

    public OrderItem(MenuItem menuItem, int quantity) {
        this.menuItem = menuItem;
        this.quantity = quantity;
    }

    public long subtotalPaise() {
        return menuItem.getPricePaise() * quantity;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderItem.ts',
          code: `class OrderItem {
  private readonly menuItem: MenuItem;
  private readonly quantity: number;

  constructor(menuItem: MenuItem, quantity: number) {
    this.menuItem = menuItem;
    this.quantity = quantity;
  }

  subtotalPaise(): number {
    return this.menuItem.getPricePaise() * this.quantity;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the calculator. Each promotion has a code, and a `switch` picks the rule for that code. Java’s `switch` here is a **switch expression**: each `case` produces a value with `->`, and the result is stored in `discount`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PriceCalculator.java',
      caption: 'The problem: every promotion lives inside one switch.',
      code: `import java.util.List;

public class PriceCalculator {
    public long totalPaise(List<OrderItem> items, String promoCode) {
        long subtotal = 0;
        for (OrderItem item : items) {
            subtotal += item.subtotalPaise();
        }
        long discount = switch (promoCode) {
            case "NONE" -> 0;
            case "TENOFF" -> subtotal * 10 / 100;
            case "FLAT75" -> subtotal >= 30000 ? 7500 : 0;
            default -> throw new IllegalArgumentException("Unknown promo: " + promoCode);
        };
        return subtotal - discount;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'priceCalculator.ts',
          code: `class PriceCalculator {
  totalPaise(items: OrderItem[], promoCode: string): number {
    let subtotal = 0;
    for (const item of items) {
      subtotal += item.subtotalPaise();
    }
    let discount: number;
    switch (promoCode) {
      case 'NONE':
        discount = 0;
        break;
      case 'TENOFF':
        discount = Math.trunc((subtotal * 10) / 100);
        break;
      case 'FLAT75':
        discount = subtotal >= 30000 ? 7500 : 0;
        break;
      default:
        throw new RangeError(\`Unknown promo: \${promoCode}\`);
    }
    return subtotal - discount;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Monday’s change was a single line, `case "FLAT75"`. Small, but it went into the method that prices every order in the app. Now look at what Wednesday’s request will cost.',
    },
    {
      kind: 'list',
      items: [
        '**Every promotion edits this class.** “50% off, up to ₹100” means a new `case` inside working code that charges every customer.',
        '**Every edit risks the others.** A slip while adding the new case can break `TENOFF` in the middle of Friday’s dinner rush, so all the cases must be retested together.',
        '**The rules cannot be tested alone.** To check one promotion, you call the whole calculator with a magic string.',
        '**The switch tends to multiply.** A screen that describes each offer to the customer would need its own copy of the same list of codes.',
      ],
    },
    {
      kind: 'text',
      text: 'The goal: add a promotion by **adding** a class, without **editing** the calculator. That sounds impossible. How can code gain new behavior without being changed? You already live with the answer at home.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The wiring behind your walls',
      text: 'An electrician wired your flat once, years ago, and closed up the walls. Since then you’ve plugged in a phone charger, a mixer and a new TV. Nobody called the electrician back or broke the plaster.\n\nThat works because of the socket. It’s a fixed shape that promises power to anything with the right plug. The wiring doesn’t know what a mixer is. It only knows the socket.',
    },
    {
      kind: 'table',
      caption: 'Every part of the flat has a partner in the code.',
      columns: ['In your flat', 'In the principle', 'In the food app'],
      rows: [
        ['The wiring behind the wall', 'Code that stays **closed**: tested, trusted, not edited', '`PriceCalculator`'],
        ['The socket', 'The **extension point**: a fixed shape that new things fit', 'The `DiscountPolicy` interface'],
        ['A new device with the right plug', 'An **extension**: a new class that keeps the contract', '`FlatOff`, and Wednesday’s offer'],
        ['Deciding what to plug in where', 'Wiring up the choice, in one place', '`Promotions.forCode`'],
      ],
    },
    {
      kind: 'text',
      text: '**The wiring stays shut. New things arrive through the socket.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Open for extension', meaning: 'You can make the module do new things, such as apply a new kind of discount.' },
        { term: 'Closed for modification', meaning: 'Doing so does not require editing the module’s existing, working source code.' },
        { term: 'Extension point', meaning: 'A place in the design where new behavior plugs in, usually an interface that new classes implement.' },
        { term: 'Protected variation', meaning: 'Finding the parts likely to vary, and putting a stable interface in front of them so the variation cannot ripple outward.' },
      ],
    },
    { kind: 'heading', text: 'Where the principle comes from' },
    {
      kind: 'text',
      text: 'Bertrand Meyer named the principle in his 1988 book *Object-Oriented Software Construction*. He wanted modules that are both open and closed. A module is open if it can still be extended with new features. It is closed if it is stable and available for other modules to use. Meyer’s way to get both was inheritance: other code keeps using the original class, while a subclass adds what is new.',
    },
    {
      kind: 'text',
      text: 'In 1996, Robert C. Martin wrote the version most developers know today. He presented it as a paraphrase of Meyer: "Software entities (classes, modules, functions, etc.) should be open for extension, but closed for modification." His answer to the apparent contradiction was "Abstraction is the Key". Code that depends only on an abstract type can stay unchanged, while new classes that implement the type add new behavior.\n\nThis is sometimes called the **polymorphic** open/closed principle, because it relies on [polymorphism](lesson:polymorphism): the same call runs different code depending on the object. It is the version we use here.\n\n**New behavior should arrive as new code, not as edits to code that already works.**',
    },
    { kind: 'heading', text: 'A socket for discounts' },
    {
      kind: 'text',
      text: 'The part that keeps changing is the discount rule, so the rule goes behind an interface. Its one method takes the subtotal and returns how many paise to take off. The comment states the contract that every implementation must keep.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DiscountPolicy.java',
      caption: 'The extension point.',
      code: `public interface DiscountPolicy {
    /** Returns the paise to take off, from 0 up to subtotalPaise. */
    long discountPaise(long subtotalPaise);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'discountPolicy.ts',
          code: `interface DiscountPolicy {
  /** Returns the paise to take off, from 0 up to subtotalPaise. */
  discountPaise(subtotalPaise: number): number;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each promotion becomes a small class. The first is the plain case: no discount at all. A real object for “nothing” means the calculator never has to check for a missing policy. [Null Object](lesson:null-object) makes this a pattern of its own.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NoDiscount.java',
      caption: 'No promotion: take nothing off.',
      code: `public class NoDiscount implements DiscountPolicy {
    @Override
    public long discountPaise(long subtotalPaise) {
        return 0;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'noDiscount.ts',
          code: `class NoDiscount implements DiscountPolicy {
  discountPaise(subtotalPaise: number): number {
    return 0;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A percentage off. The constructor rejects a percentage outside 0 to 100, so a `PercentOff` object can never break the contract.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PercentOff.java',
      caption: 'A fixed percentage off.',
      code: `public class PercentOff implements DiscountPolicy {
    private final int percent;

    public PercentOff(int percent) {
        if (percent < 0 || percent > 100) {
            throw new IllegalArgumentException("percent must be 0 to 100: " + percent);
        }
        this.percent = percent;
    }

    @Override
    public long discountPaise(long subtotalPaise) {
        return subtotalPaise * percent / 100;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'percentOff.ts',
          code: `class PercentOff implements DiscountPolicy {
  private readonly percent: number;

  constructor(percent: number) {
    if (!Number.isInteger(percent) || percent < 0 || percent > 100) {
      throw new RangeError(\`percent must be 0 to 100: \${percent}\`);
    }
    this.percent = percent;
  }

  discountPaise(subtotalPaise: number): number {
    return Math.trunc((subtotalPaise * this.percent) / 100);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A flat amount off orders above a minimum. Monday’s FLAT75 becomes `new FlatOff(7500, 30000)`. `Math.min` keeps the discount from ever going over the subtotal, as the contract requires.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FlatOff.java',
      caption: 'A fixed amount off, above a minimum order.',
      code: `public class FlatOff implements DiscountPolicy {
    private final long amountPaise;
    private final long minimumPaise;

    public FlatOff(long amountPaise, long minimumPaise) {
        this.amountPaise = amountPaise;
        this.minimumPaise = minimumPaise;
    }

    @Override
    public long discountPaise(long subtotalPaise) {
        if (subtotalPaise < minimumPaise) {
            return 0;
        }
        return Math.min(amountPaise, subtotalPaise);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'flatOff.ts',
          code: `class FlatOff implements DiscountPolicy {
  private readonly amountPaise: number;
  private readonly minimumPaise: number;

  constructor(amountPaise: number, minimumPaise: number) {
    this.amountPaise = amountPaise;
    this.minimumPaise = minimumPaise;
  }

  discountPaise(subtotalPaise: number): number {
    if (subtotalPaise < this.minimumPaise) {
      return 0;
    }
    return Math.min(this.amountPaise, subtotalPaise);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the calculator takes a `DiscountPolicy` instead of a promo code. It adds up the items and asks the policy for the discount. There is no `switch`, and no promotion is named anywhere in it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PriceCalculator.java',
      caption: 'Closed for modification: it depends only on the interface.',
      code: `public class PriceCalculator {
    public long totalPaise(List<OrderItem> items, DiscountPolicy policy) {
        long subtotal = 0;
        for (OrderItem item : items) {
            subtotal += item.subtotalPaise();
        }
        return subtotal - policy.discountPaise(subtotal);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'priceCalculator.ts',
          code: `class PriceCalculator {
  totalPaise(items: OrderItem[], policy: DiscountPolicy): number {
    let subtotal = 0;
    for (const item of items) {
      subtotal += item.subtotalPaise();
    }
    return subtotal - policy.discountPaise(subtotal);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Here’s Asha’s usual dinner priced three ways: two veg burgers at ₹180 and fries at ₹120, which is ₹480 before any discount.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The same calculator, three policies.',
      code: `List<OrderItem> items = List.of(
        new OrderItem(new MenuItem("Veg Burger", 18000), 2),
        new OrderItem(new MenuItem("Fries", 12000), 1));
PriceCalculator calc = new PriceCalculator();

System.out.println(calc.totalPaise(items, new NoDiscount()));          // 48000
System.out.println(calc.totalPaise(items, new PercentOff(10)));        // 43200
System.out.println(calc.totalPaise(items, new FlatOff(7500, 30000)));  // 40500`,
      alternatives: [
        {
          language: 'ts',
          code: `const items = [
  new OrderItem(new MenuItem('Veg Burger', 18000), 2),
  new OrderItem(new MenuItem('Fries', 12000), 1),
];
const calc = new PriceCalculator();

console.log(calc.totalPaise(items, new NoDiscount())); // 48000
console.log(calc.totalPaise(items, new PercentOff(10))); // 43200
console.log(calc.totalPaise(items, new FlatOff(7500, 30000))); // 40500`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** One calculator gave three answers: 48000 paise with no offer, 43200 with 10% off, and 40500 with ₹75 off. Its code was the same for all three calls. Only the object passed in changed, and that object decided the discount.\n\nStep through the call. Watch the calculator run the same line twice and reach different code each time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One calculator, any discount',
        width: 800,
        height: 380,
        nodes: [code, calcObj, tenOffObj, flatObj],
        edges: [
          { id: 'c-k', from: 'code', to: 'calc' },
          { id: 'k-t', from: 'calc', to: 'tenoff' },
          { id: 'k-f', from: 'calc', to: 'flat' },
        ],
        steps: [
          {
            title: 'Price with 10% off',
            caption: 'Your code will price Asha’s ₹480 dinner twice with one calculator. First it passes the items and a `PercentOff(10)` object. To the calculator, the second argument is just “a `DiscountPolicy`”.',
            focus: ['code', 'calc'],
            activeEdges: ['c-k'],
            packets: [{ path: ['code', 'calc'], label: 'totalPaise(...)' }],
          },
          {
            title: 'Add up the items',
            caption: 'The calculator adds the subtotals: two burgers at 18000 paise and one fries at 12000.',
            focus: ['calc'],
            nodeState: { calc: { tone: 'busy', badge: 'subtotal 48000' } },
            inspect: [{ label: 'calc', content: '2 x 18000 = 36000\n1 x 12000 = 12000\nsubtotal  = 48000', language: 'text' }],
          },
          {
            title: 'Ask the policy',
            caption: 'The calculator runs `policy.discountPaise(subtotal)` with 48000. The object behind `policy` is a `PercentOff`, so its method runs.',
            focus: ['calc', 'tenoff'],
            activeEdges: ['k-t'],
            packets: [{ path: ['calc', 'tenoff'], label: 'discountPaise(...)' }],
          },
          {
            title: '10% of 48000',
            caption: 'The policy returns 4800 paise, which is ₹48.',
            focus: ['calc', 'tenoff'],
            activeEdges: ['k-t'],
            packets: [{ path: ['tenoff', 'calc'], label: '4800', tone: 'response' }],
            inspect: [{ label: 'tenOff', content: 'percent = 10\n48000 * 10 / 100 = 4800', language: 'text' }],
          },
          {
            title: 'Total: 43200',
            caption: 'The calculator subtracts the discount and returns 43200 paise, or ₹432.',
            focus: ['code', 'calc'],
            activeEdges: ['c-k'],
            packets: [{ path: ['calc', 'code'], label: '43200', tone: 'response' }],
          },
          {
            title: 'Price with FLAT75 instead',
            caption: 'Your code calls the same method on the same calculator, with a `FlatOff(7500, 30000)` object this time.',
            focus: ['code', 'calc'],
            activeEdges: ['c-k'],
            packets: [{ path: ['code', 'calc'], label: 'totalPaise(...)' }],
          },
          {
            title: 'The same line, different code',
            caption: 'The subtotal is 48000 again. The calculator runs the very same line, `policy.discountPaise(subtotal)`, and this time `FlatOff`’s method runs.',
            focus: ['calc', 'flat'],
            activeEdges: ['k-f'],
            packets: [{ path: ['calc', 'flat'], label: 'discountPaise(...)' }],
          },
          {
            title: '₹480 is above the minimum',
            caption: 'The order reaches the ₹300 minimum, so the policy returns 7500 paise.',
            focus: ['calc', 'flat'],
            activeEdges: ['k-f'],
            packets: [{ path: ['flat', 'calc'], label: '7500', tone: 'response' }],
            inspect: [{ label: 'flat75', content: 'amountPaise  = 7500\nminimumPaise = 30000\n48000 >= 30000, so 7500 off', language: 'text' }],
          },
          {
            title: 'Total: 40500',
            caption: 'The calculator returns 40500 paise, or ₹405. It priced two different promotions without knowing either one exists.',
            focus: ['code', 'calc'],
            activeEdges: ['c-k'],
            nodeState: { calc: { tone: 'ok', badge: 'unchanged' } },
            packets: [{ path: ['calc', 'code'], label: '40500', tone: 'response' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Wednesday’s offer, without editing anything' },
    {
      kind: 'text',
      text: 'Wednesday’s request: 50% off, but never more than ₹100. In the old design it was a new `case` in working code. Now it’s a new class, and the calculator isn’t opened at all.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CappedPercentOff.java',
      caption: 'A new promotion, added as a new class.',
      code: `public class CappedPercentOff implements DiscountPolicy {
    private final int percent;
    private final long capPaise;

    public CappedPercentOff(int percent, long capPaise) {
        if (percent < 0 || percent > 100) {
            throw new IllegalArgumentException("percent must be 0 to 100: " + percent);
        }
        this.percent = percent;
        this.capPaise = capPaise;
    }

    @Override
    public long discountPaise(long subtotalPaise) {
        return Math.min(subtotalPaise * percent / 100, capPaise);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cappedPercentOff.ts',
          code: `class CappedPercentOff implements DiscountPolicy {
  private readonly percent: number;
  private readonly capPaise: number;

  constructor(percent: number, capPaise: number) {
    if (!Number.isInteger(percent) || percent < 0 || percent > 100) {
      throw new RangeError(\`percent must be 0 to 100: \${percent}\`);
    }
    this.percent = percent;
    this.capPaise = capPaise;
  }

  discountPaise(subtotalPaise: number): number {
    return Math.min(Math.trunc((subtotalPaise * this.percent) / 100), this.capPaise);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Here is where the new class fits, and what it didn’t touch.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'New promotions plug in below the interface',
        width: 800,
        height: 520,
        nodes: [calcBox, policyIface, noneBox, percentBox, flatBox, cappedBox, promotionsBox],
        edges: [
          { id: 'calc-policy', from: 'calc', to: 'policy', relation: 'dependency', hidden: true },
          { id: 'none-policy', from: 'none', to: 'policy', relation: 'implements', hidden: true },
          { id: 'percent-policy', from: 'percent', to: 'policy', relation: 'implements', hidden: true },
          { id: 'flat-policy', from: 'flat', to: 'policy', relation: 'implements', hidden: true },
          { id: 'capped-policy', from: 'capped', to: 'policy', relation: 'implements', hidden: true },
          { id: 'promo-none', from: 'promotions', to: 'none', relation: 'dependency', hidden: true },
          { id: 'promo-percent', from: 'promotions', to: 'percent', relation: 'dependency', hidden: true },
          { id: 'promo-flat', from: 'promotions', to: 'flat', relation: 'dependency', hidden: true },
          { id: 'promo-capped', from: 'promotions', to: 'capped', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'The calculator',
            caption: '`PriceCalculator` has one method. It is the wiring behind the wall: the code we want to stop editing.',
            focus: ['calc'],
          },
          {
            title: 'It depends on the interface',
            caption: 'The dashed arrow is a dependency: the calculator receives a `DiscountPolicy` as a parameter and calls it. This is the only discount type it ever names.',
            show: ['policy', 'calc-policy'],
            focus: ['calc', 'policy'],
            activeEdges: ['calc-policy'],
          },
          {
            title: 'The first three promotions',
            caption: '`NoDiscount`, `PercentOff` and `FlatOff` implement the interface. Each line with a hollow triangle reads “implements”.',
            show: ['none', 'percent', 'flat', 'none-policy', 'percent-policy', 'flat-policy'],
            focus: ['policy', 'none', 'percent', 'flat'],
            activeEdges: ['none-policy', 'percent-policy', 'flat-policy'],
          },
          {
            title: 'Wednesday’s offer arrives',
            caption: '`CappedPercentOff` plugs in below the interface, next to the others. It is the only new code.',
            show: ['capped', 'capped-policy'],
            focus: ['policy', 'capped'],
            activeEdges: ['capped-policy'],
            nodeState: { capped: { tone: 'ok', badge: 'new' } },
          },
          {
            title: 'One place still knows them all',
            caption: 'Something must turn a code typed by a customer, such as `SAVE50`, into a policy object. That job sits in one small class, `Promotions`. Its dashed arrows show that it creates each promotion. It is the only class that names them all.',
            show: ['promotions', 'promo-none', 'promo-percent', 'promo-flat', 'promo-capped'],
            focus: ['promotions', 'none', 'percent', 'flat', 'capped'],
            activeEdges: ['promo-none', 'promo-percent', 'promo-flat', 'promo-capped'],
            nodeState: { promotions: { tone: 'warn', badge: '1 line added' } },
          },
          {
            title: 'What did not change',
            caption: 'No line points from the calculator to any promotion class, so adding one cannot reach it. The calculator and the three older promotions are untouched, and so are their tests. The only edit is one line in `Promotions`.',
            focus: ['calc', 'policy', 'none', 'percent', 'flat', 'capped', 'promotions'],
            activeEdges: ['calc-policy', 'none-policy', 'percent-policy', 'flat-policy', 'capped-policy'],
            nodeState: { calc: { badge: 'not edited' } },
            inspect: [{ label: 'Adding CappedPercentOff', content: 'new:        CappedPercentOff.java\nedited:     one line in Promotions.forCode\nuntouched:  PriceCalculator, NoDiscount,\n            PercentOff, FlatOff', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The diagram admits something. *Some* code must still know every promotion: the code that turns a promo code typed by a customer into a policy object. That knowledge now lives in one small place, where the objects are created.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Promotions.java',
      caption: 'The one place that knows every promotion code.',
      code: `public final class Promotions {
    private Promotions() {
    }

    public static DiscountPolicy forCode(String code) {
        return switch (code) {
            case "NONE" -> new NoDiscount();
            case "TENOFF" -> new PercentOff(10);
            case "FLAT75" -> new FlatOff(7500, 30000);
            case "SAVE50" -> new CappedPercentOff(50, 10000);
            default -> throw new IllegalArgumentException("Unknown promo: " + code);
        };
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'promotions.ts',
          code: `class Promotions {
  private constructor() {}

  static forCode(code: string): DiscountPolicy {
    switch (code) {
      case 'NONE':
        return new NoDiscount();
      case 'TENOFF':
        return new PercentOff(10);
      case 'FLAT75':
        return new FlatOff(7500, 30000);
      case 'SAVE50':
        return new CappedPercentOff(50, 10000);
      default:
        throw new RangeError(\`Unknown promo: \${code}\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The private constructor stops anyone from creating a `Promotions` object: the class only holds a static method. A method like this, which picks a class and creates an object of it, is often called a simple factory. [Factory Method](lesson:factory-method) compares it with the full pattern.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Pricing by promo code, through the factory.',
      code: `List<OrderItem> items = List.of(
        new OrderItem(new MenuItem("Veg Burger", 18000), 2),
        new OrderItem(new MenuItem("Fries", 12000), 1));
PriceCalculator calc = new PriceCalculator();

System.out.println(calc.totalPaise(items, Promotions.forCode("SAVE50"))); // 38000
System.out.println(calc.totalPaise(items, Promotions.forCode("TENOFF"))); // 43200`,
      alternatives: [
        {
          language: 'ts',
          code: `const items = [
  new OrderItem(new MenuItem('Veg Burger', 18000), 2),
  new OrderItem(new MenuItem('Fries', 12000), 1),
];
const calc = new PriceCalculator();

console.log(calc.totalPaise(items, Promotions.forCode('SAVE50'))); // 38000
console.log(calc.totalPaise(items, Promotions.forCode('TENOFF'))); // 43200`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** `SAVE50` took 50% of 48000 paise, which is 24000, then capped it at 10000. Asha pays 38000 paise, ₹380. `TENOFF` still gives 43200, exactly as before, because neither `PercentOff` nor the calculator was edited this week.\n\n**To add a promotion, add a class. Don’t reopen the one that charges everyone.**',
    },
    {
      kind: 'think',
      question: '`Promotions.forCode` still has a `switch` that changes for every new promotion. Doesn’t that break the principle?',
      answer: 'It moves the change, on purpose, to the cheapest place. The factory only maps a name to a constructor call. It has no pricing logic to break, and its test is one line per code. The calculator, which charges every customer, and each existing promotion stay untouched. No useful program is closed to every change, so the aim is to put the unavoidable edits where they are small and safe. If promotions were stored in a database, even this switch could become data, at the cost of more setup.',
    },
    {
      kind: 'table',
      caption: 'The two designs side by side.',
      columns: ['Question', 'Switch on a promo code', 'DiscountPolicy classes'],
      rows: [
        ['Adding a promotion', 'Edit `PriceCalculator`', 'Add one class, plus one line in the factory'],
        ['Risk to existing promotions', 'Every edit touches the method they live in', 'None: their classes are not opened'],
        ['Testing one promotion', 'Call the whole calculator with a string', 'Call `discountPaise` on one small object'],
        ['Seeing every promotion at once', 'Easy: one switch', 'Look at the factory or the interface’s implementations'],
        ['Cost', 'One class', 'An interface, a class per rule, and a factory'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Sorting in the standard libraries works this way. Java’s `List.sort` takes a `Comparator` that decides the order, and JavaScript’s `Array.prototype.sort` takes a compare function. The sorting code never changes. To sort orders by total, by time or by restaurant, you pass a different comparator. ([List.sort](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html), [Array.prototype.sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)).',
    },
    { kind: 'heading', text: 'Protected variation' },
    {
      kind: 'text',
      text: 'In a 2001 column, Craig Larman connected the principle to an idea from Alistair Cockburn called **Protected Variation**. Larman sums it up in one line: "Identify points of predicted variation and create a stable interface around them."\n\nThat sentence says *where* to put the sockets. `DiscountPolicy` exists because promotions were predicted to vary, and they did, twice in one week. Larman also notes that Parnas’s information hiding, from 1972, is the same idea in older words: hide the decisions that are likely to change behind a module boundary.',
    },
    { kind: 'heading', text: 'Don’t predict every change' },
    {
      kind: 'text',
      text: 'Martin was clear about the limits in his 1996 article: "It should be clear that no significant program can be 100% closed." For any design, some change will force an edit. So, in his words, "Since closure cannot be complete, it must be strategic." You choose which kinds of change to close against, based on what you expect.\n\nBack in your flat, the day comes when you buy an air conditioner. Its big plug doesn’t fit any socket you have, so the electrician comes back, once, to fit a bigger one. The wiring was closed against small devices, not against every device.',
    },
    {
      kind: 'text',
      text: 'On Friday, marketing sends a request the discount socket doesn’t fit: ₹150 off a customer’s **first** order. `discountPaise(subtotalPaise)` only sees a number. It cannot know whose order it is.',
    },
    {
      kind: 'list',
      items: [
        '**Decide at creation.** The code that picks the policy already knows the customer. For a first order it can return `new FlatOff(15000, 0)`. No interface changes.',
        '**Widen the contract.** If many promotions start needing customer or order details, change the method to take an order context. That edits the interface and every implementation, once: the electrician’s visit.',
        '**Don’t guess ahead.** Adding a customer parameter on day one “just in case” would have cost every promotion an unused argument for months.',
      ],
    },
    {
      kind: 'text',
      text: 'Larman describes the two common mistakes: "Novice developers tend toward brittle designs, and intermediates tend toward overly fancy and flexible generalized ones (in ways that never get used)." A practical rule: write the simple version first. When the second or third variation of the same thing actually arrives, that is the evidence that an extension point will pay off. [DRY, KISS, YAGNI](lesson:dry-kiss-yagni) returns to this.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Bug fixes are not extensions',
      text: 'Closed for modification does not mean “never edit”. If `FlatOff` has a bug, fix it in place. The principle is about adding *new* behavior, such as a new promotion, without reopening code that already works.',
    },
  ],
  takeaways: [
    'Software should be **open for extension and closed for modification**: new behavior arrives as new code, not as edits to code that already works.',
    'Bertrand Meyer named the principle in 1988 using inheritance; Robert C. Martin’s 1996 version uses abstraction and polymorphism.',
    'Put an interface such as `DiscountPolicy` where you expect variation, like a socket in the wall. New rules become new classes, and the code that uses them stays unchanged.',
    'Some code must still know every option. Keep that knowledge in one small place where objects are created.',
    'No design is closed to every change. Close against the changes you actually expect, and add extension points when real variations arrive.',
  ],
  explainIt:
    'The open/closed principle says software should be open for extension but closed for modification: new behavior comes from new code, not from edits to code that already works. Bertrand Meyer named it in 1988, and Robert C. Martin’s 1996 version, the one most people use, achieves it with abstraction and polymorphism. In a food delivery app, instead of a switch over promo codes inside the price calculator, I would define a `DiscountPolicy` interface with implementations such as `PercentOff` and `FlatOff`. A new offer like “50% off, up to ₹100” is then one new class plus one line in the factory, and the calculator is not touched. No design is closed against every change, so I add extension points where real variation shows up, not everywhere in advance.',
  references: [
    {
      title: 'The Open-Closed Principle',
      url: 'https://www.cs.utexas.edu/~downing/papers/OCP-1996.pdf',
      source: 'Robert C. Martin, The C++ Report (1996)',
      note: 'The article that made the principle widely known, including the section on strategic closure. Examples in C++.',
    },
    {
      title: 'The Open Closed Principle',
      url: 'https://blog.cleancoder.com/uncle-bob/2014/05/12/TheOpenClosedPrinciple.html',
      source: 'Robert C. Martin, The Clean Code Blog (2014)',
      note: 'A short follow-up that quotes Meyer’s original definition and connects the principle to plugin architectures.',
    },
    {
      title: 'Protected Variation: The Importance of Being Closed',
      url: 'https://martinfowler.com/ieeeSoftware/protectedVariation.pdf',
      source: 'Craig Larman, IEEE Software (2001)',
      note: 'Links the principle to Protected Variations and information hiding, and warns against speculative flexibility.',
    },
  ],
});
