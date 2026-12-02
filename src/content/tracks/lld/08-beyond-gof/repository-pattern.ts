import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const cService: DiagramNode = {
  id: 'service',
  label: 'OrderService',
  kind: 'class',
  x: 168,
  y: 80,
  members: ['- orders: OrderRepository', '---', '+ cancelOrder(orderId: String): void', '+ totalSpentPaise(customerId: String): long'],
  info: '**OrderService** holds the business rules for orders: cancelling, and adding up what a customer spent. It works with `Order` objects and never sees SQL.',
};

const cRepo: DiagramNode = {
  id: 'repo',
  label: 'OrderRepository',
  kind: 'class',
  stereotype: 'interface',
  x: 590,
  y: 80,
  members: ['+ findById(id: String): Optional<Order>', '+ findByCustomerId(customerId: String): List<Order>', '+ save(order: Order): void'],
  hidden: true,
  info: '**OrderRepository** is the library’s front desk. To its callers it looks like a collection of orders: find one, find some, save one. It says nothing about where orders are kept.',
};

const cOrder: DiagramNode = {
  id: 'order',
  label: 'Order',
  kind: 'class',
  x: 140,
  y: 345,
  members: ['- id: String', '- customerId: String', '- totalPaise: long', '- status: OrderStatus', '---', '+ cancel(): void'],
  hidden: true,
  info: '**Order** is the domain object the repository stores and returns. It keeps its own rule about when it may be cancelled.',
};

const cMemory: DiagramNode = {
  id: 'memory',
  label: 'InMemoryOrderRepository',
  kind: 'class',
  x: 430,
  y: 345,
  members: ['- orders: Map<String, Order>'],
  hidden: true,
  info: '**InMemoryOrderRepository** keeps orders in a map, like a small library keeping every book in one cupboard behind the desk. Tests and early demos use it. Its methods are the three from the interface, so the box shows only its field.',
};

const cSql: DiagramNode = {
  id: 'sql',
  label: 'SqlOrderRepository',
  kind: 'class',
  x: 670,
  y: 345,
  members: ['- dataSource: DataSource', '---', '- static toOrder(row): Order'],
  hidden: true,
  info: '**SqlOrderRepository** keeps orders in a database table, like the library’s new building with its stacks. All the SQL in the application lives here, plus the code that turns a row into an `Order`.',
};

/* ---------- Diagram 2: cancelling an order at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the main method',
  kind: 'generic',
  x: 95,
  y: 200,
  w: 150,
  info: 'The code that asks for the cancellation. In the real app, this is the code behind the "Cancel order" button.',
};

const rService: DiagramNode = {
  id: 'service',
  label: 'service: OrderService',
  kind: 'object',
  x: 340,
  y: 200,
  w: 214,
  info: 'The service object. It was given an `OrderRepository` in its constructor and does not know which kind it got.',
};

const rRepo: DiagramNode = {
  id: 'repo',
  label: 'repo: InMemoryOrderRepository',
  kind: 'object',
  x: 640,
  y: 95,
  w: 268,
  info: 'The in-memory repository, holding three orders in a map. A `SqlOrderRepository` would answer the same calls by running SQL.',
};

const rOrder: DiagramNode = {
  id: 'order',
  label: 'order: Order',
  kind: 'object',
  x: 640,
  y: 305,
  w: 160,
  info: 'Order A-1001: Ravi’s ₹450 dinner (45000 paise), placed by customer C-1. It enforces its own cancellation rule.',
};

const mapBefore = 'A-1001 -> Order(C-1, 45000, PLACED)\nA-1002 -> Order(C-1, 32000, DELIVERED)\nB-2001 -> Order(C-2, 18000, PLACED)';
const mapAfter = 'A-1001 -> Order(C-1, 45000, CANCELLED)\nA-1002 -> Order(C-1, 32000, DELIVERED)\nB-2001 -> Order(C-2, 18000, PLACED)';

/* ---------- Diagram 3: unit of work ---------- */

const uCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'checkout',
  kind: 'generic',
  x: 100,
  y: 190,
  w: 150,
  info: 'The checkout code. Placing one order changes three things: it creates an order, takes money from the wallet and deletes the cart.',
};

const uUow: DiagramNode = {
  id: 'uow',
  label: 'uow: UnitOfWork',
  kind: 'object',
  x: 400,
  y: 190,
  w: 180,
  info: 'The unit of work. It keeps three lists for one business transaction: new objects, changed objects and removed objects. Nothing touches the database until `commit()`.',
};

const uDb: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'one transaction',
  kind: 'database',
  x: 690,
  y: 190,
  w: 150,
  info: 'The database. It receives all the writes inside one transaction, so they succeed or fail together.',
};

/* ---------- The old way at run time: SQL inside the service ---------- */

const oService: DiagramNode = {
  ...rService,
  info: 'The old service. It holds a `DataSource`, which hands out database connections, and writes its own SQL.',
};

