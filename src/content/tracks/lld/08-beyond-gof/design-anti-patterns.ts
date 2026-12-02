import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: splitting a God object ---------- */

const cGod: DiagramNode = {
  id: 'god',
  label: 'OrderManager',
  kind: 'class',
  x: 400,
  y: 230,
  members: [
    '- orders: List<Order>',
    '- smtpHost: String',
    '- feePercent: int',
    '- partners: List<DeliveryPartner>',
    '---',
    '+ placeOrder(order: Order): void',
    '+ cancelOrder(id: String): void',
    '+ calculateTotal(order: Order): long',
    '+ applyCoupon(order: Order, code: String): long',
    '+ saveOrder(order: Order): void',
    '+ findOrder(id: String): Order',
    '+ sendEmail(to: String, body: String): void',
    '+ assignPartner(order: Order): void',
  ],
  info: '**OrderManager** is a God object. It prices orders, stores them, emails customers and assigns delivery partners. Almost every change to the app touches it.',
};

const cService: DiagramNode = {
  id: 'service',
  label: 'OrderService',
  kind: 'class',
  x: 400,
  y: 240,
  members: ['+ placeOrder(order: Order): void', '+ cancelOrder(id: String): void'],
  hidden: true,
  info: '**OrderService** after the split. It calls the four focused classes in the right order and holds no pricing, storage, email or delivery code of its own.',
};

const cPricing: DiagramNode = {
  id: 'pricing',
  label: 'PriceCalculator',
  kind: 'class',
  x: 150,
  y: 90,
  members: ['- feePercent: int', '---', '+ totalPaise(order: Order): long'],
  hidden: true,
  info: '**PriceCalculator** owns the pricing rules. It changes when the business changes fees or coupons, and for no other reason.',
};

const cRepo: DiagramNode = {
  id: 'repo',
  label: 'OrderStore',
  kind: 'class',
  x: 650,
  y: 90,
  members: ['- orders: List<Order>', '---', '+ save(order: Order): void', '+ findById(id: String): Order'],
  hidden: true,
  info: '**OrderStore** stores and finds orders. It changes when storage changes, for example a move to a new database.',
};

const cNotifier: DiagramNode = {
  id: 'notifier',
  label: 'ReceiptNotifier',
  kind: 'class',
  x: 150,
  y: 390,
  members: ['- smtpHost: String', '---', '+ sendReceipt(order: Order): void'],
  hidden: true,
  info: '**ReceiptNotifier** emails customers their receipts. It changes when the wording or the email provider changes.',
};

const cDelivery: DiagramNode = {
  id: 'delivery',
  label: 'DeliveryAssigner',
  kind: 'class',
  x: 650,
  y: 390,
  members: ['- partners: List<DeliveryPartner>', '---', '+ assign(order: Order): DeliveryPartner'],
  hidden: true,
  info: '**DeliveryAssigner** picks a delivery partner for an order. It changes when the matching rules change.',
};

/* ---------- Diagram 2: a hidden dependency fails at run time ---------- */

const oCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the main method',
  kind: 'generic',
  x: 100,
  y: 200,
  w: 160,
  info: 'The code that creates a `CheckoutService` and calls it. Nothing in the constructor tells it what the service needs.',
};

const oCheckout: DiagramNode = {
  id: 'checkout',
  label: 'checkout: CheckoutService',
  kind: 'object',
  x: 400,
  y: 200,
  w: 240,
  info: 'A `CheckoutService` built with no arguments. It fetches its `NotificationSender` from the locator in the middle of a method call.',
};

const oLocator: DiagramNode = {
  id: 'locator',
  label: 'ServiceLocator',
  sublabel: 'static map',
  kind: 'object',
  x: 400,
  y: 60,
  w: 170,
  info: 'A global registry: a static map from a type to the object registered for it. Any class can read from it, so any class can depend on it without saying so.',
};

const oSms: DiagramNode = {
  id: 'sms',
  label: ': SmsSender',
  kind: 'object',
  x: 680,
  y: 200,
  w: 150,
  hidden: true,
  info: 'The SMS sender your code registers with the locator before the second attempt.',
};

/* ---------- Anemic model versus rich model at run time ---------- */

const aService: DiagramNode = {
  id: 'service',
  label: 'service: OrderService',
  kind: 'object',
  x: 600,
  y: 70,
  w: 214,
  info: 'The service that handles Neha’s cancel. In the anemic version it holds the cancel rule; after the fix it only coordinates.',
};

const aOrder: DiagramNode = {
  id: 'order',
  label: 'order: Order',
  kind: 'object',
  x: 600,
  y: 270,
  w: 170,
  info: 'Order A-1001, Neha’s ₹450 order (45000 paise). Whether it can protect its own status depends on which version of the class it is.',
};

