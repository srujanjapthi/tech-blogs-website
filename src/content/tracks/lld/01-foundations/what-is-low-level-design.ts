import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: zooming in from system design ---------- */

const zApp: DiagramNode = {
  id: 'app',
  label: 'Mobile app',
  sublabel: 'the client',
  kind: 'mobile',
  x: 110,
  y: 70,
  w: 140,
  info: 'The food delivery app on Asha’s phone. It sends requests such as "place this order" to the server.',
};

const zServer: DiagramNode = {
  id: 'server',
  label: 'App server',
  sublabel: 'runs your code',
  kind: 'server',
  x: 400,
  y: 70,
  w: 150,
  info: 'The program that receives requests and runs the application code. System design treats it as one box. Low-level design opens the box.',
};

const zDb: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'stores orders',
  kind: 'database',
  x: 690,
  y: 70,
  w: 140,
  info: 'Stores menus, orders and customers permanently, so nothing is lost when the server restarts.',
};

/** Class boxes with only a name: in this first diagram we only see that classes live inside the server. */
const nameOnly = (id: string, label: string, x: number, y: number, info: string): DiagramNode => ({
  id,
  label,
  kind: 'class',
  x,
  y,
  members: [],
  hidden: true,
  info,
});

const zClasses: DiagramNode[] = [
  nameOnly('z-order', 'Order', 250, 230, 'Keeps the dishes a customer picked and works out the total.'),
  nameOnly('z-item', 'OrderItem', 400, 230, 'One line of an order: a dish and how many of it.'),
  nameOnly('z-menu', 'MenuItem', 550, 230, 'One dish on a restaurant’s menu, with its name and price.'),
  nameOnly('z-card', 'CardPayment', 250, 310, 'Takes a payment from a card.'),
  nameOnly('z-sms', 'SmsSender', 400, 310, 'Sends a text message to the customer’s phone.'),
];

/* ---------- Diagram 2: from a feature request to classes ---------- */

const fRequest: DiagramNode = {
  id: 'request',
  label: 'Feature request',
  sublabel: 'what users need',
  kind: 'file',
  x: 105,
  y: 220,
  w: 170,
  info: 'The starting point of every design: a short description of what users need, written by a product manager or by you.',
};

const fOrder: DiagramNode = {
  id: 'order',
  label: 'Order',
  kind: 'class',
  x: 360,
  y: 110,
  members: ['items', '---', 'addItem(menuItem, quantity)', 'totalPaise()'],
  hidden: true,
  info: '**Order** keeps the list of items a customer picked and adds up the total. It does not know how payment or messages work.',
};

const fItem: DiagramNode = {
  id: 'item',
  label: 'OrderItem',
  kind: 'class',
  x: 360,
  y: 330,
  members: ['menuItem', 'quantity', '---', 'subtotalPaise()'],
  hidden: true,
  info: '**OrderItem** is one line of an order, such as "2 × Masala Dosa". It knows its own subtotal.',
};

const fMenu: DiagramNode = {
  id: 'menu',
  label: 'MenuItem',
  kind: 'class',
  x: 660,
  y: 330,
  members: ['name', 'pricePaise', '---', 'getPricePaise()'],
  hidden: true,
  info: '**MenuItem** is one dish on a menu. Its price is a whole number of paise: 9000 means ₹90.',
};

const fCard: DiagramNode = {
  id: 'card',
  label: 'CardPayment',
  kind: 'class',
  x: 660,
  y: 95,
  members: ['cardNumber', '---', 'pay(amountPaise)'],
  hidden: true,
  info: '**CardPayment** takes money from a card, like the cashier at the stall. Here it only prints a line. A real one would call a payment provider.',
};

