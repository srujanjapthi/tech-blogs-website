import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: one rule, two copies ---------- */

const dCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 100,
  y: 190,
  w: 150,
  info: 'The app code that runs when Priya looks at her cart and then taps the checkout button.',
};

const dCart: DiagramNode = {
  id: 'cart',
  label: 'cart: CartScreen',
  kind: 'object',
  x: 330,
  y: 85,
  w: 180,
  info: 'The cart screen. It enables the checkout button only when the order meets the minimum. It holds its own copy of the minimum.',
};

const dCheckout: DiagramNode = {
  id: 'checkout',
  label: 'checkout: CheckoutService',
  kind: 'object',
  x: 330,
  y: 295,
  w: 240,
  info: 'The service that places the order. It also checks the minimum, with a second copy of the same number.',
};

const dRules: DiagramNode = {
  id: 'rules',
  label: 'OrderRules',
  kind: 'class',
  x: 620,
  y: 190,
  members: ['+ static MIN_ORDER_PAISE: long = 15000', '---', '+ static meetsMinimum(totalPaise: long): boolean'],
  hidden: true,
  info: '**OrderRules**: the single home of the minimum-order rule. Both the cart and checkout ask it. The underlined members are static: they belong to the class, not to an object.',
};

/* ---------- Diagrams 2 and 3: talking to strangers ---------- */

const lCalc: DiagramNode = {
  id: 'calc',
  label: 'calc: FeeCalculator',
  kind: 'object',
  x: 115,
  y: 210,
  w: 200,
  info: 'Works out the delivery fee: ₹25 inside the city of Pune, ₹40 anywhere else.',
};

const lOrder: DiagramNode = {
  id: 'order',
  label: 'order: Order',
  kind: 'object',
  x: 400,
  y: 85,
  w: 150,
  info: 'Order A-1001. It holds a reference to the customer who placed it.',
};

const lCustomer: DiagramNode = {
  id: 'customer',
  label: 'customer: Customer',
  kind: 'object',
  x: 665,
  y: 85,
  w: 195,
  info: 'Asha, the customer. She holds a reference to her address.',
};

