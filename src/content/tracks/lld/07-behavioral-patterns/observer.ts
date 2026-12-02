import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 0: the first version, wired to every screen ---------- */

const fOrder: DiagramNode = {
  id: 'order',
  label: 'Order',
  kind: 'class',
  x: 400,
  y: 100,
  members: [
    '- id: String',
    '- customerApp: CustomerApp',
    '- dashboard: RestaurantDashboard',
    '- tracker: DeliveryTracker',
    '- status: OrderStatus',
    '---',
    '+ changeStatus(s: OrderStatus): void',
  ],
  info: '**Order**, first version. One field per screen, each typed by its concrete class and filled in by the constructor.',
};

const fApp: DiagramNode = {
  id: 'app',
  label: 'CustomerApp',
  kind: 'class',
  x: 135,
  y: 360,
  members: ['+ showStatus(orderId, status)'],
  info: '**CustomerApp**, first version: Ravi’s phone, with a method of its own that only `Order` calls.',
};

const fDash: DiagramNode = {
  id: 'dash',
  label: 'RestaurantDashboard',
  kind: 'class',
  x: 400,
  y: 360,
  members: ['+ refresh(orderId, status)'],
  info: '**RestaurantDashboard**, first version: the kitchen screen, called through `refresh`.',
};

const fTracker: DiagramNode = {
  id: 'tracker',
  label: 'DeliveryTracker',
  kind: 'class',
  x: 665,
  y: 360,
  members: ['+ startTracking(orderId)'],
  info: '**DeliveryTracker**, first version: the rider map. `Order` decides when to call it.',
};

/* ---------- Diagram 1: the structure, built up ---------- */

const ON_CHANGED_SHORT = '+ onStatusChanged(orderId, status)';

const cOrder: DiagramNode = {
  id: 'order',
  label: 'Order',
  kind: 'class',
  x: 150,
  y: 100,
  members: [
    '- id: String',
    '- status: OrderStatus',
    '- observers: List<OrderObserver>',
    '---',
    '+ subscribe(o: OrderObserver): void',
    '+ unsubscribe(o: OrderObserver): void',
    '+ changeStatus(s: OrderStatus): void',
    '- notifyObservers(): void',
  ],
  info: '**Order** is the subject: the one thing that changes. It keeps a private list of observers that anyone can join or leave, and calls everyone on it after each status change.',
};

const cObserver: DiagramNode = {
  id: 'obs',
  label: 'OrderObserver',
  kind: 'class',
  stereotype: 'interface',
  x: 575,
  y: 100,
  members: ['+ onStatusChanged(orderId: String, status: OrderStatus): void'],
  hidden: true,
  info: '**OrderObserver** is the promise every observer makes: one method the order calls after each status change. It’s all the order knows about its listeners.',
};

const cApp: DiagramNode = {
  id: 'app',
  label: 'CustomerApp',
  kind: 'class',
  x: 132,
  y: 380,
  members: ['- customerName: String', '---', ON_CHANGED_SHORT],
  hidden: true,
  info: '**CustomerApp** is Ravi’s phone. It shows him every status, from Placed to Delivered.',
};

const cDashboard: DiagramNode = {
  id: 'dash',
  label: 'RestaurantDashboard',
  kind: 'class',
  x: 400,
  y: 380,
  members: ['- inKitchen: Set<String>', '---', ON_CHANGED_SHORT],
  hidden: true,
  info: '**RestaurantDashboard** is the kitchen screen. It keeps the set of orders being cooked right now.',
};

const cTracker: DiagramNode = {
  id: 'tracker',
  label: 'DeliveryTracker',
  kind: 'class',
  x: 668,
  y: 380,
  members: [ON_CHANGED_SHORT],
  hidden: true,
  info: '**DeliveryTracker** is the rider map. It cares about two statuses and quietly ignores the rest.',
};

/* ---------- Diagram 2: one status change at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 95,
  y: 200,
  w: 150,
  info: 'The code that creates the order and the observers, subscribes them, and changes the status as the food moves.',
};

const rOrder: DiagramNode = {
  id: 'order',
  label: 'order: Order',
  kind: 'object',
  x: 330,
  y: 200,
  w: 150,
  info: 'Ravi’s order, A-1001. It holds its observers, typed only as `OrderObserver`.',
};

const rApp: DiagramNode = {
  id: 'app',
  label: 'app: CustomerApp',
  kind: 'object',
  x: 640,
  y: 70,
  w: 200,
  info: 'Ravi’s phone app, showing him where order A-1001 is.',
};

const rDash: DiagramNode = {
  id: 'dash',
  label: 'dashboard: RestaurantDashboard',
  kind: 'object',
  x: 640,
  y: 200,
  w: 280,
  info: 'The kitchen screen at the restaurant that’s cooking Ravi’s paneer roll.',
};

const rTracker: DiagramNode = {
  id: 'tracker',
  label: 'tracker: DeliveryTracker',
  kind: 'object',
  x: 640,
  y: 330,
  w: 240,
  info: 'The live map that shows the rider moving towards Ravi’s gate.',
};

/* ---------- Diagram 4: one observer throws ---------- */

const tCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 95,
  y: 200,
  w: 150,
  info: 'The code that changes the order’s status when the rider marks it delivered.',
};

const tOrder: DiagramNode = {
  id: 'order',
  label: 'order: Order',
  kind: 'object',
  x: 330,
  y: 200,
  w: 150,
  info: 'Ravi’s order, A-1002, with three observers on its list.',
};

const tApp: DiagramNode = {
  id: 'app',
  label: 'app: CustomerApp',
  kind: 'object',
  x: 640,
  y: 70,
  w: 200,
  info: 'Ravi’s phone app. First on the list.',
};

const tCash: DiagramNode = {
  id: 'cash',
  label: 'cashback: CashbackService',
  kind: 'object',
  x: 640,
  y: 200,
  w: 250,
  info: 'Imagine a real cashback observer that credits ₹25 to a wallet service. Tonight that service is down.',
};

const tTracker: DiagramNode = {
  id: 'tracker',
  label: 'tracker: DeliveryTracker',
  kind: 'object',
  x: 640,
  y: 330,
  w: 240,
  info: 'The rider map. Last on the list, so it hears only if every observer before it returns normally.',
};

/* ---------- Diagram 3: a forgotten unsubscribe ---------- */

const lCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 95,
  y: 220,
  w: 150,
  info: 'The app itself. It opens and closes screens as Ravi taps around, and changes the order’s status when news arrives.',
};

const lOrder: DiagramNode = {
  id: 'order',
  label: 'order: Order',
  kind: 'object',
  x: 360,
  y: 220,
  w: 150,
  info: 'Ravi’s order, A-1001. It lives until the food arrives, much longer than any one visit to the map.',
};

const lMap1: DiagramNode = {
  id: 'map1',
  label: 'map1: MapScreen',
  kind: 'object',
  x: 640,
  y: 90,
  w: 200,
  hidden: true,
  info: 'The map screen from Ravi’s first visit. `MapScreen` implements `OrderObserver`, just like `CustomerApp`.',
};

