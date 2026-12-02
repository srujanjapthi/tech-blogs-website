import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Shared participants ---------- */

const yourCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 100,
  y: 200,
  w: 140,
  info: 'Whatever starts the interaction: here, the checkout screen of the app, or the demo program below.',
};

const checkoutObj: DiagramNode = {
  id: 'checkout',
  label: 'checkout: Checkout',
  kind: 'object',
  x: 370,
  y: 200,
  w: 190,
  info: 'The `Checkout` object. It runs the steps of placing an order and talks to every other participant.',
};

/* ---------- Diagram 1: synchronous and asynchronous messages ---------- */

const kitchenFar: DiagramNode = {
  id: 'kitchen',
  label: 'kitchen: Kitchen',
  kind: 'object',
  x: 660,
  y: 200,
  w: 180,
  info: 'The `Kitchen` object tells the restaurant about new orders. Cooking takes minutes, so nobody should wait for it.',
};

/* ---------- Diagram 2: placing an order ---------- */

const orderObj: DiagramNode = {
  id: 'order',
  label: 'order: Order',
  kind: 'object',
  x: 650,
  y: 70,
  w: 150,
  hidden: true,
  info: 'The new `Order`. It doesn’t exist when the interaction starts: `checkout` creates it.',
};

const cardObj: DiagramNode = {
  id: 'card',
  label: 'card: CardPayment',
  kind: 'object',
  x: 650,
  y: 200,
  w: 180,
  info: 'Asha’s card, passed in by your code as a `PaymentMethod`. It approves or declines a charge.',
};

