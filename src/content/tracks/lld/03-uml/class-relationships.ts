import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the order, its customer and its lines ---------- */

const customerBox: DiagramNode = {
  id: 'customer',
  label: 'Customer',
  kind: 'class',
  x: 130,
  y: 110,
  members: ['- name: String', '---', '+ getName(): String'],
  info: '**Customer**: a person who orders food, such as Asha. Over the months, many orders can point to the same customer.',
};

const orderCustomerOnly: DiagramNode = {
  id: 'order-a',
  label: 'Order',
  kind: 'class',
  x: 470,
  y: 110,
  members: ['- customer: Customer', '---', '+ getCustomer(): Customer'],
  info: '**Order**, showing only the part that matters for now: the field that points to the customer who placed it.',
};

const orderFull: DiagramNode = {
  id: 'order-b',
  label: 'Order',
  kind: 'class',
  x: 470,
  y: 110,
  members: ['- customer: Customer', '- items: List<OrderItem>', '---', '+ addItem(menuItem: MenuItem, quantity: int): void', '+ totalPaise(): long'],
  hidden: true,
  info: '**Order** with its lines. It builds each `OrderItem` inside `addItem`, so the lines belong to it alone.',
};

const orderItemBox: DiagramNode = {
  id: 'item',
  label: 'OrderItem',
  kind: 'class',
  x: 470,
  y: 340,
  members: ['- menuItem: MenuItem', '- quantity: int', '---', '+ subtotalPaise(): long'],
  hidden: true,
  info: '**OrderItem**: one line of one bill, such as "2 x Masala Dosa". Outside its order, it means nothing.',
};

const menuItemBox: DiagramNode = {
  id: 'menu',
  label: 'MenuItem',
  kind: 'class',
  x: 130,
  y: 340,
  members: ['- name: String', '- pricePaise: long', '---', '+ getPricePaise(): long'],
  hidden: true,
  info: '**MenuItem**: one dish on the menu, such as a ₹90 masala dosa. It’s there before anyone orders it and after every bill is gone.',
};

/* ---------- Diagram 2: the same list, two diamonds ---------- */

const agOrder: DiagramNode = {
  id: 'ag-order',
  label: 'Order',
  kind: 'class',
  x: 205,
  y: 100,
  members: ['- items: List<OrderItem>', '---', '+ addItem(menuItem: MenuItem, quantity: int): void'],
  info: '**Order**, trimmed to its list of lines and the one method that fills it. `addItem` creates each `OrderItem` itself.',
};

const agItem: DiagramNode = {
  id: 'ag-item',
  label: 'OrderItem',
  kind: 'class',
  x: 205,
  y: 330,
  members: ['- menuItem: MenuItem', '- quantity: int'],
  hidden: true,
  info: '**OrderItem**: one line of one bill. It is made by its order and sits on no other.',
};

const agZone: DiagramNode = {
  id: 'ag-zone',
  label: 'DeliveryZone',
  kind: 'class',
  x: 605,
  y: 100,
  members: ['- partners: List<DeliveryPartner>', '---', '+ add(partner: DeliveryPartner): void', '+ remove(partner: DeliveryPartner): void'],
  info: '**DeliveryZone**: a list of partners, filled with `add` and emptied with `remove`. It never creates a partner.',
};

const agPartner: DiagramNode = {
  id: 'ag-partner',
  label: 'DeliveryPartner',
  kind: 'class',
  x: 605,
  y: 330,
  members: ['- name: String', '---', '+ getName(): String'],
  hidden: true,
  info: '**DeliveryPartner**: a person who signs up on his own, such as Ravi. Zones list him; they don’t make him.',
};

/* ---------- Diagram 3: who lives and dies with whom (objects) ---------- */

const orderObj: DiagramNode = {
  id: 'order',
  label: 'order: Order',
  kind: 'object',
  x: 190,
  y: 80,
  w: 150,
  info: 'Asha’s order. It built both of its lines inside `addItem`.',
};

const line1: DiagramNode = {
  id: 'line1',
  label: 'line1: OrderItem',
  kind: 'object',
  x: 100,
  y: 240,
  w: 170,
  info: 'The first line of the bill: 2 x Masala Dosa, ₹180. Only the order points to it.',
};

const line2: DiagramNode = {
  id: 'line2',
  label: 'line2: OrderItem',
  kind: 'object',
  x: 290,
  y: 240,
  w: 170,
  info: 'The second line: 1 x Filter Coffee, ₹40. Only the order points to it.',
};

const indiranagarObj: DiagramNode = {
  id: 'indiranagar',
  label: 'indiranagar: DeliveryZone',
  kind: 'object',
  x: 600,
  y: 80,
  w: 240,
  info: 'The Indiranagar zone: the partners who deliver in that part of Bengaluru right now.',
};

const raviObj: DiagramNode = {
  id: 'ravi',
  label: 'ravi: DeliveryPartner',
  kind: 'object',
  x: 600,
  y: 240,
  w: 215,
  info: 'Ravi, a delivery partner. He was created when he signed up, long before any zone listed him.',
};

const koramangalaObj: DiagramNode = {
  id: 'koramangala',
  label: 'koramangala: DeliveryZone',
  kind: 'object',
  x: 600,
  y: 380,
  w: 240,
  hidden: true,
  info: 'A second zone. Ravi lives near the border, so he delivers here too.',
};

/* ---------- Diagram 4: dependency, realization and generalization ---------- */