const lAddress: DiagramNode = {
  id: 'address',
  label: 'address: Address',
  kind: 'object',
  x: 665,
  y: 310,
  w: 185,
  info: 'Asha’s address: 12 MG Road, Pune.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is 9:15 on a Friday night. Priya has ₹120 of samosas and chai in her cart, and the app shows a bright Checkout button. She taps it, and the app says her order is below the minimum. She closes the app.\n\nLast week the business raised the minimum order from ₹100 to ₹150. A developer changed it in the checkout service. Nobody remembered that the cart screen kept its own copy.\n\nTwo classes knew the same fact, and only one heard the news. That is the first of four rules of thumb in this lesson: **DRY**, **KISS**, **YAGNI** and the **Law of Demeter**. Each fixes a common mistake, and each causes a new one when pushed too far.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'DRY', meaning: '"Don’t repeat yourself." Every piece of knowledge, such as the minimum order, has one authoritative place.' },
        { term: 'KISS', meaning: '"Keep it simple, stupid." Prefer the simplest design that solves the problem in front of you.' },
        { term: 'YAGNI', meaning: '"You aren’t gonna need it." Do not build features for needs you only predict.' },
        { term: 'Law of Demeter', meaning: 'A method talks only to its close collaborators, not through them to objects further away.' },
        { term: 'Tell, don’t ask', meaning: 'Tell an object to do a job, instead of asking for its data and doing the job yourself.' },
      ],
    },
    { kind: 'heading', text: 'DRY: one fact, one home' },
    {
      kind: 'text',
      text: 'Here are the two copies. The cart screen enables the checkout button only when the total meets the minimum. Amounts are whole paise, so ₹100 is `10000`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CartScreen.java',
      caption: 'Copy 1 of the rule, still at the old value.',
      code: `public class CartScreen {
    public boolean canCheckOut(long totalPaise) {
        return totalPaise >= 10000; // minimum order
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cartScreen.ts',
          code: `class CartScreen {
  canCheckOut(totalPaise: number): boolean {
    return totalPaise >= 10000; // minimum order
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The checkout service checks again, in case a request skips the screen. This copy got last week’s update.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutService.java',
      caption: 'Copy 2 of the rule, updated last week.',
      code: `public class CheckoutService {
    public void placeOrder(long totalPaise) {
        if (totalPaise < 15000) { // minimum order
            throw new IllegalArgumentException("Minimum order is 15000 paise");
        }
        System.out.println("Order placed for " + totalPaise + " paise");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutService.ts',
          code: `class CheckoutService {
  placeOrder(totalPaise: number): void {
    if (totalPaise < 15000) { // minimum order
      throw new RangeError('Minimum order is 15000 paise');
    }
    console.log(\`Order placed for \${totalPaise} paise\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now Priya’s ₹120 cart meets both copies.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Priya has ₹120, which is 12000 paise, in her cart.',
      code: `CartScreen cart = new CartScreen();
CheckoutService checkout = new CheckoutService();
long total = 12000;

System.out.println("Checkout button enabled: " + cart.canCheckOut(total));
try {
    checkout.placeOrder(total);
} catch (IllegalArgumentException e) {
    System.out.println("Checkout failed: " + e.getMessage());
}
// Checkout button enabled: true
// Checkout failed: Minimum order is 15000 paise`,
      alternatives: [
        {
          language: 'ts',
          code: `const cart = new CartScreen();
const checkout = new CheckoutService();
const total = 12000;

console.log(\`Checkout button enabled: \${cart.canCheckOut(total)}\`);
try {
  checkout.placeOrder(total);
} catch (e) {
  console.log(\`Checkout failed: \${(e as Error).message}\`);
}
// Checkout button enabled: true
// Checkout failed: Minimum order is 15000 paise`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The cart compared 12000 with its old copy, 10000, and said yes, so the button lit up. Checkout compared 12000 with its new copy, 15000, and refused. Neither class has a bug on its own. The bug is that there are two of them.\n\nHere is Priya’s Friday night, one call at a time, and then the fix.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two copies of one rule drift apart',
        width: 800,
        height: 370,
        nodes: [dCode, dCart, dCheckout, dRules],
        edges: [
          { id: 'code-cart', from: 'code', to: 'cart' },
          { id: 'code-checkout', from: 'code', to: 'checkout' },
          { id: 'cart-rules', from: 'cart', to: 'rules', relation: 'dependency', hidden: true },
          { id: 'checkout-rules', from: 'checkout', to: 'rules', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'One rule, two copies',
            caption: 'Priya’s Friday night, then the fix. The minimum order is written in two classes. On the day they were written, both said ₹100, stored as 10000 paise.',
            focus: ['cart', 'checkout'],
            inspect: [
              { label: 'CartScreen', content: 'totalPaise >= 10000', language: 'java' },
              { label: 'CheckoutService', content: 'totalPaise < 10000  -> reject', language: 'text' },
            ],
          },
          {
            title: 'The rule changes in one place',
            caption: 'The minimum rises to ₹150. The developer finds and updates the copy in `CheckoutService`. Nothing points to the second copy, so it stays at ₹100.',
            focus: ['checkout'],
            nodeState: { checkout: { badge: 'now ₹150' }, cart: { tone: 'warn', badge: 'still ₹100' } },
          },
          {
            title: 'The cart asks its copy',
            caption: 'Priya has ₹120 of food in her cart. The screen calls `cart.canCheckOut(12000)`.',
            focus: ['code', 'cart'],
            activeEdges: ['code-cart'],
            packets: [{ path: ['code', 'cart'], label: 'canCheckOut(12000)' }],
          },
          {
            title: 'The cart says yes',
            caption: '12000 is at least 10000, so the cart returns `true`. The checkout button lights up.',
            focus: ['code', 'cart'],
            activeEdges: ['code-cart'],
            nodeState: { cart: { tone: 'warn', badge: 'still ₹100' } },
            packets: [{ path: ['cart', 'code'], label: 'true', tone: 'response' }],
          },
          {
            title: 'Priya taps checkout',
            caption: 'She taps the button, and the app calls `checkout.placeOrder(12000)`.',
            focus: ['code', 'checkout'],
            activeEdges: ['code-checkout'],
            packets: [{ path: ['code', 'checkout'], label: 'placeOrder(12000)' }],
          },
          {
            title: 'Checkout says no',
            caption: 'Checkout uses its own copy, now 15000, and throws. The two copies disagree, and Priya sees a button that does not work.',
            focus: ['code', 'checkout'],
            activeEdges: ['code-checkout'],
            nodeState: { checkout: { tone: 'error', badge: 'rejected' } },
            packets: [{ path: ['checkout', 'code'], label: 'exception', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Checkout failed: Minimum order is 15000 paise', language: 'text' }],
          },
          {
            title: 'One home for the rule',
            caption: 'The fix: the rule moves to one place, `OrderRules`. The cart and checkout both ask it, and neither holds the number any more.',
            show: ['rules', 'cart-rules', 'checkout-rules'],
            focus: ['rules', 'cart', 'checkout'],
            activeEdges: ['cart-rules', 'checkout-rules'],
            nodeState: { rules: { tone: 'ok', badge: 'single source' } },
            inspect: [{ label: 'OrderRules', content: 'MIN_ORDER_PAISE = 15000\nmeetsMinimum(total): total >= MIN_ORDER_PAISE', language: 'text' }],
          },
          {
            title: 'Priya opens her cart again',
            caption: 'Same ₹120 cart, after the fix. The screen calls `cart.canCheckOut(12000)`.',
            focus: ['code', 'cart'],
            activeEdges: ['code-cart'],
            packets: [{ path: ['code', 'cart'], label: 'canCheckOut(12000)' }],
          },
          {
            title: 'The cart asks the rule',
            caption: 'The cart has no number of its own now. It calls `OrderRules.meetsMinimum(12000)`.',
            focus: ['cart', 'rules'],
            activeEdges: ['cart-rules'],
            packets: [{ path: ['cart', 'rules'], label: 'meetsMinimum(…)' }],
            inspect: [{ label: 'OrderRules', content: '12000 >= 15000   -> false', language: 'text' }],
          },
          {
            title: 'A grey button',
            caption: 'The rule says no, and the cart passes that answer on. The checkout button stays grey, so Priya knows to add something before she taps.',
            focus: ['code', 'cart', 'rules'],
            activeEdges: ['cart-rules', 'code-cart'],
            nodeState: { cart: { tone: 'ok', badge: 'button grey' } },
            packets: [{ path: ['rules', 'cart', 'code'], label: 'false', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Checkout button enabled: false', language: 'text' }],
          },
          {
            title: 'They can never disagree',
            caption: 'Checkout asks the same rule, so the screen and checkout always give the same answer. Next time the minimum changes, one line in `OrderRules` changes, and both follow.',
            focus: ['rules', 'cart', 'checkout'],
            activeEdges: ['cart-rules', 'checkout-rules'],
            nodeState: { rules: { tone: 'ok', badge: 'single source' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Here is the rule in its one home. `MIN_ORDER_PAISE` and `meetsMinimum` are static, because the rule belongs to no particular order.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderRules.java',
      caption: 'The single, authoritative home of the minimum-order rule.',
      code: `public final class OrderRules {
    public static final long MIN_ORDER_PAISE = 15000;

    private OrderRules() {
    }

    public static boolean meetsMinimum(long totalPaise) {
        return totalPaise >= MIN_ORDER_PAISE;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderRules.ts',
          code: `class OrderRules {
  static readonly MIN_ORDER_PAISE = 15000;

  static meetsMinimum(totalPaise: number): boolean {
    return totalPaise >= OrderRules.MIN_ORDER_PAISE;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The number now appears exactly once in the whole program. Both classes ask `OrderRules`, and neither contains the number any more.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CartScreen.java',
      caption: 'The cart asks the rule.',
      code: `public class CartScreen {
    public boolean canCheckOut(long totalPaise) {
        return OrderRules.meetsMinimum(totalPaise);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cartScreen.ts',
          code: `class CartScreen {
  canCheckOut(totalPaise: number): boolean {
    return OrderRules.meetsMinimum(totalPaise);
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutService.java',
      caption: 'So does checkout, including in its error message.',
      code: `public class CheckoutService {
    public void placeOrder(long totalPaise) {
        if (!OrderRules.meetsMinimum(totalPaise)) {
            throw new IllegalArgumentException(
                    "Minimum order is " + OrderRules.MIN_ORDER_PAISE + " paise");
        }
        System.out.println("Order placed for " + totalPaise + " paise");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutService.ts',
          code: `class CheckoutService {
  placeOrder(totalPaise: number): void {
    if (!OrderRules.meetsMinimum(totalPaise)) {
      throw new RangeError(\`Minimum order is \${OrderRules.MIN_ORDER_PAISE} paise\`);
    }
    console.log(\`Order placed for \${totalPaise} paise\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The screen and checkout now agree.',
      code: `CartScreen cart = new CartScreen();
System.out.println("Checkout button enabled: " + cart.canCheckOut(12000));
System.out.println("Checkout button enabled: " + cart.canCheckOut(15000));
new CheckoutService().placeOrder(15000);
// Checkout button enabled: false
// Checkout button enabled: true
// Order placed for 15000 paise`,
      alternatives: [
        {
          language: 'ts',
          code: `const cart = new CartScreen();
console.log(\`Checkout button enabled: \${cart.canCheckOut(12000)}\`);
console.log(\`Checkout button enabled: \${cart.canCheckOut(15000)}\`);
new CheckoutService().placeOrder(15000);
// Checkout button enabled: false
// Checkout button enabled: true
// Order placed for 15000 paise`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Priya’s ₹120 now gets a grey button, before she wastes a tap. ₹150 gets a working button, and checkout accepts it. Both read the same constant, so they cannot disagree. Next time the minimum changes, one line changes.',
    },
    {
      kind: 'text',
      text: 'DRY comes from *The Pragmatic Programmer* (1999) by Andy Hunt and Dave Thomas. In a 2003 interview, Dave Thomas put it this way: "DRY says that every piece of system knowledge should have one authoritative, unambiguous representation." He also said: "Most people take DRY to mean you shouldn’t duplicate code. That’s not its intention."\n\nThe key word is **knowledge**. The minimum order is one fact about the business, so it gets one home. That fact can be copied into places that are not code at all: a database constraint, an API document, a test. DRY applies to those too.\n\n**Every fact the business can change gets exactly one home.**',
    },
    {
      kind: 'think',
      question: 'Two methods in the app both compute `subtotalPaise * 5 / 100`. One is the service fee charged to the customer. The other is the commission taken from the restaurant. Should you merge them into one method?',
      answer: 'No. The text is the same, but the knowledge is different. The service fee is set by the product team; the commission is set in each restaurant’s contract. They are equal today by coincidence. If you merge them, the next contract change will silently change what customers pay. Duplicated code is a problem only when it is the same fact written twice. Same text, different reasons to change: keep them apart.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'DRY taken too far: the wrong abstraction',
      text: 'Sandi Metz describes a common path. Someone sees two similar pieces of code and extracts a shared method. A new case almost fits, so the next developer adds a parameter and an `if`. Then another. Soon the shared method is a tangle of flags that every caller depends on.\n\nHer advice: "duplication is far cheaper than the wrong abstraction." When you find one, copy the code back into each caller, delete the parts each caller does not use, and look for the right abstraction again ([The Wrong Abstraction](https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction)).',
    },
    { kind: 'heading', text: 'KISS: the simplest thing that works' },
    {
      kind: 'text',
      text: 'Picture another team’s minimum-order rule. To let the business change rules without a release, Rohan built a rule engine: rules in a JSON file, a parser, a small expression language. A year later the file still held one rule, the minimum order, and every new teammate lost an afternoon finding where ₹150 lived.\n\nKISS stands for "keep it simple, stupid". Simple code is not lazy code. It is cheaper to read, test, debug and change, and code is read far more often than it is written. In design, KISS usually means fewer moving parts: a constant and one method for a minimum order, an `if` for two delivery zones. A clever one-liner that takes a minute to decode fails KISS too.',
    },
    {
      kind: 'text',
      text: 'Simple is not the same as short. Sometimes the simple design has more classes: splitting a class that does everything into four focused ones makes each part easier to understand. The question to ask is "what is the least a reader must hold in their head to understand this?"\n\n**Simple means less to hold in your head, not fewer lines.**',
    },
    { kind: 'heading', text: 'YAGNI: build for today’s needs' },
    {
      kind: 'text',
      text: 'YAGNI stands for "you aren’t gonna need it". It comes from Extreme Programming. Martin Fowler traces it to Kent Beck on a project called C3. A colleague kept suggesting capabilities the system would soon need, and Beck answered each one with that phrase.\n\nThe food app runs in one city and charges only in rupees. Kabir adds multi-currency support "for when we expand": a `Currency` field on every price, exchange-rate lookups, and a conversion in every calculation. Expansion is two years away, or never.',
    },
    {
      kind: 'text',
      text: 'Fowler names four costs of a presumptive feature like Kabir’s. Most of them arrive even when the guess turns out right:',
    },
    {
      kind: 'list',
      items: [
        '**Cost of build:** the time spent analyzing, coding and testing it, wasted if the feature is never needed.',
        '**Cost of delay:** the features that were not built during that time.',
        '**Cost of carry:** every later change must work around the extra code.',
        '**Cost of repair:** when the need finally arrives, it is often different from the guess, so the code must be reworked anyway.',
      ],
    },
    {
      kind: 'text',
      text: 'YAGNI has a limit that is easy to miss. Fowler states that it "does not apply to effort to make the software easier to modify." Clear names, small classes, tests, and an interface at a real boundary (as in [Dependency inversion](lesson:dependency-inversion)) are not speculative features. They keep the code cheap to change when the new need does arrive.\n\n**Build for the need you have, and keep the code easy to change for the one you might get.**',
    },
    { kind: 'heading', text: 'The Law of Demeter: talk to friends, not strangers' },
    {
      kind: 'text',
      text: 'The delivery fee depends on the city the food goes to: ₹25 inside Pune, ₹40 anywhere else. The city sits in the customer’s address, and the first fee calculator reaches it through a chain of getters: `order.getCustomer().getAddress().getCity()`.\n\nIt works. Then the team plans a new feature: Asha, who lives in Pune, wants to send Sunday lunch to her parents in Pimpri. The fee must follow the order, not Asha’s home. Keep that in mind as we walk the chain, starting with the address.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Address.java',
      caption: 'An address, trimmed to the street and city.',
      code: `public class Address {
    private final String street;
    private final String city;

    public Address(String street, String city) {
        this.street = street;
        this.city = city;
    }

    public String getStreet() {
        return street;
    }

    public String getCity() {
        return city;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'address.ts',
          code: `class Address {
  private readonly street: string;
  private readonly city: string;

  constructor(street: string, city: string) {
    this.street = street;
    this.city = city;
  }

  getStreet(): string {
    return this.street;
  }

  getCity(): string {
    return this.city;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Customer.java',
      caption: 'A customer who has an address.',
      code: `public class Customer {
    private final String name;
    private final Address address;

    public Customer(String name, Address address) {
        this.name = name;
        this.address = address;
    }

    public String getName() {
        return name;
    }

    public Address getAddress() {
        return address;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'customer.ts',
          code: `class Customer {
  private readonly name: string;
  private readonly address: Address;

  constructor(name: string, address: Address) {
    this.name = name;
    this.address = address;
  }

  getName(): string {
    return this.name;
  }

  getAddress(): Address {
    return this.address;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'An order that knows its customer (trimmed to what this example needs).',
      code: `public class Order {
    private final String id;
    private final Customer customer;

    public Order(String id, Customer customer) {
        this.id = id;
        this.customer = customer;
    }

    public String getId() {
        return id;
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
  private readonly id: string;
  private readonly customer: Customer;

  constructor(id: string, customer: Customer) {
    this.id = id;
    this.customer = customer;
  }

  getId(): string {
    return this.id;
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
      text: 'And the calculator. It is given an order, and it walks three steps from there.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FeeCalculator.java',
      caption: 'The problem: the calculator walks through three objects to find one city.',
      code: `public class FeeCalculator {
    public long feeFor(Order order) {
        String city = order.getCustomer().getAddress().getCity();
        return city.equals("Pune") ? 2500 : 4000;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'feeCalculator.ts',
          code: `class FeeCalculator {
  feeFor(order: Order): number {
    const city = order.getCustomer().getAddress().getCity();
    return city === 'Pune' ? 2500 : 4000;
  }
}`,
        },
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The calculator reaches through other objects',
        width: 800,
        height: 370,
        nodes: [lCalc, lOrder, lCustomer, lAddress],
        edges: [
          { id: 'calc-order', from: 'calc', to: 'order' },
          { id: 'calc-customer', from: 'calc', to: 'customer' },
          { id: 'calc-address', from: 'calc', to: 'address' },
        ],
        steps: [
          {
            title: 'Ask the order for its customer',
            caption: 'The calculator was given an order, so the order is a friend. It calls `order.getCustomer()`.',
            focus: ['calc', 'order'],
            activeEdges: ['calc-order'],
            packets: [{ path: ['calc', 'order'], label: 'getCustomer()' }],
          },
          {
            title: 'A customer comes back',
            caption: 'The order hands over its customer object.',
            focus: ['calc', 'order'],
            activeEdges: ['calc-order'],
            packets: [{ path: ['order', 'calc'], label: 'customer', tone: 'response' }],
          },
          {
            title: 'Talk to a stranger',
            caption: 'Now the calculator calls `getAddress()` on the customer. The calculator was never given a customer. It is reaching into the order’s insides.',
            focus: ['calc', 'customer'],
            activeEdges: ['calc-customer'],
            nodeState: { customer: { tone: 'warn', badge: 'stranger' } },
            packets: [{ path: ['calc', 'customer'], label: 'getAddress()' }],
          },
          {
            title: 'An address comes back',
            caption: 'The customer hands over its address object.',
            focus: ['calc', 'customer'],
            activeEdges: ['calc-customer'],
            packets: [{ path: ['customer', 'calc'], label: 'address', tone: 'response' }],
          },
          {
            title: 'Talk to a stranger’s stranger',
            caption: 'One more hop: `getCity()` on the address.',
            focus: ['calc', 'address'],
            activeEdges: ['calc-address'],
            nodeState: { address: { tone: 'warn', badge: 'stranger' } },
            packets: [{ path: ['calc', 'address'], label: 'getCity()' }],
          },
          {
            title: 'The city comes back',
            caption: 'The address returns "Pune", and the calculator picks the ₹25 fee: 2500 paise.',
            focus: ['calc', 'address'],
            activeEdges: ['calc-address'],
            packets: [{ path: ['address', 'calc'], label: '"Pune"', tone: 'response' }],
            inspect: [{ label: 'calc', content: 'city = "Pune"\nfee  = 2500', language: 'text' }],
          },
          {
            title: 'What the calculator now knows',
            caption: 'To compute a fee, the calculator depends on three classes and on how they are connected. When orders get their own delivery address, for Asha’s lunch to Pimpri, this code breaks.',
            focus: ['calc', 'order', 'customer', 'address'],
            activeEdges: ['calc-order', 'calc-customer', 'calc-address'],
            nodeState: { calc: { tone: 'warn', badge: 'knows 3 classes' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The **Law of Demeter** was discovered at Northeastern University in 1987 by Ian Holland, during the Demeter research project. Its general form, in the project’s words: "Each unit should have only limited knowledge about other units: only units ‘closely’ related to the current unit." A shorter version: talk to your friends, don’t talk to strangers.\n\nFor a method, the friends are: its own object (`this`), its parameters, objects it creates, and the objects its own object holds in fields. (Simplified: the formal version adds a few cases, such as the elements of a collection the object holds.)',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The newspaper bill',
      text: 'On the first of the month, the newspaper vendor rings Kabir’s bell for ₹250. He asks Kabir to pay. He does not reach into Kabir’s pocket, take out the wallet and count the notes himself.\n\nIt is not just manners. A vendor who goes through wallets is stuck the day Kabir pays by UPI. A vendor who asks never notices.\n\nOur fee calculator is the vendor, the order is Kabir, and the customer and address are his wallet. Sending lunch to Pimpri is paying by UPI: the inside changes, and only code that reached inside breaks.',
    },
    {
      kind: 'text',
      text: 'So the fix is to let each object answer questions about the objects it owns. The customer can say where to deliver. The order can pass the question on to its customer. Then the calculator asks its friend, the order, one question.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Customer.java',
      caption: 'The customer answers a question about its own address.',
      code: `public class Customer {
    private final String name;
    private final Address address;

    public Customer(String name, Address address) {
        this.name = name;
        this.address = address;
    }

    public String getName() {
        return name;
    }

    public String getDeliveryCity() {
        return address.getCity();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'customer.ts',
          code: `class Customer {
  private readonly name: string;
  private readonly address: Address;

  constructor(name: string, address: Address) {
    this.name = name;
    this.address = address;
  }

  getName(): string {
    return this.name;
  }

  getDeliveryCity(): string {
    return this.address.getCity();
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'The order passes the question to its customer.',
      code: `public class Order {
    private final String id;
    private final Customer customer;

    public Order(String id, Customer customer) {
        this.id = id;
        this.customer = customer;
    }

    public String getId() {
        return id;
    }

    public String getDeliveryCity() {
        return customer.getDeliveryCity();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly id: string;
  private readonly customer: Customer;

  constructor(id: string, customer: Customer) {
    this.id = id;
    this.customer = customer;
  }

  getId(): string {
    return this.id;
  }

  getDeliveryCity(): string {
    return this.customer.getDeliveryCity();
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FeeCalculator.java',
      caption: 'The calculator talks only to the order it was given.',
      code: `public class FeeCalculator {
    public long feeFor(Order order) {
        return order.getDeliveryCity().equals("Pune") ? 2500 : 4000;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'feeCalculator.ts',
          code: `class FeeCalculator {
  feeFor(order: Order): number {
    return order.getDeliveryCity() === 'Pune' ? 2500 : 4000;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Same answer, fewer things to know.',
      code: `Customer asha = new Customer("Asha", new Address("12 MG Road", "Pune"));
Order order = new Order("A-1001", asha);
System.out.println(new FeeCalculator().feeFor(order));
// 2500`,
      alternatives: [
        {
          language: 'ts',
          code: `const asha = new Customer('Asha', new Address('12 MG Road', 'Pune'));
const order = new Order('A-1001', asha);
console.log(new FeeCalculator().feeFor(order));
// 2500`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The calculator asked the order one question and got "Pune", so it charged 2500 paise, ₹25. The same three objects still pass the answer along, but now each one talks only to its neighbor.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Each object talks only to its neighbor',
        width: 800,
        height: 370,
        nodes: [lCalc, lOrder, lCustomer, lAddress],
        edges: [
          { id: 'calc-order', from: 'calc', to: 'order' },
          { id: 'order-customer', from: 'order', to: 'customer' },
          { id: 'customer-address', from: 'customer', to: 'address' },
        ],
        steps: [
          {
            title: 'One question to a friend',
            caption: 'The calculator asks the order it was given: `order.getDeliveryCity()`.',
            focus: ['calc', 'order'],
            activeEdges: ['calc-order'],
            packets: [{ path: ['calc', 'order'], label: 'getDeliveryCity()' }],
          },
          {
            title: 'The order asks its customer',
            caption: 'The customer is in the order’s own field, so it is the order’s friend.',
            focus: ['order', 'customer'],
            activeEdges: ['order-customer'],
            packets: [{ path: ['order', 'customer'], label: 'getDeliveryCity()' }],
          },
          {
            title: 'The customer asks its address',
            caption: 'The address is in the customer’s own field. Each call goes to a direct neighbor.',
            focus: ['customer', 'address'],
            activeEdges: ['customer-address'],
            packets: [{ path: ['customer', 'address'], label: 'getCity()' }],
          },
          {
            title: 'The answer comes back up',
            caption: 'The address returns "Pune" to the customer.',
            focus: ['customer', 'address'],
            activeEdges: ['customer-address'],
            packets: [{ path: ['address', 'customer'], label: '"Pune"', tone: 'response' }],
          },
          {
            title: 'And back to the order',
            caption: 'The customer passes it to the order.',
            focus: ['order', 'customer'],
            activeEdges: ['order-customer'],
            packets: [{ path: ['customer', 'order'], label: '"Pune"', tone: 'response' }],
          },
          {
            title: 'And to the calculator',
            caption: 'The order returns "Pune", and the calculator picks 2500 paise, ₹25.',
            focus: ['calc', 'order'],
            activeEdges: ['calc-order'],
            packets: [{ path: ['order', 'calc'], label: '"Pune"', tone: 'response' }],
            inspect: [{ label: 'calc', content: 'fee = 2500', language: 'text' }],
          },
          {
            title: 'Same calls, less knowledge',
            caption: 'The number of calls barely changed. What changed is who knows what. The calculator knows only `Order`. When orders get their own delivery address for Asha’s Pimpri lunch, only `Order.getDeliveryCity` changes.',
            focus: ['calc', 'order', 'customer', 'address'],
            activeEdges: ['calc-order', 'order-customer', 'customer-address'],
            nodeState: { calc: { tone: 'ok', badge: 'knows 1 class' } },
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'It is not about counting dots',
      text: 'Chains are fine when every call returns the same object or a plain value. A builder such as `request.url(...).timeout(...).build()` talks to one object the whole way ([Builder](lesson:builder) covers this pattern). So does `name.trim().toLowerCase()`, which works on strings. The law is about walking through *other objects’ internals*.\n\nThe cost is extra delegating methods. If `Order` grows a method for every question about its customer, it becomes a long list of one-line forwarders. When that happens, ask whether the caller should receive the data it needs directly, for example `feeFor(String city)`.',
    },
    {
      kind: 'text',
      text: '**Ask your friends. Don’t go through their pockets.**',
    },
    { kind: 'heading', text: 'Tell, don’t ask' },
    {
      kind: 'text',
      text: '[Encapsulation](lesson:encapsulation) introduced this rule. Instead of asking an object for its data and acting on it, tell the object what to do. Code like `if (order.getStatus() == PLACED) order.setStatus(CANCELLED)` becomes `order.cancel()`, and the order checks its own rules.\n\nThe Law of Demeter often leads to the same place. When you find yourself pulling data out of several objects to make a decision, the decision probably belongs in one of them. **Don’t pull the data out to the decision. Send the decision to the data.**',
    },
    {
      kind: 'text',
      text: 'Like the other rules, this one has a limit. Martin Fowler has written that he does not use tell-don’t-ask himself. His concern is that it can push people to remove every getter, even though objects sometimes work well together by sharing information. His broader goal is to keep data and the behavior that uses it together.',
    },
    {
      kind: 'table',
      caption: 'Each rule, the mistake it prevents, and the mistake it causes when pushed too far.',
      columns: ['Rule', 'Prevents', 'Taken too far'],
      rows: [
        ['DRY', 'Copies of one fact that drift apart', 'Merging code that only looks alike: the wrong abstraction'],
        ['KISS', 'Clever code and extra moving parts', 'Cramming everything into one class or one method to keep the class count low'],
        ['YAGNI', 'Paying now for features that may never come', 'Skipping tests, clear names and refactoring, which are not features'],
        ['Law of Demeter', 'Code that depends on how distant objects are connected', 'Long lists of one-line forwarding methods'],
        ['Tell, don’t ask', 'Logic scattered outside the object that owns the data', 'Removing every getter, even useful ones'],
      ],
    },
    {
      kind: 'think',
      question: 'Does `orders.stream().filter(o -> o.isPaid()).map(o -> o.getId()).toList()` break the Law of Demeter?',
      answer: 'No. `stream()` turns the list into a pipeline: `filter` keeps the paid orders, `map` turns each one into its ID, and `toList` collects the results. Each step returns another stream that you keep telling what to do, much like a builder. The calls on the orders (`isPaid`, `getId`) go to objects in the list you hold, and none of it digs into an order’s internal objects. Compare `order.getCustomer().getAddress().getCity()`, where each call moves you one object further into a structure you were never given.',
    },
  ],
  takeaways: [
    '**DRY** is about knowledge, not text: each business fact gets one authoritative home. Code that only looks alike can stay apart.',
    'Prefer duplication to the **wrong abstraction**. Undo a shared method that has grown flags for every caller.',
    '**KISS**: choose the design with the fewest moving parts that solves today’s problem.',
    '**YAGNI**: do not build predicted features. It never excuses skipping tests, clear names or refactoring.',
    'The **Law of Demeter**: talk to `this`, your parameters, objects you create and your own fields, not to objects that your parameters and fields hand back.',
    'Every rule of thumb has a cost when pushed too far. Use them to spot problems, not as laws.',
  ],
  explainIt:
    'DRY means every piece of knowledge has one authoritative place. In a food app, the minimum order value should live in one class that both the cart screen and checkout ask, so the two can never disagree. It is about knowledge, not text: two formulas that look the same but change for different reasons should stay separate, because the wrong abstraction costs more than duplication. KISS means picking the simplest design that works, and YAGNI means not building features I only predict, though it never excuses skipping tests or refactoring. The Law of Demeter says a method should talk only to its own object, its parameters, objects it creates and its fields. So instead of `order.getCustomer().getAddress().getCity()`, I would ask `order.getDeliveryCity()`. All of these are rules of thumb, not laws.',
  references: [
    {
      title: 'Orthogonality and the DRY Principle',
      url: 'https://www.artima.com/articles/orthogonality-and-the-dry-principle',
      source: 'Artima (interview with Andy Hunt and Dave Thomas, 2003)',
      note: 'The authors of DRY explain that it is about knowledge, not just code.',
    },
    {
      title: 'The Wrong Abstraction',
      url: 'https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction',
      source: 'Sandi Metz',
      note: 'A short essay on how shared code goes wrong, and how to back out of it.',
    },
    {
      title: 'Yagni',
      url: 'https://martinfowler.com/bliki/Yagni.html',
      source: 'Martin Fowler',
      note: 'The costs of building presumptive features, and where YAGNI does not apply.',
    },
    {
      title: 'Law of Demeter (General Formulation)',
      url: 'https://www2.ccs.neu.edu/research/demeter/demeter-method/LawOfDemeter/general-formulation.html',
      source: 'Northeastern University, Demeter project',
      note: 'Where and when the law was discovered, and its general form in one sentence.',
    },
    {
      title: 'Object Form of Law of Demeter',
      url: 'https://www2.ccs.neu.edu/research/demeter/demeter-method/LawOfDemeter/object-formulation.html',
      source: 'Northeastern University, Demeter project',
      note: 'The precise list of objects a method may call, from the group that defined the law.',
    },
    {
      title: 'Tell Dont Ask',
      url: 'https://martinfowler.com/bliki/TellDontAsk.html',
      source: 'Martin Fowler',
      note: 'The idea behind tell-don’t-ask, with the author’s own reservations.',
    },
  ],
});
