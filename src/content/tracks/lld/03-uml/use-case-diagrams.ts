import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: Meera's whiteboard, built up ---------- */

const useCase = (id: string, label: string, x: number, y: number, info: string, hidden = true): DiagramNode => ({
  id,
  label,
  kind: 'generic',
  x,
  y,
  w: 146,
  hidden,
  info,
});

const actor = (id: string, label: string, x: number, y: number, w: number, info: string, kind: DiagramNode['kind'] = 'user'): DiagramNode => ({
  id,
  label,
  kind,
  x,
  y,
  w,
  hidden: true,
  info,
});

const guest = actor('guest', 'Guest', 92, 80, 132, '**Guest** (actor): someone using the app without an account. A guest can look at menus but can’t order.');
const customer = actor('customer', 'Customer', 92, 230, 132, '**Customer** (primary actor): a signed-in user who wants food delivered, such as Asha. Most of the app exists for this role.');
const partner = actor('partner', 'Delivery partner', 88, 430, 170, '**Delivery partner** (primary actor): picks food up from the restaurant and brings it to the customer, as Ravi does every evening.');
const staff = actor('staff', 'Restaurant staff', 715, 200, 170, '**Restaurant staff** (primary actor): the people at the restaurant who accept orders and cook them.');
const gateway = actor('gateway', 'Payment gateway', 715, 310, 170, '**Payment gateway** (supporting actor): an outside system that charges cards. The app calls on it for help, and in this app it never starts a use case.', 'server');

const browse = useCase('browse', 'Browse menu', 295, 90, '**Browse menu**: see restaurants, dishes and prices.');
const place = useCase('place', 'Place order', 295, 200, '**Place order**: choose dishes, pay, and send the order to the restaurant. The heart of the app.');
const track = useCase('track', 'Track order', 295, 310, '**Track order**: follow the order from the kitchen to the door.');
const deliver = useCase('deliver', 'Deliver order', 295, 430, '**Deliver order**: collect the food and hand it to the customer.');
const coupon = useCase('coupon', 'Apply coupon', 507, 90, '**Apply coupon**: Meera’s new feature. It takes a discount code off the bill, and only makes sense inside Place order.');
const accept = useCase('accept', 'Accept order', 507, 200, '**Accept order**: the restaurant confirms that it will cook the order.');
const payment = useCase('payment', 'Make payment', 507, 310, '**Make payment**: charge the customer the bill. Every placed order goes through it.');

/* ---------- Diagram 2: one run of Place order ---------- */

const runCustomer: DiagramNode = {
  id: 'r-customer',
  label: 'Customer',
  kind: 'user',
  x: 90,
  y: 190,
  info: 'Asha, a signed-in customer, with ₹450 of dinner in her cart and Meera’s coupon code in hand.',
};

const runPlace = useCase('r-place', 'Place order', 300, 190, '**Place order**, the base use case. It has one extension point, called “before payment”.', false);
const runCoupon = useCase('r-coupon', 'Apply coupon', 510, 80, '**Apply coupon**, the extension. It runs only if its condition holds when Place order reaches the extension point.', false);
const runPayment = useCase('r-payment', 'Make payment', 510, 300, '**Make payment**, the included use case. Place order runs it every time.', false);