const aScreen: DiagramNode = {
  id: 'screen',
  label: 'A buggy screen',
  sublabel: 'holds the same order',
  kind: 'generic',
  x: 150,
  y: 270,
  w: 200,
  info: 'Some other part of the app that holds the same order and, by mistake, tries to mark it delivered.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Arjun has just joined a food delivery startup in Pune. His first task looks small: switch the SMS provider for order confirmations. He opens `OrderManager.java`, which prices orders, saves them, emails receipts and assigns delivery partners. His one-line change sits right under the coupon rules. The test for it fails before it starts, because a global config object was never loaded.\n\nNobody wrote this badly on purpose. Each step looked sensible on the day: one more method in the class that already knows about orders, one global object instead of passing things around. Months later, every change touches that class.',
    },
    {
      kind: 'text',
      text: 'Designs like these are common enough to have names. An **anti-pattern** is a common answer to a problem that looks right but causes more trouble than it solves. Andrew Koenig coined the term in 1995. The 1998 book *AntiPatterns*, by William Brown, Raphael Malveau, Skip McCormick and Tom Mowbray, made it widely known.\n\nNames help in two ways. You spot the problem sooner in your own code. And in a code review, “this is becoming a God object” says in one short sentence what would otherwise take a paragraph.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The wiring in an old flat',
      text: 'Priya rents an old flat in Kochi. One switch turns off the fan, the fridge and the Wi-Fi together. None of the switches has a label. A thick wire from an earlier tenant’s AC still runs into the wall, and nobody dares cut it. Wires loop across the ceiling wherever a socket was easiest to add.\n\nNo electrician planned it. Each change was the quickest fix at the time. Code decays the same way.',
    },
    {
      kind: 'table',
      caption: 'The old flat and the code base, side by side.',
      columns: ['In the old flat', 'In code', 'Anti-pattern'],
      rows: [
        ['One switch for the fan, the fridge and the Wi-Fi', 'One class that prices, stores, emails and assigns partners', 'God object'],
        ['The whole floor runs off one extension cord in the corridor', 'A global object every class reaches for, so one test’s setup breaks another', 'Singleton abuse, service locator'],
        ['Wires looping across the ceiling', 'Calls that jump between unrelated classes and methods', 'Spaghetti code'],
        ['The old AC wire nobody dares cut', 'Old code nobody dares delete', 'Lava flow'],
        ['Switches with no labels', 'Numbers such as 50000 with no name', 'Magic numbers'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Anti-pattern', meaning: 'A common design that looks reasonable but causes more problems than it solves. It usually has a known fix.' },
        { term: 'God object', meaning: 'One class that knows or does far too much. Also called a God class.' },
        { term: 'Global state', meaning: 'Data that any code anywhere in the program can read or change, such as a static field.' },
        { term: 'Hidden dependency', meaning: 'Something a class needs that does not appear in its constructor or method parameters, so callers cannot see it.' },
      ],
    },
    { kind: 'heading', text: 'God object' },
    {
      kind: 'text',
      text: 'A God object starts as a reasonable class, such as `OrderManager`. Then a new feature needs a home, and the class that already knows about orders is the easiest place to put it. Pricing goes in, then storage, then emails, then delivery partner assignment. The *AntiPatterns* book calls this shape **The Blob**.\n\nThe warning signs are many unrelated fields, a long list of methods, and a name ending in Manager, Handler or Utils that does not say what it manages. A better test comes from [Single responsibility](lesson:single-responsibility): count the reasons the class might change.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Splitting a God object by reason to change',
        width: 800,
        height: 460,
        nodes: [cGod, cService, cPricing, cRepo, cNotifier, cDelivery],
        edges: [
          { id: 'svc-pricing', from: 'service', to: 'pricing', relation: 'association', hidden: true },
          { id: 'svc-repo', from: 'service', to: 'repo', relation: 'association', hidden: true },
          { id: 'svc-notifier', from: 'service', to: 'notifier', relation: 'association', hidden: true },
          { id: 'svc-delivery', from: 'service', to: 'delivery', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'One class does everything',
            caption: 'This is the class Arjun opened. `OrderManager` has four fields and eight methods, covering pricing, storage, email and delivery partners.',
            focus: ['god'],
          },
          {
            title: 'Count the reasons to change',
            caption: 'Group the members by who would ask for a change. Four different groups of people can force an edit to this one class, plus the flow that ties them together.',
            focus: ['god'],
            nodeState: { god: { tone: 'warn', badge: '4 reasons' } },
            inspect: [
              {
                label: 'Members by reason to change',
                content: 'pricing:   feePercent, calculateTotal, applyCoupon\nstorage:   orders, saveOrder, findOrder\nemail:     smtpHost, sendEmail\ndelivery:  partners, assignPartner\nflow:      placeOrder, cancelOrder',
                language: 'text',
              },
            ],
          },
          {
            title: 'Why it hurts',
            caption: 'Changing the email provider means editing, and testing again, the class that prices orders. Two developers working on fees and on delivery edit the same file and get merge conflicts.',
            focus: ['god'],
            nodeState: { god: { tone: 'error', badge: 'every change' } },
          },
          {
            title: 'Move out the pricing',
            caption: 'Each group moves to a class of its own, together with the data it uses. Pricing goes first: `feePercent` and the pricing rules become `PriceCalculator`.',
            hide: ['god'],
            show: ['pricing'],
            focus: ['pricing'],
          },
          {
            title: 'Move out the storage',
            caption: 'The order list and the save and find methods become `OrderStore`.',
            show: ['repo'],
            focus: ['repo'],
          },
          {
            title: 'Move out the email',
            caption: 'The mail server setting and the email code become `ReceiptNotifier`.',
            show: ['notifier'],
            focus: ['notifier'],
          },
          {
            title: 'Move out delivery assignment',
            caption: 'The partner list and the matching rule become `DeliveryAssigner`.',
            show: ['delivery'],
            focus: ['delivery'],
          },
          {
            title: 'A thin coordinator',
            caption: '`OrderService` keeps only the flow: place an order, cancel an order. It holds the four classes in fields and calls them in the right order.',
            show: ['service', 'svc-pricing', 'svc-repo', 'svc-notifier', 'svc-delivery'],
            focus: ['service', 'pricing', 'repo', 'notifier', 'delivery'],
            activeEdges: ['svc-pricing', 'svc-repo', 'svc-notifier', 'svc-delivery'],
          },
          {
            title: 'One reason each',
            caption: 'Arjun’s SMS change now touches the notifier only. Each small class can be read, tested and replaced on its own.',
            focus: ['notifier'],
            nodeState: { notifier: { tone: 'ok', badge: 'only change' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The fix is to split by reason to change, and to move each method next to the data it uses. It is the same split that [Single responsibility](lesson:single-responsibility) made, with delivery assignment added. Do not swing to the other extreme, though. As that lesson warned, one rule spread over three tiny classes means three files to open for every change. **Split by who asks for changes, not by counting lines.**',
    },
    { kind: 'heading', text: 'Anemic domain model' },
    {
      kind: 'text',
      text: 'Now the opposite problem. Here the classes that name the business, such as `Order`, hold data and nothing else. All the rules live in separate service classes. Martin Fowler named this the **anemic domain model** in 2003. He describes such objects as "little more than bags of getters and setters".\n\nThe code uses the five order statuses you have met throughout the course.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderStatus.java',
      caption: 'The five statuses an order moves through.',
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
      text: 'Here is the anemic version. `Order` and `OrderService` sit in one block, because the anti-pattern is the gap between them: the data in one class, its rules in another. Money is stored in whole paise, as in the rest of the course.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'The anti-pattern: Order is a bag of data, and the rule lives in OrderService.',
      code: `public class Order {
    private final String id;
    private final long totalPaise;
    private OrderStatus status = OrderStatus.PLACED;

    public Order(String id, long totalPaise) {
        this.id = id;
        this.totalPaise = totalPaise;
    }

    public String getId() {
        return id;
    }

    public long getTotalPaise() {
        return totalPaise;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public void setStatus(OrderStatus status) {
        this.status = status;
    }
}

class OrderService {
    public void cancel(Order order) {
        if (order.getStatus() == OrderStatus.OUT_FOR_DELIVERY
                || order.getStatus() == OrderStatus.DELIVERED) {
            throw new IllegalStateException("Order " + order.getId() + " is already " + order.getStatus());
        }
        order.setStatus(OrderStatus.CANCELLED);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly id: string;
  private readonly totalPaise: number;
  private status: OrderStatus = 'PLACED';

  constructor(id: string, totalPaise: number) {
    this.id = id;
    this.totalPaise = totalPaise;
  }

  getId(): string {
    return this.id;
  }

  getTotalPaise(): number {
    return this.totalPaise;
  }

  getStatus(): OrderStatus {
    return this.status;
  }

  setStatus(status: OrderStatus): void {
    this.status = status;
  }
}

class OrderService {
  cancel(order: Order): void {
    if (order.getStatus() === 'OUT_FOR_DELIVERY' || order.getStatus() === 'DELIVERED') {
      throw new Error(\`Order \${order.getId()} is already \${order.getStatus()}\`);
    }
    order.setStatus('CANCELLED');
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The rule “an order that has left the restaurant cannot be cancelled” exists, but only inside `OrderService`. `Order` cannot protect itself. Any code anywhere can call `order.setStatus(OrderStatus.DELIVERED)` on a cancelled order, and nothing stops it. A second service that needs the same rule has to copy it, and the copies drift apart.\n\nFowler calls this "a procedural style design": data structures, plus separate functions that act on them. In his view, it pays all the costs of a domain model and gets none of the benefits. The benefit lost here is [encapsulation](lesson:encapsulation): the order cannot guard its own rules.',
    },
    {
      kind: 'text',
      text: 'The fix is to move the rules into the object that owns the data, and remove the setter. Here are the same two classes after the change, again side by side. The service still exists, but it is thin: it coordinates the work around the order, such as starting a refund, and leaves the rule to `Order`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'The fix: Order keeps its own rules, and the service only coordinates.',
      code: `public class Order {
    private final String id;
    private final long totalPaise;
    private OrderStatus status = OrderStatus.PLACED;

    public Order(String id, long totalPaise) {
        this.id = id;
        this.totalPaise = totalPaise;
    }

    public void cancel() {
        if (status == OrderStatus.OUT_FOR_DELIVERY || status == OrderStatus.DELIVERED) {
            throw new IllegalStateException("Order " + id + " is already " + status);
        }
        status = OrderStatus.CANCELLED;
    }

    public void markDelivered() {
        if (status != OrderStatus.OUT_FOR_DELIVERY) {
            throw new IllegalStateException("Order " + id + " is not out for delivery");
        }
        status = OrderStatus.DELIVERED;
    }

    public String getId() {
        return id;
    }

    public long getTotalPaise() {
        return totalPaise;
    }

    public OrderStatus getStatus() {
        return status;
    }
}

class OrderService {
    public void cancel(Order order) {
        order.cancel();
        System.out.println("Refund of " + order.getTotalPaise() + " paise started for " + order.getId());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly id: string;
  private readonly totalPaise: number;
  private status: OrderStatus = 'PLACED';

  constructor(id: string, totalPaise: number) {
    this.id = id;
    this.totalPaise = totalPaise;
  }

  cancel(): void {
    if (this.status === 'OUT_FOR_DELIVERY' || this.status === 'DELIVERED') {
      throw new Error(\`Order \${this.id} is already \${this.status}\`);
    }
    this.status = 'CANCELLED';
  }

  markDelivered(): void {
    if (this.status !== 'OUT_FOR_DELIVERY') {
      throw new Error(\`Order \${this.id} is not out for delivery\`);
    }
    this.status = 'DELIVERED';
  }

  getId(): string {
    return this.id;
  }

  getTotalPaise(): number {
    return this.totalPaise;
  }

  getStatus(): OrderStatus {
    return this.status;
  }
}

class OrderService {
  cancel(order: Order): void {
    order.cancel();
    console.log(\`Refund of \${order.getTotalPaise()} paise started for \${order.getId()}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The order now refuses a change that breaks its rules.',
      code: `public class Main {
    public static void main(String[] args) {
        Order order = new Order("A-1001", 45000);
        new OrderService().cancel(order);
        System.out.println(order.getStatus());

        try {
            order.markDelivered();
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
        // Refund of 45000 paise started for A-1001
        // CANCELLED
        // Order A-1001 is not out for delivery
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const order = new Order('A-1001', 45000);
new OrderService().cancel(order);
console.log(order.getStatus());

try {
  order.markDelivered();
} catch (e) {
  console.log((e as Error).message);
}
// Refund of 45000 paise started for A-1001
// CANCELLED
// Order A-1001 is not out for delivery`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Neha cancelled order A-1001, a ₹450 order stored as 45000 paise. The service asked the order to cancel itself, then started the refund. Later, a buggy screen tried to mark the same order delivered. The order refused, because `markDelivered` checks its own rule and there is no setter to sneak around it. **Put each rule inside the object whose data it protects.**',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Who guards the order’s rules?',
        width: 800,
        height: 340,
        nodes: [aService, aOrder, aScreen],
        edges: [
          { id: 's-o', from: 'service', to: 'order' },
          { id: 'scr-o', from: 'screen', to: 'order' },
        ],
        steps: [
          {
            title: 'Before: the rule lives in the service',
            caption: 'In the anemic version, `Order` only holds data. Anyone can call its public `setStatus`, and the cancel rule lives in `OrderService`.',
            focus: ['service', 'order'],
            inspect: [{ label: 'Order’s public methods', content: 'getId(), getTotalPaise(), getStatus()\nsetStatus(status)   anyone can call it', language: 'text' }],
          },
          {
            title: 'The service checks the status',
            caption: 'Neha cancels order A-1001. The service reads the status first: `PLACED` may be cancelled.',
            focus: ['service', 'order'],
            activeEdges: ['s-o'],
            packets: [
              { path: ['service', 'order'], label: 'getStatus()' },
              { path: ['order', 'service'], label: 'PLACED', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The service sets the new status',
            caption: 'The rule passed, so the service calls `setStatus(CANCELLED)`. The order stores whatever it is given.',
            focus: ['service', 'order'],
            activeEdges: ['s-o'],
            nodeState: { order: { tone: 'warn', badge: 'CANCELLED' } },
            packets: [{ path: ['service', 'order'], label: 'setStatus(…)' }],
          },
          {
            title: 'A buggy screen skips the rule',
            caption: 'Later, a screen with a bug calls `setStatus(DELIVERED)` directly. The rule lives in the service, which this call never visits, so the cancelled order becomes delivered.',
            focus: ['screen', 'order'],
            activeEdges: ['scr-o'],
            nodeState: { order: { tone: 'error', badge: 'DELIVERED' } },
            packets: [{ path: ['screen', 'order'], label: 'setStatus(…)', tone: 'error' }],
            inspect: [{ label: 'order.status', content: 'CANCELLED  ->  DELIVERED   (nothing checked)', language: 'text' }],
          },
          {
            title: 'After: Order guards itself',
            caption: 'Now the same story with the fix. `Order` has `cancel()` and `markDelivered()`, each checking its own rule, and no setter. The order starts out `PLACED` again.',
            focus: ['service', 'order'],
            nodeState: { order: { badge: 'PLACED' } },
            inspect: [{ label: 'Order’s public methods', content: 'cancel()          checks its own rule\nmarkDelivered()   checks its own rule\ngetId(), getTotalPaise(), getStatus()\n(no setStatus)', language: 'text' }],
          },
          {
            title: 'The order cancels itself',
            caption: 'The service calls `order.cancel()`. The order checks its rule and becomes `CANCELLED`, then the service starts the refund.',
            focus: ['service', 'order'],
            activeEdges: ['s-o'],
            nodeState: { order: { tone: 'warn', badge: 'CANCELLED' } },
            packets: [{ path: ['service', 'order'], label: 'cancel()' }],
            inspect: [{ label: 'Console', content: 'Refund of 45000 paise started for A-1001', language: 'text' }],
          },
          {
            title: 'The screen tries again',
            caption: 'The buggy screen has no setter to call. The closest it can get is `markDelivered()`.',
            focus: ['screen', 'order'],
            activeEdges: ['scr-o'],
            packets: [{ path: ['screen', 'order'], label: 'markDelivered()' }],
          },
          {
            title: 'The order refuses',
            caption: 'A cancelled order is not out for delivery, so `markDelivered` throws and the status stays `CANCELLED`. The rule sits next to the data it protects, and nothing can go around it.',
            focus: ['screen', 'order'],
            activeEdges: ['scr-o'],
            nodeState: { order: { tone: 'ok', badge: 'still CANCELLED' } },
            packets: [{ path: ['order', 'screen'], label: 'IllegalState…', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Order A-1001 is not out for delivery', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Is every class with only fields and getters an anemic domain model?',
      answer: 'No. Some objects exist only to carry data: the body of an API request, a row read from a database, a message sent to another service. Being data-only is their job, and that is fine. The anti-pattern is when the core business objects, such as `Order`, have no behavior and their rules are scattered across services. Fowler himself says domain models aren’t always the best tool: a rich model earns its keep when the business logic is complex.',
    },
    { kind: 'heading', text: 'Hidden dependencies: singleton abuse and service locators' },
    {
      kind: 'text',
      text: 'A [Singleton](lesson:singleton) makes sure a class has only one instance and gives global access to it. The one instance is rarely the problem. The global access is. When any class can call `AppConfig.getInstance()` in the middle of a method, its constructor no longer tells the truth about what it needs.\n\nThat causes three problems. Readers must search method bodies to learn a class’s dependencies. Tests cannot easily swap in a fake. And any state the singleton holds is shared by every test in the run, so one test can break another, like the single extension cord that powers the whole floor.',
    },
    {
      kind: 'text',
      text: 'A **service locator** is a more general version of the same idea: a global registry where code registers objects by type at startup, and any class can look one up later. [Dependency inversion](lesson:dependency-inversion) built one and watched it fail at run time. Here is that failure again, slowed down and cut to one dependency. First, the interface being looked up and one implementation.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NotificationSender.java',
      caption: 'Sends a message to a customer.',
      code: `public interface NotificationSender {
    void send(String to, String text);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'notificationSender.ts',
          code: `interface NotificationSender {
  send(to: string, text: string): void;
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsSender.java',
      caption: 'Sends the message as an SMS. Simplified: it prints instead.',
      code: `public class SmsSender implements NotificationSender {
    @Override
    public void send(String to, String text) {
        System.out.println("SMS to " + to + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'smsSender.ts',
          code: `class SmsSender implements NotificationSender {
  send(to: string, text: string): void {
    console.log(\`SMS to \${to}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The locator is a class with a static map. In Java the key is the interface’s `Class` object. TypeScript interfaces vanish when the code runs, so the TypeScript version uses a string key and a cast, which the compiler cannot check.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ServiceLocator.java',
      caption: 'A global registry of services, looked up by type.',
      code: `import java.util.HashMap;
import java.util.Map;

public final class ServiceLocator {
    private static final Map<Class<?>, Object> SERVICES = new HashMap<>();

    private ServiceLocator() {
    }

    public static <T> void register(Class<T> type, T service) {
        SERVICES.put(type, service);
    }

    public static <T> T get(Class<T> type) {
        Object service = SERVICES.get(type);
        if (service == null) {
            throw new IllegalStateException("No service registered for " + type.getSimpleName());
        }
        return type.cast(service);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'serviceLocator.ts',
          code: `class ServiceLocator {
  private static readonly services = new Map<string, unknown>();

  static register<T>(key: string, service: T): void {
    ServiceLocator.services.set(key, service);
  }

  static get<T>(key: string): T {
    if (!ServiceLocator.services.has(key)) {
      throw new Error(\`No service registered for \${key}\`);
    }
    return ServiceLocator.services.get(key) as T;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now a class that uses it. Look at the constructor: there is none, so the class appears to need nothing. The real dependency is buried inside `confirm`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutService.java',
      caption: 'The anti-pattern: the dependency is fetched in the middle of a method.',
      code: `public class CheckoutService {
    public void confirm(String orderId, String phone) {
        NotificationSender sender = ServiceLocator.get(NotificationSender.class);
        sender.send(phone, "Order " + orderId + " confirmed");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutService.ts',
          code: `class CheckoutService {
  confirm(orderId: string, phone: string): void {
    const sender = ServiceLocator.get<NotificationSender>('NotificationSender');
    sender.send(phone, \`Order \${orderId} confirmed\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Here is Arjun’s first-week surprise in miniature. The demo forgets to register a sender, then tries again after registering one.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Forgetting to register compiles fine and fails only when the code runs.',
      code: `public class Main {
    public static void main(String[] args) {
        CheckoutService checkout = new CheckoutService();
        try {
            checkout.confirm("A-1001", "98765 43210");
        } catch (IllegalStateException e) {
            System.out.println("Failed at run time: " + e.getMessage());
        }

        ServiceLocator.register(NotificationSender.class, new SmsSender());
        checkout.confirm("A-1001", "98765 43210");
        // Failed at run time: No service registered for NotificationSender
        // SMS to 98765 43210: Order A-1001 confirmed
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const checkout = new CheckoutService();
try {
  checkout.confirm('A-1001', '98765 43210');
} catch (e) {
  console.log(\`Failed at run time: \${(e as Error).message}\`);
}

ServiceLocator.register<NotificationSender>('NotificationSender', new SmsSender());
checkout.confirm('A-1001', '98765 43210');
// Failed at run time: No service registered for NotificationSender
// SMS to 98765 43210: Order A-1001 confirmed`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The first `confirm` compiled, ran, and failed deep inside the locator: nobody had registered a `NotificationSender`. Nothing about `new CheckoutService()` hinted that one was needed. After `register`, the very same call worked. Here is that run, step by step.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A hidden dependency fails at run time',
        width: 800,
        height: 300,
        nodes: [oCode, oCheckout, oLocator, oSms],
        edges: [
          { id: 'c-checkout', from: 'code', to: 'checkout' },
          { id: 'checkout-locator', from: 'checkout', to: 'locator' },
          { id: 'c-locator', from: 'code', to: 'locator' },
          { id: 'locator-sms', from: 'locator', to: 'sms', hidden: true },
          { id: 'checkout-sms', from: 'checkout', to: 'sms', hidden: true },
        ],
        steps: [
          {
            title: 'A service that seems to need nothing',
            caption: 'Your code creates a `CheckoutService` with no arguments. The compiler is satisfied. Nobody has registered anything with the locator yet.',
            focus: ['code', 'checkout', 'locator'],
            inspect: [{ label: 'ServiceLocator.services', content: '{ }  (empty)', language: 'text' }],
          },
          {
            title: 'Confirm an order',
            caption: 'Your code calls `confirm("A-1001", "98765 43210")`.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-checkout'],
            packets: [{ path: ['code', 'checkout'], label: 'confirm(...)' }],
          },
          {
            title: 'The hidden lookup',
            caption: 'Inside the method, the service asks the global locator for a `NotificationSender`. This is the first moment anyone learns what the service needs.',
            focus: ['checkout', 'locator'],
            activeEdges: ['checkout-locator'],
            packets: [{ path: ['checkout', 'locator'], label: 'get(Sender)' }],
          },
          {
            title: 'Nothing is registered',
            caption: 'The map has no entry for that type, so the locator throws an `IllegalStateException`.',
            focus: ['checkout', 'locator'],
            activeEdges: ['checkout-locator'],
            nodeState: { locator: { tone: 'error', badge: 'not registered' } },
            packets: [{ path: ['locator', 'checkout'], label: 'exception', tone: 'error' }],
          },
          {
            title: 'The failure reaches the caller',
            caption: 'The exception travels back to your code. In a real app, this happens in production if no test happened to run this path. The compiler had no way to warn you.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-checkout'],
            packets: [{ path: ['checkout', 'code'], label: 'exception', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Failed at run time: No service registered for NotificationSender', language: 'text' }],
          },
          {
            title: 'Register the sender',
            caption: 'Your code registers an `SmsSender` with the locator. Every class in the program can now reach it.',
            show: ['sms', 'locator-sms'],
            focus: ['code', 'locator', 'sms'],
            activeEdges: ['c-locator', 'locator-sms'],
            packets: [{ path: ['code', 'locator'], label: 'register(...)', tone: 'data' }],
            inspect: [{ label: 'ServiceLocator.services', content: '{ NotificationSender -> SmsSender }', language: 'text' }],
          },
          {
            title: 'Confirm again',
            caption: 'Your code calls `confirm("A-1001", "98765 43210")` a second time, on the very same `CheckoutService`.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-checkout'],
            packets: [{ path: ['code', 'checkout'], label: 'confirm(...)' }],
          },
          {
            title: 'The lookup succeeds',
            caption: 'Inside `confirm`, the service asks the locator again. This time it returns the SMS sender.',
            focus: ['checkout', 'locator'],
            activeEdges: ['checkout-locator'],
            packets: [
              { path: ['checkout', 'locator'], label: 'get(Sender)' },
              { path: ['locator', 'checkout'], label: 'SmsSender', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The message is sent',
            caption: 'The service sends the confirmation through the sender it found. The same call now works, but only because of a `register` line elsewhere that nothing in `CheckoutService` mentions.',
            show: ['checkout-sms'],
            focus: ['checkout', 'sms'],
            activeEdges: ['checkout-sms'],
            nodeState: { sms: { tone: 'ok', badge: 'sent' } },
            packets: [{ path: ['checkout', 'sms'], label: 'send(...)' }],
            inspect: [{ label: 'Console', content: 'SMS to 98765 43210: Order A-1001 confirmed', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Mark Seemann described exactly this in 2010, as quoted in [Dependency inversion](lesson:dependency-inversion): a locator hides a class’s dependencies and turns compile-time errors into run-time errors. The fix is the one from that lesson: ask for the dependency in the constructor.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutService.java',
      caption: 'The fix: the constructor states what the class needs.',
      code: `public class CheckoutService {
    private final NotificationSender sender;

    public CheckoutService(NotificationSender sender) {
        this.sender = sender;
    }

    public void confirm(String orderId, String phone) {
        sender.send(phone, "Order " + orderId + " confirmed");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutService.ts',
          code: `class CheckoutService {
  private readonly sender: NotificationSender;

  constructor(sender: NotificationSender) {
    this.sender = sender;
  }

  confirm(orderId: string, phone: string): void {
    this.sender.send(phone, \`Order \${orderId} confirmed\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now `new CheckoutService()` does not compile, so the mistake from the demo cannot reach production, and a test can pass in a fake sender with one line. If the app needs exactly one `SmsSender`, create one at startup, in the composition root, and pass it to everyone who needs it. You keep the single instance and lose the global access.\n\nMartin Fowler’s 2004 article on dependency injection is milder. Inside one application, he finds a locator acceptable, while noting that every user of a service then depends on the locator itself. Either way, a constructor that lists the dependencies is easier to read and to test. **If a class needs something, let its constructor say so.**',
    },
    { kind: 'heading', text: 'Golden hammer' },
    {
      kind: 'text',
      text: 'The name comes from a saying often credited to the psychologist Abraham Maslow: if the only tool you have is a hammer, you treat everything as a nail. A **golden hammer** is a familiar tool or pattern applied to every problem, whether it fits or not.\n\nIn low-level design it often follows a new lesson. Rohan learns Observer, and by Friday every method call in his module is an event that nobody can follow. Someone else learns inheritance, and every variation becomes a subclass. The fix is to start from the problem and compare more than one solution, as [Choosing the right pattern](lesson:choosing-the-right-pattern) does. **Fall for the problem, not the tool.**',
    },
    { kind: 'heading', text: 'Premature abstraction' },
    {
      kind: 'text',
      text: 'Premature abstraction means building flexibility for changes that have not happened. Typical signs are an interface with exactly one implementation and no plan for another, a factory that only ever creates one class, and settings nobody changes. Each adds a file to read and a jump to follow, for a benefit that may never come.\n\nThe bigger risk is guessing wrong. When the second case finally arrives, it rarely has the shape you guessed. Developers then bend the abstraction with extra parameters and `if` statements until it is harder to change than plain code would have been.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'The wrong abstraction',
      text: 'Sandi Metz wrote in 2016 that "duplication is far cheaper than the wrong abstraction". Her advice for an abstraction that has gone wrong is to put the code back into each caller, delete what each caller does not need, and look for the right abstraction in what remains. [DRY, KISS, YAGNI](lesson:dry-kiss-yagni) covers the same idea.',
    },
    {
      kind: 'text',
      text: 'The fix is to write the concrete code first, and abstract when a real second case appears. Some interfaces are worth having from day one, though. An interface in front of an outside system, such as a payment gateway or an SMS provider, lets tests run without the real service. That is a present need, not a guess. **Wait for the second case, unless the first one lives outside your code.**',
    },
    { kind: 'heading', text: 'Spaghetti code and lava flow' },
    {
      kind: 'text',
      text: '**Spaghetti code** has no clear structure, like the wires looping across Priya’s ceiling. Long methods jump between unrelated tasks, classes call each other in circles, and following one feature means reading half the code base. It usually grows from many quick fixes made without stepping back.\n\n**Lava flow** is code that nobody dares to touch, like that old AC wire. Old experiments, half-finished features and unused methods stay because no one remembers whether something still depends on them. Like cooled lava, the code has hardened in place. It costs reading time and makes every search noisier.',
    },
    {
      kind: 'text',
      text: 'The fix for both starts with tests, so you can change code and know that it still works. Then improve the structure in small steps, as [Code smells and refactoring](lesson:code-smells-and-refactoring) shows. For lava flow, delete the code that nothing calls. Version control keeps the history if you ever need it back.',
    },
    { kind: 'heading', text: 'Magic numbers and primitive obsession' },
    {
      kind: 'text',
      text: 'A **magic number** is a literal value in code whose meaning is written down nowhere, like a switch with no label. Here is the platform fee rule from the same app. Amounts are in paise. What do 50000, 5 and 1000 mean?',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FeeCalculator.java',
      caption: 'Before: the numbers carry the rules, but not their meaning.',
      code: `public class FeeCalculator {
    public long feePaise(long subtotalPaise) {
        if (subtotalPaise >= 50000) {
            return 0;
        }
        return Math.max(subtotalPaise * 5 / 100, 1000);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'feeCalculator.ts',
          code: `class FeeCalculator {
  feePaise(subtotalPaise: number): number {
    if (subtotalPaise >= 50000) {
      return 0;
    }
    return Math.max(Math.floor((subtotalPaise * 5) / 100), 1000);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Give each value a name, and the rule explains itself: free from ₹500, otherwise 5%, but never less than ₹10. The refactoring is called Replace Magic Literal. When the business changes the minimum fee, there is exactly one place to edit.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FeeCalculator.java',
      caption: 'After: the same rule, now readable.',
      code: `public class FeeCalculator {
    private static final long FREE_FROM_PAISE = 50_000;
    private static final long FEE_PERCENT = 5;
    private static final long MINIMUM_FEE_PAISE = 1_000;

    public long feePaise(long subtotalPaise) {
        if (subtotalPaise >= FREE_FROM_PAISE) {
            return 0;
        }
        return Math.max(subtotalPaise * FEE_PERCENT / 100, MINIMUM_FEE_PAISE);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'feeCalculator.ts',
          code: `class FeeCalculator {
  private static readonly FREE_FROM_PAISE = 50_000;
  private static readonly FEE_PERCENT = 5;
  private static readonly MINIMUM_FEE_PAISE = 1_000;

  feePaise(subtotalPaise: number): number {
    if (subtotalPaise >= FeeCalculator.FREE_FROM_PAISE) {
      return 0;
    }
    const fee = Math.floor((subtotalPaise * FeeCalculator.FEE_PERCENT) / 100);
    return Math.max(fee, FeeCalculator.MINIMUM_FEE_PAISE);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**Primitive obsession** is a close relative. It means using basic types such as `String`, `int` and `long` for ideas that deserve a small class of their own: a phone number, an amount of money, an email address.\n\nLook back at `confirm(String orderId, String phone)`. A call with the arguments swapped, `confirm("98765 43210", "A-1001")`, compiles without a warning. Nothing checks that a phone number looks like one, either. A small type fixes both. A Java **record** is a short way to write a class that only holds values. Its compact constructor, the block without a parameter list, runs checks before the fields are set.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PhoneNumber.java',
      caption: 'A phone number that is always valid. Simplified to one format: 98765 43210.',
      code: `public record PhoneNumber(String value) {
    public PhoneNumber {
        if (!value.matches("\\\\d{5} \\\\d{5}")) {
            throw new IllegalArgumentException("Not a phone number: " + value);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'phoneNumber.ts',
          code: `class PhoneNumber {
  private readonly text: string;

  constructor(value: string) {
    if (!/^\\d{5} \\d{5}$/.test(value)) {
      throw new RangeError(\`Not a phone number: \${value}\`);
    }
    this.text = value;
  }

  value(): string {
    return this.text;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Named constants give the same results, and a bad phone number fails at once.',
      code: `public class Main {
    public static void main(String[] args) {
        FeeCalculator fees = new FeeCalculator();
        System.out.println(fees.feePaise(30_000));
        System.out.println(fees.feePaise(10_000));
        System.out.println(fees.feePaise(60_000));

        System.out.println(new PhoneNumber("98765 43210").value());
        try {
            new PhoneNumber("A-1001");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
        // 1500
        // 1000
        // 0
        // 98765 43210
        // Not a phone number: A-1001
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const fees = new FeeCalculator();
console.log(fees.feePaise(30_000));
console.log(fees.feePaise(10_000));
console.log(fees.feePaise(60_000));

console.log(new PhoneNumber('98765 43210').value());
try {
  new PhoneNumber('A-1001');
} catch (e) {
  console.log((e as Error).message);
}
// 1500
// 1000
// 0
// 98765 43210
// Not a phone number: A-1001`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** A ₹300 order pays a ₹15 fee: 5%, printed as 1500 paise. A ₹100 order would owe only ₹5, so the ₹10 minimum applies. A ₹600 order is past the ₹500 line and pays nothing. Then a real phone number passed the check, and an order id posing as one was turned away.\n\nWith `confirm(String orderId, PhoneNumber phone)`, swapped arguments no longer compile, and an invalid number is rejected where it enters the program. [Entities and value objects](lesson:entities-and-value-objects) builds the most important example of this idea, a `Money` type. **A number deserves a name, and an idea deserves a type.**',
    },
    { kind: 'heading', text: 'Summary' },
    {
      kind: 'table',
      caption: 'Anti-patterns, how to spot them, and the fix.',
      columns: ['Anti-pattern', 'Warning sign', 'Fix'],
      rows: [
        ['**God object**', 'One class with many unrelated fields and methods; most changes touch it', 'Split by reason to change; move methods next to their data'],
        ['**Anemic domain model**', 'Business classes with only getters and setters; rules live in services', 'Move rules into the objects; remove setters that break the rules'],
        ['**Singleton abuse**', '`getInstance()` calls inside methods; tests that affect each other', 'Create one instance at startup and inject it'],
        ['**Service locator**', 'Classes fetch dependencies from a global registry; failures appear at run time', 'Constructor injection'],
        ['**Golden hammer**', 'The same tool or pattern for every problem', 'Start from the problem; compare options'],
        ['**Premature abstraction**', 'Interfaces and factories with one implementation and no second in sight', 'Write concrete code; abstract when a real second case arrives'],
        ['**Spaghetti code, lava flow**', 'Tangled calls; old code nobody dares delete', 'Add tests, refactor in small steps, delete dead code'],
        ['**Magic numbers, primitive obsession**', 'Unexplained literals; `String` for phone numbers and IDs', 'Named constants; small value types'],
      ],
    },
    {
      kind: 'think',
      question: 'A year after the God object was split, `OrderService` takes fourteen objects in its constructor. What happened, and what would you do?',
      answer: 'The coordinator has slowly become a God object again. A long constructor is a useful alarm: it shows, in one place, how much a class depends on. Look at which methods use which dependencies. Often they fall into groups, such as placing orders and handling refunds, and each group can become its own service. Sometimes several dependencies are always used together, which points to a missing idea that deserves its own class. Hiding the fourteen objects behind a service locator would only hide the alarm.',
    },
  ],
  takeaways: [
    'An **anti-pattern** is a common design that looks reasonable but causes more trouble than it solves. Naming it makes it easier to spot and discuss.',
    'A **God object** does too much. An **anemic domain model** does too little. Both are fixed by putting each rule next to the data it protects.',
    'Singletons used as globals and service locators hide dependencies. Pass dependencies through the constructor instead.',
    'The golden hammer and premature abstraction both apply a solution before the problem demands it. Start from the problem in front of you.',
    'Name your magic numbers, and give important ideas such as phone numbers and money their own small types.',
  ],
  explainIt:
    'An anti-pattern is a common design that seems sensible but causes more problems than it solves. The ones I watch for most are the God object, which mixes many responsibilities, and its opposite, the anemic domain model, where business objects are only data and the rules sit in services. I fix both by splitting classes by reason to change and moving each rule next to its data. I avoid singletons used as globals and service locators, because they hide dependencies and turn missing setup into run-time failures, so I use constructor injection instead. I also avoid premature abstraction: I write concrete code until a second real case appears, except at boundaries such as external services. Finally, I name magic numbers and replace primitives like phone-number strings with small value types.',
  references: [
    {
      title: 'Anemic Domain Model',
      url: 'https://martinfowler.com/bliki/AnemicDomainModel.html',
      source: 'Martin Fowler',
      note: 'The 2003 article that named the anti-pattern and explains why it throws away the benefits of objects.',
    },
    {
      title: 'Service Locator is an Anti-Pattern',
      url: 'https://blog.ploeh.dk/2010/02/03/ServiceLocatorisanAnti-Pattern/',
      source: 'Mark Seemann',
      note: 'A worked example of how a locator hides dependencies and moves errors from compile time to run time.',
    },
    {
      title: 'Inversion of Control Containers and the Dependency Injection pattern',
      url: 'https://martinfowler.com/articles/injection.html',
      source: 'Martin Fowler',
      note: 'The classic comparison of service locators and dependency injection, with a more neutral view.',
    },
    {
      title: 'The Wrong Abstraction',
      url: 'https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction',
      source: 'Sandi Metz',
      note: 'A short essay on how abstractions go wrong, and how to back out of one.',
    },
    {
      title: 'Primitive Obsession',
      url: 'https://refactoring.guru/smells/primitive-obsession',
      source: 'Refactoring.Guru',
      note: 'Signs of primitive obsession, such as phone numbers kept in strings, and the refactorings that fix it.',
    },
    {
      title: 'Replace Magic Literal',
      url: 'https://refactoring.com/catalog/replaceMagicLiteral.html',
      source: 'Refactoring catalog (Martin Fowler)',
      note: 'The refactoring that turns an unexplained number into a named constant.',
    },
  ],
});
