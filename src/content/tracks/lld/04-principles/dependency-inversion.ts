import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the dependency arrows, before and after ---------- */

const PLACE = '+ placeOrder(order: Order): void';
const SAVE = '+ save(order: Order): void';
const SEND = '+ send(to: String, text: String): void';

const cServiceBefore: DiagramNode = {
  id: 'svc1',
  label: 'OrderService',
  kind: 'class',
  x: 400,
  y: 85,
  members: ['- store: MySqlOrderStore', '- sms: SmsSender', '---', PLACE],
  info: '**OrderService** holds the business rule for placing an order: save it, then tell the customer. In this version it creates its own MySQL store and SMS sender.',
};

const cServiceAfter: DiagramNode = {
  id: 'svc2',
  label: 'OrderService',
  kind: 'class',
  x: 400,
  y: 85,
  members: ['- store: OrderStore', '- notifier: NotificationSender', '---', PLACE],
  hidden: true,
  info: '**OrderService** after the change. Its fields have interface types, and it receives the objects through its constructor.',
};

const cStore: DiagramNode = {
  id: 'store',
  label: 'OrderStore',
  kind: 'class',
  stereotype: 'interface',
  x: 210,
  y: 232,
  members: [SAVE],
  hidden: true,
  info: '**OrderStore**: what `OrderService` needs from storage, in its own words. It lives next to `OrderService` and knows nothing about MySQL.',
};

const cNotifier: DiagramNode = {
  id: 'notifier',
  label: 'NotificationSender',
  kind: 'class',
  stereotype: 'interface',
  x: 590,
  y: 232,
  members: [SEND],
  hidden: true,
  info: '**NotificationSender**: what `OrderService` needs for telling the customer. SMS, email and push senders can all implement it.',
};

const cMySql: DiagramNode = {
  id: 'mysql',
  label: 'MySqlOrderStore',
  kind: 'class',
  x: 210,
  y: 400,
  members: [SAVE],
  hidden: true,
  info: '**MySqlOrderStore** saves orders in a MySQL database. A detail: the app could switch to another database and the business rule would be the same.',
};

const cSms: DiagramNode = {
  id: 'sms',
  label: 'SmsSender',
  kind: 'class',
  x: 590,
  y: 400,
  members: [SEND],
  hidden: true,
  info: '**SmsSender** sends a text message through an SMS provider. Another detail: the rule would be the same with push notifications.',
};

