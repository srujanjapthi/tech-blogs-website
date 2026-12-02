import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: a week of change requests lands on one class ---------- */

const request = (id: string, label: string, sublabel: string, y: number, info: string): DiagramNode => ({
  id,
  label,
  sublabel,
  kind: 'generic',
  x: 125,
  y,
  w: 190,
  hidden: true,
  info,
});

const reqPricing = request('r-pricing', 'New discount rule', 'Monday: pricing', 70, 'A change to how prices are worked out, such as a weekend discount. It comes from the people who run promotions.');
const reqPayment = request('r-payment', 'Accept UPI', 'Tuesday: payments', 160, 'A change to how money is taken. It comes from the people who own payments.');
const reqStorage = request('r-storage', 'Move to a database', 'Wednesday: storage', 250, 'A change to where and how orders are saved. It comes from the people who run the data and the servers.');
const reqNotify = request('r-notify', 'SMS by default', 'Thursday: messages', 340, 'A change to how customers hear about their order. It comes from the people who answer customers.');

const serviceBox: DiagramNode = {
  id: 'svc',
  label: 'OrderService',
  kind: 'class',
  x: 560,
  y: 205,
  members: [
    '- savedRows: List<String>',
    '---',
    '+ placeOrder(...): long',
    '- priceOf(items: List<OrderItem>): long',
    '- charge(cardNumber: String, total: long): void',
    '- save(customer: Customer, total: long): void',
    '- confirm(customer: Customer, total: long, bySms: boolean): void',
  ],
  info: '**OrderService**, the class that does everything. `placeOrder(...)` takes the customer, the items, a card number and the `bySms` flag, and calls the four private methods in turn.',
};

/* ---------- Diagram 2: a hidden link through a global variable ---------- */

const yourCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'checkout',
  kind: 'generic',
  x: 120,
  y: 90,
  w: 160,
  info: 'The checkout code that places Asha’s order. It calls `placeOrder` and never touches the discount.',
};

const serviceObj: DiagramNode = {
  id: 'service',
  label: 'service: OrderService',
  kind: 'object',
  x: 470,
  y: 90,
  w: 210,
  info: 'One `OrderService` object. Its `priceOf` method reads `AppSettings.discountPercent` every time it runs.',
};

const settingsBox: DiagramNode = {
  id: 'settings',
  label: 'AppSettings',
  kind: 'class',
  x: 470,
  y: 270,
  members: ['+ static discountPercent: int'],
  info: '**AppSettings** holds one public static field. The underline means static: one copy for the whole program, with no object needed. Any code can read it, and any code can change it. It’s the shared masala jar.',
};

const promo: DiagramNode = {
  id: 'promo',
  label: 'Promo screen',
  sublabel: 'other code',
  kind: 'generic',
  x: 120,
  y: 270,
  w: 160,
  info: 'A promotions screen in another part of the app, written by someone else. In the demo it is the single line `AppSettings.discountPercent = 0;`.',
};

/* ---------- Diagram 3: the looser design ---------- */

const SEND = '+ send(customer: Customer, text: String): void';

const serviceAfter: DiagramNode = {
  id: 'svc2',
  label: 'OrderService',
  kind: 'class',
  x: 175,
  y: 110,
  members: ['- discountPercent: int', '- sender: NotificationSender', '---', '+ placeOrder(...): long'],
  info: '**OrderService** after the change. The discount and the sender come in through the constructor and live in private fields. There is no global variable and no flag.',
};

const senderIface: DiagramNode = {
  id: 'sender',
  label: 'NotificationSender',
  kind: 'class',
  stereotype: 'interface',
  x: 570,
  y: 110,
  members: [SEND],
  hidden: true,
  info: '**NotificationSender**: the contract for anything that can deliver a message to a customer.',
};

const emailBox: DiagramNode = {
  id: 'email',
  label: 'EmailSender',
  kind: 'class',
  x: 220,
  y: 320,
  members: [SEND],
  hidden: true,
  info: '**EmailSender** delivers the text to the customer’s email address.',
};