const kitchenObj: DiagramNode = {
  id: 'kitchen',
  label: 'kitchen: Kitchen',
  kind: 'object',
  x: 650,
  y: 330,
  w: 180,
  info: 'The `Kitchen` object. After the fix, it hears about an order only once the order is paid.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Saturday, 9:40 pm. Asha orders two masala dosas and a filter coffee, ₹220 in all, and pays by card. The app spins for a moment, then says Payment failed. She gives up and makes Maggi instead.\n\nTen minutes later her phone rings. It is the restaurant: her dosas are packed, so where should the rider go? The kitchen was told about an order that was never paid for.',
    },
    {
      kind: 'text',
      text: 'On Monday the bug reaches Kabir. The checkout code is spread across several classes, and the class diagram shows how they are linked: `Checkout` works with the order, the card and the kitchen. What it can’t show is *when* each call happens. So Kabir writes the calls down in the order they run.',
    },
    {
      kind: 'table',
      caption: 'The calls in the buggy checkout, in the order they run.',
      columns: ['#', 'Caller', 'Receiver', 'Call'],
      rows: [
        ['1', 'Your code', 'checkout', '`placeOrder(cart, card)`'],
        ['2', 'checkout', 'order', '`new Order("1001")`'],
        ['3', 'checkout', 'kitchen', '`orderPlaced("1001")`'],
        ['4', 'checkout', 'card', '`pay(22000)` returns `false`'],
        ['5', 'checkout', 'order', '`cancel()`'],
      ],
    },
    {
      kind: 'text',
      text: 'There it is. Row 3 comes before row 4: the kitchen heard about the order before anyone knew whether it was paid. The fix is to move one line, and finding it took the *order* of the calls.\n\nA **sequence diagram** is that list of calls, drawn. Each object gets a column, each call is an arrow, and time runs from top to bottom. **A class diagram shows who can talk to whom. A sequence diagram shows who talked first.**',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A phone call and a WhatsApp message',
      text: 'Phone a restaurant to ask whether they deliver to your area, and you wait on the line until they answer. Send them a WhatsApp message instead, and you put the phone down and get on with your evening. If they reply, it arrives later as a new message.\n\nObjects talk to each other in the same two ways, and sequence diagrams draw each with its own arrowhead.',
    },
    {
      kind: 'table',
      caption: 'The call and the message, in sequence diagram terms.',
      columns: ['Everyday', 'In a sequence diagram', 'In code'],
      rows: [
        ['You call and wait on the line', '**Synchronous message**: filled arrowhead', '`method.pay(total)`, which returns a value'],
        ['They answer, and the call ends', '**Reply**: a dashed arrow back', '`return true;`'],
        ['You send a WhatsApp message and carry on', '**Asynchronous message**: open arrowhead', 'Putting a message on a queue'],
        ['The minutes they spend on your call', '**Activation**: a thin bar on the lifeline', 'A method that is running'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Lifeline', meaning: 'One participant in the interaction: a box at the top with a dashed line running down beneath it.' },
        { term: 'Message', meaning: 'An arrow from one lifeline to another: usually a method call, sometimes a signal or the creation of an object.' },
        { term: 'Synchronous message', meaning: 'A call where the sender waits until the receiver finishes. Ordinary method calls work this way.' },
        { term: 'Asynchronous message', meaning: 'A message where the sender carries on at once without waiting.' },
        { term: 'Activation', meaning: 'A thin rectangle on a lifeline, showing when that object is busy. UML calls it an execution specification.' },
        { term: 'Combined fragment', meaning: 'A labelled frame around some messages that adds a condition or a loop: `alt`, `opt`, `loop` and others.' },
      ],
    },
    { kind: 'heading', text: 'How a sequence diagram is drawn' },
    {
      kind: 'text',
      text: 'On paper, the participants stand in a row across the top. Each is a box labelled `name: Type`, such as `checkout: Checkout`, with a dashed vertical line below it: its **lifeline**. Messages are horizontal arrows between lifelines, each one lower than the last. Reading down means reading forward in time.\n\nThe diagrams below have no lifelines. Each step shows one message as a moving packet, so the steps play the part of the time axis. After each diagram, a table lists the messages top to bottom, as on paper.',
    },
    { kind: 'heading', text: 'Waiting or not: synchronous and asynchronous' },
    {
      kind: 'text',
      text: 'The arrowhead tells you whether the sender waits. A **synchronous** message has a solid line and a filled arrowhead: the phone call. An **asynchronous** message has a solid line and an open arrowhead: the WhatsApp message. A **reply** goes back along a dashed line. Here is one of each.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A synchronous call and an asynchronous message',
        width: 800,
        height: 330,
        nodes: [yourCode, checkoutObj, kitchenFar],
        edges: [
          { id: 'c-ch', from: 'code', to: 'checkout' },
          { id: 'ch-k', from: 'checkout', to: 'kitchen' },
        ],
        steps: [
          {
            title: 'Three participants',
            caption: 'On paper, these are three boxes in a row, each with a dashed lifeline running down. Nothing has happened yet, so there are no arrows.',
            focus: ['code', 'checkout', 'kitchen'],
          },
          {
            title: 'A synchronous call',
            caption: 'Your code calls `checkout.placeOrder(cart, card)` and waits, like someone on a phone call. That is a synchronous message: a solid line with a filled arrowhead. An activation bar starts on the checkout’s lifeline.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-ch'],
            nodeState: { code: { tone: 'warn', badge: 'waiting' }, checkout: { tone: 'busy', badge: 'active' } },
            packets: [{ path: ['code', 'checkout'], label: 'placeOrder(…)', tone: 'request' }],
          },
          {
            title: 'An asynchronous message',
            caption: 'The checkout tells the kitchen about the new order and does not wait for the food to be cooked. It is a WhatsApp message, not a call: a solid line with an open arrowhead.',
            focus: ['checkout', 'kitchen'],
            activeEdges: ['ch-k'],
            nodeState: { code: { tone: 'warn', badge: 'waiting' }, checkout: { tone: 'busy', badge: 'active' } },
            packets: [{ path: ['checkout', 'kitchen'], label: 'orderPlaced(1001)', tone: 'event' }],
          },
          {
            title: 'The reply to the synchronous call',
            caption: 'The checkout returns the order to your code. A reply is a dashed line with an arrowhead back to the caller. Your code stops waiting, and the checkout’s activation bar ends.',
            focus: ['code', 'checkout', 'kitchen'],
            activeEdges: ['c-ch'],
            nodeState: { code: { tone: 'ok', badge: 'continues' }, kitchen: { tone: 'busy', badge: 'cooking' } },
            packets: [{ path: ['checkout', 'code'], label: 'order 1001', tone: 'response' }],
          },
          {
            title: 'No reply to the asynchronous message',
            caption: 'The kitchen is still cooking, and nobody is waiting for it. An asynchronous message gets no reply arrow. If the kitchen needs to report back, say when the food is ready, it sends a new message of its own.',
            focus: ['kitchen'],
            nodeState: { kitchen: { tone: 'busy', badge: 'cooking' } },
          },
          {
            title: 'The four arrows to know',
            caption: 'A filled or an open arrowhead tells you whether the sender waits. A dashed line means a reply, or the creation of a new object. You will meet creation in the next diagram.',
            focus: ['code', 'checkout', 'kitchen'],
            inspect: [
              {
                label: 'Message arrows in UML',
                content: 'synchronous call   solid line, filled arrowhead\nasynchronous       solid line, open arrowhead\nreply              dashed line, arrowhead to caller\ncreate             dashed line, open arrowhead,\n                   ending at the new lifeline’s box',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'The same interaction as it would be drawn, top to bottom.',
      columns: ['#', 'From', 'To', 'Message', 'Arrow'],
      rows: [
        ['1', 'Your code', 'checkout', '`placeOrder(cart, card)`', 'Solid, filled head (synchronous)'],
        ['2', 'checkout', 'kitchen', '`orderPlaced("1001")`', 'Solid, open head (asynchronous)'],
        ['3', 'checkout', 'Your code', '`placeOrder(): order`', 'Dashed (reply)'],
      ],
    },
    {
      kind: 'text',
      text: 'A reply can carry a label in the form `name(): value`, such as `totalPaise(): 22000`, or none when it is obvious which call it answers. Replies from methods that return nothing (`void`) are usually not drawn. UML allows an open or a filled arrowhead on a reply; the dashed line is what marks it.\n\n**Filled head: the caller waits. Open head: it moves on. Dashed line: an answer coming back.**',
    },
    { kind: 'heading', text: 'The fixed checkout, one message at a time' },
    {
      kind: 'text',
      text: 'Now the whole checkout after Kabir’s fix, with five participants. It adds three more pieces of notation. A **create** message brings a new object to life partway down. A **loop** fragment repeats some messages. An **alt** fragment picks one of two paths, and that is where the fix lives: the kitchen hears about the order only on the `[paid]` path.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Placing an order, one message per step',
        width: 800,
        height: 400,
        nodes: [yourCode, checkoutObj, orderObj, cardObj, kitchenObj],
        edges: [
          { id: 'e-code', from: 'code', to: 'checkout' },
          { id: 'e-order', from: 'checkout', to: 'order', hidden: true },
          { id: 'e-card', from: 'checkout', to: 'card' },
          { id: 'e-kitchen', from: 'checkout', to: 'kitchen' },
        ],
        steps: [
          {
            title: 'The call that starts it all',
            caption: 'Your code calls `placeOrder(cart, card)` synchronously. The cart holds 2 masala dosas and 1 filter coffee. The card object already exists, so its lifeline starts at the top.',
            focus: ['code', 'checkout'],
            activeEdges: ['e-code'],
            nodeState: { code: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['code', 'checkout'], label: 'placeOrder(…)', tone: 'request' }],
            inspect: [{ label: 'Arguments (paise)', content: 'cart = { Masala Dosa (9000): 2,\n         Filter Coffee (4000): 1 }\ncard = CardPayment ending 4242, limit 500000', language: 'text' }],
          },
          {
            title: 'Creating the order',
            caption: 'The checkout creates a new `Order`. On paper, a create message is a dashed arrow that ends at the new object’s box, so that lifeline starts lower than the others.',
            show: ['order', 'e-order'],
            focus: ['checkout', 'order'],
            activeEdges: ['e-order'],
            packets: [{ path: ['checkout', 'order'], label: 'new Order(1001)', tone: 'data' }],
            inspect: [{ label: 'order (new)', content: 'id    = 1001\nitems = []\npaid  = false', language: 'text' }],
          },
          {
            title: 'loop: the first cart line',
            caption: 'For each line of the cart, the checkout calls `addItem`. These calls sit inside a frame labelled `loop [for each cart line]`. This is the first pass.',
            focus: ['checkout', 'order'],
            activeEdges: ['e-order'],
            packets: [{ path: ['checkout', 'order'], label: 'addItem(dosa, 2)', tone: 'request' }],
            inspect: [{ label: 'order', content: 'items = [2 x Masala Dosa]', language: 'text' }],
          },
          {
            title: 'loop: the second cart line',
            caption: 'The second pass adds the coffee. The diagram draws the message once inside the frame. The code runs it once per cart line.',
            focus: ['checkout', 'order'],
            activeEdges: ['e-order'],
            packets: [{ path: ['checkout', 'order'], label: 'addItem(coffee, 1)', tone: 'request' }],
            inspect: [{ label: 'order', content: 'items = [2 x Masala Dosa, 1 x Filter Coffee]', language: 'text' }],
          },
          {
            title: 'Asking for the total',
            caption: 'The checkout calls `totalPaise()` and gets 22000 back: 2 x 9000 + 4000, which is ₹220. The reply is the dashed arrow, labelled `totalPaise(): 22000`.',
            focus: ['checkout', 'order'],
            activeEdges: ['e-order'],
            packets: [
              { path: ['checkout', 'order'], label: 'totalPaise()', tone: 'request' },
              { path: ['order', 'checkout'], label: '22000', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Charging the card',
            caption: 'The checkout calls `pay(22000)` on the card and waits. This card has ₹5,000 of limit, so it approves and replies `true`.',
            focus: ['checkout', 'card'],
            activeEdges: ['e-card'],
            packets: [
              { path: ['checkout', 'card'], label: 'pay(22000)', tone: 'request' },
              { path: ['card', 'checkout'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'Charged 22000 paise to card ending 4242', language: 'text' }],
          },
          {
            title: 'alt [paid]: mark the order paid',
            caption: 'An `alt` frame has two parts separated by a dashed line, each with a condition called a guard. The guard `[paid]` is true, so the first part runs: `markPaid()`.',
            focus: ['checkout', 'order'],
            activeEdges: ['e-order'],
            nodeState: { order: { tone: 'ok', badge: 'paid' } },
            packets: [{ path: ['checkout', 'order'], label: 'markPaid()', tone: 'request' }],
          },
          {
            title: 'alt [paid]: tell the kitchen',
            caption: 'This is the line Kabir moved. `orderPlaced("1001")` now comes after `pay`, inside the `[paid]` part. It is drawn as asynchronous: an open arrowhead, and no reply.',
            focus: ['checkout', 'kitchen'],
            activeEdges: ['e-kitchen'],
            nodeState: { kitchen: { tone: 'busy', badge: 'new order' } },
            packets: [{ path: ['checkout', 'kitchen'], label: 'orderPlaced(1001)', tone: 'event' }],
            inspect: [{ label: 'Console', content: 'Kitchen: new order 1001', language: 'text' }],
          },
          {
            title: 'The reply to your code',
            caption: 'The checkout returns the order. The very first call finally gets its reply, and your code stops waiting.',
            focus: ['code', 'checkout'],
            activeEdges: ['e-code'],
            nodeState: { code: { tone: 'ok', badge: 'done' } },
            packets: [{ path: ['checkout', 'code'], label: 'order 1001', tone: 'response' }],
          },
          {
            title: 'Asha’s Saturday night: the card says no',
            caption: 'Now replay Asha’s night. The first five messages are the same, for order 1002. But her card had only ₹200 of limit left, so `pay(22000)` replies `false`.',
            focus: ['checkout', 'card'],
            activeEdges: ['e-card'],
            nodeState: { card: { tone: 'error', badge: 'declined' } },
            packets: [
              { path: ['checkout', 'card'], label: 'pay(22000)', tone: 'request' },
              { path: ['card', 'checkout'], label: 'false', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Console (Asha’s run)', content: 'Declined 22000 paise on card ending 0002', language: 'text' }],
          },
          {
            title: 'alt [else]: cancel the order',
            caption: 'The guard `[paid]` is false, so the `[else]` part of the `alt` frame runs instead: the checkout calls `cancel()`. The kitchen’s message sits in the other part, so it is never sent.',
            focus: ['checkout', 'order', 'kitchen'],
            activeEdges: ['e-order'],
            nodeState: { order: { tone: 'error', badge: 'cancelled' }, kitchen: { badge: 'not told' } },
            packets: [{ path: ['checkout', 'order'], label: 'cancel()', tone: 'error' }],
          },
          {
            title: 'The reply: a cancelled order',
            caption: 'The checkout still replies to your code, with order 1002 marked cancelled. The kitchen never heard about it, which is exactly what Kabir’s fix was for.',
            focus: ['code', 'checkout', 'kitchen'],
            activeEdges: ['e-code'],
            nodeState: { code: { tone: 'warn', badge: 'cancelled' }, kitchen: { badge: 'not told' } },
            packets: [{ path: ['checkout', 'code'], label: 'order 1002', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Here is the same interaction as rows, top to bottom as on paper, with the frame each message sits in. Replies from `void` methods such as `addItem` are left out, as most diagrams do. Compare row 9 with row 3 of Kabir’s buggy list.',
    },
    {
      kind: 'table',
      caption: 'The fixed checkout sequence diagram, written out.',
      columns: ['#', 'From', 'To', 'Message', 'Kind', 'Fragment'],
      rows: [
        ['1', 'Your code', 'checkout', '`placeOrder(cart, card)`', 'Synchronous', ''],
        ['2', 'checkout', 'order', '`«create» Order("1001")`', 'Create (dashed)', ''],
        ['3', 'checkout', 'order', '`addItem(menuItem, quantity)`', 'Synchronous', '`loop [for each cart line]`'],
        ['4', 'checkout', 'order', '`totalPaise()`', 'Synchronous', ''],
        ['5', 'order', 'checkout', '`totalPaise(): 22000`', 'Reply', ''],
        ['6', 'checkout', 'card', '`pay(22000)`', 'Synchronous', ''],
        ['7', 'card', 'checkout', '`pay(): true`', 'Reply', ''],
        ['8', 'checkout', 'order', '`markPaid()`', 'Synchronous', '`alt`, operand `[paid]`'],
        ['9', 'checkout', 'kitchen', '`orderPlaced("1001")`', 'Asynchronous', '`alt`, operand `[paid]`'],
        ['10', 'checkout', 'order', '`cancel()`', 'Synchronous', '`alt`, operand `[else]`'],
        ['11', 'checkout', 'Your code', '`placeOrder(): order`', 'Reply', ''],
      ],
    },
    {
      kind: 'text',
      text: '**One arrow, drawn lower on the page and inside a frame, is the whole bug fix.**',
    },
    { kind: 'heading', text: 'Combined fragments: conditions and loops' },
    {
      kind: 'text',
      text: 'A **combined fragment** is a rectangle drawn across the lifelines it involves, with its operator in a small pentagon in the top-left corner. If it has several parts, called **operands**, dashed horizontal lines separate them. A **guard** is a condition in square brackets, such as `[paid]`, written at the top of an operand. The operand runs only when its guard is true.',
    },
    {
      kind: 'table',
      columns: ['Operator', 'Meaning', 'In code', 'Food app example'],
      rows: [
        ['`alt`', 'Choose at most one operand, the one whose guard is true. `[else]` covers every other case.', '`if` / `else if` / `else`', '`alt [paid]` mark paid and tell the kitchen, `[else]` cancel'],
        ['`opt`', 'One operand that runs or is skipped. The same as an `alt` with an empty second part.', '`if` with no `else`', '`opt [customer left a note]` send the note to the kitchen'],
        ['`loop`', 'Repeat the operand while its guard holds. `loop(1,3)` means at least once and at most three times.', '`for` or `while`', '`loop [for each cart line]` call `addItem`'],
        ['`par`', 'The operands run in parallel, in any interleaving.', 'Threads or concurrent tasks', 'Notify the customer and the restaurant at the same time'],
        ['`break`', 'If the guard holds, run this operand instead of the rest of the enclosing interaction.', 'An early `return` or `throw`', '`break [cart is empty]` show an error and stop'],
      ],
    },
    {
      kind: 'text',
      text: 'Fragments can be nested: a `loop` can contain an `alt`, and so on. A plain `loop` with no numbers means zero or more times. Keep nesting shallow. Two levels of frames are about as much as a reader can follow, and deeper logic is clearer in code or in an [activity diagram](lesson:activity-diagrams).',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Ending a lifeline',
      text: 'When an object is destroyed during the interaction, its lifeline ends with a large X. Java and TypeScript objects are removed by the garbage collector rather than destroyed by your code, so you will rarely need the X in diagrams of code in these languages.',
    },
    { kind: 'heading', text: 'The code behind the diagram' },
    {
      kind: 'text',
      text: 'Every arrow in the diagram is a line of code, and every frame is a control structure. Here are the classes, one per block, in the order you need them. Money is stored as whole paise, so ₹90 is `9000`.\n\n`MenuItem` and `OrderItem` are the same as in [Relationships Between Classes](lesson:class-relationships).',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuItem.java',
      caption: 'A dish with a price in paise.',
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
      text: '`Order` is trimmed to the four messages it receives in the diagram, `addItem`, `totalPaise`, `markPaid` and `cancel`, plus getters for the demo.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'The order receives four kinds of message in the diagram.',
      code: `import java.util.ArrayList;
import java.util.List;

public class Order {
    private final String id;
    private final List<OrderItem> items = new ArrayList<>();
    private boolean paid;
    private boolean cancelled;

    public Order(String id) {
        this.id = id;
    }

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

    public void markPaid() {
        paid = true;
    }

    public void cancel() {
        cancelled = true;
    }

    public String getId() {
        return id;
    }

    public boolean isPaid() {
        return paid;
    }

    public boolean isCancelled() {
        return cancelled;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly id: string;
  private readonly items: OrderItem[] = [];
  private paid = false;
  private cancelled = false;

  constructor(id: string) {
    this.id = id;
  }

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

  markPaid(): void {
    this.paid = true;
  }

  cancel(): void {
    this.cancelled = true;
  }

  getId(): string {
    return this.id;
  }

  isPaid(): boolean {
    return this.paid;
  }

  isCancelled(): boolean {
    return this.cancelled;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that only `totalPaise` returns something. That is why it is the only `Order` message with a reply arrow in the diagram. The payment interface is the usual one.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentMethod.java',
      caption: 'The promise every way of paying makes.',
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
      text: 'This lesson’s `CardPayment` also has a spending limit, so the demo can replay both Asha’s good night and her bad one.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CardPayment.java',
      caption: 'A card that declines charges above its limit.',
      code: `public class CardPayment implements PaymentMethod {
    private final String cardNumber;
    private final long limitPaise;

    public CardPayment(String cardNumber, long limitPaise) {
        this.cardNumber = cardNumber;
        this.limitPaise = limitPaise;
    }

    @Override
    public boolean pay(long amountPaise) {
        String last4 = cardNumber.substring(cardNumber.length() - 4);
        if (amountPaise > limitPaise) {
            System.out.println("Declined " + amountPaise + " paise on card ending " + last4);
            return false;
        }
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
  private readonly limitPaise: number;

  constructor(cardNumber: string, limitPaise: number) {
    this.cardNumber = cardNumber;
    this.limitPaise = limitPaise;
  }

  pay(amountPaise: number): boolean {
    const last4 = this.cardNumber.slice(-4);
    if (amountPaise > this.limitPaise) {
      console.log(\`Declined \${amountPaise} paise on card ending \${last4}\`);
      return false;
    }
    console.log(\`Charged \${amountPaise} paise to card ending \${last4}\`);
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The diagram draws `orderPlaced` as asynchronous. Here `Kitchen` only prints a line, so the call is quick and ordinary. A real notifier would put the message on a queue and return at once, as the open arrowhead promises. [Concurrency patterns](lesson:concurrency-patterns) shows how.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Kitchen.java',
      caption: 'The receiver of the asynchronous message.',
      code: `public class Kitchen {
    public void orderPlaced(String orderId) {
        System.out.println("Kitchen: new order " + orderId);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'kitchen.ts',
          code: `class Kitchen {
  orderPlaced(orderId: string): void {
    console.log(\`Kitchen: new order \${orderId}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now `Checkout`, the object at the center of the diagram. Read it next to the table above, row by row.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Checkout.java',
      caption: 'The diagram as code: create, loop, alt and the reply.',
      code: `import java.util.Map;

public class Checkout {
    private final Kitchen kitchen;
    private int nextId = 1001;

    public Checkout(Kitchen kitchen) {
        this.kitchen = kitchen;
    }

    public Order placeOrder(Map<MenuItem, Integer> cart, PaymentMethod method) {
        Order order = new Order(String.valueOf(nextId++));          // create
        for (Map.Entry<MenuItem, Integer> line : cart.entrySet()) {  // loop [for each cart line]
            order.addItem(line.getKey(), line.getValue());
        }
        long total = order.totalPaise();
        boolean paid = method.pay(total);
        if (paid) {                                                  // alt [paid]
            order.markPaid();
            kitchen.orderPlaced(order.getId());
        } else {                                                     // [else]
            order.cancel();
        }
        return order;                                                // reply
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkout.ts',
          code: `class Checkout {
  private readonly kitchen: Kitchen;
  private nextId = 1001;

  constructor(kitchen: Kitchen) {
    this.kitchen = kitchen;
  }

  placeOrder(cart: Map<MenuItem, number>, method: PaymentMethod): Order {
    const order = new Order(String(this.nextId++));   // create
    for (const [menuItem, quantity] of cart) {        // loop [for each cart line]
      order.addItem(menuItem, quantity);
    }
    const total = order.totalPaise();
    const paid = method.pay(total);
    if (paid) {                                       // alt [paid]
      order.markPaid();
      this.kitchen.orderPlaced(order.getId());
    } else {                                          // [else]
      order.cancel();
    }
    return order;                                     // reply
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`new Order(...)` is the create message, and the `for` loop is the `loop` frame. The `if` / `else` is the `alt` frame, with `kitchen.orderPlaced` inside the `if`, after `pay`, where the fix put it. The final `return` is the reply.\n\nThe demo runs both nights. A `LinkedHashMap` keeps the cart lines in the order they were added; a TypeScript `Map` does that by default.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Both operands of the alt frame, with the printed output.',
      code: `import java.util.LinkedHashMap;

MenuItem dosa = new MenuItem("Masala Dosa", 9000);
MenuItem coffee = new MenuItem("Filter Coffee", 4000);
Map<MenuItem, Integer> cart = new LinkedHashMap<>();
cart.put(dosa, 2);
cart.put(coffee, 1);

Checkout checkout = new Checkout(new Kitchen());

Order first = checkout.placeOrder(cart, new CardPayment("4242424242424242", 500000));
// Charged 22000 paise to card ending 4242
// Kitchen: new order 1001
System.out.println(first.getId() + " paid: " + first.isPaid());
// 1001 paid: true

Order second = checkout.placeOrder(cart, new CardPayment("4000000000000002", 20000));
// Declined 22000 paise on card ending 0002
System.out.println(second.getId() + " cancelled: " + second.isCancelled());
// 1002 cancelled: true`,
      alternatives: [
        {
          language: 'ts',
          code: `const dosa = new MenuItem('Masala Dosa', 9000);
const coffee = new MenuItem('Filter Coffee', 4000);
const cart = new Map<MenuItem, number>([
  [dosa, 2],
  [coffee, 1],
]);

const checkout = new Checkout(new Kitchen());

const first = checkout.placeOrder(cart, new CardPayment('4242424242424242', 500000));
// Charged 22000 paise to card ending 4242
// Kitchen: new order 1001
console.log(\`\${first.getId()} paid: \${first.isPaid()}\`);
// 1001 paid: true

const second = checkout.placeOrder(cart, new CardPayment('4000000000000002', 20000));
// Declined 22000 paise on card ending 0002
console.log(\`\${second.getId()} cancelled: \${second.isCancelled()}\`);
// 1002 cancelled: true`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The first order went down the `[paid]` path: the card was charged ₹220, then the kitchen heard about order 1001, in that order. The second order, Asha’s Saturday night, went down the `[else]` path. The card declined, the order was cancelled, and no “Kitchen” line was printed at all. Nobody packs dosas for an unpaid order any more.',
    },
    {
      kind: 'think',
      question: 'Should a sequence diagram show every call, including getters such as `getPricePaise()` inside `totalPaise()`?',
      answer: 'No. A sequence diagram is drawn to answer a question, such as “why did the kitchen hear about an unpaid order?”, and every extra arrow makes that answer harder to find. Show the messages between the objects that matter for the question, and leave out each object’s internal calls. If the inside of `totalPaise()` matters for a different question, draw a separate, smaller diagram for it.',
    },
    { kind: 'heading', text: 'When to draw one' },
    {
      kind: 'list',
      items: [
        'To design a flow before coding it: who creates which object, who calls whom, and where errors go.',
        'To debug or explain a flow where order matters, such as a payment with retries, or a kitchen told too early.',
        'To check a class diagram: if a message has no line in the class diagram to travel along, a relationship is missing.',
        'Not for logic with many branches. Frames inside frames are harder to read than the code. Use an [activity diagram](lesson:activity-diagrams) for branching processes.',
      ],
    },
  ],
  takeaways: [
    'A sequence diagram shows objects as lifelines across the top and messages as arrows, with time running downward: who called whom, in what order.',
    'A synchronous call has a filled arrowhead and the sender waits; an asynchronous message has an open arrowhead and the sender carries on.',
    'Replies are dashed arrows back to the caller. A create message is a dashed arrow to the new object’s box, which starts lower than the others.',
    'Combined fragments add logic: `alt` for if/else, `opt` for an if without else, `loop` for repetition, each with guards in square brackets.',
    'Draw only the messages that answer the question at hand.',
  ],
  explainIt:
    'A sequence diagram shows how objects collaborate in one scenario, with each object as a lifeline across the top and time running downward. Messages are arrows: a filled arrowhead is a synchronous call where the sender waits, an open arrowhead is an asynchronous message, and a dashed arrow is a reply or the creation of an object. Activation bars show when an object is busy. Combined fragments add logic, such as alt for if/else, opt for an optional part and loop for repetition, each with guards in square brackets. For checkout, I would show the checkout creating the order, adding items in a loop, charging the card, and an alt that either confirms the order and notifies the kitchen or cancels it.',
  references: [
    {
      title: 'About the Unified Modeling Language Specification Version 2.5.1',
      url: 'https://www.omg.org/spec/UML/2.5.1/',
      source: 'Object Management Group (OMG)',
      note: 'Clause 17 defines lifelines, messages and every combined fragment operator, with their notation.',
    },
    {
      title: 'UML Distilled',
      url: 'https://martinfowler.com/books/uml.html',
      source: 'Martin Fowler',
      note: 'A brief guide to the most useful parts of UML, with a chapter on each major diagram type.',
    },
    {
      title: 'LinkedHashMap (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html',
      source: 'Oracle',
      note: 'The map used in the demo, and why it keeps entries in insertion order.',
    },
  ],
});
