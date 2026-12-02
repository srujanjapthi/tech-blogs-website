import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the layers as a class diagram ---------- */

const cHandler: DiagramNode = {
  id: 'handler',
  label: 'OrderHandler',
  kind: 'class',
  x: 400,
  y: 240,
  members: ['- prices: Map<String, Long>', '- savedOrders: List<String>', '---', '+ handle(customerId, itemIds): String'],
  info: '**OrderHandler**, the first version: one class that checks input, prices the order, stores it and builds the HTTP response.',
};

const cController: DiagramNode = {
  id: 'controller',
  label: 'OrderController',
  kind: 'class',
  x: 300,
  y: 76,
  members: ['- service: OrderService', '---', '+ placeOrder(req: PlaceOrderRequest): Response'],
  hidden: true,
  info: '**OrderController** (presentation layer) is the waiter. It turns a request into a method call on the service, and the result or error into a response with a status code.',
};

const cService: DiagramNode = {
  id: 'service',
  label: 'OrderService',
  kind: 'class',
  x: 300,
  y: 233,
  members: ['- menu: MenuRepository', '- orders: OrderRepository', '---', '+ placeOrder(customerId: String, itemIds: List<String>): Order'],
  hidden: true,
  info: '**OrderService** (service layer) is the kitchen. It holds the business rules for placing an order: at least one item, prices from the menu, a new order ID.',
};

const cMenuRepo: DiagramNode = {
  id: 'menurepo',
  label: 'MenuRepository',
  kind: 'class',
  stereotype: 'interface',
  x: 170,
  y: 408,
  members: ['+ findById(id: String): Optional<MenuItem>'],
  hidden: true,
  info: '**MenuRepository** (data access layer) is one shelf of the store room. It finds menu items by ID. Where the menu is kept is hidden behind this interface.',
};

const cOrderRepo: DiagramNode = {
  id: 'orderrepo',
  label: 'OrderRepository',
  kind: 'class',
  stereotype: 'interface',
  x: 455,
  y: 408,
  members: ['+ save(order: Order): void'],
  hidden: true,
  info: '**OrderRepository** (data access layer) stores orders. The box shows only the method this flow uses.',
};

const cMenuItem: DiagramNode = {
  id: 'menuitem',
  label: 'MenuItem',
  kind: 'class',
  x: 702,
  y: 215,
  members: ['- id: String', '- name: String', '- pricePaise: long'],
  hidden: true,
  info: '**MenuItem** (model) is a dish with its price. Every layer may use it, and it uses no layer, like the dishes that pass through every part of the restaurant.',
};

const cOrder: DiagramNode = {
  id: 'order',
  label: 'Order',
  kind: 'class',
  x: 702,
  y: 400,
  members: ['- id: String', '- customerId: String', '- items: List<MenuItem>', '---', '+ totalPaise(): long'],
  hidden: true,
  info: '**Order** (model) is an order and the dishes in it. It computes its own total.',
};

/* ---------- Diagram 2: one request through the layers ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the web server',
  kind: 'generic',
  x: 110,
  y: 60,
  w: 160,
  info: 'Stands in for the web server, which receives the HTTP request and calls the controller. A web framework does this part in a real app.',
};

const rController: DiagramNode = {
  id: 'controller',
  label: 'controller: OrderController',
  kind: 'object',
  x: 440,
  y: 60,
  w: 256,
  info: 'The waiter: the presentation layer. It knows about requests, status codes and JSON. It knows nothing about prices.',
};

const rService: DiagramNode = {
  id: 'service',
  label: 'service: OrderService',
  kind: 'object',
  x: 440,
  y: 190,
  w: 214,
  info: 'The kitchen: the service layer. It knows the business rules. It knows nothing about HTTP or about how data is stored.',
};

const rMenu: DiagramNode = {
  id: 'menu',
  label: 'menu: InMemoryMenuRepository',
  kind: 'object',
  x: 225,
  y: 330,
  w: 270,
  info: 'The store room’s menu shelf: the data access layer for the menu. Here it is an in-memory implementation with two dishes.',
};

const rOrders: DiagramNode = {
  id: 'orders',
  label: 'orders: InMemoryOrderRepository',
  kind: 'object',
  x: 600,
  y: 330,
  w: 284,
  info: 'The data access layer for orders. It stores orders in a map. A SQL version would plug in here without other changes.',
};

/* ---------- Diagram 3: MVC in a small user interface ---------- */

const mUser: DiagramNode = {
  id: 'user',
  label: 'Customer',
  sublabel: 'at the keyboard',
  kind: 'user',
  x: 95,
  y: 200,
  w: 150,
  info: 'Asha, using the app. She sees what the view draws, and her typing goes to the controller.',
};

const mView: DiagramNode = {
  id: 'view',
  label: 'view: CartView',
  kind: 'object',
  x: 390,
  y: 80,
  w: 180,
  info: 'The **view** draws the cart on screen, like the token screen above the counter. It reads the model and never changes it.',
};

const mController: DiagramNode = {
  id: 'controller',
  label: 'controller: CartController',
  kind: 'object',
  x: 390,
  y: 320,
  w: 250,
  info: 'The **controller** receives Asha’s input, works out what it means, and tells the model what to do.',
};