const oDb: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'orders table',
  kind: 'database',
  x: 650,
  y: 200,
  w: 160,
  info: 'The old service’s database. Every step of `cancelOrder` except the rule itself is a conversation with it.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Rohan’s team at a food delivery startup in Pune is building a new orders service. The PostgreSQL server for it will not be ready for three weeks. But the product manager wants the **Cancel order** button working in Friday’s demo, and the cancel rule needs tests before then.\n\nRohan has seen the old orders service, and he knows what happens when business code talks to the database directly. Let’s look at it first, because the pain is easier to see than to describe.',
    },
    { kind: 'heading', text: 'The old way: SQL inside the business code' },
    {
      kind: 'text',
      text: 'Here is the old “cancel order” feature. It reads the order’s status from the `orders` table, checks the rule, and writes the new status back.\n\nThe Java code uses JDBC, Java’s standard API for SQL databases. The TypeScript version uses `node:sqlite`, the SQLite module built into recent versions of Node.js. It works without a command-line flag from Node.js 22.13, but it is not yet marked stable. Don’t worry about either API. Just notice how much of the method is about the database.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderService.java',
      caption: 'The problem: one business rule, buried in database code.',
      code: `import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import javax.sql.DataSource;

public class OrderService {
    private final DataSource dataSource;

    public OrderService(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public void cancelOrder(String orderId) throws SQLException {
        try (Connection conn = dataSource.getConnection()) {
            String status;
            try (PreparedStatement select = conn.prepareStatement("SELECT status FROM orders WHERE id = ?")) {
                select.setString(1, orderId);
                try (ResultSet rs = select.executeQuery()) {
                    if (!rs.next()) {
                        throw new IllegalArgumentException("No order " + orderId);
                    }
                    status = rs.getString("status");
                }
            }
            // The business rule: only placed or preparing orders can be cancelled.
            if (!status.equals("PLACED") && !status.equals("PREPARING")) {
                throw new IllegalStateException("Cannot cancel an order that is " + status);
            }
            try (PreparedStatement update = conn.prepareStatement("UPDATE orders SET status = 'CANCELLED' WHERE id = ?")) {
                update.setString(1, orderId);
                update.executeUpdate();
            }
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderService.ts',
          code: `import { DatabaseSync } from 'node:sqlite';

class OrderService {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  cancelOrder(orderId: string): void {
    const row = this.db.prepare('SELECT status FROM orders WHERE id = ?').get(orderId);
    if (row === undefined) {
      throw new RangeError(\`No order \${orderId}\`);
    }
    const status = String(row.status);
    // The business rule: only placed or preparing orders can be cancelled.
    if (status !== 'PLACED' && status !== 'PREPARING') {
      throw new Error(\`Cannot cancel an order that is \${status}\`);
    }
    this.db.prepare("UPDATE orders SET status = 'CANCELLED' WHERE id = ?").run(orderId);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Find the business rule. It is the `if` in the middle: two lines. Everything around it is plumbing: get a connection, prepare a statement, fill in the `?`, read a row, prepare another statement. For Rohan’s team, this design has a worse problem: none of it can run until the database exists.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The old cancelOrder: one rule between two SQL statements',
        width: 800,
        height: 340,
        nodes: [rCode, oService, oDb],
        edges: [
          { id: 'c-s', from: 'code', to: 'service' },
          { id: 's-db', from: 'service', to: 'db' },
        ],
        steps: [
          {
            title: 'Business code that talks to the database',
            caption: 'The old `OrderService` holds a `DataSource` and writes SQL itself. Watch how many steps of “cancel an order” are about the database.',
            focus: ['service', 'db'],
            activeEdges: ['s-db'],
          },
          {
            title: 'Ask to cancel',
            caption: 'Ravi taps Cancel order, so your code calls `service.cancelOrder("A-1001")`.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'cancelOrder' }],
          },
          {
            title: 'Read the status with SQL',
            caption: 'The service gets a connection, prepares a `SELECT`, fills in the `?` and reads the row that comes back.',
            focus: ['service', 'db'],
            activeEdges: ['s-db'],
            packets: [
              { path: ['service', 'db'], label: 'SELECT status…' },
              { path: ['db', 'service'], label: '"PLACED"', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'SQL sent', content: "SELECT status FROM orders WHERE id = ?\n-- ? = 'A-1001'   row: status = 'PLACED'" }],
          },
          {
            title: 'The business rule, at last',
            caption: 'Between the two statements sit the only lines about cancelling: placed or preparing orders may be cancelled. Everything else in the method is plumbing.',
            focus: ['service'],
            nodeState: { service: { tone: 'busy', badge: 'rule: 2 lines' } },
            inspect: [
              {
                label: 'The rule',
                content: 'if (!status.equals("PLACED") && !status.equals("PREPARING")) {\n    throw new IllegalStateException(...);\n}',
                language: 'java',
              },
            ],
          },
          {
            title: 'Write the new status with SQL',
            caption: 'The service prepares a second statement, an `UPDATE`, and the database changes one row.',
            focus: ['service', 'db'],
            activeEdges: ['s-db'],
            packets: [
              { path: ['service', 'db'], label: 'UPDATE orders…' },
              { path: ['db', 'service'], label: '1 row', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'SQL sent', content: "UPDATE orders SET status = 'CANCELLED' WHERE id = ?" }],
          },
          {
            title: 'Done, if there is a database',
            caption: 'The method returns. It works, but every step except the rule talked to the database. Rohan’s team has no database for three weeks, so this code could not even run, let alone be tested.',
            focus: ['code', 'service', 'db'],
            activeEdges: ['c-s'],
            nodeState: { service: { tone: 'warn', badge: 'needs a database' } },
            packets: [{ path: ['service', 'code'], label: 'done', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'list',
      items: [
        '**The rule is hard to find.** Two lines of business logic sit among twenty lines of connections, statements and result sets.',
        '**It cannot be tested without a database.** To check the cancel rule, a test must start a database, create the table and insert rows. Rohan’s team does not even have one yet.',
        '**SQL spreads.** The next feature that needs an order writes its own `SELECT`. Soon the same query exists in ten places, each slightly different.',
        '**Changing storage means changing business code.** Moving orders to another database, or adding a cache, means editing every service that wrote SQL.',
      ],
    },
    {
      kind: 'text',
      text: '**When business code knows where data lives, it has to change every time the data moves.**',
    },
    { kind: 'heading', text: 'Ask for orders, not for rows' },
    {
      kind: 'text',
      text: 'What does `cancelOrder` really need? An order to check and change, and a way to keep the change. Not connections or tables. So let business code ask for orders the way it would use a map: find this one, find these, save that one. One class turns those requests into storage operations.\n\nOn day one, that class can keep orders in a plain map, so Rohan can build and test this week. When the database arrives, a second class does the same job with SQL, and the business code never notices.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The library front desk',
      text: 'In its first year, a small college library keeps every book in one cupboard behind the front desk. You ask the librarian for book 4521, or for every book by Premchand, and you hand books back at the same desk.\n\nThen the library moves to a new building with three floors of shelves. On the first day there, you ask for book 4521 in exactly the same words, and never learn which floor it came from. Everything about where books live changed. Nothing about how you ask did.',
    },
    {
      kind: 'table',
      caption: 'Every part of the library has a partner in the code.',
      columns: ['At the library', 'In the pattern', 'In the code'],
      rows: [
        ['The front desk', 'The **repository**: the one place to ask', '`OrderRepository`'],
        ['“Book 4521, please”', 'Find one object by its ID', '`findById("A-1001")`'],
        ['“Every book by Premchand”', 'Find objects by a property', '`findByCustomerId("C-1")`'],
        ['Handing a book back', 'Store a new or changed object', '`save(order)`'],
        ['The cupboard behind the desk', 'Storage for tests and demos', '`InMemoryOrderRepository`'],
        ['The new building’s shelves', 'Storage for production', '`SqlOrderRepository`'],
        ['Moving buildings, same desk', 'Swap the storage, keep every caller', 'One changed startup line'],
      ],
    },
    {
      kind: 'text',
      text: 'This idea has a name: the **Repository** pattern. It is not one of the 23 patterns in the 1994 *Design Patterns* book. It comes from books about business applications. Martin Fowler’s *Patterns of Enterprise Application Architecture* (2002) catalogs it, in an entry written by two of the book’s contributors, Edward Hieatt and Rob Mee. Their one-line summary: "Mediates between the domain and data mapping layers using a collection-like interface for accessing domain objects."',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Persistence', meaning: 'Storing data so that it survives after the program stops, usually in a database or a file.' },
        { term: 'Domain object', meaning: 'An object that represents something from the business, such as an order or a customer, with its data and rules.' },
        { term: 'Repository', meaning: 'An object that looks to business code like a collection of domain objects, and hides how they are stored and queried. The library’s front desk.' },
        { term: 'Aggregate', meaning: 'A cluster of objects that change together as one unit, such as an order and its items. The **aggregate root** is the one object outside code holds on to: here, the order.' },
        { term: 'Unit of Work', meaning: 'An object that records everything a business transaction changed, then writes all of it to the database together.' },
      ],
    },
    {
      kind: 'text',
      text: 'Eric Evans’s *Domain-Driven Design* (2003) made Repository a core building block for modeling a business. Evans recommends a repository only for aggregate roots that need direct access, not for every class. So there is an `OrderRepository`, but no `OrderItemRepository`: items are loaded and saved as part of their order.\n\n**Business code asks for orders. Only the repository knows where they live.**',
    },
    { kind: 'heading', text: 'Building it before the database exists' },
    {
      kind: 'text',
      text: 'Start with what gets stored. `OrderStatus` lists the stages an order goes through, the same five as everywhere else in the app.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderStatus.java',
      caption: 'The stages of an order.',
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
      text: 'Next, `Order`, trimmed to what this lesson needs: an ID, a customer, a total in paise and a status. The cancel rule moves out of the service and into `Order`, next to the status it protects.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'Order keeps its own rule. It knows nothing about storage.',
      code: `public class Order {
    private final String id;
    private final String customerId;
    private final long totalPaise;
    private OrderStatus status;

    public Order(String id, String customerId, long totalPaise, OrderStatus status) {
        if (totalPaise < 0) {
            throw new IllegalArgumentException("total cannot be negative: " + totalPaise);
        }
        this.id = id;
        this.customerId = customerId;
        this.totalPaise = totalPaise;
        this.status = status;
    }

    public void cancel() {
        if (status != OrderStatus.PLACED && status != OrderStatus.PREPARING) {
            throw new IllegalStateException("Cannot cancel an order that is " + status);
        }
        status = OrderStatus.CANCELLED;
    }

    public String getId() {
        return id;
    }

    public String getCustomerId() {
        return customerId;
    }

    public long getTotalPaise() {
        return totalPaise;
    }

    public OrderStatus getStatus() {
        return status;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly id: string;
  private readonly customerId: string;
  private readonly totalPaise: number;
  private status: OrderStatus;

  constructor(id: string, customerId: string, totalPaise: number, status: OrderStatus) {
    if (!Number.isInteger(totalPaise) || totalPaise < 0) {
      throw new RangeError(\`total must be a whole number of paise, 0 or more: \${totalPaise}\`);
    }
    this.id = id;
    this.customerId = customerId;
    this.totalPaise = totalPaise;
    this.status = status;
  }

  cancel(): void {
    if (this.status !== 'PLACED' && this.status !== 'PREPARING') {
      throw new Error(\`Cannot cancel an order that is \${this.status}\`);
    }
    this.status = 'CANCELLED';
  }

  getId(): string {
    return this.id;
  }

  getCustomerId(): string {
    return this.customerId;
  }

  getTotalPaise(): number {
    return this.totalPaise;
  }

  getStatus(): OrderStatus {
    return this.status;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The rule now reads in business words: `status != OrderStatus.PLACED`, not a string from a result set. The constructor takes the status too, so a repository can rebuild an order exactly as it was stored.\n\nNow the front desk itself, written in the language of the business. No `executeQuery`, no table name, no SQL. Each method reads like an operation on a collection.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderRepository.java',
      caption: 'The contract: a collection of orders, as business code sees it.',
      code: `import java.util.List;
import java.util.Optional;

public interface OrderRepository {
    Optional<Order> findById(String id);

    List<Order> findByCustomerId(String customerId);

    /** Adds the order, or replaces the stored order with the same ID. */
    void save(Order order);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderRepository.ts',
          code: `interface OrderRepository {
  findById(id: string): Order | null;

  findByCustomerId(customerId: string): Order[];

  /** Adds the order, or replaces the stored order with the same ID. */
  save(order: Order): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`findById` returns an `Optional<Order>` in Java: a box that holds the order or is empty, because an unknown ID is a normal answer. TypeScript writes `Order | null`. `save` adds a new order, or replaces the stored one with the same ID.\n\nThe first implementation is the cupboard: a map from ID to order, with no database. A `LinkedHashMap` remembers the order in which keys were first added, so `findByCustomerId` returns orders in that order. A TypeScript `Map` does that by default.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'InMemoryOrderRepository.java',
      caption: 'A repository backed by a map: for tests and early demos.',
      code: `import java.util.LinkedHashMap;
import java.util.Map;

public class InMemoryOrderRepository implements OrderRepository {
    private final Map<String, Order> orders = new LinkedHashMap<>();

    @Override
    public Optional<Order> findById(String id) {
        return Optional.ofNullable(orders.get(id));
    }

    @Override
    public List<Order> findByCustomerId(String customerId) {
        return orders.values().stream()
                .filter(order -> order.getCustomerId().equals(customerId))
                .toList();
    }

    @Override
    public void save(Order order) {
        orders.put(order.getId(), order);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'inMemoryOrderRepository.ts',
          code: `class InMemoryOrderRepository implements OrderRepository {
  private readonly orders = new Map<string, Order>();

  findById(id: string): Order | null {
    return this.orders.get(id) ?? null;
  }

  findByCustomerId(customerId: string): Order[] {
    return [...this.orders.values()].filter((order) => order.getCustomerId() === customerId);
  }

  save(order: Order): void {
    this.orders.set(order.getId(), order);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each method is one line on a map. That is all a repository has to be from the outside.\n\nNow the service. It receives an `OrderRepository` in its constructor: [dependency injection](lesson:dependency-inversion). Whoever creates the service picks the repository.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderService.java',
      caption: 'The service after the change: business steps only.',
      code: `public class OrderService {
    private final OrderRepository orders;

    public OrderService(OrderRepository orders) {
        this.orders = orders;
    }

    public void cancelOrder(String orderId) {
        Order order = orders.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("No order " + orderId));
        order.cancel();
        orders.save(order);
    }

    public long totalSpentPaise(String customerId) {
        long total = 0;
        for (Order order : orders.findByCustomerId(customerId)) {
            if (order.getStatus() != OrderStatus.CANCELLED) {
                total += order.getTotalPaise();
            }
        }
        return total;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderService.ts',
          code: `class OrderService {
  private readonly orders: OrderRepository;

  constructor(orders: OrderRepository) {
    this.orders = orders;
  }

  cancelOrder(orderId: string): void {
    const order = this.orders.findById(orderId);
    if (order === null) {
      throw new RangeError(\`No order \${orderId}\`);
    }
    order.cancel();
    this.orders.save(order);
  }

  totalSpentPaise(customerId: string): number {
    let total = 0;
    for (const order of this.orders.findByCustomerId(customerId)) {
      if (order.getStatus() !== 'CANCELLED') {
        total += order.getTotalPaise();
      }
    }
    return total;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Put this `cancelOrder` next to the old one: three plain steps, find, cancel, save. No connection, no SQL. `totalSpentPaise` adds up a customer’s orders, skipping cancelled ones.\n\nHere is the shape of what we built, and which way the arrows point.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Business code depends on the interface, storage code implements it',
        width: 800,
        height: 440,
        nodes: [cService, cRepo, cOrder, cMemory, cSql],
        edges: [
          { id: 'service-repo', from: 'service', to: 'repo', relation: 'association', hidden: true },
          { id: 'repo-order', from: 'repo', to: 'order', relation: 'dependency', hidden: true },
          { id: 'service-order', from: 'service', to: 'order', relation: 'dependency', hidden: true },
          { id: 'memory-repo', from: 'memory', to: 'repo', relation: 'implements', hidden: true },
          { id: 'sql-repo', from: 'sql', to: 'repo', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'The service needs orders',
            caption: '`OrderService` cancels orders and adds up what a customer spent. To do that it must load and save orders.',
            focus: ['service'],
          },
          {
            title: 'It holds a repository',
            caption: 'The service keeps an `OrderRepository` in a field: a solid line with an open arrowhead. The interface is the front desk: three collection-like methods and no SQL.',
            show: ['repo', 'service-repo'],
            focus: ['service', 'repo'],
            activeEdges: ['service-repo'],
          },
          {
            title: 'Both speak in Orders',
            caption: 'The repository accepts and returns `Order` objects, and the service calls `cancel()` on them. Dashed arrows mean “uses”. Neither the service nor the interface mentions a row, a column or a connection.',
            show: ['order', 'repo-order', 'service-order'],
            focus: ['service', 'repo', 'order'],
            activeEdges: ['repo-order', 'service-order'],
          },
          {
            title: 'The cupboard: an in-memory version',
            caption: '`InMemoryOrderRepository` implements the interface with a map. Rohan’s tests and Friday’s demo use it, so they run in milliseconds with no database at all.',
            show: ['memory', 'memory-repo'],
            focus: ['memory', 'repo'],
            activeEdges: ['memory-repo'],
          },
          {
            title: 'The new building: a SQL version',
            caption: 'Three weeks later, `SqlOrderRepository` implements the same interface with the real database. All the SQL in the application lives in this one class.',
            show: ['sql', 'sql-repo'],
            focus: ['sql', 'repo'],
            activeEdges: ['sql-repo'],
          },
          {
            title: 'The arrows point toward business code',
            caption: 'Both storage classes depend on `OrderRepository`. Nothing in the business code depends on them. The interface belongs with the business code, and storage plugs into it: [dependency inversion](lesson:dependency-inversion) in practice.',
            focus: ['service', 'repo', 'order', 'memory', 'sql'],
            activeEdges: ['service-repo', 'memory-repo', 'sql-repo'],
            inspect: [
              {
                label: 'Who changes what',
                content: 'New rule for cancelling   -> Order\nNew database              -> a new repository class\nOrderService              -> untouched by either',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'It is Friday. Here is the demo, with the in-memory repository. Ravi, customer C-1, has two orders: tonight’s ₹450 dinner, still placed, and last week’s ₹320 lunch, delivered. Customer C-2 has one ₹180 order.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Business rules, running and tested without a database.',
      code: `OrderRepository repo = new InMemoryOrderRepository();
repo.save(new Order("A-1001", "C-1", 45000, OrderStatus.PLACED));
repo.save(new Order("A-1002", "C-1", 32000, OrderStatus.DELIVERED));
repo.save(new Order("B-2001", "C-2", 18000, OrderStatus.PLACED));
OrderService service = new OrderService(repo);

service.cancelOrder("A-1001");
System.out.println(repo.findById("A-1001").map(Order::getStatus).orElseThrow()); // CANCELLED
System.out.println(service.totalSpentPaise("C-1"));                            // 32000

try {
    service.cancelOrder("A-1002");
} catch (IllegalStateException e) {
    System.out.println(e.getMessage()); // Cannot cancel an order that is DELIVERED
}
System.out.println(repo.findById("Z-9999").isPresent()); // false`,
      alternatives: [
        {
          language: 'ts',
          code: `const repo: OrderRepository = new InMemoryOrderRepository();
repo.save(new Order('A-1001', 'C-1', 45000, 'PLACED'));
repo.save(new Order('A-1002', 'C-1', 32000, 'DELIVERED'));
repo.save(new Order('B-2001', 'C-2', 18000, 'PLACED'));
const service = new OrderService(repo);

service.cancelOrder('A-1001');
console.log(repo.findById('A-1001')?.getStatus()); // CANCELLED
console.log(service.totalSpentPaise('C-1')); // 32000

try {
  service.cancelOrder('A-1002');
} catch (e) {
  console.log((e as Error).message); // Cannot cancel an order that is DELIVERED
}
console.log(repo.findById('Z-9999') !== null); // false`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Ravi cancelled tonight’s dinner, and the repository now holds it as `CANCELLED`. His total spent is 32000 paise (₹320), because the cancelled order no longer counts. `Order` itself refused to cancel the delivered lunch. An unknown ID came back empty, not as a crash. The whole cancel rule ran with no database.\n\nNow follow the first call, `cancelOrder("A-1001")`, one interaction at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Cancelling an order through the repository',
        width: 800,
        height: 380,
        nodes: [rCode, rService, rRepo, rOrder],
        edges: [
          { id: 'c-s', from: 'code', to: 'service' },
          { id: 's-r', from: 'service', to: 'repo' },
          { id: 's-o', from: 'service', to: 'order' },
        ],
        steps: [
          {
            title: 'Three orders in the repository',
            caption: 'The repository holds three orders in its map. To the service it is simply “an `OrderRepository`”.',
            focus: ['repo'],
            inspect: [{ label: 'repo.orders', content: mapBefore, language: 'text' }],
          },
          {
            title: 'Ask to cancel',
            caption: 'Ravi taps Cancel order, so your code calls `service.cancelOrder("A-1001")`.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'cancelOrder' }],
            inspect: [{ label: 'Argument', content: 'orderId = "A-1001"', language: 'text' }],
          },
          {
            title: 'Find the order',
            caption: 'The service asks the repository for the order by ID, the way it would ask a map. No SQL, no connection.',
            focus: ['service', 'repo'],
            activeEdges: ['s-r'],
            packets: [{ path: ['service', 'repo'], label: 'findById("A-1001")' }],
          },
          {
            title: 'The repository returns it',
            caption: 'The repository looks up the key and returns the order, wrapped in an `Optional` because a missing ID would be a normal answer.',
            focus: ['service', 'repo'],
            activeEdges: ['s-r'],
            packets: [{ path: ['repo', 'service'], label: 'Optional[order]', tone: 'response' }],
          },
          {
            title: 'Ask the order to cancel itself',
            caption: 'The service calls `order.cancel()`. The rule about which statuses can be cancelled lives in `Order`, next to the status.',
            focus: ['service', 'order'],
            activeEdges: ['s-o'],
            packets: [{ path: ['service', 'order'], label: 'cancel()' }],
          },
          {
            title: 'The order changes state',
            caption: 'The status is `PLACED`, which may be cancelled, so it becomes `CANCELLED`. Nothing has been stored yet: only the object in memory changed.',
            focus: ['order'],
            nodeState: { order: { tone: 'warn', badge: 'CANCELLED' } },
            inspect: [{ label: 'order', content: 'id         = "A-1001"\ncustomerId = "C-1"\ntotalPaise = 45000\nstatus     = PLACED -> CANCELLED', language: 'text' }],
          },
          {
            title: 'Save it',
            caption: 'The service hands the changed order back with `save`. With the SQL repository, this is the moment the database write would run.',
            focus: ['service', 'repo'],
            activeEdges: ['s-r'],
            packets: [{ path: ['service', 'repo'], label: 'save(order)', tone: 'data' }],
          },
          {
            title: 'The repository stores it',
            caption: 'The repository puts the order under its ID. The map now holds the cancelled order.',
            focus: ['repo'],
            nodeState: { repo: { tone: 'ok', badge: 'saved' } },
            inspect: [{ label: 'repo.orders', content: mapAfter, language: 'text' }],
          },
          {
            title: 'Done',
            caption: 'The service returns. It found, changed and saved an order, and never learned where orders live.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['service', 'code'], label: 'done', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The second call, `cancelOrder("A-1002")`, is Ravi’s delivered lunch. The rule says no, and it says so from inside `Order`.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A delivered order refuses to be cancelled',
        width: 800,
        height: 380,
        nodes: [
          rCode,
          rService,
          rRepo,
          { ...rOrder, label: 'lunch: Order', info: 'Order A-1002: last week’s ₹320 lunch (32000 paise), already delivered. It checks its own rule.' },
        ],
        edges: [
          { id: 'c-s', from: 'code', to: 'service' },
          { id: 's-r', from: 'service', to: 'repo' },
          { id: 's-o', from: 'service', to: 'order' },
        ],
        steps: [
          {
            title: 'Ask to cancel the lunch',
            caption: 'Your code calls `service.cancelOrder("A-1002")`. Tonight’s dinner is already cancelled in the map.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'cancelOrder' }],
            inspect: [{ label: 'repo.orders', content: mapAfter, language: 'text' }],
          },
          {
            title: 'Find the order',
            caption: 'The service asks the repository for A-1002 and gets the lunch back, wrapped in an `Optional`.',
            focus: ['service', 'repo'],
            activeEdges: ['s-r'],
            packets: [
              { path: ['service', 'repo'], label: 'findById("A-1002")' },
              { path: ['repo', 'service'], label: 'Optional[lunch]', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Ask the order to cancel itself',
            caption: 'The service calls `cancel()`, exactly as it did for the dinner. It does not check the status itself.',
            focus: ['service', 'order'],
            activeEdges: ['s-o'],
            packets: [{ path: ['service', 'order'], label: 'cancel()' }],
          },
          {
            title: 'The order refuses',
            caption: 'The status is `DELIVERED`, which is neither `PLACED` nor `PREPARING`. `Order` throws an `IllegalStateException`, and its status stays as it was.',
            focus: ['service', 'order'],
            activeEdges: ['s-o'],
            nodeState: { order: { tone: 'error', badge: 'refused' } },
            packets: [{ path: ['order', 'service'], label: 'IllegalState…', tone: 'error' }],
            inspect: [{ label: 'Exception message', content: 'Cannot cancel an order that is DELIVERED', language: 'text' }],
          },
          {
            title: 'Nothing is saved',
            caption: 'The exception skips `orders.save(order)` and travels back to your code. The repository still holds the lunch as `DELIVERED`. The rule ran with no database at all.',
            focus: ['code', 'service', 'repo'],
            activeEdges: ['c-s'],
            nodeState: { repo: { tone: 'ok', badge: 'unchanged' } },
            packets: [{ path: ['service', 'code'], label: 'IllegalState…', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Cannot cancel an order that is DELIVERED', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The cupboard is not a toy. It let the team build and test every business rule before the database existed.**',
    },
    { kind: 'heading', text: 'Three weeks later: the database is ready' },
    {
      kind: 'text',
      text: 'The PostgreSQL server is finally up. Moving to the new building takes two new classes and one changed line. This sketch of the production code assumes a table created with `CREATE TABLE orders (id TEXT PRIMARY KEY, customer_id TEXT NOT NULL, total_paise BIGINT NOT NULL, status TEXT NOT NULL)`; we do not run it here.\n\nFirst, a small exception class. JDBC methods throw `SQLException`, which Java forces every caller to catch or declare. If it escaped, every service would know about SQL again. So the repository wraps it in its own exception, keeping the original as the cause. TypeScript has no forced exceptions, but wrapping still hides the database library.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RepositoryException.java',
      caption: 'Storage failures, without the storage technology.',
      code: `public class RepositoryException extends RuntimeException {
    public RepositoryException(String message, Throwable cause) {
        super(message, cause);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'repositoryException.ts',
          code: `class RepositoryException extends Error {
  constructor(message: string, cause: unknown) {
    super(message, { cause });
    this.name = 'RepositoryException';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the repository itself. Each method turns one collection operation into one SQL statement. `toOrder` rebuilds an `Order` from a row, which is the “mapping” part of the job. `save` uses an upsert: insert a new row, or update the row that already has this ID. The `ON CONFLICT ... DO UPDATE` syntax works in PostgreSQL and SQLite. Other databases spell it differently, and that difference stays inside this class.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SqlOrderRepository.java',
      caption: 'A sketch of the database-backed repository. All the SQL lives here.',
      code: `import java.util.ArrayList;

public class SqlOrderRepository implements OrderRepository {
    private static final String COLUMNS = "id, customer_id, total_paise, status";

    private final DataSource dataSource;

    public SqlOrderRepository(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Override
    public Optional<Order> findById(String id) {
        String sql = "SELECT " + COLUMNS + " FROM orders WHERE id = ?";
        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, id);
            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next() ? Optional.of(toOrder(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new RepositoryException("Could not load order " + id, e);
        }
    }

    @Override
    public List<Order> findByCustomerId(String customerId) {
        String sql = "SELECT " + COLUMNS + " FROM orders WHERE customer_id = ? ORDER BY id";
        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, customerId);
            List<Order> result = new ArrayList<>();
            try (ResultSet rs = stmt.executeQuery()) {
                while (rs.next()) {
                    result.add(toOrder(rs));
                }
            }
            return result;
        } catch (SQLException e) {
            throw new RepositoryException("Could not load orders of " + customerId, e);
        }
    }

    @Override
    public void save(Order order) {
        String sql = """
                INSERT INTO orders (id, customer_id, total_paise, status) VALUES (?, ?, ?, ?)
                ON CONFLICT (id) DO UPDATE SET status = excluded.status
                """;
        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, order.getId());
            stmt.setString(2, order.getCustomerId());
            stmt.setLong(3, order.getTotalPaise());
            stmt.setString(4, order.getStatus().name());
            stmt.executeUpdate();
        } catch (SQLException e) {
            throw new RepositoryException("Could not save order " + order.getId(), e);
        }
    }

    private static Order toOrder(ResultSet rs) throws SQLException {
        return new Order(
                rs.getString("id"),
                rs.getString("customer_id"),
                rs.getLong("total_paise"),
                OrderStatus.valueOf(rs.getString("status")));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'sqlOrderRepository.ts',
          code: `import { DatabaseSync } from 'node:sqlite';

class SqlOrderRepository implements OrderRepository {
  private static readonly COLUMNS = 'id, customer_id, total_paise, status';

  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  findById(id: string): Order | null {
    const sql = \`SELECT \${SqlOrderRepository.COLUMNS} FROM orders WHERE id = ?\`;
    try {
      const row = this.db.prepare(sql).get(id);
      return row === undefined ? null : SqlOrderRepository.toOrder(row);
    } catch (e) {
      throw new RepositoryException(\`Could not load order \${id}\`, e);
    }
  }

  findByCustomerId(customerId: string): Order[] {
    const sql = \`SELECT \${SqlOrderRepository.COLUMNS} FROM orders WHERE customer_id = ? ORDER BY id\`;
    try {
      return this.db.prepare(sql).all(customerId).map((row) => SqlOrderRepository.toOrder(row));
    } catch (e) {
      throw new RepositoryException(\`Could not load orders of \${customerId}\`, e);
    }
  }

  save(order: Order): void {
    const sql = \`
      INSERT INTO orders (id, customer_id, total_paise, status) VALUES (?, ?, ?, ?)
      ON CONFLICT (id) DO UPDATE SET status = excluded.status\`;
    try {
      this.db.prepare(sql).run(order.getId(), order.getCustomerId(), order.getTotalPaise(), order.getStatus());
    } catch (e) {
      throw new RepositoryException(\`Could not save order \${order.getId()}\`, e);
    }
  }

  private static toOrder(row: Record<string, unknown>): Order {
    return new Order(String(row.id), String(row.customer_id), Number(row.total_paise), String(row.status) as OrderStatus);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The upsert updates only `status`, the only field of `Order` that can change. Every `SQLException` leaves wrapped as a `RepositoryException`.\n\nNow the switch itself. In the startup code, `new InMemoryOrderRepository()` becomes `new SqlOrderRepository(dataSource)`. That is the whole change.',
    },
    {
      kind: 'table',
      caption: 'What changed on switch day.',
      columns: ['Code', 'On switch day'],
      rows: [
        ['`Order` and its cancel rule', 'Untouched'],
        ['`OrderService`', 'Untouched'],
        ['The tests for the cancel rule', 'Untouched: they still run on the in-memory repository, in milliseconds'],
        ['`RepositoryException`, `SqlOrderRepository`', 'New: all the SQL lives here'],
        ['The startup code', 'One line: which repository to create'],
      ],
    },
    {
      kind: 'think',
      question: 'The in-memory repository stores the very same `Order` object it was given. Suppose a new feature changes an order’s status but forgets to call `save`. What happens in the tests, and what happens after switch day?',
      answer: 'The tests pass. The map holds a reference to the same object, so the change is visible without `save`. In production the SQL repository writes only when `save` is called, so the change is silently lost. Two habits prevent this. Always call `save` after changing an object, even when the in-memory version does not need it. And make the in-memory repository behave like a database by storing and returning copies. Then also run a few tests against the real SQL repository, so the two implementations cannot drift apart.',
    },
    {
      kind: 'text',
      text: '**Storage became a plug-in. Moving to a real database added storage classes and changed one line of startup code. Business code did not change at all.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Spring Data writes the class for you',
      text: 'Spring Data, a widely used Java library, is built around this pattern. Its central interface is `Repository<T, ID>`, generic over the domain class and its ID type, much like the `Repository<T, ID>` in [Generics](lesson:generics). `CrudRepository<T, ID>` adds `save`, `findById` (returning an `Optional`), `findAll`, `count`, `delete` and `existsById`.\n\nYou declare an interface such as `interface OrderRepository extends CrudRepository<Order, String>` and do not write the implementation. For each interface it finds, Spring Data creates a proxy object that handles the calls. It can even derive queries from method names: in `findByCustomerId`, the part after `By` becomes the condition on the `customerId` property.',
    },
    { kind: 'heading', text: 'Unit of Work: saving several changes together' },
    {
      kind: 'text',
      text: 'Placing one order often changes several things. The checkout creates a new order, takes money from the customer’s wallet and deletes the cart. If the app saves each one separately and crashes after the second, Ravi has paid for an order that was never created.\n\nThose writes must happen inside one database transaction: a group of writes that succeed together or fail together (see [Transactions and ACID](lesson:system-design/transactions-and-acid)). A **Unit of Work** is the pattern that collects them. Fowler’s catalog describes it as an object that keeps a list of the objects a business transaction affected, then coordinates writing out the changes.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A unit of work collects changes, then writes them in one transaction',
        width: 800,
        height: 330,
        nodes: [uCode, uUow, uDb],
        edges: [
          { id: 'c-u', from: 'code', to: 'uow' },
          { id: 'u-d', from: 'uow', to: 'db' },
        ],
        steps: [
          {
            title: 'One checkout, three changes',
            caption: 'Ravi checks out a ₹250 order and pays from his wallet. The checkout creates an order, lowers the wallet balance and deletes the cart. It starts a unit of work to track them.',
            focus: ['code', 'uow'],
            inspect: [{ label: 'uow', content: 'new:     []\nchanged: []\nremoved: []', language: 'text' }],
          },
          {
            title: 'Register the new order',
            caption: 'The checkout tells the unit of work about the new order. Nothing is written yet.',
            focus: ['code', 'uow'],
            activeEdges: ['c-u'],
            packets: [{ path: ['code', 'uow'], label: 'registerNew' }],
            inspect: [{ label: 'uow', content: 'new:     [Order A-1003]\nchanged: []\nremoved: []', language: 'text' }],
          },
          {
            title: 'Register the changed wallet',
            caption: 'The wallet’s balance went down from ₹600 to ₹350. The unit of work adds it to the “changed” list.',
            focus: ['code', 'uow'],
            activeEdges: ['c-u'],
            packets: [{ path: ['code', 'uow'], label: 'registerDirty' }],
            inspect: [{ label: 'uow', content: 'new:     [Order A-1003]\nchanged: [Wallet C-1]\nremoved: []', language: 'text' }],
          },
          {
            title: 'Register the removed cart',
            caption: 'The cart is no longer needed. It goes on the “removed” list.',
            focus: ['code', 'uow'],
            activeEdges: ['c-u'],
            packets: [{ path: ['code', 'uow'], label: 'registerRemoved' }],
            inspect: [{ label: 'uow', content: 'new:     [Order A-1003]\nchanged: [Wallet C-1]\nremoved: [Cart C-1]', language: 'text' }],
          },
          {
            title: 'Commit',
            caption: 'The business work is done, so the checkout calls `commit()`. Only now does the unit of work talk to the database.',
            focus: ['code', 'uow'],
            activeEdges: ['c-u'],
            packets: [{ path: ['code', 'uow'], label: 'commit()' }],
          },
          {
            title: 'All writes in one transaction',
            caption: 'The unit of work opens a transaction and sends one write per tracked object, using each object’s repository or mapping code.',
            focus: ['uow', 'db'],
            activeEdges: ['u-d'],
            nodeState: { db: { tone: 'busy', badge: 'in transaction' } },
            packets: [{ path: ['uow', 'db'], label: 'BEGIN + 3 writes', tone: 'data' }],
            inspect: [
              {
                label: 'SQL sent',
                content: "BEGIN;\nINSERT INTO orders (id, customer_id, total_paise, status)\n  VALUES ('A-1003', 'C-1', 25000, 'PLACED');\nUPDATE wallets SET balance_paise = 35000\n  WHERE customer_id = 'C-1';\nDELETE FROM carts WHERE customer_id = 'C-1';",
              },
            ],
          },
          {
            title: 'Commit, or roll back',
            caption: 'If all three writes succeed, the transaction commits and all changes become visible at once. If any write fails, the unit of work rolls back, and none of them happened.',
            focus: ['uow', 'db'],
            activeEdges: ['u-d'],
            nodeState: { db: { tone: 'ok', badge: 'committed' } },
            packets: [{ path: ['uow', 'db'], label: 'COMMIT', tone: 'data' }],
            inspect: [{ label: 'SQL sent', content: 'COMMIT;' }],
          },
          {
            title: 'Done',
            caption: 'The unit of work clears its lists and reports success. The checkout never wrote a `BEGIN` or a `COMMIT` itself.',
            focus: ['code', 'uow'],
            activeEdges: ['c-u'],
            packets: [{ path: ['uow', 'code'], label: 'committed', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'That is the happy path. The transaction earns its place when a write fails halfway through the commit.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One write fails, so nothing is written',
        width: 800,
        height: 330,
        nodes: [uCode, uUow, uDb],
        edges: [
          { id: 'c-u', from: 'code', to: 'uow' },
          { id: 'u-d', from: 'uow', to: 'db' },
        ],
        steps: [
          {
            title: 'The same three changes, one commit',
            caption: 'Ravi’s checkout has registered the same three changes as before and calls `commit()`.',
            focus: ['code', 'uow'],
            activeEdges: ['c-u'],
            packets: [{ path: ['code', 'uow'], label: 'commit()' }],
            inspect: [{ label: 'uow', content: 'new:     [Order A-1003]\nchanged: [Wallet C-1]\nremoved: [Cart C-1]', language: 'text' }],
          },
          {
            title: 'The first write succeeds',
            caption: 'The unit of work opens a transaction and inserts the order. Until the commit, no one else can see that row.',
            focus: ['uow', 'db'],
            activeEdges: ['u-d'],
            nodeState: { db: { tone: 'busy', badge: 'in transaction' } },
            packets: [{ path: ['uow', 'db'], label: 'BEGIN + INSERT', tone: 'data' }],
            inspect: [{ label: 'SQL sent', content: "BEGIN;\nINSERT INTO orders (id, customer_id, total_paise, status)\n  VALUES ('A-1003', 'C-1', 25000, 'PLACED');" }],
          },
          {
            title: 'The wallet write fails',
            caption: 'The `UPDATE` on the wallet fails with a database error. Without a transaction, this is the moment Ravi would be left with an order and no payment record.',
            focus: ['uow', 'db'],
            activeEdges: ['u-d'],
            nodeState: { db: { tone: 'error', badge: 'write failed' } },
            packets: [
              { path: ['uow', 'db'], label: 'UPDATE wallets…', tone: 'data' },
              { path: ['db', 'uow'], label: 'error', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Roll back',
            caption: 'The unit of work sends `ROLLBACK`. The database undoes the order insert, as if it never happened.',
            focus: ['uow', 'db'],
            activeEdges: ['u-d'],
            nodeState: { db: { tone: 'ok', badge: 'rolled back' } },
            packets: [{ path: ['uow', 'db'], label: 'ROLLBACK', tone: 'data' }],
            inspect: [{ label: 'SQL sent', content: 'ROLLBACK;' }],
          },
          {
            title: 'Nothing changed, and the checkout knows',
            caption: 'The checkout gets an error instead of a half-finished order. Every table is exactly as it was, so the checkout can tell Ravi to try again.',
            focus: ['code', 'uow'],
            activeEdges: ['c-u'],
            nodeState: { code: { tone: 'warn', badge: 'try again' } },
            packets: [{ path: ['uow', 'code'], label: 'commit failed', tone: 'error' }],
            inspect: [{ label: 'Database after', content: 'orders:  no A-1003\nwallets: C-1 balance still 60000 paise (₹600)\ncarts:   C-1 still there', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A unit of work also avoids needless writes: an object that was loaded but never changed is not written back at all. Repositories and the unit of work fit together naturally. Repositories find and add objects, and the unit of work decides when and how the changes reach the database.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Hibernate, a widely used Java persistence library, describes its `Session` as "A single-threaded, short-lived object conceptually modeling a "Unit of Work"", citing Fowler’s book. In Jakarta Persistence (JPA), the standard Java persistence API, the same role is played by the `EntityManager`. Code changes the objects it loaded, and Hibernate works out which `INSERT`, `UPDATE` and `DELETE` statements to send when it flushes the session to the database.',
    },
    { kind: 'heading', text: 'Repository or DAO?' },
    {
      kind: 'text',
      text: 'You will also meet the **Data Access Object** (DAO). A DAO is a class that wraps the queries for one table or data source. The two ideas overlap, and many teams use the names loosely: Spring’s documentation describes its `@Repository` annotation as marking "a repository (also known as Data Access Object or DAO)". When people do draw a line, it is this one.',
    },
    {
      kind: 'table',
      columns: ['', 'Repository', 'DAO (as usually meant)'],
      rows: [
        ['Speaks the language of', 'The business: `findByCustomerId`, `save(order)`', 'The storage: `insertRow`, `updateStatus`, `selectByColumn`'],
        ['One per', 'Aggregate root, such as `Order` with its items', 'Table or data source, such as `orders`, `order_items`'],
        ['Returns', 'Complete domain objects, ready to use', 'Rows or simple data objects that mirror the table'],
        ['Lives with', 'Business code owns the interface; storage implements it', 'The data access code'],
      ],
    },
    { kind: 'heading', text: 'Pitfalls and when not to use it' },
    {
      kind: 'list',
      items: [
        '**Leaking the database through the interface.** A method like `findBySql(String sql)` or one that returns a JDBC `ResultSet` puts storage details back into business code. Keep the interface in business terms.',
        '**A repository per table.** `OrderItemRepository` invites code to change items without going through their order, which breaks the order’s rules. Load and save the whole aggregate through its root.',
        '**A generic interface that hides nothing.** A `Repository<T, ID>` with only `findAll` forces callers to filter in memory, loading every order to find three. Add specific query methods such as `findByCustomerId` and let the implementation use an index.',
        '**Reports and screens that join many tables.** Loading full domain objects to fill a dashboard is slow. Read-only queries for reports can bypass repositories and query the database directly. Separating reads from writes this way is the idea behind [CQRS](lesson:system-design/event-sourcing-and-cqrs).',
        '**Small scripts and simple CRUD apps.** If a program only copies form fields into a table and back, with no rules in between, a repository layer is extra code with little benefit.',
      ],
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '**[Facade](lesson:facade).** A repository is a facade over the storage library: one small interface in front of connections, statements and results.',
        '**[Adapter](lesson:adapter).** `SqlOrderRepository` adapts a database API to the `OrderRepository` interface the business code expects.',
        '**[Layered architecture](lesson:layered-architecture-and-mvc).** The next lesson places repositories in their own layer, below the services that use them.',
        '**[Dependency inversion](lesson:dependency-inversion).** The business code owns the interface, and the storage code depends on it, not the other way round.',
      ],
    },
  ],
  takeaways: [
    'A **repository** gives business code a collection-like interface (`findById`, `findByCustomerId`, `save`) and hides how objects are stored: the library’s front desk.',
    'All SQL for one kind of object lives in one class. Business rules move into services and domain objects, where they are easy to read and test.',
    'Business code owns the interface. An in-memory version lets you build and test before the database exists; switching to SQL changes one startup line, never business code.',
    'Following Evans, create repositories for aggregate roots such as `Order`, not for every table.',
    'A **Unit of Work** tracks new, changed and removed objects during a business transaction and writes them all in one database transaction. Hibernate’s `Session` and JPA’s `EntityManager` play this role.',
  ],
  explainIt:
    'A repository sits between business code and storage and makes stored objects look like an in-memory collection. For a food delivery app I would define an `OrderRepository` interface with `findById`, `findByCustomerId` and `save`, written in business terms with no SQL in it. `OrderService` depends only on that interface, and the cancel rule lives in `Order` itself. An in-memory repository backed by a map lets the team build and test before the database exists. When it does, a SQL repository holds all the queries, and switching is one line in the startup code. Following Evans’s Domain-Driven Design, I create one repository per aggregate root. When one action changes several objects, a Unit of Work writes them in a single transaction, as Hibernate’s `Session` does.',
  references: [
    {
      title: 'Repository',
      url: 'https://martinfowler.com/eaaCatalog/repository.html',
      source: 'Patterns of Enterprise Application Architecture catalog (Edward Hieatt and Rob Mee)',
      note: 'The original catalog entry: a collection-like interface between the domain and data mapping.',
    },
    {
      title: 'Unit of Work',
      url: 'https://martinfowler.com/eaaCatalog/unitOfWork.html',
      source: 'Martin Fowler, Patterns of Enterprise Application Architecture catalog',
      note: 'Tracking new, changed and removed objects and writing them out together.',
    },
    {
      title: 'Working with Spring Data Repositories: Core concepts',
      url: 'https://docs.spring.io/spring-data/commons/reference/repositories/core-concepts.html',
      source: 'Spring Data reference documentation',
      note: 'The `Repository` and `CrudRepository` interfaces that many Java applications use every day.',
    },
    {
      title: 'Defining Query Methods',
      url: 'https://docs.spring.io/spring-data/commons/reference/repositories/query-methods-details.html',
      source: 'Spring Data reference documentation',
      note: 'How Spring Data turns method names like `findByLastname` into queries.',
    },
    {
      title: 'Hibernate ORM User Guide: Architecture',
      url: 'https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html',
      source: 'Hibernate documentation',
      note: 'Describes the `Session` as a Unit of Work and its relation to JPA’s `EntityManager`.',
    },
  ],
});
