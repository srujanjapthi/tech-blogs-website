import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the same two classes, before and after ---------- */

const orderBox = (id: string, members: string[], info: string, hidden = true): DiagramNode => ({
  id,
  label: 'Order',
  kind: 'class',
  x: 230,
  y: 200,
  members,
  hidden,
  info,
});

const itemBox = (id: string, members: string[], info: string, hidden = true): DiagramNode => ({
  id,
  label: 'OrderItem',
  kind: 'class',
  x: 620,
  y: 200,
  members,
  hidden,
  info,
});

const orderBefore = orderBox(
  'o-before',
  ['+ items: List<OrderItem>', '+ totalPaise: long', '+ status: OrderStatus'],
  'Every field is public (`+`). Any code anywhere can put any value in them, and the class cannot stop it.',
  false,
);
const itemBefore = itemBox(
  'i-before',
  ['+ menuItem: MenuItem', '+ quantity: int'],
  'Public fields again. Nothing prevents a quantity of 0, -3 or 5000.',
  false,
);
const orderPrivate = orderBox(
  'o-private',
  ['- items: List<OrderItem>', '- status: OrderStatus'],
  'The fields are now private (`-`). The stored total is gone: it will be calculated from the items, so it can never be out of date.',
);
const itemPrivate = itemBox(
  'i-private',
  ['- menuItem: MenuItem', '- quantity: int'],
  'Private fields. For now nothing can create a useful order item: that comes next.',
);
const orderFull = orderBox(
  'o-full',
  [
    '- items: List<OrderItem>',
    '- status: OrderStatus',
    '---',
    '+ addItem(menuItem: MenuItem, quantity: int): void',
    '+ totalPaise(): long',
    '+ getItems(): List<OrderItem>',
    '+ getStatus(): OrderStatus',
    '+ startPreparing(): void',
    '+ cancel(): void',
  ],
  'The encapsulated `Order`. Private data, and public methods that each keep the order’s rules. There is no way to set the status or the total directly.',
);
const itemFull = itemBox(
  'i-full',
  ['+ static MAX_QUANTITY: int = 20', '- menuItem: MenuItem', '- quantity: int', '---', '+ getMenuItem(): MenuItem', '+ getQuantity(): int', '+ subtotalPaise(): long'],
  'The encapsulated `OrderItem`. Its constructor refuses a bad quantity, and it has no setters, so a valid item stays valid forever.',
);

/* ---------- Diagram 2: the order guards its rules at run time ---------- */

const caller: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the main method',
  kind: 'generic',
  x: 110,
  y: 210,
  w: 160,
  info: 'Whatever code uses the order: a screen in Priya’s app, a web request handler, or the `main` method of the demo below.',
};

const orderObj: DiagramNode = {
  id: 'order',
  label: 'order: Order',
  kind: 'object',
  x: 420,
  y: 210,
  w: 160,
  info: 'Priya’s order. Its fields are private, so every change goes through one of its methods, and every method checks the rules first.',
};

