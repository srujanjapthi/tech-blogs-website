import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: before and after the facade ---------- */

const sub = (id: string, label: string, member: string, x: number, info: string): DiagramNode => ({
  id,
  label,
  kind: 'class',
  x,
  y: 400,
  members: [member],
  info,
});

const cInventory = sub('inv', 'InventoryService', '+ reserve(...): boolean', 100, '**InventoryService** keeps the price and stock of each menu item, and reserves or releases stock.');
const cPayment = sub('pay', 'PaymentService', '+ charge(...): boolean', 300, '**PaymentService** charges a card and says whether the payment went through.');
const cDelivery = sub('del', 'DeliveryService', '+ schedule(...): String', 500, '**DeliveryService** books a rider for an order and returns the delivery ID.');
const cNotify = sub('note', 'NotificationService', '+ send(...): void', 700, '**NotificationService** sends a message to a customer.');

const cCheckout: DiagramNode = {
  id: 'checkout',
  label: 'CheckoutController',
  kind: 'class',
  x: 230,
  y: 60,
  members: ['+ submit(...): void'],
  hidden: true,
  info: '**CheckoutController** handles the Place order button on the website.',
};

const cMobile: DiagramNode = {
  id: 'mobile',
  label: 'MobileOrderHandler',
  kind: 'class',
  x: 570,
  y: 60,
  members: ['+ handle(...): void'],
  hidden: true,
  info: '**MobileOrderHandler** handles orders from the mobile app. It stands for every other screen that places orders, such as the Reorder button.',
};

const cFacade: DiagramNode = {
  id: 'facade',
  label: 'OrderFacade',
  kind: 'class',
  x: 400,
  y: 210,
  members: ['+ placeOrder(...): Optional<String>'],
  hidden: true,
  info: '**OrderFacade**, the facade: the travel agent of the app. One method, `placeOrder(customerId, itemId, quantity, cardNumber)`, runs the whole recipe and returns the new order ID, or nothing if the order failed.',
};

const subIds = ['inv', 'pay', 'del', 'note'];
const directEdges = (from: string) =>
  subIds.map((to) => ({ id: `${from}-${to}`, from, to, relation: 'association' as const, hidden: true }));

/* ---------- Diagrams 2 and 3: placing an order at run time ---------- */

const rCheckout: DiagramNode = {
  id: 'checkout',
  label: 'checkout: CheckoutController',
  kind: 'object',
  x: 150,
  y: 60,
  w: 260,
  info: 'The controller behind the Place order button. It knows one object: the facade.',
};

const rFacade: DiagramNode = {
  id: 'facade',
  label: 'orders: OrderFacade',
  kind: 'object',
  x: 230,
  y: 250,
  w: 200,
  info: 'The facade. It knows the recipe for placing an order and the four services that carry it out.',
};

const rSub = (id: string, label: string, y: number, info: string): DiagramNode => ({
  id,
  label,
  kind: 'object',
  x: 625,
  y,
  w: 300,
  info,
});

const rInventory = rSub('inv', 'inventory: InventoryService', 60, 'Keeps the price and stock of each item. A veg burger costs ₹180, stored as 18000 paise.');
const rPayments = rSub('pay', 'payments: PaymentService', 170, 'Charges cards. In this lesson it declines any card ending in 0000.');
const rDelivery = rSub('del', 'delivery: DeliveryService', 280, 'Books a rider and hands back a delivery ID.');
const rNotify = rSub('note', 'notifications: NotificationService', 390, 'Sends messages to customers. Here it prints them.');

const runtimeNodes = [rCheckout, rFacade, rInventory, rPayments, rDelivery, rNotify];
const runtimeEdges = [
  { id: 'c-f', from: 'checkout', to: 'facade' },
  { id: 'f-inv', from: 'facade', to: 'inv' },
  { id: 'f-pay', from: 'facade', to: 'pay' },
  { id: 'f-del', from: 'facade', to: 'del' },
  { id: 'f-note', from: 'facade', to: 'note' },
];

/* ---------- Before the facade: a hurried copy of the recipe ---------- */