const payOrder: DiagramNode = {
  id: 'p-order',
  label: 'Order',
  kind: 'class',
  x: 190,
  y: 90,
  members: ['- customer: Customer', '---', '+ pay(method: PaymentMethod): boolean'],
  info: '**Order**, trimmed to its `pay` method. It takes a payment method as a parameter and doesn’t store it.',
};

const payMethod: DiagramNode = {
  id: 'p-method',
  label: 'PaymentMethod',
  kind: 'class',
  stereotype: 'interface',
  x: 190,
  y: 250,
  members: ['+ pay(amountPaise: long): boolean'],
  hidden: true,
  info: '**PaymentMethod**: the interface every way of paying provides, from [Abstraction and interfaces](lesson:abstraction-and-interfaces).',
};

const payCard: DiagramNode = {
  id: 'p-card',
  label: 'CardPayment',
  kind: 'class',
  x: 190,
  y: 390,
  members: ['- cardNumber: String', '---', '+ pay(amountPaise: long): boolean'],
  hidden: true,
  info: '**CardPayment**: one class that provides the `pay` method the interface promises.',
};

const sender: DiagramNode = {
  id: 'sender',
  label: 'NotificationSender',
  kind: 'class',
  stereotype: 'abstract',
  x: 590,
  y: 110,
  members: ['- sentCount: int', '---', '+ send(to: String, text: String): void', '# abstract deliver(to: String, text: String): void'],
  hidden: true,
  info: '**NotificationSender**: the abstract class from [Reading class diagrams](lesson:reading-class-diagrams). It counts messages and leaves `deliver` to its subclasses.',
};

