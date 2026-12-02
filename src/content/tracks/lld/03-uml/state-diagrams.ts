import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the order lifecycle as a state machine ---------- */

const state = (id: string, label: string, x: number, y: number, w: number, info: string): DiagramNode => ({
  id,
  label,
  kind: 'generic',
  x,
  y,
  w,
  hidden: true,
  info,
});

const initial = state('init', '●', 45, 80, 64, 'The **initial pseudostate**. UML draws it as a small filled circle. It is not a real state: it only points at the state a new order starts in.');
const placed = state('placed', 'PLACED', 175, 80, 110, '**PLACED**: Priya has paid, and the restaurant has not answered yet.');
const preparing = state('preparing', 'PREPARING', 430, 80, 130, '**PREPARING**: the restaurant accepted the order and is cooking it.');
const outForDelivery = state('out', 'OUT_FOR_DELIVERY', 650, 270, 180, '**OUT_FOR_DELIVERY**: a delivery partner has the food. Entering this state starts live tracking.');
const cancelled = state('cancelled', 'CANCELLED', 175, 270, 120, '**CANCELLED**: the order was cancelled before pick-up, and the customer got a refund.');
const delivered = state('delivered', 'DELIVERED', 400, 440, 130, '**DELIVERED**: the customer has the food. No event can change the order any more.');
const finalState = state('final', '◉', 175, 440, 64, 'The **final state**. UML draws it as a filled circle inside a ring, like a bull’s-eye. Reaching it means the lifecycle is over.');

/* ---------- Diagram 2: one order object receiving events ---------- */

const yourCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 140,
  y: 170,
  w: 140,
  info: 'Code that reacts to the outside world: the restaurant tapping Accept, a rider scanning the bag, a customer pressing Cancel.',
};

const orderObj: DiagramNode = {
  id: 'order',
  label: 'order: Order',
  kind: 'object',
  x: 560,
  y: 105,
  w: 170,
  info: 'Priya’s order, 1047. Its status changes only when an event arrives that has an arrow out of the current state, and only if that arrow’s guard holds.',
};