/* ---------- Diagram 2: the composition root wires the objects ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'composition root',
  kind: 'generic',
  x: 95,
  y: 200,
  w: 160,
  info: 'The `main` method: the composition root. It is the one place that names the concrete classes and connects the objects.',
};

const rService: DiagramNode = {
  id: 'service',
  label: 'service: OrderService',
  kind: 'object',
  x: 350,
  y: 200,
  w: 215,
  hidden: true,
  info: 'The `OrderService` object. It holds two references whose types are interfaces. It never learns which classes are behind them.',
};

const rStore: DiagramNode = {
  id: 'rstore',
  label: 'store: MySqlOrderStore',
  kind: 'object',
  x: 640,
  y: 95,
  w: 220,
  hidden: true,
  info: 'The real store. Creating it opens a connection to the database.',
};

const rSms: DiagramNode = {
  id: 'rsms',
  label: 'sender: SmsSender',
  kind: 'object',
  x: 640,
  y: 305,
  w: 220,
  hidden: true,
  info: 'The real SMS sender. In production it would text the customer through an SMS provider.',
};

const rMem: DiagramNode = {
  id: 'rmem',
  label: 'store: InMemoryOrderStore',
  kind: 'object',
  x: 640,
  y: 95,
  w: 240,
  hidden: true,
  info: 'A store for tests. It keeps orders in a list in memory: no database, no network.',
};

const rFake: DiagramNode = {
  id: 'rfake',
  label: 'sender: FakeSender',
  kind: 'object',
  x: 640,
  y: 305,
  w: 220,
  hidden: true,
  info: 'A sender for tests. It records each message instead of sending it.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Neha joins the food app team on a Monday. Her first task looks tiny: write a test for `OrderService`. Its rule fits in one sentence: save the order, then tell the customer.\n\nShe writes three lines and runs them. The test hangs, then fails: it tried to reach the company’s MySQL database. On a teammate’s machine the same test does reach it, saves a test order in the real database, and sends a real SMS to a real phone.\n\nNothing is wrong with the rule. The trouble is what the rule is welded to.',
    },
    { kind: 'heading', text: 'The first version: the rule builds its own tools' },
    {
      kind: 'text',
      text: 'First, a small `Order`: an ID, the customer’s phone number and a total in paise. We keep it to what this lesson needs.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'A small order.',
      code: `public class Order {
    private final String id;
    private final String customerPhone;
    private final long totalPaise;

    public Order(String id, String customerPhone, long totalPaise) {
        this.id = id;
        this.customerPhone = customerPhone;
        this.totalPaise = totalPaise;
    }

    public String getId() {
        return id;
    }

    public String getCustomerPhone() {
        return customerPhone;
    }

    public long getTotalPaise() {
        return totalPaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly id: string;
  private readonly customerPhone: string;
  private readonly totalPaise: number;

  constructor(id: string, customerPhone: string, totalPaise: number) {
    this.id = id;
    this.customerPhone = customerPhone;
    this.totalPaise = totalPaise;
  }

  getId(): string {
    return this.id;
  }

  getCustomerPhone(): string {
    return this.customerPhone;
  }

  getTotalPaise(): number {
    return this.totalPaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Next, the two tools. Here they only print; a real store would run SQL. Notice that just creating the store connects to the database.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MySqlOrderStore.java',
      caption: 'A detail: saving orders in MySQL.',
      code: `public class MySqlOrderStore {
    public MySqlOrderStore() {
        System.out.println("Connecting to MySQL at db.internal:3306");
    }

    public void save(Order order) {
        System.out.println("MySQL: saved order " + order.getId());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'mySqlOrderStore.ts',
          code: `class MySqlOrderStore {
  constructor() {
    console.log('Connecting to MySQL at db.internal:3306');
  }

  save(order: Order): void {
    console.log(\`MySQL: saved order \${order.getId()}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The sender is even simpler: give it a phone number and a message.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsSender.java',
      caption: 'Another detail: sending a text message.',
      code: `public class SmsSender {
    public void send(String to, String text) {
        System.out.println("SMS to " + to + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'smsSender.ts',
          code: `class SmsSender {
  send(to: string, text: string): void {
    console.log(\`SMS to \${to}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'And the business rule. Watch where its two tools come from.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderService.java',
      caption: 'The problem: the business rule creates its own details.',
      code: `public class OrderService {
    private final MySqlOrderStore store = new MySqlOrderStore();
    private final SmsSender sms = new SmsSender();

    public void placeOrder(Order order) {
        store.save(order);
        sms.send(order.getCustomerPhone(), "Order " + order.getId() + " is placed.");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderService.ts',
          code: `class OrderService {
  private readonly store = new MySqlOrderStore();
  private readonly sms = new SmsSender();

  placeOrder(order: Order): void {
    this.store.save(order);
    this.sms.send(order.getCustomerPhone(), \`Order \${order.getId()} is placed.\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Both fields are created with `new`, right where they are declared. `OrderService` builds its own tools, so nobody can hand it anything else.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Creating the service already reaches for a database.',
      code: `OrderService service = new OrderService();
service.placeOrder(new Order("A-1001", "98765 43210", 36000));
// Connecting to MySQL at db.internal:3306
// MySQL: saved order A-1001
// SMS to 98765 43210: Order A-1001 is placed.`,
      alternatives: [
        {
          language: 'ts',
          code: `const service = new OrderService();
service.placeOrder(new Order('A-1001', '98765 43210', 36000));
// Connecting to MySQL at db.internal:3306
// MySQL: saved order A-1001
// SMS to 98765 43210: Order A-1001 is placed.`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** `new OrderService()` connected to MySQL before any order existed. Then `placeOrder` saved A-1001 and texted 98765 43210. Right for production; the whole problem for Neha’s test.',
    },
    {
      kind: 'list',
      items: [
        '**No test without a database.** Even a test of the business rule needs MySQL, and it sends real texts.',
        '**Details force changes on the rule.** Switching to push notifications means editing `OrderService`, although the rule has not changed.',
        '**The rule cannot be reused.** Another app with the same rules but a different database would have to copy `OrderService` and edit it.',
      ],
    },
    {
      kind: 'text',
      text: '**The rule is fine. It is welded to its tools.**\n\nTo see why, sort the code into two kinds. Code that holds the business rules, what the app is for, is **high level**, like `OrderService`. Code that deals with details such as databases and message providers is **low level**, like `MySqlOrderStore` and `SmsSender`. In the diagram, two shaded areas keep them apart. Watch which way the arrows cross the line, before and after the fix.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Inverting the dependencies',
        width: 800,
        height: 495,
        groups: [
          { id: 'high', label: 'Ordering (high level)', x: 20, y: 20, w: 760, h: 270 },
          { id: 'low', label: 'Infrastructure (low level)', x: 20, y: 320, w: 760, h: 160, hidden: true },
        ],
        nodes: [cServiceBefore, cServiceAfter, cStore, cNotifier, cMySql, cSms],
        edges: [
          { id: 'svc1-mysql', from: 'svc1', to: 'mysql', relation: 'association', hidden: true },
          { id: 'svc1-sms', from: 'svc1', to: 'sms', relation: 'association', hidden: true },
          { id: 'svc2-store', from: 'svc2', to: 'store', relation: 'association', hidden: true },
          { id: 'svc2-notifier', from: 'svc2', to: 'notifier', relation: 'association', hidden: true },
          { id: 'mysql-store', from: 'mysql', to: 'store', relation: 'implements', hidden: true },
          { id: 'sms-notifier', from: 'sms', to: 'notifier', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'The business rule',
            caption: '`OrderService` is high level. Placing an order means "save it, then tell the customer", whatever database or message provider the app uses.',
            focus: ['svc1'],
          },
          {
            title: 'It reaches down to MySQL',
            caption: '`OrderService` creates a `MySqlOrderStore` and keeps it in a field. The solid arrow is an association: `OrderService` holds a reference to a `MySqlOrderStore`.',
            show: ['low', 'mysql', 'svc1-mysql'],
            focus: ['svc1', 'mysql'],
            activeEdges: ['svc1-mysql'],
          },
          {
            title: 'And down to SMS',
            caption: 'It does the same with `SmsSender`. Both arrows cross the boundary pointing down, from the business rule to the details.',
            show: ['sms', 'svc1-sms'],
            focus: ['svc1', 'sms'],
            activeEdges: ['svc1-sms'],
          },
          {
            title: 'Details now push the rule around',
            caption: 'Any change below the line can force a change above it. Switching to push notifications means editing `OrderService`, although the business rule is exactly the same.',
            focus: ['svc1', 'mysql', 'sms'],
            activeEdges: ['svc1-mysql', 'svc1-sms'],
            nodeState: { svc1: { tone: 'warn', badge: 'must change' }, sms: { badge: 'replaced' } },
          },
          {
            title: 'An abstraction for storage',
            caption: '`OrderService` states what it needs, in its own words: something that can `save` an order. That is the `OrderStore` interface. It sits in the ordering area, not next to MySQL.',
            hide: ['svc1', 'svc1-mysql', 'svc1-sms'],
            show: ['svc2', 'store', 'svc2-store'],
            focus: ['svc2', 'store'],
            activeEdges: ['svc2-store'],
          },
          {
            title: 'An abstraction for notifications',
            caption: 'The same for telling the customer: `NotificationSender`, with one `send` method. `OrderService` now mentions only interfaces.',
            show: ['notifier', 'svc2-notifier'],
            focus: ['svc2', 'notifier'],
            activeEdges: ['svc2-notifier'],
          },
          {
            title: 'The detail depends on the abstraction',
            caption: '`MySqlOrderStore` implements `OrderStore`. Look at the direction: the arrow across the boundary now points **up**, from the detail to the abstraction owned by the business rule.',
            show: ['mysql-store'],
            focus: ['mysql', 'store'],
            activeEdges: ['mysql-store'],
            inspect: [
              {
                label: 'Who imports whom',
                content: 'package com.food.ordering;  // OrderService, OrderStore\n\npackage com.food.infra;     // MySqlOrderStore\nimport com.food.ordering.OrderStore;',
                language: 'java',
              },
            ],
          },
          {
            title: 'The same for SMS',
            caption: '`SmsSender` implements `NotificationSender`. A `PushSender` could implement it too, without touching anything in the ordering area.',
            show: ['sms-notifier'],
            focus: ['sms', 'notifier'],
            activeEdges: ['sms-notifier'],
          },
          {
            title: 'Every arrow across the line points up',
            caption: 'Before, the rule depended on the details. Now both depend on the interfaces, and the interfaces belong to the rule. That reversal of direction is the "inversion" in the principle’s name.',
            focus: ['svc2', 'store', 'notifier', 'mysql', 'sms'],
            activeEdges: ['svc2-store', 'svc2-notifier', 'mysql-store', 'sms-notifier'],
            nodeState: { svc2: { tone: 'ok', badge: 'no details' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The rule now talks only to two small interfaces, and the details reach up to meet them. **Every arrow that crosses the line now points up, toward the rule.**',
    },
    { kind: 'heading', text: 'The principle' },
    {
      kind: 'text',
      text: 'Robert C. Martin described the Dependency Inversion Principle in a 1996 column for *The C++ Report*. It has two parts. In his words: "High level modules should not depend upon low level modules. Both should depend upon abstractions." And: "Abstractions should not depend upon details. Details should depend upon abstractions."\n\nHe explained the name too. Traditional designs made high-level modules call and depend on low-level ones. In a well-designed object-oriented program, the dependency structure is the other way around: it is "inverted".',
    },
    {
      kind: 'text',
      text: 'The second part has a practical meaning: **the high-level module owns the interface**. `OrderStore` is named and shaped by what `OrderService` needs (`save`), not by what MySQL offers (rows, connections, SQL). If the interface had a method like `executeSql`, the abstraction would depend on a detail, and swapping databases would still hurt.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The society’s duty sheet',
      text: 'Asha’s housing society needs its gate guarded at night. The committee does not write its rules around one guard or one agency’s app. It writes a duty sheet in its own words: someone at the gate from 8 pm to 8 am, who writes every visitor in the register.\n\nAny security agency that follows the sheet can take the job. When the society switches agencies, the sheet stays the same. During a strike week, two residents take turns at the gate with the same register.',
    },
    {
      kind: 'table',
      caption: 'Every part of the duty sheet has a partner in the design.',
      columns: ['At the society', 'In the food app'],
      rows: [
        ['The committee and its rules', 'High level: `OrderService`'],
        ['The duty sheet, in the society’s words', 'Interfaces the rule owns: `OrderStore`, `NotificationSender`'],
        ['An agency that follows the sheet', 'Low level: `MySqlOrderStore`, `SmsSender`'],
        ['The meeting that picks an agency', 'The one place that picks the real objects (coming next)'],
        ['Residents covering a strike week', 'Stand-ins used in tests'],
      ],
    },
    {
      kind: 'text',
      text: '**The rule says what it needs, in its own words. The details sign up to provide it.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'High-level module', meaning: 'Code that holds the business rules, like `OrderService`.' },
        { term: 'Low-level module', meaning: 'Code that handles details such as databases, networks and message providers, like `MySqlOrderStore`.' },
        { term: 'Dependency', meaning: 'Class A depends on class B when A’s code mentions B. If B changes, A may have to change.' },
        { term: 'Dependency Inversion Principle (DIP)', meaning: 'Both kinds of module depend on abstractions, such as interfaces, instead of the high level depending on the low level.' },
        { term: 'Dependency injection (DI)', meaning: 'Handing an object what it needs from outside, instead of letting it create those objects itself.' },
        { term: 'Composition root', meaning: 'The one place, near the program’s start, where the real objects are created and connected.' },
      ],
    },
    { kind: 'heading', text: 'The code after the change' },
    {
      kind: 'text',
      text: 'First the two interfaces, each a need of the ordering code in its own words. Storage is one verb: save this order.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderStore.java',
      caption: 'What the business rule needs from storage.',
      code: `public interface OrderStore {
    void save(Order order);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderStore.ts',
          code: `interface OrderStore {
  save(order: Order): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Telling the customer is one verb too: send this text to this number. The name says nothing about SMS, so an email or push sender could keep the same promise.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NotificationSender.java',
      caption: 'What the business rule needs for telling the customer.',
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
      kind: 'text',
      text: 'Now `OrderService` asks for both in its constructor instead of building them. Handing an object what it needs from outside is called **dependency injection**. Doing it through the constructor is **constructor injection**, the most common form.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderService.java',
      caption: 'The business rule, with its dependencies passed in.',
      code: `import java.util.Objects;

public class OrderService {
    private final OrderStore store;
    private final NotificationSender notifier;

    public OrderService(OrderStore store, NotificationSender notifier) {
        this.store = Objects.requireNonNull(store);
        this.notifier = Objects.requireNonNull(notifier);
    }

    public void placeOrder(Order order) {
        store.save(order);
        notifier.send(order.getCustomerPhone(), "Order " + order.getId() + " is placed.");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderService.ts',
          code: `class OrderService {
  private readonly store: OrderStore;
  private readonly notifier: NotificationSender;

  constructor(store: OrderStore, notifier: NotificationSender) {
    this.store = store;
    this.notifier = notifier;
  }

  placeOrder(order: Order): void {
    this.store.save(order);
    this.notifier.send(order.getCustomerPhone(), \`Order \${order.getId()} is placed.\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look at what is missing: the word `new`. The service keeps whatever it is given, typed only by the interfaces. Java also rejects `null` at once with `Objects.requireNonNull`; TypeScript’s strict mode already refuses `null` for these types.\n\nThe details now implement the interfaces. Their code is the same as before. Only the `implements` clause and the `@Override` annotation are new.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MySqlOrderStore.java',
      caption: 'The MySQL store, now one way to be an OrderStore.',
      code: `public class MySqlOrderStore implements OrderStore {
    public MySqlOrderStore() {
        System.out.println("Connecting to MySQL at db.internal:3306");
    }

    @Override
    public void save(Order order) {
        System.out.println("MySQL: saved order " + order.getId());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'mySqlOrderStore.ts',
          code: `class MySqlOrderStore implements OrderStore {
  constructor() {
    console.log('Connecting to MySQL at db.internal:3306');
  }

  save(order: Order): void {
    console.log(\`MySQL: saved order \${order.getId()}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The SMS sender gets the same small change.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsSender.java',
      caption: 'The SMS sender, now one way to be a NotificationSender.',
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
      text: 'Someone still has to create the real objects and connect them, like the committee meeting that picks an agency. That job goes to the **composition root**: one place, as close as possible to where the program starts. Mark Seemann defines it as "a (preferably) unique location in an application where modules are composed together." In a Java program that is usually the `main` method.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The composition root: the only code that names the concrete classes.',
      code: `public class Main {
    public static void main(String[] args) {
        OrderStore store = new MySqlOrderStore();
        NotificationSender sender = new SmsSender();
        OrderService service = new OrderService(store, sender);

        service.placeOrder(new Order("A-1001", "98765 43210", 36000));
        // Connecting to MySQL at db.internal:3306
        // MySQL: saved order A-1001
        // SMS to 98765 43210: Order A-1001 is placed.
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const store: OrderStore = new MySqlOrderStore();
const sender: NotificationSender = new SmsSender();
const service = new OrderService(store, sender);

service.placeOrder(new Order('A-1001', '98765 43210', 36000));
// Connecting to MySQL at db.internal:3306
// MySQL: saved order A-1001
// SMS to 98765 43210: Order A-1001 is placed.`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The output is the same as the first version. What changed is who decides: `main` picked the MySQL store and the SMS sender, and `OrderService` never learned their names. **Only the composition root knows the real class names.**\n\nHere is that wiring one call at a time, and then a test wiring the same class differently.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The composition root connects the objects',
        width: 800,
        height: 380,
        nodes: [rCode, rService, rStore, rSms, rMem, rFake],
        edges: [
          { id: 'c-store', from: 'code', to: 'rstore', hidden: true },
          { id: 'c-sms', from: 'code', to: 'rsms', hidden: true },
          { id: 'c-svc', from: 'code', to: 'service', hidden: true },
          { id: 'svc-store', from: 'service', to: 'rstore', hidden: true },
          { id: 'svc-sms', from: 'service', to: 'rsms', hidden: true },
          { id: 'c-mem', from: 'code', to: 'rmem', hidden: true },
          { id: 'c-fake', from: 'code', to: 'rfake', hidden: true },
          { id: 'svc-mem', from: 'service', to: 'rmem', hidden: true },
          { id: 'svc-fake', from: 'service', to: 'rfake', hidden: true },
        ],
        steps: [
          {
            title: 'Create the store',
            caption: 'First the production wiring, then a test’s. The composition root creates the real MySQL store. This is one of only two places in the program that mention `MySqlOrderStore` by name: here and in its own file.',
            show: ['rstore', 'c-store'],
            focus: ['code', 'rstore'],
            activeEdges: ['c-store'],
            packets: [{ path: ['code', 'rstore'], label: 'new' }],
            inspect: [{ label: 'Console', content: 'Connecting to MySQL at db.internal:3306', language: 'text' }],
          },
          {
            title: 'Create the sender',
            caption: 'Next it creates the SMS sender.',
            show: ['rsms', 'c-sms'],
            focus: ['code', 'rsms'],
            activeEdges: ['c-sms'],
            packets: [{ path: ['code', 'rsms'], label: 'new' }],
          },
          {
            title: 'Inject both into the service',
            caption: 'It creates `OrderService` and passes both objects to its constructor. The service stores them in fields typed `OrderStore` and `NotificationSender`.',
            show: ['service', 'c-svc', 'svc-store', 'svc-sms'],
            focus: ['code', 'service'],
            activeEdges: ['c-svc'],
            packets: [{ path: ['code', 'service'], label: 'new(store, sender)' }],
            inspect: [
              {
                label: 'service',
                content: 'store:    OrderStore          (a MySqlOrderStore)\nnotifier: NotificationSender  (an SmsSender)',
                language: 'text',
              },
            ],
          },
          {
            title: 'Place an order',
            caption: 'Your code calls `placeOrder` with order A-1001.',
            focus: ['code', 'service'],
            activeEdges: ['c-svc'],
            packets: [{ path: ['code', 'service'], label: 'placeOrder(A-1001)' }],
          },
          {
            title: 'The service saves it',
            caption: 'The service calls `store.save(order)`. It only knows it has an `OrderStore`. At run time the object is the MySQL store, so its code runs.',
            focus: ['service', 'rstore'],
            activeEdges: ['svc-store'],
            packets: [{ path: ['service', 'rstore'], label: 'save(order)' }],
            inspect: [{ label: 'Console', content: 'MySQL: saved order A-1001', language: 'text' }],
          },
          {
            title: 'The service tells the customer',
            caption: 'Then it calls `notifier.send(...)`, and the SMS sender runs.',
            focus: ['service', 'rsms'],
            activeEdges: ['svc-sms'],
            packets: [{ path: ['service', 'rsms'], label: 'send(phone, text)' }],
            inspect: [{ label: 'Console', content: 'SMS to 98765 43210: Order A-1001 is placed.', language: 'text' }],
          },
          {
            title: 'A test creates two stand-ins',
            caption: 'Neha’s test is another composition root, like residents covering the gate for a week. It creates an in-memory store and a fake sender. No database connection is opened.',
            hide: ['rstore', 'rsms', 'c-store', 'c-sms', 'svc-store', 'svc-sms', 'service', 'c-svc'],
            show: ['rmem', 'rfake', 'c-mem', 'c-fake'],
            focus: ['code', 'rmem', 'rfake'],
            activeEdges: ['c-mem', 'c-fake'],
            packets: [
              { path: ['code', 'rmem'], label: 'new' },
              { path: ['code', 'rfake'], label: 'new', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: '(nothing: no database connection)', language: 'text' }],
          },
          {
            title: 'The same class, new parts',
            caption: 'It passes them to a new `OrderService`, built from the very same class. The service cannot tell the difference: its fields are typed by the interfaces.',
            show: ['service', 'c-svc', 'svc-mem', 'svc-fake'],
            focus: ['code', 'service'],
            activeEdges: ['c-svc'],
            packets: [{ path: ['code', 'service'], label: 'new(store, sender)' }],
            inspect: [
              {
                label: 'service',
                content: 'store:    OrderStore          (an InMemoryOrderStore)\nnotifier: NotificationSender  (a FakeSender)',
                language: 'text',
              },
            ],
          },
          {
            title: 'The test places an order',
            caption: 'The test calls `placeOrder` with order T-1, for ₹180.',
            focus: ['code', 'service'],
            activeEdges: ['c-svc'],
            packets: [{ path: ['code', 'service'], label: 'placeOrder(T-1)' }],
          },
          {
            title: 'Saved in memory',
            caption: 'The service runs the same line as in production, `store.save(order)`. This time the object behind it is the in-memory store, which adds the order to its list.',
            focus: ['service', 'rmem'],
            activeEdges: ['svc-mem'],
            nodeState: { rmem: { tone: 'ok', badge: '1 order' } },
            packets: [{ path: ['service', 'rmem'], label: 'save(order)' }],
            inspect: [{ label: 'store', content: 'saved = [T-1]', language: 'text' }],
          },
          {
            title: 'Recorded, not sent',
            caption: 'Then `notifier.send(...)` reaches the fake sender. It writes the message into its list. No phone buzzes.',
            focus: ['service', 'rfake'],
            activeEdges: ['svc-fake'],
            nodeState: { rmem: { tone: 'ok', badge: '1 order' }, rfake: { tone: 'ok', badge: '1 message' } },
            packets: [{ path: ['service', 'rfake'], label: 'send(phone, text)' }],
            inspect: [{ label: 'sender', content: 'sent = ["98765 43210: Order T-1 is placed."]', language: 'text' }],
          },
          {
            title: 'The same rule runs against fakes',
            caption: 'The test reads both records: one order saved, one message sent. It checked the business rule in milliseconds, with no database and no SMS provider, and `OrderService` never changed.',
            focus: ['code', 'service', 'rmem', 'rfake'],
            activeEdges: ['c-mem', 'c-fake'],
            nodeState: { rmem: { tone: 'ok', badge: '1 order' }, rfake: { tone: 'ok', badge: '1 message' } },
            inspect: [{ label: 'Console', content: '1\n98765 43210: Order T-1 is placed.', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Here are the two stand-ins Neha needs. Any object that stands in for a real one during a test is called a **test double**. The in-memory store keeps orders in a list.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'InMemoryOrderStore.java',
      caption: 'A store for tests: a list in memory.',
      code: `import java.util.ArrayList;
import java.util.List;

public class InMemoryOrderStore implements OrderStore {
    private final List<Order> saved = new ArrayList<>();

    @Override
    public void save(Order order) {
        saved.add(order);
    }

    public int getSavedCount() {
        return saved.size();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'inMemoryOrderStore.ts',
          code: `class InMemoryOrderStore implements OrderStore {
  private readonly saved: Order[] = [];

  save(order: Order): void {
    this.saved.push(order);
  }

  getSavedCount(): number {
    return this.saved.length;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The fake sender writes each message into a list instead of sending it. `getSent` returns a copy, so a test cannot change the record by accident.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FakeSender.java',
      caption: 'A sender for tests: it remembers instead of sending.',
      code: `public class FakeSender implements NotificationSender {
    private final List<String> sent = new ArrayList<>();

    @Override
    public void send(String to, String text) {
        sent.add(to + ": " + text);
    }

    public List<String> getSent() {
        return List.copyOf(sent);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'fakeSender.ts',
          code: `class FakeSender implements NotificationSender {
  private readonly sent: string[] = [];

  send(to: string, text: string): void {
    this.sent.push(\`\${to}: \${text}\`);
  }

  getSent(): readonly string[] {
    return [...this.sent];
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now Neha’s test wires the same `OrderService` to the two stand-ins.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Checking the business rule with no database and no SMS provider.',
      code: `InMemoryOrderStore store = new InMemoryOrderStore();
FakeSender sender = new FakeSender();
OrderService service = new OrderService(store, sender);

service.placeOrder(new Order("T-1", "98765 43210", 18000));

System.out.println(store.getSavedCount());
System.out.println(String.join(", ", sender.getSent()));
// 1
// 98765 43210: Order T-1 is placed.`,
      alternatives: [
        {
          language: 'ts',
          code: `const store = new InMemoryOrderStore();
const sender = new FakeSender();
const service = new OrderService(store, sender);

service.placeOrder(new Order('T-1', '98765 43210', 18000));

console.log(store.getSavedCount());
console.log(sender.getSent().join(', '));
// 1
// 98765 43210: Order T-1 is placed.`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The same `OrderService` saved one order and sent one message, but no database was touched and no phone buzzed. The fakes recorded both, in milliseconds, on Neha’s laptop. A real test would use assertions instead of printing; [Designing for testability](lesson:designing-for-testability) covers that.\n\n**Pass the tools in, and a test can pass in different ones.**',
    },
    { kind: 'heading', text: 'Three ways to inject a dependency' },
    {
      kind: 'text',
      text: 'Constructor injection is one of three common forms. **Setter injection** passes a dependency through a method after the object is created. It suits a dependency that is truly optional. Here, a delivery tracker works fine without a notifier, and sends a "delivered" message only if someone gave it one.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryTracker.java',
      caption: 'Setter injection, for an optional dependency.',
      code: `public class DeliveryTracker {
    private NotificationSender notifier; // optional: may stay null

    public void setNotifier(NotificationSender notifier) {
        this.notifier = notifier;
    }

    public void markDelivered(Order order) {
        System.out.println("Order " + order.getId() + " delivered");
        if (notifier != null) {
            notifier.send(order.getCustomerPhone(), "Enjoy your meal.");
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deliveryTracker.ts',
          code: `class DeliveryTracker {
  private notifier: NotificationSender | null = null; // optional

  setNotifier(notifier: NotificationSender): void {
    this.notifier = notifier;
  }

  markDelivered(order: Order): void {
    console.log(\`Order \${order.getId()} delivered\`);
    if (this.notifier !== null) {
      this.notifier.send(order.getCustomerPhone(), 'Enjoy your meal.');
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice the price. The field cannot be `final` (or `readonly`), and every use needs a null check. **Method injection** is the third form: it passes the dependency to the one method that needs it. You have already seen it: `order.pay(method)` in [Abstraction and interfaces](lesson:abstraction-and-interfaces) receives its `PaymentMethod` as a parameter, because each payment can use a different one.',
    },
    {
      kind: 'table',
      caption: 'The three forms side by side.',
      columns: ['Form', 'How', 'Use it when', 'Cost'],
      rows: [
        ['Constructor injection', 'Parameters of the constructor', 'The object cannot work without the dependency (the usual case)', 'Many dependencies make a long constructor, which often means the class does too much'],
        ['Setter injection', 'A `setX(...)` method after creation', 'The dependency is optional and the object has a sensible behavior without it', 'Mutable field, null checks, and the object can be used before it is ready'],
        ['Method injection', 'A parameter of the method that uses it', 'The dependency changes from call to call', 'Every caller must have the dependency at hand'],
      ],
    },
    {
      kind: 'text',
      text: 'Martin Fowler gave dependency injection its name in a 2004 article. He wrote that the older name, inversion of control, "is too generic a term, and thus people find it confusing". His article also describes a third form he called interface injection, which is rarely used today. On the choice between the two common forms, he suggests "constructor injection unless you run into one of the specific problems with that approach."',
    },
    {
      kind: 'think',
      question: 'If `OrderService` took a `MySqlOrderStore` as a constructor parameter, would that follow the Dependency Inversion Principle?',
      answer: 'No. That is dependency injection without dependency inversion. `OrderService` still names the concrete MySQL class, so a test still needs a `MySqlOrderStore` and a database change still edits `OrderService`. Injection is how objects arrive. Inversion is about what the code depends on. You usually want both: inject an interface that the high-level module owns.',
    },
    { kind: 'heading', text: 'DI containers' },
    {
      kind: 'text',
      text: 'Our `main` wires three objects. A large application wires hundreds. A **DI container** is a library that does this wiring for you. You tell it which classes exist and which implementation to use for each interface. It creates the objects in the right order and passes each one what its constructor asks for.\n\nIn Java, the best-known container is the Spring Framework. Its documentation describes constructor-based and setter-based injection, and recommends constructors for required dependencies and setters for optional ones. A container is a convenience, not a requirement: a hand-written composition root works the same.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'The Spring reference documentation says: "The Spring team generally advocates constructor injection, as it lets you implement application components as immutable objects and ensures that required dependencies are not `null`." ([Spring Framework: Dependency Injection](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html))',
    },
    { kind: 'heading', text: 'A tempting shortcut: the service locator' },
    {
      kind: 'text',
      text: 'There is another way to avoid `new` inside a class. A **service locator** is a global registry. At startup, code registers one object per interface. Later, any class can ask the registry for what it needs.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ServiceLocator.java',
      caption: 'A minimal service locator: a global map from type to object.',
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

  static register<T>(name: string, service: T): void {
    ServiceLocator.services.set(name, service);
  }

  static get<T>(name: string): T {
    if (!ServiceLocator.services.has(name)) {
      throw new Error(\`No service registered for \${name}\`);
    }
    return ServiceLocator.services.get(name) as T;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice the `static` methods: any code anywhere can reach the registry. A class that uses it needs no constructor parameters at all; its needs hide inside its methods.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LocatorOrderService.java',
      caption: 'The dependencies are still there, just invisible from outside.',
      code: `public class LocatorOrderService {
    public void placeOrder(Order order) {
        OrderStore store = ServiceLocator.get(OrderStore.class);
        NotificationSender notifier = ServiceLocator.get(NotificationSender.class);
        store.save(order);
        notifier.send(order.getCustomerPhone(), "Order " + order.getId() + " is placed.");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'locatorOrderService.ts',
          code: `class LocatorOrderService {
  placeOrder(order: Order): void {
    const store = ServiceLocator.get<OrderStore>('OrderStore');
    const notifier = ServiceLocator.get<NotificationSender>('NotificationSender');
    store.save(order);
    notifier.send(order.getCustomerPhone(), \`Order \${order.getId()} is placed.\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'From outside, it looks like a class that needs nothing. Let’s use it on a day nobody registered the store.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'It compiles fine, and fails only when it runs.',
      code: `LocatorOrderService hidden = new LocatorOrderService();
try {
    hidden.placeOrder(new Order("A-1002", "98765 43210", 12000));
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}
// No service registered for OrderStore`,
      alternatives: [
        {
          language: 'ts',
          code: `const hidden = new LocatorOrderService();
try {
  hidden.placeOrder(new Order('A-1002', '98765 43210', 12000));
} catch (e) {
  console.log((e as Error).message);
}
// No service registered for OrderStore`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The code compiled happily. Only when `placeOrder` ran did the locator find no `OrderStore`, and throw. With constructor injection, a missing argument to `new OrderService(...)` does not even compile.\n\nMark Seemann argues that a service locator "hides a class’ dependencies, causing run-time errors instead of compile-time errors", and calls it an anti-pattern. Fowler’s 2004 article was milder and treated it as a valid alternative inside one application. [Design anti-patterns](lesson:design-anti-patterns) returns to it.\n\n**A constructor shows what a class needs. A service locator hides it until the program runs.**',
    },
    {
      kind: 'think',
      question: 'Should every class in the app get its own interface, so everything can be injected?',
      answer: 'No. Put interfaces where a detail might change or must be replaced in tests: databases, network calls, message providers, payment gateways, the clock. Classes that hold data and rules, such as `Order`, need no interface. An interface with one implementation and no test that replaces it only adds a file to read.',
    },
  ],
  takeaways: [
    'Business rules should not depend on details. **Both should depend on abstractions** that the high-level code owns, like a society’s duty sheet.',
    'The "inversion" is the arrow across the boundary: the detail implements an interface the business rule defined.',
    '**Dependency injection** gives an object what it needs from outside. Constructor injection is the default; setters suit optional dependencies, method parameters per-call ones.',
    'A **composition root** is the one place that names concrete classes and wires them. Tests are composition roots too.',
    'DI containers such as Spring automate the wiring. A service locator hides dependencies and turns compile errors into run-time errors.',
    'Add interfaces at real boundaries (storage, network, providers, time), not for every class.',
  ],
  explainIt:
    'The Dependency Inversion Principle says high-level modules, the business rules, should not depend on low-level details like databases or SMS providers. Both should depend on abstractions, and those abstractions belong to the high-level side, like a society’s duty sheet that any security agency can follow. In a food delivery app, `OrderService` should not create a `MySqlOrderStore`. Instead it declares an `OrderStore` interface in its own terms and receives an implementation through its constructor, which is dependency injection. A composition root such as `main` wires the real objects, while tests pass in fakes. I prefer constructor injection because missing dependencies fail at compile time, unlike a service locator, which hides them until run time. I add interfaces only at real boundaries, not for every class.',
  references: [
    {
      title: 'The Dependency Inversion Principle',
      url: 'https://cs.utexas.edu/~downing/papers/DIP-1996.pdf',
      source: 'Robert C. Martin, The C++ Report (1996), copy hosted at UT Austin',
      note: 'The original article, with the "Copy" program example and the reasoning behind the name.',
    },
    {
      title: 'Inversion of Control Containers and the Dependency Injection pattern',
      url: 'https://martinfowler.com/articles/injection.html',
      source: 'Martin Fowler (2004)',
      note: 'The article that named dependency injection and compared it with service locators.',
    },
    {
      title: 'Composition Root',
      url: 'https://blog.ploeh.dk/2011/07/28/CompositionRoot/',
      source: 'Mark Seemann',
      note: 'Where and why to wire your objects in one place.',
    },
    {
      title: 'Service Locator is an Anti-Pattern',
      url: 'https://blog.ploeh.dk/2010/02/03/ServiceLocatorisanAnti-Pattern/',
      source: 'Mark Seemann',
      note: 'A worked argument for why hidden dependencies cause run-time failures.',
    },
    {
      title: 'Dependency Injection',
      url: 'https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html',
      source: 'Spring Framework reference documentation',
      note: 'How a widely used Java container does constructor and setter injection.',
    },
  ],
});