const lReorder: DiagramNode = {
  id: 'reorder',
  label: 'Reorder button',
  sublabel: 'its own copy of the recipe',
  kind: 'generic',
  x: 200,
  y: 170,
  w: 220,
  info: 'The handler behind the new Reorder button. It drives the services by hand, like the first `CheckoutController`, but its copy of the recipe forgets one step.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is 1:15 pm, and Asha taps Place order for two veg burgers at ₹180 each. Half a second later, her phone says “Order A-1001 confirmed”. In that half second, four parts of the app did their jobs in a fixed order. The restaurant’s stock went down by two. Her card was charged ₹360. A rider was booked. A confirmation went out.\n\nHad her card been declined, the two burgers would have had to go back into stock. Skip that, and they vanish from the count, one failed payment at a time. Let’s meet those four parts, then see what happens when every screen drives them by hand.',
    },
    { kind: 'heading', text: 'Four services, one job each' },
    {
      kind: 'text',
      text: 'A group of classes that work together on one area of the app is called a **subsystem**. Ours is made of four small, focused services. Each prints a line, so you can follow the order of calls.\n\nThe first keeps the menu’s prices and stock. Prices are whole paise, so ₹180 is stored as 18000.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'InventoryService.java',
      caption: 'Prices and stock for each menu item.',
      code: `import java.util.HashMap;
import java.util.Map;

public class InventoryService {
    private final Map<String, Long> pricesPaise = new HashMap<>();
    private final Map<String, Integer> stock = new HashMap<>();

    public void addItem(String itemId, long pricePaise, int quantity) {
        pricesPaise.put(itemId, pricePaise);
        stock.put(itemId, quantity);
    }

    public long getPricePaise(String itemId) {
        Long price = pricesPaise.get(itemId);
        if (price == null) {
            throw new IllegalArgumentException("Unknown item: " + itemId);
        }
        return price;
    }

    public int getStock(String itemId) {
        return stock.getOrDefault(itemId, 0);
    }

    public boolean reserve(String itemId, int quantity) {
        int available = getStock(itemId);
        if (available < quantity) {
            System.out.println("Inventory: only " + available + " x " + itemId + " left");
            return false;
        }
        stock.put(itemId, available - quantity);
        System.out.println("Inventory: reserved " + quantity + " x " + itemId);
        return true;
    }

    public void release(String itemId, int quantity) {
        stock.put(itemId, getStock(itemId) + quantity);
        System.out.println("Inventory: released " + quantity + " x " + itemId);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'inventoryService.ts',
          code: `class InventoryService {
  private readonly pricesPaise = new Map<string, number>();
  private readonly stock = new Map<string, number>();

  addItem(itemId: string, pricePaise: number, quantity: number): void {
    this.pricesPaise.set(itemId, pricePaise);
    this.stock.set(itemId, quantity);
  }

  getPricePaise(itemId: string): number {
    const price = this.pricesPaise.get(itemId);
    if (price === undefined) {
      throw new RangeError(\`Unknown item: \${itemId}\`);
    }
    return price;
  }

  getStock(itemId: string): number {
    return this.stock.get(itemId) ?? 0;
  }

  reserve(itemId: string, quantity: number): boolean {
    const available = this.getStock(itemId);
    if (available < quantity) {
      console.log(\`Inventory: only \${available} x \${itemId} left\`);
      return false;
    }
    this.stock.set(itemId, available - quantity);
    console.log(\`Inventory: reserved \${quantity} x \${itemId}\`);
    return true;
  }

  release(itemId: string, quantity: number): void {
    this.stock.set(itemId, this.getStock(itemId) + quantity);
    console.log(\`Inventory: released \${quantity} x \${itemId}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`reserve` says no when there is not enough stock, and `release` puts stock back. Reserving simply lowers the count here. A real system would track reserved and sold items separately.\n\nThe payment service charges a card. So that we can see a failure, it declines any card ending in `0000`. It prints 36000 paise as ₹360.00.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentService.java',
      caption: 'Charges a card. Cards ending in 0000 are declined.',
      code: `public class PaymentService {
    public boolean charge(String cardNumber, long amountPaise) {
        String last4 = cardNumber.substring(cardNumber.length() - 4);
        if (last4.equals("0000")) {
            System.out.println("Payment: card ending 0000 declined");
            return false;
        }
        String rupees = String.format("₹%d.%02d", amountPaise / 100, amountPaise % 100);
        System.out.println("Payment: charged " + rupees + " to card ending " + last4);
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paymentService.ts',
          code: `class PaymentService {
  charge(cardNumber: string, amountPaise: number): boolean {
    const last4 = cardNumber.slice(-4);
    if (last4 === '0000') {
      console.log('Payment: card ending 0000 declined');
      return false;
    }
    const rupees = \`₹\${Math.floor(amountPaise / 100)}.\${String(amountPaise % 100).padStart(2, '0')}\`;
    console.log(\`Payment: charged \${rupees} to card ending \${last4}\`);
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The amount stays in whole paise. Only the printed text splits it into rupees and paise, so nothing is ever rounded.\n\nThe delivery service books a rider and returns a delivery ID, numbered from 1.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryService.java',
      caption: 'Books a delivery and returns its ID.',
      code: `public class DeliveryService {
    private int nextId = 1;

    public String schedule(String orderId, String customerId) {
        String deliveryId = "DLV-" + nextId++;
        System.out.println("Delivery: " + deliveryId + " booked for order " + orderId + " to " + customerId);
        return deliveryId;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deliveryService.ts',
          code: `class DeliveryService {
  private nextId = 1;

  schedule(orderId: string, customerId: string): string {
    const deliveryId = \`DLV-\${this.nextId++}\`;
    console.log(\`Delivery: \${deliveryId} booked for order \${orderId} to \${customerId}\`);
    return deliveryId;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Last, the notification service sends a message to a customer. A real one would send an SMS or a push notification. Ours prints it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NotificationService.java',
      caption: 'Sends a message to a customer.',
      code: `public class NotificationService {
    public void send(String customerId, String message) {
        System.out.println("Notify " + customerId + ": " + message);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'notificationService.ts',
          code: `class NotificationService {
  send(customerId: string, message: string): void {
    console.log(\`Notify \${customerId}: \${message}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'None of the four knows the others exist. **Each service does one job well. Someone still has to run them in order.**',
    },
    { kind: 'heading', text: 'The first version: every caller knows the recipe' },
    {
      kind: 'text',
      text: 'The website’s Place order button is handled by a `CheckoutController`. The first version talks to all four services itself. Read `submit` as a recipe: reserve the stock, look up the price, charge the card, put the stock back if the charge fails, book a rider, tell the customer.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutController.java',
      caption: 'The first version: the controller drives the whole subsystem by hand.',
      code: `public class CheckoutController {
    private final InventoryService inventory;
    private final PaymentService payments;
    private final DeliveryService delivery;
    private final NotificationService notifications;
    private int nextOrderNumber = 1001;

    public CheckoutController(InventoryService inventory, PaymentService payments,
                              DeliveryService delivery, NotificationService notifications) {
        this.inventory = inventory;
        this.payments = payments;
        this.delivery = delivery;
        this.notifications = notifications;
    }

    public void submit(String customerId, String itemId, int quantity, String cardNumber) {
        if (!inventory.reserve(itemId, quantity)) {
            notifications.send(customerId, "Sorry, " + itemId + " is sold out");
            System.out.println("Checkout: order failed");
            return;
        }
        long totalPaise = inventory.getPricePaise(itemId) * quantity;
        if (!payments.charge(cardNumber, totalPaise)) {
            inventory.release(itemId, quantity);
            notifications.send(customerId, "Payment declined, nothing was charged");
            System.out.println("Checkout: order failed");
            return;
        }
        String orderId = "A-" + nextOrderNumber++;
        String deliveryId = delivery.schedule(orderId, customerId);
        notifications.send(customerId, "Order " + orderId + " confirmed, delivery " + deliveryId);
        System.out.println("Checkout: order " + orderId + " placed");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutController.ts',
          code: `class CheckoutController {
  private readonly inventory: InventoryService;
  private readonly payments: PaymentService;
  private readonly delivery: DeliveryService;
  private readonly notifications: NotificationService;
  private nextOrderNumber = 1001;

  constructor(
    inventory: InventoryService,
    payments: PaymentService,
    delivery: DeliveryService,
    notifications: NotificationService,
  ) {
    this.inventory = inventory;
    this.payments = payments;
    this.delivery = delivery;
    this.notifications = notifications;
  }

  submit(customerId: string, itemId: string, quantity: number, cardNumber: string): void {
    if (!this.inventory.reserve(itemId, quantity)) {
      this.notifications.send(customerId, \`Sorry, \${itemId} is sold out\`);
      console.log('Checkout: order failed');
      return;
    }
    const totalPaise = this.inventory.getPricePaise(itemId) * quantity;
    if (!this.payments.charge(cardNumber, totalPaise)) {
      this.inventory.release(itemId, quantity);
      this.notifications.send(customerId, 'Payment declined, nothing was charged');
      console.log('Checkout: order failed');
      return;
    }
    const orderId = \`A-\${this.nextOrderNumber++}\`;
    const deliveryId = this.delivery.schedule(orderId, customerId);
    this.notifications.send(customerId, \`Order \${orderId} confirmed, delivery \${deliveryId}\`);
    console.log(\`Checkout: order \${orderId} placed\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'This controller has to know four services, their exact methods, the order to call them in, and the cleanup when one says no. On day one, that works. Then the mobile app needs to place orders too, and so does a new Reorder button.',
    },
    {
      kind: 'list',
      items: [
        '**The recipe is copied.** Each caller repeats the same steps in the same order. A new rule, such as checking the delivery area before charging the card, must be added to every copy.',
        '**Copies drift.** The Reorder button was written in a hurry and forgets `release` after a declined card. Burgers now leak out of stock, one failed order at a time.',
        '**Callers are tied to everything.** Rename one method in `PaymentService`, and every caller breaks.',
        '**The controller does two jobs.** Turning a button press into a response is its job. Running the order process is not.',
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The Reorder button’s copy forgets one step',
        width: 800,
        height: 340,
        nodes: [lReorder, rInventory, rPayments, { ...rNotify, y: 280 }],
        edges: [
          { id: 'r-inv', from: 'reorder', to: 'inv' },
          { id: 'r-pay', from: 'reorder', to: 'pay' },
          { id: 'r-note', from: 'reorder', to: 'note' },
        ],
        steps: [
          {
            title: 'Ravi taps Reorder',
            caption: 'Ravi reorders two veg burgers with his card ending in 0000. The Reorder button runs its own copy of the recipe, written in a hurry.',
            focus: ['reorder'],
            inspect: [{ label: 'inventory stock', content: 'veg-burger: 5', language: 'text' }],
          },
          {
            title: 'Reserve the stock',
            caption: 'The copy starts the right way: it reserves two burgers, and the inventory says yes.',
            focus: ['reorder', 'inv'],
            activeEdges: ['r-inv'],
            packets: [
              { path: ['reorder', 'inv'], label: 'reserve(…, 2)' },
              { path: ['inv', 'reorder'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'inventory stock', content: 'veg-burger: 5  ->  3', language: 'text' }],
          },
          {
            title: 'Work out the total',
            caption: 'It looks up the price, 18000 paise, and multiplies by two.',
            focus: ['reorder', 'inv'],
            activeEdges: ['r-inv'],
            packets: [
              { path: ['reorder', 'inv'], label: 'getPricePaise(…)' },
              { path: ['inv', 'reorder'], label: '18000', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Total', content: 'totalPaise = 18000 * 2 = 36000   (₹360)', language: 'text' }],
          },
          {
            title: 'The charge fails',
            caption: 'The payment service declines the card and returns `false`.',
            focus: ['reorder', 'pay'],
            activeEdges: ['r-pay'],
            nodeState: { pay: { tone: 'error', badge: 'declined' } },
            packets: [
              { path: ['reorder', 'pay'], label: 'charge(…, 36000)' },
              { path: ['pay', 'reorder'], label: 'false', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'Payment: card ending 0000 declined', language: 'text' }],
          },
          {
            title: 'The release is missing',
            caption: 'A careful copy would call `release` next. This one goes straight to telling Ravi that his payment was declined.',
            focus: ['reorder', 'note'],
            activeEdges: ['r-note'],
            nodeState: { reorder: { tone: 'warn', badge: 'no release' } },
            packets: [{ path: ['reorder', 'note'], label: 'send(ravi, …)' }],
          },
          {
            title: 'Two burgers vanish',
            caption: 'Nobody bought them, yet the count says 3. Every declined reorder loses two more, while the controller’s careful copy keeps working. One recipe, two copies, two behaviors.',
            focus: ['reorder', 'inv'],
            nodeState: { inv: { tone: 'error', badge: '3, should be 5' } },
            inspect: [{ label: 'inventory stock', content: 'veg-burger: 3   (nobody bought the other 2)', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Four problems, one root: every caller knows *how* to place an order. **Callers should only have to say what they want.**',
    },
    { kind: 'heading', text: 'One door in front of the subsystem' },
    {
      kind: 'text',
      text: 'What if the recipe lived in exactly one class? Every screen would make one call that says what it wants: place this order. That class would run the four services in order and clean up when one fails. The services would not change at all.\n\nThis idea has a name: the **Facade** pattern. A facade is a class that offers one simple interface to a whole subsystem. Its methods match tasks, such as “place an order”, not the steps behind them.\n\nRefactoring.Guru describes it as a pattern that "provides a simplified interface to a library, a framework, or any other complex set of classes." The word comes from buildings: the facade is the front, the one face people see.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The travel agent',
      text: 'Meera is going to Goa for a friend’s wedding. She could book it all herself: a train ticket on the railway site, a hotel on another app, a cab from the station on a third, each with its own rules. And if the hotel turned out to be full after she had paid for the train, cancelling the ticket would be her problem.\n\nInstead, she calls a travel agent: “Goa, 12 to 15 March, one person.” The agent books all three and calls back with one answer. If the hotel is full, the agent cancels the train ticket before calling her. And if Meera ever wants to book just a cab herself, nothing stops her.',
    },
    {
      kind: 'table',
      caption: 'Every part of the trip has a partner in the design.',
      columns: ['On Meera’s trip', 'In the pattern', 'In the food app'],
      rows: [
        ['Meera', 'The **client**: wants one thing done', '`CheckoutController`'],
        ['The travel agent', 'The **facade**: one simple way in', '`OrderFacade`'],
        ['The railway, the hotel, the cab company', 'The **subsystem**: the classes that do the real work', 'The four services'],
        ['“Goa, 12 to 15 March, one person”', 'One task-shaped method', '`placeOrder(...)`'],
        ['Hotel full, so the train ticket is cancelled', 'Cleanup when a step fails', 'Card declined, so the stock is released'],
        ['Meera books a cab herself one day', 'A door, not a wall', 'An admin screen calls `InventoryService` directly'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Subsystem', meaning: 'A group of classes that together handle one area of the app. Here: the four order services.' },
        { term: 'Facade', meaning: 'A class with a small, task-shaped interface that runs the subsystem for its callers. Here: `OrderFacade`.' },
        { term: 'Client', meaning: 'Code that uses the facade instead of the subsystem. Here: `CheckoutController`.' },
        { term: 'Orchestrate', meaning: 'To call several objects in a set order and handle their results, as a facade does.' },
      ],
    },
    {
      kind: 'text',
      text: '**You tell the agent what you want. The agent knows how.**',
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'Here is the class diagram before and after the facade. In the boxes, `(...)` stands for the parameters, which you will see in the code. Count the lines.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Clients depend on one facade instead of four services',
        width: 800,
        height: 460,
        nodes: [cInventory, cPayment, cDelivery, cNotify, cCheckout, cMobile, cFacade],
        edges: [
          ...directEdges('checkout'),
          ...directEdges('mobile'),
          { id: 'facade-inv', from: 'facade', to: 'inv', relation: 'association', hidden: true },
          { id: 'facade-pay', from: 'facade', to: 'pay', relation: 'association', hidden: true },
          { id: 'facade-del', from: 'facade', to: 'del', relation: 'association', hidden: true },
          { id: 'facade-note', from: 'facade', to: 'note', relation: 'association', hidden: true },
          { id: 'checkout-facade', from: 'checkout', to: 'facade', relation: 'association', hidden: true },
          { id: 'mobile-facade', from: 'mobile', to: 'facade', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'The subsystem',
            caption: 'The four services, each with one job. They are the railway, the hotel and the cab company of our app.',
            focus: ['inv', 'pay', 'del', 'note'],
          },
          {
            title: 'One client, four dependencies',
            caption: 'The first `CheckoutController` holds all four services in fields. The solid arrows are associations. It must know each service’s methods and the order to call them in.',
            show: ['checkout', 'checkout-inv', 'checkout-pay', 'checkout-del', 'checkout-note'],
            focus: ['checkout', 'inv', 'pay', 'del', 'note'],
            activeEdges: ['checkout-inv', 'checkout-pay', 'checkout-del', 'checkout-note'],
          },
          {
            title: 'A second client, four more',
            caption: 'The mobile app’s handler needs the same recipe, so it needs the same four services. That makes eight lines, and every new caller adds four more.',
            show: ['mobile', 'mobile-inv', 'mobile-pay', 'mobile-del', 'mobile-note'],
            focus: ['checkout', 'mobile', 'inv', 'pay', 'del', 'note'],
            activeEdges: ['mobile-inv', 'mobile-pay', 'mobile-del', 'mobile-note'],
            nodeState: { checkout: { tone: 'warn', badge: 'knows 4' }, mobile: { tone: 'warn', badge: 'knows 4' } },
          },
          {
            title: 'The facade takes over the recipe',
            caption: '`OrderFacade` now holds the four services. The steps of placing an order live in its one public method, `placeOrder`.',
            hide: ['checkout-inv', 'checkout-pay', 'checkout-del', 'checkout-note', 'mobile-inv', 'mobile-pay', 'mobile-del', 'mobile-note'],
            show: ['facade', 'facade-inv', 'facade-pay', 'facade-del', 'facade-note'],
            focus: ['facade', 'inv', 'pay', 'del', 'note'],
            activeEdges: ['facade-inv', 'facade-pay', 'facade-del', 'facade-note'],
          },
          {
            title: 'Clients know only the facade',
            caption: 'Each client now has one dependency, like Meera with one phone number to call. A third client adds one line, not four.',
            show: ['checkout-facade', 'mobile-facade'],
            focus: ['checkout', 'mobile', 'facade'],
            activeEdges: ['checkout-facade', 'mobile-facade'],
            nodeState: { checkout: { tone: 'ok', badge: 'knows 1' }, mobile: { tone: 'ok', badge: 'knows 1' } },
          },
          {
            title: 'The subsystem does not know the facade',
            caption: 'No arrow points from a service up to the facade. The services did not change at all. Other code, such as an admin screen that corrects stock, can still use a service directly.',
            focus: ['facade', 'inv', 'pay', 'del', 'note'],
            activeEdges: ['facade-inv', 'facade-pay', 'facade-del', 'facade-note'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Arrows point down from the clients to the facade, and from the facade to the services. None point back up. **A facade knows its subsystem. The subsystem never knows the facade.**',
    },
    { kind: 'heading', text: 'Building the facade' },
    {
      kind: 'text',
      text: 'The facade receives the four services through its constructor, as [Dependency inversion](lesson:dependency-inversion) recommends, so tests can pass in fakes. Its one public method holds the recipe that used to live in the controller.\n\nIt returns an `Optional<String>`. `Optional` is Java’s standard box for “a value, or nothing”: here, the new order ID, or empty if the order failed. The TypeScript version returns `string | null`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderFacade.java',
      caption: 'The facade: one method that runs the whole order process.',
      code: `import java.util.Optional;

public class OrderFacade {
    private final InventoryService inventory;
    private final PaymentService payments;
    private final DeliveryService delivery;
    private final NotificationService notifications;
    private int nextOrderNumber = 1001;

    public OrderFacade(InventoryService inventory, PaymentService payments,
                       DeliveryService delivery, NotificationService notifications) {
        this.inventory = inventory;
        this.payments = payments;
        this.delivery = delivery;
        this.notifications = notifications;
    }

    /** Places an order. Returns the new order ID, or empty if the order failed. */
    public Optional<String> placeOrder(String customerId, String itemId, int quantity, String cardNumber) {
        if (!inventory.reserve(itemId, quantity)) {
            notifications.send(customerId, "Sorry, " + itemId + " is sold out");
            return Optional.empty();
        }
        long totalPaise = inventory.getPricePaise(itemId) * quantity;
        if (!payments.charge(cardNumber, totalPaise)) {
            inventory.release(itemId, quantity);
            notifications.send(customerId, "Payment declined, nothing was charged");
            return Optional.empty();
        }
        String orderId = "A-" + nextOrderNumber++;
        String deliveryId = delivery.schedule(orderId, customerId);
        notifications.send(customerId, "Order " + orderId + " confirmed, delivery " + deliveryId);
        return Optional.of(orderId);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderFacade.ts',
          code: `class OrderFacade {
  private readonly inventory: InventoryService;
  private readonly payments: PaymentService;
  private readonly delivery: DeliveryService;
  private readonly notifications: NotificationService;
  private nextOrderNumber = 1001;

  constructor(
    inventory: InventoryService,
    payments: PaymentService,
    delivery: DeliveryService,
    notifications: NotificationService,
  ) {
    this.inventory = inventory;
    this.payments = payments;
    this.delivery = delivery;
    this.notifications = notifications;
  }

  /** Places an order. Returns the new order ID, or null if the order failed. */
  placeOrder(customerId: string, itemId: string, quantity: number, cardNumber: string): string | null {
    if (!this.inventory.reserve(itemId, quantity)) {
      this.notifications.send(customerId, \`Sorry, \${itemId} is sold out\`);
      return null;
    }
    const totalPaise = this.inventory.getPricePaise(itemId) * quantity;
    if (!this.payments.charge(cardNumber, totalPaise)) {
      this.inventory.release(itemId, quantity);
      this.notifications.send(customerId, 'Payment declined, nothing was charged');
      return null;
    }
    const orderId = \`A-\${this.nextOrderNumber++}\`;
    const deliveryId = this.delivery.schedule(orderId, customerId);
    this.notifications.send(customerId, \`Order \${orderId} confirmed, delivery \${deliveryId}\`);
    return orderId;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The body is the same recipe, moved, not rewritten. Only the ending differs: instead of printing “order placed”, the facade returns the result, and each caller decides how to show it.\n\nThe controller shrinks to its real job: pass the request on and turn the result into a response. In Java, `ifPresentOrElse` runs its first function when the `Optional` holds a value, and its second when it is empty.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutController.java',
      caption: 'The client, after: one dependency, one call.',
      code: `public class CheckoutController {
    private final OrderFacade orders;

    public CheckoutController(OrderFacade orders) {
        this.orders = orders;
    }

    public void submit(String customerId, String itemId, int quantity, String cardNumber) {
        orders.placeOrder(customerId, itemId, quantity, cardNumber).ifPresentOrElse(
                orderId -> System.out.println("Checkout: order " + orderId + " placed"),
                () -> System.out.println("Checkout: order failed"));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutController.ts',
          code: `class CheckoutController {
  private readonly orders: OrderFacade;

  constructor(orders: OrderFacade) {
    this.orders = orders;
  }

  submit(customerId: string, itemId: string, quantity: number, cardNumber: string): void {
    const orderId = this.orders.placeOrder(customerId, itemId, quantity, cardNumber);
    if (orderId !== null) {
      console.log(\`Checkout: order \${orderId} placed\`);
    } else {
      console.log('Checkout: order failed');
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Four fields became one, and a recipe became one call. Now the lunch rush. The restaurant has five veg burgers at ₹180 each. Asha orders two with a good card. Ravi orders two with a card that will be declined.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Wiring the subsystem behind the facade, and two orders.',
      code: `public class Main {
    public static void main(String[] args) {
        InventoryService inventory = new InventoryService();
        inventory.addItem("veg-burger", 18000, 5);
        OrderFacade orders = new OrderFacade(
                inventory, new PaymentService(), new DeliveryService(), new NotificationService());
        CheckoutController checkout = new CheckoutController(orders);

        checkout.submit("asha", "veg-burger", 2, "4242424242424242");
        checkout.submit("ravi", "veg-burger", 2, "4000000000000000");
        System.out.println("Veg burgers left: " + inventory.getStock("veg-burger"));
    }
}

// Output:
// Inventory: reserved 2 x veg-burger
// Payment: charged ₹360.00 to card ending 4242
// Delivery: DLV-1 booked for order A-1001 to asha
// Notify asha: Order A-1001 confirmed, delivery DLV-1
// Checkout: order A-1001 placed
// Inventory: reserved 2 x veg-burger
// Payment: card ending 0000 declined
// Inventory: released 2 x veg-burger
// Notify ravi: Payment declined, nothing was charged
// Checkout: order failed
// Veg burgers left: 3`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const inventory = new InventoryService();
inventory.addItem('veg-burger', 18000, 5);
const orders = new OrderFacade(inventory, new PaymentService(), new DeliveryService(), new NotificationService());
const checkout = new CheckoutController(orders);

checkout.submit('asha', 'veg-burger', 2, '4242424242424242');
checkout.submit('ravi', 'veg-burger', 2, '4000000000000000');
console.log(\`Veg burgers left: \${inventory.getStock('veg-burger')}\`);

// Output:
// Inventory: reserved 2 x veg-burger
// Payment: charged ₹360.00 to card ending 4242
// Delivery: DLV-1 booked for order A-1001 to asha
// Notify asha: Order A-1001 confirmed, delivery DLV-1
// Checkout: order A-1001 placed
// Inventory: reserved 2 x veg-burger
// Payment: card ending 0000 declined
// Inventory: released 2 x veg-burger
// Notify ravi: Payment declined, nothing was charged
// Checkout: order failed
// Veg burgers left: 3`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** `Main` is the one place that knows all the parts: it builds the services, hands them to the facade, and hands the facade to the controller. After that, the controller made just two calls.\n\nAsha’s order ran all four services, and she paid ₹360. Ravi’s order stopped at the payment, and the facade put his two burgers back, so three are left, not one.',
    },
    { kind: 'heading', text: 'One call, many steps' },
    {
      kind: 'text',
      text: 'Here is Asha’s order, call by call. The controller makes one call. Everything else happens behind the facade.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'placeOrder when everything works',
        width: 800,
        height: 430,
        nodes: runtimeNodes,
        edges: runtimeEdges,
        steps: [
          {
            title: 'One call from the client',
            caption: 'The controller calls `placeOrder("asha", "veg-burger", 2, card)`. That is the only call it makes, like Meera’s one phone call to the agent.',
            focus: ['checkout', 'facade'],
            activeEdges: ['c-f'],
            packets: [{ path: ['checkout', 'facade'], label: 'placeOrder(…)' }],
          },
          {
            title: 'Reserve the stock',
            caption: 'The facade asks the inventory to reserve two veg burgers. There are five, so it can, and it answers `true`.',
            focus: ['facade', 'inv'],
            activeEdges: ['f-inv'],
            packets: [
              { path: ['facade', 'inv'], label: 'reserve(…, 2)' },
              { path: ['inv', 'facade'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'inventory stock', content: 'veg-burger: 5  ->  3', language: 'text' }],
          },
          {
            title: 'Work out the total',
            caption: 'The facade asks for the price, 18000 paise, and multiplies by the quantity.',
            focus: ['facade', 'inv'],
            activeEdges: ['f-inv'],
            packets: [
              { path: ['facade', 'inv'], label: 'getPricePaise(…)' },
              { path: ['inv', 'facade'], label: '18000', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Inside placeOrder', content: 'totalPaise = 18000 * 2 = 36000   (₹360)', language: 'text' }],
          },
          {
            title: 'Charge the card',
            caption: 'The facade charges 36000 paise to the card ending in 4242. The payment goes through.',
            focus: ['facade', 'pay'],
            activeEdges: ['f-pay'],
            packets: [
              { path: ['facade', 'pay'], label: 'charge(…, 36000)' },
              { path: ['pay', 'facade'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'Payment: charged ₹360.00 to card ending 4242', language: 'text' }],
          },
          {
            title: 'Book the delivery',
            caption: 'The facade gives the order its ID, `A-1001`, and books a rider. The delivery service returns `DLV-1`.',
            focus: ['facade', 'del'],
            activeEdges: ['f-del'],
            packets: [
              { path: ['facade', 'del'], label: 'schedule(A-1001…)' },
              { path: ['del', 'facade'], label: '"DLV-1"', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Tell the customer',
            caption: 'The facade sends Asha a confirmation with both IDs. `send` returns nothing, so the facade moves on.',
            focus: ['facade', 'note'],
            activeEdges: ['f-note'],
            packets: [{ path: ['facade', 'note'], label: 'send(asha, …)' }],
            inspect: [{ label: 'Console', content: 'Notify asha: Order A-1001 confirmed, delivery DLV-1', language: 'text' }],
          },
          {
            title: 'One answer back',
            caption: 'The facade returns the order ID. The controller never learned that four services were involved.',
            focus: ['checkout', 'facade'],
            activeEdges: ['c-f'],
            nodeState: { checkout: { tone: 'ok', badge: 'placed' } },
            packets: [{ path: ['facade', 'checkout'], label: 'A-1001', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Checkout: order A-1001 placed', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Ravi’s order shows the bigger win. The rule “put the stock back if the payment fails” now lives in exactly one place, the way the agent cancels the train ticket when the hotel is full.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'placeOrder when the payment is declined',
        width: 800,
        height: 430,
        nodes: runtimeNodes,
        edges: runtimeEdges,
        steps: [
          {
            title: 'The same single call',
            caption: 'The controller calls `placeOrder("ravi", "veg-burger", 2, card)`, this time with a card ending in 0000.',
            focus: ['checkout', 'facade'],
            activeEdges: ['c-f'],
            packets: [{ path: ['checkout', 'facade'], label: 'placeOrder(…)' }],
          },
          {
            title: 'Reserve the stock',
            caption: 'Three veg burgers are left, so two are reserved.',
            focus: ['facade', 'inv'],
            activeEdges: ['f-inv'],
            packets: [
              { path: ['facade', 'inv'], label: 'reserve(…, 2)' },
              { path: ['inv', 'facade'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'inventory stock', content: 'veg-burger: 3  ->  1', language: 'text' }],
          },
          {
            title: 'Work out the total',
            caption: 'Same price, same quantity: 36000 paise.',
            focus: ['facade', 'inv'],
            activeEdges: ['f-inv'],
            packets: [
              { path: ['facade', 'inv'], label: 'getPricePaise(…)' },
              { path: ['inv', 'facade'], label: '18000', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The charge fails',
            caption: 'The payment service declines the card and returns `false`.',
            focus: ['facade', 'pay'],
            activeEdges: ['f-pay'],
            nodeState: { pay: { tone: 'error', badge: 'declined' } },
            packets: [
              { path: ['facade', 'pay'], label: 'charge(…, 36000)' },
              { path: ['pay', 'facade'], label: 'false', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'Payment: card ending 0000 declined', language: 'text' }],
          },
          {
            title: 'Put the stock back',
            caption: 'The facade releases the two reserved burgers. Every client gets this cleanup, because no client has to remember it.',
            focus: ['facade', 'inv'],
            activeEdges: ['f-inv'],
            packets: [{ path: ['facade', 'inv'], label: 'release(…, 2)' }],
            inspect: [
              { label: 'inventory stock', content: 'veg-burger: 1  ->  3', language: 'text' },
              { label: 'Console', content: 'Inventory: released 2 x veg-burger', language: 'text' },
            ],
          },
          {
            title: 'Tell the customer',
            caption: 'Ravi learns that the payment was declined and nothing was charged. The facade never calls the delivery service, so no rider is booked.',
            focus: ['facade', 'note', 'del'],
            nodeState: { del: { badge: 'not called' } },
            activeEdges: ['f-note'],
            packets: [{ path: ['facade', 'note'], label: 'send(ravi, …)' }],
            inspect: [{ label: 'Console', content: 'Notify ravi: Payment declined, nothing was charged', language: 'text' }],
          },
          {
            title: 'An empty answer',
            caption: 'The facade returns an empty `Optional`, and the controller reports the failure. Three burgers are left, exactly as many as before Ravi tried.',
            focus: ['checkout', 'facade'],
            activeEdges: ['c-f'],
            nodeState: { checkout: { tone: 'warn', badge: 'failed' } },
            packets: [{ path: ['facade', 'checkout'], label: 'empty', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Checkout: order failed', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The Reorder button from earlier cannot forget the cleanup any more, because it never runs the recipe. **Write the hard rule once, behind the facade, and every caller gets it for free.**',
    },
    { kind: 'heading', text: 'A facade is a door, not a wall' },
    {
      kind: 'text',
      text: 'A facade adds a simpler way in. It does not have to block the other ways, just as the travel agent does not stop Meera from booking a cab herself. An admin screen that corrects stock counts should call `InventoryService` directly, not go through `OrderFacade`.\n\nIf you *do* want to hide the subsystem, that is a separate decision. In Java you can put the services and the facade in one package and make only the facade public. The pattern is about simplicity, not secrecy.',
    },
    {
      kind: 'think',
      question: 'The team wants to add refunds, menu editing and restaurant payouts. Should they all become methods on `OrderFacade`?',
      answer: 'No. They are different tasks for different callers, using different parts of the system. One class for all of them becomes a **God object**: one class that knows everything and changes for every reason, which breaks the [Single responsibility principle](lesson:single-responsibility). Give each area its own facade, such as `OrderFacade`, `MenuFacade` and `PayoutFacade`. A facade may also use another facade. A travel agent books trips, not tax returns.',
    },
    { kind: 'heading', text: 'Facades you already use' },
    {
      kind: 'text',
      text: 'Java’s `Files.readString(path)` works like a small facade. One call opens the file, reads its bytes, decodes them into text and closes the file. Its documentation promises that "the file is closed when all content have been read or an I/O error, or other runtime exception, is thrown." Doing the same by hand takes a stream, a decoder and careful cleanup.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'SLF4J, a widely used Java logging library, has the pattern in its name: Simple Logging Facade for Java. Its website says it "serves as a simple facade or abstraction for various logging frameworks", naming java.util.logging, logback and log4j, so that the end user can choose the logging framework at deployment time. Application code calls SLF4J, and never the logging library behind it.',
    },
    {
      kind: 'text',
      text: 'The same idea appears at the scale of whole systems. An API gateway gives outside clients one entry point in front of many back-end services ([Reverse proxies and API gateways](lesson:system-design/reverse-proxies-and-api-gateways)). And in a layered application, a service class often acts as a facade over repositories and other services, as [Layered architecture and MVC](lesson:layered-architecture-and-mvc) shows.',
    },
    { kind: 'heading', text: 'When to use a facade, and when not' },
    {
      kind: 'list',
      items: [
        '**Use one** when several callers repeat the same sequence of calls into a group of classes.',
        '**Use one** when a subsystem has many classes but most callers need only a few common tasks.',
        '**Use one** to give a layer or module one entry point, so other modules depend on it and not on its insides.',
        '**Skip it** when there is one caller and one or two calls. A facade would only add a class to read.',
        '**Skip it** when callers genuinely need the subsystem’s full flexibility. Forcing them through a narrow facade just pushes them to work around it.',
      ],
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'table',
      columns: ['Pattern', 'How it compares'],
      rows: [
        ['[Adapter](lesson:adapter)', 'An adapter makes an existing interface usable by code that expects a different one, and usually wraps one object. A facade invents a new, simpler interface for many objects.'],
        ['[Mediator](lesson:mediator)', 'Both sit in the middle of many classes. The subsystem behind a facade does not know the facade exists. In Mediator, the classes know the mediator and talk to each other only through it, like members of a WhatsApp group.'],
        ['[Proxy](lesson:proxy)', 'A proxy has the same interface as one real object and can stand in for it. A facade has its own interface and cannot stand in for any one service.'],
        ['[Singleton](lesson:singleton)', 'One facade object is usually enough. Create it once where the app is wired together and pass it in, rather than making it a Singleton.'],
      ],
    },
  ],
  takeaways: [
    'A **facade** gives one simple, task-shaped interface to a group of classes, and calls them in the right order behind the scenes, like a travel agent booking your train, hotel and cab.',
    'It removes copied recipes from callers, so rules such as “release the stock if the payment fails” live in one place.',
    'Clients depend on one class instead of many. The subsystem does not know the facade exists and does not change.',
    'A facade is a door, not a wall: other code may still use the subsystem directly.',
    'Keep each facade focused on one area. One facade for everything becomes a God object.',
  ],
  explainIt:
    'Facade gives one simple interface to a complicated subsystem, like a travel agent who books your train, hotel and cab. In a food delivery app, placing an order means reserving stock, charging the card, releasing the stock if the charge fails, booking a rider and notifying the customer, across four services. Instead of every controller repeating that sequence, I would add an `OrderFacade` with one method, `placeOrder`, that orchestrates the services and returns the new order ID or nothing. Controllers then depend on one class, the failure handling lives in one place, and the services do not change. I would keep the facade focused on ordering, still allow direct use of the services, and add separate facades for other areas rather than letting one grow into a God object.',
  references: [
    {
      title: 'Facade',
      url: 'https://refactoring.guru/design-patterns/facade',
      source: 'Refactoring.Guru',
      note: 'The pattern with diagrams, its risks, and how it differs from Adapter and Mediator.',
    },
    {
      title: 'SLF4J',
      url: 'https://www.slf4j.org/',
      source: 'SLF4J project',
      note: 'A real library built as a facade over several logging frameworks.',
    },
    {
      title: 'Files (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html',
      source: 'Oracle JDK documentation',
      note: 'See `readString`: one call that opens, reads, decodes and closes a file.',
    },
  ],
});
