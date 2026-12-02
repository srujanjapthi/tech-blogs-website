import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the structure, with role names ---------- */

const FEE = '+ feePaise(km: int): long';

const cCheckout: DiagramNode = {
  id: 'checkout',
  label: 'Checkout',
  kind: 'class',
  x: 205,
  y: 110,
  members: ['- feePolicy: DeliveryFeePolicy', '---', '+ totalPaise(subtotalPaise: long, km: int): long', '+ setFeePolicy(feePolicy: DeliveryFeePolicy): void'],
  info: '**Checkout** adds the delivery fee to the food total. It holds one `DeliveryFeePolicy` and asks it for the fee. In the pattern’s vocabulary, this is the **Context**.',
};

const cPolicy: DiagramNode = {
  id: 'policy',
  label: 'DeliveryFeePolicy',
  kind: 'class',
  stereotype: 'interface',
  x: 600,
  y: 110,
  members: [FEE],
  hidden: true,
  info: '**DeliveryFeePolicy**: the common interface for every way of pricing delivery. In the pattern’s vocabulary, this is the **Strategy**.',
};

const cFlat: DiagramNode = {
  id: 'flat',
  label: 'FlatFee',
  kind: 'class',
  x: 470,
  y: 320,
  members: ['- amountPaise: long', '---', FEE],
  hidden: true,
  info: '**FlatFee** charges the same amount for any distance. One **ConcreteStrategy**.',
};

const cDistance: DiagramNode = {
  id: 'distance',
  label: 'DistanceFee',
  kind: 'class',
  x: 700,
  y: 320,
  members: ['- basePaise: long', '- perKmPaise: long', '---', FEE],
  hidden: true,
  info: '**DistanceFee** charges a base amount plus an amount per kilometer. Another **ConcreteStrategy**.',
};

