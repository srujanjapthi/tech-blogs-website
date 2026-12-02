import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/** One node of an activity diagram, drawn with the engine's plain box. */
const node = (id: string, label: string, x: number, y: number, w: number, info: string, hidden = true): DiagramNode => ({
  id,
  label,
  kind: 'generic',
  x,
  y,
  w,
  hidden,
  info,
});

/* ---------- Diagram 1: the checkout flow ---------- */

const start = node('start', '●', 35, 200, 64, 'The **initial node**: a small filled circle. The flow starts here when Asha opens checkout.');
const review = node('review', 'Review cart', 175, 200, 136, '**Review cart** (action): Asha checks the dishes and quantities.');
const d1 = node('d1', '◇', 315, 200, 64, 'A **decision node**. UML draws it as a diamond. Each arrow leaving it has a guard, and the token follows the one whose guard is true.');
const coupon = node('coupon', 'Apply coupon', 460, 80, 140, '**Apply coupon** (action): takes the discount off the bill. It runs only on the `[coupon]` path.');
const m1 = node('m1', '◇', 590, 200, 64, 'A **merge node**: the same diamond, used the other way round. Several paths come in, one goes out, and it never waits.');
const pay = node('pay', 'Pay', 720, 200, 110, '**Pay** (action): charge Asha’s payment method.');
const d2 = node('d2', '◇', 720, 340, 64, 'A second **decision node**, on the result of the payment.');
const error = node('error', 'Show error', 560, 450, 130, '**Show error** (action): tell the customer the payment was declined.');
const end2 = node('end2', '◉', 720, 450, 64, 'An **activity final node**: a bull’s-eye. Reaching it ends the whole activity.');
const fork = node('fork', 'Fork', 530, 340, 80, 'A **fork node**. UML draws it as a short thick bar. One flow comes in and several leave, all at once.');
const kitchen = node('kitchen', 'Notify kitchen', 360, 270, 160, '**Notify kitchen** (action): send the order to the restaurant.');
const partner = node('partner', 'Assign partner', 360, 340, 160, '**Assign partner** (action): find a delivery partner for the order.');
const receipt = node('receipt', 'Send receipt', 360, 410, 160, '**Send receipt** (action): email the receipt to the customer.');
const join = node('join', 'Join', 190, 340, 80, 'A **join node**: the same thick bar as a fork. It waits until every incoming flow has arrived, then lets one flow go on.');
const tracking = node('tracking', 'Show tracking', 190, 450, 150, '**Show tracking** (action): open the live tracking screen, once, with a rider on the map.');
const end = node('end', '◉', 40, 450, 64, 'The **activity final node** of the successful path.');

/* ---------- Diagram 2: swimlanes ---------- */

