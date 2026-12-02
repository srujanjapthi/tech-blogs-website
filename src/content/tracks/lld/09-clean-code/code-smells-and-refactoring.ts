import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, refactoring by refactoring ---------- */

const SUMMARY_X = 400;
const SUMMARY_Y = 92;

const summaryBefore: DiagramNode = {
  id: 'sum-before',
  label: 'OrderSummary',
  kind: 'class',
  x: SUMMARY_X,
  y: SUMMARY_Y,
  members: ['+ summarize(lines, paymentType, street, city, postalCode): String', '- paymentLabel(paymentType: String): String'],
  info: 'The starting point. One long method with five parameters does every job, and a second method repeats its switch on the payment type.',
};

const summaryAddress: DiagramNode = {
  id: 'sum-address',
  label: 'OrderSummary',
  kind: 'class',
  x: SUMMARY_X,
  y: SUMMARY_Y,
  hidden: true,
  members: ['+ summarize(lines, paymentType, address): String', '- paymentLabel(paymentType: String): String'],
  info: 'After Introduce Parameter Object: the three address strings travel as one `DeliveryAddress`.',
};

const summaryExtracted: DiagramNode = {
  id: 'sum-extracted',
  label: 'OrderSummary',
  kind: 'class',
  x: SUMMARY_X,
  y: SUMMARY_Y,
  hidden: true,
  members: [
    '+ static FREE_DELIVERY_FROM_PAISE: long',
    '+ static DELIVERY_FEE_PAISE: long',
    '---',
    '+ summarize(lines, paymentType, address): String',
    '- subtotalPaise(lines): long',
    '- deliveryFeePaise(subtotal: long): long',
    '- paymentLabel(paymentType: String): String',
  ],
  info: 'After Extract Function: each step of the long method has its own small, named method, and the two magic numbers have names.',
};

const summaryAfter: DiagramNode = {
  id: 'sum-after',
  label: 'OrderSummary',
  kind: 'class',
  x: SUMMARY_X,
  y: SUMMARY_Y,
  hidden: true,
  members: [
    '+ static FREE_DELIVERY_FROM_PAISE: long',
    '+ static DELIVERY_FEE_PAISE: long',
    '---',
    '+ summarize(lines, payment, address): String',
    '- subtotalPaise(lines): long',
    '- deliveryFeePaise(subtotal: long): long',
  ],
  info: 'The end result. `summarize` reads like a list of steps, and the payment-specific code has moved into the payment classes.',
};

const lineBefore: DiagramNode = {
  id: 'line-before',
  label: 'OrderLine',
  kind: 'class',
  x: 115,
  y: 287,
  members: ['- unitPricePaise: long', '- quantity: int', '---', '+ getUnitPricePaise(): long', '+ getQuantity(): int'],
  info: 'One line of an order: a dish, its price and a quantity. At first it only hands out its data.',
};

const lineAfter: DiagramNode = {
  id: 'line-after',
  label: 'OrderLine',
  kind: 'class',
  x: 115,
  y: 287,
  hidden: true,
  members: ['- unitPricePaise: long', '- quantity: int', '---', '+ subtotalPaise(): long'],
  info: 'After Move Function: the line computes its own subtotal from its own fields. Its getters still exist; they are just not needed here.',
};

const addressBox: DiagramNode = {
  id: 'address',
  label: 'DeliveryAddress',
  kind: 'class',
  x: 310,
  y: 287,
  hidden: true,
  members: ['- street: String', '- city: String', '- postalCode: String', '---', '+ format(): String'],
  info: 'A value object for the three strings that always traveled together. It also knows how to format itself.',
};

const paymentBox: DiagramNode = {
  id: 'payment',
  label: 'PaymentOption',
  kind: 'class',
  stereotype: 'interface',
  x: 610,
  y: 287,
  hidden: true,
  members: ['+ feePaise(subtotalPaise: long): long', '+ label(): String'],
  info: 'Replaces the payment-type string. Each payment option knows its own fee and label, so no switch is needed.',
};

const cardBox: DiagramNode = { id: 'card', label: 'CardOption', kind: 'class', x: 335, y: 410, hidden: true, members: [], info: 'Card payments: a 2% fee.' };
const upiBox: DiagramNode = { id: 'upi', label: 'UpiOption', kind: 'class', x: 465, y: 410, hidden: true, members: [], info: 'UPI payments: no fee.' };
const walletBox: DiagramNode = { id: 'wallet', label: 'WalletOption', kind: 'class', x: 595, y: 410, hidden: true, members: [], info: 'Wallet payments: a flat fee of ₹5.' };
const payLaterBox: DiagramNode = { id: 'paylater', label: 'PayLaterOption', kind: 'class', x: 730, y: 410, hidden: true, members: [], info: 'Priya’s new payment option: one more class that implements `PaymentOption`, with its own fee and label.' };

/* ---------- Diagram 2: the refactoring loop ---------- */

const green: DiagramNode = {
  id: 'green',
  label: 'Tests pass',
  sublabel: 'start here',
  kind: 'generic',
  x: 105,
  y: 210,
  w: 140,
  info: 'Refactoring starts from working code with passing tests. If the code has no tests, first write some that pin down what it does today.',
};

const stepNode: DiagramNode = {
  id: 'step',
  label: 'One small step',
  sublabel: 'one refactoring',
  kind: 'generic',
  x: 340,
  y: 210,
  w: 160,
  info: 'A single named refactoring, small enough to do in a few minutes: move one method, introduce one parameter object. Moving one shelf, not rebuilding the kitchen.',
};