/* ---------- Diagram 2: the same call, two strategies ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 95,
  y: 200,
  w: 150,
  info: 'The code that runs checkout for a ₹350 order delivered 6 km away.',
};

const rCheckout: DiagramNode = {
  id: 'checkout',
  label: 'checkout: Checkout',
  kind: 'object',
  x: 360,
  y: 200,
  w: 195,
  info: 'One `Checkout` object. Its `feePolicy` field holds whichever policy it was last given.',
};

const rFlat: DiagramNode = {
  id: 'flat',
  label: 'flat: FlatFee',
  kind: 'object',
  x: 650,
  y: 90,
  w: 165,
  info: 'A flat fee of ₹35, stored as 3500 paise.',
};

const rDistance: DiagramNode = {
  id: 'distance',
  label: 'distance: DistanceFee',
  kind: 'object',
  x: 650,
  y: 310,
  w: 220,
  hidden: true,
  info: '₹20 plus ₹5 per kilometer, stored as 2000 and 500 paise.',
};

const lessonLink = (title: string, slug: string) => `[${title}](lesson:${slug})`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Rohan opens a pull request at 6 pm. It adds a rain surcharge to the delivery fee, which makes the `switch` inside `Checkout` one case longer. Twenty minutes later, Meera leaves a one-line review: "Make it a Strategy."\n\nRohan knows exactly what she means. Each fee rule goes into its own small class behind one interface, and `Checkout` holds whichever rule applies today. Four words carried a whole design: the classes, how they connect, and what it costs. Without that shared word, the same review would have been a long comment, a call and a whiteboard sketch.',
    },
    {
      kind: 'text',
      text: 'That word is a **design pattern**: a name for a well-understood solution to a design problem that keeps coming back. Let’s build the design behind Meera’s four words, then meet all 23 classic names.',
    },
    { kind: 'heading', text: 'The design behind four words' },
    {
      kind: 'text',
      text: 'Start where Rohan started. The food app’s checkout adds a delivery fee to the food total. Some days the fee is flat. In some cities it depends on distance. The first version picks the rule with a `switch` on a string. Amounts are in paise, so a ₹35 fee is `3500`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Checkout.java',
      caption: 'The problem: every fee rule lives inside Checkout.',
      code: `public class Checkout {
    private final String feeMode;

    public Checkout(String feeMode) {
        this.feeMode = feeMode;
    }

    public long totalPaise(long subtotalPaise, int km) {
        long fee = switch (feeMode) {
            case "FLAT" -> 3500;
            case "DISTANCE" -> 2000 + 500L * km;
            default -> throw new IllegalArgumentException("Unknown fee mode: " + feeMode);
        };
        return subtotalPaise + fee;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkout.ts',
          code: `class Checkout {
  private readonly feeMode: string;

  constructor(feeMode: string) {
    this.feeMode = feeMode;
  }

  totalPaise(subtotalPaise: number, km: number): number {
    let fee: number;
    switch (this.feeMode) {
      case 'FLAT':
        fee = 3500;
        break;
      case 'DISTANCE':
        fee = 2000 + 500 * km;
        break;
      default:
        throw new RangeError(\`Unknown fee mode: \${this.feeMode}\`);
    }
    return subtotalPaise + fee;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'You know the problems from [Open/closed](lesson:open-closed). Every new rule, such as a rain surcharge or free delivery over ₹500, means editing `Checkout`, and no rule can be tested on its own. The fix uses tools from earlier lessons. Put the varying part behind an interface, and give `Checkout` an object that implements it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryFeePolicy.java',
      caption: 'The common interface for every fee rule.',
      code: `public interface DeliveryFeePolicy {
    long feePaise(int km);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deliveryFeePolicy.ts',
          code: `interface DeliveryFeePolicy {
  feePaise(km: number): number;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each rule becomes a small class. The flat fee ignores the distance.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FlatFee.java',
      caption: 'One rule: the same fee for any distance.',
      code: `public class FlatFee implements DeliveryFeePolicy {
    private final long amountPaise;

    public FlatFee(long amountPaise) {
        this.amountPaise = amountPaise;
    }

    @Override
    public long feePaise(int km) {
        return amountPaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'flatFee.ts',
          code: `class FlatFee implements DeliveryFeePolicy {
  private readonly amountPaise: number;

  constructor(amountPaise: number) {
    this.amountPaise = amountPaise;
  }

  feePaise(_km: number): number {
    return this.amountPaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The distance fee charges a base amount plus a price for every kilometer.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DistanceFee.java',
      caption: 'Another rule: a base fee plus a price per kilometer.',
      code: `public class DistanceFee implements DeliveryFeePolicy {
    private final long basePaise;
    private final long perKmPaise;

    public DistanceFee(long basePaise, long perKmPaise) {
        this.basePaise = basePaise;
        this.perKmPaise = perKmPaise;
    }

    @Override
    public long feePaise(int km) {
        return basePaise + perKmPaise * km;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'distanceFee.ts',
          code: `class DistanceFee implements DeliveryFeePolicy {
  private readonly basePaise: number;
  private readonly perKmPaise: number;

  constructor(basePaise: number, perKmPaise: number) {
    this.basePaise = basePaise;
    this.perKmPaise = perKmPaise;
  }

  feePaise(km: number): number {
    return this.basePaise + this.perKmPaise * km;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Checkout` now holds a policy and asks it for the fee. A setter lets the app switch policies while it runs, for example when it starts raining.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Checkout.java',
      caption: 'Checkout after the change: it knows only the interface.',
      code: `import java.util.Objects;

public class Checkout {
    private DeliveryFeePolicy feePolicy;

    public Checkout(DeliveryFeePolicy feePolicy) {
        this.feePolicy = Objects.requireNonNull(feePolicy);
    }

    public void setFeePolicy(DeliveryFeePolicy feePolicy) {
        this.feePolicy = Objects.requireNonNull(feePolicy);
    }

    public long totalPaise(long subtotalPaise, int km) {
        return subtotalPaise + feePolicy.feePaise(km);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkout.ts',
          code: `class Checkout {
  private feePolicy: DeliveryFeePolicy;

  constructor(feePolicy: DeliveryFeePolicy) {
    this.feePolicy = feePolicy;
  }

  setFeePolicy(feePolicy: DeliveryFeePolicy): void {
    this.feePolicy = feePolicy;
  }

  totalPaise(subtotalPaise: number, km: number): number {
    return subtotalPaise + this.feePolicy.feePaise(km);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look at `totalPaise` now: one line, no `switch`, and no idea which rule sits behind the field. Here is the same design as a class diagram, with a badge naming each box’s role.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The structure, with the role each class plays',
        width: 800,
        height: 400,
        nodes: [cCheckout, cPolicy, cFlat, cDistance],
        edges: [
          { id: 'checkout-policy', from: 'checkout', to: 'policy', relation: 'association', toLabel: '1', hidden: true },
          { id: 'flat-policy', from: 'flat', to: 'policy', relation: 'implements', hidden: true },
          { id: 'distance-policy', from: 'distance', to: 'policy', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'The class that needs a varying rule',
            caption: '`Checkout` needs a delivery fee, and the way to compute it varies. In pattern terms, this class is the **Context**: the one that uses the varying behavior.',
            focus: ['checkout'],
            nodeState: { checkout: { badge: 'Context' } },
          },
          {
            title: 'An interface for the rule',
            caption: '`DeliveryFeePolicy` declares one method, `feePaise(km)`. This is the **Strategy** role: the common interface for every version of the rule.',
            show: ['policy'],
            focus: ['policy'],
            nodeState: { policy: { badge: 'Strategy' } },
          },
          {
            title: 'The context holds one strategy',
            caption: 'The arrow is an association: `Checkout` keeps exactly one policy in its `feePolicy` field and calls it for every total.',
            show: ['checkout-policy'],
            focus: ['checkout', 'policy'],
            activeEdges: ['checkout-policy'],
          },
          {
            title: 'One version of the rule',
            caption: '`FlatFee` implements the interface. In pattern terms it is a **ConcreteStrategy**.',
            show: ['flat', 'flat-policy'],
            focus: ['flat', 'policy'],
            activeEdges: ['flat-policy'],
            nodeState: { flat: { badge: 'ConcreteStrategy' } },
          },
          {
            title: 'Another version',
            caption: '`DistanceFee` is a second ConcreteStrategy. Rohan’s rain surcharge would be a third class, and `Checkout` would not change.',
            show: ['distance', 'distance-policy'],
            focus: ['distance', 'policy'],
            activeEdges: ['distance-policy'],
            nodeState: { distance: { badge: 'ConcreteStrategy' } },
          },
          {
            title: 'Swapping at run time',
            caption: '`setFeePolicy` replaces the object in the field. The next total uses the new rule, with no `if` in `Checkout`.',
            focus: ['checkout', 'policy', 'flat', 'distance'],
            activeEdges: ['checkout-policy', 'flat-policy', 'distance-policy'],
          },
          {
            title: 'This shape has a name',
            caption: 'This is the design behind Meera’s review: the **Strategy** pattern. "Make it a Strategy" tells another developer this whole diagram in four words.',
            focus: ['checkout', 'policy', 'flat', 'distance'],
            activeEdges: ['checkout-policy', 'flat-policy', 'distance-policy'],
            inspect: [
              {
                label: 'Roles and classes',
                content: 'Context           Checkout\nStrategy          DeliveryFeePolicy\nConcreteStrategy  FlatFee, DistanceFee',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Here it is in use, on a ₹350 order delivered 6 km away. The last rule is a **lambda**: a short function written inline. Java accepts one wherever an interface with a single abstract method is expected, so a one-off rule needs no class. TypeScript gets the same effect with an object that has a `feePaise` method.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'One checkout, three fee rules.',
      code: `Checkout checkout = new Checkout(new FlatFee(3500));
System.out.println(checkout.totalPaise(35000, 6));

checkout.setFeePolicy(new DistanceFee(2000, 500));
System.out.println(checkout.totalPaise(35000, 6));

checkout.setFeePolicy(km -> 0); // free-delivery promotion
System.out.println(checkout.totalPaise(35000, 6));
// 38500
// 40000
// 35000`,
      alternatives: [
        {
          language: 'ts',
          code: `const checkout = new Checkout(new FlatFee(3500));
console.log(checkout.totalPaise(35000, 6));

checkout.setFeePolicy(new DistanceFee(2000, 500));
console.log(checkout.totalPaise(35000, 6));

checkout.setFeePolicy({ feePaise: () => 0 }); // free-delivery promotion
console.log(checkout.totalPaise(35000, 6));
// 38500
// 40000
// 35000`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** One `Checkout` priced the same order three ways: ₹385 flat, ₹400 by distance (₹20 plus 6 km at ₹5), and ₹350 during the promotion. Only the object in its field changed. Here is the swap, one call at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same call, two different strategies',
        width: 800,
        height: 370,
        nodes: [rCode, rCheckout, rFlat, rDistance],
        edges: [
          { id: 'c-ch', from: 'code', to: 'checkout' },
          { id: 'ch-flat', from: 'checkout', to: 'flat' },
          { id: 'ch-dist', from: 'checkout', to: 'distance', hidden: true },
        ],
        steps: [
          {
            title: 'Checkout starts with a flat fee',
            caption: 'The checkout object holds a `FlatFee` in its `feePolicy` field. We will price the same order twice and swap the fee rule in between.',
            focus: ['checkout', 'flat'],
            inspect: [{ label: 'checkout', content: 'feePolicy -> flat (FlatFee, 3500)', language: 'text' }],
          },
          {
            title: 'Ask for a total',
            caption: 'Your code asks for the total of a ₹350 order, 35000 paise, delivered 6 km away.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-ch'],
            packets: [{ path: ['code', 'checkout'], label: 'totalPaise(…, 6)' }],
          },
          {
            title: 'Checkout asks its strategy',
            caption: '`Checkout` calls `feePolicy.feePaise(6)`. It does not know which class is behind the field.',
            focus: ['checkout', 'flat'],
            activeEdges: ['ch-flat'],
            packets: [{ path: ['checkout', 'flat'], label: 'feePaise(6)' }],
          },
          {
            title: 'The flat fee answers',
            caption: 'A flat fee ignores the distance and returns 3500 paise, which is ₹35.',
            focus: ['checkout', 'flat'],
            activeEdges: ['ch-flat'],
            packets: [{ path: ['flat', 'checkout'], label: '3500', tone: 'response' }],
          },
          {
            title: 'The total comes back',
            caption: '35000 for the food plus 3500 for delivery: 38500 paise, or ₹385.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-ch'],
            packets: [{ path: ['checkout', 'code'], label: '38500', tone: 'response' }],
          },
          {
            title: 'It starts raining: swap the strategy',
            caption: 'Your code passes a new `DistanceFee` to `setFeePolicy`. Only the field changes: it now points at the distance policy, and the flat fee is no longer used. No method in `Checkout` changes.',
            show: ['distance', 'ch-dist'],
            hide: ['ch-flat'],
            focus: ['code', 'checkout', 'distance'],
            activeEdges: ['c-ch'],
            packets: [{ path: ['code', 'checkout'], label: 'setFeePolicy(…)' }],
            inspect: [{ label: 'checkout', content: 'feePolicy -> distance (DistanceFee, 2000 + 500/km)', language: 'text' }],
          },
          {
            title: 'The same request again',
            caption: 'Your code asks for the same total as before.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-ch'],
            packets: [{ path: ['code', 'checkout'], label: 'totalPaise(…, 6)' }],
          },
          {
            title: 'The same line reaches a different object',
            caption: '`Checkout` runs the very same line, `feePolicy.feePaise(6)`. This time the field holds the distance policy.',
            focus: ['checkout', 'distance'],
            activeEdges: ['ch-dist'],
            packets: [{ path: ['checkout', 'distance'], label: 'feePaise(6)' }],
          },
          {
            title: 'The distance fee answers',
            caption: '2000 plus 6 times 500 is 5000 paise, which is ₹50.',
            focus: ['checkout', 'distance'],
            activeEdges: ['ch-dist'],
            packets: [{ path: ['distance', 'checkout'], label: '5000', tone: 'response' }],
          },
          {
            title: 'A different total',
            caption: '35000 plus 5000: 40000 paise, or ₹400. Same `Checkout` class, same method, different behavior, chosen by the object it holds.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-ch'],
            packets: [{ path: ['checkout', 'code'], label: '40000', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Nothing here was new: an interface, small classes and a field. The pattern is how they fit together, plus a name. **A pattern is a design you could have invented, with a name everyone already knows.**',
    },
    { kind: 'heading', text: 'What a pattern is, exactly' },
    {
      kind: 'text',
      text: 'The *Design Patterns* book says a pattern has four essential elements:',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**A name**, so developers can talk about the design in a word or two.',
        '**A problem**: the situation where the pattern applies, sometimes with conditions that must hold first.',
        '**A solution**: the classes, their roles and how they work together. It is a template, not finished code, because it must fit many different programs.',
        '**Consequences**: the benefits and the costs. Strategy, for example, adds a class per rule and makes the caller choose a rule.',
      ],
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The yorker',
      text: 'Last over, and the batter is swinging at everything. The captain says one word to the bowler: "yorker". The plan is clear: full and straight, at the batter’s toes, so the batter cannot get under the ball. So is the risk: miss the length a little, and it becomes a full toss that can go for six.\n\nThe word does not bowl the ball, and each bowler delivers it their own way. But one word carried the situation, the plan and its cost.',
    },
    {
      kind: 'table',
      caption: 'The four elements, at the match and in Rohan’s pull request.',
      columns: ['In cricket', 'In a pattern', 'In the pull request'],
      rows: [
        ['The word "yorker"', 'The **name**', '"Strategy"'],
        ['Last over, a batter swinging', 'The **problem**', 'Fee rules that keep changing'],
        ['Full and straight, at the toes', 'The **solution**, adapted each time', 'An interface, one class per rule'],
        ['A small miss becomes a full toss', 'The **consequences**', 'One more class per rule'],
      ],
    },
    {
      kind: 'text',
      text: 'A pattern is not an algorithm, either. An algorithm is an exact sequence of steps, such as binary search. Refactoring.Guru compares an algorithm to a cooking recipe and a pattern to a blueprint: you see the result and its parts, but you decide how to build it. **You follow an algorithm. You adapt a pattern.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Design pattern', meaning: 'A name for a recurring design problem, the core of its solution and its trade-offs. You adapt it; it is not a library you install.' },
        { term: 'Intent', meaning: 'One or two sentences that say what problem a pattern solves and how.' },
        { term: 'Participants', meaning: 'The roles in a pattern, like the "Context" and "Strategy" badges above, each played by a class or interface.' },
        { term: 'Consequences', meaning: 'What you gain and what you pay when you apply a pattern.' },
        { term: 'Gang of Four (GoF)', meaning: 'The four authors of *Design Patterns* (1994), whose 23 patterns became the classic list.' },
      ],
    },
    { kind: 'heading', text: 'Why the names save hours' },
    {
      kind: 'text',
      text: 'Refactoring.Guru puts the payoff plainly: "Design patterns define a common language that you and your teammates can use to communicate more efficiently." You feel it in three places.',
    },
    {
      kind: 'list',
      items: [
        '**Reviews.** "Make it a Strategy" or "put a facade in front of payments" replaces a page of explanation, and both people picture the same classes.',
        '**Reading code.** A class named `PaymentGatewayAdapter` or `HttpRequest.Builder` tells you its job before you read a line. Refactoring.Guru lists Java’s `Comparator` as a Strategy: `Collections.sort` asks the comparator you pass which of two items comes first.',
        '**Interviews.** Design rounds often ask which pattern fits a problem, and why. Knowing the costs makes the answer convincing.',
      ],
    },
    {
      kind: 'text',
      text: '**A pattern name is a whole design that fits in one sentence.**',
    },
    { kind: 'heading', text: 'Where patterns come from' },
    {
      kind: 'text',
      text: 'The idea started in architecture, not software. In 1977, Christopher Alexander and his co-authors published *A Pattern Language*, a catalog of named solutions for designing towns and buildings.\n\nSoftware developers borrowed the idea. In 1994, Erich Gamma, Richard Helm, Ralph Johnson and John Vlissides published *Design Patterns: Elements of Reusable Object-Oriented Software*. The book described 23 patterns, with examples in C++ and Smalltalk. Its long title led people to call it "the book by the Gang of Four", and then simply the GoF book.',
    },
    {
      kind: 'text',
      text: 'The book also states two principles that run through most of its patterns. You have met both already: "Program to an interface, not an implementation" in [Abstraction and interfaces](lesson:abstraction-and-interfaces), and favor object composition over class inheritance in [Composition over inheritance](lesson:composition-over-inheritance). Strategy uses both. `Checkout` talks to an interface, and it gets its behavior from an object it holds, not from a subclass.',
    },
    { kind: 'heading', text: 'The three families' },
    {
      kind: 'text',
      text: 'The GoF book groups its 23 patterns by purpose into three families. This course teaches all 23, one lesson each, in this module and the next two. By the end of the course, each name will bring a picture to mind.',
    },
    {
      kind: 'table',
      caption: '**Creational patterns** (5): ways to create objects that keep the calling code flexible.',
      columns: ['Pattern', 'In one line'],
      rows: [
        [lessonLink('Singleton', 'singleton'), 'One shared instance of a class, reachable from anywhere.'],
        [lessonLink('Factory Method', 'factory-method'), 'Let subclasses decide which class to create, so the calling code does not depend on the concrete class.'],
        [lessonLink('Abstract Factory', 'abstract-factory'), 'Create whole families of related objects that are made to work together.'],
        [lessonLink('Builder', 'builder'), 'Build a complex object step by step instead of through a huge constructor.'],
        [lessonLink('Prototype', 'prototype'), 'Create new objects by copying an existing one.'],
      ],
    },
    {
      kind: 'table',
      caption: '**Structural patterns** (7): ways to put classes and objects together into larger structures.',
      columns: ['Pattern', 'In one line'],
      rows: [
        [lessonLink('Adapter', 'adapter'), 'Make a class with the wrong interface fit the interface your code expects.'],
        [lessonLink('Decorator', 'decorator'), 'Add behavior to an object by wrapping it, without changing its class.'],
        [lessonLink('Facade', 'facade'), 'One simple entry point in front of a complicated set of classes.'],
        [lessonLink('Proxy', 'proxy'), 'A stand-in object that controls access to the real one.'],
        [lessonLink('Composite', 'composite'), 'Treat a single object and a group of objects the same way, as a tree.'],
        [lessonLink('Bridge', 'bridge'), 'Split one large class tree into two that can change separately.'],
        [lessonLink('Flyweight', 'flyweight'), 'Save memory by sharing the parts that many objects have in common.'],
      ],
    },
    {
      kind: 'table',
      caption: '**Behavioral patterns** (11): ways for objects to share work and communicate.',
      columns: ['Pattern', 'In one line'],
      rows: [
        [lessonLink('Strategy', 'strategy'), 'Swap one algorithm for another behind a common interface.'],
        [lessonLink('Observer', 'observer'), 'Let many objects react when one object changes, without it knowing who they are.'],
        [lessonLink('Command', 'command'), 'Turn a request into an object, so it can be queued, logged and undone.'],
        [lessonLink('State', 'state'), 'Let an object change its behavior when its internal state changes.'],
        [lessonLink('Template Method', 'template-method'), 'Fix the steps of an algorithm in a base class and let subclasses fill in some of them.'],
        [lessonLink('Iterator', 'iterator'), 'Walk through a collection without knowing how it is stored.'],
        [lessonLink('Chain of Responsibility', 'chain-of-responsibility'), 'Pass a request along a chain of handlers until one of them deals with it.'],
        [lessonLink('Mediator', 'mediator'), 'Make objects talk through one middle object instead of directly to each other.'],
        [lessonLink('Memento', 'memento'), 'Save and restore an object’s earlier state without exposing its insides.'],
        [lessonLink('Visitor', 'visitor'), 'Add new operations to a set of classes without changing those classes.'],
        [lessonLink('Interpreter', 'interpreter'), 'Represent the rules of a small language as classes, and evaluate sentences in it.'],
      ],
    },
    {
      kind: 'text',
      text: 'The tables follow the order of this course, which starts with the patterns you will use most. The GoF book lists them alphabetically within each family.',
    },
    { kind: 'heading', text: 'Patterns beyond the classic 23' },
    {
      kind: 'text',
      text: 'The GoF list was never meant to be complete. Patterns exist at every scale:',
    },
    {
      kind: 'list',
      items: [
        '**Idioms** are small patterns tied to one language, such as Java’s try-with-resources for closing files.',
        '**Other design patterns** are not in the GoF list. A few are older than the book, such as MVC, and many are newer. Module 8 covers four you will meet often: [Null Object](lesson:null-object), [Repository](lesson:repository-pattern), [Layered architecture and MVC](lesson:layered-architecture-and-mvc) and [Object Pool](lesson:object-pool). Martin Fowler’s *Patterns of Enterprise Application Architecture* catalogs many more for business applications, Repository among them.',
        '**Concurrency patterns**, such as producer-consumer queues and thread pools, are covered in [Concurrency patterns](lesson:concurrency-patterns).',
        '**Architectural patterns** shape whole systems, such as microservices, sagas and circuit breakers. The System Design course covers them, for example in [Circuit breakers and bulkheads](lesson:system-design/circuit-breakers-and-bulkheads).',
      ],
    },
    { kind: 'heading', text: 'How each pattern lesson works' },
    {
      kind: 'text',
      text: 'The GoF book describes every pattern with the same sections, so readers always know where to look. This course does the same. From [Singleton](lesson:singleton) to [Interpreter](lesson:interpreter), every pattern lesson has these parts, in this order:',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Intent**: what the pattern is for, in one or two sentences.',
        '**The problem, in code**: a small design that hurts without the pattern, so you feel the need first.',
        '**Structure**: a UML class diagram, built up one class at a time, with each role named.',
        '**At run time**: an object diagram that steps through the calls, one call or return per step.',
        '**Code**: complete Java with a TypeScript tab, one class per block, ending with a demo and its real output.',
        '**When to use it, and when not**: the consequences, including the cost.',
        '**In real libraries**: where the JDK or well-known frameworks use it, checked against their documentation.',
        '**Related patterns**: look-alikes and common partners, and how to tell them apart.',
      ],
    },
    {
      kind: 'text',
      text: 'You have already walked most of this path: Rohan’s `switch` was the problem in code, the badged class diagram was the structure, and the fee swap was the run time. Each part matches a section of the GoF book:',
    },
    {
      kind: 'table',
      caption: 'How the course’s parts map to the sections of a GoF pattern description.',
      columns: ['In this course', 'GoF section'],
      rows: [
        ['Intent', 'Intent'],
        ['The problem, in code', 'Motivation'],
        ['Structure', 'Structure, Participants'],
        ['At run time', 'Collaborations'],
        ['Code', 'Implementation, Sample Code'],
        ['When to use it, and when not', 'Applicability, Consequences'],
        ['In real libraries', 'Known Uses'],
        ['Related patterns', 'Related Patterns'],
      ],
    },
    {
      kind: 'think',
      question: 'Is every interface with several implementations the Strategy pattern?',
      answer: 'No. A pattern is defined by its intent, not only by its class diagram. State, Strategy and Bridge can all be drawn as "a class holding an interface, with several implementations". Strategy is about choosing an algorithm. State is about an object whose behavior changes as its state changes, often with the states choosing the next state. Bridge is about letting two dimensions of a class tree vary separately. To name a pattern, ask what problem the design solves. [Choosing the right pattern](lesson:choosing-the-right-pattern) compares the look-alikes side by side.',
    },
    { kind: 'heading', text: 'When not to use a pattern' },
    {
      kind: 'text',
      text: 'Patterns have a well-known failure mode: using them because you know them. Refactoring.Guru lists it among the common criticisms, quoting the saying "If all you have is a hammer, everything looks like a nail." A developer who has just learned 23 patterns may see a place for each of them in the next feature.\n\nEvery pattern adds classes and indirection. If the food app will only ever have one flat delivery fee, a constant is the right design. A `DeliveryFeePolicy` interface, a factory to choose the policy and a singleton registry would be three patterns solving a problem that does not exist. That is the [YAGNI](lesson:dry-kiss-yagni) rule again.',
    },
    {
      kind: 'list',
      items: [
        '**Start from the problem.** Write the simple version first. Reach for a pattern when you feel its pain, as Rohan did when his `switch` grew a third case.',
        '**Let the language help.** Some patterns shrink in modern languages. A strategy can be a lambda in Java or a plain function in TypeScript, as the free-delivery rule showed.',
        '**Use the names to communicate.** Even when you write the code differently, saying "this is basically an adapter" helps a reviewer understand it in seconds.',
      ],
    },
    {
      kind: 'text',
      text: '**Reach for a pattern when you feel its problem, not when you learn its name.**',
    },
  ],
  takeaways: [
    'A **design pattern** is a named solution to a recurring design problem, described by its problem, its solution and its consequences.',
    'The names are a shared vocabulary: "make it a Strategy" carries a whole design in four words.',
    'The 1994 *Design Patterns* book by the **Gang of Four** described 23 patterns in three families: 5 creational, 7 structural and 11 behavioral.',
    'Patterns are defined by **intent**. Several look alike as class diagrams but solve different problems.',
    'Every pattern lesson in this course follows one shape: intent, problem in code, structure, run time, code, when to use and not, real libraries, related patterns.',
    'Use a pattern when its problem is really present. Otherwise it adds classes and indirection for nothing.',
  ],
  explainIt:
    'A design pattern is a named, reusable solution to a problem that keeps coming up in software design, described by the problem, the shape of the solution and its trade-offs. The classic catalog is the 1994 *Design Patterns* book by Gamma, Helm, Johnson and Vlissides, the Gang of Four, with 23 patterns. They fall into three families: creational patterns for creating objects, structural patterns for composing them and behavioral patterns for how they share work. For example, giving a checkout a delivery fee policy interface with flat and distance-based implementations is the Strategy pattern. The main value is a shared vocabulary: a review saying "make it a Strategy" carries a whole design. I apply a pattern only when its problem is actually present, because every pattern adds classes and indirection.',
  references: [
    {
      title: 'What’s a design pattern?',
      url: 'https://refactoring.guru/design-patterns/what-is-pattern',
      source: 'Refactoring.Guru',
      note: 'A short, illustrated introduction to patterns and how they are described.',
    },
    {
      title: 'Why should I learn patterns?',
      url: 'https://refactoring.guru/design-patterns/why-learn-patterns',
      source: 'Refactoring.Guru',
      note: 'Two reasons in one page: a toolkit of tested solutions, and a common language for a team.',
    },
    {
      title: 'History of patterns',
      url: 'https://refactoring.guru/design-patterns/history',
      source: 'Refactoring.Guru',
      note: 'From Christopher Alexander’s architecture patterns to the Gang of Four book.',
    },
    {
      title: 'Classification of patterns',
      url: 'https://refactoring.guru/design-patterns/classification',
      source: 'Refactoring.Guru',
      note: 'The three families, and patterns at the level of idioms and architecture.',
    },
    {
      title: 'Criticism of patterns',
      url: 'https://refactoring.guru/design-patterns/criticism',
      source: 'Refactoring.Guru',
      note: 'The common arguments against patterns, worth reading before applying one.',
    },
    {
      title: 'Catalog of Patterns of Enterprise Application Architecture',
      url: 'https://martinfowler.com/eaaCatalog/',
      source: 'Martin Fowler',
      note: 'Patterns beyond the GoF list, for business applications: Repository, Unit of Work and more.',
    },
  ],
});