const lMap2: DiagramNode = {
  id: 'map2',
  label: 'map2: MapScreen',
  kind: 'object',
  x: 640,
  y: 350,
  w: 200,
  hidden: true,
  info: 'The map screen from Ravi’s second visit. This is the one he’s looking at.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 8 pm and Ravi is hungry. He orders a paneer roll for ₹180 and keeps the app open. On his phone, the status moves from Placed to Preparing. Across town, the kitchen screen adds his order to the list of dishes being cooked. Twenty minutes later a rider picks it up, and a little bike starts moving on Ravi’s map.\n\nThree different screens reacted to the same event: the order changed. How does the order tell all of them? The first idea most of us have is simple: let the order call each screen. Let’s write that and see where it hurts.',
    },
    { kind: 'heading', text: 'The first version: the order calls everyone' },
    {
      kind: 'text',
      text: 'Every order walks through the same five statuses.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderStatus.java',
      caption: 'The statuses an order moves through.',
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
      text: 'Now the order itself. To show the whole problem at once, the three screens sit in the same file, and each one only prints a line.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'The first version: Order calls every interested class by name.',
      code: `class CustomerApp {
    public void showStatus(String orderId, OrderStatus status) {
        System.out.println("Customer app: order " + orderId + " is " + status);
    }
}

class RestaurantDashboard {
    public void refresh(String orderId, OrderStatus status) {
        System.out.println("Dashboard: " + orderId + " is " + status);
    }
}

class DeliveryTracker {
    public void startTracking(String orderId) {
        System.out.println("Tracker: showing the rider for " + orderId);
    }
}

public class Order {
    private final String id;
    private final CustomerApp customerApp;
    private final RestaurantDashboard dashboard;
    private final DeliveryTracker tracker;
    private OrderStatus status = OrderStatus.PLACED;

    public Order(String id, CustomerApp customerApp, RestaurantDashboard dashboard, DeliveryTracker tracker) {
        this.id = id;
        this.customerApp = customerApp;
        this.dashboard = dashboard;
        this.tracker = tracker;
    }

    public void changeStatus(OrderStatus newStatus) {
        status = newStatus;
        customerApp.showStatus(id, newStatus);
        dashboard.refresh(id, newStatus);
        if (newStatus == OrderStatus.OUT_FOR_DELIVERY) {
            tracker.startTracking(id);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class CustomerApp {
  showStatus(orderId: string, status: OrderStatus): void {
    console.log(\`Customer app: order \${orderId} is \${status}\`);
  }
}

class RestaurantDashboard {
  refresh(orderId: string, status: OrderStatus): void {
    console.log(\`Dashboard: \${orderId} is \${status}\`);
  }
}

class DeliveryTracker {
  startTracking(orderId: string): void {
    console.log(\`Tracker: showing the rider for \${orderId}\`);
  }
}

class Order {
  private readonly id: string;
  private readonly customerApp: CustomerApp;
  private readonly dashboard: RestaurantDashboard;
  private readonly tracker: DeliveryTracker;
  private status: OrderStatus = 'PLACED';

  constructor(id: string, customerApp: CustomerApp, dashboard: RestaurantDashboard, tracker: DeliveryTracker) {
    this.id = id;
    this.customerApp = customerApp;
    this.dashboard = dashboard;
    this.tracker = tracker;
  }

  changeStatus(newStatus: OrderStatus): void {
    this.status = newStatus;
    this.customerApp.showStatus(this.id, newStatus);
    this.dashboard.refresh(this.id, newStatus);
    if (newStatus === 'OUT_FOR_DELIVERY') {
      this.tracker.startTracking(this.id);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look at `changeStatus`. After storing the status, the order calls three classes by name, each through its own method. It even decides when the rider map should start, and that rule belongs to the tracker.\n\nOn day one, this works. Then the week happens.',
    },
    {
      kind: 'list',
      items: [
        '**Monday: cashback.** The business wants ₹25 back in the customer’s wallet after every delivered order. You open `Order.java` again: a new field, a fifth constructor parameter, one more `if`. Every `new Order(...)` in the codebase stops compiling.',
        '**Wednesday: Ravi closes the app.** The order keeps calling `customerApp.showStatus(...)` anyway. There’s no way to say “stop telling me”, because the listeners were fixed the moment the order was created.',
        '**Friday: a test.** A teammate wants to test one small rule in `Order`. First they must build a customer app, a kitchen screen and a rider map.',
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The first version: Order knows every screen',
        width: 800,
        height: 440,
        nodes: [fOrder, fApp, fDash, fTracker],
        edges: [
          { id: 'f-order-app', from: 'order', to: 'app', relation: 'association', toLabel: '1', hidden: true },
          { id: 'f-order-dash', from: 'order', to: 'dash', relation: 'association', toLabel: '1', hidden: true },
          { id: 'f-order-tracker', from: 'order', to: 'tracker', relation: 'association', toLabel: '1', hidden: true },
        ],
        steps: [
          {
            title: 'One field per screen',
            caption: 'The first-version `Order` holds each screen in a field typed by its concrete class. The constructor fills all three in, once.',
            focus: ['order'],
          },
          {
            title: 'Three hard-wired lines',
            caption: 'Each field is an association to one screen class, called through that screen’s own method: `showStatus`, `refresh`, `startTracking`.',
            show: ['f-order-app', 'f-order-dash', 'f-order-tracker'],
            focus: ['order', 'app', 'dash', 'tracker'],
            activeEdges: ['f-order-app', 'f-order-dash', 'f-order-tracker'],
          },
          {
            title: 'Order decides for the map',
            caption: '`changeStatus` even decides when the rider map starts: only on `OUT_FOR_DELIVERY`. That rule is about the map, yet it lives in `Order`.',
            focus: ['order', 'tracker'],
            activeEdges: ['f-order-tracker'],
            inspect: [{ label: 'Inside changeStatus', content: 'if (newStatus == OrderStatus.OUT_FOR_DELIVERY) {\n    tracker.startTracking(id);\n}', language: 'java' }],
          },
          {
            title: 'Monday: cashback',
            caption: 'A fourth listener means opening `Order.java` again: a new field, a fifth constructor parameter and one more `if`. Every `new Order(...)` in the codebase stops compiling.',
            focus: ['order'],
            nodeState: { order: { tone: 'warn', badge: 'edited again' } },
            inspect: [{ label: 'Order.java, Monday', content: '+ private final CashbackService cashback;\n+ a fifth constructor parameter\n+ if (newStatus == DELIVERED) { ... }', language: 'text' }],
          },
          {
            title: 'Wednesday: Ravi closes the app',
            caption: 'The `customerApp` field was set in the constructor, so the order keeps calling `showStatus` on a screen nobody is looking at. There is no way to say “stop telling me”.',
            focus: ['order', 'app'],
            activeEdges: ['f-order-app'],
            nodeState: { app: { tone: 'error', note: 'closed, still called' } },
          },
          {
            title: 'Every line is a reason to edit',
            caption: 'Each line from `Order` to a screen is one more reason to open `Order.java`, and one more object a test must build first.',
            focus: ['order', 'app', 'dash', 'tracker'],
            activeEdges: ['f-order-app', 'f-order-dash', 'f-order-tracker'],
            nodeState: { order: { tone: 'warn', badge: 'knows everyone' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Three problems, one root: the order knows exactly who’s listening. **It should only know that someone might be.**',
    },
    { kind: 'heading', text: 'Turn it around' },
    {
      kind: 'text',
      text: 'What if the order kept a list of anyone who asked, instead of a list of names? Each screen tells the order “let me know when you change”. When its status changes, the order goes down the list and tells each one through the same method. It never knows what kind of screen is on the other end. A screen that’s done asks to be taken off. The order’s code doesn’t change either way.\n\nThis idea has a name: the **Observer** pattern. The *Design Patterns* book (1994) calls it a one-to-many dependency: when one object changes, all the objects that depend on it hear about it and update automatically. Here, the one is Ravi’s order and the many are the three screens.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The live score on many screens',
      text: 'It’s the last over of a big match, and Chennai need 9 runs from 6 balls. Kabir is watching on TV at home. Meera is following the score on her phone in a meeting. A tea stall near the bus stop has the match on a small screen.\n\nThe batter hits a four, and every one of those screens shows it within seconds. Nobody phoned Kabir, Meera and the tea stall one by one. The score changed once, and everyone tuned in heard about it, each in their own way: a replay on the TV, a one-line alert on Meera’s phone, a new total at the stall.\n\nWhen the meeting ends, Meera closes the app and the updates stop. The match doesn’t notice.',
    },
    {
      kind: 'table',
      caption: 'Every part of the live score has a partner in the design.',
      columns: ['At the match', 'In the pattern', 'In the food app'],
      rows: [
        ['The live score', 'Subject', '`Order` and its status'],
        ['Kabir’s TV, Meera’s phone, the tea stall', 'Observers', '`CustomerApp`, `RestaurantDashboard`, `DeliveryTracker`'],
        ['Opening the match in an app', 'Subscribe', '`order.subscribe(app)`'],
        ['Closing the app after the meeting', 'Unsubscribe', '`order.unsubscribe(app)`'],
        ['A four, and every screen updates', 'Notify', '`changeStatus` calls `onStatusChanged` on each observer'],
        ['A replay here, an alert there', 'Each observer reacts its own way', 'The tracker ignores `PREPARING`'],
      ],
    },
    {
      kind: 'text',
      text: 'The score doesn’t call screens by name. **It changes, and whoever is tuned in hears about it.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Subject', meaning: 'The object that changes and tells others. Also called the **publisher** or the observable.' },
        { term: 'Observer', meaning: 'An object that wants to hear about those changes. Also called a **subscriber** or a **listener**.' },
        { term: 'Subscribe', meaning: 'Join the subject’s list. Also called attach or register.' },
        { term: 'Unsubscribe', meaning: 'Leave the list and hear nothing more. Also called detach.' },
        { term: 'Notify', meaning: 'Go down the list after a change and call each observer.' },
      ],
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'Here’s the design before any code. Watch which lines appear, and which never do. The screens show `onStatusChanged` in short form; the interface has the full signature.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Order depends only on the OrderObserver interface',
        width: 800,
        height: 440,
        nodes: [cOrder, cObserver, cApp, cDashboard, cTracker],
        edges: [
          { id: 'order-obs', from: 'order', to: 'obs', relation: 'association', toLabel: '*', hidden: true },
          { id: 'app-obs', from: 'app', to: 'obs', relation: 'implements', hidden: true },
          { id: 'dash-obs', from: 'dash', to: 'obs', relation: 'implements', hidden: true },
          { id: 'tracker-obs', from: 'tracker', to: 'obs', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'The subject',
            caption: '`Order` is the live score of our app: the one thing that changes. Besides its id and status, it keeps a private list of observers, with `subscribe` and `unsubscribe` so anyone can join or leave.',
            focus: ['order'],
          },
          {
            title: 'The observer’s promise',
            caption: '`OrderObserver` is an interface with one method, `onStatusChanged`. It’s the only thing the order will ever call. Any class that wants the news implements it.',
            show: ['obs'],
            focus: ['obs'],
          },
          {
            title: 'Order holds a list of observers',
            caption: 'This arrow is an association: `Order` holds on to observers in a field, its list. The `*` means any number, even zero. The list holds `OrderObserver`, the promise, never `CustomerApp` or any other screen class.',
            show: ['order-obs'],
            focus: ['order', 'obs'],
            activeEdges: ['order-obs'],
          },
          {
            title: 'Ravi’s app tunes in',
            caption: '`CustomerApp` implements the interface. Its `onStatusChanged` shows Ravi the new status.',
            show: ['app', 'app-obs'],
            focus: ['app', 'obs'],
            activeEdges: ['app-obs'],
          },
          {
            title: 'The kitchen screen tunes in',
            caption: '`RestaurantDashboard` implements the same method in its own way: it adds the order to its set of dishes being cooked, or takes it off.',
            show: ['dash', 'dash-obs'],
            focus: ['dash', 'obs'],
            activeEdges: ['dash-obs'],
          },
          {
            title: 'The rider map tunes in',
            caption: '`DeliveryTracker` implements it too, and decides for itself which statuses matter. In the first version, `Order` made that decision for it.',
            show: ['tracker', 'tracker-obs'],
            focus: ['tracker', 'obs'],
            activeEdges: ['tracker-obs'],
          },
          {
            title: 'The lines that aren’t there',
            caption: 'No line joins `Order` to any screen. Monday’s cashback is now one new class that implements `OrderObserver`, plus one `subscribe` call. `Order` doesn’t change.',
            focus: ['order', 'obs', 'app', 'dash', 'tracker'],
            activeEdges: ['order-obs', 'app-obs', 'dash-obs', 'tracker-obs'],
            inspect: [
              {
                label: 'Adding cashback',
                content: 'new:      CashbackService implements OrderObserver\nwiring:   order.subscribe(cashback)\nOrder:    untouched',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Every arrow ends at the interface, and nothing points from the order to a screen. **The order knows that someone is listening, never who.**',
    },
    { kind: 'heading', text: 'Building it, one piece at a time' },
    {
      kind: 'text',
      text: 'We start with the promise, because everything else depends on it. Any class that implements `OrderObserver` gets the order id and the new status, so it never has to ask the order for more.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderObserver.java',
      caption: 'The promise every observer makes.',
      code: `public interface OrderObserver {
    void onStatusChanged(String orderId, OrderStatus status);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderObserver.ts',
          code: `interface OrderObserver {
  onStatusChanged(orderId: string, status: OrderStatus): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the subject. It has a list of observers and three small jobs: add an observer, remove one, and tell all of them after a change.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'The subject: a list of observers, and a notify step after every change.',
      code: `import java.util.ArrayList;
import java.util.List;

public class Order {
    private final String id;
    private final List<OrderObserver> observers = new ArrayList<>();
    private OrderStatus status = OrderStatus.PLACED;

    public Order(String id) {
        this.id = id;
    }

    public void subscribe(OrderObserver observer) {
        if (!observers.contains(observer)) {
            observers.add(observer);
        }
    }

    public void unsubscribe(OrderObserver observer) {
        observers.remove(observer);
    }

    public void changeStatus(OrderStatus newStatus) {
        status = newStatus;
        notifyObservers();
    }

    public String getId() {
        return id;
    }

    public OrderStatus getStatus() {
        return status;
    }

    private void notifyObservers() {
        for (OrderObserver observer : List.copyOf(observers)) {
            observer.onStatusChanged(id, status);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly id: string;
  private readonly observers: OrderObserver[] = [];
  private status: OrderStatus = 'PLACED';

  constructor(id: string) {
    this.id = id;
  }

  subscribe(observer: OrderObserver): void {
    if (!this.observers.includes(observer)) {
      this.observers.push(observer);
    }
  }

  unsubscribe(observer: OrderObserver): void {
    const index = this.observers.indexOf(observer);
    if (index !== -1) {
      this.observers.splice(index, 1);
    }
  }

  changeStatus(newStatus: OrderStatus): void {
    this.status = newStatus;
    this.notifyObservers();
  }

  getId(): string {
    return this.id;
  }

  getStatus(): OrderStatus {
    return this.status;
  }

  private notifyObservers(): void {
    for (const observer of [...this.observers]) {
      observer.onStatusChanged(this.id, this.status);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The three screen fields are gone, replaced by one `List<OrderObserver>`. Notice three details.\n\n`subscribe` skips an observer that’s already on the list, so nobody hears the news twice. `changeStatus` stores the new status *before* it notifies, so an observer that asks for the status sees the new one.\n\n`notifyObservers` loops over a copy of the list, and this one puzzles many people. Say the app calls `order.unsubscribe(this)` from inside `onStatusChanged` when it hears `DELIVERED`. The real list would shrink in the middle of the loop, and Java stops that with a `ConcurrentModificationException`. Walking a copy avoids it.',
    },
    {
      kind: 'text',
      text: 'The first observer is Ravi’s app. Each observer here only prints a line, so we can watch the order of events; a real one would redraw a screen.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CustomerApp.java',
      caption: 'An observer that reacts to every change.',
      code: `public class CustomerApp implements OrderObserver {
    private final String customerName;

    public CustomerApp(String customerName) {
        this.customerName = customerName;
    }

    @Override
    public void onStatusChanged(String orderId, OrderStatus status) {
        System.out.println(customerName + "'s app: order " + orderId + " is " + status);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'customerApp.ts',
          code: `class CustomerApp implements OrderObserver {
  private readonly customerName: string;

  constructor(customerName: string) {
    this.customerName = customerName;
  }

  onStatusChanged(orderId: string, status: OrderStatus): void {
    console.log(\`\${this.customerName}'s app: order \${orderId} is \${status}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The kitchen screen has something to remember: the orders being cooked right now. A `LinkedHashSet` is a set that keeps items in the order they were added, so the oldest order shows first.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RestaurantDashboard.java',
      caption: 'An observer with state of its own.',
      code: `import java.util.LinkedHashSet;
import java.util.Set;

public class RestaurantDashboard implements OrderObserver {
    private final Set<String> inKitchen = new LinkedHashSet<>();

    @Override
    public void onStatusChanged(String orderId, OrderStatus status) {
        if (status == OrderStatus.PREPARING) {
            inKitchen.add(orderId);
        } else {
            inKitchen.remove(orderId);
        }
        System.out.println("Dashboard: in the kitchen " + inKitchen);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'restaurantDashboard.ts',
          code: `class RestaurantDashboard implements OrderObserver {
  private readonly inKitchen = new Set<string>();

  onStatusChanged(orderId: string, status: OrderStatus): void {
    if (status === 'PREPARING') {
      this.inKitchen.add(orderId);
    } else {
      this.inKitchen.delete(orderId);
    }
    console.log(\`Dashboard: in the kitchen [\${[...this.inKitchen].join(', ')}]\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Same method, different job: `PREPARING` adds the order to the set, and any other status takes it off. The order has no idea the set exists.\n\nThe rider map cares about two statuses only, so the rule about when to start tracking finally lives where it belongs.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryTracker.java',
      caption: 'An observer that ignores most changes.',
      code: `public class DeliveryTracker implements OrderObserver {
    @Override
    public void onStatusChanged(String orderId, OrderStatus status) {
        switch (status) {
            case OUT_FOR_DELIVERY -> System.out.println("Tracker: showing the rider for " + orderId);
            case DELIVERED -> System.out.println("Tracker: stopped tracking " + orderId);
            default -> { } // other statuses do not matter to the tracker
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deliveryTracker.ts',
          code: `class DeliveryTracker implements OrderObserver {
  onStatusChanged(orderId: string, status: OrderStatus): void {
    switch (status) {
      case 'OUT_FOR_DELIVERY':
        console.log(\`Tracker: showing the rider for \${orderId}\`);
        break;
      case 'DELIVERED':
        console.log(\`Tracker: stopped tracking \${orderId}\`);
        break;
      default:
        break; // other statuses do not matter to the tracker
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The empty `default` branch is on purpose: choosing what to ignore is the observer’s call, not the subject’s.\n\nNow the wiring. Your code creates Ravi’s order and the three observers, and subscribes each one. Halfway through, Ravi closes the app.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Subscribing, changing status, and unsubscribing.',
      code: `Order order = new Order("A-1001");
CustomerApp app = new CustomerApp("Ravi");
RestaurantDashboard dashboard = new RestaurantDashboard();
DeliveryTracker tracker = new DeliveryTracker();

order.subscribe(app);
order.subscribe(dashboard);
order.subscribe(tracker);

order.changeStatus(OrderStatus.PREPARING);
order.changeStatus(OrderStatus.OUT_FOR_DELIVERY);

order.unsubscribe(app); // Ravi closed the app
order.changeStatus(OrderStatus.DELIVERED);

// Ravi's app: order A-1001 is PREPARING
// Dashboard: in the kitchen [A-1001]
// Ravi's app: order A-1001 is OUT_FOR_DELIVERY
// Dashboard: in the kitchen []
// Tracker: showing the rider for A-1001
// Dashboard: in the kitchen []
// Tracker: stopped tracking A-1001`,
      alternatives: [
        {
          language: 'ts',
          code: `const order = new Order('A-1001');
const app = new CustomerApp('Ravi');
const dashboard = new RestaurantDashboard();
const tracker = new DeliveryTracker();

order.subscribe(app);
order.subscribe(dashboard);
order.subscribe(tracker);

order.changeStatus('PREPARING');
order.changeStatus('OUT_FOR_DELIVERY');

order.unsubscribe(app); // Ravi closed the app
order.changeStatus('DELIVERED');

// Ravi's app: order A-1001 is PREPARING
// Dashboard: in the kitchen [A-1001]
// Ravi's app: order A-1001 is OUT_FOR_DELIVERY
// Dashboard: in the kitchen []
// Tracker: showing the rider for A-1001
// Dashboard: in the kitchen []
// Tracker: stopped tracking A-1001`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** `PREPARING` printed two lines, not three: the tracker heard it and stayed quiet. `OUT_FOR_DELIVERY` reached all three. Then the app left the list, so `DELIVERED` printed only the dashboard and tracker lines. Wednesday’s problem is gone: Ravi stopped listening, and the order didn’t need to know why.\n\nHere’s the first change and the last one, call by call.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One status change, three notifications',
        width: 800,
        height: 400,
        nodes: [rCode, rOrder, rApp, rDash, rTracker],
        edges: [
          { id: 'c-o', from: 'code', to: 'order' },
          { id: 'o-a', from: 'order', to: 'app' },
          { id: 'o-d', from: 'order', to: 'dash' },
          { id: 'o-t', from: 'order', to: 'tracker' },
        ],
        steps: [
          {
            title: 'The kitchen starts cooking',
            caption: 'Ravi’s order has three observers, in the order they joined. The restaurant starts on his paneer roll, so your code calls `order.changeStatus(PREPARING)`.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            packets: [{ path: ['code', 'order'], label: 'changeStatus(…)' }],
            inspect: [{ label: 'order (private fields)', content: 'id        = "A-1001"\nstatus    = PLACED\nobservers = [app, dashboard, tracker]', language: 'text' }],
          },
          {
            title: 'The order updates itself first',
            caption: 'The order stores the new status. Only then does it call `notifyObservers`, which loops over a copy of its list.',
            focus: ['order'],
            nodeState: { order: { tone: 'busy', badge: 'notifying' } },
            inspect: [{ label: 'order (private fields)', content: 'id        = "A-1001"\nstatus    = PREPARING\nobservers = [app, dashboard, tracker]', language: 'text' }],
          },
          {
            title: 'First observer: Ravi’s app',
            caption: 'The order calls `onStatusChanged("A-1001", PREPARING)` on the first observer. All it sees is an `OrderObserver`. The object behind it is a `CustomerApp`, so the app’s code runs and Ravi sees Preparing.',
            focus: ['order', 'app'],
            activeEdges: ['o-a'],
            packets: [{ path: ['order', 'app'], label: 'onStatusChanged', tone: 'event' }],
            inspect: [{ label: 'Console', content: 'Ravi\'s app: order A-1001 is PREPARING', language: 'text' }],
          },
          {
            title: 'Second observer: the kitchen screen',
            caption: 'The same call goes to the dashboard. It adds A-1001 to its set of orders being cooked.',
            focus: ['order', 'dash'],
            activeEdges: ['o-d'],
            packets: [{ path: ['order', 'dash'], label: 'onStatusChanged', tone: 'event' }],
            inspect: [{ label: 'Console', content: 'Dashboard: in the kitchen [A-1001]', language: 'text' }],
          },
          {
            title: 'Third observer: the rider map',
            caption: 'The tracker gets the call too, but `PREPARING` isn’t a status it cares about, so it returns without doing anything. That choice is the tracker’s, not the order’s.',
            focus: ['order', 'tracker'],
            activeEdges: ['o-t'],
            nodeState: { tracker: { note: 'ignores PREPARING' } },
            packets: [{ path: ['order', 'tracker'], label: 'onStatusChanged', tone: 'event' }],
          },
          {
            title: 'Back to your code',
            caption: 'The loop is done, so `changeStatus` returns. Every observer ran before your code got control back. That’s what **synchronous** notification means.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            packets: [{ path: ['order', 'code'], label: 'returns', tone: 'response' }],
          },
          {
            title: 'Ravi closes the app',
            caption: 'Later, after the rider has picked up the food, Ravi closes the app. Your code calls `order.unsubscribe(app)`, and the order takes it off its list.',
            focus: ['code', 'order', 'app'],
            activeEdges: ['c-o'],
            packets: [{ path: ['code', 'order'], label: 'unsubscribe(app)' }],
            inspect: [{ label: 'order (private fields)', content: 'id        = "A-1001"\nstatus    = OUT_FOR_DELIVERY\nobservers = [dashboard, tracker]', language: 'text' }],
          },
          {
            title: 'The food reaches Ravi’s gate',
            caption: 'Your code calls `order.changeStatus(DELIVERED)`. The order stores it and notifies the list it has now.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            packets: [{ path: ['code', 'order'], label: 'changeStatus(…)' }],
          },
          {
            title: 'The kitchen screen hears it',
            caption: 'The dashboard is first on the list now. A-1001 left its kitchen set when the rider picked it up, so the set stays empty.',
            focus: ['order', 'dash'],
            activeEdges: ['o-d'],
            packets: [{ path: ['order', 'dash'], label: 'onStatusChanged', tone: 'event' }],
            inspect: [{ label: 'Console', content: 'Dashboard: in the kitchen []', language: 'text' }],
          },
          {
            title: 'The map stops, the app hears nothing',
            caption: 'The tracker stops tracking. The app gets no call at all, because it’s no longer on the list. The order never had to know that Ravi closed it.',
            focus: ['order', 'tracker'],
            activeEdges: ['o-t'],
            nodeState: { tracker: { tone: 'ok', badge: 'done' } },
            packets: [{ path: ['order', 'tracker'], label: 'onStatusChanged', tone: 'event' }],
            inspect: [{ label: 'Console', content: 'Tracker: stopped tracking A-1001', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why does `changeStatus` store the new status before it notifies, and not after?',
      answer: 'Because an observer might turn around and ask the order a question. Say a receipt printer hears the news and calls `order.getStatus()`. If the order hadn’t stored the new status yet, the printer would print the old one. So finish changing first, and only then tell anyone.',
    },
    { kind: 'heading', text: 'Monday’s cashback, without touching Order' },
    {
      kind: 'text',
      text: 'Remember Monday? ₹25 back in the wallet after every delivered order meant editing `Order` and breaking every `new Order(...)`. Now it’s one new class. Money is stored as whole paise, so ₹25 is 2500 paise.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CashbackService.java',
      caption: 'A new observer. Order doesn’t change.',
      code: `public class CashbackService implements OrderObserver {
    private static final long CASHBACK_PAISE = 2500;

    @Override
    public void onStatusChanged(String orderId, OrderStatus status) {
        if (status == OrderStatus.DELIVERED) {
            System.out.println("Cashback: ₹" + CASHBACK_PAISE / 100 + " added to the wallet for " + orderId);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cashbackService.ts',
          code: `class CashbackService implements OrderObserver {
  private static readonly CASHBACK_PAISE = 2500;

  onStatusChanged(orderId: string, status: OrderStatus): void {
    if (status === 'DELIVERED') {
      console.log(\`Cashback: ₹\${CashbackService.CASHBACK_PAISE / 100} added to the wallet for \${orderId}\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'It keeps the same promise as the screens and acts only on `DELIVERED`. Dividing by 100 turns paise into rupees for printing, and 2500 divides evenly, so nothing is lost.\n\nThe next evening, Ravi orders again.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'One more subscribe call is the whole change.',
      code: `Order order = new Order("A-1002");
order.subscribe(new CustomerApp("Ravi"));
order.subscribe(new CashbackService());

order.changeStatus(OrderStatus.OUT_FOR_DELIVERY);
order.changeStatus(OrderStatus.DELIVERED);

// Ravi's app: order A-1002 is OUT_FOR_DELIVERY
// Ravi's app: order A-1002 is DELIVERED
// Cashback: ₹25 added to the wallet for A-1002`,
      alternatives: [
        {
          language: 'ts',
          code: `const order = new Order('A-1002');
order.subscribe(new CustomerApp('Ravi'));
order.subscribe(new CashbackService());

order.changeStatus('OUT_FOR_DELIVERY');
order.changeStatus('DELIVERED');

// Ravi's app: order A-1002 is OUT_FOR_DELIVERY
// Ravi's app: order A-1002 is DELIVERED
// Cashback: ₹25 added to the wallet for A-1002`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** A new feature shipped, and `Order.java` was never opened. That’s the [open-closed principle](lesson:open-closed) at work: `Order` is open to new listeners and closed to edits.\n\n**A new listener costs one class and one `subscribe` call. That’s what Observer buys you.**',
    },
    { kind: 'heading', text: 'Push or pull' },
    {
      kind: 'text',
      text: 'Back at the match, Kabir’s phone can tell him about the four in two ways. One alert says “FOUR. Chennai 168/4 (19.1 ov). Need 5 from 5.” The news is in the message. Another just says “Score updated”, and Kabir opens the app to look.\n\nObservers get details the same two ways. With **push**, the subject sends the data as arguments, as `onStatusChanged(orderId, status)` does. With **pull**, it sends little or nothing, often just itself, and each observer calls getters for what it needs.',
    },
    {
      kind: 'table',
      caption: 'Both models are common. Pick by what observers need.',
      columns: ['', 'Push', 'Pull'],
      rows: [
        ['An observer needs one more detail', 'The method must grow, or an event object must carry it', 'It calls the getter it needs'],
        ['What observers must know', 'Only the data they receive', 'The subject’s class and its getters'],
        ['What can go wrong', 'Sending data that most observers ignore', 'An observer can call methods that change the subject, unless it gets a read-only view'],
      ],
    },
    {
      kind: 'text',
      text: 'A common middle ground pushes one small **event object** with what changed, the old value and the new value, like a score alert with fixed parts. Add a field to it later, and no observer’s method changes. Java’s own listeners work this way.\n\n**Push says what changed. Pull says that something changed, and lets you look.**',
    },
    { kind: 'heading', text: 'Observer in the JDK and in JavaScript' },
    {
      kind: 'text',
      text: 'Java once shipped this pattern as `java.util.Observable` and `java.util.Observer`. Both have been deprecated since Java 9, and the JDK documentation says why: "The event model supported by `Observer` and `Observable` is quite limited, the order of notifications delivered by `Observable` is unspecified, and state changes are not in one-for-one correspondence with notifications." It points to the `java.beans` package for a richer event model.\n\nThat package has `PropertyChangeSupport`. You keep one as a field, and it looks after the listener list. On each change it hands every listener a `PropertyChangeEvent` with the property name, the old value and the new value.\n\nTypeScript has no such class, so its tab keeps a `Set` of plain functions. A function makes a natural observer there, with no interface or class needed.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'Order again. In Java, the library manages the listener list; in TypeScript, a Set of functions does.',
      code: `import java.beans.PropertyChangeListener;
import java.beans.PropertyChangeSupport;

public class Order {
    private final String id;
    private final PropertyChangeSupport changes = new PropertyChangeSupport(this);
    private OrderStatus status = OrderStatus.PLACED;

    public Order(String id) {
        this.id = id;
    }

    public void addStatusListener(PropertyChangeListener listener) {
        changes.addPropertyChangeListener("status", listener);
    }

    public void removeStatusListener(PropertyChangeListener listener) {
        changes.removePropertyChangeListener("status", listener);
    }

    public void changeStatus(OrderStatus newStatus) {
        OrderStatus oldStatus = status;
        status = newStatus;
        changes.firePropertyChange("status", oldStatus, newStatus); // no event if old equals new
    }

    public String getId() {
        return id;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly id: string;
  private readonly listeners = new Set<(oldStatus: OrderStatus, newStatus: OrderStatus) => void>();
  private status: OrderStatus = 'PLACED';

  constructor(id: string) {
    this.id = id;
  }

  addStatusListener(listener: (oldStatus: OrderStatus, newStatus: OrderStatus) => void): void {
    this.listeners.add(listener);
  }

  removeStatusListener(listener: (oldStatus: OrderStatus, newStatus: OrderStatus) => void): void {
    this.listeners.delete(listener);
  }

  changeStatus(newStatus: OrderStatus): void {
    const oldStatus = this.status;
    this.status = newStatus;
    if (oldStatus !== newStatus) {
      for (const listener of [...this.listeners]) {
        listener(oldStatus, newStatus);
      }
    }
  }

  getId(): string {
    return this.id;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The `"status"` name works like a channel, so these listeners hear only status changes. One rule comes built in: if the old and new values are equal and not null, no event fires. The TypeScript tab gets the same rule from its `if`.\n\nThe listener below is a **lambda**, as in [Strategy](lesson:strategy).',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'A lambda as the observer. The second change to the same status fires no event.',
      code: `Order order = new Order("A-1003");
PropertyChangeListener logger = event ->
        System.out.println("status: " + event.getOldValue() + " -> " + event.getNewValue());

order.addStatusListener(logger);
order.changeStatus(OrderStatus.PREPARING);
order.changeStatus(OrderStatus.PREPARING);
order.removeStatusListener(logger);
order.changeStatus(OrderStatus.DELIVERED);
// status: PLACED -> PREPARING`,
      alternatives: [
        {
          language: 'ts',
          code: `const order = new Order('A-1003');
const logger = (oldStatus: OrderStatus, newStatus: OrderStatus): void => {
  console.log(\`status: \${oldStatus} -> \${newStatus}\`);
};

order.addStatusListener(logger);
order.changeStatus('PREPARING');
order.changeStatus('PREPARING');
order.removeStatusListener(logger);
order.changeStatus('DELIVERED');
// status: PLACED -> PREPARING`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Three changes, one line. The second `PREPARING` changed nothing, so no event fired. After `removeStatusListener(logger)` nobody was listening, so `DELIVERED` went unheard. Removal worked only because we passed the same `logger` object we added.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'The same pattern, everywhere',
      text: 'Browsers have `EventTarget` and Node.js has `EventEmitter` for the same job. Every button in a browser is a subject: `button.addEventListener("click", handler)` subscribes, and `removeEventListener` unsubscribes. MDN notes that removal needs the same event type and the same listener function that were added. Node.js’s `EventEmitter` calls listeners synchronously, in the order in which they were registered. Swing buttons in Java have `addActionListener` and `removeActionListener`, the same shape again.',
    },
    { kind: 'heading', text: 'Unsubscribe, or leak memory' },
    {
      kind: 'text',
      text: 'Back to Ravi’s phone. His app has a map screen that shows the rider moving: one more observer, a `MapScreen` that implements `OrderObserver`. It subscribes when Ravi opens the map. Nobody unsubscribes it when he taps Back.\n\nIn Java and JavaScript you never free memory yourself. The **garbage collector** does it: every so often it finds objects that nothing refers to and throws them away. But a closed screen is still on the order’s list, so something still refers to it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A screen that never unsubscribes',
        width: 800,
        height: 420,
        nodes: [lCode, lOrder, lMap1, lMap2],
        edges: [
          { id: 'c-o', from: 'code', to: 'order' },
          { id: 'c-m1', from: 'code', to: 'map1', hidden: true },
          { id: 'c-m2', from: 'code', to: 'map2', hidden: true },
          { id: 'o-m1', from: 'order', to: 'map1', hidden: true },
          { id: 'o-m2', from: 'order', to: 'map2', hidden: true },
        ],
        steps: [
          {
            title: 'Ravi opens the map',
            caption: 'The kitchen is cooking Ravi’s order, and he taps Track order. Your code creates a screen object, `map1`, and shows it. The line from your code means it holds a reference to the screen.',
            show: ['map1', 'c-m1'],
            focus: ['code', 'map1'],
            activeEdges: ['c-m1'],
            inspect: [{ label: 'Who refers to map1', content: 'your code         (it is showing the screen)', language: 'text' }],
          },
          {
            title: 'The screen subscribes',
            caption: 'As it opens, `map1` calls `order.subscribe(this)`, and the order adds it to its list. Now two things refer to the screen: your code and the order’s list.',
            show: ['o-m1'],
            focus: ['order', 'map1'],
            activeEdges: ['o-m1'],
            packets: [{ path: ['map1', 'order'], label: 'subscribe(this)' }],
            inspect: [{ label: 'Who refers to map1', content: 'your code         (it is showing the screen)\norder.observers   [map1]', language: 'text' }],
          },
          {
            title: 'Ravi taps Back',
            caption: 'Ravi goes back to the home screen. Your code stops showing `map1` and lets go of it. Nobody calls `unsubscribe`, so the order’s list still holds it.',
            hide: ['c-m1'],
            focus: ['code', 'map1'],
            nodeState: { map1: { tone: 'warn', badge: 'closed' } },
            inspect: [{ label: 'Who refers to map1', content: 'order.observers   [map1]', language: 'text' }],
          },
          {
            title: 'The garbage collector checks',
            caption: 'The garbage collector frees objects that nothing refers to. The order still refers to `map1`, so the closed screen has to stay in memory for as long as the order lives.',
            focus: ['order', 'map1'],
            activeEdges: ['o-m1'],
            nodeState: { map1: { tone: 'warn', badge: 'closed', note: 'still referenced, kept' } },
          },
          {
            title: 'Ravi opens the map again',
            caption: 'A few minutes later, Ravi taps Track order again. Your code creates a brand-new screen, `map2`, which subscribes as it opens. The list now holds two screens, and Ravi can see one of them.',
            show: ['map2', 'c-m2', 'o-m2'],
            focus: ['code', 'order', 'map2'],
            activeEdges: ['c-m2', 'o-m2'],
            nodeState: { map1: { tone: 'warn', badge: 'closed' } },
            packets: [{ path: ['map2', 'order'], label: 'subscribe(this)' }],
            inspect: [{ label: 'order (private fields)', content: 'id        = "A-1001"\nstatus    = PREPARING\nobservers = [map1, map2]', language: 'text' }],
          },
          {
            title: 'The rider picks up the food',
            caption: 'Your code calls `order.changeStatus(OUT_FOR_DELIVERY)`. The order loops over its list.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            nodeState: { map1: { tone: 'warn', badge: 'closed' } },
            packets: [{ path: ['code', 'order'], label: 'changeStatus(…)' }],
          },
          {
            title: 'The closed screen is called',
            caption: 'First on the list is `map1`, the screen Ravi closed. It runs its code and redraws a map that nobody can see. Wasted memory has become wasted work. Only after that does `map2`, the screen he’s looking at, get its turn.',
            focus: ['order', 'map1'],
            activeEdges: ['o-m1'],
            nodeState: { map1: { tone: 'error', badge: 'closed', note: 'redraws, unseen' } },
            packets: [{ path: ['order', 'map1'], label: 'onStatusChanged', tone: 'event' }],
          },
          {
            title: 'With the fix',
            caption: 'The fix is one line in `MapScreen`: call `order.unsubscribe(this)` when the screen closes. Then `map1` would have left the list when Ravi tapped Back, nothing would refer to it, and the garbage collector could free it.',
            hide: ['map1', 'o-m1'],
            focus: ['order', 'map2'],
            activeEdges: ['o-m2'],
            nodeState: { map2: { tone: 'ok', badge: 'visible' } },
            inspect: [{ label: 'order (private fields)', content: 'id        = "A-1001"\nstatus    = OUT_FOR_DELIVERY\nobservers = [map2]', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Ravi checks the map ten times while he waits. Now ten screens sit in memory and ten maps redraw on every change, nine of them unseen. This bug is common enough to have a name: the **lapsed listener** problem.\n\nIt’s a tea stall that switches on a new TV for every customer who asks for the score, and never switches one off. By evening, a wall of TVs shows the match to nobody, and the meter keeps running.',
    },
    {
      kind: 'list',
      items: [
        '**Pair every subscribe with an unsubscribe**, in the same class: subscribe when the screen opens, unsubscribe when it closes.',
        '**Keep a reference to what you added.** A lambda written twice is two different objects, so removing a fresh `x -> ...` removes nothing.',
        '**Return an unsubscribe handle.** Many libraries make `subscribe` return a function that undoes it. In browsers, pass an `AbortSignal` to `addEventListener`, and a later `abort()` on its controller removes the listener.',
        '**Watch the warnings.** Node.js warns when more than 10 listeners are added for one event on one emitter. Its documentation says this default "helps finding memory leaks".',
      ],
    },
    {
      kind: 'text',
      text: '**Every `subscribe` is a promise to `unsubscribe` later.**',
    },
    { kind: 'heading', text: 'Other things that go wrong' },
    {
      kind: 'list',
      items: [
        '**Relying on order.** Observers shouldn’t depend on running before each other. If the kitchen screen must update before the rider map, that’s a hidden dependency the pattern can’t see.',
        '**One observer throws.** If `CashbackService` throws because the wallet is down, the loop stops, and observers after it never hear the food arrived. Let it fail, or catch and log per observer and carry on.',
        '**Slow observers.** Notification here is synchronous, so `changeStatus` waits for all of them. An observer that sends an email should hand that work to a queue or another thread.',
        '**Chains of updates.** An observer that changes the order starts another round of notifications, which can loop forever. Never change the subject from inside its own notification.',
        '**Threads.** An `ArrayList` isn’t safe when several threads subscribe and notify at once. Java’s `CopyOnWriteArrayList` copies its array on every change, which suits lists read far more often than changed, like observer lists. See [Designing Thread-Safe Classes](lesson:thread-safe-design).',
      ],
    },
    {
      kind: 'text',
      text: 'Here’s the second one, call by call.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One observer throws',
        width: 800,
        height: 400,
        nodes: [tCode, tOrder, tApp, tCash, tTracker],
        edges: [
          { id: 't-c-o', from: 'code', to: 'order' },
          { id: 't-o-a', from: 'order', to: 'app' },
          { id: 't-o-c', from: 'order', to: 'cash' },
          { id: 't-o-t', from: 'order', to: 'tracker' },
        ],
        steps: [
          {
            title: 'Three observers, one bad night',
            caption: 'Order A-1002 is out for delivery, and the map shows the rider. Imagine `CashbackService` really credits a wallet, and tonight the wallet service is down.',
            focus: ['order', 'app', 'cash', 'tracker'],
            activeEdges: ['t-o-a', 't-o-c', 't-o-t'],
            inspect: [{ label: 'order (private fields)', content: 'id        = "A-1002"\nstatus    = OUT_FOR_DELIVERY\nobservers = [app, cashback, tracker]', language: 'text' }],
          },
          {
            title: 'The food arrives',
            caption: 'Your code calls `order.changeStatus(DELIVERED)`. The order stores the new status, then starts its loop.',
            focus: ['code', 'order'],
            activeEdges: ['t-c-o'],
            packets: [{ path: ['code', 'order'], label: 'changeStatus(…)' }],
          },
          {
            title: 'The app hears it',
            caption: 'First on the list, Ravi’s app shows Delivered.',
            focus: ['order', 'app'],
            activeEdges: ['t-o-a'],
            packets: [{ path: ['order', 'app'], label: 'onStatusChanged', tone: 'event' }],
            inspect: [{ label: 'Console', content: 'Ravi\'s app: order A-1002 is DELIVERED', language: 'text' }],
          },
          {
            title: 'Cashback throws',
            caption: 'Next is the cashback observer. It tries to credit ₹25, the wallet call fails, and `onStatusChanged` throws an exception instead of returning.',
            focus: ['order', 'cash'],
            activeEdges: ['t-o-c'],
            nodeState: { cash: { tone: 'error', badge: 'wallet down' } },
            packets: [{ path: ['order', 'cash'], label: 'onStatusChanged', tone: 'event' }],
          },
          {
            title: 'The loop stops',
            caption: 'The exception leaves `notifyObservers` in the middle of the loop, then `changeStatus`, and lands in your code. The tracker is never called, so the order says Delivered while the map still shows the rider.',
            focus: ['code', 'order', 'cash', 'tracker'],
            activeEdges: ['t-o-c', 't-c-o'],
            nodeState: { cash: { tone: 'error', badge: 'wallet down' }, tracker: { tone: 'warn', badge: 'never called' } },
            packets: [{ path: ['cash', 'order', 'code'], label: 'exception', tone: 'error' }],
          },
          {
            title: 'Or catch, log and carry on',
            caption: 'The other choice: `notifyObservers` wraps each call in its own try and catch, logs the cashback failure, and moves on. Now the tracker hears Delivered too. Either way, decide on purpose.',
            focus: ['order', 'tracker'],
            activeEdges: ['t-o-t'],
            nodeState: { cash: { tone: 'warn', badge: 'logged' }, tracker: { tone: 'ok', badge: 'done' } },
            packets: [{ path: ['order', 'tracker'], label: 'onStatusChanged', tone: 'event' }],
            inspect: [{ label: 'Console', content: 'Ravi\'s app: order A-1002 is DELIVERED\nTracker: stopped tracking A-1002', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'table',
      columns: ['Use Observer when', 'Avoid it when'],
      rows: [
        ['One change must reach several objects, and the subject shouldn’t know them', 'There’s exactly one receiver that won’t change: a direct call is clearer'],
        ['Receivers come and go while the program runs', 'The receivers must run in a strict order, or one must see the result of another'],
        ['New kinds of receivers will be added over time', 'You need the whole flow in one place for debugging: notifications scatter it'],
        ['UI events: clicks, key presses, data changing under a screen', 'Messages must survive a crash or cross process boundaries: use a message broker'],
      ],
    },
    {
      kind: 'text',
      text: 'That last row matters in system design. Between services, the same idea becomes publish-subscribe messaging: a broker sits in the middle and stores the messages, so publishers and subscribers don’t even hold references to each other. See [Pub/Sub and Event Streaming](lesson:system-design/pub-sub-and-event-streaming), and build an in-process version in [Project: Pub-Sub Message Queue](lesson:project-pub-sub-system).\n\n**Inside one program, Observer is a list and a loop. Across services, it grows into a message broker.**',
    },
    {
      kind: 'think',
      question: 'The restaurant wants its dashboard to show only its own kitchen’s orders. Should `Order` check which restaurant each observer belongs to?',
      answer: 'No. That would teach the order about its listeners again, which is what the pattern undid. Either the dashboard subscribes only to its own restaurant’s orders, or it hears everything and ignores the rest, as the tracker ignores statuses it doesn’t need. If filtering becomes common, the subject can offer topics, as `PropertyChangeSupport` does with property names, so filtering stays a general feature.',
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '**[Mediator](lesson:mediator)** also decouples objects, but sends every message through one central object that knows the rules, like a group chat that delivers everyone’s messages. Observer has no center: each subject talks to its own list.',
        '**[Command](lesson:command)** turns a request into an object. An observer that needs to queue or undo its reaction can wrap it in a command.',
        '**[Strategy](lesson:strategy)** also plugs objects in through an interface, but a context uses one strategy at a time to do its work. A subject has many observers, and they react after the change.',
      ],
    },
  ],
  takeaways: [
    'Observer lets one object, the **subject**, tell many **observers** about a change without knowing who they are.',
    'The subject keeps a list typed by an interface. A new listener is one new class and one `subscribe` call.',
    'Finish changing the subject before notifying, and loop over a copy of the list so observers can unsubscribe safely.',
    'Push says what changed; pull says that something changed. An event object sits in between.',
    'Every subscribe is a promise to unsubscribe. A forgotten observer stays in memory and keeps getting called.',
    '`java.util.Observer` and `Observable` are deprecated since Java 9. Use your own interface, `PropertyChangeSupport`, or a library.',
  ],
  explainIt:
    'Observer is for when one object changes and several others must react, but the changing object shouldn’t know who they are. Think of a live cricket score: it changes once, and every screen tuned in updates. In a food app, `Order` keeps a list of `OrderObserver` objects and calls `onStatusChanged` on each after a change. Adding cashback is one new class and one `subscribe` call, with no change to `Order`. I update the state before notifying, loop over a copy of the list, and make every subscriber unsubscribe, because a forgotten listener leaks memory. The costs: the flow is harder to follow, and one slow or failing observer holds up the rest.',
  references: [
    {
      title: 'Observer',
      url: 'https://refactoring.guru/design-patterns/observer',
      source: 'Refactoring.Guru',
      note: 'The pattern’s structure, push and pull options, and its relations to other patterns, with code in many languages.',
    },
    {
      title: 'Class Observable (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Observable.html',
      source: 'Oracle Java SE 21 API documentation',
      note: 'The deprecation note that explains what was wrong with the JDK’s original Observer support.',
    },
    {
      title: 'Class PropertyChangeSupport (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.desktop/java/beans/PropertyChangeSupport.html',
      source: 'Oracle Java SE 21 API documentation',
      note: 'The JDK helper that manages listeners and delivers old and new values as an event.',
    },
    {
      title: 'Events',
      url: 'https://nodejs.org/api/events.html',
      source: 'Node.js documentation',
      note: 'EventEmitter: listener order, removal, and the warning that helps find listener leaks.',
    },
    {
      title: 'EventTarget: removeEventListener() method',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/removeEventListener',
      source: 'MDN Web Docs',
      note: 'How browsers match a listener for removal, and removing listeners with an AbortSignal.',
    },
  ],
});