const testNode: DiagramNode = {
  id: 'test',
  label: 'Run the tests',
  sublabel: 'compile + test',
  kind: 'generic',
  x: 600,
  y: 210,
  w: 160,
  info: 'Run the whole fast test suite: the taste test after each shelf moves. Refactoring must not change behavior, so every test that passed before must pass now.',
};

const commitNode: DiagramNode = {
  id: 'commit',
  label: 'Commit',
  sublabel: 'a safe point',
  kind: 'git',
  x: 600,
  y: 360,
  w: 150,
  info: 'Save the working state in version control. If a later step goes wrong, you can return here in seconds.',
};

const undoNode: DiagramNode = {
  id: 'undo',
  label: 'Undo the step',
  sublabel: 'back to green',
  kind: 'generic',
  x: 600,
  y: 60,
  w: 160,
  info: 'If the tests fail, revert to the last commit instead of debugging. The step was small, so little work is lost. Then try a smaller step.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Priya’s first ticket on the food app team looks tiny: add Pay Later as a payment option. She opens `OrderSummary`, the class that prints the bill before a customer pays. The payment type is a plain string, checked in one `switch` for the fee and in another for the label. Miss either one and the bill breaks.\n\nNobody wrote this code badly on purpose. It began as a few lines that added up prices. Then came a delivery fee, card fees and the delivery address, each small and urgent, each added to the same method. Here it is as Priya found it. First, an order line: a dish, its price and a quantity.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderLine.java',
      caption: 'One line of an order. It only hands out its data.',
      code: `import java.util.Objects;

public class OrderLine {
    private final String dishName;
    private final long unitPricePaise;
    private final int quantity;

    public OrderLine(String dishName, long unitPricePaise, int quantity) {
        this.dishName = Objects.requireNonNull(dishName, "dishName");
        this.unitPricePaise = unitPricePaise;
        this.quantity = quantity;
    }

    public String getDishName() {
        return dishName;
    }

    public long getUnitPricePaise() {
        return unitPricePaise;
    }

    public int getQuantity() {
        return quantity;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderLine.ts',
          code: `class OrderLine {
  private readonly dishName: string;
  private readonly unitPricePaise: number;
  private readonly quantity: number;

  constructor(dishName: string, unitPricePaise: number, quantity: number) {
    this.dishName = dishName;
    this.unitPricePaise = unitPricePaise;
    this.quantity = quantity;
  }

  getDishName(): string {
    return this.dishName;
  }

  getUnitPricePaise(): number {
    return this.unitPricePaise;
  }

  getQuantity(): number {
    return this.quantity;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the summary. It works, and customers see the right numbers. Read it slowly and notice how much it asks of you: the comments that label each part, the five parameters, and the two `switch` statements on the same string.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderSummary.java',
      caption: 'Working code with several smells.',
      code: `import java.util.List;

public class OrderSummary {

    public String summarize(List<OrderLine> lines, String paymentType,
                            String street, String city, String postalCode) {
        // add up the lines
        long subtotal = 0;
        for (OrderLine line : lines) {
            subtotal += line.getUnitPricePaise() * line.getQuantity();
        }

        // delivery is free from ₹499, otherwise ₹40
        long delivery = subtotal >= 49900 ? 0 : 4000;

        // payment fee depends on the payment type
        long fee = switch (paymentType) {
            case "CARD" -> subtotal * 2 / 100;
            case "UPI" -> 0;
            case "WALLET" -> 500;
            default -> throw new IllegalArgumentException("unknown payment type: " + paymentType);
        };

        // build the text
        return "Deliver to " + street + ", " + city + " " + postalCode + "\\n"
                + "Subtotal " + subtotal + " paise\\n"
                + "Delivery " + delivery + " paise\\n"
                + paymentLabel(paymentType) + " fee " + fee + " paise\\n"
                + "Total " + (subtotal + delivery + fee) + " paise";
    }

    private String paymentLabel(String paymentType) {
        return switch (paymentType) {
            case "CARD" -> "Card";
            case "UPI" -> "UPI";
            case "WALLET" -> "Wallet";
            default -> throw new IllegalArgumentException("unknown payment type: " + paymentType);
        };
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderSummary.ts',
          code: `class OrderSummary {
  summarize(
    lines: readonly OrderLine[],
    paymentType: string,
    street: string,
    city: string,
    postalCode: string,
  ): string {
    // add up the lines
    let subtotal = 0;
    for (const line of lines) {
      subtotal += line.getUnitPricePaise() * line.getQuantity();
    }

    // delivery is free from ₹499, otherwise ₹40
    const delivery = subtotal >= 49900 ? 0 : 4000;

    // payment fee depends on the payment type
    let fee: number;
    switch (paymentType) {
      case 'CARD':
        fee = Math.trunc((subtotal * 2) / 100);
        break;
      case 'UPI':
        fee = 0;
        break;
      case 'WALLET':
        fee = 500;
        break;
      default:
        throw new RangeError(\`unknown payment type: \${paymentType}\`);
    }

    // build the text
    return (
      \`Deliver to \${street}, \${city} \${postalCode}\\n\` +
      \`Subtotal \${subtotal} paise\\n\` +
      \`Delivery \${delivery} paise\\n\` +
      \`\${this.paymentLabel(paymentType)} fee \${fee} paise\\n\` +
      \`Total \${subtotal + delivery + fee} paise\`
    );
  }

  private paymentLabel(paymentType: string): string {
    switch (paymentType) {
      case 'CARD':
        return 'Card';
      case 'UPI':
        return 'UPI';
      case 'WALLET':
        return 'Wallet';
      default:
        throw new RangeError(\`unknown payment type: \${paymentType}\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Before changing anything, record what the code does today. This run is the safety net for every step that follows: after each change, the output must be exactly the same. Java’s `long` division and TypeScript’s `Math.trunc` both drop any fraction of a paisa the same way, so the two versions agree.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The output before refactoring. It must not change.',
      code: `List<OrderLine> lines = List.of(
        new OrderLine("Veg Burger", 18000, 1),
        new OrderLine("Fries", 9000, 2));

String summary = new OrderSummary().summarize(lines, "CARD", "12 MG Road", "Pune", "411001");
System.out.println(summary);
// Deliver to 12 MG Road, Pune 411001
// Subtotal 36000 paise
// Delivery 4000 paise
// Card fee 720 paise
// Total 40720 paise`,
      alternatives: [
        {
          language: 'ts',
          code: `const lines = [new OrderLine('Veg Burger', 18000, 1), new OrderLine('Fries', 9000, 2)];

const summary = new OrderSummary().summarize(lines, 'CARD', '12 MG Road', 'Pune', '411001');
console.log(summary);
// Deliver to 12 MG Road, Pune 411001
// Subtotal 36000 paise
// Delivery 4000 paise
// Card fee 720 paise
// Total 40720 paise`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** A ₹180 burger and two ₹90 fries make ₹360. That is below ₹499, so delivery costs ₹40, and the 2% card fee is ₹7.20: ₹407.20 in all. Whatever we change inside, this exact text must come out.\n\n**Before you change code, write down what it does.**',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A kitchen that grew one shelf at a time',
      text: 'Picture a restaurant kitchen that has grown for ten years. The salt sits at the far end, so the cook crosses the room for every dish. Two shelves hold the same spices. Something smells odd near the back. A smell proves nothing: it might be last night’s dustbin or a gas leak. But it tells you where to look.\n\nThe fix is not to close for a month and rebuild. You move one shelf during a quiet hour, cook the house dosa, and taste it. Same taste? Move the next shelf.',
    },
    {
      kind: 'table',
      caption: 'Every part of the kitchen has a partner in the code.',
      columns: ['In the kitchen', 'In code', 'In OrderSummary'],
      rows: [
        ['An odd smell near the back', 'A **code smell**: a hint, not proof', 'Two switches on the same string'],
        ['Salt kept far from the stove', 'Feature Envy: work done far from its data', 'The summary multiplies the line’s price and quantity'],
        ['Moving one shelf', 'One small, named **refactoring**', 'Move Function'],
        ['Tasting the house dosa after each move', 'Running the tests', 'Comparing with the five recorded lines'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Code smell', meaning: 'A visible sign in the code that often points to a deeper design problem. It is a hint to look closer, not proof of a bug.' },
        { term: 'Refactoring', meaning: 'Changing the structure of code without changing what it does. Also the name for one such named change, such as Extract Function.' },
        { term: 'Behavior', meaning: 'What the code does as seen from outside: its results, output and side effects. Refactoring keeps it the same.' },
        { term: 'Characterization test', meaning: 'A test that records what existing code does today, right or wrong, so you notice if a change alters it.' },
      ],
    },
    { kind: 'heading', text: 'What a code smell is' },
    {
      kind: 'text',
      text: 'Martin Fowler’s page [Code Smell](https://martinfowler.com/bliki/CodeSmell.html) defines it as "a surface indication that usually corresponds to a deeper problem in the system." Kent Beck coined the term while helping Fowler with the book *Refactoring*. A smell is quick to spot, like a 60-line method. It is not always a problem: the same page notes that "smells aren’t inherently bad on their own."\n\nThe second edition of *Refactoring* (Fowler, with Kent Beck, 2018) lists 24 smells in its chapter "Bad Smells in Code". That chapter is free to read on InformIT as [When to Start Refactoring Code, and When to Stop](https://www.informit.com/articles/article.aspx?p=2952392). Here are the ones you will meet most often, with the names the book uses.',
    },
    {
      kind: 'table',
      caption: 'Common smells from Refactoring, 2nd edition, and the refactorings the book suggests.',
      columns: ['Smell', 'What you see', 'Usual refactorings'],
      rows: [
        ['**Long Function**', 'A method so long you need comments to find your way. (The first edition called it Long Method.)', 'Extract Function'],
        ['**Large Class**', 'A class with too many fields and methods, doing several jobs', 'Extract Class'],
        ['**Long Parameter List**', 'Calls with five or more arguments that are easy to pass in the wrong order', 'Introduce Parameter Object, Preserve Whole Object'],
        ['**Data Clumps**', 'The same few values always travel together, such as street, city and postal code', 'Extract Class, Introduce Parameter Object'],
        ['**Feature Envy**', 'A method that uses another object’s data more than its own', 'Move Function (after Extract Function if only part is envious)'],
        ['**Repeated Switches**', 'The same `switch` or if-else chain on a type code in several places', 'Replace Conditional with Polymorphism'],
        ['**Duplicated Code**', 'The same logic written twice, so a fix in one copy misses the other', 'Extract Function, then call it from both places'],
        ['**Divergent Change**', 'One class changed for many unrelated reasons, such as fees one week and formatting the next', 'Extract Class, Split Phase'],
        ['**Shotgun Surgery**', 'One change forces small edits in many classes', 'Move Function and Move Field, to gather the pieces in one place'],
        ['**Primitive Obsession**', 'Strings and numbers standing in for domain ideas: a payment type as `"CARD"`, money as a bare `long`', 'Replace Primitive with Object (a value object)'],
      ],
    },
    {
      kind: 'text',
      text: 'Divergent Change and Shotgun Surgery are mirror images. In the first, one class changes for many reasons, which breaks the [Single Responsibility Principle](lesson:single-responsibility). In the second, one reason forces changes in many classes. Both mean that things which change together do not live together, as [Coupling and cohesion](lesson:coupling-and-cohesion) described.\n\nNow sniff `OrderSummary`. It has six of these smells at once. **Long Function:** comments mark four jobs in one method. **Long Parameter List** and **Data Clumps:** three address strings always passed together. **Feature Envy:** the loop does arithmetic on another object’s data. **Repeated Switches:** two switches on `paymentType`, which is why Pay Later means editing both. **Primitive Obsession:** the payment type is a plain string, so a typo like `"CRAD"` compiles.\n\n**A smell does not tell you what is wrong. It tells you where to look.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Money stays in plain paise here',
      text: 'Amounts as a bare `long` are Primitive Obsession too. The cure is the `Money` value object from [Entities and value objects](lesson:entities-and-value-objects). Here we keep plain paise, so each refactoring step stays short and easy to follow.',
    },
    { kind: 'heading', text: 'Refactoring: small steps that keep the code working' },
    {
      kind: 'text',
      text: 'The home page of [refactoring.com](https://refactoring.com/) defines refactoring as "a disciplined technique for restructuring an existing body of code, altering its internal structure without changing its external behavior." It goes on: "Its heart is a series of small behavior preserving transformations." And: "The system is kept fully working after each refactoring".\n\nThe word *small* carries the whole method. Each refactoring has a name and a known sequence of steps, and takes minutes. After each, you run the tests. If they pass, you commit. If they fail, the mistake is in the few lines you just touched, so you undo and try again. Here is that loop.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The refactoring loop',
        width: 800,
        height: 420,
        nodes: [green, stepNode, testNode, commitNode, undoNode],
        edges: [
          { id: 'g-s', from: 'green', to: 'step' },
          { id: 's-t', from: 'step', to: 'test' },
          { id: 't-c', from: 'test', to: 'commit', label: 'pass' },
          { id: 'c-s', from: 'commit', to: 'step', label: 'next' },
          { id: 't-u', from: 'test', to: 'undo', label: 'fail' },
          { id: 'u-s', from: 'undo', to: 'step', label: 'smaller' },
        ],
        steps: [
          {
            title: 'Start from green',
            caption: 'All tests pass before you touch anything. For `OrderSummary`, the safety net is the recorded output above, which a real project would keep as an automated characterization test.',
            focus: ['green'],
            nodeState: { green: { tone: 'ok', badge: 'all pass' } },
          },
          {
            title: 'One small step',
            caption: 'Priya picks one named refactoring. First: Move Function, to give `OrderLine` a `subtotalPaise()` method and use it in the loop.',
            focus: ['green', 'step'],
            activeEdges: ['g-s'],
            packets: [{ path: ['green', 'step'], label: 'Move Function' }],
          },
          {
            title: 'Run the tests',
            caption: 'She compiles and runs the tests straight away. The bill text is identical, so they pass.',
            focus: ['step', 'test'],
            activeEdges: ['s-t'],
            nodeState: { test: { tone: 'ok', badge: 'green' } },
            packets: [{ path: ['step', 'test'], label: 'run' }],
          },
          {
            title: 'Commit',
            caption: 'She saves this working state. It is now a safe point to come back to.',
            focus: ['test', 'commit'],
            activeEdges: ['t-c'],
            packets: [{ path: ['test', 'commit'], label: 'pass', tone: 'response' }],
          },
          {
            title: 'The next step',
            caption: 'Next: Introduce Parameter Object for the address. She changes the method and its callers in one go.',
            focus: ['commit', 'step'],
            activeEdges: ['c-s'],
            nodeState: { commit: { tone: 'ok', badge: 'safe point' } },
            packets: [{ path: ['commit', 'step'], label: 'parameter object' }],
          },
          {
            title: 'The tests fail',
            caption: 'She runs the tests. One call site still passes three strings, so the code no longer compiles. The tests are red.',
            focus: ['step', 'test'],
            activeEdges: ['s-t'],
            nodeState: { test: { tone: 'error', badge: 'red' } },
            packets: [{ path: ['step', 'test'], label: 'run' }],
          },
          {
            title: 'Undo instead of debugging',
            caption: 'She reverts to the last commit. The step was small, so she loses a few minutes at most, and she is back on green.',
            focus: ['test', 'undo'],
            activeEdges: ['t-u'],
            nodeState: { undo: { tone: 'warn', badge: 'reverted' } },
            packets: [{ path: ['test', 'undo'], label: 'fail', tone: 'error' }],
          },
          {
            title: 'Try again, smaller',
            caption: 'She redoes the change in smaller pieces: first add a version of `summarize` that takes a `DeliveryAddress`, then move the callers over one at a time.',
            focus: ['undo', 'step'],
            activeEdges: ['u-s'],
            packets: [{ path: ['undo', 'step'], label: 'smaller step' }],
          },
          {
            title: 'Green again',
            caption: 'After each small piece she runs the tests, and they pass. The bill text is still identical, character for character.',
            focus: ['step', 'test'],
            activeEdges: ['s-t'],
            nodeState: { test: { tone: 'ok', badge: 'green' } },
            packets: [{ path: ['step', 'test'], label: 'run' }],
          },
          {
            title: 'Commit, and go round again',
            caption: 'She commits the new safe point and picks the next smell. Every commit is a working program, so she could stop and ship after any of them.',
            focus: ['test', 'commit', 'step'],
            activeEdges: ['t-c', 'c-s'],
            nodeState: { commit: { tone: 'ok', badge: 'safe point' } },
            packets: [
              { path: ['test', 'commit'], label: 'pass', tone: 'response' },
              { path: ['commit', 'step'], label: 'next', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Refactoring is not rewriting. A rewrite throws the code away, and the program is broken until it is finished: the restaurant closes for a month. Refactoring keeps the program working at every moment, so you can stop after any step, ship, and come back later.\n\nFowler’s infodeck [Workflows of Refactoring](https://martinfowler.com/articles/workflowsOfRefactoring/fallback.html) describes this with the picture of two hats. With the refactoring hat on, "every change you make is a small behavior-preserving change." Any other change, such as a new feature, belongs to the other hat: adding function. And "You can only wear one hat at a time."\n\n**Refactoring is moving one shelf while the kitchen stays open.**',
    },
    { kind: 'heading', text: 'Refactoring OrderSummary, one step at a time' },
    {
      kind: 'text',
      text: 'Watch the class diagram change as each refactoring is applied. The names come from Fowler’s [refactoring catalog](https://refactoring.com/catalog/), where Extract Function is also listed under its older name, Extract Method.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'OrderSummary, refactoring by refactoring',
        width: 800,
        height: 460,
        nodes: [summaryBefore, summaryAddress, summaryExtracted, summaryAfter, lineBefore, lineAfter, addressBox, paymentBox, cardBox, upiBox, walletBox, payLaterBox],
        edges: [
          { id: 'sb-l', from: 'sum-before', to: 'line-before', relation: 'dependency' },
          { id: 'sb-l2', from: 'sum-before', to: 'line-after', relation: 'dependency', hidden: true },
          { id: 'sa-l', from: 'sum-address', to: 'line-after', relation: 'dependency', hidden: true },
          { id: 'sa-a', from: 'sum-address', to: 'address', relation: 'dependency', hidden: true },
          { id: 'se-l', from: 'sum-extracted', to: 'line-after', relation: 'dependency', hidden: true },
          { id: 'se-a', from: 'sum-extracted', to: 'address', relation: 'dependency', hidden: true },
          { id: 'sf-l', from: 'sum-after', to: 'line-after', relation: 'dependency', hidden: true },
          { id: 'sf-a', from: 'sum-after', to: 'address', relation: 'dependency', hidden: true },
          { id: 'sf-p', from: 'sum-after', to: 'payment', relation: 'dependency', hidden: true },
          { id: 'c-p', from: 'card', to: 'payment', relation: 'implements', hidden: true },
          { id: 'u-p', from: 'upi', to: 'payment', relation: 'implements', hidden: true },
          { id: 'w-p', from: 'wallet', to: 'payment', relation: 'implements', hidden: true },
          { id: 'pl-p', from: 'paylater', to: 'payment', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'Before',
            caption: 'One public method with five parameters does four jobs. A private helper repeats the switch on the payment type. The dashed arrow shows that `OrderSummary` uses `OrderLine`.',
            focus: ['sum-before', 'line-before'],
            activeEdges: ['sb-l'],
            nodeState: { 'sum-before': { tone: 'warn', badge: '6 smells' } },
            inspect: [{ label: 'Smells found', content: 'Long Function        four jobs, labeled by comments\nLong Parameter List  five parameters\nData Clumps          street, city, postalCode\nFeature Envy         the subtotal loop\nRepeated Switches    two switches on paymentType\nPrimitive Obsession  paymentType is a String', language: 'text' }],
          },
          {
            title: 'Feature Envy in the loop',
            caption: 'To add up a line, the summary asks the line for its price and its quantity, then multiplies. That calculation uses only the line’s data, like the salt kept far from the stove. It belongs in `OrderLine`.',
            focus: ['sum-before', 'line-before'],
            activeEdges: ['sb-l'],
            inspect: [{ label: 'The envious code', content: 'subtotal += line.getUnitPricePaise()\n          * line.getQuantity();', language: 'java' }],
          },
          {
            title: 'Move Function',
            caption: '`OrderLine` gets `subtotalPaise()`, and the loop calls it. The calculation now lives next to the data it uses. Run the tests: same output.',
            hide: ['line-before', 'sb-l'],
            show: ['line-after', 'sb-l2'],
            focus: ['sum-before', 'line-after'],
            activeEdges: ['sb-l2'],
            nodeState: { 'line-after': { tone: 'ok', badge: 'moved here' } },
          },
          {
            title: 'Introduce Parameter Object',
            caption: 'The three address strings become one `DeliveryAddress`, a value object with a `format()` method. `summarize` drops from five parameters to three. Tests: same output.',
            hide: ['sum-before', 'sb-l2'],
            show: ['sum-address', 'sa-l', 'address', 'sa-a'],
            focus: ['sum-address', 'address'],
            activeEdges: ['sa-a'],
            nodeState: { address: { tone: 'ok', badge: 'new' } },
          },
          {
            title: 'Extract Function',
            caption: 'Each commented block becomes a private method named after its comment: `subtotalPaise` and `deliveryFeePaise`. The two magic numbers become named constants. The comments are no longer needed, because the names say it. Tests: same output.',
            hide: ['sum-address', 'sa-l', 'sa-a'],
            show: ['sum-extracted', 'se-l', 'se-a'],
            focus: ['sum-extracted'],
            activeEdges: ['se-l', 'se-a'],
          },
          {
            title: 'Replace Conditional with Polymorphism',
            caption: 'The payment-type string becomes a `PaymentOption` interface with `feePaise` and `label`. Both switches disappear, and so does `paymentLabel`.',
            hide: ['sum-extracted', 'se-l', 'se-a'],
            show: ['sum-after', 'sf-l', 'sf-a', 'payment', 'sf-p'],
            focus: ['sum-after', 'payment'],
            activeEdges: ['sf-p'],
          },
          {
            title: 'One class per payment option',
            caption: 'Each former `case` becomes a small class. A new payment option, such as Priya’s Pay Later, means one new class and no edits to `OrderSummary`. Tests: same output.',
            show: ['card', 'upi', 'wallet', 'c-p', 'u-p', 'w-p'],
            focus: ['payment', 'card', 'upi', 'wallet'],
            activeEdges: ['c-p', 'u-p', 'w-p'],
          },
          {
            title: 'After',
            caption: 'Every class now has one job, and the output never changed along the way. Four named refactorings, each small enough to undo in seconds.',
            focus: ['sum-after', 'line-after', 'address', 'payment', 'card', 'upi', 'wallet'],
            activeEdges: ['sf-l', 'sf-a', 'sf-p', 'c-p', 'u-p', 'w-p'],
            nodeState: { 'sum-after': { tone: 'ok', badge: 'tests green' } },
          },
          {
            title: 'Priya’s ticket: one new class',
            caption: 'Now the feature. Pay Later is one new class that implements `PaymentOption`. Priya never opens `OrderSummary`, and every test from before still passes. Refactoring first made the change small.',
            show: ['paylater', 'pl-p'],
            focus: ['payment', 'paylater', 'sum-after'],
            activeEdges: ['pl-p', 'sf-p'],
            nodeState: { paylater: { tone: 'ok', badge: 'new' }, 'sum-after': { tone: 'ok', badge: 'unchanged' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Here is the code at the end, one refactoring at a time. First, **Move Function**. The calculation moves into `OrderLine` as `subtotalPaise()`. Fowler’s chapter on smells describes Feature Envy as a function that "spends more time communicating with functions or data inside another module than it does within its own module". The cure is to move it next to the data.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderLine.java',
      caption: 'OrderLine computes its own subtotal.',
      code: `public class OrderLine {
    private final String dishName;
    private final long unitPricePaise;
    private final int quantity;

    public OrderLine(String dishName, long unitPricePaise, int quantity) {
        this.dishName = Objects.requireNonNull(dishName, "dishName");
        this.unitPricePaise = unitPricePaise;
        this.quantity = quantity;
    }

    public String getDishName() {
        return dishName;
    }

    public long getUnitPricePaise() {
        return unitPricePaise;
    }

    public int getQuantity() {
        return quantity;
    }

    public long subtotalPaise() {
        return unitPricePaise * quantity;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderLine.ts',
          code: `class OrderLine {
  private readonly dishName: string;
  private readonly unitPricePaise: number;
  private readonly quantity: number;

  constructor(dishName: string, unitPricePaise: number, quantity: number) {
    this.dishName = dishName;
    this.unitPricePaise = unitPricePaise;
    this.quantity = quantity;
  }

  getDishName(): string {
    return this.dishName;
  }

  getUnitPricePaise(): number {
    return this.unitPricePaise;
  }

  getQuantity(): number {
    return this.quantity;
  }

  subtotalPaise(): number {
    return this.unitPricePaise * this.quantity;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The line now answers “what do you cost?” itself, instead of handing out two numbers for someone else to multiply.\n\nNext, **Introduce Parameter Object**, which creates the parameter object you met in [Clean classes and methods](lesson:clean-classes-and-methods). The book offers a simple test for a data clump: "A good test is to consider deleting one of the data values." A street without a city means nothing, so the three belong together. An address is a value, so in Java it is a record, as in [Entities and value objects](lesson:entities-and-value-objects). It also takes over the job of formatting itself.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryAddress.java',
      caption: 'The data clump becomes a value object.',
      code: `public record DeliveryAddress(String street, String city, String postalCode) {

    public DeliveryAddress {
        Objects.requireNonNull(street, "street");
        Objects.requireNonNull(city, "city");
        Objects.requireNonNull(postalCode, "postalCode");
    }

    public String format() {
        return street + ", " + city + " " + postalCode;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deliveryAddress.ts',
          code: `class DeliveryAddress {
  private readonly street: string;
  private readonly city: string;
  private readonly postalCode: string;

  constructor(street: string, city: string, postalCode: string) {
    this.street = street;
    this.city = city;
    this.postalCode = postalCode;
  }

  format(): string {
    return \`\${this.street}, \${this.city} \${this.postalCode}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Then **Replace Conditional with Polymorphism**. The book’s section on Repeated Switches names the cost plainly: "whenever you add a clause, you have to find all the switches and update them." That is Priya’s ticket in one sentence. Here, each `case` becomes a class that implements one interface, so the language picks the right behavior at run time, as in [Polymorphism](lesson:polymorphism).',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentOption.java',
      caption: 'What every payment option must answer.',
      code: `public interface PaymentOption {
    long feePaise(long subtotalPaise);

    String label();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paymentOption.ts',
          code: `interface PaymentOption {
  feePaise(subtotalPaise: number): number;
  label(): string;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The three payment options share one block, so you can compare them side by side. In Java, only one top-level type per file may be `public`, so in a real project each would get its own file.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentOptions.java',
      caption: 'One small class per former case.',
      code: `final class CardOption implements PaymentOption {
    @Override
    public long feePaise(long subtotalPaise) {
        return subtotalPaise * 2 / 100;
    }

    @Override
    public String label() {
        return "Card";
    }
}

final class UpiOption implements PaymentOption {
    @Override
    public long feePaise(long subtotalPaise) {
        return 0;
    }

    @Override
    public String label() {
        return "UPI";
    }
}

final class WalletOption implements PaymentOption {
    @Override
    public long feePaise(long subtotalPaise) {
        return 500;
    }

    @Override
    public String label() {
        return "Wallet";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paymentOptions.ts',
          code: `class CardOption implements PaymentOption {
  feePaise(subtotalPaise: number): number {
    return Math.trunc((subtotalPaise * 2) / 100);
  }

  label(): string {
    return 'Card';
  }
}

class UpiOption implements PaymentOption {
  feePaise(subtotalPaise: number): number {
    return 0;
  }

  label(): string {
    return 'UPI';
  }
}

class WalletOption implements PaymentOption {
  feePaise(subtotalPaise: number): number {
    return 500;
  }

  label(): string {
    return 'Wallet';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Every line of both old switches is here, regrouped by payment option instead of by question: the 2% card fee, free UPI, the flat ₹5 wallet fee, and the three labels.\n\nFinally, **Extract Function** has turned each commented block of `summarize` into a private method named after its comment. The book’s heuristic for long functions is that "whenever we feel the need to comment something, we write a function instead." The magic numbers became named constants on the way. Compare this version with the one at the top.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderSummary.java',
      caption: 'After refactoring: a short method that reads like the steps it performs.',
      code: `public class OrderSummary {
    public static final long FREE_DELIVERY_FROM_PAISE = 49900;
    public static final long DELIVERY_FEE_PAISE = 4000;

    public String summarize(List<OrderLine> lines, PaymentOption payment, DeliveryAddress address) {
        long subtotal = subtotalPaise(lines);
        long delivery = deliveryFeePaise(subtotal);
        long fee = payment.feePaise(subtotal);
        return "Deliver to " + address.format() + "\\n"
                + "Subtotal " + subtotal + " paise\\n"
                + "Delivery " + delivery + " paise\\n"
                + payment.label() + " fee " + fee + " paise\\n"
                + "Total " + (subtotal + delivery + fee) + " paise";
    }

    private long subtotalPaise(List<OrderLine> lines) {
        long subtotal = 0;
        for (OrderLine line : lines) {
            subtotal += line.subtotalPaise();
        }
        return subtotal;
    }

    private long deliveryFeePaise(long subtotalPaise) {
        return subtotalPaise >= FREE_DELIVERY_FROM_PAISE ? 0 : DELIVERY_FEE_PAISE;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderSummary.ts',
          code: `class OrderSummary {
  static readonly FREE_DELIVERY_FROM_PAISE = 49900;
  static readonly DELIVERY_FEE_PAISE = 4000;

  summarize(lines: readonly OrderLine[], payment: PaymentOption, address: DeliveryAddress): string {
    const subtotal = this.subtotalPaise(lines);
    const delivery = this.deliveryFeePaise(subtotal);
    const fee = payment.feePaise(subtotal);
    return (
      \`Deliver to \${address.format()}\\n\` +
      \`Subtotal \${subtotal} paise\\n\` +
      \`Delivery \${delivery} paise\\n\` +
      \`\${payment.label()} fee \${fee} paise\\n\` +
      \`Total \${subtotal + delivery + fee} paise\`
    );
  }

  private subtotalPaise(lines: readonly OrderLine[]): number {
    let subtotal = 0;
    for (const line of lines) {
      subtotal += line.subtotalPaise();
    }
    return subtotal;
  }

  private deliveryFeePaise(subtotalPaise: number): number {
    return subtotalPaise >= OrderSummary.FREE_DELIVERY_FROM_PAISE ? 0 : OrderSummary.DELIVERY_FEE_PAISE;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now `summarize` reads like the bill itself: subtotal, delivery, fee, then the text. The method names replace the comments, and `49900` and `4000` have names too.\n\nTime for the taste test. The calls look different, because the method now takes objects, but the printed bill must be identical, character for character.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Same input, same output: behavior preserved.',
      code: `List<OrderLine> lines = List.of(
        new OrderLine("Veg Burger", 18000, 1),
        new OrderLine("Fries", 9000, 2));
DeliveryAddress address = new DeliveryAddress("12 MG Road", "Pune", "411001");

String summary = new OrderSummary().summarize(lines, new CardOption(), address);
System.out.println(summary);
// Deliver to 12 MG Road, Pune 411001
// Subtotal 36000 paise
// Delivery 4000 paise
// Card fee 720 paise
// Total 40720 paise`,
      alternatives: [
        {
          language: 'ts',
          code: `const lines = [new OrderLine('Veg Burger', 18000, 1), new OrderLine('Fries', 9000, 2)];
const address = new DeliveryAddress('12 MG Road', 'Pune', '411001');

const summary = new OrderSummary().summarize(lines, new CardOption(), address);
console.log(summary);
// Deliver to 12 MG Road, Pune 411001
// Subtotal 36000 paise
// Delivery 4000 paise
// Card fee 720 paise
// Total 40720 paise`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The same order went in, and the same five lines came out: ₹407.20 in all. Four refactorings reshaped the code, and the customer would never know.\n\nOne change is not visible in the output. A mistyped payment type used to fail at run time with `IllegalArgumentException`. Now there is no string to mistype: `new CrardOption()` does not compile. A whole class of bugs moved from run time to compile time.\n\nAnd Priya’s ticket? Pay Later is now one new class, `PayLaterOption`, that implements `PaymentOption`. She does not open `OrderSummary` at all.\n\n**Same taste, better kitchen. That is a refactoring.**',
    },
    {
      kind: 'think',
      question: 'Replace Conditional with Polymorphism turned two short switches into one interface and three classes. Is that always an improvement?',
      answer: 'No. A single switch in one place, over cases that rarely change, is often the simplest code. The second edition of *Refactoring* replaced the first edition’s Switch Statements smell with Repeated Switches for that reason. The trigger here was repetition: two switches on the same type code, so every new payment option meant finding and editing both. If the summary had only one switch and new payment types were rare, leaving it, or using an enum, would be a reasonable choice. Refactor toward the change you actually see coming.',
    },
    { kind: 'heading', text: 'When to refactor, and when not to' },
    {
      kind: 'list',
      items: [
        '**Before adding a feature.** If the change is hard because of the code’s shape, refactor first so the feature becomes easy, then add it. That is what Priya did.',
        '**While reading code.** Renaming a confusing variable or extracting a method makes your new understanding permanent for the next reader.',
        '**In code review.** Point out smells by name: “this looks like Feature Envy” is clearer than “this feels wrong”.',
        '**Not without tests.** If there are none, first write characterization tests around the part you will touch.',
        '**Not code you will never change.** Ugly code that works, and that nobody needs to modify, costs little where it is.',
        '**Not as a rewrite in disguise.** If the program stays broken for days, it is not refactoring. Go back to small steps.',
      ],
    },
    {
      kind: 'think',
      question: 'A teammate opens a pull request titled "Refactor OrderSummary" that also changes the delivery fee from ₹40 to ₹45. What is wrong with that?',
      answer: 'It mixes a behavior change into a refactoring. Refactoring means behavior stays the same, so a reviewer can check it by asking one question: is the output still identical? Once a fee changes too, every test that compares totals fails, and nobody can tell which differences were intended. Keep them apart: one change that refactors with all tests unchanged, and another that changes the fee and updates the tests that expect it. Each is then easy to review and easy to revert. Two hats, one at a time.',
    },
  ],
  takeaways: [
    'A **code smell** is a quick-to-spot hint of a deeper problem, such as Long Function, Data Clumps, Feature Envy or Repeated Switches. It tells you where to look, not what is wrong.',
    '**Refactoring** changes structure without changing behavior, through small, named steps such as Extract Function, Move Function, Introduce Parameter Object and Replace Conditional with Polymorphism.',
    'Refactor only with tests that pass before and after each step. If code has no tests, write characterization tests first.',
    'Work in a loop: one small step, run the tests, commit. On a failure, undo and take a smaller step instead of debugging a big change.',
    'Keep refactoring and behavior changes in separate commits, so each one is easy to review and revert.',
  ],
  explainIt:
    'A code smell is a visible hint of a design problem, like a long method split up by comments. It tells me where to look, not what is wrong. Refactoring changes the structure without changing behavior, in small named steps, like rearranging a kitchen one shelf at a time. In an order summary, I would move the subtotal into the order line, turn three address strings into a parameter object, and extract a named method for each step. Two switches on the payment type would become one interface with a class per option. Tests pin down the current output first, and I run them after every small step. If a step breaks something, I undo it, and I never mix a behavior change into a refactoring commit.',
  references: [
    {
      title: 'Code Smell',
      url: 'https://martinfowler.com/bliki/CodeSmell.html',
      source: 'Martin Fowler',
      note: 'A short definition of code smells, where the term came from, and why a smell is not always a problem.',
    },
    {
      title: 'When to Start Refactoring Code, and When to Stop',
      url: 'https://www.informit.com/articles/article.aspx?p=2952392',
      source: 'InformIT (excerpt from Refactoring, 2nd edition, by Martin Fowler and Kent Beck)',
      note: 'The full "Bad Smells in Code" chapter: all 24 smells with the refactorings for each.',
    },
    {
      title: 'Catalog of Refactorings',
      url: 'https://refactoring.com/catalog/',
      source: 'refactoring.com (Martin Fowler)',
      note: 'Every refactoring from the second edition, with a short sketch of each and its older names.',
    },
    {
      title: 'Refactoring',
      url: 'https://refactoring.com/',
      source: 'refactoring.com (Martin Fowler)',
      note: 'Fowler’s own definition of refactoring and why it works in small, behavior-preserving steps.',
    },
  ],
});