const mModel: DiagramNode = {
  id: 'model',
  label: 'cart: CartModel',
  kind: 'object',
  x: 680,
  y: 200,
  w: 190,
  info: 'The **model** holds the cart’s data and rules. It tells its listeners when it changes, without knowing that one of them is a view.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Thursday morning at a food delivery company in Kochi. Joseph owns the “place order” endpoint: the app sends a customer ID and the dishes picked, and gets back an order ID and the total. By lunch, three tickets are waiting. The mobile team wants a new response format. The business wants a new pricing rule. The platform team wants menu prices moved into the database.\n\nThree teams, three reasons, and every one of them means editing the same class. Here it is. To keep it self-contained, the response is a string that starts with the status code, and a list of strings stands in for the database.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderHandler.java',
      caption: 'The problem: one class does every job.',
      code: `import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class OrderHandler {
    private final Map<String, Long> prices = Map.of("dosa", 9000L, "coffee", 4000L);
    private final List<String> savedOrders = new ArrayList<>(); // stands in for a database table

    public String handle(String customerId, List<String> itemIds) {
        if (itemIds.isEmpty()) {
            return "400 {\\"error\\":\\"An order needs at least one item\\"}";
        }
        long total = 0;
        for (String itemId : itemIds) {
            Long price = prices.get(itemId);
            if (price == null) {
                return "400 {\\"error\\":\\"No menu item: " + itemId + "\\"}";
            }
            total += price;
        }
        String orderId = "A-" + (1001 + savedOrders.size());
        savedOrders.add(orderId + "," + customerId + "," + total); // stands in for an INSERT
        return "201 {\\"orderId\\":\\"" + orderId + "\\",\\"totalPaise\\":" + total + "}";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderHandler.ts',
          code: `class OrderHandler {
  private readonly prices = new Map<string, number>([['dosa', 9000], ['coffee', 4000]]);
  private readonly savedOrders: string[] = []; // stands in for a database table

  handle(customerId: string, itemIds: readonly string[]): string {
    if (itemIds.length === 0) {
      return \`400 \${JSON.stringify({ error: 'An order needs at least one item' })}\`;
    }
    let total = 0;
    for (const itemId of itemIds) {
      const price = this.prices.get(itemId);
      if (price === undefined) {
        return \`400 \${JSON.stringify({ error: \`No menu item: \${itemId}\` })}\`;
      }
      total += price;
    }
    const orderId = \`A-\${1001 + this.savedOrders.length}\`;
    this.savedOrders.push(\`\${orderId},\${customerId},\${total}\`); // stands in for an INSERT
    return \`201 \${JSON.stringify({ orderId, totalPaise: total })}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Count the jobs in `handle`. It checks the input, looks up prices (a ₹90 masala dosa is 9000 paise), adds them up, invents an order ID, stores the order and builds the HTTP response. Each ticket touches a different job, and all of them live here.',
    },
    {
      kind: 'list',
      items: [
        '**Three reasons to change, one class.** A new response format, a new pricing rule and a new database all mean editing `OrderHandler`, often by three people in the same week.',
        '**The rules cannot be reused.** The mobile app, an admin tool and a nightly job all need “price an order”. Each would have to copy the loop, or fake an HTTP call.',
        '**Tests read strings.** To check that a filter coffee costs 4000 paise, a test must pick apart `"201 {...}"`.',
        '**The data is wherever it was convenient.** Prices live in a map inside the handler. When they move to a database, the business logic moves with them.',
      ],
    },
    {
      kind: 'text',
      text: '**When one class does every job, every change is everyone’s problem.**',
    },
    { kind: 'heading', text: 'Waiter, kitchen, store room' },
    {
      kind: 'text',
      text: 'Walk into a busy restaurant on a Saturday night and you’ll see the fix working at full speed.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A restaurant on a Saturday night',
      text: 'Asha orders a masala dosa and a filter coffee. The waiter writes it on a ticket and takes it to the kitchen. He never cooks. The kitchen cooks by its recipes and never talks to guests. Batter and coffee powder come from the store room, which keeps ingredients and decides nothing.\n\nIf Asha asks for biryani, which is not on the menu, the kitchen says “we don’t make that”, and the waiter turns it into a polite “Sorry, not today”. When the restaurant adds QR-code menus on the tables, the cooks learn nothing new.',
    },
    {
      kind: 'table',
      caption: 'Every part of the restaurant has a partner in the app.',
      columns: ['In the restaurant', 'In the app', 'Layer'],
      rows: [
        ['The waiter', '`OrderController`: reads the request, returns the response', 'Presentation'],
        ['The kitchen', '`OrderService`: applies the business rules', 'Service'],
        ['The store room', '`MenuRepository`, `OrderRepository`: store and load data', 'Data access'],
        ['The dishes everyone handles', '`Order`, `MenuItem`', 'Model'],
        ['“We don’t make that”, said politely', 'A service exception becomes a `400` response', 'Service, then presentation'],
        ['QR-code menus, same cooks', 'A mobile app calls the same service', 'A new presentation'],
      ],
    },
    {
      kind: 'text',
      text: 'Each part has one kind of job, and work flows one way: waiter, kitchen, store room, and back. In software, these parts are called **layers**: [Single responsibility](lesson:single-responsibility) at the scale of a whole application.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Layer', meaning: 'A group of classes with one kind of job, such as handling requests or storing data. Layers are stacked: each one uses the one below.' },
        { term: 'Presentation layer', meaning: 'The code that talks to the outside world: web requests, screens, command lines. Its classes are often called **controllers**.' },
        { term: 'Service layer', meaning: 'The code that holds the business rules and coordinates the work. Also called the business layer or application layer.' },
        { term: 'Data access layer', meaning: 'The code that stores and loads data, usually [repositories](lesson:repository-pattern). Also called the persistence layer.' },
        { term: 'Model', meaning: 'The classes that represent business things, such as `Order` and `MenuItem`. Every layer may use them.' },
        { term: 'DTO', meaning: 'A data transfer object: a simple object that carries data across a boundary, such as the fields of a request.' },
      ],
    },
    { kind: 'heading', text: 'Four parts, one direction' },
    {
      kind: 'text',
      text: 'Martin Fowler describes one of the most common ways to layer an application as three broad layers: presentation, domain logic and data access. In his words, "presentation depends on the domain, which then depends on the data source." Many Java and TypeScript applications name them controller, service and repository, with the model classes shared by all three. Watch which way each arrow points.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Layers of the food delivery app',
        width: 800,
        height: 490,
        nodes: [cHandler, cController, cService, cMenuRepo, cOrderRepo, cMenuItem, cOrder],
        groups: [
          { id: 'g-pres', label: 'Presentation', x: 10, y: 14, w: 590, h: 120, hidden: true },
          { id: 'g-svc', label: 'Service', x: 10, y: 162, w: 590, h: 142, hidden: true },
          { id: 'g-data', label: 'Data access', x: 10, y: 332, w: 590, h: 148, hidden: true },
          { id: 'g-model', label: 'Model', x: 606, y: 162, w: 190, h: 318, hidden: true },
        ],
        edges: [
          { id: 'c-s', from: 'controller', to: 'service', relation: 'association', hidden: true },
          { id: 's-menu', from: 'service', to: 'menurepo', relation: 'association', hidden: true },
          { id: 's-orders', from: 'service', to: 'orderrepo', relation: 'association', hidden: true },
          { id: 's-order', from: 'service', to: 'order', relation: 'dependency', hidden: true },
          { id: 'orders-order', from: 'orderrepo', to: 'order', relation: 'dependency', hidden: true },
          { id: 'order-item', from: 'order', to: 'menuitem', relation: 'association', toLabel: '*', hidden: true },
        ],
        steps: [
          {
            title: 'Before: one class does every job',
            caption: 'This is Joseph’s `OrderHandler`. Its one method checks the input, looks up prices, adds them up, invents an ID, stores the order and builds the HTTP response.',
            focus: ['handler'],
            inspect: [
              {
                label: 'Jobs inside handle',
                content: '1. check the input\n2. look up prices\n3. add them up\n4. invent an order ID\n5. store the order\n6. build the HTTP response',
                language: 'text',
              },
            ],
          },
          {
            title: 'Three tickets, one class',
            caption: 'A new response format, a new pricing rule and a move to a database all mean editing this one class, often in the same week. Now give each kind of job a layer of its own.',
            focus: ['handler'],
            nodeState: { handler: { tone: 'warn', badge: '3 tickets' } },
            inspect: [
              {
                label: 'Thursday’s tickets',
                content: 'mobile team:   new response format\nbusiness:      new pricing rule\nplatform team: menu prices in the database',
                language: 'text',
              },
            ],
          },
          {
            title: 'Presentation: the waiter',
            caption: '`OrderController` sits at the top. It receives a request object and returns a response with a status code. This is the only layer that knows the app is reached over HTTP.',
            show: ['g-pres', 'controller'],
            hide: ['handler'],
            focus: ['controller'],
          },
          {
            title: 'Service: the kitchen',
            caption: '`OrderService` sits below. The controller holds a reference to it and calls `placeOrder` with plain values: a customer ID and a list of item IDs. No request object, no status codes.',
            show: ['g-svc', 'service', 'c-s'],
            focus: ['controller', 'service'],
            activeEdges: ['c-s'],
          },
          {
            title: 'Data access: the store room',
            caption: 'The service loads menu items and saves orders through two repository interfaces. It does not know whether they use a map, a database or a remote service.',
            show: ['g-data', 'menurepo', 'orderrepo', 's-menu', 's-orders'],
            focus: ['service', 'menurepo', 'orderrepo'],
            activeEdges: ['s-menu', 's-orders'],
          },
          {
            title: 'The model, shared by all',
            caption: '`Order` and `MenuItem` sit beside the layers, like the dishes that pass through every part of the restaurant. The service creates an `Order`, the repository stores it, and an order holds any number of menu items (`*`). The model classes use none of the layers.',
            show: ['g-model', 'menuitem', 'order', 's-order', 'orders-order', 'order-item'],
            focus: ['service', 'orderrepo', 'order', 'menuitem'],
            activeEdges: ['s-order', 'orders-order', 'order-item'],
          },
          {
            title: 'Every arrow points down or across',
            caption: 'Follow any arrow: it goes from a higher layer to a lower one, or into the model. None points up. A repository never calls a service, just as the store room never walks out to a table.',
            focus: ['controller', 'service', 'menurepo', 'orderrepo', 'order', 'menuitem'],
            activeEdges: ['c-s', 's-menu', 's-orders', 's-order', 'orders-order', 'order-item'],
            inspect: [
              {
                label: 'Allowed and not allowed',
                content: 'controller -> service       allowed\nservice    -> repository    allowed\nany layer  -> model         allowed\nrepository -> service       not allowed\nservice    -> controller    not allowed\nmodel      -> any layer     not allowed',
                language: 'text',
              },
            ],
          },
          {
            title: 'Joseph’s three tickets',
            caption: 'Each ticket now lands in one layer. The in-memory repository classes live in the data access layer and implement the two interfaces. The service never names them.',
            focus: ['controller', 'service', 'menurepo', 'orderrepo'],
            inspect: [
              {
                label: 'One change, one layer',
                content: 'New response format     -> OrderController\nNew pricing rule        -> OrderService\nMove menu to a database -> a new MenuRepository class',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Requests travel down, results travel back up, and no layer ever reaches up.**',
    },
    { kind: 'heading', text: 'The model' },
    {
      kind: 'text',
      text: 'Now the code, from the bottom up, so that each class comes after the classes it uses. First the dishes. `MenuItem` has an ID, a name and a price in paise.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuItem.java',
      caption: 'A dish on the menu.',
      code: `public class MenuItem {
    private final String id;
    private final String name;
    private final long pricePaise;

    public MenuItem(String id, String name, long pricePaise) {
        if (pricePaise < 0) {
            throw new IllegalArgumentException("price cannot be negative: " + pricePaise);
        }
        this.id = id;
        this.name = name;
        this.pricePaise = pricePaise;
    }

    public String getId() {
        return id;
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
  private readonly id: string;
  private readonly name: string;
  private readonly pricePaise: number;

  constructor(id: string, name: string, pricePaise: number) {
    if (!Number.isInteger(pricePaise) || pricePaise < 0) {
      throw new RangeError(\`price must be a whole number of paise, 0 or more: \${pricePaise}\`);
    }
    this.id = id;
    this.name = name;
    this.pricePaise = pricePaise;
  }

  getId(): string {
    return this.id;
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
      text: 'The price must be a whole number of paise, never negative. Every layer handles menu items, so that rule lives here, once.\n\n`Order` holds a list of menu items, one entry per portion, and computes its own total.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'An order and its dishes.',
      code: `public class Order {
    private final String id;
    private final String customerId;
    private final List<MenuItem> items;

    public Order(String id, String customerId, List<MenuItem> items) {
        this.id = id;
        this.customerId = customerId;
        this.items = List.copyOf(items);
    }

    public long totalPaise() {
        long total = 0;
        for (MenuItem item : items) {
            total += item.getPricePaise();
        }
        return total;
    }

    public String getId() {
        return id;
    }

    public String getCustomerId() {
        return customerId;
    }

    public List<MenuItem> getItems() {
        return items;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly id: string;
  private readonly customerId: string;
  private readonly items: readonly MenuItem[];

  constructor(id: string, customerId: string, items: readonly MenuItem[]) {
    this.id = id;
    this.customerId = customerId;
    this.items = [...items];
  }

  totalPaise(): number {
    let total = 0;
    for (const item of this.items) {
      total += item.getPricePaise();
    }
    return total;
  }

  getId(): string {
    return this.id;
  }

  getCustomerId(): string {
    return this.customerId;
  }

  getItems(): readonly MenuItem[] {
    return this.items;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice what is missing: nothing in `Order` mentions HTTP, JSON or storage.',
    },
    { kind: 'heading', text: 'The data access layer' },
    {
      kind: 'text',
      text: 'Next, the store room: two repositories like the ones in [Repository](lesson:repository-pattern), each trimmed to what this flow needs. `MenuRepository` finds a dish by ID.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuRepository.java',
      caption: 'Finds menu items.',
      code: `import java.util.Optional;

public interface MenuRepository {
    Optional<MenuItem> findById(String id);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'menuRepository.ts',
          code: `interface MenuRepository {
  findById(id: string): MenuItem | null;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'For now the menu lives in a map. When prices move into the database, only this class is replaced.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'InMemoryMenuRepository.java',
      caption: 'The menu, kept in a map.',
      code: `import java.util.HashMap;

public class InMemoryMenuRepository implements MenuRepository {
    private final Map<String, MenuItem> items = new HashMap<>();

    public InMemoryMenuRepository(List<MenuItem> menu) {
        for (MenuItem item : menu) {
            items.put(item.getId(), item);
        }
    }

    @Override
    public Optional<MenuItem> findById(String id) {
        return Optional.ofNullable(items.get(id));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'inMemoryMenuRepository.ts',
          code: `class InMemoryMenuRepository implements MenuRepository {
  private readonly items = new Map<string, MenuItem>();

  constructor(menu: readonly MenuItem[]) {
    for (const item of menu) {
      this.items.set(item.getId(), item);
    }
  }

  findById(id: string): MenuItem | null {
    return this.items.get(id) ?? null;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`OrderRepository` stores orders and finds them again by ID.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderRepository.java',
      caption: 'Stores orders.',
      code: `public interface OrderRepository {
    void save(Order order);

    Optional<Order> findById(String id);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderRepository.ts',
          code: `interface OrderRepository {
  save(order: Order): void;

  findById(id: string): Order | null;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Its in-memory version is a map from order ID to order. Like a good store room, none of these classes makes a decision.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'InMemoryOrderRepository.java',
      caption: 'Orders, kept in a map.',
      code: `public class InMemoryOrderRepository implements OrderRepository {
    private final Map<String, Order> orders = new HashMap<>();

    @Override
    public void save(Order order) {
        orders.put(order.getId(), order);
    }

    @Override
    public Optional<Order> findById(String id) {
        return Optional.ofNullable(orders.get(id));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'inMemoryOrderRepository.ts',
          code: `class InMemoryOrderRepository implements OrderRepository {
  private readonly orders = new Map<string, Order>();

  save(order: Order): void {
    this.orders.set(order.getId(), order);
  }

  findById(id: string): Order | null {
    return this.orders.get(id) ?? null;
  }
}`,
        },
      ],
    },
    { kind: 'heading', text: 'The service layer' },
    {
      kind: 'text',
      text: 'Now the kitchen. The service holds the business rules: an order needs at least one item, every item must be on the menu, and prices come from the menu, never from the request.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderService.java',
      caption: 'The business rules, with no HTTP and no storage details.',
      code: `public class OrderService {
    private final MenuRepository menu;
    private final OrderRepository orders;
    private int nextNumber = 1001;

    public OrderService(MenuRepository menu, OrderRepository orders) {
        this.menu = menu;
        this.orders = orders;
    }

    public Order placeOrder(String customerId, List<String> itemIds) {
        if (itemIds.isEmpty()) {
            throw new IllegalArgumentException("An order needs at least one item");
        }
        List<MenuItem> items = new ArrayList<>();
        for (String itemId : itemIds) {
            MenuItem item = menu.findById(itemId)
                    .orElseThrow(() -> new IllegalArgumentException("No menu item: " + itemId));
            items.add(item);
        }
        Order order = new Order("A-" + nextNumber++, customerId, items);
        orders.save(order);
        return order;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderService.ts',
          code: `class OrderService {
  private readonly menu: MenuRepository;
  private readonly orders: OrderRepository;
  private nextNumber = 1001;

  constructor(menu: MenuRepository, orders: OrderRepository) {
    this.menu = menu;
    this.orders = orders;
  }

  placeOrder(customerId: string, itemIds: readonly string[]): Order {
    if (itemIds.length === 0) {
      throw new RangeError('An order needs at least one item');
    }
    const items: MenuItem[] = [];
    for (const itemId of itemIds) {
      const item = this.menu.findById(itemId);
      if (item === null) {
        throw new RangeError(\`No menu item: \${itemId}\`);
      }
      items.push(item);
    }
    const order = new Order(\`A-\${this.nextNumber++}\`, customerId, items);
    this.orders.save(order);
    return order;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Compare it with `OrderHandler`. The same rules, in the same order, but no status code and no JSON. A broken rule throws an exception in business words, like the kitchen saying “we don’t make that”. Whether that becomes HTTP 400, a red message on a screen or a log line is the caller’s decision.',
    },
    { kind: 'heading', text: 'The presentation layer' },
    {
      kind: 'text',
      text: 'The controller’s input and output are DTOs: plain carriers of data, like the waiter’s ticket. Java’s **records** suit them. A record declares its fields in one line and gets a constructor and accessors such as `customerId()` for free. TypeScript uses `type`. One type goes in and one comes out, so they share a block.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PlaceOrderRequest.java',
      caption: 'What comes in, and what goes out.',
      code: `record PlaceOrderRequest(String customerId, List<String> itemIds) {
}

record Response(int status, String body) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'dtos.ts',
          code: `type PlaceOrderRequest = { readonly customerId: string; readonly itemIds: readonly string[] };

type Response = { readonly status: number; readonly body: string };`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the waiter. It unpacks the request, calls one service method, and translates the outcome. The Java version builds JSON by hand to stay short; a real app would use a JSON library or its web framework.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderController.java',
      caption: 'Translate in, call the service, translate out.',
      code: `public class OrderController {
    private final OrderService service;

    public OrderController(OrderService service) {
        this.service = service;
    }

    public Response placeOrder(PlaceOrderRequest request) {
        try {
            Order order = service.placeOrder(request.customerId(), request.itemIds());
            String body = "{\\"orderId\\":\\"%s\\",\\"totalPaise\\":%d}".formatted(order.getId(), order.totalPaise());
            return new Response(201, body);
        } catch (IllegalArgumentException e) {
            return new Response(400, "{\\"error\\":\\"%s\\"}".formatted(e.getMessage()));
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderController.ts',
          code: `class OrderController {
  private readonly service: OrderService;

  constructor(service: OrderService) {
    this.service = service;
  }

  placeOrder(request: PlaceOrderRequest): Response {
    try {
      const order = this.service.placeOrder(request.customerId, request.itemIds);
      return { status: 201, body: JSON.stringify({ orderId: order.getId(), totalPaise: order.totalPaise() }) };
    } catch (e) {
      if (e instanceof RangeError) {
        return { status: 400, body: JSON.stringify({ error: e.message }) };
      }
      throw e;
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice how thin it is. Success becomes `201 Created` with the order’s ID and total. A broken rule becomes `400 Bad Request` with the message in the body: the waiter’s polite reply. The controller holds no rule of its own.\n\nFinally, the wiring. The startup code creates each object and hands it to the one above. This is the **composition root** from [Dependency inversion](lesson:dependency-inversion): the only code that knows every concrete class. Then three requests arrive: two from Asha, customer C-1, and an empty one from C-2.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Wire the layers together, then send three requests.',
      code: `MenuRepository menu = new InMemoryMenuRepository(List.of(
        new MenuItem("dosa", "Masala Dosa", 9000),
        new MenuItem("coffee", "Filter Coffee", 4000)));
OrderRepository orders = new InMemoryOrderRepository();
OrderService service = new OrderService(menu, orders);
OrderController controller = new OrderController(service);

Response ok = controller.placeOrder(new PlaceOrderRequest("C-1", List.of("dosa", "coffee")));
Response unknown = controller.placeOrder(new PlaceOrderRequest("C-1", List.of("biryani")));
Response empty = controller.placeOrder(new PlaceOrderRequest("C-2", List.of()));

System.out.println(ok.status() + " " + ok.body());
System.out.println(unknown.status() + " " + unknown.body());
System.out.println(empty.status() + " " + empty.body());
System.out.println(orders.findById("A-1001").map(Order::totalPaise).orElseThrow());
// 201 {"orderId":"A-1001","totalPaise":13000}
// 400 {"error":"No menu item: biryani"}
// 400 {"error":"An order needs at least one item"}
// 13000`,
      alternatives: [
        {
          language: 'ts',
          code: `const menu: MenuRepository = new InMemoryMenuRepository([
  new MenuItem('dosa', 'Masala Dosa', 9000),
  new MenuItem('coffee', 'Filter Coffee', 4000),
]);
const orders: OrderRepository = new InMemoryOrderRepository();
const service = new OrderService(menu, orders);
const controller = new OrderController(service);

const ok = controller.placeOrder({ customerId: 'C-1', itemIds: ['dosa', 'coffee'] });
const unknown = controller.placeOrder({ customerId: 'C-1', itemIds: ['biryani'] });
const empty = controller.placeOrder({ customerId: 'C-2', itemIds: [] });

console.log(\`\${ok.status} \${ok.body}\`);
console.log(\`\${unknown.status} \${unknown.body}\`);
console.log(\`\${empty.status} \${empty.body}\`);
console.log(orders.findById('A-1001')?.totalPaise());
// 201 {"orderId":"A-1001","totalPaise":13000}
// 400 {"error":"No menu item: biryani"}
// 400 {"error":"An order needs at least one item"}
// 13000`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Asha’s dosa and coffee became order A-1001, with a total of 13000 paise, which her app shows as ₹130. The biryani request and the empty order from C-2 failed in the service, and the controller turned each failure into a `400`. The last line reads order A-1001 straight from the repository: it really was saved.\n\nFollow the first request down through the layers and back up.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One request, down through the layers and back',
        width: 800,
        height: 390,
        nodes: [rCode, rController, rService, rMenu, rOrders],
        edges: [
          { id: 'c-ctl', from: 'code', to: 'controller' },
          { id: 'ctl-s', from: 'controller', to: 'service' },
          { id: 's-m', from: 'service', to: 'menu' },
          { id: 's-o', from: 'service', to: 'orders' },
        ],
        steps: [
          {
            title: 'A request arrives',
            caption: 'The web server has turned Asha’s HTTP request into a `PlaceOrderRequest` and calls the controller with it.',
            focus: ['code', 'controller'],
            activeEdges: ['c-ctl'],
            packets: [{ path: ['code', 'controller'], label: 'placeOrder(req)' }],
            inspect: [{ label: 'PlaceOrderRequest', content: 'customerId = "C-1"\nitemIds    = ["dosa", "coffee"]', language: 'text' }],
          },
          {
            title: 'The waiter takes it to the kitchen',
            caption: 'The controller unpacks the request and calls the service with plain values. From here down, nobody knows a web request was involved.',
            focus: ['controller', 'service'],
            activeEdges: ['ctl-s'],
            packets: [{ path: ['controller', 'service'], label: 'placeOrder(...)' }],
            inspect: [{ label: 'Arguments', content: 'customerId = "C-1"\nitemIds    = ["dosa", "coffee"]', language: 'text' }],
          },
          {
            title: 'Look up the first dish',
            caption: 'The service asks the menu repository for `dosa`. Prices come from the menu, never from the request, so a client cannot choose its own price.',
            focus: ['service', 'menu'],
            activeEdges: ['s-m'],
            packets: [{ path: ['service', 'menu'], label: 'findById("dosa")' }],
          },
          {
            title: 'The menu answers',
            caption: 'The repository returns the Masala Dosa, priced at 9000 paise (₹90).',
            focus: ['service', 'menu'],
            activeEdges: ['s-m'],
            packets: [{ path: ['menu', 'service'], label: 'Dosa, 9000', tone: 'response' }],
          },
          {
            title: 'Look up the second dish',
            caption: 'The same for `coffee`: the request goes down and the answer comes straight back. A filter coffee costs 4000 paise (₹40).',
            focus: ['service', 'menu'],
            activeEdges: ['s-m'],
            packets: [
              { path: ['service', 'menu'], label: 'findById("coffee")' },
              { path: ['menu', 'service'], label: 'Coffee, 4000', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Build the order',
            caption: 'Every rule passed. The service creates order `A-1001` with both dishes. The order computes its total: 9000 + 4000 = 13000 paise.',
            focus: ['service'],
            nodeState: { service: { tone: 'busy', badge: 'rules passed' } },
            inspect: [{ label: 'New Order', content: 'id         = "A-1001"\ncustomerId = "C-1"\nitems      = [Masala Dosa 9000, Filter Coffee 4000]\ntotalPaise = 13000', language: 'text' }],
          },
          {
            title: 'Save it',
            caption: 'The service hands the order to the order repository, which stores it.',
            focus: ['service', 'orders'],
            activeEdges: ['s-o'],
            nodeState: { orders: { tone: 'ok', badge: 'saved' } },
            packets: [{ path: ['service', 'orders'], label: 'save(order)', tone: 'data' }],
          },
          {
            title: 'Return the order',
            caption: 'The service returns the `Order` object to the controller. It still says nothing about status codes.',
            focus: ['controller', 'service'],
            activeEdges: ['ctl-s'],
            packets: [{ path: ['service', 'controller'], label: 'Order A-1001', tone: 'response' }],
          },
          {
            title: 'Translate to a response',
            caption: 'The controller turns the order into JSON with status `201 Created` and returns it to the web server, which sends it to Asha’s app.',
            focus: ['code', 'controller'],
            activeEdges: ['c-ctl'],
            packets: [{ path: ['controller', 'code'], label: '201 + JSON', tone: 'response' }],
            inspect: [{ label: 'Response', content: 'status = 201\nbody   = {"orderId":"A-1001","totalPaise":13000}', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The second request asks for biryani, which is not on the menu. Here is how a broken rule travels back up.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A broken rule: the kitchen says no, the waiter says it politely',
        width: 800,
        height: 390,
        nodes: [rCode, rController, rService, rMenu, rOrders],
        edges: [
          { id: 'c-ctl', from: 'code', to: 'controller' },
          { id: 'ctl-s', from: 'controller', to: 'service' },
          { id: 's-m', from: 'service', to: 'menu' },
          { id: 's-o', from: 'service', to: 'orders' },
        ],
        steps: [
          {
            title: 'A request for biryani',
            caption: 'The web server turns Asha’s second request into a `PlaceOrderRequest` and calls the controller, exactly as before.',
            focus: ['code', 'controller'],
            activeEdges: ['c-ctl'],
            packets: [{ path: ['code', 'controller'], label: 'placeOrder(req)' }],
            inspect: [{ label: 'PlaceOrderRequest', content: 'customerId = "C-1"\nitemIds    = ["biryani"]', language: 'text' }],
          },
          {
            title: 'Down to the service',
            caption: 'The controller unpacks the request and calls the service with plain values. It does not check the menu itself: that is not the waiter’s job.',
            focus: ['controller', 'service'],
            activeEdges: ['ctl-s'],
            packets: [{ path: ['controller', 'service'], label: 'placeOrder(...)' }],
          },
          {
            title: 'Not on the menu',
            caption: 'The service asks the menu repository for `biryani`. There is no such dish, so the answer is an empty `Optional`.',
            focus: ['service', 'menu'],
            activeEdges: ['s-m'],
            packets: [
              { path: ['service', 'menu'], label: 'findById(biryani)' },
              { path: ['menu', 'service'], label: 'Optional.empty', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The kitchen says no',
            caption: '`orElseThrow` turns the empty answer into an `IllegalArgumentException`. The service stops before it creates an order, so nothing reaches the order repository.',
            focus: ['controller', 'service', 'orders'],
            activeEdges: ['ctl-s'],
            nodeState: { service: { tone: 'error', badge: 'rule broken' }, orders: { badge: 'untouched' } },
            packets: [{ path: ['service', 'controller'], label: 'No menu item', tone: 'error' }],
            inspect: [{ label: 'Exception message', content: 'No menu item: biryani', language: 'text' }],
          },
          {
            title: 'The waiter says it politely',
            caption: 'The controller catches the exception and returns `400 Bad Request` with the message. The rule lives in the service, and the status code is the controller’s choice.',
            focus: ['code', 'controller'],
            activeEdges: ['c-ctl'],
            nodeState: { controller: { tone: 'warn', badge: '400' } },
            packets: [{ path: ['controller', 'code'], label: '400 + JSON', tone: 'error' }],
            inspect: [{ label: 'Response', content: 'status = 400\nbody   = {"error":"No menu item: biryani"}', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'A new screen in the admin tool must show “orders placed today”. Its controller could call `OrderRepository` directly: the service would only pass the call through. Should it?',
      answer: 'Two answers are common, and teams choose one on purpose. With **strict layering**, a layer may call only the layer directly below it, so the controller goes through a service even when the service adds nothing yet. The rule is simple and gives business rules an obvious place to appear later. With **relaxed layering**, a layer may call any layer below it, which saves pass-through methods for read-only screens. Either works if applied consistently. What is never acceptable is the reverse: a repository or service calling up into a controller.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Spring names the layers',
      text: 'The Spring Framework has an annotation for each layer. Its documentation says `@Repository`, `@Service` and `@Controller` are specializations of `@Component` "for more specific use cases (in the persistence, service, and presentation layers, respectively)". Marking a class `@Repository` also makes it eligible for Spring’s automatic translation of database exceptions into its own exception types, the same idea as the `RepositoryException` in the previous lesson.',
    },
    {
      kind: 'table',
      caption: 'What each layer does, and what it must not do.',
      columns: ['Layer', 'Its job', 'It must not'],
      rows: [
        ['Presentation (controller)', 'Read requests, call a service, choose status codes, format responses', 'Hold business rules or talk to the database'],
        ['Service', 'Enforce business rules, coordinate repositories, decide what happens', 'Know about HTTP, JSON, screens or SQL'],
        ['Data access (repository)', 'Store and load model objects', 'Make business decisions or call services'],
        ['Model', 'Represent business things and their own rules', 'Depend on any layer'],
      ],
    },
    {
      kind: 'text',
      text: 'One refinement to “arrows point down”: the service *uses* the repository interfaces, but need not *depend on the data access code*. If `OrderRepository` lives with the service code and the SQL class implements it, the arrow from storage points up to the interface. That is [Dependency inversion](lesson:dependency-inversion). Fowler notes it as a common variation, often called hexagonal architecture, in which the domain does not depend on its data sources.',
    },
    { kind: 'heading', text: 'MVC: layers for a user interface' },
    {
      kind: 'text',
      text: 'Layers organize a whole application. **Model-View-Controller** (MVC) organizes the part that talks to a person. Trygve Reenskaug created it in 1978 and 1979, as a visiting scientist at Xerox PARC, for the graphical interfaces of the Smalltalk system. It splits an interactive screen into three roles:\n\n- The **model** holds the data and the rules, such as a cart and its total.\n- The **view** draws the model on the screen. It reads the model and never changes it.\n- The **controller** receives the user’s input and tells the model what to change.\n\nIn the classic form, the model does not know the view exists. When it changes, it notifies whoever is listening, as in the [Observer](lesson:observer) pattern, and the view redraws itself.',
    },
    {
      kind: 'text',
      text: 'At the restaurant’s takeaway counter, picture the token screen. Nobody types on it. When the cook taps Ready for token 42, the order list changes, and the screen updates itself, because it always shows what the list says. The list is the model, the screen is the view, and the Ready button is the controller.\n\nHere is a small text-based cart screen in that classic style. It reuses `MenuItem` and `MenuRepository` from above, so one model and one store room serve both a web API and a screen. The model keeps a list of listeners. Each one is a `Runnable` in Java, which is any code with no arguments and no result, and a plain function in TypeScript.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CartModel.java',
      caption: 'The model: data, rules, and a list of listeners to notify.',
      code: `public class CartModel {
    private final List<MenuItem> items = new ArrayList<>();
    private final List<Runnable> listeners = new ArrayList<>();

    public void addListener(Runnable listener) {
        listeners.add(listener);
    }

    public void addItem(MenuItem item) {
        items.add(item);
        listeners.forEach(Runnable::run);
    }

    public List<MenuItem> getItems() {
        return List.copyOf(items);
    }

    public long totalPaise() {
        long total = 0;
        for (MenuItem item : items) {
            total += item.getPricePaise();
        }
        return total;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cartModel.ts',
          code: `class CartModel {
  private readonly items: MenuItem[] = [];
  private readonly listeners: (() => void)[] = [];

  addListener(listener: () => void): void {
    this.listeners.push(listener);
  }

  addItem(item: MenuItem): void {
    this.items.push(item);
    this.listeners.forEach((listener) => listener());
  }

  getItems(): readonly MenuItem[] {
    return [...this.items];
  }

  totalPaise(): number {
    let total = 0;
    for (const item of this.items) {
      total += item.getPricePaise();
    }
    return total;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`addItem` changes the list, then runs every listener. The model has no idea what they do.\n\nThe view reads the model and prints one line, standing in for drawing a real screen. It also decides how money looks: the model keeps whole paise, and the view shows rupees, such as ₹90.00. Showing an error is the view’s job too.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CartView.java',
      caption: 'The view: reads the model and draws it.',
      code: `import java.util.stream.Collectors;

public class CartView {
    private final CartModel cart;

    public CartView(CartModel cart) {
        this.cart = cart;
    }

    public void render() {
        String names = cart.getItems().stream()
                .map(MenuItem::getName)
                .collect(Collectors.joining(", "));
        long paise = cart.totalPaise();
        String total = "₹%d.%02d".formatted(paise / 100, paise % 100);
        System.out.println("Cart: " + (names.isEmpty() ? "(empty)" : names) + " | total " + total);
    }

    public void showError(String message) {
        System.out.println(message);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cartView.ts',
          code: `class CartView {
  private readonly cart: CartModel;

  constructor(cart: CartModel) {
    this.cart = cart;
  }

  render(): void {
    const names = this.cart.getItems().map((item) => item.getName()).join(', ');
    const paise = this.cart.totalPaise();
    const total = \`₹\${Math.floor(paise / 100)}.\${String(paise % 100).padStart(2, '0')}\`;
    console.log(\`Cart: \${names === '' ? '(empty)' : names} | total \${total}\`);
  }

  showError(message: string): void {
    console.log(message);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Rupees come from dividing by 100, and paise from the remainder, padded to two digits.\n\nThe controller turns what the user typed into an action on the model. It understands one command, `add <item id>`. Notice that it never calls `render`: the view redraws because the model announced a change.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CartController.java',
      caption: 'The controller: input in, model updates out.',
      code: `public class CartController {
    private final CartModel cart;
    private final MenuRepository menu;
    private final CartView view;

    public CartController(CartModel cart, MenuRepository menu, CartView view) {
        this.cart = cart;
        this.menu = menu;
        this.view = view;
    }

    public void handleInput(String line) {
        if (!line.startsWith("add ")) {
            view.showError("Unknown command: " + line);
            return;
        }
        String itemId = line.substring("add ".length());
        menu.findById(itemId).ifPresentOrElse(
                cart::addItem,
                () -> view.showError("No menu item: " + itemId));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cartController.ts',
          code: `class CartController {
  private readonly cart: CartModel;
  private readonly menu: MenuRepository;
  private readonly view: CartView;

  constructor(cart: CartModel, menu: MenuRepository, view: CartView) {
    this.cart = cart;
    this.menu = menu;
    this.view = view;
  }

  handleInput(line: string): void {
    if (!line.startsWith('add ')) {
      this.view.showError(\`Unknown command: \${line}\`);
      return;
    }
    const itemId = line.substring('add '.length);
    const item = this.menu.findById(itemId);
    if (item === null) {
      this.view.showError(\`No menu item: \${itemId}\`);
      return;
    }
    this.cart.addItem(item);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now wire them together. In `cart.addListener(...)`, the view starts listening to the model. Then Asha types three commands.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Wire model, view and controller, then type three commands.',
      code: `MenuRepository menu = new InMemoryMenuRepository(List.of(
        new MenuItem("dosa", "Masala Dosa", 9000),
        new MenuItem("coffee", "Filter Coffee", 4000)));
CartModel cart = new CartModel();
CartView view = new CartView(cart);
cart.addListener(view::render);
CartController controller = new CartController(cart, menu, view);

view.render();
controller.handleInput("add dosa");
controller.handleInput("add biryani");
controller.handleInput("add coffee");
// Cart: (empty) | total ₹0.00
// Cart: Masala Dosa | total ₹90.00
// No menu item: biryani
// Cart: Masala Dosa, Filter Coffee | total ₹130.00`,
      alternatives: [
        {
          language: 'ts',
          code: `const menu: MenuRepository = new InMemoryMenuRepository([
  new MenuItem('dosa', 'Masala Dosa', 9000),
  new MenuItem('coffee', 'Filter Coffee', 4000),
]);
const cart = new CartModel();
const view = new CartView(cart);
cart.addListener(() => view.render());
const controller = new CartController(cart, menu, view);

view.render();
controller.handleInput('add dosa');
controller.handleInput('add biryani');
controller.handleInput('add coffee');
// Cart: (empty) | total ₹0.00
// Cart: Masala Dosa | total ₹90.00
// No menu item: biryani
// Cart: Masala Dosa, Filter Coffee | total ₹130.00`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The first line came from the explicit `view.render()`. The controller never asked for the other two cart lines: each `addItem` made the model run its listeners, and the view redrew itself. The biryani command changed nothing, so the only output was an error message.\n\nStep through `add dosa`, the second line of output.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'MVC: input goes to the controller, output comes from the view',
        width: 800,
        height: 400,
        nodes: [mUser, mView, mController, mModel],
        edges: [
          { id: 'u-c', from: 'user', to: 'controller' },
          { id: 'c-m', from: 'controller', to: 'model' },
          { id: 'm-v', from: 'model', to: 'view' },
          { id: 'v-u', from: 'view', to: 'user' },
        ],
        steps: [
          {
            title: 'The view shows the empty cart',
            caption: 'At the start, the view has drawn the cart once. Asha sees an empty cart.',
            focus: ['user', 'view'],
            activeEdges: ['v-u'],
            inspect: [{ label: 'Screen', content: 'Cart: (empty) | total ₹0.00', language: 'text' }],
          },
          {
            title: 'Asha types a command',
            caption: 'Asha types `add dosa`. Input goes to the controller, not to the view and not to the model.',
            focus: ['user', 'controller'],
            activeEdges: ['u-c'],
            packets: [{ path: ['user', 'controller'], label: '"add dosa"' }],
          },
          {
            title: 'The controller updates the model',
            caption: 'The controller looks up `dosa` on the menu and calls `cart.addItem` with the Masala Dosa. It does not touch the screen.',
            focus: ['controller', 'model'],
            activeEdges: ['c-m'],
            packets: [{ path: ['controller', 'model'], label: 'addItem(dosa)' }],
          },
          {
            title: 'The model changes',
            caption: 'The model adds the dish to its list. Its data is now the single source of truth for what is in the cart, like the order list behind the token screen.',
            focus: ['model'],
            nodeState: { model: { tone: 'busy', badge: 'changed' } },
            inspect: [{ label: 'cart', content: 'items      = [Masala Dosa 9000]\ntotalPaise = 9000', language: 'text' }],
          },
          {
            title: 'The model notifies its listeners',
            caption: 'The model runs each listener. It does not know that one of them redraws a view: it only knows “someone wants to hear about changes”.',
            focus: ['model', 'view'],
            activeEdges: ['m-v'],
            packets: [{ path: ['model', 'view'], label: 'changed', tone: 'event' }],
          },
          {
            title: 'The view reads the model',
            caption: 'The view asks the model for its items and total, and gets them straight back.',
            focus: ['model', 'view'],
            activeEdges: ['m-v'],
            packets: [
              { path: ['view', 'model'], label: 'getItems()' },
              { path: ['model', 'view'], label: '[Masala Dosa]', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Asha sees the change',
            caption: 'The view draws the new state, with the total in rupees. The controller never told the view what to show: the view only ever shows what the model holds.',
            focus: ['view', 'user'],
            activeEdges: ['v-u'],
            nodeState: { view: { tone: 'ok', badge: 'redrawn' } },
            inspect: [{ label: 'Screen', content: 'Cart: Masala Dosa | total ₹90.00', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Because the model knows nothing about views, a second view, such as a badge showing the item count, is one more `addListener` call. Fowler calls the underlying idea **Separated Presentation**: a clear division between domain objects and the objects that draw them on screen.\n\n**The controller changes the model. The view only shows the model.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'MVC on the web is a little different',
      text: 'Web frameworks reuse the three names in a request-response shape. In Spring MVC, a `@Controller` method receives a request, puts data into a `Model` object and returns the name of a view, which is a template that renders HTML. The view does not observe the model: it is drawn once per request and sent to the browser.\n\nFowler has called MVC both the most widely quoted pattern in UI development and the most misquoted. When someone says “MVC”, ask which version they mean.',
    },
    {
      kind: 'table',
      caption: 'Classic MVC and web MVC side by side.',
      columns: ['', 'Classic MVC (desktop, Smalltalk)', 'Web MVC (Spring MVC and similar)'],
      rows: [
        ['Input arrives as', 'Key presses and mouse clicks', 'HTTP requests'],
        ['Controller', 'Turns input into model changes', 'Handles each request: calls services, picks a view'],
        ['View updates when', 'The model notifies it of a change', 'A new request is rendered'],
        ['A drawn view lasts', 'As long as the window is open', 'One request'],
      ],
    },
    { kind: 'heading', text: 'Costs and common mistakes' },
    {
      kind: 'list',
      items: [
        '**Pass-through code.** A simple feature can need a controller, service and repository method that each just call the next. For a small app, that ceremony can outweigh the benefit.',
        '**Business rules in the controller.** “Just this one check” in a controller is a waiter quietly changing recipes. If the mobile app’s endpoint does not run the same check, you have two sets of rules.',
        '**Services that return HTTP things.** A service that returns a status code has made the waiter’s decision, and a nightly job cannot reuse it.',
        '**Model classes with no behavior.** When every rule lives in services and model classes are only fields and getters, the model is called *anemic*. Keep rules about one object, such as “an order computes its own total”, in that object.',
        '**Splitting teams by layer.** Fowler warns against a front-end team, a service team and a database team: every feature then needs all three. He argues that developers need not be full-stack, but teams should be.',
      ],
    },
  ],
  takeaways: [
    'A **layered architecture** splits an application into presentation (controllers), service (business rules) and data access (repositories), with shared model classes: the waiter, the kitchen and the store room.',
    'Dependencies point one way: controller to service to repository, and any layer to the model. Never up.',
    'Controllers translate requests and responses. Services enforce rules without knowing about HTTP. Repositories store data without making decisions.',
    'With dependency inversion, the service owns the repository interfaces and the storage code implements them.',
    '**MVC** splits a user interface into a model (data and rules), a view (draws the model) and a controller (handles input). In classic MVC the view observes the model; in web MVC the view is rendered once per request.',
  ],
  explainIt:
    'I would split the backend the way a restaurant splits its work: controllers are the waiters, services are the kitchen, repositories are the store room, and model classes such as `Order` are the dishes. Dependencies only point downward, so a service never knows about status codes and a repository never calls a service. For “place order”, the controller unpacks the request, the service checks the items against the menu and builds the order, and the repository saves it. The controller turns the result into a 201, or a broken rule into a 400. MVC applies the same idea to a screen: the controller handles input, the model notifies listeners, and the view redraws.',
  references: [
    {
      title: 'Presentation Domain Data Layering',
      url: 'https://martinfowler.com/bliki/PresentationDomainDataLayering.html',
      source: 'Martin Fowler (2015)',
      note: 'The three common layers, their dependency direction, and why teams should not be split by layer.',
    },
    {
      title: 'GUI Architectures',
      url: 'https://martinfowler.com/eaaDev/uiArchs.html',
      source: 'Martin Fowler (2006)',
      note: 'A careful history of MVC and its variants, and the idea of Separated Presentation.',
    },
    {
      title: 'Classpath Scanning and Managed Components',
      url: 'https://docs.spring.io/spring-framework/reference/core/beans/classpath-scanning.html',
      source: 'Spring Framework reference documentation',
      note: 'How the `@Controller`, `@Service` and `@Repository` annotations map to layers.',
    },
    {
      title: 'Annotated Controllers',
      url: 'https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller.html',
      source: 'Spring Framework reference documentation',
      note: 'A web MVC controller that fills a `Model` and returns a view name.',
    },
  ],
});