const otherObj: DiagramNode = {
  id: 'other',
  label: 'other: Order',
  kind: 'object',
  x: 560,
  y: 250,
  w: 170,
  hidden: true,
  info: 'A second order, 1048, for ₹180. Its customer cancels while it is still `PLACED`.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Sunday, 1:10 pm. Priya orders a veg thali for ₹250. At 1:35, Ravi picks it up from the restaurant. At 1:40, Priya changes her mind and taps Cancel. The app says “Refunded ₹250”. At 1:50, Ravi rings her doorbell with the thali.\n\nOn Monday the bug lands on Kabir’s desk. He searches the code for `CANCELLED` and finds checks in four places: the Cancel button, the refund service, the rider app and the support tool. Each has its own idea of when cancelling is allowed. The button only checked “not delivered yet”.',
    },
    {
      kind: 'text',
      text: 'Every one of those rules is about where the order is in its life. Right after checkout, it can be cancelled. Once the rider has it, it can’t. Scatter such rules across four files, and one missed check refunds a thali that is already at the door.\n\nA **state diagram** puts every rule on one page: the states an object can be in, and exactly which events move it from one to the next.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The Cancel button on a parcel',
      text: 'Watch a parcel’s tracking page. Ordered, Shipped, Out for delivery, Delivered: the parcel is always in exactly one of these, and a scan at each warehouse moves it along. Before it ships, there is a Cancel button. On most shopping apps, the moment it ships, the button is gone. And a delivered parcel never goes back to Shipped.',
    },
    {
      kind: 'table',
      caption: 'Every part of the parcel’s journey has a partner in a state diagram.',
      columns: ['Your parcel', 'In a state diagram', 'In the food app'],
      rows: [
        ['Ordered, Shipped, Delivered', '**States**', '`PLACED`, `PREPARING`, `DELIVERED`'],
        ['A scan at the warehouse', 'An **event**', 'The restaurant taps Accept'],
        ['Going from Ordered to Shipped', 'A **transition**', '`PLACED` to `PREPARING`'],
        ['“Ships once the payment clears”', 'A **guard**', 'Pick up only if a rider is assigned'],
        ['The SMS “Out for delivery”', 'An **action**', 'Notify the customer'],
        ['No Cancel button after shipping', 'A missing arrow', 'No `cancel` out of `OUT_FOR_DELIVERY`'],
      ],
    },
    {
      kind: 'text',
      text: '**An object is always in exactly one state, and only some doors lead out of each.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'State', meaning: 'A situation an object stays in for a while, reacting to events in one particular way. Drawn as a rounded rectangle.' },
        { term: 'Event', meaning: 'Something that happens and may cause a change, such as “the restaurant accepted”. Also called a trigger.' },
        { term: 'Transition', meaning: 'An arrow from one state to another, followed when its event happens.' },
        { term: 'Guard', meaning: 'A condition in square brackets on a transition. The transition is taken only if the guard is true when the event arrives.' },
        { term: 'Action', meaning: 'Work done along the way, written after a slash: `cancel / refund`. UML calls it the transition’s effect.' },
      ],
    },
    { kind: 'heading', text: 'The life of one order' },
    {
      kind: 'text',
      text: 'Here is the diagram Kabir draws. The five values of `OrderStatus` are the states. Each arrow’s label has the form `event [guard] / action`, and all three parts are optional.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The life of an order',
        width: 800,
        height: 490,
        nodes: [initial, placed, preparing, outForDelivery, cancelled, delivered, finalState],
        edges: [
          { id: 'e-init', from: 'init', to: 'placed', hidden: true },
          { id: 'e-accept', from: 'placed', to: 'preparing', label: 'accept', hidden: true },
          { id: 'e-pickup', from: 'preparing', to: 'out', label: 'pickUp [partner assigned]', hidden: true },
          { id: 'e-deliver', from: 'out', to: 'delivered', label: 'deliver / notify customer', hidden: true },
          { id: 'e-cancel1', from: 'placed', to: 'cancelled', label: 'cancel / refund', hidden: true },
          { id: 'e-cancel2', from: 'preparing', to: 'cancelled', label: 'cancel / refund', hidden: true },
          { id: 'e-done1', from: 'delivered', to: 'final', hidden: true },
          { id: 'e-done2', from: 'cancelled', to: 'final', hidden: true },
        ],
        steps: [
          {
            title: 'Where every order starts',
            caption: 'The filled circle is the **initial pseudostate**. Its arrow, with no label, points at the first real state. Every new order starts in `PLACED`.',
            show: ['init', 'placed', 'e-init'],
            focus: ['init', 'placed'],
            activeEdges: ['e-init'],
          },
          {
            title: 'An event moves the order',
            caption: 'The restaurant accepts Priya’s order, so the event `accept` arrives. The order is in `PLACED`, and an arrow labelled `accept` leaves that state, so the order moves to `PREPARING`.',
            show: ['preparing', 'e-accept'],
            focus: ['placed', 'preparing'],
            activeEdges: ['e-accept'],
            inspect: [{ label: 'Transition label', content: 'accept\n  event:  accept\n  guard:  none\n  action: none', language: 'text' }],
          },
          {
            title: 'A guard: only if a partner is assigned',
            caption: 'The event `pickUp` moves the order out for delivery, but only if a delivery partner has been assigned. The guard in square brackets is checked when the event arrives. If it is false, the order stays where it is.',
            show: ['out', 'e-pickup'],
            focus: ['preparing', 'out'],
            activeEdges: ['e-pickup'],
            inspect: [{ label: 'Transition label', content: 'pickUp [partner assigned]\n  event:  pickUp\n  guard:  partner assigned\n  action: none', language: 'text' }],
          },
          {
            title: 'An entry behavior inside a state',
            caption: 'Some work belongs to a state, not to one arrow. Whenever the order enters `OUT_FOR_DELIVERY`, live tracking starts. UML writes this inside the state box, in a second compartment: `entry / start live tracking`.',
            focus: ['out'],
            nodeState: { out: { tone: 'busy', badge: 'tracking' } },
            inspect: [{ label: 'Inside the state box', content: 'OUT_FOR_DELIVERY\n--------------------------\nentry / start live tracking', language: 'text' }],
          },
          {
            title: 'An action on a transition',
            caption: 'When Ravi hands over the food, `deliver` moves the order to `DELIVERED`. The action after the slash runs as part of the move: Priya gets a notification.',
            show: ['delivered', 'e-deliver'],
            focus: ['out', 'delivered'],
            activeEdges: ['e-deliver'],
            inspect: [{ label: 'Transition label', content: 'deliver / notify customer\n  event:  deliver\n  guard:  none\n  action: notify customer', language: 'text' }],
          },
          {
            title: 'Cancelling before cooking starts',
            caption: 'A customer can cancel while the order is `PLACED`. The arrow’s action refunds the payment.',
            show: ['cancelled', 'e-cancel1'],
            focus: ['placed', 'cancelled'],
            activeEdges: ['e-cancel1'],
            inspect: [{ label: 'Transition label', content: 'cancel / refund\n  event:  cancel\n  guard:  none\n  action: refund', language: 'text' }],
          },
          {
            title: 'The same event from another state',
            caption: 'Cancelling is also allowed while the food is cooking, so a second `cancel` arrow leaves `PREPARING`. One event can label many arrows. Which one is taken depends on the current state.',
            show: ['e-cancel2'],
            focus: ['preparing', 'cancelled'],
            activeEdges: ['e-cancel2'],
          },
          {
            title: 'The final state',
            caption: 'The bull’s-eye is the **final state**. The unlabelled arrows into it are completion transitions: they fire as soon as a state has nothing left to do. Once delivered or cancelled, the order’s lifecycle is over.',
            show: ['final', 'e-done1', 'e-done2'],
            focus: ['delivered', 'cancelled', 'final'],
            activeEdges: ['e-done1', 'e-done2'],
          },
          {
            title: 'What the missing arrows say',
            caption: 'No `cancel` arrow leaves `OUT_FOR_DELIVERY`: Priya’s Sunday bug, ruled out on paper. Nothing leaves `PLACED` for `DELIVERED` either. Under UML’s rules, an event with no arrow out of the current state is simply discarded.',
            focus: ['init', 'placed', 'preparing', 'out', 'delivered', 'cancelled', 'final'],
            inspect: [{ label: 'Events with no arrow', content: 'OUT_FOR_DELIVERY + cancel   -> not allowed\nPLACED           + deliver  -> not allowed\nDELIVERED        + anything -> not allowed', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Kabir’s four scattered checks are now one picture. **No arrow, no way.**',
    },
    {
      kind: 'table',
      caption: 'The notation in this lesson.',
      columns: ['Element', 'Drawn as', 'Meaning'],
      rows: [
        ['Initial pseudostate', 'A small filled circle', 'Where a new object starts. Its single arrow usually has no label.'],
        ['State', 'A rounded rectangle with the state’s name', 'A situation the object stays in for a while'],
        ['Transition', 'A solid arrow labelled `event [guard] / action`', 'The move that happens when the event arrives and the guard is true'],
        ['Internal behavior', '`entry /`, `exit /` or `do /` lines in a compartment of the state', 'Work done on entering, on leaving, or while the object is in the state'],
        ['Final state', 'A filled circle inside a ring (a bull’s-eye)', 'The lifecycle is complete'],
        ['Choice', 'A small diamond with guarded arrows leaving it', 'One event, several possible targets, chosen by the guards'],
      ],
    },
    {
      kind: 'text',
      text: 'Notice what the diagram leaves out: method calls, and every class except the one whose life it shows. A state diagram describes one kind of object and the rules for moving it between situations. To show several objects talking, use a [sequence diagram](lesson:sequence-diagrams).',
    },
    { kind: 'heading', text: 'The diagram at run time' },
    {
      kind: 'text',
      text: 'Now replay Priya’s Sunday with the rules in place. Events with an arrow out of the current state move the order. Events with no arrow, or a false guard, are refused.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One order receives events',
        width: 800,
        height: 330,
        nodes: [yourCode, orderObj, otherObj],
        edges: [
          { id: 'c-o', from: 'code', to: 'order' },
          { id: 'c-x', from: 'code', to: 'other', hidden: true },
        ],
        steps: [
          {
            title: 'A new order',
            caption: 'Checkout creates Priya’s order. Following the initial arrow, its status starts as `PLACED`.',
            focus: ['order'],
            nodeState: { order: { badge: 'PLACED' } },
            inspect: [{ label: 'order', content: 'id         = 1047\ntotalPaise = 25000\nstatus     = PLACED\npartner    = none', language: 'text' }],
          },
          {
            title: 'accept',
            caption: 'The restaurant accepts. `PLACED` has an `accept` arrow with no guard, so the order moves to `PREPARING`.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            nodeState: { order: { tone: 'busy', badge: 'PREPARING' } },
            packets: [{ path: ['code', 'order'], label: 'accept()', tone: 'request' }],
          },
          {
            title: 'pickUp, with the guard false',
            caption: 'Someone tries `pickUp` before any partner is assigned. The arrow exists, but its guard is false. The order stays in `PREPARING`, and the call is refused.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            nodeState: { order: { tone: 'error', badge: 'refused' } },
            packets: [
              { path: ['code', 'order'], label: 'pickUp()', tone: 'request' },
              { path: ['order', 'code'], label: 'exception', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Exception thrown', content: 'IllegalStateException:\n  Cannot PICK_UP: no delivery partner assigned', language: 'text' }],
          },
          {
            title: 'A partner is assigned',
            caption: 'Ravi accepts the delivery. This sets data on the order, but it is not an event in the diagram, so the status does not change.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            nodeState: { order: { tone: 'busy', badge: 'PREPARING' } },
            packets: [{ path: ['code', 'order'], label: 'assignPartner(…)', tone: 'data' }],
            inspect: [{ label: 'order', content: 'status  = PREPARING\npartner = Ravi', language: 'text' }],
          },
          {
            title: 'pickUp, with the guard true',
            caption: 'Now the guard holds. The order moves to `OUT_FOR_DELIVERY`, and the state’s entry behavior starts live tracking.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            nodeState: { order: { tone: 'ok', badge: 'OUT_FOR_DELIVERY' } },
            packets: [{ path: ['code', 'order'], label: 'pickUp()', tone: 'request' }],
            inspect: [{ label: 'Console', content: 'Live tracking started for order 1047', language: 'text' }],
          },
          {
            title: 'cancel, with no arrow',
            caption: 'At 1:40, Priya taps Cancel. There is no `cancel` arrow out of `OUT_FOR_DELIVERY`. UML would quietly discard the event; this code throws an exception instead, so the app can tell Priya why. No refund this time.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            nodeState: { order: { tone: 'error', badge: 'refused' } },
            packets: [
              { path: ['code', 'order'], label: 'cancel()', tone: 'request' },
              { path: ['order', 'code'], label: 'exception', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Exception thrown', content: 'IllegalStateException:\n  Cannot CANCEL an order that is OUT_FOR_DELIVERY', language: 'text' }],
          },
          {
            title: 'deliver',
            caption: 'Ravi hands over the thali. The order moves to `DELIVERED`, and the transition’s action notifies Priya. No event can move the order again.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            nodeState: { order: { tone: 'ok', badge: 'DELIVERED' } },
            packets: [{ path: ['code', 'order'], label: 'deliver()', tone: 'request' }],
            inspect: [{ label: 'Console', content: 'Customer notified: order 1047 delivered', language: 'text' }],
          },
          {
            title: 'cancel, from a state that allows it',
            caption: 'Order 1048, for ₹180, is still `PLACED` when its customer cancels. That state has a `cancel` arrow, so the refund runs on the way to `CANCELLED`. Same event, different state, different result.',
            show: ['other', 'c-x'],
            focus: ['code', 'other', 'order'],
            activeEdges: ['c-x'],
            nodeState: { order: { tone: 'ok', badge: 'DELIVERED' }, other: { tone: 'warn', badge: 'CANCELLED' } },
            packets: [{ path: ['code', 'other'], label: 'cancel()', tone: 'request' }],
            inspect: [
              { label: 'Console', content: 'Refunded 18000 paise for order 1048', language: 'text' },
              { label: 'other', content: 'id         = 1048\ntotalPaise = 18000\nstatus     = CANCELLED', language: 'text' },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'From diagram to code: an enum and a transition table' },
    {
      kind: 'text',
      text: 'A small state machine turns straight into code. The states and the events become enums. The arrows become a **transition table**: a map from the current state and an event to the next state. Every move goes through one lookup, so a move missing from the table can’t happen.\n\nThe states are the familiar `OrderStatus`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderStatus.java',
      caption: 'The states.',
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
      text: 'The events get their own type too, so a typo such as `"cancle"` can’t compile.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderEvent.java',
      caption: 'The events.',
      code: `public enum OrderEvent {
    ACCEPT, PICK_UP, DELIVER, CANCEL
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderEvent.ts',
          code: `type OrderEvent = 'ACCEPT' | 'PICK_UP' | 'DELIVER' | 'CANCEL';`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`OrderLifecycle` holds the arrows of the diagram and nothing else. Each entry of the table is one arrow.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderLifecycle.java',
      caption: 'The transition table: one entry per arrow in the diagram.',
      code: `import java.util.Map;
import java.util.Optional;

public final class OrderLifecycle {
    private static final Map<OrderStatus, Map<OrderEvent, OrderStatus>> TRANSITIONS = Map.of(
            OrderStatus.PLACED, Map.of(
                    OrderEvent.ACCEPT, OrderStatus.PREPARING,
                    OrderEvent.CANCEL, OrderStatus.CANCELLED),
            OrderStatus.PREPARING, Map.of(
                    OrderEvent.PICK_UP, OrderStatus.OUT_FOR_DELIVERY,
                    OrderEvent.CANCEL, OrderStatus.CANCELLED),
            OrderStatus.OUT_FOR_DELIVERY, Map.of(
                    OrderEvent.DELIVER, OrderStatus.DELIVERED));

    private OrderLifecycle() {
    }

    public static Optional<OrderStatus> next(OrderStatus from, OrderEvent event) {
        return Optional.ofNullable(TRANSITIONS.getOrDefault(from, Map.of()).get(event));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderLifecycle.ts',
          code: `class OrderLifecycle {
  private static readonly TRANSITIONS: Readonly<Record<OrderStatus, Partial<Record<OrderEvent, OrderStatus>>>> = {
    PLACED: { ACCEPT: 'PREPARING', CANCEL: 'CANCELLED' },
    PREPARING: { PICK_UP: 'OUT_FOR_DELIVERY', CANCEL: 'CANCELLED' },
    OUT_FOR_DELIVERY: { DELIVER: 'DELIVERED' },
    DELIVERED: {},
    CANCELLED: {},
  };

  static next(from: OrderStatus, event: OrderEvent): OrderStatus | null {
    return OrderLifecycle.TRANSITIONS[from][event] ?? null;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Count them: five entries, five labelled arrows. `OUT_FOR_DELIVERY` has no `CANCEL` entry, which is exactly the missing arrow. When no arrow leaves the current state for an event, `next` returns an empty `Optional` in Java (a box that may be empty, from [Generics](lesson:generics)), or `null` in TypeScript.\n\nThe Java class is `final` with a private constructor, because it holds only static members. Its table has no row for `DELIVERED` or `CANCELLED`, since no arrow leaves them; the TypeScript type needs a row for every state, so those two get empty rows.',
    },
    {
      kind: 'text',
      text: '`Order` uses the table for every move and adds what a table can’t hold: the guard on `pickUp`, the actions on `cancel` and `deliver`, and the entry behavior of `OUT_FOR_DELIVERY`. Money is stored as whole paise, so Priya’s ₹250 is `25000`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'Guards and actions around the table lookup.',
      code: `public class Order {
    private final String id;
    private final long totalPaise;
    private OrderStatus status = OrderStatus.PLACED;  // the initial arrow
    private String partner;                           // null until a partner is assigned

    public Order(String id, long totalPaise) {
        this.id = id;
        this.totalPaise = totalPaise;
    }

    public void accept() {
        handle(OrderEvent.ACCEPT);
    }

    public void pickUp() {
        handle(OrderEvent.PICK_UP);
    }

    public void deliver() {
        handle(OrderEvent.DELIVER);
    }

    public void cancel() {
        handle(OrderEvent.CANCEL);
    }

    public void assignPartner(String name) {
        partner = name;
    }

    public OrderStatus getStatus() {
        return status;
    }

    private void handle(OrderEvent event) {
        OrderStatus target = OrderLifecycle.next(status, event)
                .orElseThrow(() -> new IllegalStateException(
                        "Cannot " + event + " an order that is " + status));
        if (event == OrderEvent.PICK_UP && partner == null) {  // guard [partner assigned]
            throw new IllegalStateException("Cannot PICK_UP: no delivery partner assigned");
        }
        if (event == OrderEvent.CANCEL) {                       // action: refund
            System.out.println("Refunded " + totalPaise + " paise for order " + id);
        }
        if (event == OrderEvent.DELIVER) {                      // action: notify customer
            System.out.println("Customer notified: order " + id + " delivered");
        }
        status = target;
        if (status == OrderStatus.OUT_FOR_DELIVERY) {           // entry / start live tracking
            System.out.println("Live tracking started for order " + id);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly id: string;
  private readonly totalPaise: number;
  private status: OrderStatus = 'PLACED';    // the initial arrow
  private partner: string | null = null;     // null until a partner is assigned

  constructor(id: string, totalPaise: number) {
    this.id = id;
    this.totalPaise = totalPaise;
  }

  accept(): void {
    this.handle('ACCEPT');
  }

  pickUp(): void {
    this.handle('PICK_UP');
  }

  deliver(): void {
    this.handle('DELIVER');
  }

  cancel(): void {
    this.handle('CANCEL');
  }

  assignPartner(name: string): void {
    this.partner = name;
  }

  getStatus(): OrderStatus {
    return this.status;
  }

  private handle(event: OrderEvent): void {
    const target = OrderLifecycle.next(this.status, event);
    if (target === null) {
      throw new Error(\`Cannot \${event} an order that is \${this.status}\`);
    }
    if (event === 'PICK_UP' && this.partner === null) {   // guard [partner assigned]
      throw new Error('Cannot PICK_UP: no delivery partner assigned');
    }
    if (event === 'CANCEL') {                              // action: refund
      console.log(\`Refunded \${this.totalPaise} paise for order \${this.id}\`);
    }
    if (event === 'DELIVER') {                             // action: notify customer
      console.log(\`Customer notified: order \${this.id} delivered\`);
    }
    this.status = target;
    if (this.status === 'OUT_FOR_DELIVERY') {              // entry / start live tracking
      console.log(\`Live tracking started for order \${this.id}\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Follow `handle` from the top. It asks the table for an arrow; no arrow means an exception, and nothing changes. Then it checks the guard. Only after both checks does it run the action, change `status`, and run the new state’s entry behavior. UML runs a transition’s action before the target’s entry behavior, and the code keeps that order.\n\nThe refund line sits after both checks, so an order already on its way can never reach it. And every screen calls the same four event methods: one door, one set of rules.',
    },
    {
      kind: 'text',
      text: 'The demo replays Priya’s Sunday, then cancels a second order early to show the refund action.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Events in, states and output out.',
      code: `Order order = new Order("1047", 25000);
System.out.println(order.getStatus());   // PLACED
order.accept();
System.out.println(order.getStatus());   // PREPARING

try {
    order.pickUp();
} catch (IllegalStateException e) {
    System.out.println("Refused: " + e.getMessage());
}
// Refused: Cannot PICK_UP: no delivery partner assigned

order.assignPartner("Ravi");
order.pickUp();
// Live tracking started for order 1047

try {
    order.cancel();
} catch (IllegalStateException e) {
    System.out.println("Refused: " + e.getMessage());
}
// Refused: Cannot CANCEL an order that is OUT_FOR_DELIVERY

order.deliver();
// Customer notified: order 1047 delivered
System.out.println(order.getStatus());   // DELIVERED

Order other = new Order("1048", 18000);
other.cancel();
// Refunded 18000 paise for order 1048
System.out.println(other.getStatus());   // CANCELLED`,
      alternatives: [
        {
          language: 'ts',
          code: `const order = new Order('1047', 25000);
console.log(order.getStatus()); // PLACED
order.accept();
console.log(order.getStatus()); // PREPARING

try {
  order.pickUp();
} catch (e) {
  if (e instanceof Error) console.log(\`Refused: \${e.message}\`);
}
// Refused: Cannot PICK_UP: no delivery partner assigned

order.assignPartner('Ravi');
order.pickUp();
// Live tracking started for order 1047

try {
  order.cancel();
} catch (e) {
  if (e instanceof Error) console.log(\`Refused: \${e.message}\`);
}
// Refused: Cannot CANCEL an order that is OUT_FOR_DELIVERY

order.deliver();
// Customer notified: order 1047 delivered
console.log(order.getStatus()); // DELIVERED

const other = new Order('1048', 18000);
other.cancel();
// Refunded 18000 paise for order 1048
console.log(other.getStatus()); // CANCELLED`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Two calls were refused. The first `pickUp` failed the guard: no partner yet. The `cancel` at 1:40 found no arrow out of `OUT_FOR_DELIVERY`, so no refund was printed, and Sunday’s bug is gone. Order 1048 was still `PLACED`, so its `cancel` arrow existed, and the ₹180 refund ran on the way to `CANCELLED`.',
    },
    {
      kind: 'table',
      caption: 'The transition table, read as a grid. A dash means “no arrow”: the event is refused.',
      columns: ['Current state', 'ACCEPT', 'PICK_UP', 'DELIVER', 'CANCEL'],
      rows: [
        ['PLACED', 'PREPARING', '-', '-', 'CANCELLED'],
        ['PREPARING', '-', 'OUT_FOR_DELIVERY, if a partner is assigned', '-', 'CANCELLED'],
        ['OUT_FOR_DELIVERY', '-', '-', 'DELIVERED', '-'],
        ['DELIVERED', '-', '-', '-', '-'],
        ['CANCELLED', '-', '-', '-', '-'],
      ],
    },
    {
      kind: 'think',
      question: 'UML discards an event that has no arrow out of the current state. The code above throws an exception instead. Which is right?',
      answer: 'Both can be, depending on where the event comes from. From your own code, such as a button that should have been hidden, an exception exposes the bug at once. From the outside world, such as a rider app that may send “delivered” twice over a flaky network, quietly ignoring the repeat is safer than crashing. Decide per event, and write the decision next to the diagram.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'When the table is not enough',
      text: 'A table works while states differ only in which moves they allow. When each state also needs its own behavior, such as its own refund rule, the `if` checks inside `handle` grow. The [State](lesson:state) pattern then gives each state its own class. The diagram stays the same; only the code changes shape.',
    },
  ],
  takeaways: [
    'A state diagram shows the states one kind of object can be in and the events that move it between them.',
    'A transition is labelled `event [guard] / action`: the event triggers it, the guard must be true, and the action runs along the way.',
    'A small filled circle marks the initial pseudostate; a bull’s-eye marks the final state.',
    'Missing arrows are rules too. UML discards an event with no transition; in code, decide whether to refuse it loudly or ignore it.',
    'In code, an enum of states plus a transition table keeps every allowed move in one place.',
  ],
  explainIt:
    'A state diagram describes the lifecycle of one kind of object: its states as rounded boxes and the transitions between them as arrows labelled event, guard in square brackets, and action after a slash. A filled circle marks where a new object starts and a bull’s-eye marks the end. For a food order, the states are placed, preparing, out for delivery, delivered and cancelled, with a guard that pickup needs an assigned partner and a refund action on cancel. In code I put the states and events in enums and the arrows in one transition table, so an illegal move cannot slip through. If each state grows its own behavior, I move to the State pattern.',
  references: [
    {
      title: 'About the Unified Modeling Language Specification Version 2.5.1',
      url: 'https://www.omg.org/spec/UML/2.5.1/',
      source: 'Object Management Group (OMG)',
      note: 'Clause 14 defines state machines: states, pseudostates, the transition label syntax and the run-to-completion rules.',
    },
    {
      title: 'State',
      url: 'https://refactoring.guru/design-patterns/state',
      source: 'Refactoring.Guru',
      note: 'An illustrated introduction to finite-state machines and the State pattern that grows out of them.',
    },
  ],
});