const fSms: DiagramNode = {
  id: 'sms',
  label: 'SmsSender',
  kind: 'class',
  x: 660,
  y: 215,
  members: ['send(phone, text)'],
  hidden: true,
  info: '**SmsSender** sends a text message. Here it only prints a line. A real one would call an SMS provider.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Arjun has built a small food delivery app for the restaurants near his college. The first version took one evening. A customer picks dishes from a menu, pays by card, and gets an SMS when the order is placed. Arjun wrote all of it as one function, and it worked.\n\nHere is that function, trimmed to its bones. It looks up each dish’s price, adds up the total, charges the card and sends the message.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderScript.java',
      caption: 'Arjun’s first version: one function does every job. In Java every function lives inside a class, and `static` lets it be called like a plain function. The next lesson explains both.',
      code: `import java.util.Map;

public class OrderScript {
    // Prices in paise: 9000 means ₹90.
    static final Map<String, Long> MENU = Map.of("Masala Dosa", 9000L, "Filter Coffee", 4000L);

    static void placeOrder(String phone, String cardNumber, Map<String, Integer> quantities) {
        long totalPaise = 0;
        for (var entry : quantities.entrySet()) {
            totalPaise += MENU.get(entry.getKey()) * entry.getValue();
        }
        String last4 = cardNumber.substring(cardNumber.length() - 4);
        System.out.println("Charging " + totalPaise + " paise to card ending " + last4);
        System.out.println("SMS to " + phone + ": Your order is placed.");
    }

    public static void main(String[] args) {
        placeOrder("98765 43210", "4242424242424242", Map.of("Masala Dosa", 2, "Filter Coffee", 1));
        // Charging 22000 paise to card ending 4242
        // SMS to 98765 43210: Your order is placed.
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderScript.ts',
          code: `// Prices in paise: 9000 means ₹90.
const MENU = new Map<string, number>([
  ['Masala Dosa', 9000],
  ['Filter Coffee', 4000],
]);

function placeOrder(phone: string, cardNumber: string, quantities: Map<string, number>): void {
  let totalPaise = 0;
  for (const [name, quantity] of quantities) {
    totalPaise += MENU.get(name)! * quantity;
  }
  const last4 = cardNumber.slice(-4);
  console.log(\`Charging \${totalPaise} paise to card ending \${last4}\`);
  console.log(\`SMS to \${phone}: Your order is placed.\`);
}

placeOrder('98765 43210', '4242424242424242', new Map([['Masala Dosa', 2], ['Filter Coffee', 1]]));
// Charging 22000 paise to card ending 4242
// SMS to 98765 43210: Your order is placed.`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Asha ordered two masala dosas and a filter coffee. The function charged 2 × 9000 + 4000 = 22000 paise, which is ₹220, and sent the SMS. Prices are whole paise, where 100 paise make ₹1; [Classes and objects](lesson:classes-and-objects) explains why.\n\nThen the requests start. Customers want UPI and an in-app wallet. A restaurant wants push notifications instead of SMS. Another wants 10% off on weekends. And every automated test would try to charge a real card.',
    },
    {
      kind: 'text',
      text: 'Every request lands in the same function, and it grows to a few hundred lines. One Friday night, Arjun adds the weekend discount a few lines too low, after the card has been charged. Customers pay full price. The fix takes a minute. Finding it takes an hour, because five jobs share one block of code.\n\nThe code still runs. It has just become scary to change. Deciding how to split code so that each change lands in one small place is **low-level design**.\n\n**Code that does every job in one place works on day one and fights you by day thirty.**',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The dosa stall that grew',
      text: 'Picture a new dosa stall outside a college. On day one, one person takes the order, makes the dosa, collects the money and hands over the plate. With ten customers, that is the fastest way to run it.\n\nThen the stall gets popular. On Sunday morning, forty people are waiting. The owner hires a cook, a cashier and someone at the counter, each with one job. When customers ask to pay by UPI, only the cashier learns something new. The cook keeps cooking.',
    },
    {
      kind: 'table',
      caption: 'Every part of the stall has a partner in the code.',
      columns: ['At the dosa stall', 'In the code'],
      rows: [
        ['One person who takes orders, cooks, bills and serves', 'One `placeOrder` function that does every job'],
        ['The cook, the cashier, the counter person', '**Classes**, each with one **responsibility**'],
        ['What you can ask each one: "bill ₹220"', '**Method signatures**, such as `pay(amountPaise)`'],
        ['The cashier starts taking UPI; the cook never hears of it', 'A new payment class; `Order` does not change'],
        ['How many branches to open, which roads riders take', '**System design**: servers, databases, the network'],
      ],
    },
    {
      kind: 'text',
      text: '**Low-level design decides who does which job inside one program.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Low-level design (LLD)', meaning: 'The design of the code inside one application: its classes, their jobs, how they connect, and what their methods look like. In practice, mostly object-oriented design.' },
        { term: 'High-level design (HLD)', meaning: 'The design of a whole system: which servers, databases and services exist, and how they talk over the network. Also called system design.' },
        { term: 'Class', meaning: 'A named piece of code that groups some data with the functions that work on that data. `Order` is a class.' },
        { term: 'Object', meaning: 'One thing made from a class while the program runs. Asha’s order from this evening is one object of the class `Order`.' },
        { term: 'Responsibility', meaning: 'The job a class is in charge of, such as "take a card payment".' },
        { term: 'Method signature', meaning: 'A function’s name, its inputs and what it returns, such as `totalPaise()` returning a number of paise.' },
      ],
    },
    { kind: 'heading', text: 'Two zoom levels: system design and low-level design' },
    {
      kind: 'text',
      text: 'You may know [system design](lesson:system-design/what-is-system-design). It looks at a product from far away, the way the stall owner plans branches and roads. Its boxes are whole programs: the mobile app, the app server, the database.\n\nLow-level design zooms into one of those boxes, usually the app server. Its boxes are classes inside the code. Its questions are about jobs and the methods classes call on each other. Here are both views of the same app.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Zooming in from system design to low-level design',
        width: 800,
        height: 400,
        nodes: [zApp, zServer, zDb, ...zClasses],
        edges: [
          { id: 'app-server', from: 'app', to: 'server' },
          { id: 'server-db', from: 'server', to: 'db' },
        ],
        groups: [{ id: 'inside', label: 'Inside the app server', x: 150, y: 165, w: 500, h: 205, hidden: true }],
        steps: [
          {
            title: 'The system design view',
            caption: 'From far away, Arjun’s app is three programs: the mobile app, the app server and the database. Each box is a whole program, often on its own machine.',
            focus: ['app', 'server', 'db'],
          },
          {
            title: 'A request arrives',
            caption: 'Asha taps Place order. The mobile app sends a request to the app server, with the dishes and quantities in the body.',
            focus: ['app', 'server'],
            activeEdges: ['app-server'],
            packets: [{ path: ['app', 'server'], label: 'POST /orders', tone: 'request' }],
            inspect: [
              {
                label: 'HTTP request',
                content: 'POST /orders HTTP/1.1\nHost: api.example.com\nContent-Type: application/json\n\n{ "items": [ { "dish": "Masala Dosa", "quantity": 2 },\n             { "dish": "Filter Coffee", "quantity": 1 } ] }',
              },
            ],
          },
          {
            title: 'What system design asks',
            caption: 'At this zoom level, the server is a single box that "runs your code". The questions are about the system as a whole.',
            focus: ['server', 'db'],
            activeEdges: ['server-db'],
            inspect: [
              {
                label: 'System design questions',
                content: 'How many app servers do we need?\nWhich database, and how is the data split?\nWhat happens when a server crashes?\nHow fast must a request be answered?',
                language: 'text',
              },
            ],
          },
          {
            title: 'Open the box',
            caption: 'Low-level design opens the app server and looks at the code inside. The code is split into classes, each with its own job, like the people working at the stall.',
            show: ['inside', 'z-order', 'z-item', 'z-menu', 'z-card', 'z-sms'],
            focus: ['server', 'z-order', 'z-item', 'z-menu', 'z-card', 'z-sms'],
          },
          {
            title: 'What low-level design asks',
            caption: 'The questions are now about code. Which classes exist? What is each one responsible for? Which methods do they call on each other?',
            focus: ['z-order', 'z-item', 'z-menu', 'z-card', 'z-sms'],
            inspect: [
              {
                label: 'Low-level design questions',
                content: 'Which classes do we need?\nWhat is each class responsible for?\nWhich methods does each class offer?\nHow do the classes connect?\nWhat happens, call by call, when an order is placed?',
                language: 'text',
              },
            ],
          },
          {
            title: 'The classes handle the order',
            caption: 'Back to Asha’s request. Inside the server, `Order` adds up her two lines with help from `OrderItem` and `MenuItem`, `CardPayment` charges the total, and `SmsSender` sends the text. Each class does its one job.',
            focus: ['z-order', 'z-item', 'z-menu', 'z-card', 'z-sms'],
            nodeState: {
              'z-order': { tone: 'ok', badge: 'total 22000' },
              'z-card': { tone: 'ok', badge: 'charged ₹220' },
              'z-sms': { tone: 'ok', badge: 'SMS sent' },
            },
            inspect: [
              {
                label: 'Calls inside the server',
                content: 'order.addItem(dosa, 2)\norder.addItem(coffee, 1)\norder.totalPaise()       -> 22000\ncard.pay(22000)\nsms.send("98765 43210", "Your order is placed.")',
                language: 'text',
              },
            ],
          },
          {
            title: 'The order is saved',
            caption: 'The server stores the new order in the database, so it survives a restart. At the system design zoom level, this is just one arrow.',
            focus: ['server', 'db'],
            activeEdges: ['server-db'],
            nodeState: { db: { tone: 'ok', badge: 'order saved' } },
            packets: [{ path: ['server', 'db'], label: 'save order', tone: 'data' }],
          },
          {
            title: 'The reply goes back',
            caption: 'The server answers the app with `201 Created` and the new order’s details. Asha’s screen shows "Order placed", and her SMS is already on its way.',
            focus: ['app', 'server'],
            activeEdges: ['app-server'],
            nodeState: { app: { tone: 'ok', badge: 'order placed' } },
            packets: [{ path: ['server', 'app'], label: '201 Created', tone: 'response' }],
            inspect: [
              {
                label: 'HTTP response',
                content: 'HTTP/1.1 201 Created\nLocation: /orders/1042\nContent-Type: application/json\n\n{ "orderId": 1042, "totalPaise": 22000 }',
              },
            ],
          },
          {
            title: 'Same feature, two zoom levels',
            caption: 'Both views describe the same "place an order" feature. A real project needs both: a good system with messy code is slow to change, and clean code on a weak system falls over under load.',
            focus: ['app', 'server', 'db', 'z-order', 'z-item', 'z-menu', 'z-card', 'z-sms'],
            activeEdges: ['app-server', 'server-db'],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'The two kinds of design side by side.',
      columns: ['', 'High-level design (system design)', 'Low-level design'],
      rows: [
        ['Looks at', 'A whole product: many programs on many machines', 'The code inside one program'],
        ['Building blocks', 'Servers, databases, caches, queues', 'Classes, interfaces, methods, objects'],
        ['Typical question', '"Do we need a cache in front of the database?"', '"Which class should work out the order total?"'],
        ['Output', 'An architecture diagram and capacity estimates', 'A class diagram, method signatures and key flows'],
        ['Main risk it manages', 'The system is slow or goes down', 'The code is hard to change, test or understand'],
      ],
    },
    {
      kind: 'text',
      text: '**System design decides where the code runs. Low-level design decides how that code is split up.**',
    },
    { kind: 'heading', text: 'What a low-level design contains' },
    {
      kind: 'text',
      text: 'A low-level design is a plan for code. It can be a sketch on a whiteboard, a page in a design document, or the code itself. Whatever its form, it answers five questions.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Classes.** Which kinds of things does the program work with? In the food app: menu items, orders, payments.',
        '**Responsibilities.** What is each class in charge of? `Order` works out the total. `CardPayment` takes the money.',
        '**Relationships.** Which classes know about which? An order contains order items, and each order item refers to a menu item.',
        '**Method signatures.** What can you ask each class to do, with which inputs, and what comes back? `addItem(menuItem, quantity)` adds a line. `totalPaise()` returns the total in paise.',
        '**Key flows.** For the important actions, which object calls which, in what order? Placing an order is one key flow.',
      ],
    },
    { kind: 'heading', text: 'From a feature request to classes' },
    {
      kind: 'text',
      text: 'Let’s redo Arjun’s first feature with a design. Read the request, find the things it talks about, and give each job to one class, the way the stall owner hired one person per job.\n\nEach box shows the class name on top, its data in the middle, and what it can do at the bottom. [Reading class diagrams](lesson:reading-class-diagrams) teaches the full notation.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From a feature request to classes',
        width: 800,
        height: 420,
        nodes: [fRequest, fOrder, fItem, fMenu, fCard, fSms],
        edges: [
          { id: 'order-item', from: 'order', to: 'item', label: 'contains', hidden: true },
          { id: 'item-menu', from: 'item', to: 'menu', label: 'refers to', hidden: true },
        ],
        steps: [
          {
            title: 'Start from the feature request',
            caption: 'Every design starts from what users need. Write it down in a sentence or two before you think about code.',
            focus: ['request'],
            inspect: [
              {
                label: 'Feature request',
                content: 'Customers can order dishes from a restaurant’s menu,\npay by card, and get an SMS when the order is placed.',
                language: 'text',
              },
            ],
          },
          {
            title: 'Find the nouns and the verbs',
            caption: 'The nouns in a request hint at classes, and the verbs hint at methods. This is only a first guess. [From requirements to classes](lesson:from-requirements-to-classes) covers the method properly.',
            focus: ['request'],
            inspect: [
              {
                label: 'First pass',
                content: 'nouns:  customer, dish, menu, order, card, SMS\nverbs:  order, pay, send',
                language: 'text',
              },
            ],
          },
          {
            title: 'A dish becomes MenuItem',
            caption: 'A dish has a name and a price. `MenuItem` holds them. Its price is a whole number of paise, so a ₹90 masala dosa is stored as 9000.',
            show: ['menu'],
            focus: ['menu'],
          },
          {
            title: 'The order becomes Order',
            caption: '`Order` keeps the customer’s picks and adds up the total. It offers two methods: `addItem` and `totalPaise`.',
            show: ['order'],
            focus: ['order'],
          },
          {
            title: 'Each line of the order becomes OrderItem',
            caption: '"2 × Masala Dosa" is one line of an order. `OrderItem` holds the dish and the quantity, and works out its own subtotal. An order contains many of them.',
            show: ['item', 'order-item'],
            focus: ['order', 'item'],
            activeEdges: ['order-item'],
          },
          {
            title: 'An order item refers to a menu item',
            caption: 'An order item does not copy the dish’s name and price. It refers to the `MenuItem`, so the dish is described in exactly one place.',
            show: ['item-menu'],
            focus: ['item', 'menu'],
            activeEdges: ['item-menu'],
          },
          {
            title: 'Paying is its own job',
            caption: 'Taking money from a card has nothing to do with adding up prices. `CardPayment` does only that, like the cashier. It does not even know what an order is: it is handed an amount. Adding UPI later means adding a class next to it.',
            show: ['card'],
            focus: ['card'],
          },
          {
            title: 'So is sending a message',
            caption: '`SmsSender` sends the text message, and knows nothing about orders either. Switching to push notifications later touches this class and nothing else.',
            show: ['sms'],
            focus: ['sms'],
          },
          {
            title: 'Every word found a home',
            caption: 'Back to the first-pass list. Each noun became a class or stayed out for a reason: for now the customer is only a phone number, and the menu is just the `MenuItem` objects. Each verb became a method.',
            focus: ['request', 'order', 'item', 'menu', 'card', 'sms'],
            activeEdges: ['order-item', 'item-menu'],
            inspect: [
              {
                label: 'Where each word went',
                content: 'nouns\n  dish      -> MenuItem\n  order     -> Order, plus one OrderItem per line\n  card      -> CardPayment\n  SMS       -> SmsSender\n  customer  -> only a phone number, for now\n  menu      -> just the MenuItem objects\nverbs\n  order     -> addItem(menuItem, quantity)\n  pay       -> pay(amountPaise)\n  send      -> send(phone, text)',
                language: 'text',
              },
            ],
          },
          {
            title: 'The key flow',
            caption: 'Last, write down the calls for the main action, in order. The result is the same as the one-function version, but every job now has its own home.',
            focus: ['order', 'item', 'menu', 'card', 'sms'],
            activeEdges: ['order-item', 'item-menu'],
            inspect: [
              {
                label: 'Placing an order, call by call',
                content: '1. order.addItem(dosa, 2)\n2. order.addItem(coffee, 1)\n3. order.totalPaise()          -> 22000\n4. card.pay(22000)\n5. sms.send("98765 43210", "Your order is placed.")',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Here is the same feature written with these classes. You don’t need to follow every keyword yet: [Classes and objects](lesson:classes-and-objects) explains them line by line. Look at the shape instead. Each class is short, lives in its own file, and has method names that say what they do.\n\nStart with the smallest class. `MenuItem` holds one dish’s name and price.',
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

  getPricePaise(): number {
    return this.pricePaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Other code can read a dish’s price, but nothing outside `MenuItem` can change it. `OrderItem` is one line of an order: a dish and a quantity. Notice that it asks the `MenuItem` for its price instead of storing a copy.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderItem.java',
      caption: 'One line of an order, such as "2 × Masala Dosa".',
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
      text: 'So the price lives in exactly one place. `Order` keeps a list of order items. To get the total, it asks each item for its subtotal and adds them up. It knows nothing about cards or text messages.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'The order: a list of items and a total.',
      code: `import java.util.ArrayList;
import java.util.List;

public class Order {
    private final List<OrderItem> items = new ArrayList<>();

    public void addItem(MenuItem menuItem, int quantity) {
        items.add(new OrderItem(menuItem, quantity));
    }

    public long totalPaise() {
        long total = 0;
        for (OrderItem item : items) {
            total += item.subtotalPaise();
        }
        return total;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly items: OrderItem[] = [];

  addItem(menuItem: MenuItem, quantity: number): void {
    this.items.push(new OrderItem(menuItem, quantity));
  }

  totalPaise(): number {
    let total = 0;
    for (const item of this.items) {
      total += item.subtotalPaise();
    }
    return total;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Order` creates its own order items inside `addItem`, so callers only say which dish and how many. `CardPayment` is the cashier. It charges an amount to the card; here it only prints a line. It never sees an order, only a number of paise.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CardPayment.java',
      caption: 'Paying by card, and nothing else.',
      code: `public class CardPayment {
    private final String cardNumber;

    public CardPayment(String cardNumber) {
        this.cardNumber = cardNumber;
    }

    public void pay(long amountPaise) {
        String last4 = cardNumber.substring(cardNumber.length() - 4);
        System.out.println("Charging " + amountPaise + " paise to card ending " + last4);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cardPayment.ts',
          code: `class CardPayment {
  private readonly cardNumber: string;

  constructor(cardNumber: string) {
    this.cardNumber = cardNumber;
  }

  pay(amountPaise: number): void {
    const last4 = this.cardNumber.slice(-4);
    console.log(\`Charging \${amountPaise} paise to card ending \${last4}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`SmsSender` sends a text message. Like `CardPayment`, it only prints here. It is the only class that would change if the app switched to push notifications.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsSender.java',
      caption: 'Sending a text message, and nothing else.',
      code: `public class SmsSender {
    public void send(String phone, String text) {
        System.out.println("SMS to " + phone + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'smsSender.ts',
          code: `class SmsSender {
  send(phone: string, text: string): void {
    console.log(\`SMS to \${phone}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Finally, the code that uses them. It reads almost like the feature request: add two dosas and a coffee, charge the card for the total, send the text.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Placing Asha’s order with the new classes.',
      code: `public class Main {
    public static void main(String[] args) {
        MenuItem dosa = new MenuItem("Masala Dosa", 9000);
        MenuItem coffee = new MenuItem("Filter Coffee", 4000);

        Order order = new Order();
        order.addItem(dosa, 2);
        order.addItem(coffee, 1);

        CardPayment card = new CardPayment("4242424242424242");
        card.pay(order.totalPaise());
        new SmsSender().send("98765 43210", "Your order is placed.");
        // Charging 22000 paise to card ending 4242
        // SMS to 98765 43210: Your order is placed.
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const dosa = new MenuItem('Masala Dosa', 9000);
const coffee = new MenuItem('Filter Coffee', 4000);

const order = new Order();
order.addItem(dosa, 2);
order.addItem(coffee, 1);

const card = new CardPayment('4242424242424242');
card.pay(order.totalPaise());
new SmsSender().send('98765 43210', 'Your order is placed.');
// Charging 22000 paise to card ending 4242
// SMS to 98765 43210: Your order is placed.`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The output matches the one-function version exactly: 22000 paise charged, one SMS sent. Asha would never notice. What changed is where each job lives: `Order` added up the lines, `CardPayment` charged the card, and `SmsSender` sent the text.\n\nThis version is longer, and that is normal. In return, each future request has one small place to go. UPI is a new class next to `CardPayment`. A test can check `totalPaise()` without charging any card. Even Friday’s discount has an obvious home: it changes the total, so it belongs with `Order`, and the total is worked out before any card is charged.',
    },
    {
      kind: 'text',
      text: '[Abstraction and interfaces](lesson:abstraction-and-interfaces) later shows how `Order` can accept any kind of payment without knowing which one it got.\n\n**More classes, but every change now has one obvious home.**',
    },
    { kind: 'heading', text: 'What "good" means in low-level design' },
    {
      kind: 'text',
      text: 'There is rarely one correct design. There are designs that are easier or harder to live with. Four qualities matter most, and each comes with a quick question you can ask yourself.',
    },
    {
      kind: 'table',
      columns: ['Quality', 'The question to ask', 'In the food app'],
      rows: [
        ['Easy to understand', 'Can a new teammate guess what a class does from its name and its methods?', '`Order.totalPaise()` needs no explanation. A 300-line `placeOrder` does.'],
        ['Easy to change', 'Does one new requirement touch one place, or many?', 'Moving from SMS to push notifications changes only the message sender.'],
        ['Easy to test', 'Can you check one piece without running the rest?', 'You can test `totalPaise()` without charging a card or sending a message.'],
        ['Easy to extend', 'Can you add a new kind of thing by adding code, rather than editing code that works?', 'A wallet payment becomes a new class, and `Order` stays as it is.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Why it pays off',
      text: 'Martin Fowler argues that messy code slows down every later change. In [Is High Quality Software Worth the Cost?](https://martinfowler.com/articles/is-quality-worth-cost.html) he argues that good internal structure makes new features cheaper. He goes as far as saying: "The “cost” of high internal quality software is negative." His [Design Stamina Hypothesis](https://martinfowler.com/bliki/DesignStaminaHypothesis.html) adds that, without design, a project goes fast at first and then slows down. He presents this as a hypothesis, not a measured fact.',
    },
    {
      kind: 'think',
      question: 'So was Arjun’s one-function version wrong?',
      answer: 'Not for a 20-line script that will never change, just as a stall with ten customers does not need a cashier. Design is an investment: it costs some extra code now and pays back each time the code changes. The opposite mistake is real too. Splitting a tiny program into a dozen classes "just in case" makes it harder to read. Good low-level design fits the amount of change you actually expect.',
    },
    { kind: 'heading', text: 'Where you will use low-level design' },
    {
      kind: 'list',
      items: [
        '**Every day, while coding.** Each time you decide where a new method goes, or whether to add a class, you are doing low-level design.',
        '**Code reviews.** A reviewer checks whether a change fits the existing design, not only whether it works.',
        '**Design documents.** Before a large change, teams often write a short document with a class diagram and the key flows, and discuss it before anyone writes code.',
        '**Interviews.** Many companies ask candidates to design the classes for a parking lot, an elevator or a chess game. Some run a *machine coding* round: you get a problem and about 60 to 120 minutes to write working, well-structured code. [Design interview tips](lesson:lld-interview-tips) covers both formats.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Google’s public code review guide puts design first. Its page on what reviewers should look for says: "The most important thing to cover in a review is the overall design of the CL." A CL, or changelist, is Google’s name for a proposed code change ([What to look for in a code review](https://google.github.io/eng-practices/review/reviewer/looking-for.html)).',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'How this course works',
      text: 'Every example comes in Java and TypeScript. Use the tabs on any code block to switch; the choice applies across the site. Every code sample compiles, and printed output in comments is real. The first four modules follow this food delivery app, one idea at a time. Next comes [Classes and objects](lesson:classes-and-objects): what a class really is.',
    },
  ],
  takeaways: [
    'System design (HLD) arranges whole programs and machines. Low-level design (LLD) arranges the classes inside one program.',
    'A low-level design names the classes, their responsibilities, their relationships, their method signatures and the key flows.',
    'Give each job its own class, like hiring a cook, a cashier and a counter person instead of one person doing everything.',
    'Good design keeps code easy to understand, change, test and extend. Each new requirement should land in one small place.',
    'Design is an investment. It pays back when code changes, so match the amount of design to the change you expect.',
  ],
  explainIt:
    'Low-level design is the design of the code inside one application, while system design arranges servers, databases and networks. For a food delivery app, system design decides how many servers and which database to use. Low-level design decides that an `Order` class works out the total, a `CardPayment` class takes the money and an `SmsSender` sends the message. Its output is a set of classes with clear responsibilities, how they relate, their method signatures and the key flows between them. A good design is easy to understand, change, test and extend, so a new requirement such as UPI payments lands in one place instead of many.',
  references: [
    {
      title: 'Is High Quality Software Worth the Cost?',
      url: 'https://martinfowler.com/articles/is-quality-worth-cost.html',
      source: 'Martin Fowler',
      note: 'A short, readable argument for why clean internal structure makes software cheaper to change.',
    },
    {
      title: 'Design Stamina Hypothesis',
      url: 'https://martinfowler.com/bliki/DesignStaminaHypothesis.html',
      source: 'Martin Fowler',
      note: 'A one-page idea: design effort lets a project keep its speed over time.',
    },
    {
      title: 'What to look for in a code review',
      url: 'https://google.github.io/eng-practices/review/reviewer/looking-for.html',
      source: 'Google Engineering Practices',
      note: 'The checklist Google publishes for code reviewers. Design comes first.',
    },
  ],
});
