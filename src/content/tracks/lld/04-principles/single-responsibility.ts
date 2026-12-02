import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: who asks for changes ---------- */

const actor = (id: string, label: string, sublabel: string, y: number, info: string): DiagramNode => ({
  id,
  label,
  sublabel,
  kind: 'user',
  x: 120,
  y,
  w: 160,
  hidden: true,
  info,
});

const marketing = actor('marketing', 'Marketing', 'discount rules', 80, 'The people who run promotions. They decide who gets a discount and how much.');
const support = actor('support', 'Support', 'receipt wording', 200, 'The people who answer customers. They decide what a receipt says, because confused customers call them.');
const dataTeam = actor('data', 'Data team', 'storage format', 320, 'The people who run the servers and the database. They decide where orders are stored and in what format.');

const mixedService: DiagramNode = {
  id: 'svc',
  label: 'OrderService',
  kind: 'class',
  x: 545,
  y: 200,
  members: [
    '- savedRows: List<String>',
    '---',
    '+ placeOrder(...): boolean',
    '- priceOf(items: List<OrderItem>): long',
    '- receiptText(total: long): String',
    '- formatPaise(paise: long): String',
  ],
  info: '**OrderService** before the split. `placeOrder` prices the order, takes the payment, saves a row and emails a receipt. The saved row and the receipt both use one helper, `formatPaise`.',
};

/* ---------- Diagram 2: the split, as a class diagram ---------- */

const coordinator: DiagramNode = {
  id: 'svc2',
  label: 'OrderService',
  kind: 'class',
  x: 375,
  y: 90,
  members: ['- pricing: PriceCalculator', '- store: OrderStore', '- notifier: ReceiptNotifier', '---', '+ placeOrder(...): boolean'],
  info: '**OrderService** after the split. It holds one object for each job and calls them in order. It contains no business rules of its own.',
};

const calcBox: DiagramNode = {
  id: 'calc',
  label: 'PriceCalculator',
  kind: 'class',
  x: 140,
  y: 320,
  members: ['+ totalPaise(...): long'],
  hidden: true,
  info: '**PriceCalculator** owns the discount rules. It takes the items and returns the amount to charge, in paise.',
};

const storeBox: DiagramNode = {
  id: 'store',
  label: 'OrderStore',
  kind: 'class',
  x: 400,
  y: 320,
  members: ['- savedRows: List<String>', '---', '+ save(...): void'],
  hidden: true,
  info: '**OrderStore** owns how orders are saved. Today it keeps text rows of whole paise in a list. A database version would replace only this class.',
};

const notifierBox: DiagramNode = {
  id: 'notifier',
  label: 'ReceiptNotifier',
  kind: 'class',
  x: 650,
  y: 320,
  members: ['+ sendReceipt(...): void', '- formatForPeople(paise: long): String'],
  hidden: true,
  info: '**ReceiptNotifier** owns the receipt: what it says and how it is sent. It takes the customer and the total, and formats the money the way people read it with its own private helper.',
};

const paymentIface: DiagramNode = {
  id: 'pm',
  label: 'PaymentMethod',
  kind: 'class',
  stereotype: 'interface',
  x: 670,
  y: 90,
  members: ['+ pay(amountPaise: long): boolean'],
  hidden: true,
  info: '**PaymentMethod**, from [Abstraction and interfaces](lesson:abstraction-and-interfaces). Payment was already its own responsibility, behind this interface.',
};

/* ---------- Diagram 3: one order at run time ---------- */

const code: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'checkout',
  kind: 'generic',
  x: 100,
  y: 210,
  w: 140,
  info: 'The checkout code. It builds the service once and calls `placeOrder` for each order.',
};

const serviceObj: DiagramNode = {
  id: 'service',
  label: 'service: OrderService',
  kind: 'object',
  x: 335,
  y: 210,
  w: 210,
  info: 'The coordinator. It knows the order of the steps, and nothing about how any step works.',
};

const obj = (id: string, label: string, y: number, info: string): DiagramNode => ({ id, label, kind: 'object', x: 650, y, w: 240, info });