const runGateway: DiagramNode = {
  id: 'r-gateway',
  label: 'Payment gateway',
  kind: 'server',
  x: 720,
  y: 300,
  w: 160,
  info: 'The supporting actor. It charges Asha’s card when Make payment asks.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is Monday, 11 am. Meera, the product manager of a food delivery app, wants to give new customers ₹100 off their first order. Ten minutes into the meeting, everyone is talking past each other. The designer sketches a coupon screen. Kabir, from backend, asks which table will store coupons. Fatima, from restaurant operations, asks whether guests without an account get the coupon. Nobody has asked the basic questions: who uses this app, what do they come to get done, and where does a coupon fit?\n\nMeera goes to the whiteboard. She draws a rectangle for the app, a stick figure for the customer outside it, and a few ovals inside. Twenty minutes later, the room agrees on who does what, and where the coupon slots in.',
    },
    {
      kind: 'text',
      text: 'That sketch is a **use case diagram**: a one-page map of a system seen from outside. It shows who uses the system, the goals they reach through it, and the line between inside and outside. It is about *what* the app must do, not *how*.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The menu card',
      text: 'The menu card at your favourite dosa place lists what you can get, never how the kitchen makes it. “Served with sambar” means that part always comes with the dish. “Add cheese, ₹30” means you get it only if you ask. The bank behind the card machine plays a part when you pay, but it never orders a dosa.',
    },
    {
      kind: 'table',
      caption: 'Every part of the menu card has a partner in a use case diagram.',
      columns: ['On the menu card', 'In a use case diagram', 'In the food app'],
      rows: [
        ['The diners who walk in', '**Actors**', 'Customer, restaurant staff'],
        ['The bank behind the card machine', 'A **supporting actor**', 'Payment gateway'],
        ['Each dish you can order', 'A **use case**: one goal', 'Place order'],
        ['“Served with sambar”', '**«include»**', 'Make payment, every time'],
        ['“Add cheese, ₹30”', '**«extend»**', 'Apply coupon, if given'],
        ['The recipe in the kitchen', 'The written use case', 'The steps of Place order'],
      ],
    },
    {
      kind: 'text',
      text: 'A menu tells you what you can get, never how it is cooked. **A use case diagram does the same for software.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Actor', meaning: 'A role played by someone or something outside the system that uses it: a person, another system or a device.' },
        { term: 'Use case', meaning: 'One goal an actor can reach with the system, named as a verb and a noun: “Place order”.' },
        { term: 'System boundary', meaning: 'A rectangle around the use cases, with the system’s name in its top-left corner. UML calls the system the *subject*.' },
        { term: 'Primary actor', meaning: 'The actor whose goal the use case serves. It usually starts the use case.' },
        { term: 'Supporting actor', meaning: 'An outside party the system needs help from, such as a payment gateway. Also called a secondary actor.' },
      ],
    },
    { kind: 'heading', text: 'Meera’s whiteboard, one shape at a time' },
    {
      kind: 'text',
      text: 'Here is Meera’s diagram as it grew. On a whiteboard, an actor is a stick figure, a use case is an oval, and a plain solid line joins them. Here, actors are icon boxes, use cases are rounded boxes, and every line has an arrowhead: read the lines from actors as plain lines.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Use cases of the food delivery app',
        width: 800,
        height: 500,
        groups: [{ id: 'app', label: 'Food delivery app', x: 200, y: 30, w: 404, h: 450 }],
        nodes: [guest, customer, partner, staff, gateway, browse, place, track, deliver, coupon, accept, payment],
        edges: [
          { id: 'c-browse', from: 'customer', to: 'browse', relation: 'association', hidden: true },
          { id: 'c-place', from: 'customer', to: 'place', relation: 'association', hidden: true },
          { id: 'c-track', from: 'customer', to: 'track', relation: 'association', hidden: true },
          { id: 's-accept', from: 'staff', to: 'accept', relation: 'association', hidden: true },
          { id: 'p-deliver', from: 'partner', to: 'deliver', relation: 'association', hidden: true },
          { id: 'inc', from: 'place', to: 'payment', relation: 'dependency', label: '«include»', hidden: true },
          { id: 'g-payment', from: 'gateway', to: 'payment', relation: 'association', hidden: true },
          { id: 'ext', from: 'coupon', to: 'place', relation: 'dependency', label: '«extend»', hidden: true },
          { id: 'cust-guest', from: 'customer', to: 'guest', relation: 'inherits', hidden: true },
          { id: 'g-browse', from: 'guest', to: 'browse', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'The system boundary',
            caption: 'Meera starts with a rectangle and writes the app’s name in its top-left corner. Everything inside is what the app does. Everything outside is someone or something the app works with.',
            focus: [],
          },
          {
            title: 'An actor outside the boundary',
            caption: 'First stick figure: the customer. An **actor** is a role, not a person. Ravi delivers food all week, but when he orders dinner on his day off, he is a customer. Actors always stand outside the boundary.',
            show: ['customer'],
            focus: ['customer'],
          },
          {
            title: 'The customer’s goals',
            caption: 'What does a customer open the app to get done? Each goal becomes a **use case** inside the boundary, joined to the actor by a line. Each is named as a verb and a noun, from the customer’s side.',
            show: ['browse', 'place', 'track', 'c-browse', 'c-place', 'c-track'],
            focus: ['customer', 'browse', 'place', 'track'],
            activeEdges: ['c-browse', 'c-place', 'c-track'],
          },
          {
            title: 'Restaurant staff',
            caption: 'Fatima adds the restaurant’s side: staff accept orders. They are primary actors too. The use case exists to serve their goal, and they start it.',
            show: ['staff', 'accept', 's-accept'],
            focus: ['staff', 'accept'],
            activeEdges: ['s-accept'],
          },
          {
            title: 'Delivery partners',
            caption: 'Then the riders: delivery partners deliver orders. Three kinds of user now share one page, and each has only the goals that belong to them.',
            show: ['partner', 'deliver', 'p-deliver'],
            focus: ['partner', 'deliver'],
            activeEdges: ['p-deliver'],
          },
          {
            title: '«include»: a step that always happens',
            caption: 'Kabir points out that every order gets paid for. Paying becomes its own use case, Make payment, and Place order **includes** it. The dashed arrow labelled «include» goes from the base use case to the included one.',
            show: ['payment', 'inc'],
            focus: ['place', 'payment'],
            activeEdges: ['inc'],
          },
          {
            title: 'A supporting actor',
            caption: 'Make payment needs an outside system to charge the card. The payment gateway is a **supporting actor**: the app calls on it for help, and it never starts a use case here. UML allows a separate icon for a non-human actor, like this server box.',
            show: ['gateway', 'g-payment'],
            focus: ['payment', 'gateway'],
            activeEdges: ['g-payment'],
          },
          {
            title: '«extend»: Meera’s coupon',
            caption: 'Now the coupon. Applying one is optional, so Apply coupon **extends** Place order. Its dashed arrow, labelled «extend», points the other way: from the optional extra to the base. Place order is complete without it.',
            show: ['coupon', 'ext'],
            focus: ['coupon', 'place'],
            activeEdges: ['ext'],
          },
          {
            title: 'Fatima’s question: guests',
            caption: 'A guest can only browse. A customer can do everything a guest can, and more. The hollow triangle from Customer to Guest says exactly that, so Customer inherits the Browse menu line. Guests never reach Place order, so they never reach the coupon.',
            show: ['guest', 'cust-guest', 'g-browse'],
            hide: ['c-browse'],
            focus: ['guest', 'customer', 'browse'],
            activeEdges: ['cust-guest', 'g-browse'],
          },
          {
            title: 'Twenty minutes, one page',
            caption: 'The page answers who uses the app, what each of them can get done, and which outside systems it relies on. It says nothing about screens, tables or the order of steps. Kabir’s table question comes later, and that is fine.',
            focus: ['guest', 'customer', 'partner', 'staff', 'gateway', 'browse', 'place', 'track', 'deliver', 'coupon', 'accept', 'payment'],
            activeEdges: ['c-place', 'c-track', 's-accept', 'p-deliver', 'inc', 'g-payment', 'ext', 'cust-guest', 'g-browse'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Three rules keep these diagrams honest. A use case is a whole goal of value to the actor: “Place order”, not “Tap Pay”. Two use cases are never joined by a plain line, because UML treats each as a complete use of the system; they connect only through «include», «extend» or generalization. And the rectangle only marks which system the use cases describe. Unlike a class box, it has no compartments.\n\n**Actors stand outside, goals sit inside, and every oval is something a real person would ask for.**',
    },
    { kind: 'heading', text: '«include» and «extend»' },
    {
      kind: 'text',
      text: 'The payment arrow and the coupon arrow look alike: same dashed line, same open arrowhead. But they point in opposite directions, and the direction carries the meaning.\n\nWith **«include»**, the base can’t finish without the included use case: you can’t place an order without paying. The arrow goes from Place order to Make payment. The included behavior runs in full at one point, then the base carries on. It is the sambar that always comes with the dosa.\n\nWith **«extend»**, the base is complete on its own: an order without a coupon is still an order. The extension runs only when a condition holds, and its arrow goes from Apply coupon to the base. It is the extra cheese.\n\nThe base names the places where extensions may plug in, called **extension points**, in a compartment headed “extension points”. Place order has one, “before payment”, since a coupon must change the bill before the card is charged. The condition can go in a note on the «extend» arrow.',
    },
    {
      kind: 'table',
      columns: ['', '«include»', '«extend»'],
      rows: [
        ['Arrow direction', 'From the base to the included use case', 'From the extending use case to the base'],
        ['Does it always happen?', 'Yes, every time the base runs', 'Only when its condition is true'],
        ['Is the base complete without it?', 'No', 'Yes'],
        ['Typical use', 'A step shared by several use cases', 'An optional or exceptional addition'],
        ['Food app example', 'Place order includes Make payment', 'Apply coupon extends Place order'],
      ],
    },
    {
      kind: 'text',
      text: 'Here is one real run: Asha has ₹450 of dinner in her cart and Meera’s code, FIRST100. Watch the three use cases take turns. It is still one single run: the coupon and the payment slot into Place order, not start on their own.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One run of Place order',
        width: 800,
        height: 380,
        groups: [{ id: 'run-app', label: 'Food delivery app', x: 190, y: 30, w: 420, h: 330 }],
        nodes: [runCustomer, runPlace, runCoupon, runPayment, runGateway],
        edges: [
          { id: 'r-c-p', from: 'r-customer', to: 'r-place', relation: 'association' },
          { id: 'r-ext', from: 'r-coupon', to: 'r-place', relation: 'dependency', label: '«extend»' },
          { id: 'r-inc', from: 'r-place', to: 'r-payment', relation: 'dependency', label: '«include»' },
          { id: 'r-g', from: 'r-gateway', to: 'r-payment', relation: 'association' },
        ],
        steps: [
          {
            title: 'Asha starts Place order',
            caption: 'Asha confirms her cart and taps Place order. The primary actor starts the base use case.',
            focus: ['r-customer', 'r-place'],
            activeEdges: ['r-c-p'],
            packets: [{ path: ['r-customer', 'r-place'], label: 'confirm cart', tone: 'request' }],
          },
          {
            title: 'The base use case runs its first steps',
            caption: 'Place order shows the bill: ₹450. Then it reaches its extension point, “before payment”.',
            focus: ['r-place'],
            nodeState: { 'r-place': { tone: 'busy', badge: 'running' } },
            inspect: [{ label: 'Place order so far', content: '1. Customer confirms the items      done\n2. App shows the bill: ₹450         done\n   extension point: before payment  <- here', language: 'text' }],
          },
          {
            title: 'The condition holds, so the extension runs',
            caption: 'The «extend» condition is “the customer entered a coupon code”. Asha typed FIRST100, so Apply coupon runs right here.',
            focus: ['r-place', 'r-coupon'],
            activeEdges: ['r-ext'],
            nodeState: { 'r-coupon': { tone: 'busy', badge: 'running' } },
            packets: [{ path: ['r-place', 'r-coupon'], label: 'FIRST100', tone: 'data' }],
            inspect: [{ label: 'Extend condition', content: 'condition: customer entered a coupon code\nextension point: before payment\nresult: true, so Apply coupon runs', language: 'text' }],
          },
          {
            title: 'Back to the base',
            caption: 'The coupon takes ₹100 off, so the bill drops to ₹350. Place order carries on from the extension point. Without a coupon, it would have carried straight on.',
            focus: ['r-place', 'r-coupon'],
            activeEdges: ['r-ext'],
            packets: [{ path: ['r-coupon', 'r-place'], label: 'bill ₹350', tone: 'response' }],
          },
          {
            title: 'The included use case always runs',
            caption: 'Next, Place order reaches its pay step. That step is Make payment, through «include». It runs in full before Place order goes on.',
            focus: ['r-place', 'r-payment'],
            activeEdges: ['r-inc'],
            nodeState: { 'r-payment': { tone: 'busy', badge: 'running' } },
            packets: [{ path: ['r-place', 'r-payment'], label: 'charge ₹350', tone: 'data' }],
          },
          {
            title: 'The supporting actor helps',
            caption: 'Make payment asks the payment gateway to charge Asha’s card. The gateway takes part, but it didn’t start anything.',
            focus: ['r-payment', 'r-gateway'],
            activeEdges: ['r-g'],
            packets: [{ path: ['r-payment', 'r-gateway'], label: 'charge card', tone: 'request' }],
          },
          {
            title: 'The gateway answers',
            caption: 'The card is charged. Make payment is done and hands control back to Place order.',
            focus: ['r-payment', 'r-gateway', 'r-place'],
            activeEdges: ['r-g', 'r-inc'],
            packets: [
              { path: ['r-gateway', 'r-payment'], label: 'approved', tone: 'response' },
              { path: ['r-payment', 'r-place'], label: 'paid', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The base use case finishes',
            caption: 'Place order sends the order to the restaurant and tells Asha it is on its way. Her goal is reached, so the use case is complete.',
            focus: ['r-customer', 'r-place'],
            activeEdges: ['r-c-p'],
            nodeState: { 'r-place': { tone: 'ok', badge: 'complete' } },
            packets: [{ path: ['r-place', 'r-customer'], label: 'order placed', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Go easy on «extend»',
      text: 'Martin Fowler, the author of *UML Distilled*, says to use «include» for steps that repeat across use cases, and that one level of it will probably do. On «extend» he is blunt: “my advice is to ignore extend. Just pretend it doesn’t exist.” Know what it means so you can read other people’s diagrams, and draw it only when an optional addition really matters, like Meera’s coupon.',
    },
    { kind: 'heading', text: 'The text matters more than the picture' },
    {
      kind: 'text',
      text: 'After the meeting, Meera writes up Place order: the steps, and what happens when something goes wrong. Fowler puts it strongly: use case diagrams are “very close to useless”, and the diagram is “a visual table of contents, but nothing more”. UML does not standardize the text, so teams pick their own layout. Here is a common one.',
    },
    {
      kind: 'code',
      language: 'text',
      filename: 'place-order.txt',
      caption: 'A written use case: the main path first, then what can go wrong.',
      code: `Use case:         Place order
Primary actor:    Customer
Supporting actor: Payment gateway
Precondition:     The customer is signed in and the cart is not empty.

Main success scenario:
  1. Customer confirms the items in the cart.
  2. App shows the bill.
  3. App charges the bill (includes Make payment).
  4. App sends the order to the restaurant.
  5. App shows the order status to the customer.

Extension points:
  before payment: after step 2

Extensions:
  1a. A dish has sold out: app removes it and asks the customer
      to confirm again.
  3a. Payment is declined: app shows the reason and lets the
      customer choose another payment method.`,
    },
    {
      kind: 'text',
      text: 'Careful with one word: “Extensions” in this text is not «extend» from the diagram. It means the other paths through the use case, such as line 3a, the night Asha’s card is declined. Each such line is a case your classes must handle, and most of the real design work hides there.\n\nHere is that night, run through the same three use cases. It also shows the «extend» condition coming out false.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Another night: no coupon, card declined',
        width: 800,
        height: 380,
        groups: [{ id: 'run-app', label: 'Food delivery app', x: 190, y: 30, w: 420, h: 330 }],
        nodes: [runCustomer, runPlace, runCoupon, runPayment, runGateway],
        edges: [
          { id: 'r-c-p', from: 'r-customer', to: 'r-place', relation: 'association' },
          { id: 'r-ext', from: 'r-coupon', to: 'r-place', relation: 'dependency', label: '«extend»' },
          { id: 'r-inc', from: 'r-place', to: 'r-payment', relation: 'dependency', label: '«include»' },
          { id: 'r-g', from: 'r-gateway', to: 'r-payment', relation: 'association' },
        ],
        steps: [
          {
            title: 'Asha starts Place order again',
            caption: 'A week later, Asha orders the same ₹450 dinner, this time without a coupon code. She taps Place order, and the base use case starts.',
            focus: ['r-customer', 'r-place'],
            activeEdges: ['r-c-p'],
            packets: [{ path: ['r-customer', 'r-place'], label: 'confirm cart', tone: 'request' }],
          },
          {
            title: 'The extension point is passed by',
            caption: 'Place order reaches “before payment”, but the «extend» condition is false. Apply coupon doesn’t run, and the bill stays ₹450. Place order is complete without it.',
            focus: ['r-place', 'r-coupon'],
            activeEdges: ['r-ext'],
            nodeState: { 'r-place': { tone: 'busy', badge: 'running' }, 'r-coupon': { badge: 'skipped' } },
            inspect: [{ label: 'Extend condition', content: 'condition: customer entered a coupon code\nextension point: before payment\nresult: false, so Place order carries straight on', language: 'text' }],
          },
          {
            title: 'Make payment runs anyway',
            caption: '«include» has no condition. Place order reaches its pay step and runs Make payment, exactly as on the coupon night.',
            focus: ['r-place', 'r-payment'],
            activeEdges: ['r-inc'],
            nodeState: { 'r-payment': { tone: 'busy', badge: 'running' } },
            packets: [{ path: ['r-place', 'r-payment'], label: 'charge ₹450', tone: 'data' }],
          },
          {
            title: 'The gateway is asked',
            caption: 'Make payment asks the payment gateway to charge Asha’s card for ₹450.',
            focus: ['r-payment', 'r-gateway'],
            activeEdges: ['r-g'],
            packets: [{ path: ['r-payment', 'r-gateway'], label: 'charge card', tone: 'request' }],
          },
          {
            title: 'The card is declined',
            caption: 'Tonight the bank says no. This is line 3a of the written use case: another path through Place order, not an «extend».',
            focus: ['r-payment', 'r-gateway'],
            activeEdges: ['r-g'],
            nodeState: { 'r-gateway': { tone: 'error', badge: 'declined' } },
            packets: [{ path: ['r-gateway', 'r-payment'], label: 'declined', tone: 'error' }],
          },
          {
            title: 'Make payment reports back',
            caption: 'Make payment ends without the money and hands control back to Place order.',
            focus: ['r-payment', 'r-place'],
            activeEdges: ['r-inc'],
            nodeState: { 'r-payment': { tone: 'error', badge: 'not paid' } },
            packets: [{ path: ['r-payment', 'r-place'], label: 'declined', tone: 'error' }],
          },
          {
            title: 'Asha picks another way to pay',
            caption: 'Following 3a, the app shows the reason and lets Asha choose another payment method. Her goal isn’t reached yet, so Place order isn’t complete. The diagram never showed this path; the written use case did.',
            focus: ['r-customer', 'r-place'],
            activeEdges: ['r-c-p'],
            nodeState: { 'r-place': { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['r-place', 'r-customer'], label: 'payment declined', tone: 'error' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The diagram is the table of contents. The written use case is the book.**',
    },
    { kind: 'heading', text: 'From use cases to code' },
    {
      kind: 'text',
      text: 'Use case diagrams don’t turn into classes one for one, but two habits connect them. Each outside system that acts as an actor usually becomes an **interface**, so the app depends on a promise rather than on the real system. And each use case often becomes one public method on the class the screens call.\n\nStart with the supporting actor. Money is stored as whole paise, so ₹350 is `35000`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentGateway.java',
      caption: 'The supporting actor, seen from inside the app: a promise.',
      code: `public interface PaymentGateway {
    boolean charge(String customer, long amountPaise);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paymentGateway.ts',
          code: `interface PaymentGateway {
  charge(customer: string, amountPaise: number): boolean;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'For the demo, a fake gateway prints what a real one would do and always says yes. Because the app depends only on the interface, plugging in the real gateway later changes nothing else.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FakeGateway.java',
      caption: 'A stand-in for the real payment provider.',
      code: `public class FakeGateway implements PaymentGateway {
    @Override
    public boolean charge(String customer, long amountPaise) {
        System.out.println("Gateway: charged " + customer + " " + amountPaise + " paise");
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'fakeGateway.ts',
          code: `class FakeGateway implements PaymentGateway {
  charge(customer: string, amountPaise: number): boolean {
    console.log(\`Gateway: charged \${customer} \${amountPaise} paise\`);
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the use cases themselves. `placeOrder` is the base use case. It always calls `makePayment`, the included one. It calls `applyCoupon`, the extension, only when a coupon code was given, at the spot the written use case calls “before payment”.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderingService.java',
      caption: 'The base use case as a method: include is a call that always happens, extend a call that depends on a condition.',
      code: `public class OrderingService {
    private static final String COUPON_CODE = "FIRST100";
    private static final long COUPON_DISCOUNT_PAISE = 10000;

    private final PaymentGateway gateway;

    public OrderingService(PaymentGateway gateway) {
        this.gateway = gateway;
    }

    public boolean placeOrder(String customer, long subtotalPaise) {
        return placeOrder(customer, subtotalPaise, "");
    }

    public boolean placeOrder(String customer, long subtotalPaise, String couponCode) {
        System.out.println("Placing order for " + customer + ": " + subtotalPaise + " paise");
        long totalPaise = subtotalPaise;
        if (!couponCode.isEmpty()) {                          // extension point: before payment
            totalPaise = applyCoupon(couponCode, totalPaise); // «extend»: only with a coupon
        }
        return makePayment(customer, totalPaise);             // «include»: every time
    }

    private long applyCoupon(String couponCode, long totalPaise) {
        if (!couponCode.equals(COUPON_CODE)) {
            System.out.println("Coupon " + couponCode + " is not valid");
            return totalPaise;
        }
        System.out.println("Coupon " + couponCode + ": " + COUPON_DISCOUNT_PAISE + " paise off");
        return Math.max(0, totalPaise - COUPON_DISCOUNT_PAISE);
    }

    private boolean makePayment(String customer, long totalPaise) {
        boolean approved = gateway.charge(customer, totalPaise);
        System.out.println(approved ? "Payment approved" : "Payment declined");
        return approved;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderingService.ts',
          code: `class OrderingService {
  private static readonly COUPON_CODE = 'FIRST100';
  private static readonly COUPON_DISCOUNT_PAISE = 10000;

  private readonly gateway: PaymentGateway;

  constructor(gateway: PaymentGateway) {
    this.gateway = gateway;
  }

  placeOrder(customer: string, subtotalPaise: number, couponCode = ''): boolean {
    console.log(\`Placing order for \${customer}: \${subtotalPaise} paise\`);
    let totalPaise = subtotalPaise;
    if (couponCode !== '') {                                // extension point: before payment
      totalPaise = this.applyCoupon(couponCode, totalPaise); // «extend»: only with a coupon
    }
    return this.makePayment(customer, totalPaise);          // «include»: every time
  }

  private applyCoupon(couponCode: string, totalPaise: number): number {
    if (couponCode !== OrderingService.COUPON_CODE) {
      console.log(\`Coupon \${couponCode} is not valid\`);
      return totalPaise;
    }
    console.log(\`Coupon \${couponCode}: \${OrderingService.COUPON_DISCOUNT_PAISE} paise off\`);
    return Math.max(0, totalPaise - OrderingService.COUPON_DISCOUNT_PAISE);
  }

  private makePayment(customer: string, totalPaise: number): boolean {
    const approved = this.gateway.charge(customer, totalPaise);
    console.log(approved ? 'Payment approved' : 'Payment declined');
    return approved;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Read `placeOrder` against the run you just watched. The `if` is the extension point, and the coupon code is the «extend» condition. `makePayment` sits outside any `if`, because «include» happens every time. `Math.max(0, ...)` keeps a bill from going below zero. TypeScript has no true method overloading, so instead of a second `placeOrder` it gives the code a default value.\n\nHere are Asha’s first order, with the coupon, and her next one, without.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Place order twice. The output is shown in comments.',
      code: `OrderingService ordering = new OrderingService(new FakeGateway());

ordering.placeOrder("Asha", 45000, "FIRST100");
// Placing order for Asha: 45000 paise
// Coupon FIRST100: 10000 paise off
// Gateway: charged Asha 35000 paise
// Payment approved

ordering.placeOrder("Asha", 45000);
// Placing order for Asha: 45000 paise
// Gateway: charged Asha 45000 paise
// Payment approved`,
      alternatives: [
        {
          language: 'ts',
          code: `const ordering = new OrderingService(new FakeGateway());

ordering.placeOrder('Asha', 45000, 'FIRST100');
// Placing order for Asha: 45000 paise
// Coupon FIRST100: 10000 paise off
// Gateway: charged Asha 35000 paise
// Payment approved

ordering.placeOrder('Asha', 45000);
// Placing order for Asha: 45000 paise
// Gateway: charged Asha 45000 paise
// Payment approved`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** In the first order, the «extend» condition held, so the coupon line appeared and the gateway charged ₹350. The second order had no code and was charged the full ₹450. The gateway line appeared both times: «include» never skips the payment.\n\nIn code, both are plain method calls. **The difference lives in the requirement: one call always happens, the other waits for a condition.**',
    },
    {
      kind: 'think',
      question: 'A teammate adds “Log in” as a use case and connects it to every other use case with «include». Is that a good idea?',
      answer: 'Probably not. Ask whether it is a goal. Nobody opens a food app wanting to log in; they want dinner, and being signed in is a condition for ordering it. Writing it as a precondition, as Meera’s write-up does, keeps the diagram about goals and removes a web of arrows. The same test catches “Click checkout button” and “Validate form”.',
    },
    { kind: 'heading', text: 'When use case diagrams help' },
    {
      kind: 'list',
      items: [
        '**They help** at the start of a project or an interview, to agree on scope: who the users are, and what is in or out of the system.',
        '**They help** when talking to people who don’t read code, because a stick figure and an oval need no explanation.',
        '**They help** to spot missing actors. Someone asks, “Who handles refunds?”, and nobody had drawn a support agent.',
        '**They don’t help** with the order of steps. Use the written use case, a [sequence diagram](lesson:sequence-diagrams) or an [activity diagram](lesson:activity-diagrams).',
        '**They don’t help** when they grow into dozens of tiny use cases, one per button. Keep each one at the level of a real goal.',
      ],
    },
  ],
  takeaways: [
    'A use case diagram shows actors outside a system boundary and the goals (use cases) they reach inside it: what the system does, never how.',
    'An actor is a role, not a person. Primary actors have the goal and start the use case; supporting actors are outside systems the app needs help from.',
    '«include» points from the base use case to a step it always runs; «extend» points from an optional addition to the base use case it extends.',
    'Generalization (a hollow triangle) between actors means the child actor can do everything the parent can, and more.',
    'The written use case, with its main path and what can go wrong, carries most of the value. The diagram is its table of contents.',
  ],
  explainIt:
    'A use case diagram shows who uses a system and what they can achieve with it. Actors are roles outside the system boundary: primary actors, like a customer, have a goal and start the use case, while supporting actors, like a payment gateway, help the system finish it. Each use case is one goal, such as Place order, drawn inside the boundary. «include» points from a base use case to a step it always runs, like Make payment, and «extend» points from an optional addition, like Apply coupon, to the base it extends. I use the diagram early to agree on scope, then write each important use case as text, with its main path and its failure cases, because that is where the design work is.',
  references: [
    {
      title: 'About the Unified Modeling Language Specification Version 2.5.1',
      url: 'https://www.omg.org/spec/UML/2.5.1/',
      source: 'Object Management Group (OMG)',
      note: 'Clause 18 defines actors, use cases, the subject, and the include and extend relationships with their notation.',
    },
    {
      title: 'Use Case',
      url: 'https://martinfowler.com/bliki/UseCase.html',
      source: 'Martin Fowler',
      note: 'A short page on what use cases are for, and why the text matters more than the diagram.',
    },
    {
      title: 'Include And Extend',
      url: 'https://martinfowler.com/bliki/IncludeAndExtend.html',
      source: 'Martin Fowler',
      note: 'Practical advice on when to use each relationship, from the author of UML Distilled.',
    },
  ],
});