const lineObj: DiagramNode = {
  id: 'line',
  label: 'line: OrderItem',
  kind: 'object',
  x: 670,
  y: 100,
  w: 180,
  hidden: true,
  info: 'An `OrderItem` created by the order inside `addItem`. Its constructor checked the quantity before `new` handed the object back.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is 9:40 on a Friday night. Priya ordered two veg burgers, ₹360 in all, and her phone already says Delivered. The kitchen has not even started. On the kitchen screen her order reads "Veg Burger × -3", yet the bill still says ₹360.\n\nThree rules the app depends on are broken at once: a quantity is at least 1, the total matches the items, and nothing is delivered before it is prepared. Who broke them? The honest answer: any file that touches an order. Let’s see how, and then make it impossible.',
    },
    { kind: 'heading', text: 'The first version: everything is public' },
    {
      kind: 'text',
      text: 'Two small types come first. `MenuItem` is the dish from [Classes and objects](lesson:classes-and-objects), with its price in paise: ₹180 is stored as 18000. That lesson made its fields `private` and promised to explain why; this is the explanation. It now also refuses a negative price.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuItem.java',
      caption: 'A dish with a name and a price in paise.',
      code: `import java.util.Objects;

public class MenuItem {
    private final String name;
    private final long pricePaise;

    public MenuItem(String name, long pricePaise) {
        if (pricePaise < 0) {
            throw new IllegalArgumentException("price cannot be negative: " + pricePaise);
        }
        this.name = Objects.requireNonNull(name, "name");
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
    if (pricePaise < 0) {
      throw new RangeError(\`price cannot be negative: \${pricePaise}\`);
    }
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
      kind: 'text',
      text: 'A negative price makes the constructor stop with an error instead of creating the dish. So every `MenuItem` that exists costs ₹0 or more. Hold on to that: it matters later.\n\nThe order’s status is one of five fixed values, as in [Reading class diagrams](lesson:reading-class-diagrams).',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderStatus.java',
      caption: 'The stages an order moves through.',
      code: `public enum OrderStatus {
    PLACED, PREPARING, OUT_FOR_DELIVERY, DELIVERED, CANCELLED
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderStatus.ts',
          code: `type OrderStatus = 'PLACED' | 'PREPARING' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the order item, written the way many first versions are: public fields, and a constructor that copies its arguments without a second look.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderItem.java',
      caption: 'An order item with public fields.',
      code: `public class OrderItem {
    public MenuItem menuItem;
    public int quantity;

    public OrderItem(MenuItem menuItem, int quantity) {
        this.menuItem = menuItem;
        this.quantity = quantity;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderItem.ts',
          code: `class OrderItem {
  menuItem: MenuItem;
  quantity: number;

  constructor(menuItem: MenuItem, quantity: number) {
    this.menuItem = menuItem;
    this.quantity = quantity;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The order is just as open: items, a stored total and a status, all public.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'The problem: an order with public fields.',
      code: `import java.util.ArrayList;
import java.util.List;

public class Order {
    public List<OrderItem> items = new ArrayList<>();
    public long totalPaise;
    public OrderStatus status = OrderStatus.PLACED;
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  items: OrderItem[] = [];
  totalPaise = 0;
  status: OrderStatus = 'PLACED';
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Here is how Friday night happened, in two harmless-looking steps.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Three rules broken in four lines. Nothing complains.',
      code: `MenuItem burger = new MenuItem("Veg Burger", 18000);
Order order = new Order();

order.items.add(new OrderItem(burger, 2));
order.totalPaise += burger.getPricePaise() * 2;  // every caller must remember this line

// Later, somewhere else in the code:
order.items.get(0).quantity = -3;
order.status = OrderStatus.DELIVERED;

System.out.println(order.totalPaise);  // 36000, but the items now add up to -54000
System.out.println(order.status);      // DELIVERED, though it was never prepared`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const burger = new MenuItem('Veg Burger', 18000);
const order = new Order();

order.items.push(new OrderItem(burger, 2));
order.totalPaise += burger.getPricePaise() * 2; // every caller must remember this line

// Later, somewhere else in the code:
order.items[0].quantity = -3;
order.status = 'DELIVERED';

console.log(order.totalPaise); // 36000, but the items now add up to -54000
console.log(order.status); // DELIVERED, though it was never prepared`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** It printed `36000` and `DELIVERED`, and nothing complained. One part of the program added two burgers and updated the total by hand. Another set the quantity to -3 and the status to Delivered. Now the stored total says ₹360, the items say minus ₹540, and the order skipped two stages.\n\nThe guilty line could be in any file that can see an order. **When anyone can change the data, nobody is responsible for its rules.**',
    },
    { kind: 'heading', text: 'Let the order guard its own rules' },
    {
      kind: 'text',
      text: 'What if `Order` refused bad values itself? Picture its data behind a counter. Outside code can ask, "add two burgers" or "cancel", but it can never reach in and type a number into the total. Every request is checked first.\n\nThis idea has a name: **encapsulation**. An object keeps its data private and offers methods instead, and each method checks the rules before it changes anything.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The kirana store counter',
      text: 'At Joseph’s kirana store, the rice, biscuits and oil sit behind the counter. You cannot help yourself. You ask for "two packets of biscuits", and Joseph checks that he has them, packs them and writes them on the bill himself.\n\nYou can read the bill, but you cannot write on it. Ask for minus three packets and he will just stare at you. Once your bag is tied up, anything more goes on a new bill. Because every item passes through Joseph, the bill always matches the bag.',
    },
    {
      kind: 'table',
      caption: 'Every part of the counter has a partner in the code.',
      columns: ['At the counter', 'The idea', 'In the food app'],
      rows: [
        ['Shelves behind the counter', 'Private data', '`items`, `status`'],
        ['Asking Joseph for two packets', 'Calling a method', '`addItem(burger, 2)`'],
        ['"Minus three packets? No."', 'Validation, then an error', 'A quantity of -3 is refused'],
        ['The bag is tied: new bill', 'Right request, wrong time', 'No new items once `PREPARING`'],
        ['The bill always matches the bag', 'An invariant', 'The total is calculated from the items'],
        ['Read the bill, never write on it', 'A getter, no setter', '`getStatus()`, no `setStatus(…)`'],
      ],
    },
    {
      kind: 'text',
      text: '**The data sits behind the counter. Callers ask, and the object decides.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Encapsulation', meaning: 'Keeping an object’s data private and allowing changes only through its methods, so the object can protect its own rules.' },
        { term: 'Invariant', meaning: 'A rule about an object that must be true whenever someone can look at it. Example: an order’s total is never negative.' },
        { term: 'Validation', meaning: 'Checking an input before accepting it, and refusing it if it breaks a rule.' },
        { term: 'Exception', meaning: 'An error object a method "throws" to stop at once and tell its caller something went wrong.' },
        { term: 'Getter and setter', meaning: 'A getter returns a field’s value, such as `getStatus()`. A setter replaces it, such as `setStatus(…)`.' },
        { term: 'Immutable', meaning: 'Describes an object whose fields never change after it is created.' },
      ],
    },
    { kind: 'heading', text: 'Private data, public behavior' },
    {
      kind: 'text',
      text: 'Here is the redesign as class diagrams. The data stays the same. What changes is who may change it, and how.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Order and OrderItem, before and after encapsulation',
        width: 800,
        height: 400,
        nodes: [orderBefore, itemBefore, orderPrivate, itemPrivate, orderFull, itemFull],
        edges: [
          { id: 'e-before', from: 'o-before', to: 'i-before', relation: 'composition', fromLabel: '1', toLabel: '0..*' },
          { id: 'e-private', from: 'o-private', to: 'i-private', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'e-mixed', from: 'o-full', to: 'i-private', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'e-full', from: 'o-full', to: 'i-full', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
        ],
        steps: [
          {
            title: 'Before: every field is public',
            caption: 'Every member has a `+`. Any code in the program can read and write any field, with any value. This is how Friday night happened.',
            focus: ['o-before', 'i-before'],
            activeEdges: ['e-before'],
            inspect: [
              {
                label: 'Changes any code can make',
                content: 'quantity:    2      -> -3          allowed\ntotalPaise:  36000  -> 0           allowed\nstatus:      PLACED -> DELIVERED   allowed',
                language: 'text',
              },
            ],
          },
          {
            title: 'Who keeps the rules?',
            caption: 'Nobody. The rules live in the heads of the programmers who call `Order`. Every caller must remember to update `totalPaise` and to check the status. One forgetful caller is enough to break them.',
            focus: ['o-before', 'i-before'],
            nodeState: { 'o-before': { tone: 'warn', badge: 'no guards' }, 'i-before': { tone: 'warn', badge: 'no guards' } },
          },
          {
            title: 'Step 1: make the fields private',
            caption: 'Every field gets a `-`. Code outside the class can no longer touch them. The stored `totalPaise` is dropped: the total will be calculated from the items, so it cannot fall out of date.',
            hide: ['o-before', 'i-before', 'e-before'],
            show: ['o-private', 'i-private', 'e-private'],
            focus: ['o-private', 'i-private'],
            activeEdges: ['e-private'],
          },
          {
            title: 'Step 2: Order offers behavior',
            caption: 'Instead of fields, `Order` now offers actions: add an item, start preparing, cancel. Each method checks the rules before it changes anything, the way Joseph checks before he packs.',
            hide: ['o-private', 'e-private'],
            show: ['o-full', 'e-mixed'],
            focus: ['o-full'],
            activeEdges: ['e-mixed'],
            inspect: [
              {
                label: 'Rules Order enforces',
                content: 'addItem         only while the order is PLACED\nstartPreparing  only from PLACED\ncancel          only from PLACED or PREPARING\ntotalPaise      calculated from the items',
                language: 'text',
              },
            ],
          },
          {
            title: 'Step 3: OrderItem checks itself',
            caption: '`OrderItem`’s constructor refuses a quantity outside 1 to 20. The limit is a static constant, shared by all items. Once created, an item cannot change, so it stays valid forever.',
            hide: ['i-private', 'e-mixed'],
            show: ['i-full', 'e-full'],
            focus: ['i-full'],
            activeEdges: ['e-full'],
            inspect: [{ label: 'Rule OrderItem enforces', content: 'quantity must be between 1 and MAX_QUANTITY (20)\nno method can change it afterward', language: 'text' }],
          },
          {
            title: 'Missing on purpose: setters',
            caption: 'There are getters, but no setters. Nothing like `setStatus` or `setQuantity` exists. A setter that accepts any value would reopen the hole that private fields closed.',
            focus: ['o-full', 'i-full'],
            activeEdges: ['e-full'],
            inspect: [
              {
                label: 'Not offered, and why',
                content: 'setStatus(s)      use startPreparing() or cancel()\nsetTotalPaise(t)  the total is calculated\nsetItems(list)    use addItem(menuItem, quantity)\nsetQuantity(q)    an OrderItem never changes',
                language: 'text',
              },
            ],
          },
          {
            title: 'The invariants now hold',
            caption: 'Because every change goes through a checked method, the rules are true at every moment someone can look. A bug that breaks one can only be inside `Order`, `OrderItem` or `MenuItem`.',
            focus: ['o-full', 'i-full'],
            activeEdges: ['e-full'],
            nodeState: { 'o-full': { tone: 'ok', badge: 'guarded' }, 'i-full': { tone: 'ok', badge: 'guarded' } },
            inspect: [
              {
                label: 'Always true',
                content: 'every quantity is between 1 and 20\nevery price is 0 or more\nso the total is never negative\nand the total always matches the items',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the code, starting with `OrderItem`. Its constructor checks the quantity, and if the check fails it **throws an exception**. Throwing stops the constructor at once and hands an error back to the caller, which never gets the invalid object.\n\n`IllegalArgumentException` is Java’s standard exception for a bad argument. TypeScript can throw JavaScript’s built-in `RangeError`, meant for a value outside the allowed range. TypeScript’s `number` also allows 2.5, so its version checks for a whole number too.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderItem.java',
      caption: 'OrderItem validates in its constructor and never changes afterward.',
      code: `public class OrderItem {
    public static final int MAX_QUANTITY = 20;

    private final MenuItem menuItem;
    private final int quantity;

    public OrderItem(MenuItem menuItem, int quantity) {
        if (quantity < 1 || quantity > MAX_QUANTITY) {
            throw new IllegalArgumentException(
                    "quantity must be 1 to " + MAX_QUANTITY + ", got " + quantity);
        }
        this.menuItem = Objects.requireNonNull(menuItem, "menuItem");
        this.quantity = quantity;
    }

    public MenuItem getMenuItem() {
        return menuItem;
    }

    public int getQuantity() {
        return quantity;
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
  static readonly MAX_QUANTITY = 20;

  private readonly menuItem: MenuItem;
  private readonly quantity: number;

  constructor(menuItem: MenuItem, quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > OrderItem.MAX_QUANTITY) {
      throw new RangeError(\`quantity must be 1 to \${OrderItem.MAX_QUANTITY}, got \${quantity}\`);
    }
    this.menuItem = menuItem;
    this.quantity = quantity;
  }

  getMenuItem(): MenuItem {
    return this.menuItem;
  }

  getQuantity(): number {
    return this.quantity;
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
      text: 'Notice what is missing: setters. Every field is `final`, so a quantity checked once stays valid. Java also calls `Objects.requireNonNull`, which throws at once if `menuItem` is `null`, meaning "no object at all". TypeScript’s strict mode refuses `null` for a `MenuItem` parameter at compile time.\n\nNow `Order`, with a second kind of exception. `IllegalStateException` means "the argument is fine, but the object is in the wrong state for this request", like adding food to an order already being cooked: Joseph’s tied-up bag. TypeScript uses a plain `Error` for this.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'Order: private data, and methods that check the rules before changing anything.',
      code: `public class Order {
    private final List<OrderItem> items = new ArrayList<>();
    private OrderStatus status = OrderStatus.PLACED;

    public void addItem(MenuItem menuItem, int quantity) {
        if (status != OrderStatus.PLACED) {
            throw new IllegalStateException("Cannot add items to an order that is " + status);
        }
        items.add(new OrderItem(menuItem, quantity));
    }

    public long totalPaise() {
        long total = 0;
        for (OrderItem item : items) {
            total += item.subtotalPaise();
        }
        return total;
    }

    public List<OrderItem> getItems() {
        return List.copyOf(items);  // a read-only copy: callers cannot change our list
    }

    public OrderStatus getStatus() {
        return status;
    }

    public void startPreparing() {
        if (status != OrderStatus.PLACED) {
            throw new IllegalStateException("Only a placed order can be prepared, not one that is " + status);
        }
        status = OrderStatus.PREPARING;
    }

    public void cancel() {
        if (status != OrderStatus.PLACED && status != OrderStatus.PREPARING) {
            throw new IllegalStateException("Cannot cancel an order that is " + status);
        }
        status = OrderStatus.CANCELLED;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly items: OrderItem[] = [];
  private status: OrderStatus = 'PLACED';

  addItem(menuItem: MenuItem, quantity: number): void {
    if (this.status !== 'PLACED') {
      throw new Error(\`Cannot add items to an order that is \${this.status}\`);
    }
    this.items.push(new OrderItem(menuItem, quantity));
  }

  totalPaise(): number {
    let total = 0;
    for (const item of this.items) {
      total += item.subtotalPaise();
    }
    return total;
  }

  getItems(): readonly OrderItem[] {
    return [...this.items]; // a copy: callers cannot change our array
  }

  getStatus(): OrderStatus {
    return this.status;
  }

  startPreparing(): void {
    if (this.status !== 'PLACED') {
      throw new Error(\`Only a placed order can be prepared, not one that is \${this.status}\`);
    }
    this.status = 'PREPARING';
  }

  cancel(): void {
    if (this.status !== 'PLACED' && this.status !== 'PREPARING') {
      throw new Error(\`Cannot cancel an order that is \${this.status}\`);
    }
    this.status = 'CANCELLED';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each method that changes the order throws before touching anything if the request breaks a rule. There is no stored total any more: `totalPaise()` adds up the subtotals when asked, so it cannot fall out of date. `getItems()` hands out a copy, for a reason you will see shortly.\n\n**Every change goes through a method, and every method checks first.**',
    },
    { kind: 'heading', text: 'Watching the order defend itself' },
    {
      kind: 'text',
      text: 'Let’s replay Friday night with the new classes and watch where each bad request stops.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The order refuses requests that break its rules',
        width: 800,
        height: 330,
        nodes: [caller, orderObj, lineObj],
        edges: [
          { id: 'c-o', from: 'code', to: 'order' },
          { id: 'o-l', from: 'order', to: 'line', hidden: true },
        ],
        steps: [
          {
            title: 'A new, empty order',
            caption: 'Priya starts an order. It begins as `PLACED` with no items. Its fields are private, so the panel below shows what only the order itself can see.',
            focus: ['order'],
            inspect: [{ label: 'order (private fields)', content: 'status = PLACED\nitems  = []\n\ntotalPaise()  -> 0', language: 'text' }],
          },
          {
            title: 'Asking to add two burgers',
            caption: 'Priya taps Add twice on the veg burger. Your code cannot push into the item list. It can only ask, by calling `addItem`.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            packets: [{ path: ['code', 'order'], label: 'addItem(burger, 2)' }],
          },
          {
            title: 'The order creates the item',
            caption: 'The status is `PLACED`, so `addItem` goes ahead and calls `new OrderItem(burger, 2)`. The constructor checks the quantity first. 2 is between 1 and 20, so the item is created.',
            show: ['line', 'o-l'],
            focus: ['order', 'line'],
            activeEdges: ['o-l'],
            nodeState: { line: { tone: 'ok', badge: 'valid' } },
            packets: [{ path: ['order', 'line'], label: 'new OrderItem(…)' }],
            inspect: [{ label: 'line (private fields)', content: 'menuItem = Veg Burger (18000 paise)\nquantity = 2', language: 'text' }],
          },
          {
            title: 'The item is added',
            caption: 'The order stores the item in its private list and returns. The total is calculated when someone asks, so it comes to ₹360 without anyone updating it.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            packets: [{ path: ['order', 'code'], label: 'done', tone: 'response' }],
            inspect: [{ label: 'order (private fields)', content: 'status = PLACED\nitems  = [ 2 x Veg Burger ]\n\ntotalPaise()  -> 36000', language: 'text' }],
          },
          {
            title: 'Asking for a negative quantity',
            caption: 'A bug elsewhere in your code asks for -3 portions of fries. With public fields, this would have gone straight in.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            packets: [{ path: ['code', 'order'], label: 'addItem(fries, -3)', tone: 'error' }],
          },
          {
            title: 'The constructor refuses',
            caption: '`addItem` calls `new OrderItem(fries, -3)`. The constructor throws, so no order item is ever handed back. The exception also stops `addItem` before it reaches the list.',
            focus: ['order'],
            nodeState: { order: { tone: 'error', badge: 'rejected' } },
            inspect: [{ label: 'Exception thrown', content: 'IllegalArgumentException:\n  quantity must be 1 to 20, got -3', language: 'text' }],
          },
          {
            title: 'The error goes back to the caller',
            caption: 'The exception travels back to your code, which can catch it and show a message. The order is exactly as it was.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            packets: [{ path: ['order', 'code'], label: 'exception', tone: 'error' }],
            inspect: [{ label: 'order (unchanged)', content: 'status = PLACED\nitems  = [ 2 x Veg Burger ]\n\ntotalPaise()  -> 36000', language: 'text' }],
          },
          {
            title: 'The kitchen starts cooking',
            caption: 'The restaurant accepts the order. `startPreparing()` is allowed from `PLACED`, so the status moves to `PREPARING`.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            nodeState: { order: { tone: 'busy', badge: 'PREPARING' } },
            packets: [
              { path: ['code', 'order'], label: 'startPreparing()' },
              { path: ['order', 'code'], label: 'done', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Too late to add fries',
            caption: 'Priya remembers she wanted fries. One portion is a fine quantity, but the order is in the wrong state, so `addItem` throws before creating anything.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            nodeState: { order: { tone: 'error', badge: 'rejected' } },
            packets: [
              { path: ['code', 'order'], label: 'addItem(fries, 1)' },
              { path: ['order', 'code'], label: 'exception', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Exception thrown', content: 'IllegalStateException:\n  Cannot add items to an order that is PREPARING', language: 'text' }],
          },
          {
            title: 'A valid cancel',
            caption: 'Then the order is cancelled. That is allowed while it is `PREPARING`, so the status moves to `CANCELLED`. Every change in this story went through a method that checked the rules.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            nodeState: { order: { tone: 'warn', badge: 'CANCELLED' } },
            packets: [
              { path: ['code', 'order'], label: 'cancel()' },
              { path: ['order', 'code'], label: 'done', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'order (private fields)', content: 'status = CANCELLED\nitems  = [ 2 x Veg Burger ]', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The same story as code. `try` runs some code, and `catch` handles an exception if one is thrown, so the program can carry on.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Valid and invalid requests, with the printed output.',
      code: `public class Main {
    public static void main(String[] args) {
        MenuItem burger = new MenuItem("Veg Burger", 18000);
        MenuItem fries = new MenuItem("Fries", 12000);
        Order order = new Order();

        order.addItem(burger, 2);
        System.out.println(order.totalPaise());  // 36000

        try {
            order.addItem(fries, -3);
        } catch (IllegalArgumentException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
        // Rejected: quantity must be 1 to 20, got -3

        order.startPreparing();
        try {
            order.addItem(fries, 1);
        } catch (IllegalStateException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
        // Rejected: Cannot add items to an order that is PREPARING

        order.cancel();
        System.out.println(order.getStatus());   // CANCELLED
        System.out.println(order.totalPaise());  // 36000
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const burger = new MenuItem('Veg Burger', 18000);
const fries = new MenuItem('Fries', 12000);
const order = new Order();

order.addItem(burger, 2);
console.log(order.totalPaise()); // 36000

try {
  order.addItem(fries, -3);
} catch (e) {
  if (e instanceof Error) console.log(\`Rejected: \${e.message}\`);
}
// Rejected: quantity must be 1 to 20, got -3

order.startPreparing();
try {
  order.addItem(fries, 1);
} catch (e) {
  if (e instanceof Error) console.log(\`Rejected: \${e.message}\`);
}
// Rejected: Cannot add items to an order that is PREPARING

order.cancel();
console.log(order.getStatus()); // CANCELLED
console.log(order.totalPaise()); // 36000`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Two burgers went in: 36000 paise, or ₹360. The -3 fries were refused inside `OrderItem`’s constructor, leaving the order as it was. Once the kitchen started, even one portion of fries was refused: wrong state. Cancelling was still allowed.\n\nThe rules also build on each other. `MenuItem` guarantees a price of ₹0 or more, and `OrderItem` a quantity from 1 to 20. So every subtotal is ₹0 or more, and `Order` can promise a total that is never negative without checking it anywhere. **Each class keeps its own small rules, and the big rule follows.**',
    },
    { kind: 'heading', text: 'Getters yes, blind setters no' },
    {
      kind: 'text',
      text: 'Private fields are only half the job. A common habit is to add a getter and a setter for every private field. But a setter such as `setStatus(OrderStatus status)` that accepts any value gives back everything the private field took away. It is Joseph letting customers write on the bill, as long as they borrow his pen.\n\nAsk what the object should *do*, not which fields others may change. Name each method after a real action, and let it check the rules for that action.',
    },
    {
      kind: 'table',
      columns: ['Blind setter', 'What to offer instead', 'Why'],
      rows: [
        ['`setStatus(status)`', '`startPreparing()`, `cancel()`', 'Each action checks that it is allowed from the current status.'],
        ['`setTotalPaise(total)`', 'Nothing: `totalPaise()` calculates it', 'A total that is calculated can never disagree with the items.'],
        ['`setItems(list)`', '`addItem(menuItem, quantity)`', 'Each new item is validated on the way in.'],
        ['`setQuantity(quantity)`', 'Nothing: create a new `OrderItem`', 'An item that never changes stays valid once its constructor has checked it.'],
      ],
    },
    {
      kind: 'text',
      text: 'Getters need care too. If `getItems()` returned the private list itself, a caller could add to it and skip `addItem`. So Java returns `List.copyOf(items)`, an unmodifiable copy that throws if anyone tries to change it. TypeScript returns a copy typed `readonly OrderItem[]`, so the compiler refuses changes too.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Tell, don’t ask',
      text: 'Compare two ways to cancel. Asking: the caller reads `order.getStatus()`, decides whether cancelling is allowed, then sets the status. Telling: the caller calls `order.cancel()`, and the order decides. Telling keeps the rule in one place.\n\nMartin Fowler describes [Tell-Don’t-Ask](https://martinfowler.com/bliki/TellDontAsk.html) as a principle that helps people remember that object orientation is about bundling data with the functions that use it. He adds a caution: "But personally, I don’t use tell-dont-ask." His aim is the same, keeping data and behavior together, without banning every getter. Reading the status to show it on a screen is fine.',
    },
    {
      kind: 'think',
      question: 'Why not make every field private and give each one a getter and a setter? Isn’t that encapsulation?',
      answer: 'It looks like encapsulation, but it protects nothing. If `setQuantity(int)` accepts any value, a caller can still set -3, just with longer code. Encapsulation is about the object protecting its rules, and that needs methods built around actions, each checking the rule for that action. Private fields are the tool. Guarded behavior is the goal.',
    },
    { kind: 'heading', text: 'A first look at immutability' },
    {
      kind: 'text',
      text: '`OrderItem` has only `final` fields and no method that changes them, so once its constructor has run, it never changes. An object like that is **immutable**. It is the easiest kind to keep valid: check the rules once, in the constructor, and they hold forever. It is also safe to share, because nobody can change it behind your back.\n\nThe documentation for `java.time.LocalDate` says: "This class is immutable and thread-safe." Its `plusDays` method returns a new date instead of changing the old one. [Entities and value objects](lesson:entities-and-value-objects) goes deeper.',
    },
    { kind: 'heading', text: 'private in Java and private in TypeScript' },
    {
      kind: 'text',
      text: 'The keyword is the same, but the protection is not.\n\nIn Java, `private` is checked by the compiler, and the Java virtual machine checks it again when the program runs. Special tools such as reflection can sometimes get around it, but ordinary code cannot.\n\nIn TypeScript, `private` is checked only by the compiler; the TypeScript Handbook calls such fields "soft private". Compiled to JavaScript, the keyword disappears, and the field becomes a normal property any code can read at run time. JavaScript’s own private fields, written with `#` before the name, are "hard private": the JavaScript engine itself blocks access from outside the class.',
    },
    {
      kind: 'text',
      text: 'The difference matters for secrets. Here is a card payment that must never reveal the full card number. The TypeScript version uses `#cardNumber`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CardPayment.java',
      caption: 'A card number that stays hidden. Java has one kind of private, enforced by the compiler and the JVM.',
      code: `public class CardPayment {
    private final String cardNumber;

    public CardPayment(String cardNumber) {
        this.cardNumber = cardNumber;
    }

    public String maskedNumber() {
        return "**** " + cardNumber.substring(cardNumber.length() - 4);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cardPayment.ts',
          code: `class CardPayment {
  // "#" makes the field private at run time too, not only at compile time.
  readonly #cardNumber: string;

  constructor(cardNumber: string) {
    this.#cardNumber = cardNumber;
  }

  maskedNumber(): string {
    return \`**** \${this.#cardNumber.slice(-4)}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'What outside code can and cannot see.',
      code: `public class Main {
    public static void main(String[] args) {
        CardPayment card = new CardPayment("4242424242424242");
        System.out.println(card.maskedNumber());  // **** 4242

        // The next line would not compile:
        // System.out.println(card.cardNumber);
        // error: cardNumber has private access in CardPayment
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const card = new CardPayment('4242424242424242');
console.log(card.maskedNumber()); // **** 4242

// A # field is not a property, so it does not show up when the object is turned into JSON.
console.log(JSON.stringify(card)); // {}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Both versions printed `**** 4242`. The commented-out Java line is what the compiler refuses: reading a private field from outside. TypeScript also printed `{}`, because a `#` field is not a property, so JSON never sees it.\n\nWith `private readonly cardNumber` instead, `card.cardNumber` would still fail to compile, but `JSON.stringify(card)` would print `{"cardNumber":"4242424242424242"}` at run time. One stray log line would leak the full card number.\n\nFor everyday TypeScript, `private` is fine, and it matches the UML `-` sign. Reach for `#` when a value must stay hidden at run time. **TypeScript’s `private` is a promise the compiler keeps. A `#` field is a lock the engine keeps.**',
    },
  ],
  takeaways: [
    '**Encapsulation** means private data plus public methods that protect the object’s rules. Callers ask; they never change fields directly.',
    'An **invariant** is a rule that is always true, such as "the total is never negative". Check inputs in constructors and methods, and throw an exception when a rule would break.',
    'Prefer methods named after actions (`cancel()`, `addItem(…)`) to blind setters. Calculate totals instead of storing them.',
    'Getters must not leak private collections: return an unmodifiable copy.',
    'Objects that never change, like `OrderItem`, are the easiest to keep valid: check once in the constructor.',
    'Java’s `private` is enforced by the compiler and the JVM. TypeScript’s `private` is compile-time only; `#` fields are private at run time too.',
  ],
  explainIt:
    'Encapsulation means an object keeps its data private and exposes behavior instead, so it can protect its own rules, called invariants. It works like a shop counter: you ask, and the shopkeeper checks. In a food delivery app, `Order` keeps its items and status private. Callers use `addItem`, `startPreparing` and `cancel`, and each method checks the request first, throwing an exception otherwise. The total is calculated from the items, so it never goes stale, and `OrderItem` validates its quantity in the constructor and never changes afterward. I avoid blind setters, which undo the protection, and I return copies of internal lists. TypeScript’s `private` is only checked at compile time, so for real secrets I use `#` fields.',
  references: [
    {
      title: 'Tell Don’t Ask',
      url: 'https://martinfowler.com/bliki/TellDontAsk.html',
      source: 'Martin Fowler',
      note: 'A short page on keeping data and behavior together, with an honest note on where the rule stops helping.',
    },
    {
      title: 'Controlling Access to Members of a Class',
      url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'Java’s access levels, with the tutorial’s own advice: use `private` unless you have a good reason not to, and avoid public fields except for constants.',
    },
    {
      title: 'Classes',
      url: 'https://www.typescriptlang.org/docs/handbook/2/classes.html',
      source: 'TypeScript Handbook',
      note: 'How `public`, `protected` and `private` work in TypeScript, and why `private` is only soft private.',
    },
    {
      title: 'Private elements',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements',
      source: 'MDN Web Docs',
      note: 'JavaScript’s `#` private fields and methods, which stay private at run time.',
    },
  ],
});