const pricingObj = obj('pricing', 'pricing: PriceCalculator', 60, 'Knows the discount rule: 10% off orders of ₹300 or more.');
const cardObj = obj('card', 'card: CardPayment', 160, 'Asha’s card, the one ending in 4242.');
const storeObj = obj('store', 'store: OrderStore', 260, 'Keeps saved orders as text rows, with amounts in whole paise.');
const notifierObj = obj('notifier', 'notifier: ReceiptNotifier', 360, 'Writes the receipt, with the amount the way people read it, and emails it.');

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Wednesday, 9 am. The support team’s phones start ringing. Asha is the first caller: her receipt says she paid ₹43200 for two veg burgers and fries. Her bank app says ₹432. By ten o’clock the team has taken dozens of calls like hers.\n\nNobody touched the receipt code. On Tuesday, the data team asked for a small change to how orders are saved, and a careful developer made it. The change was correct. It also broke every receipt. How can a correct change for one team break something for another? The **single responsibility principle**, the S in SOLID, is the answer.',
    },
    {
      kind: 'text',
      text: 'Its name suggests “a class should do only one thing”. Taken literally, that leads to classes with one method each. That is not the principle. Its author, Robert C. Martin, stated it in terms of **change**: each module "should have one and only one reason to change". Then he asked what counts as a reason, and answered: "This principle is about people."',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Responsibility', meaning: 'In this principle, a reason for the code to change. Not a task or a method.' },
        { term: 'Actor', meaning: 'A group of people who ask for the same kind of change, such as the marketing team or the support team.' },
        { term: 'Coordinator', meaning: 'A class that calls other objects in the right order but holds no business rules itself.' },
      ],
    },
    { kind: 'heading', text: 'The code behind Wednesday’s calls' },
    {
      kind: 'text',
      text: 'Here is the order service from [Coupling and cohesion](lesson:coupling-and-cohesion), with payment already behind the `PaymentMethod` interface from [Abstraction and interfaces](lesson:abstraction-and-interfaces). First, the small classes it uses. `MenuItem` is a dish with its price in paise.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuItem.java',
      caption: 'A dish on the menu.',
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
      kind: 'text',
      text: '`OrderItem` is one line of the order, with its own subtotal.',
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
      text: '`Customer` needs only a name and an email address here.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Customer.java',
      caption: 'Who placed the order.',
      code: `public class Customer {
    private final String name;
    private final String email;

    public Customer(String name, String email) {
        this.name = name;
        this.email = email;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'customer.ts',
          code: `class Customer {
  private readonly name: string;
  private readonly email: string;

  constructor(name: string, email: string) {
    this.name = name;
    this.email = email;
  }

  getName(): string {
    return this.name;
  }

  getEmail(): string {
    return this.email;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The payment contract and one way to pay, both the same as in earlier lessons.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentMethod.java',
      caption: 'The payment contract.',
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
      filename: 'CardPayment.java',
      caption: 'Paying by card.',
      code: `public class CardPayment implements PaymentMethod {
    private final String cardNumber;

    public CardPayment(String cardNumber) {
        this.cardNumber = cardNumber;
    }

    @Override
    public boolean pay(long amountPaise) {
        String last4 = cardNumber.substring(cardNumber.length() - 4);
        System.out.println("Charged " + amountPaise + " paise to card ending " + last4);
        return true;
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
    console.log(\`Charged \${amountPaise} paise to card ending \${this.cardNumber.slice(-4)}\`);
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the service. Notice the small helper at the bottom, `formatPaise`. It turns 43200 paise into the text `432.00`. Two places use it: the row that gets saved, and the receipt that Asha reads.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderService.java',
      caption: 'The problem: pricing, saving and receipts in one class, with a shared helper.',
      code: `import java.util.ArrayList;
import java.util.List;

public class OrderService {
    private final List<String> savedRows = new ArrayList<>();

    public boolean placeOrder(Customer customer, List<OrderItem> items, PaymentMethod payment) {
        long total = priceOf(items);
        if (!payment.pay(total)) {
            return false;
        }
        String row = customer.getEmail() + "," + formatPaise(total);
        savedRows.add(row);
        System.out.println("Saved row: " + row);
        System.out.println("Email to " + customer.getEmail() + ": " + receiptText(total));
        return true;
    }

    // The discount rule: 10% off orders of ₹300 (30000 paise) or more
    private long priceOf(List<OrderItem> items) {
        long subtotal = 0;
        for (OrderItem item : items) {
            subtotal += item.subtotalPaise();
        }
        return subtotal >= 30000 ? subtotal - subtotal / 10 : subtotal;
    }

    // What the customer reads on the receipt
    private String receiptText(long total) {
        return "You paid ₹" + formatPaise(total);
    }

    // 43200 -> "432.00"
    private String formatPaise(long paise) {
        return String.format("%d.%02d", paise / 100, paise % 100);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderService.ts',
          code: `class OrderService {
  private readonly savedRows: string[] = [];

  placeOrder(customer: Customer, items: OrderItem[], payment: PaymentMethod): boolean {
    const total = this.priceOf(items);
    if (!payment.pay(total)) {
      return false;
    }
    const row = \`\${customer.getEmail()},\${this.formatPaise(total)}\`;
    this.savedRows.push(row);
    console.log(\`Saved row: \${row}\`);
    console.log(\`Email to \${customer.getEmail()}: \${this.receiptText(total)}\`);
    return true;
  }

  // The discount rule: 10% off orders of ₹300 (30000 paise) or more
  private priceOf(items: OrderItem[]): number {
    let subtotal = 0;
    for (const item of items) {
      subtotal += item.subtotalPaise();
    }
    return subtotal >= 30000 ? subtotal - Math.trunc(subtotal / 10) : subtotal;
  }

  // What the customer reads on the receipt
  private receiptText(total: number): string {
    return \`You paid ₹\${this.formatPaise(total)}\`;
  }

  // 43200 -> "432.00"
  private formatPaise(paise: number): string {
    return \`\${Math.trunc(paise / 100)}.\${String(paise % 100).padStart(2, '0')}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The class is short, and it works. To see why it’s fragile anyway, ask who requests its changes. Then replay Tuesday.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Three actors, one class',
        width: 800,
        height: 400,
        nodes: [marketing, support, dataTeam, mixedService],
        edges: [
          { id: 'm-s', from: 'marketing', to: 'svc', hidden: true },
          { id: 'sup-s', from: 'support', to: 'svc', hidden: true },
          { id: 'd-s', from: 'data', to: 'svc', hidden: true },
        ],
        steps: [
          {
            title: 'A short class',
            caption: '`OrderService` has one public method and three private ones. On its own, nothing looks wrong.',
            focus: ['svc'],
          },
          {
            title: 'Marketing owns the discount',
            caption: 'The rule in `priceOf`, 10% off orders of ₹300 or more, is a marketing decision. Changes to it come from the marketing team.',
            show: ['marketing', 'm-s'],
            focus: ['marketing', 'svc'],
            activeEdges: ['m-s'],
          },
          {
            title: 'Support owns the receipt',
            caption: 'What `receiptText` says is decided by the support team. They answer the calls when a receipt confuses a customer.',
            show: ['support', 'sup-s'],
            focus: ['support', 'svc'],
            activeEdges: ['sup-s'],
          },
          {
            title: 'The data team owns storage',
            caption: 'How orders are saved, today a text row like `asha@example.com,432.00`, is decided by the people who run the database.',
            show: ['data', 'd-s'],
            focus: ['data', 'svc'],
            activeEdges: ['d-s'],
          },
          {
            title: 'Two actors share a helper',
            caption: 'The saved row and `receiptText` both call `formatPaise`. It was written once to avoid repeating the formatting code. Now the data team and support both depend on it.',
            focus: ['svc'],
            inspect: [{ label: 'Who uses formatPaise', content: 'saved row    (data team) -> formatPaise\nreceiptText  (support)   -> formatPaise', language: 'text' }],
          },
          {
            title: 'Tuesday: the data team asks for a change',
            caption: 'The new database import wants whole paise, with no decimal point: `43200`, not `432.00`. A developer sees that the row uses `formatPaise`, and changes `formatPaise` to return plain paise.',
            focus: ['data', 'svc'],
            activeEdges: ['d-s'],
            packets: [{ path: ['data', 'svc'], label: 'plain paise' }],
            nodeState: { svc: { badge: 'helper edited' } },
          },
          {
            title: 'The import works',
            caption: 'Saved rows now read `asha@example.com,43200`. The data team checks the import and is happy.',
            focus: ['data', 'svc'],
            nodeState: { data: { tone: 'ok', badge: 'done' } },
            inspect: [{ label: 'Saved row', content: 'asha@example.com,43200', language: 'text' }],
          },
          {
            title: 'Wednesday: the receipts are wrong',
            caption: 'The receipt also calls `formatPaise`, so it now says "You paid ₹43200". Asha thinks she was charged ₹43,200 for dinner, and calls support. Support never asked for any change.',
            focus: ['support', 'svc'],
            activeEdges: ['sup-s'],
            packets: [{ path: ['svc', 'support'], label: 'wrong receipts', tone: 'error' }],
            nodeState: { support: { tone: 'error', badge: 'complaints' } },
            inspect: [
              { label: 'Receipt before', content: 'You paid ₹432.00', language: 'text' },
              { label: 'Receipt after', content: 'You paid ₹43200', language: 'text' },
            ],
          },
          {
            title: 'One class, three reasons to change',
            caption: 'The change was correct for the team that asked. It broke something for a different team, because their code lived in the same class and shared a helper. This is the failure the principle exists to prevent.',
            focus: ['marketing', 'support', 'data', 'svc'],
            activeEdges: ['m-s', 'sup-s', 'd-s'],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'One pot, two kinds of customer',
      text: 'Lakshmi runs a tiffin service in Pune. She cooks lunch for two groups: an office near the station, and a home for older people down her road. Both order dal, so she cooks one big pot.\n\nOne week the office asks for spicier dal. She adds chillies to the pot, and the office is happy. The next afternoon the home calls: nobody there could eat lunch. The office was right to ask, and Lakshmi was right to listen. The mistake was one pot for two groups who want different things.',
    },
    {
      kind: 'table',
      caption: 'Every part of the tiffin story has a partner in the code.',
      columns: ['In Lakshmi’s kitchen', 'In the principle', 'In the food app'],
      rows: [
        ['The office, and the home', '**Actors**: groups who ask for changes', 'The data team, and support'],
        ['One pot of dal for both', 'One piece of code serving two actors', '`formatPaise`, shared by row and receipt'],
        ['“More chilli, please”', 'A change request from one actor', 'Saved rows in plain paise'],
        ['A lunch the home cannot eat', 'A break for an actor who asked for nothing', 'Receipts that say ₹43200'],
        ['Two pots', 'One class per actor', '`OrderStore` and `ReceiptNotifier`'],
      ],
    },
    {
      kind: 'text',
      text: '**Two groups who want different things need two pots, even when the dal looks the same today.**',
    },
    { kind: 'heading', text: 'The principle, precisely' },
    {
      kind: 'text',
      text: 'Martin wrote the principle down in the late 1990s, building on older ideas about coupling, cohesion and dividing systems into modules. In a 2014 article he explains it with a company’s executives. The finance chief owns pay rules. The operations chief owns reports. The technology chief owns the database. Code that mixes their concerns lets a change for one break something for another.\n\nHis summary is a rule you can apply directly: "Gather together the things that change for the same reasons. Separate those things that change for different reasons."',
    },
    {
      kind: 'text',
      text: 'In his 2017 book *Clean Architecture*, Martin rewords the principle around actors. A module should be responsible to one, and only one, actor. An actor is a group of people who want the same kind of change, not one person: one person can belong to several actors, and an actor can be a whole team.\n\nSo the useful question about a class is not “how many things does it do?”. It is “**who** would ask me to change this?”. If the honest answer names more than one actor, the class has more than one responsibility.\n\n**Before you ask what a class does, ask who can make you change it.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Not the same as “do one thing”',
      text: 'There is a separate guideline that a *function* should do one thing. It is about keeping each method small, and [Clean classes and methods](lesson:clean-classes-and-methods) covers it. The single responsibility principle is about classes and modules, and about who causes them to change. A class can have many methods and still serve one actor.',
    },
    { kind: 'heading', text: 'One class per actor' },
    {
      kind: 'text',
      text: 'Give each actor its own class: its own pot. Payment already has one. Pricing, saving and receipts each get one, and `OrderService` keeps only the order of the steps. First the pricing rules, which change when marketing asks.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PriceCalculator.java',
      caption: 'Pricing: the only class marketing’s requests touch.',
      code: `public class PriceCalculator {
    private static final long DISCOUNT_THRESHOLD_PAISE = 30000;
    private static final int DISCOUNT_PERCENT = 10;

    public long totalPaise(List<OrderItem> items) {
        long subtotal = 0;
        for (OrderItem item : items) {
            subtotal += item.subtotalPaise();
        }
        if (subtotal >= DISCOUNT_THRESHOLD_PAISE) {
            return subtotal - subtotal * DISCOUNT_PERCENT / 100;
        }
        return subtotal;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'priceCalculator.ts',
          code: `class PriceCalculator {
  private static readonly DISCOUNT_THRESHOLD_PAISE = 30000;
  private static readonly DISCOUNT_PERCENT = 10;

  totalPaise(items: OrderItem[]): number {
    let subtotal = 0;
    for (const item of items) {
      subtotal += item.subtotalPaise();
    }
    if (subtotal >= PriceCalculator.DISCOUNT_THRESHOLD_PAISE) {
      return subtotal - Math.trunc((subtotal * PriceCalculator.DISCOUNT_PERCENT) / 100);
    }
    return subtotal;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The rule’s numbers are now named constants at the top of the class: ₹300 is 30000 paise. Marketing’s next request means editing this file and nothing else.\n\nNext, saving, which changes when the data team asks. It stores whole paise, exactly what Tuesday’s request wanted.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderStore.java',
      caption: 'Storage: the only class the data team’s requests touch.',
      code: `public class OrderStore {
    private final List<String> savedRows = new ArrayList<>();

    public void save(Customer customer, long totalPaise) {
        String row = customer.getEmail() + "," + totalPaise;
        savedRows.add(row);
        System.out.println("Saved row: " + row);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderStore.ts',
          code: `class OrderStore {
  private readonly savedRows: string[] = [];

  save(customer: Customer, totalPaise: number): void {
    const row = \`\${customer.getEmail()},\${totalPaise}\`;
    this.savedRows.push(row);
    console.log(\`Saved row: \${row}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Moving to a real database later means replacing this class, and no pricing or receipt code can break along the way. The [Repository](lesson:repository-pattern) lesson shows how to put such a class behind an interface.\n\nLast, the receipt, which changes when support asks. It formats money for people, `₹432.00`, with its own private helper. Nothing else uses that helper, so no other team can change it by accident.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ReceiptNotifier.java',
      caption: 'Receipts: the only class support’s requests touch.',
      code: `public class ReceiptNotifier {
    public void sendReceipt(Customer customer, long totalPaise) {
        String text = "You paid ₹" + formatForPeople(totalPaise);
        System.out.println("Email to " + customer.getEmail() + ": " + text);
    }

    private String formatForPeople(long paise) {
        return String.format("%d.%02d", paise / 100, paise % 100);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'receiptNotifier.ts',
          code: `class ReceiptNotifier {
  sendReceipt(customer: Customer, totalPaise: number): void {
    const text = \`You paid ₹\${this.formatForPeople(totalPaise)}\`;
    console.log(\`Email to \${customer.getEmail()}: \${text}\`);
  }

  private formatForPeople(paise: number): string {
    return \`\${Math.trunc(paise / 100)}.\${String(paise % 100).padStart(2, '0')}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'What’s left of `OrderService` is a **coordinator**. It receives its three helpers through the constructor, and its one method calls them in order. It holds no discount numbers, no row format and no receipt wording.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderService.java',
      caption: 'The coordinator: the steps of placing an order, and nothing else.',
      code: `public class OrderService {
    private final PriceCalculator pricing;
    private final OrderStore store;
    private final ReceiptNotifier notifier;

    public OrderService(PriceCalculator pricing, OrderStore store, ReceiptNotifier notifier) {
        this.pricing = pricing;
        this.store = store;
        this.notifier = notifier;
    }

    public boolean placeOrder(Customer customer, List<OrderItem> items, PaymentMethod payment) {
        long total = pricing.totalPaise(items);
        if (!payment.pay(total)) {
            return false;
        }
        store.save(customer, total);
        notifier.sendReceipt(customer, total);
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderService.ts',
          code: `class OrderService {
  private readonly pricing: PriceCalculator;
  private readonly store: OrderStore;
  private readonly notifier: ReceiptNotifier;

  constructor(pricing: PriceCalculator, store: OrderStore, notifier: ReceiptNotifier) {
    this.pricing = pricing;
    this.store = store;
    this.notifier = notifier;
  }

  placeOrder(customer: Customer, items: OrderItem[], payment: PaymentMethod): boolean {
    const total = this.pricing.totalPaise(items);
    if (!payment.pay(total)) {
      return false;
    }
    this.store.save(customer, total);
    this.notifier.sendReceipt(customer, total);
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Here is the new structure as a class diagram.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One class per actor, and a coordinator',
        width: 800,
        height: 400,
        nodes: [coordinator, calcBox, storeBox, notifierBox, paymentIface],
        edges: [
          { id: 'svc-calc', from: 'svc2', to: 'calc', relation: 'association', toLabel: '1', hidden: true },
          { id: 'svc-store', from: 'svc2', to: 'store', relation: 'association', toLabel: '1', hidden: true },
          { id: 'svc-notifier', from: 'svc2', to: 'notifier', relation: 'association', toLabel: '1', hidden: true },
          { id: 'svc-pm', from: 'svc2', to: 'pm', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'The coordinator',
            caption: '`OrderService` now has three private fields, one per helper, and a single public method. `placeOrder(...)` takes the customer, the items and the payment method.',
            focus: ['svc2'],
          },
          {
            title: 'Pricing has its own class',
            caption: 'The association line means `OrderService` keeps a `PriceCalculator` in a field. Marketing’s requests now change only `PriceCalculator`.',
            show: ['calc', 'svc-calc'],
            focus: ['svc2', 'calc'],
            activeEdges: ['svc-calc'],
          },
          {
            title: 'Storage has its own class',
            caption: '`OrderStore` keeps the saved rows, which moved here from `OrderService`. The data team’s requests change only this class.',
            show: ['store', 'svc-store'],
            focus: ['svc2', 'store'],
            activeEdges: ['svc-store'],
          },
          {
            title: 'Receipts have their own class',
            caption: '`ReceiptNotifier` writes and sends the receipt. It formats money with its own private `formatForPeople`, which nothing else can call. Support’s requests change only this class.',
            show: ['notifier', 'svc-notifier'],
            focus: ['svc2', 'notifier'],
            activeEdges: ['svc-notifier'],
          },
          {
            title: 'Payment was already separate',
            caption: 'The dashed arrow is a **dependency**: `OrderService` receives a `PaymentMethod` as a parameter and uses it during one call. It never stores it.',
            show: ['pm', 'svc-pm'],
            focus: ['svc2', 'pm'],
            activeEdges: ['svc-pm'],
          },
          {
            title: 'Each class answers to one actor',
            caption: 'Every request from the week now lands in exactly one class. Tuesday’s plain-paise request edits only `OrderStore`, and the receipt cannot change by accident.',
            focus: ['svc2', 'calc', 'store', 'notifier', 'pm'],
            activeEdges: ['svc-calc', 'svc-store', 'svc-notifier', 'svc-pm'],
            inspect: [
              {
                label: 'Who asks for changes',
                content: 'PriceCalculator   marketing\nOrderStore        data team\nReceiptNotifier   support\nPaymentMethod     payments team\nOrderService      the order of the steps',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now Asha’s dinner goes through the new design: two veg burgers at ₹180 and fries at ₹120. The service is built once, from its parts.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Building the service from its parts, then placing an order.',
      code: `OrderService service = new OrderService(new PriceCalculator(), new OrderStore(), new ReceiptNotifier());
Customer asha = new Customer("Asha", "asha@example.com");
List<OrderItem> items = List.of(
        new OrderItem(new MenuItem("Veg Burger", 18000), 2),
        new OrderItem(new MenuItem("Fries", 12000), 1));

boolean placed = service.placeOrder(asha, items, new CardPayment("4242424242424242"));
System.out.println("Placed: " + placed);
// Charged 43200 paise to card ending 4242
// Saved row: asha@example.com,43200
// Email to asha@example.com: You paid ₹432.00
// Placed: true`,
      alternatives: [
        {
          language: 'ts',
          code: `const service = new OrderService(new PriceCalculator(), new OrderStore(), new ReceiptNotifier());
const asha = new Customer('Asha', 'asha@example.com');
const items = [
  new OrderItem(new MenuItem('Veg Burger', 18000), 2),
  new OrderItem(new MenuItem('Fries', 12000), 1),
];

const placed = service.placeOrder(asha, items, new CardPayment('4242424242424242'));
console.log(\`Placed: \${placed}\`);
// Charged 43200 paise to card ending 4242
// Saved row: asha@example.com,43200
// Email to asha@example.com: You paid ₹432.00
// Placed: true`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The saved row holds `43200`, whole paise, for the data team. The receipt says `₹432.00` for Asha. In the old class those two could not differ, because they shared one helper. Now Tuesday’s request edits only `OrderStore`, and Wednesday’s phone calls never happen.\n\nFollow the same call through the objects.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Placing an order, one helper at a time',
        width: 800,
        height: 420,
        nodes: [code, serviceObj, pricingObj, cardObj, storeObj, notifierObj],
        edges: [
          { id: 'c-s', from: 'code', to: 'service' },
          { id: 's-p', from: 'service', to: 'pricing' },
          { id: 's-c', from: 'service', to: 'card' },
          { id: 's-st', from: 'service', to: 'store' },
          { id: 's-n', from: 'service', to: 'notifier' },
        ],
        steps: [
          {
            title: 'Your code places the order',
            caption: 'Asha’s dinner goes through the new design. Your code calls `placeOrder` with Asha, her order lines and a card payment, and the coordinator takes it from there.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'placeOrder(...)' }],
          },
          {
            title: 'Ask pricing for the total',
            caption: 'The service does not know the discount rule. It passes the items to the calculator.',
            focus: ['service', 'pricing'],
            activeEdges: ['s-p'],
            packets: [{ path: ['service', 'pricing'], label: 'totalPaise(items)' }],
          },
          {
            title: 'Pricing applies the rule',
            caption: 'The items come to 48000 paise, or ₹480. That is at least ₹300, so 10% comes off. The calculator returns 43200.',
            focus: ['service', 'pricing'],
            activeEdges: ['s-p'],
            packets: [{ path: ['pricing', 'service'], label: '43200', tone: 'response' }],
            inspect: [{ label: 'pricing', content: 'subtotal  = 48000\n48000 >= 30000, so 10% off\nreturns   43200', language: 'text' }],
          },
          {
            title: 'Take the payment',
            caption: 'The service asks the payment method for 43200 paise.',
            focus: ['service', 'card'],
            activeEdges: ['s-c'],
            packets: [{ path: ['service', 'card'], label: 'pay(43200)' }],
          },
          {
            title: 'The card is charged',
            caption: 'The card takes the money and returns `true`, so the service carries on.',
            focus: ['service', 'card'],
            activeEdges: ['s-c'],
            packets: [{ path: ['card', 'service'], label: 'true', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Charged 43200 paise to card ending 4242', language: 'text' }],
          },
          {
            title: 'Save the order',
            caption: 'The store decides the format: whole paise. The service only says what to save.',
            focus: ['service', 'store'],
            activeEdges: ['s-st'],
            packets: [{ path: ['service', 'store'], label: 'save(asha, 43200)', tone: 'data' }],
            inspect: [{ label: 'Console', content: 'Saved row: asha@example.com,43200', language: 'text' }],
          },
          {
            title: 'Send the receipt',
            caption: 'The notifier formats the amount for people and emails Asha.',
            focus: ['service', 'notifier'],
            activeEdges: ['s-n'],
            packets: [{ path: ['service', 'notifier'], label: 'sendReceipt(...)' }],
            inspect: [{ label: 'Console', content: 'Email to asha@example.com: You paid ₹432.00', language: 'text' }],
          },
          {
            title: 'The order is placed',
            caption: 'The service returns `true` to your code. Every rule ran inside the class whose actor owns it, so the saved row and the receipt could each use their own format.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            nodeState: { service: { tone: 'ok', badge: 'placed' } },
            packets: [{ path: ['service', 'code'], label: 'true', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'The old class had one `formatPaise` helper. Now `OrderStore` and `ReceiptNotifier` each format money their own way. Isn’t that duplication you should remove?',
      answer: 'Not here. The two formats looked the same at first, but they answer to different actors. The row format belongs to the data team, and the receipt format belongs to support. Tuesday’s request is exactly the case where they had to differ, and sharing one helper is what caused the bug. It’s Lakshmi’s two pots: code that looks alike but changes for different reasons should stay apart. Real duplication is the same *knowledge* in two places, which [DRY, KISS, YAGNI](lesson:dry-kiss-yagni) covers.',
    },
    { kind: 'heading', text: 'Splitting too far' },
    {
      kind: 'text',
      text: 'The principle can be overdone. Imagine the discount split into `SubtotalSummer`, `ThresholdChecker` and `PercentApplier`, one tiny class each. Every change to the discount still comes from marketing, and now it edits three classes instead of one. A reader has to open three files to understand one rule.\n\nIn Lakshmi’s kitchen, that’s one pot for the dal, another for the tadka and a third for the salt. They always change together, so they belong together. Split when parts change for different reasons. Keep them together when they change for the same one.',
    },
    {
      kind: 'table',
      caption: 'Signs a class needs splitting, and signs it has been split too far.',
      columns: ['Split it when', 'Keep it together when'],
      rows: [
        ['Requests from different actors edit the same class', 'Every change to one part also changes the others'],
        ['You describe the class with "and": prices **and** saves **and** emails', 'The class name describes one rule or one job, even with many methods'],
        ['A test for one job has to set up the others', 'The pieces cannot be tested or understood on their own'],
        ['Unrelated changes in the same file conflict in code review', 'Each new class would have one method and one caller'],
      ],
    },
    {
      kind: 'text',
      text: 'The split has a cost even when it is right: more classes, and a coordinator to wire them together. For a small script that nobody will change, one class is fine. The principle pays off when several actors will keep asking for changes over months or years, which is the normal life of a product.',
    },
  ],
  takeaways: [
    'The single responsibility principle is about **reasons to change**, not about doing one thing.',
    'A reason to change is an **actor**: a group of people who ask for the same kind of change. Before you ask what a class does, ask who can make you change it.',
    'When two actors share a class, or even one helper, a correct change for one can break the other.',
    'Split by actor, and keep a thin **coordinator** that calls the parts in order.',
    'Over-splitting is also a failure: parts that always change together belong in one class.',
  ],
  explainIt:
    'The single responsibility principle says a module should have one reason to change, and Robert C. Martin clarifies that a reason is an actor: a group of people who request the same kind of change. In a food delivery app, an `OrderService` that applies discounts, saves orders and writes receipts answers to marketing, the data team and support at once. If saved rows and receipts share a money-formatting helper, a change the data team asks for can turn a ₹432 receipt into one that says ₹43200. I would split it into `PriceCalculator`, `OrderStore` and `ReceiptNotifier`, with `OrderService` left as a thin coordinator. I also would not split further than the actors justify, because pieces that always change together belong in one class.',
  references: [
    {
      title: 'The Single Responsibility Principle',
      url: 'https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html',
      source: 'Robert C. Martin, The Clean Code Blog (2014)',
      note: 'The principle’s author explains "reason to change" with the executives example. Short and readable.',
    },
    {
      title: 'On the Criteria To Be Used in Decomposing Systems into Modules',
      url: 'https://wstomv.win.tue.nl/edu/2ip30/references/criteria_for_modularization.pdf',
      source: 'David L. Parnas, Communications of the ACM (1972)',
      note: 'The older idea underneath the principle: divide a system by the decisions that are likely to change.',
    },
    {
      title: 'Reducing Coupling',
      url: 'https://martinfowler.com/ieeeSoftware/coupling.pdf',
      source: 'Martin Fowler, IEEE Software (2001)',
      note: 'Why splitting a class adds dependencies, and how to keep them under control.',
    },
  ],
});