const smsSender: DiagramNode = {
  id: 'sms',
  label: 'SmsSender',
  kind: 'class',
  x: 590,
  y: 360,
  members: ['- senderId: String', '---', '# deliver(to: String, text: String): void'],
  hidden: true,
  info: '**SmsSender**: a subclass that fills in `deliver` by sending a text message. It inherits `send` and the counter.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is 8:30 pm and Asha is ordering dinner on a food app: two masala dosas and a filter coffee. The app fills in her saved home address, so she doesn’t type it. The bill comes to ₹220, and she pays with a card she chooses not to save. Ten minutes later Ravi, a delivery partner, picks up the food. He delivers in two zones of the city, because he lives near the border between them.\n\nNow tear up that bill. The two lines on it, "2 x Masala Dosa" and "1 x Filter Coffee", go with it. On their own they mean nothing. Asha is still there, and so is her saved address, ready for tomorrow. The app used her card for one payment and kept nothing. And if one of Ravi’s zones closes next month, he simply keeps delivering in the other.\n\nFour things touched this one order, and each tie ends in a different way. Here’s the catch: in code, all four look alike, just a name and a type inside a class. Most people mix them up at first, so we’ll go slowly. A class diagram draws each tie with its own kind of line, and by the end you’ll pick the right line in about three seconds.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Association', meaning: 'One object remembers another for a long time, usually in a field. An order remembers who placed it.' },
        { term: 'Multiplicity', meaning: 'How many objects can sit at one end of a link, such as `1`, `0..1` or `0..*`.' },
        { term: 'Navigability', meaning: 'Which way code can follow a link. An order with a `customer` field can reach its customer.' },
        { term: 'Composition', meaning: 'A whole made of parts that belong to it alone and go when it goes, like a bill and its lines.' },
        { term: 'Aggregation', meaning: 'A whole that groups parts with lives of their own, like a delivery zone and its partners.' },
        { term: 'Dependency', meaning: 'One class uses another only for a moment, as a parameter or a local variable, and keeps nothing.' },
      ],
    },
    { kind: 'heading', text: 'Borrows, knows, groups, owns' },
    {
      kind: 'text',
      text: 'Let’s line up Asha’s evening by how tightly each thing is held, from the loosest grip to the tightest.',
    },
    {
      kind: 'table',
      caption: 'Four ties from one dinner order, loosest first.',
      columns: ['Tie', 'In Asha’s evening', 'UML name'],
      rows: [
        ['Borrows', 'The app uses her card for one payment, then lets go. It keeps nothing.', 'Dependency'],
        ['Knows', 'The app remembers her home address. Her flat was there long before the app, and it isn’t a part of the app.', 'Association'],
        ['Groups', 'A delivery zone lists Ravi. He’s in two zones, and when one closes he carries on in the other.', 'Aggregation'],
        ['Owns', 'The bill holds the line "2 x Masala Dosa". Tear up the bill and the line goes with it.', 'Composition'],
      ],
    },
    {
      kind: 'text',
      text: 'Now the test. Take two classes, call them A and B, and ask three questions in order. Stop as soon as one answer settles it.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Does A keep B after the method ends?** If not, A only borrowed B. That’s a **dependency**.',
        '**Is B a part of A,** the way lines are part of a bill, or partners part of a zone? If A keeps B but B isn’t a part of it, A just knows B. That’s an **association**.',
        '**Does B go when A goes?** If yes, and B belongs to this one A only, A owns B: **composition**. If B lives on, or sits in several wholes at once, A only groups B: **aggregation**.',
      ],
    },
    {
      kind: 'text',
      text: 'Say it once out loud: A borrows, knows, groups or owns B. Now let’s see each tie in code and in UML, starting with the two that every order has.',
    },
    { kind: 'heading', text: 'Association: the order knows its customer' },
    {
      kind: 'text',
      text: 'When Asha places her order, the order has to remember who placed it. The rider needs her name, and tomorrow the order must show up in her history. Does the order keep Asha after a method ends? Yes. Is she a part of the order? No: she was a customer long before this dinner. So the order simply knows her. That lasting link is an **association**, the same kind of tie as the app remembering her address.\n\nHere’s the customer. Notice what’s missing: no field for orders.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Customer.java',
      caption: 'The class at the far end of the link.',
      code: `public class Customer {
    private final String name;

    public Customer(String name) {
        this.name = name;
    }

    public String getName() {
        return name;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'customer.ts',
          code: `class Customer {
  private readonly name: string;

  constructor(name: string) {
    this.name = name;
  }

  getName(): string {
    return this.name;
  }
}`,
        },
      ],
    },
    { kind: 'heading', text: 'Composition: tear up the bill' },
    {
      kind: 'text',
      text: 'Pick up any restaurant bill. It’s made of lines: "2 x Masala Dosa ₹180", "1 x Filter Coffee ₹40". Each line was written for this bill and sits on no other. Tear up the bill, and the lines go too.\n\nIn the app, the bill is the `Order` and each line is an `OrderItem`. Run the test: the order keeps its lines, they’re parts of it, and they go when it goes. A whole made of parts like these is a **composition**.\n\nEach line names a dish, so we need dishes first. Prices are whole numbers of paise (100 paise make ₹1), so ₹90 is `9000`. [Classes and objects](lesson:classes-and-objects) explains why we avoid decimals for money.',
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
      text: 'The restaurant creates its dishes when it sets up the menu, long before anyone orders. Now one line of the bill: which dish, and how many.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderItem.java',
      caption: 'One line of a bill. It knows its dish.',
      code: `public class OrderItem {
    private final MenuItem menuItem;  // association: exactly 1 dish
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
  private readonly menuItem: MenuItem; // association: exactly 1 dish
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
      text: 'Two dosas come to `9000 * 2 = 18000` paise, or ₹180. Notice that the line only *knows* its dish. A dosa isn’t part of a line, and it stays on the menu after every bill is gone, so this is an association, not composition.\n\nNow the order itself. It holds both ties we’ve met: a customer it knows, and lines it owns. Watch where each one comes from.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'The order knows its customer and owns its lines.',
      code: `import java.util.ArrayList;
import java.util.List;

public class Order {
    private final Customer customer;                          // association: passed in
    private final List<OrderItem> items = new ArrayList<>();  // composition: created here

    public Order(Customer customer) {
        this.customer = customer;
    }

    public void addItem(MenuItem menuItem, int quantity) {
        items.add(new OrderItem(menuItem, quantity));         // the whole creates its part
    }

    public long totalPaise() {
        long total = 0;
        for (OrderItem item : items) {
            total += item.subtotalPaise();
        }
        return total;
    }

    public List<OrderItem> getItems() {
        return List.copyOf(items);
    }

    public Customer getCustomer() {
        return customer;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly customer: Customer;         // association: passed in
  private readonly items: OrderItem[] = [];    // composition: created here

  constructor(customer: Customer) {
    this.customer = customer;
  }

  addItem(menuItem: MenuItem, quantity: number): void {
    this.items.push(new OrderItem(menuItem, quantity)); // the whole creates its part
  }

  totalPaise(): number {
    let total = 0;
    for (const item of this.items) {
      total += item.subtotalPaise();
    }
    return total;
  }

  getItems(): readonly OrderItem[] {
    return [...this.items];
  }

  getCustomer(): Customer {
    return this.customer;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Compare the two fields. The customer arrives through the constructor: Asha already exists, and the order only keeps a way to reach her. The lines can only get in through `addItem`, and `addItem` calls `new OrderItem(...)` itself. `getItems` hands out a copy of the list, so no other code can add or remove a line behind the order’s back.\n\nHere’s the same class as a diagram, one line at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The order, its customer, its lines and the dishes',
        width: 800,
        height: 440,
        nodes: [customerBox, orderCustomerOnly, orderFull, orderItemBox, menuItemBox],
        edges: [
          { id: 'oc', from: 'order-a', to: 'customer', relation: 'association' },
          { id: 'oc-m', from: 'order-a', to: 'customer', relation: 'association', fromLabel: '0..*', toLabel: '1', hidden: true },
          { id: 'oc-b', from: 'order-b', to: 'customer', relation: 'association', fromLabel: '0..*', toLabel: '1', hidden: true },
          { id: 'oi', from: 'order-b', to: 'item', relation: 'composition', hidden: true },
          { id: 'oi-m', from: 'order-b', to: 'item', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'im', from: 'item', to: 'menu', relation: 'association', fromLabel: '0..*', toLabel: '1', hidden: true },
        ],
        steps: [
          {
            title: 'A field becomes a line',
            caption: '`Order` has a field of type `Customer`. In UML, that field becomes a solid line from `Order` to `Customer`, with an open arrowhead at the customer’s end. Read it as "an order knows a customer".',
            focus: ['order-a', 'customer'],
            activeEdges: ['oc'],
          },
          {
            title: 'How many at each end',
            caption: 'Each end gets a number, called a multiplicity. Read each one from the far side. One order has exactly `1` customer. One customer has `0..*` orders, meaning zero or more. Before her first dinner, Asha had none.',
            hide: ['oc'],
            show: ['oc-m'],
            focus: ['order-a', 'customer'],
            activeEdges: ['oc-m'],
            inspect: [{ label: 'Common multiplicities', content: '1      exactly one\n0..1   zero or one (optional)\n0..*   zero or more (also written *)\n1..*   one or more\n2..4   from two to four', language: 'text' }],
          },
          {
            title: 'Which way the link goes',
            caption: 'The arrowhead shows which way code can follow the link. An order can call `customer.getName()`. `Customer` has no field for its orders, so code can’t walk back from Asha to her orders.',
            focus: ['order-a', 'customer'],
            activeEdges: ['oc-m'],
            inspect: [{ label: 'What the line says in code', content: 'class Order    { Customer customer; }   // can reach\nclass Customer { /* no orders field */ } // cannot', language: 'text' }],
          },
          {
            title: 'A filled diamond: the order owns its lines',
            caption: 'Now the whole class. The order keeps a list of lines and builds each one itself. UML draws that as a solid line with a filled diamond. The diamond always sits on the side that does the holding: here, the `Order` end.',
            hide: ['order-a', 'oc-m'],
            show: ['order-b', 'oc-b', 'item', 'oi'],
            focus: ['order-b', 'item'],
            activeEdges: ['oi'],
          },
          {
            title: 'How many lines, how many bills',
            caption: 'One order has `0..*` lines: it starts empty and grows as Asha taps Add. Each line sits on exactly `1` order. That `1` is a rule, not a choice: UML says the number at a filled diamond can never go above 1.',
            hide: ['oi'],
            show: ['oi-m'],
            focus: ['order-b', 'item'],
            activeEdges: ['oi-m'],
          },
          {
            title: 'Each line knows one dish',
            caption: 'A line points to the `MenuItem` it is for. That’s a plain association, with an open arrowhead. The dish was on the menu before the order and stays after it. One dish can appear in `0..*` lines across all bills.',
            show: ['menu', 'im'],
            focus: ['item', 'menu'],
            activeEdges: ['im'],
          },
          {
            title: 'Read the diagram out loud',
            caption: 'Every line with its numbers becomes a sentence. If a restaurant owner would nod at each one, the design matches the business. If one sounds wrong, you found the mistake before writing more code.',
            focus: ['customer', 'order-b', 'item', 'menu'],
            activeEdges: ['oc-b', 'oi-m', 'im'],
            inspect: [
              {
                label: 'The diagram in words',
                content: 'Each order belongs to exactly one customer.\nA customer can have any number of orders.\nAn order is made of zero or more order items.\nEach order item is for exactly one menu item.\nA menu item can appear in any number of order items.',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A quick word on how the numbers are written. Multiplicity is a range, `lower..upper`, so `1..3` means one to three. A single number sets both ends, so `1` is short for `1..1`. A star means "no upper limit", and a star on its own is short for `0..*`. What if an end has no number at all? Don’t read it as "one". The UML specification is clear that a missing number tells you nothing: the author may simply have left it out.\n\nThe specification is also strict about the filled diamond. In its exact words, the whole "has responsibility for the existence and storage of the composed objects". Composition "requires a part object be included in at most one composite object at a time". And "if a composite object is deleted, all of its part instances that are objects are deleted with it." In bill terms: the bill looks after its lines, a line sits on one bill at a time, and the lines go when the bill goes.\n\nBut Java and TypeScript have no `delete` for objects, so how does a part "go"? The language cleans up an object by itself once nothing points to it any more. This is called **garbage collection**. So in code, composition means the whole creates its parts and nothing else keeps them. When the order goes, its lines go with it.',
    },
    { kind: 'heading', text: 'One way or both ways' },
    {
      kind: 'text',
      text: 'An order can reach Asha, but Asha can’t reach her orders. That’s a **unidirectional** association, and the single arrowhead says so. If `Customer` also kept a `List<Order>`, each class could reach the other: a **bidirectional** association, drawn with an open arrowhead at both ends.\n\nWatch out for one habit, though. Many real diagrams leave off both arrowheads and draw arrows only on one-way links, so there a plain line usually means "both ways". UML also has a small `x` at an end, meaning "you can’t go this way", but you’ll rarely see it.',
    },
    {
      kind: 'think',
      question: 'Should `Customer` keep a `List<Order>` so the app can show Asha her order history?',
      answer: 'Usually not. A two-way link means two fields that must always agree. Every new order has to update both the order and the customer, and forgetting one gives you a bug that’s hard to spot. The history screen can ask a separate class for "all orders of customer 42" instead, and the link stays one-way. Add the second direction only when code really walks that way often. Fewer directions mean fewer things to keep in sync.',
    },
    { kind: 'heading', text: 'Aggregation: a zone and its delivery partners' },
    {
      kind: 'text',
      text: 'Now Ravi. He signed up as a delivery partner months ago, with his own phone and his own bike. The app splits Bengaluru into delivery zones, and Ravi works in two of them, Indiranagar and Koramangala.\n\nA zone is a group of partners, so we have a whole and its parts again. But these parts have lives of their own. Ravi existed before any zone listed him, he sits in two zones at once, and when a zone closes he keeps working. A whole that only groups parts like these is an **aggregation**. UML draws it like composition, but with a hollow diamond at the whole.\n\nThe partner is an ordinary class with a name.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryPartner.java',
      caption: 'A person who signs up on his own.',
      code: `public class DeliveryPartner {
    private final String name;

    public DeliveryPartner(String name) {
        this.name = name;
    }

    public String getName() {
        return name;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deliveryPartner.ts',
          code: `class DeliveryPartner {
  private readonly name: string;

  constructor(name: string) {
    this.name = name;
  }

  getName(): string {
    return this.name;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The zone is where it gets interesting. Keep `Order` in mind as you read it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryZone.java',
      caption: 'A zone groups partners it didn’t create.',
      code: `public class DeliveryZone {
    private final String name;
    private final List<DeliveryPartner> partners = new ArrayList<>();  // aggregation

    public DeliveryZone(String name) {
        this.name = name;
    }

    public void add(DeliveryPartner partner) {
        partners.add(partner);     // an existing partner, created elsewhere
    }

    public void remove(DeliveryPartner partner) {
        partners.remove(partner);  // the partner lives on
    }

    public List<DeliveryPartner> getPartners() {
        return List.copyOf(partners);
    }

    public String getName() {
        return name;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deliveryZone.ts',
          code: `class DeliveryZone {
  private readonly name: string;
  private readonly partners: DeliveryPartner[] = []; // aggregation

  constructor(name: string) {
    this.name = name;
  }

  add(partner: DeliveryPartner): void {
    this.partners.push(partner); // an existing partner, created elsewhere
  }

  remove(partner: DeliveryPartner): void {
    const index = this.partners.indexOf(partner);
    if (index >= 0) {
      this.partners.splice(index, 1); // the partner lives on
    }
  }

  getPartners(): readonly DeliveryPartner[] {
    return [...this.partners];
  }

  getName(): string {
    return this.name;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Put it next to `Order` and the two look alike: both keep a private list. The difference is who makes the objects in it. The order calls `new OrderItem(...)` itself. The zone never creates a partner: `add` receives one who already exists, and `remove` lets him go unharmed. Whenever you’re unsure which of the two you’re looking at, find out who calls `new`.\n\nIn a class diagram, the difference is one small shape. Here are the two lists side by side.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same list, two diamonds',
        width: 800,
        height: 420,
        nodes: [agOrder, agItem, agZone, agPartner],
        edges: [
          { id: 'ag-oi', from: 'ag-order', to: 'ag-item', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'ag-zp', from: 'ag-zone', to: 'ag-partner', relation: 'aggregation', fromLabel: '0..*', toLabel: '0..*', hidden: true },
        ],
        steps: [
          {
            title: 'Two wholes, two lists',
            caption: 'In code, `Order` and `DeliveryZone` look alike: each keeps a private list. What tells them apart is who creates the objects in the list.',
            focus: ['ag-order', 'ag-zone'],
          },
          {
            title: 'A filled diamond: the order owns its lines',
            caption: '`addItem` calls `new OrderItem(...)` itself, and each line sits on exactly `1` order. That’s composition: a filled diamond at the `Order` end.',
            show: ['ag-item', 'ag-oi'],
            focus: ['ag-order', 'ag-item'],
            activeEdges: ['ag-oi'],
            inspect: [{ label: 'Inside Order.addItem', content: 'items.add(new OrderItem(menuItem, quantity));\n// the whole creates its part', language: 'java' }],
          },
          {
            title: 'A hollow diamond: the zone groups partners',
            caption: '`add` receives a partner who already exists, and `remove` lets him go unharmed. That’s aggregation: the same solid line, with a hollow diamond at the `DeliveryZone` end.',
            show: ['ag-partner', 'ag-zp'],
            focus: ['ag-zone', 'ag-partner'],
            activeEdges: ['ag-zp'],
            inspect: [{ label: 'Inside DeliveryZone.add', content: 'partners.add(partner);\n// an existing partner, created elsewhere', language: 'java' }],
          },
          {
            title: 'Many at both ends',
            caption: 'A zone lists `0..*` partners, and a partner can sit in `0..*` zones: Ravi is in two. A filled diamond could never allow that, because the number at its whole end is at most 1.',
            focus: ['ag-zone', 'ag-partner'],
            activeEdges: ['ag-zp'],
            inspect: [{ label: 'The zone line in words', content: 'A zone groups any number of partners.\nA partner can belong to any number of zones.', language: 'text' }],
          },
          {
            title: 'Find who calls new',
            caption: 'Same list, different diamond. The filled one says the whole makes its parts and takes them along when it goes. The hollow one says the parts have lives of their own.',
            focus: ['ag-order', 'ag-item', 'ag-zone', 'ag-partner'],
            activeEdges: ['ag-oi', 'ag-zp'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now watch real objects over time. On the left is Asha’s order with its two lines. On the right is Ravi with his zones. We’ll throw away one whole on each side and see who is left.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Which parts outlive their whole',
        width: 800,
        height: 430,
        nodes: [orderObj, line1, line2, indiranagarObj, raviObj, koramangalaObj],
        edges: [
          { id: 'o-l1', from: 'order', to: 'line1' },
          { id: 'o-l2', from: 'order', to: 'line2' },
          { id: 'i-r', from: 'indiranagar', to: 'ravi' },
          { id: 'k-r', from: 'koramangala', to: 'ravi', hidden: true },
        ],
        steps: [
          {
            title: 'Two wholes, each holding parts',
            caption: 'On the left, Asha’s order holds its two lines. On the right, the Indiranagar zone holds Ravi. Each arrow is a reference stored in a field. So far, the two sides look the same.',
            focus: ['order', 'line1', 'line2', 'indiranagar', 'ravi'],
          },
          {
            title: 'The order built its lines',
            caption: 'Both lines were made inside `order.addItem(...)` with `new OrderItem(...)`. No other object was given a reference to them. That’s composition: a filled diamond in a class diagram.',
            focus: ['order', 'line1', 'line2'],
            activeEdges: ['o-l1', 'o-l2'],
            inspect: [{ label: 'order (private fields)', content: 'customer = Asha\nitems    = [line1, line2]\n\nline1 = 2 x Masala Dosa\nline2 = 1 x Filter Coffee', language: 'text' }],
          },
          {
            title: 'The zone was handed Ravi',
            caption: 'Ravi was created when he signed up. Later, `indiranagar.add(ravi)` listed him. The zone stores a reference to an object that already existed. That’s aggregation: a hollow diamond at the zone’s end in a class diagram.',
            focus: ['indiranagar', 'ravi'],
            activeEdges: ['i-r'],
            inspect: [{ label: 'indiranagar (private fields)', content: 'name     = Indiranagar\npartners = [ravi]', language: 'text' }],
          },
          {
            title: 'Ravi joins a second zone',
            caption: '`koramangala.add(ravi)` lists him in a second zone. Aggregation is fine with that, so the zone end of a hollow diamond may read `0..*`. Composition isn’t: a line sits on one bill at a time.',
            show: ['koramangala', 'k-r'],
            focus: ['indiranagar', 'koramangala', 'ravi'],
            activeEdges: ['i-r', 'k-r'],
          },
          {
            title: 'The order is dropped',
            caption: 'Say the restaurant runs out of dosa batter and the order is cancelled. The app lets go of it, so nothing points to the order now. Its lines are still in memory, but the only thing that pointed to them was the order.',
            hide: ['order', 'o-l1', 'o-l2'],
            focus: ['line1', 'line2'],
            nodeState: { line1: { tone: 'warn', badge: 'unreachable' }, line2: { tone: 'warn', badge: 'unreachable' } },
          },
          {
            title: 'The lines go with it',
            caption: 'The garbage collector frees every object that nothing points to. The lines are cleaned up along with their order, exactly as composition says.',
            hide: ['line1', 'line2'],
            focus: ['indiranagar', 'koramangala', 'ravi'],
          },
          {
            title: 'A zone closes, Ravi stays',
            caption: 'The Koramangala zone closes, and its object is thrown away. Ravi is fine. Indiranagar still points to him, and he exists in his own right anyway. Parts of an aggregation outlive the group.',
            hide: ['koramangala', 'k-r'],
            focus: ['indiranagar', 'ravi'],
            activeEdges: ['i-r'],
            nodeState: { ravi: { tone: 'ok', badge: 'still here' } },
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Aggregation is loosely defined',
      text: 'An honest note before you rely on the hollow diamond. UML’s formal name for it is shared aggregation, and even the specification says the "precise semantics of shared aggregation varies by application area and modeler". It means different things to different people. Martin Fowler goes further and advises not using aggregation without explaining what you mean by it. Many teams draw a filled diamond when the part truly belongs to the whole, and a plain association otherwise. If you do draw a hollow diamond, add a few words saying what it means in your design.',
    },
    { kind: 'heading', text: 'Dependency: the card, used for one moment' },
    {
      kind: 'text',
      text: 'Back to the payment. Asha types in her card details, the app charges ₹220, and that’s it. She didn’t tick "Save this card", so nothing keeps the card. It’s like handing your card over at a shop counter and taking it straight back.\n\nRun the test: does the order keep the card after paying? No. Stop right there. Using another class only inside one method, and keeping nothing afterwards, is a **dependency**. It’s the loosest tie of the four.\n\nThe order shouldn’t care how Asha pays, so it talks to the `PaymentMethod` interface from [Abstraction and interfaces](lesson:abstraction-and-interfaces). Any class that implements it promises a `pay` method that takes an amount in paise.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentMethod.java',
      caption: 'Any way of paying.',
      code: `public interface PaymentMethod {
    boolean pay(long amountPaise);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paymentMethod.ts',
          code: `interface PaymentMethod {
  pay(amountPaise: number): boolean;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Paying by card keeps that promise. Ours only prints a line; a real app would call a payment gateway here.',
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
      text: 'Notice `implements`: that’s a relationship too, and we’ll draw it shortly. Now the order learns to pay. Look for what it doesn’t do: it never stores the payment method in a field.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'The final order: it borrows a payment method.',
      code: `import java.util.ArrayList;
import java.util.List;

public class Order {
    private final Customer customer;                          // association: passed in
    private final List<OrderItem> items = new ArrayList<>();  // composition: created here

    public Order(Customer customer) {
        this.customer = customer;
    }

    public void addItem(MenuItem menuItem, int quantity) {
        items.add(new OrderItem(menuItem, quantity));         // the whole creates its part
    }

    public long totalPaise() {
        long total = 0;
        for (OrderItem item : items) {
            total += item.subtotalPaise();
        }
        return total;
    }

    public List<OrderItem> getItems() {
        return List.copyOf(items);
    }

    public Customer getCustomer() {
        return customer;
    }

    public boolean pay(PaymentMethod method) {                // dependency: used, not kept
        return method.pay(totalPaise());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly customer: Customer;         // association: passed in
  private readonly items: OrderItem[] = [];    // composition: created here

  constructor(customer: Customer) {
    this.customer = customer;
  }

  addItem(menuItem: MenuItem, quantity: number): void {
    this.items.push(new OrderItem(menuItem, quantity)); // the whole creates its part
  }

  totalPaise(): number {
    let total = 0;
    for (const item of this.items) {
      total += item.subtotalPaise();
    }
    return total;
  }

  getItems(): readonly OrderItem[] {
    return [...this.items];
  }

  getCustomer(): Customer {
    return this.customer;
  }

  pay(method: PaymentMethod): boolean {       // dependency: used, not kept
    return method.pay(this.totalPaise());
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`pay` takes a payment method as a parameter, calls it once with the total and returns. When `pay` ends, the order holds nothing that points to the card. Next week Asha can pay with UPI, and `Order` won’t notice the difference. A parameter that’s used and dropped is the code shape of a dependency.\n\nTime to replay Asha’s whole evening in one run.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'All four ties in one run.',
      code: `MenuItem dosa = new MenuItem("Masala Dosa", 9000);    // on the menu already
MenuItem coffee = new MenuItem("Filter Coffee", 4000);
Customer asha = new Customer("Asha");

Order order = new Order(asha);       // association: the order knows Asha
order.addItem(dosa, 2);              // composition: the order builds its lines
order.addItem(coffee, 1);
System.out.println(order.getCustomer().getName() + " owes " + order.totalPaise() + " paise");
// Asha owes 22000 paise
order.pay(new CardPayment("4242424242424242"));  // dependency: used once
// Charged 22000 paise to card ending 4242

DeliveryPartner ravi = new DeliveryPartner("Ravi");
DeliveryZone indiranagar = new DeliveryZone("Indiranagar");
DeliveryZone koramangala = new DeliveryZone("Koramangala");
indiranagar.add(ravi);               // aggregation: one partner, two zones
koramangala.add(ravi);
koramangala.remove(ravi);            // Koramangala closes and lets him go
System.out.println(ravi.getName() + " still delivers in " + indiranagar.getName());
// Ravi still delivers in Indiranagar`,
      alternatives: [
        {
          language: 'ts',
          code: `const dosa = new MenuItem('Masala Dosa', 9000);    // on the menu already
const coffee = new MenuItem('Filter Coffee', 4000);
const asha = new Customer('Asha');

const order = new Order(asha);       // association: the order knows Asha
order.addItem(dosa, 2);              // composition: the order builds its lines
order.addItem(coffee, 1);
console.log(\`\${order.getCustomer().getName()} owes \${order.totalPaise()} paise\`);
// Asha owes 22000 paise
order.pay(new CardPayment('4242424242424242'));  // dependency: used once
// Charged 22000 paise to card ending 4242

const ravi = new DeliveryPartner('Ravi');
const indiranagar = new DeliveryZone('Indiranagar');
const koramangala = new DeliveryZone('Koramangala');
indiranagar.add(ravi);               // aggregation: one partner, two zones
koramangala.add(ravi);
koramangala.remove(ravi);            // Koramangala closes and lets him go
console.log(\`\${ravi.getName()} still delivers in \${indiranagar.getName()}\`);
// Ravi still delivers in Indiranagar`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The dishes and Asha existed first. The order was handed Asha, but it built both lines itself, so the total is 2 × 9000 + 4000 = 22000 paise, or ₹220. The card was created right inside the call, used once, and dropped: nothing points to it afterwards. Ravi was created on his own, and both zones were given the same `ravi` object. When Koramangala let him go, Indiranagar still had him.',
    },
    {
      kind: 'think',
      question: 'Next week Asha ticks "Save this card". Is the card still a dependency?',
      answer: 'No. Now the app must keep the card after the payment ends, so `Customer` gets a field such as `savedCard: CardPayment`. The tie becomes an association from `Customer` to `CardPayment`. The card itself didn’t change at all. What changed is whether a reference survives after the method returns, which is exactly what the first question of the test asks. Real apps store a token from the payment gateway rather than the card number, but the shape of the design is the same.',
    },
    { kind: 'heading', text: 'The two triangles: realization and generalization' },
    {
      kind: 'text',
      text: 'Two more lines finish the set, and they aren’t about holding objects at all. They answer a different question: what kind of thing is this class? You’ve just met the first one, `CardPayment implements PaymentMethod`. UML calls that **realization**, because the class makes the interface’s promise real. The second is inheritance, such as an `SmsSender` that extends a `NotificationSender`. UML calls that **generalization**, and [Inheritance](lesson:inheritance) covers the code side.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Using, implementing and extending',
        width: 800,
        height: 460,
        nodes: [payOrder, payMethod, payCard, sender, smsSender],
        edges: [
          { id: 'dep', from: 'p-order', to: 'p-method', relation: 'dependency', hidden: true },
          { id: 'real', from: 'p-card', to: 'p-method', relation: 'implements', hidden: true },
          { id: 'gen', from: 'sms', to: 'sender', relation: 'inherits', hidden: true },
        ],
        steps: [
          {
            title: 'Order uses a payment method',
            caption: 'This is the dependency we just built. `pay(method: PaymentMethod)` takes a payment method, calls it once and forgets it. UML draws a dashed line with an open arrowhead, from the user to the thing it uses.',
            show: ['p-method', 'dep'],
            focus: ['p-order', 'p-method'],
            activeEdges: ['dep'],
          },
          {
            title: 'CardPayment realizes the interface',
            caption: '`CardPayment implements PaymentMethod`. UML draws realization as a dashed line with a hollow triangle at the interface. The class provides the `pay` method the interface promises.',
            show: ['p-card', 'real'],
            focus: ['p-card', 'p-method'],
            activeEdges: ['real'],
          },
          {
            title: 'SmsSender extends NotificationSender',
            caption: '`SmsSender extends NotificationSender`. UML draws generalization as a solid line with a hollow triangle at the superclass. Read it as "an SMS sender is a notification sender".',
            show: ['sender', 'sms', 'gen'],
            focus: ['sender', 'sms'],
            activeEdges: ['gen'],
          },
          {
            title: 'Solid or dashed triangle',
            caption: 'Both triangles point at the more general type. A solid line means the subclass inherits code and fields. A dashed line means the class only promises to provide the methods. Mixing them up is a common mistake in interviews.',
            focus: ['p-card', 'p-method', 'sender', 'sms'],
            activeEdges: ['real', 'gen'],
          },
          {
            title: 'The line that isn’t there',
            caption: 'There is no line from `Order` to `CardPayment`. `Order` depends only on the interface, so a new way to pay needs no change to `Order`. The missing line is part of the design.',
            focus: ['p-order', 'p-method', 'p-card', 'sender', 'sms'],
            activeEdges: ['dep', 'real', 'gen'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'All six side by side' },
    {
      kind: 'table',
      caption: 'From the loosest tie to the tightest, then the two triangles.',
      columns: ['Relationship', 'UML line', 'Read it as', 'Typical code'],
      rows: [
        ['Dependency', 'Dashed, open arrowhead at the used class', '"borrows for a moment"', 'A parameter, local variable or return type'],
        ['Association', 'Solid, open arrowhead at the class referred to', '"knows"', 'A field set from outside'],
        ['Aggregation', 'Solid, hollow diamond at the whole', '"groups"', 'A collection of existing objects, filled with `add`'],
        ['Composition', 'Solid, filled diamond at the whole', '"owns, is made of"', 'A collection the class fills with `new` and keeps private'],
        ['Generalization', 'Solid, hollow triangle at the superclass', '"is a"', '`class SmsSender extends NotificationSender`'],
        ['Realization', 'Dashed, hollow triangle at the interface', '"provides"', '`class CardPayment implements PaymentMethod`'],
      ],
    },
    {
      kind: 'think',
      question: 'A restaurant keeps a list of its dishes. Run the three-second test: composition or aggregation?',
      answer: 'The test lands on a question only the business can answer: does a dish go when the restaurant goes? If each dish belongs to one restaurant and is deleted when the restaurant leaves the app, yes: composition, with a filled diamond at `Restaurant`. If a chain shares one catalog of dishes across many branches, a dish lives apart from any single branch, so a plain association (or aggregation, with a note) fits. The code follows the decision: does `Restaurant` create its dishes, or is it handed existing ones?',
    },
  ],
  takeaways: [
    'Four ties, loosest to tightest: A borrows B (dependency), knows B (association), groups B (aggregation) or owns B (composition).',
    'The three-second test: Does A keep B after the method ends? Is B a part of A? Does B go when A goes?',
    'An association is a field that points to another object: a solid line with an open arrowhead, with multiplicities such as `1` and `0..*`. Read every line as a sentence and check it with the business.',
    'Composition (filled diamond) means the whole makes its parts, keeps them to itself and takes them along when it goes. Aggregation (hollow diamond) groups parts that live on their own, and its meaning is loose, so say what you mean.',
    'A dependency (dashed line, open arrowhead) is a parameter that is used and dropped. Keep it in a field and it becomes an association.',
    'Generalization (solid line, hollow triangle) is `extends`. Realization (dashed line, hollow triangle) is `implements`.',
  ],
  explainIt:
    'I look for four ties between classes, loosest first. A dependency means borrowing for a moment, like `Order.pay(PaymentMethod)`: a dashed line with an open arrowhead. An association keeps a reference in a field, like an order that knows its customer: a solid line with an open arrowhead, plus multiplicities such as `1` and `0..*`. Aggregation, a hollow diamond, groups parts that live on their own, like a zone’s delivery partners; its meaning is loose, so I explain it. Composition, a filled diamond, means parts that belong to one whole and go with it, like an order’s items. To choose, I ask: does A keep B, is B part of A, and does B go with A? Generalization and realization both use a hollow triangle: solid for `extends`, dashed for `implements`.',
  references: [
    {
      title: 'About the Unified Modeling Language Specification Version 2.5.1',
      url: 'https://www.omg.org/spec/UML/2.5.1/',
      source: 'Object Management Group (OMG)',
      note: 'The standard. Clause 11.5 defines associations, multiplicity, navigability, aggregation and composition. Formal and long.',
    },
    {
      title: 'Aggregation And Composition',
      url: 'https://martinfowler.com/bliki/AggregationAndComposition.html',
      source: 'Martin Fowler',
      note: 'A short page on why composition has a clear meaning and aggregation does not.',
    },
    {
      title: 'UML As Sketch',
      url: 'https://martinfowler.com/bliki/UmlAsSketch.html',
      source: 'Martin Fowler',
      note: 'Why most teams draw only the relationships that matter for the discussion at hand.',
    },
  ],
});