const sStart = node('s-start', '●', 50, 75, 64, 'The initial node, in the customer’s lane.', false);
const sPlace = node('s-place', 'Place order', 190, 75, 136, 'Asha places her order.', false);
const sPay = node('s-pay', 'Take payment', 190, 195, 140, 'The app charges Asha.');
const sFork = node('s-fork', 'Fork', 345, 195, 80, 'A fork: from here, the restaurant and the app work at the same time.');
const sCook = node('s-cook', 'Cook food', 345, 315, 130, 'The restaurant cooks the food.');
const sAssign = node('s-assign', 'Assign partner', 520, 195, 156, 'The app finds a delivery partner.');
const sJoin = node('s-join', 'Join', 520, 315, 80, 'A join: pick-up can start only when the food is ready and a partner is assigned.');
const sPickup = node('s-pickup', 'Pick up food', 520, 435, 140, 'Ravi, the delivery partner, collects the food from the restaurant.');
const sDeliver = node('s-deliver', 'Deliver food', 700, 435, 140, 'Ravi brings the food to Asha.');
const sReceive = node('s-receive', 'Receive food', 700, 75, 140, 'Asha receives her food.');
const sEnd = node('s-end', '◉', 520, 75, 64, 'The activity final node: the order is complete.');

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Friday, 9 pm. Asha pays ₹350 for dinner. The tracking screen pops up at once, with an empty map: no rider has been found yet. A few seconds later, a second tracking screen slides in on top of the first. Then a third.\n\nKabir, who wrote checkout, opens the code. After the payment, three jobs start at the same time: tell the kitchen, find a rider, send the receipt. Buried in the callbacks, each job opens the tracking screen when it finishes. Nobody could see the shape of the process, so nobody noticed.',
    },
    {
      kind: 'text',
      text: 'An **activity diagram** draws that shape: the steps of a process, the decisions, and the work that runs at the same time. Drawn as one, checkout shows plainly that three parallel jobs must meet at one point before tracking opens.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Cooking dinner',
      text: 'You get home and make dinner. You wash the rice. If there is curd in the fridge, you make raita; if not, you skip it. Either way, the rice goes on one burner and the dal on the other, cooking at the same time. You serve only when both are done. Meanwhile your brother sets the table.',
    },
    {
      kind: 'table',
      caption: 'Every part of dinner has a partner in an activity diagram.',
      columns: ['Making dinner', 'In an activity diagram', 'In checkout'],
      rows: [
        ['Wash the rice, cook the dal', '**Actions**', 'Review cart, Pay'],
        ['“Is there curd?”', 'A **decision**', 'Is there a coupon?'],
        ['“Either way, the rice goes on next”', 'A **merge**', 'Both paths go on to Pay'],
        ['Rice and dal on two burners at once', 'A **fork**', 'Kitchen, rider and receipt start together'],
        ['Serve only when both are done', 'A **join**', 'Tracking opens when all three finish'],
        ['You cook, your brother sets the table', '**Swimlanes**', 'Customer, app, restaurant, rider'],
      ],
    },
    {
      kind: 'text',
      text: '**A decision picks one path. A fork takes all of them. A join waits for all of them.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Action', meaning: 'One step of the process, such as “Pay”. Drawn as a rectangle with rounded corners.' },
        { term: 'Decision and merge', meaning: 'A diamond. A decision splits the flow into guarded paths; a merge brings alternative paths back together.' },
        { term: 'Fork and join', meaning: 'A short thick bar. A fork starts several flows in parallel; a join waits for all of them to finish.' },
        { term: 'Initial and final node', meaning: 'A filled circle where the flow starts, and a bull’s-eye where the whole activity ends.' },
        { term: 'Swimlane', meaning: 'A band of the diagram that groups the actions done by one participant. UML calls it an activity partition.' },
      ],
    },
    { kind: 'heading', text: 'The checkout flow' },
    {
      kind: 'text',
      text: 'UML explains activity diagrams with **tokens**. Picture a coin that starts on the initial node and slides along the arrows. An action runs when the coin reaches it. A decision sends it down one path. A fork copies it, one coin per outgoing path. A join waits until a coin has arrived on every incoming arrow.\n\nOn paper, actions are rounded rectangles, decisions and merges are diamonds, and forks and joins are short thick bars. Here every node is a box: diamonds are boxes labelled ◇, bars are boxes labelled Fork or Join, and the start and end are ● and ◉. Follow the token through Asha’s checkout.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Checkout as an activity diagram',
        width: 800,
        height: 500,
        nodes: [start, review, d1, coupon, m1, pay, d2, error, end2, fork, kitchen, partner, receipt, join, tracking, end],
        edges: [
          { id: 'e-start', from: 'start', to: 'review', hidden: true },
          { id: 'e-review', from: 'review', to: 'd1', hidden: true },
          { id: 'e-coupon', from: 'd1', to: 'coupon', label: '[coupon]', hidden: true },
          { id: 'e-nocoupon', from: 'd1', to: 'm1', label: '[no coupon]', hidden: true },
          { id: 'e-coupon-m', from: 'coupon', to: 'm1', hidden: true },
          { id: 'e-m-pay', from: 'm1', to: 'pay', hidden: true },
          { id: 'e-pay', from: 'pay', to: 'd2', hidden: true },
          { id: 'e-declined', from: 'd2', to: 'error', label: '[declined]', hidden: true },
          { id: 'e-error', from: 'error', to: 'end2', hidden: true },
          { id: 'e-approved', from: 'd2', to: 'fork', label: '[approved]', hidden: true },
          { id: 'e-f1', from: 'fork', to: 'kitchen', hidden: true },
          { id: 'e-f2', from: 'fork', to: 'partner', hidden: true },
          { id: 'e-f3', from: 'fork', to: 'receipt', hidden: true },
          { id: 'e-j1', from: 'kitchen', to: 'join', hidden: true },
          { id: 'e-j2', from: 'partner', to: 'join', hidden: true },
          { id: 'e-j3', from: 'receipt', to: 'join', hidden: true },
          { id: 'e-track', from: 'join', to: 'tracking', hidden: true },
          { id: 'e-end', from: 'tracking', to: 'end', hidden: true },
        ],
        steps: [
          {
            title: 'The flow starts',
            caption: 'The initial node, a filled circle, is where the token starts when Asha opens checkout. It moves straight to the first action, Review cart.',
            show: ['start', 'review', 'e-start'],
            focus: ['start', 'review'],
            activeEdges: ['e-start'],
            packets: [{ path: ['start', 'review'], label: 'token', tone: 'data' }],
          },
          {
            title: 'A decision with guards',
            caption: 'After the review comes a decision. Each arrow leaving the diamond has a guard in square brackets. Write guards that never overlap and together cover every case, so exactly one path is taken. UML’s `[else]` guard helps with the second part.',
            show: ['d1', 'coupon', 'm1', 'e-review', 'e-coupon', 'e-nocoupon', 'e-coupon-m'],
            focus: ['review', 'd1', 'coupon', 'm1'],
            activeEdges: ['e-review', 'e-coupon', 'e-nocoupon'],
            packets: [{ path: ['review', 'd1'], label: 'token', tone: 'data' }],
          },
          {
            title: 'One path is taken',
            caption: 'Asha typed the code FIRST100, so `[coupon]` is true. The token goes to Apply coupon, and the bill drops from ₹450 to ₹350.',
            focus: ['d1', 'coupon'],
            activeEdges: ['e-coupon'],
            nodeState: { coupon: { tone: 'busy', badge: 'running' } },
            packets: [{ path: ['d1', 'coupon'], label: 'token', tone: 'data' }],
            inspect: [{ label: 'Checkout data (paise)', content: 'subtotal = 45000\ncoupon   = FIRST100\ntotal    = 35000', language: 'text' }],
          },
          {
            title: 'A merge joins the paths again',
            caption: 'Both paths lead to the same diamond, now used as a merge. It passes on whatever token arrives, from either path, without waiting. The token goes on to Pay.',
            show: ['pay', 'e-m-pay'],
            focus: ['coupon', 'm1', 'pay'],
            activeEdges: ['e-coupon-m', 'e-m-pay'],
            packets: [{ path: ['coupon', 'm1', 'pay'], label: 'token', tone: 'data' }],
          },
          {
            title: 'A decision on the payment',
            caption: 'Pay charges ₹350. A second decision checks the result: `[approved]` or `[declined]`.',
            show: ['d2', 'e-pay'],
            focus: ['pay', 'd2'],
            activeEdges: ['e-pay'],
            packets: [{ path: ['pay', 'd2'], label: 'token', tone: 'data' }],
          },
          {
            title: 'If the payment is declined',
            caption: 'On a night when the card is declined, the token takes the `[declined]` path: the app shows an error, and the token reaches an activity final node. A bull’s-eye ends the whole activity at once, whatever else is still running.',
            show: ['error', 'end2', 'e-declined', 'e-error'],
            focus: ['d2', 'error', 'end2'],
            activeEdges: ['e-declined', 'e-error'],
            nodeState: { error: { tone: 'error', badge: 'other run' } },
            packets: [{ path: ['d2', 'error', 'end2'], label: 'token', tone: 'error' }],
          },
          {
            title: 'A fork: one flow becomes three',
            caption: 'Tonight the payment is approved. The token reaches a fork, and three tokens leave it at once, one on each outgoing arrow.',
            show: ['fork', 'kitchen', 'partner', 'receipt', 'e-approved', 'e-f1', 'e-f2', 'e-f3'],
            focus: ['d2', 'fork', 'kitchen', 'partner', 'receipt'],
            activeEdges: ['e-approved', 'e-f1', 'e-f2', 'e-f3'],
            packets: [
              { path: ['d2', 'fork'], label: 'token', tone: 'data' },
              { path: ['fork', 'kitchen'], tone: 'data', delay: 1 },
              { path: ['fork', 'partner'], tone: 'data', delay: 1 },
              { path: ['fork', 'receipt'], tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Three actions run in parallel',
            caption: 'The three actions don’t depend on each other, so the diagram lets them run at the same time. It does not fix their order: any of them may finish first.',
            focus: ['kitchen', 'partner', 'receipt'],
            nodeState: {
              kitchen: { tone: 'busy', badge: 'running' },
              partner: { tone: 'busy', badge: 'running' },
              receipt: { tone: 'busy', badge: 'running' },
            },
          },
          {
            title: 'The join waits for all three',
            caption: 'The join lets the flow go on only when a token has arrived on every incoming arrow. Here the receipt finishes first and the rider search last, so the join waits for the slowest. This is the bar Kabir’s code was missing.',
            show: ['join', 'e-j1', 'e-j2', 'e-j3'],
            focus: ['kitchen', 'partner', 'receipt', 'join'],
            activeEdges: ['e-j1', 'e-j2', 'e-j3'],
            packets: [
              { path: ['receipt', 'join'], tone: 'data' },
              { path: ['kitchen', 'join'], tone: 'data', delay: 1 },
              { path: ['partner', 'join'], tone: 'data', delay: 2 },
            ],
          },
          {
            title: 'The flow ends',
            caption: 'One token leaves the join, so the tracking screen opens once, with a rider on the map. The token reaches the final node, and the activity is complete.',
            show: ['tracking', 'end', 'e-track', 'e-end'],
            focus: ['join', 'tracking', 'end'],
            activeEdges: ['e-track', 'e-end'],
            packets: [{ path: ['join', 'tracking', 'end'], label: 'token', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'There are two kinds of end. The **activity final node** (a bull’s-eye) stops the entire activity, including any parallel flows still running. The **flow final node** (a circle with an X inside) ends only the flow that reaches it. Use one when a branch of a fork is done but the others should carry on.\n\nThe diamond and the bar each have two uses, so count the arrows. A diamond with one arrow in and several out is a decision; several in and one out is a merge. A bar with one in and several out is a fork; several in and one out is a join.',
    },
    {
      kind: 'table',
      caption: 'Merge and join look like opposites of decision and fork, but they behave very differently.',
      columns: ['Node', 'Drawn as', 'Arrows', 'Behavior'],
      rows: [
        ['Decision', 'Diamond', 'One in, several out (each with a guard)', 'Sends the token down exactly one path'],
        ['Merge', 'Diamond', 'Several in, one out', 'Passes on each token as it arrives, no waiting'],
        ['Fork', 'Thick bar', 'One in, several out', 'Sends a token down every path at once'],
        ['Join', 'Thick bar', 'Several in, one out', 'Waits until every incoming path has a token'],
      ],
    },
    {
      kind: 'think',
      question: 'What goes wrong if you close the three parallel actions with a merge diamond instead of a join bar?',
      answer: 'A merge passes on every token that arrives and never waits. Three tokens arrive, one from each action, so three leave: Show tracking runs three times, the first time before a rider has been found. That is Asha’s Friday night exactly. A join collects all three tokens and lets one through. Closing a fork with a merge is one of the most common mistakes in activity diagrams.',
    },
    { kind: 'heading', text: 'Swimlanes: who does each step' },
    {
      kind: 'text',
      text: 'The checkout diagram says what happens, but not who does it. **Swimlanes** add that. Each lane is a band, horizontal or vertical, with a participant’s name at one end, and every action sits in the lane of whoever performs it. Lanes don’t change the flow; they show who is responsible.\n\nHere is what happens after Asha places her order, across four participants.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From order to doorstep, in swimlanes',
        width: 800,
        height: 500,
        groups: [
          { id: 'lane-c', label: 'Customer', x: 10, y: 20, w: 780, h: 110 },
          { id: 'lane-a', label: 'Food app', x: 10, y: 140, w: 780, h: 110 },
          { id: 'lane-r', label: 'Restaurant', x: 10, y: 260, w: 780, h: 110 },
          { id: 'lane-p', label: 'Delivery partner', x: 10, y: 380, w: 780, h: 110 },
        ],
        nodes: [sStart, sPlace, sPay, sFork, sCook, sAssign, sJoin, sPickup, sDeliver, sReceive, sEnd],
        edges: [
          { id: 'l-start', from: 's-start', to: 's-place' },
          { id: 'l-pay', from: 's-place', to: 's-pay', hidden: true },
          { id: 'l-fork', from: 's-pay', to: 's-fork', hidden: true },
          { id: 'l-cook', from: 's-fork', to: 's-cook', hidden: true },
          { id: 'l-assign', from: 's-fork', to: 's-assign', hidden: true },
          { id: 'l-j1', from: 's-cook', to: 's-join', hidden: true },
          { id: 'l-j2', from: 's-assign', to: 's-join', hidden: true },
          { id: 'l-pickup', from: 's-join', to: 's-pickup', hidden: true },
          { id: 'l-deliver', from: 's-pickup', to: 's-deliver', hidden: true },
          { id: 'l-receive', from: 's-deliver', to: 's-receive', hidden: true },
          { id: 'l-end', from: 's-receive', to: 's-end', hidden: true },
        ],
        steps: [
          {
            title: 'Four lanes, four participants',
            caption: 'Each band belongs to one participant. The flow starts in the customer’s lane, where Asha places her order.',
            focus: ['s-start', 's-place'],
            activeEdges: ['l-start'],
            packets: [{ path: ['s-start', 's-place'], label: 'token', tone: 'data' }],
          },
          {
            title: 'The flow crosses into another lane',
            caption: 'Taking the payment is the app’s job, so that action sits in the Food app lane. An arrow that crosses a lane boundary is a hand-off between participants.',
            show: ['s-pay', 'l-pay'],
            focus: ['s-place', 's-pay'],
            activeEdges: ['l-pay'],
            packets: [{ path: ['s-place', 's-pay'], label: 'token', tone: 'data' }],
          },
          {
            title: 'A fork across lanes',
            caption: 'After payment, two things start at once in different lanes: the restaurant cooks, and the app looks for a delivery partner.',
            show: ['s-fork', 's-cook', 's-assign', 'l-fork', 'l-cook', 'l-assign'],
            focus: ['s-pay', 's-fork', 's-cook', 's-assign'],
            activeEdges: ['l-fork', 'l-cook', 'l-assign'],
            packets: [
              { path: ['s-pay', 's-fork'], label: 'token', tone: 'data' },
              { path: ['s-fork', 's-cook'], tone: 'data', delay: 1 },
              { path: ['s-fork', 's-assign'], tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Two participants work in parallel',
            caption: 'Cooking takes a while. Finding a rider may be quick or slow on a Friday night. Neither waits for the other.',
            focus: ['s-cook', 's-assign'],
            nodeState: { 's-cook': { tone: 'busy', badge: 'cooking' }, 's-assign': { tone: 'busy', badge: 'searching' } },
          },
          {
            title: 'A join before pick-up',
            caption: 'Ravi can collect the food only when it is cooked and he has been assigned. The join waits for both, then the flow moves into the delivery partner’s lane.',
            show: ['s-join', 's-pickup', 'l-j1', 'l-j2', 'l-pickup'],
            focus: ['s-cook', 's-assign', 's-join', 's-pickup'],
            activeEdges: ['l-j1', 'l-j2', 'l-pickup'],
            packets: [
              { path: ['s-assign', 's-join'], tone: 'data' },
              { path: ['s-cook', 's-join'], tone: 'data', delay: 1 },
              { path: ['s-join', 's-pickup'], label: 'token', tone: 'data', delay: 2 },
            ],
          },
          {
            title: 'Delivery',
            caption: 'Ravi rides to Asha’s building. Both actions sit in the same lane, so no hand-off is needed between them.',
            show: ['s-deliver', 'l-deliver'],
            focus: ['s-pickup', 's-deliver'],
            activeEdges: ['l-deliver'],
            packets: [{ path: ['s-pickup', 's-deliver'], label: 'token', tone: 'data' }],
          },
          {
            title: 'Back to the customer',
            caption: 'The flow returns to the customer’s lane, Asha receives her food, and the activity ends. Read the lanes, and you know who does what.',
            show: ['s-receive', 's-end', 'l-receive', 'l-end'],
            focus: ['s-deliver', 's-receive', 's-end'],
            activeEdges: ['l-receive', 'l-end'],
            packets: [{ path: ['s-deliver', 's-receive', 's-end'], label: 'token', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Swimlanes don’t change what happens. They show who is holding the token.**',
    },
    { kind: 'heading', text: 'The checkout flow in code' },
    {
      kind: 'text',
      text: 'An activity diagram maps onto code naturally. Actions become method calls, a decision becomes an `if`, and a merge is simply the code after the `if`. A fork and a join become tasks started together and then waited for together.\n\nThe payment classes come first. Money is stored as whole paise, so ₹450 is `45000`. `CardPayment` declines charges above its limit, so the demo can take both payment paths.',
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
      text: 'Now the flow itself. Read `checkout` top to bottom with the diagram beside it; the comments name each node. Every coupon is worth ₹100 here.\n\nThe fork and join use each language’s tool for running tasks at the same time. In Java, `CompletableFuture.supplyAsync` runs a task on a background thread, and `allOf(...).join()` waits until every task has finished. The `() -> notifyKitchen()` syntax is a **lambda**: a small piece of code passed around as a value. In TypeScript, the three `async` methods are called one after another without waiting, and `Promise.all` waits until all of them have finished. [Concurrency patterns](lesson:concurrency-patterns) covers both properly.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Checkout.java',
      caption: 'Decision, merge, fork and join as code.',
      code: `import java.util.concurrent.CompletableFuture;

public class Checkout {
    private static final long COUPON_DISCOUNT_PAISE = 10000;

    public boolean checkout(long subtotalPaise, String couponCode, PaymentMethod method) {
        System.out.println("Review cart: " + subtotalPaise + " paise");
        long totalPaise = subtotalPaise;
        if (!couponCode.isEmpty()) {                                  // decision: [coupon]
            totalPaise -= COUPON_DISCOUNT_PAISE;
            System.out.println("Apply coupon " + couponCode + ": " + totalPaise + " paise");
        }                                                             // merge: both paths go on
        if (!method.pay(totalPaise)) {                                // decision: [declined]
            System.out.println("Show error: payment declined");
            return false;                                             // activity final
        }
        CompletableFuture<String> kitchen = CompletableFuture.supplyAsync(() -> notifyKitchen());  // fork
        CompletableFuture<String> partner = CompletableFuture.supplyAsync(() -> assignPartner());
        CompletableFuture<String> receipt = CompletableFuture.supplyAsync(() -> sendReceipt());
        CompletableFuture.allOf(kitchen, partner, receipt).join();                                 // join
        System.out.println("Done: " + kitchen.join() + ", " + partner.join() + ", " + receipt.join());
        System.out.println("Show tracking");
        return true;                                                  // activity final
    }

    private String notifyKitchen() {
        return "kitchen notified";
    }

    private String assignPartner() {
        return "partner assigned";
    }

    private String sendReceipt() {
        return "receipt sent";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkout.ts',
          code: `class Checkout {
  private static readonly COUPON_DISCOUNT_PAISE = 10000;

  async checkout(subtotalPaise: number, couponCode: string, method: PaymentMethod): Promise<boolean> {
    console.log(\`Review cart: \${subtotalPaise} paise\`);
    let totalPaise = subtotalPaise;
    if (couponCode !== '') {                                     // decision: [coupon]
      totalPaise -= Checkout.COUPON_DISCOUNT_PAISE;
      console.log(\`Apply coupon \${couponCode}: \${totalPaise} paise\`);
    }                                                            // merge: both paths go on
    if (!method.pay(totalPaise)) {                               // decision: [declined]
      console.log('Show error: payment declined');
      return false;                                              // activity final
    }
    const [kitchen, partner, receipt] = await Promise.all([      // fork ...
      this.notifyKitchen(),
      this.assignPartner(),
      this.sendReceipt(),
    ]);                                                          // ... join
    console.log(\`Done: \${kitchen}, \${partner}, \${receipt}\`);
    console.log('Show tracking');
    return true;                                                 // activity final
  }

  private async notifyKitchen(): Promise<string> {
    return 'kitchen notified';
  }

  private async assignPartner(): Promise<string> {
    return 'partner assigned';
  }

  private async sendReceipt(): Promise<string> {
    return 'receipt sent';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look where “Show tracking” sits: once, after the join. In Kabir’s Friday code, each task opened the screen itself, which is a merge where a join belonged. Here the three helpers only return a message; a real app would call the restaurant, the rider service and the email service.\n\nThe tasks may finish in any order, as the diagram allows, but their results print only after the join, so the output is the same on every run.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Both paths of the payment decision, with the printed output.',
      code: `Checkout checkout = new Checkout();

checkout.checkout(45000, "FIRST100", new CardPayment("4242424242424242", 500000));
// Review cart: 45000 paise
// Apply coupon FIRST100: 35000 paise
// Charged 35000 paise to card ending 4242
// Done: kitchen notified, partner assigned, receipt sent
// Show tracking

checkout.checkout(45000, "", new CardPayment("4000000000000002", 30000));
// Review cart: 45000 paise
// Declined 45000 paise on card ending 0002
// Show error: payment declined`,
      alternatives: [
        {
          language: 'ts',
          code: `const checkout = new Checkout();

await checkout.checkout(45000, 'FIRST100', new CardPayment('4242424242424242', 500000));
// Review cart: 45000 paise
// Apply coupon FIRST100: 35000 paise
// Charged 35000 paise to card ending 4242
// Done: kitchen notified, partner assigned, receipt sent
// Show tracking

await checkout.checkout(45000, '', new CardPayment('4000000000000002', 30000));
// Review cart: 45000 paise
// Declined 45000 paise on card ending 0002
// Show error: payment declined`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The first run took the `[coupon]` path, so the card was charged ₹350. The three tasks ran, and “Show tracking” printed exactly once, after all of them. The second run had no coupon and a card with ₹300 of limit, so it took the `[declined]` path and stopped at the error. No task started, and no tracking screen opened.',
    },
    { kind: 'heading', text: 'Activity diagrams, flowcharts and sequence diagrams' },
    {
      kind: 'text',
      text: 'An activity diagram looks like a flowchart, and for simple processes it is one. It adds precise rules for parallel work (forks and joins) and for responsibility (swimlanes), which a basic flowchart leaves out. A sequence diagram can show the same checkout, but it answers a different question.',
    },
    {
      kind: 'table',
      columns: ['Diagram', 'Answers', 'Shows well', 'Shows poorly'],
      rows: [
        ['Activity diagram', 'What are the steps, and in what order?', 'Branches, loops, parallel work, who does each step', 'Which object calls which method'],
        ['Flowchart', 'What are the steps of this procedure?', 'Simple step-by-step logic', 'Parallel work and responsibility'],
        ['[Sequence diagram](lesson:sequence-diagrams)', 'Which objects talk, and in what order?', 'Messages between objects, waiting and replies', 'Many branches; they need nested frames'],
        ['[State diagram](lesson:state-diagrams)', 'What situations can one object be in?', 'Allowed moves and the events behind them', 'A process spread across several participants'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Where activity diagrams earn their place',
      text: 'Use them for processes that cross several people or systems, such as order fulfilment, refunds or onboarding, and for any flow with real parallel work. For the inside of a single method, the code itself is usually clearer than a diagram of it.',
    },
  ],
  takeaways: [
    'An activity diagram shows a process: actions as rounded rectangles, with arrows for the flow from a filled-circle start to a bull’s-eye end.',
    'A diamond is a decision (one in, guarded paths out) or a merge (several in, one out, no waiting).',
    'A thick bar is a fork (start parallel flows) or a join (wait for all of them). Never close a fork with a merge.',
    'An activity final node ends everything; a flow final node (a circle with an X) ends only its own flow.',
    'Swimlanes put each action in the lane of whoever does it, without changing the flow.',
  ],
  explainIt:
    'An activity diagram shows the steps of a process and their order, like a flowchart with extra power. Actions are rounded rectangles; a diamond is a decision with guarded outgoing paths, or a merge that brings alternative paths back together. A thick bar is a fork that starts parallel flows, or a join that waits until all of them finish, and swimlanes show which participant does each action. For checkout I would branch on the coupon and on the payment result, then fork into notifying the kitchen, assigning a partner and sending a receipt, and join before showing tracking. In code, decisions become if statements and a fork and join become tasks started together and awaited together, such as `CompletableFuture.allOf` in Java or `Promise.all` in TypeScript.',
  references: [
    {
      title: 'About the Unified Modeling Language Specification Version 2.5.1',
      url: 'https://www.omg.org/spec/UML/2.5.1/',
      source: 'Object Management Group (OMG)',
      note: 'Clause 15 defines activities: control nodes, token flow and partitions (swimlanes). Clause 16 covers actions.',
    },
    {
      title: 'CompletableFuture (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html',
      source: 'Oracle',
      note: 'The reference for `supplyAsync` and `allOf`, used for the fork and join in the Java code.',
    },
    {
      title: 'Promise.all()',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all',
      source: 'MDN Web Docs',
      note: 'How `Promise.all` waits for several promises, keeps results in order, and fails fast.',
    },
  ],
});