const smsBox: DiagramNode = {
  id: 'sms',
  label: 'SmsSender',
  kind: 'class',
  x: 580,
  y: 320,
  members: [SEND],
  hidden: true,
  info: '**SmsSender** delivers the text to the customer’s phone number.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Asha orders the same dinner most nights: two veg burgers at ₹180 each and a plate of fries at ₹120. That’s ₹480, and the app’s 10% festive offer brings it down to ₹432. On Thursday she pays ₹432. On Friday, for exactly the same order, the app charges her ₹480. She checks the menu: same prices. She checks the banner: still 10% off.\n\nNobody touched the checkout code this week. Yet the checkout charged the wrong amount. Two old ideas explain where her ₹48 went: **coupling** and **cohesion**. Let’s read the code and find it.',
    },
    { kind: 'heading', text: 'The class that does everything' },
    {
      kind: 'text',
      text: 'The food app has one class for placing an order, `OrderService`. It works out the price, charges the card, saves the order and tells the customer. First come the three small classes it uses.\n\n`MenuItem` is a dish and its price. As in [Classes and objects](lesson:classes-and-objects), money is a whole number of paise, so ₹180 is stored as 18000.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuItem.java',
      caption: 'A dish on the menu, priced in paise.',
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
      text: '`OrderItem` is one line of an order: a dish and how many. It works out its own subtotal. We leave out the checks from [Encapsulation](lesson:encapsulation) so the service stays in focus.',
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
      text: '`Customer` holds the two ways to reach Asha: an email address and a phone number.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Customer.java',
      caption: 'Who placed the order, and how to reach them.',
      code: `public class Customer {
    private final String name;
    private final String email;
    private final String phone;

    public Customer(String name, String email, String phone) {
        this.name = name;
        this.email = email;
        this.phone = phone;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'customer.ts',
          code: `class Customer {
  private readonly name: string;
  private readonly email: string;
  private readonly phone: string;

  constructor(name: string, email: string, phone: string) {
    this.name = name;
    this.email = email;
    this.phone = phone;
  }

  getName(): string {
    return this.name;
  }

  getEmail(): string {
    return this.email;
  }

  getPhone(): string {
    return this.phone;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The discount lives in a settings class. Its field is `public static`: there is one copy for the whole program, and any code anywhere can read it or change it. That’s a **global variable** in all but name. Keep an eye on it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AppSettings.java',
      caption: 'A global setting: one shared copy that anyone can change.',
      code: `public class AppSettings {
    public static int discountPercent = 10;
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'appSettings.ts',
          code: `class AppSettings {
  static discountPercent = 10;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the service. Read `placeOrder` first: it calls four private methods, one per job. Then spot two details. `priceOf` reads the global discount. And `confirm` takes a `bySms` flag that decides which branch runs.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderService.java',
      caption: 'The class that does everything.',
      code: `import java.util.ArrayList;
import java.util.List;

public class OrderService {
    private final List<String> savedRows = new ArrayList<>();

    public long placeOrder(Customer customer, List<OrderItem> items, String cardNumber, boolean bySms) {
        long total = priceOf(items);
        charge(cardNumber, total);
        save(customer, total);
        confirm(customer, total, bySms);
        return total;
    }

    // Pricing: the discount rules
    private long priceOf(List<OrderItem> items) {
        long subtotal = 0;
        for (OrderItem item : items) {
            subtotal += item.subtotalPaise();
        }
        return subtotal - subtotal * AppSettings.discountPercent / 100;
    }

    // Payment: talking to the card network
    private void charge(String cardNumber, long total) {
        String last4 = cardNumber.substring(cardNumber.length() - 4);
        System.out.println("Charged " + total + " paise to card ending " + last4);
    }

    // Storage: the format orders are saved in
    private void save(Customer customer, long total) {
        String row = customer.getEmail() + "," + total;
        savedRows.add(row);
        System.out.println("Saved row: " + row);
    }

    // Notification: the channel and the wording
    private void confirm(Customer customer, long total, boolean bySms) {
        String text = "Order confirmed, " + total + " paise";
        if (bySms) {
            System.out.println("SMS to " + customer.getPhone() + ": " + text);
        } else {
            System.out.println("Email to " + customer.getEmail() + ": " + text);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderService.ts',
          code: `class OrderService {
  private readonly savedRows: string[] = [];

  placeOrder(customer: Customer, items: OrderItem[], cardNumber: string, bySms: boolean): number {
    const total = this.priceOf(items);
    this.charge(cardNumber, total);
    this.save(customer, total);
    this.confirm(customer, total, bySms);
    return total;
  }

  // Pricing: the discount rules
  private priceOf(items: OrderItem[]): number {
    let subtotal = 0;
    for (const item of items) {
      subtotal += item.subtotalPaise();
    }
    return subtotal - Math.trunc((subtotal * AppSettings.discountPercent) / 100);
  }

  // Payment: talking to the card network
  private charge(cardNumber: string, total: number): void {
    console.log(\`Charged \${total} paise to card ending \${cardNumber.slice(-4)}\`);
  }

  // Storage: the format orders are saved in
  private save(customer: Customer, total: number): void {
    const row = \`\${customer.getEmail()},\${total}\`;
    this.savedRows.push(row);
    console.log(\`Saved row: \${row}\`);
  }

  // Notification: the channel and the wording
  private confirm(customer: Customer, total: number, bySms: boolean): void {
    const text = \`Order confirmed, \${total} paise\`;
    if (bySms) {
      console.log(\`SMS to \${customer.getPhone()}: \${text}\`);
    } else {
      console.log(\`Email to \${customer.getEmail()}: \${text}\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'This one class knows discount rules, card numbers, a row format and two ways to message a customer. Java’s integer division drops any fraction of a paisa. TypeScript has only one number type, so its version uses `Math.trunc` to do the same.\n\nNow replay Thursday and Friday. In between, a teammate building a promotions screen sets the discount to 0 to preview full prices.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The same order twice. Only the global setting changes in between.',
      code: `Customer asha = new Customer("Asha", "asha@example.com", "98765 43210");
List<OrderItem> items = List.of(
        new OrderItem(new MenuItem("Veg Burger", 18000), 2),
        new OrderItem(new MenuItem("Fries", 12000), 1));
OrderService service = new OrderService();

service.placeOrder(asha, items, "4242424242424242", false); // Thursday

// Friday afternoon, elsewhere in the app: a promotions screen previews full prices.
AppSettings.discountPercent = 0;

service.placeOrder(asha, items, "4242424242424242", false); // Friday night
// Charged 43200 paise to card ending 4242
// Saved row: asha@example.com,43200
// Email to asha@example.com: Order confirmed, 43200 paise
// Charged 48000 paise to card ending 4242
// Saved row: asha@example.com,48000
// Email to asha@example.com: Order confirmed, 48000 paise`,
      alternatives: [
        {
          language: 'ts',
          code: `const asha = new Customer('Asha', 'asha@example.com', '98765 43210');
const items = [
  new OrderItem(new MenuItem('Veg Burger', 18000), 2),
  new OrderItem(new MenuItem('Fries', 12000), 1),
];
const service = new OrderService();

service.placeOrder(asha, items, '4242424242424242', false); // Thursday

// Friday afternoon, elsewhere in the app: a promotions screen previews full prices.
AppSettings.discountPercent = 0;

service.placeOrder(asha, items, '4242424242424242', false); // Friday night
// Charged 43200 paise to card ending 4242
// Saved row: asha@example.com,43200
// Email to asha@example.com: Order confirmed, 43200 paise
// Charged 48000 paise to card ending 4242
// Saved row: asha@example.com,48000
// Email to asha@example.com: Order confirmed, 48000 paise`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Thursday’s order cost 43200 paise, which is ₹432. Friday’s cost 48000 paise, ₹480, for exactly the same food. In between, neither `OrderService` nor the checkout changed. One line in a different part of the app changed a value the service quietly depends on.\n\nTwo separate problems are tangled up in this class. One is about the lines **between** classes: how much each depends on the others. The other is about what sits **inside** one class: whether its parts belong together. A busy restaurant kitchen shows both.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Stations, tickets and a shared masala jar',
      text: 'A restaurant kitchen is split into stations: the tandoor, the fryer, the dosa counter. Each station has one job, and everything it needs for that job is within reach. Stations pass work along on order tickets. Nobody walks over and stirs another station’s pot, so a new dosa on the menu never changes how the tandoor works.\n\nNow put one jar of masala on a shared shelf. One evening the dosa cook swaps in a milder mix for a children’s party. That night the tandoor’s paneer tikka tastes wrong, and nobody at the tandoor changed a thing.',
    },
    {
      kind: 'table',
      caption: 'Each part of the kitchen has a partner in the code.',
      columns: ['In the kitchen', 'The idea', 'In the food app'],
      rows: [
        ['A station with one job', '**High cohesion**: everything inside serves one purpose', 'A class that only works out prices'],
        ['One cook running every station at once','**Low cohesion**: unrelated jobs in one place', '`OrderService` today'],
        ['An order ticket handed to the next station', '**Visible coupling**: a narrow, open channel', 'A method call that passes what it needs'],
        ['Stirring another station’s pot', 'Reaching into another module’s insides', 'Code that edits another class’s public list'],
        ['The shared masala jar', '**Hidden coupling** through a shared value', '`AppSettings.discountPercent`'],
      ],
    },
    {
      kind: 'text',
      text: '**Keep each station focused, and pass work along on tickets.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Module', meaning: 'Any piece of code with a boundary around it: a method, a class, a package or a whole service. Here it usually means a class.' },
        { term: 'Dependency', meaning: 'Class A depends on class B when A uses B in any way: calls its methods, reads its fields or names its type.' },
        { term: 'Coupling', meaning: 'How strongly modules depend on each other. Under high coupling, a change in one module forces changes in others, or changes how they behave.' },
        { term: 'Cohesion', meaning: 'How well the parts inside one module belong together. Under high cohesion, every part serves the same purpose, like a station with one job.' },
      ],
    },
    {
      kind: 'text',
      text: 'Both words are old. Larry Constantine introduced them as part of **structured design**, an approach to dividing programs into modules. They were published in the 1974 paper *Structured Design* by Stevens, Myers and Constantine. Every principle in this module is, underneath, a way to get **low coupling** and **high cohesion**.',
    },
    { kind: 'heading', text: 'Cohesion: what changes together' },
    {
      kind: 'text',
      text: 'Cohesion is hard to judge by staring at code. A better test is to ask what makes the class change. Take the requests from the last few weeks, or the ones you expect. For each one, note which parts of the class it touches.\n\nParts that the same requests always touch belong together. A class that several unrelated kinds of request touch has low cohesion. Here is the week `OrderService` had before Friday.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A week of requests lands on one class',
        width: 800,
        height: 400,
        nodes: [reqPricing, reqPayment, reqStorage, reqNotify, serviceBox],
        edges: [
          { id: 'e-pricing', from: 'r-pricing', to: 'svc', hidden: true },
          { id: 'e-payment', from: 'r-payment', to: 'svc', hidden: true },
          { id: 'e-storage', from: 'r-storage', to: 'svc', hidden: true },
          { id: 'e-notify', from: 'r-notify', to: 'svc', hidden: true },
        ],
        steps: [
          {
            title: 'One class, four jobs',
            caption: 'Monday morning. `OrderService` has one public method and four private ones. Each private method does a different job: pricing, payment, storage and notification.',
            focus: ['svc'],
          },
          {
            title: 'Monday: a new discount rule',
            caption: 'Marketing wants 15% off on weekends. The change goes into `priceOf`, inside `OrderService`.',
            show: ['r-pricing', 'e-pricing'],
            focus: ['r-pricing', 'svc'],
            activeEdges: ['e-pricing'],
            packets: [{ path: ['r-pricing', 'svc'], label: 'edit priceOf' }],
            nodeState: { svc: { badge: '1 edit' } },
          },
          {
            title: 'Tuesday: accept UPI',
            caption: 'The payments team wants UPI as well as cards. That change goes into `charge`: same file, unrelated reason.',
            show: ['r-payment', 'e-payment'],
            focus: ['r-payment', 'svc'],
            activeEdges: ['e-payment'],
            packets: [{ path: ['r-payment', 'svc'], label: 'edit charge' }],
            nodeState: { svc: { badge: '2 edits' } },
          },
          {
            title: 'Wednesday: move to a database',
            caption: 'The data team wants orders in a real database instead of a list of text rows. That change goes into `save`.',
            show: ['r-storage', 'e-storage'],
            focus: ['r-storage', 'svc'],
            activeEdges: ['e-storage'],
            packets: [{ path: ['r-storage', 'svc'], label: 'edit save' }],
            nodeState: { svc: { badge: '3 edits' } },
          },
          {
            title: 'Thursday: SMS by default',
            caption: 'Support wants text messages instead of email. That change goes into `confirm`, and probably into every caller that passes the `bySms` flag.',
            show: ['r-notify', 'e-notify'],
            focus: ['r-notify', 'svc'],
            activeEdges: ['e-notify'],
            packets: [{ path: ['r-notify', 'svc'], label: 'edit confirm' }],
            nodeState: { svc: { badge: '4 edits' } },
          },
          {
            title: 'Every edit risks the others',
            caption: 'Four teams, one file, one week. Each change must be reviewed and tested with the other three jobs in the way. A slip in Tuesday’s UPI work can break Thursday’s messages, which the payments team never meant to touch.',
            focus: ['r-pricing', 'r-payment', 'r-storage', 'r-notify', 'svc'],
            activeEdges: ['e-pricing', 'e-payment', 'e-storage', 'e-notify'],
            nodeState: { svc: { tone: 'warn', badge: 'conflicts' } },
          },
          {
            title: 'The verdict: low cohesion',
            caption: 'No two requests touched the same method. The class holds four groups of code that change for four different reasons. That is the mark of **low cohesion**.',
            focus: ['svc'],
            inspect: [
              {
                label: 'What changes together',
                content: 'method    changed by\n--------  ----------------------\npriceOf   discount rules\ncharge    payment methods\nsave      storage format\nconfirm   channel and wording',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Cohesion comes in degrees. Structured design ranked several kinds, from worst to best. Four of them are worth recognizing in everyday code.',
    },
    {
      kind: 'table',
      caption: 'Kinds of cohesion, from weakest to strongest.',
      columns: ['Kind', 'Why the parts are together', 'Example'],
      rows: [
        ['Coincidental', 'No real reason. They ended up in the same file.', 'A `Utils` class with a date formatter, a GST rule and an email check'],
        ['Logical', 'They are the same *sort* of thing, but do different work.', 'One `Notifier` with a switch over email, SMS and push'],
        ['Temporal', 'They run at the same moment.', 'A `startup()` method that loads the menu, opens a log file and warms a cache'],
        ['Functional', 'Every part helps with one well-defined task.', 'A price calculator that only knows how to price an order'],
      ],
    },
    {
      kind: 'text',
      text: '**Cohesion asks one question: does everything in this class change for the same reason?**',
    },
    { kind: 'heading', text: 'Coupling: how far a change travels' },
    {
      kind: 'text',
      text: 'Martin Fowler puts coupling in one sentence: "If changing one module in a program requires changing another module, then coupling exists." Some coupling is easy to see: a method call, a parameter type, a field. Some is hidden, like the masala jar. Friday’s bug was the hidden kind. Here it is, one step at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A hidden link through a global variable',
        width: 800,
        height: 340,
        nodes: [yourCode, serviceObj, settingsBox, promo],
        edges: [
          { id: 'c-s', from: 'code', to: 'service' },
          { id: 's-g', from: 'service', to: 'settings' },
          { id: 'p-g', from: 'promo', to: 'settings' },
        ],
        steps: [
          {
            title: 'Three pieces of code, one shared value',
            caption: 'The checkout code, an `OrderService` object, and a promotions screen elsewhere in the app. The discount sits in `AppSettings`, a static field that every piece of code can reach.',
            focus: ['code', 'service', 'settings', 'promo'],
            inspect: [{ label: 'AppSettings', content: 'discountPercent = 10', language: 'text' }],
          },
          {
            title: 'Thursday: checkout places an order',
            caption: 'Your code calls `placeOrder` with Asha’s two burgers and fries: 48000 paise, or ₹480, before the discount.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'placeOrder(...)' }],
          },
          {
            title: 'The service reads the global',
            caption: 'Inside `priceOf`, the service reads `AppSettings.discountPercent`. Nothing in the signature of `placeOrder` tells a caller this happens.',
            focus: ['service', 'settings'],
            activeEdges: ['s-g'],
            nodeState: { settings: { badge: 'discount = 10' } },
            packets: [{ path: ['settings', 'service'], label: 'discount: 10', tone: 'data' }],
          },
          {
            title: 'Asha pays ₹432',
            caption: 'The service takes 10% off 48000 paise, charges 43200, saves the order, emails Asha and returns the total.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['service', 'code'], label: '43200', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Charged 43200 paise to card ending 4242\nSaved row: asha@example.com,43200\nEmail to asha@example.com: Order confirmed, 43200 paise', language: 'text' }],
          },
          {
            title: 'Friday afternoon: other code changes it',
            caption: 'The promotions screen wants to preview full prices, so it sets the discount to 0. Its author has no idea the checkout depends on this value.',
            focus: ['promo', 'settings'],
            activeEdges: ['p-g'],
            packets: [{ path: ['promo', 'settings'], label: 'set to 0' }],
            nodeState: { settings: { tone: 'warn', badge: 'changed' } },
            inspect: [{ label: 'AppSettings', content: 'discountPercent = 0', language: 'text' }],
          },
          {
            title: 'Friday night: the same order',
            caption: 'Your code places exactly the same order. Neither the checkout nor `OrderService` has changed. Only the shared value has.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            nodeState: { settings: { tone: 'warn', badge: 'discount = 0' } },
            packets: [{ path: ['code', 'service'], label: 'placeOrder(...)' }],
          },
          {
            title: 'The service reads 0',
            caption: 'The service reads the shared value again. This time it gets 0.',
            focus: ['service', 'settings'],
            activeEdges: ['s-g'],
            nodeState: { settings: { tone: 'warn', badge: 'discount = 0' } },
            packets: [{ path: ['settings', 'service'], label: 'discount: 0', tone: 'data' }],
          },
          {
            title: 'Asha pays ₹480',
            caption: 'Asha is charged ₹48 more for the same food. The bug lives in neither class you would look at first.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['service', 'code'], label: '48000', tone: 'error' }],
            nodeState: { service: { tone: 'error', badge: 'wrong total' }, settings: { tone: 'warn', badge: 'discount = 0' } },
            inspect: [{ label: 'Console', content: 'Charged 48000 paise to card ending 4242\nSaved row: asha@example.com,48000\nEmail to asha@example.com: Order confirmed, 48000 paise', language: 'text' }],
          },
          {
            title: 'Coupled, and nobody can see it',
            caption: 'The promotions screen and `OrderService` never mention each other, yet a change in one changed the behavior of the other. They are coupled through the global variable. No import, parameter or field shows it, which makes it the hardest coupling to spot.',
            focus: ['service', 'settings', 'promo'],
            activeEdges: ['s-g', 'p-g'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Structured design also named the common kinds of coupling. The table runs from tightest, where a change travels furthest, to loosest. You won’t need the names every day. You will need to recognize the shapes.',
    },
    {
      kind: 'table',
      caption: 'Kinds of coupling, from tightest to loosest, with food app examples.',
      columns: ['Kind', 'What it means', 'Example'],
      rows: [
        ['Content', 'One module reaches into another’s internals and changes them directly.', 'Checkout code that empties `order.items` because the list is a public field'],
        ['Common', 'Modules share a global variable that any of them can change.', '`AppSettings.discountPercent` above'],
        ['Control', 'One module passes a flag that tells the other which path to take.', '`confirm(customer, total, bySms)`'],
        ['Stamp', 'A whole object is passed when the receiver uses only part of it.', '`save(customer, total)`, which stores only the email'],
        ['Data', 'Only the simple values the receiver needs are passed.', '`save(email, total)`'],
      ],
    },
    {
      kind: 'text',
      text: 'Object-oriented code adds one more question: does a class depend on a **concrete class** or on an **interface**? Depending on an interface, as in [Abstraction and interfaces](lesson:abstraction-and-interfaces), means the class only knows the contract. Any implementation can be swapped in without touching it.\n\nThe ranking is a guide, not a law. Stamp coupling is often the right call: passing a whole `Customer` is fine when different receivers need different fields, as you’ll see next.\n\n**Coupling is how far a change travels. Hidden coupling travels without leaving footprints.**',
    },
    { kind: 'heading', text: 'Loosening the coupling' },
    {
      kind: 'text',
      text: 'Fix the two worst links first. The global discount becomes a constructor argument, so the dependency is out in the open and no other code can change it later. The `bySms` flag is replaced by an object that knows how to send. First, the contract for sending a message.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NotificationSender.java',
      caption: 'Anything that can deliver a message to a customer.',
      code: `public interface NotificationSender {
    void send(Customer customer, String text);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'notificationSender.ts',
          code: `interface NotificationSender {
  send(customer: Customer, text: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'It takes the whole `Customer` on purpose. Email needs the address and SMS needs the phone number. Each sender picks the field it needs, so the caller never has to know which one that is. Here is the email sender.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'EmailSender.java',
      caption: 'Sends to the customer’s email address.',
      code: `public class EmailSender implements NotificationSender {
    @Override
    public void send(Customer customer, String text) {
        System.out.println("Email to " + customer.getEmail() + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'emailSender.ts',
          code: `class EmailSender implements NotificationSender {
  send(customer: Customer, text: string): void {
    console.log(\`Email to \${customer.getEmail()}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'And the SMS sender, which reads the phone number instead.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsSender.java',
      caption: 'Sends to the customer’s phone.',
      code: `public class SmsSender implements NotificationSender {
    @Override
    public void send(Customer customer, String text) {
        System.out.println("SMS to " + customer.getPhone() + ": " + text);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'smsSender.ts',
          code: `class SmsSender implements NotificationSender {
  send(customer: Customer, text: string): void {
    console.log(\`SMS to \${customer.getPhone()}: \${text}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now `OrderService` gets the discount and a sender through its constructor. Look for three changes. The global is gone. The flag is gone. And `save` takes only the email, the one value it stores, so stamp coupling became data coupling.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderService.java',
      caption: 'OrderService with its dependencies passed in.',
      code: `public class OrderService {
    private final int discountPercent;
    private final NotificationSender sender;
    private final List<String> savedRows = new ArrayList<>();

    public OrderService(int discountPercent, NotificationSender sender) {
        if (discountPercent < 0 || discountPercent > 100) {
            throw new IllegalArgumentException("discount must be 0 to 100: " + discountPercent);
        }
        this.discountPercent = discountPercent;
        this.sender = sender;
    }

    public long placeOrder(Customer customer, List<OrderItem> items, String cardNumber) {
        long total = priceOf(items);
        charge(cardNumber, total);
        save(customer.getEmail(), total);
        sender.send(customer, "Order confirmed, " + total + " paise");
        return total;
    }

    private long priceOf(List<OrderItem> items) {
        long subtotal = 0;
        for (OrderItem item : items) {
            subtotal += item.subtotalPaise();
        }
        return subtotal - subtotal * discountPercent / 100;
    }

    private void charge(String cardNumber, long total) {
        String last4 = cardNumber.substring(cardNumber.length() - 4);
        System.out.println("Charged " + total + " paise to card ending " + last4);
    }

    private void save(String email, long total) {
        String row = email + "," + total;
        savedRows.add(row);
        System.out.println("Saved row: " + row);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderService.ts',
          code: `class OrderService {
  private readonly discountPercent: number;
  private readonly sender: NotificationSender;
  private readonly savedRows: string[] = [];

  constructor(discountPercent: number, sender: NotificationSender) {
    if (!Number.isInteger(discountPercent) || discountPercent < 0 || discountPercent > 100) {
      throw new RangeError(\`discount must be 0 to 100: \${discountPercent}\`);
    }
    this.discountPercent = discountPercent;
    this.sender = sender;
  }

  placeOrder(customer: Customer, items: OrderItem[], cardNumber: string): number {
    const total = this.priceOf(items);
    this.charge(cardNumber, total);
    this.save(customer.getEmail(), total);
    this.sender.send(customer, \`Order confirmed, \${total} paise\`);
    return total;
  }

  private priceOf(items: OrderItem[]): number {
    let subtotal = 0;
    for (const item of items) {
      subtotal += item.subtotalPaise();
    }
    return subtotal - Math.trunc((subtotal * this.discountPercent) / 100);
  }

  private charge(cardNumber: string, total: number): void {
    console.log(\`Charged \${total} paise to card ending \${cardNumber.slice(-4)}\`);
  }

  private save(email: string, total: number): void {
    const row = \`\${email},\${total}\`;
    this.savedRows.push(row);
    console.log(\`Saved row: \${row}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The constructor also rejects a discount outside 0 to 100, so a bad value fails as soon as the service is built. Now the code that builds the service makes both choices, in one place you can see.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The choices are made where the service is built.',
      code: `Customer asha = new Customer("Asha", "asha@example.com", "98765 43210");
List<OrderItem> items = List.of(
        new OrderItem(new MenuItem("Veg Burger", 18000), 2),
        new OrderItem(new MenuItem("Fries", 12000), 1));
OrderService service = new OrderService(10, new SmsSender());

service.placeOrder(asha, items, "4242424242424242");
// Charged 43200 paise to card ending 4242
// Saved row: asha@example.com,43200
// SMS to 98765 43210: Order confirmed, 43200 paise`,
      alternatives: [
        {
          language: 'ts',
          code: `const asha = new Customer('Asha', 'asha@example.com', '98765 43210');
const items = [
  new OrderItem(new MenuItem('Veg Burger', 18000), 2),
  new OrderItem(new MenuItem('Fries', 12000), 1),
];
const service = new OrderService(10, new SmsSender());

service.placeOrder(asha, items, '4242424242424242');
// Charged 43200 paise to card ending 4242
// Saved row: asha@example.com,43200
// SMS to 98765 43210: Order confirmed, 43200 paise`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The service charged ₹432 and sent the confirmation by SMS to Asha’s phone. Both decisions sit on one line: `new OrderService(10, new SmsSender())`. The promotions screen can’t change Asha’s price any more, because the service keeps its own private copy of the discount.\n\nHere is the new shape as a class diagram. Watch which lines `OrderService` has, and which it doesn’t.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'OrderService depends on a contract, not on a channel',
        width: 800,
        height: 400,
        nodes: [serviceAfter, senderIface, emailBox, smsBox],
        edges: [
          { id: 'svc-sender', from: 'svc2', to: 'sender', relation: 'association', toLabel: '1', hidden: true },
          { id: 'email-sender', from: 'email', to: 'sender', relation: 'implements', hidden: true },
          { id: 'sms-sender', from: 'sms', to: 'sender', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'Dependencies in plain sight',
            caption: 'The discount is now a private field set by the constructor. Anyone reading the class can see what it depends on, and no other code can change the value later.',
            focus: ['svc2'],
          },
          {
            title: 'One sender, behind a contract',
            caption: 'The solid line with an open arrowhead is an **association**: `OrderService` keeps a reference to one `NotificationSender` in a field. The `1` says exactly one.',
            show: ['sender', 'svc-sender'],
            focus: ['svc2', 'sender'],
            activeEdges: ['svc-sender'],
          },
          {
            title: 'Email is one implementation',
            caption: '`EmailSender` implements the interface. It knows about email addresses. `OrderService` does not.',
            show: ['email', 'email-sender'],
            focus: ['email', 'sender'],
            activeEdges: ['email-sender'],
          },
          {
            title: 'SMS is another',
            caption: '`SmsSender` keeps the same contract with the phone number. Thursday’s request, SMS by default, no longer means editing `OrderService` or passing a flag around.',
            show: ['sms', 'sms-sender'],
            focus: ['sms', 'sender'],
            activeEdges: ['sms-sender'],
          },
          {
            title: 'The lines that are not there',
            caption: 'No line joins `OrderService` to either sender class, and there is no line to a global settings class. A push notification sender would be one new class, with no edit to `OrderService`.',
            focus: ['svc2', 'sender', 'email', 'sms'],
            activeEdges: ['svc-sender', 'email-sender', 'sms-sender'],
            inspect: [{ label: 'Adding push notifications', content: 'new:      PushSender implements NotificationSender\nchanged:  the line that builds the service\nuntouched: OrderService', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'The coupling is lower now. Is `OrderService` finished?',
      answer: 'No. Its cohesion is still low. It still prices orders, charges cards and saves rows, so Monday’s discount rule, Tuesday’s UPI work and Wednesday’s database move would all still edit this one class. Loosening the links between classes did not change what is inside this one. The next lesson, [Single responsibility](lesson:single-responsibility), splits it by who asks for each kind of change.',
    },
    { kind: 'heading', text: 'How low is low enough?' },
    {
      kind: 'text',
      text: 'Zero coupling is not the goal. Classes must work together, or you would have many separate programs. Fowler makes the point that banning coupling would force everything into one big module, where the coupling is still there, only hidden inside.\n\nThe aim is coupling that is **few**, **visible** and **pointed at stable things**. A parameter or a field beats a global, because you can see it. An interface beats a concrete class, because it changes less often. And two classes that always change together probably belong in one.',
    },
    {
      kind: 'list',
      items: [
        '**To check coupling**, pick a class and ask: if I change it, which other classes must change too? A long answer means tight coupling.',
        '**To check cohesion**, list the reasons the class might change. More than one unrelated reason means low cohesion.',
        '**Look for hidden links**: global variables, shared objects that anyone can change, and flags that steer another class’s logic.',
        '**Check both together.** Splitting a class raises cohesion but adds links between the new classes. Merging removes links but can mix unrelated jobs.',
      ],
    },
    {
      kind: 'text',
      text: '**High cohesion means one kind of change lands in one place. Low coupling means it stops there.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'Robert C. Martin describes the single responsibility principle, the subject of the next lesson, in exactly these terms. He calls it "just another way to define cohesion and coupling". The other SOLID principles in this module are also tools for one of the two.',
    },
  ],
  takeaways: [
    '**Coupling** is how much modules depend on each other. If changing one forces a change in another, they are coupled.',
    '**Cohesion** is how well the parts of one module belong together. Measure it by asking what makes each part change.',
    'High cohesion means one kind of change lands in one place. Low coupling means it stops there.',
    'Global variables and control flags create the worst coupling, because nothing in a method’s signature shows them.',
    'Depending on an interface instead of a concrete class lets you swap implementations without editing the caller.',
  ],
  explainIt:
    'Coupling is how strongly modules depend on each other: if changing one forces changes in another, they are coupled. Cohesion is how well the parts inside one module belong together, and I judge it by asking what would make each part change. In a food delivery app, an `OrderService` that prices, charges, saves and notifies has low cohesion, because four unrelated kinds of request all edit it. If it also reads a global discount setting, any code that changes that setting can change a customer’s bill, and nothing in the service’s signature shows it. I would pass dependencies in through the constructor, depend on interfaces such as `NotificationSender`, and then split the class by reason for change. The goal is not zero coupling but few, visible links to stable things.',
  references: [
    {
      title: 'Reducing Coupling',
      url: 'https://martinfowler.com/ieeeSoftware/coupling.pdf',
      source: 'Martin Fowler, IEEE Software (2001)',
      note: 'A short column on what coupling is, why some is necessary, and how interfaces break dependencies.',
    },
    {
      title: 'The Single Responsibility Principle',
      url: 'https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html',
      source: 'Robert C. Martin, The Clean Code Blog (2014)',
      note: 'Traces coupling and cohesion from Constantine and Parnas to the single responsibility principle.',
    },
    {
      title: 'On the Criteria To Be Used in Decomposing Systems into Modules',
      url: 'https://wstomv.win.tue.nl/edu/2ip30/references/criteria_for_modularization.pdf',
      source: 'David L. Parnas, Communications of the ACM (1972)',
      note: 'The classic paper arguing that modules should hide design decisions that are likely to change.',
    },
  ],
});
