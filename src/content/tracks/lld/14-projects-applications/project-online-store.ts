import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: products, carts and orders ---------- */

const cProduct: DiagramNode = {
  id: 'product',
  label: 'Product',
  kind: 'class',
  stereotype: 'record',
  x: 130,
  y: 85,
  members: ['- sku: String', '- name: String', '- category: String', '- price: Money'],
  info: '**Product**: one thing the shop sells, such as a 5-liter pressure cooker. The SKU (stock keeping unit) is its code in the shop’s systems.',
};

const cItem: DiagramNode = {
  id: 'item',
  label: 'CartItem',
  kind: 'class',
  stereotype: 'record',
  x: 400,
  y: 85,
  hidden: true,
  members: ['- product: Product', '- quantity: int', '---', '+ lineTotal(): Money'],
  info: '**CartItem**: one line of a cart: a product and how many. Its line total is the price times the quantity.',
};

const cCart: DiagramNode = {
  id: 'cart',
  label: 'Cart',
  kind: 'class',
  x: 670,
  y: 96,
  hidden: true,
  members: [
    '- customer: String',
    '- items: Map<String, CartItem>',
    '---',
    '+ add(p: Product, qty: int)',
    '+ remove(sku: String)',
    '+ subtotal(): Money',
    '+ getItems(): List<CartItem>',
    '+ clear(): void',
  ],
  info: '**Cart**: what one customer plans to buy. Adding the same product twice adds to its quantity instead of making a second line.',
};

const cOrder: DiagramNode = {
  id: 'order',
  label: 'Order',
  kind: 'class',
  x: 428,
  y: 300,
  hidden: true,
  members: ['- id: String', '- customer: String', '- items: List<CartItem>', '- price: PriceBreakdown', '- status: OrderStatus', '---', '+ moveTo(next: OrderStatus)'],
  info: '**Order**: a confirmed purchase. It keeps a copy of the cart lines and the price at the moment of checkout, so later price changes never alter it.',
};

const cBreakdown: DiagramNode = {
  id: 'breakdown',
  label: 'PriceBreakdown',
  kind: 'class',
  stereotype: 'record',
  x: 132,
  y: 300,
  hidden: true,
  members: ['- subtotal: Money', '- discounts: List<AppliedDiscount>', '- total: Money'],
  info: '**PriceBreakdown**: the bill: the subtotal, each discount with its name and amount, and the final total.',
};

const cStatus: DiagramNode = {
  id: 'status',
  label: 'OrderStatus',
  kind: 'class',
  stereotype: 'enum',
  x: 696,
  y: 300,
  hidden: true,
  members: ['CREATED', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED', '---', '+ canMoveTo(next): boolean'],
  info: '**OrderStatus**: where an order is in its life, and which moves are allowed from each state.',
};

const cApplied: DiagramNode = {
  id: 'applied',
  label: 'AppliedDiscount',
  kind: 'class',
  stereotype: 'record',
  x: 132,
  y: 470,
  hidden: true,
  members: ['- name: String', '- amount: Money'],
  info: '**AppliedDiscount**: one line of savings on the bill, such as "Coupon FLAT150: -₹150".',
};

/* ---------- Diagram 2: the checkout facade ---------- */

const fCheckout: DiagramNode = {
  id: 'checkout',
  label: 'CheckoutService',
  kind: 'class',
  x: 400,
  y: 90,
  members: [
    '- automaticRules: List<DiscountRule>',
    '- coupons: Map<String, DiscountRule>',
    '- orders: Map<String, Order>',
    '---',
    '+ addCoupon(code, rule): void',
    '+ checkout(cart, coupon): Order',
    '+ findOrder(id): Optional<Order>',
  ],
  info: '**CheckoutService**: the one door the Pay button uses. Behind it, pricing, stock and payment each do their own part.',
};

const fInventory: DiagramNode = {
  id: 'inventory',
  label: 'Inventory',
  kind: 'class',
  x: 130,
  y: 292,
  hidden: true,
  members: [
    '- available: Map<String, Integer>',
    '- reserved: Map<String, Integer>',
    '---',
    '+ addStock(sku, quantity): void',
    '+ getAvailable(sku): int',
    '+ reserve(items): void',
    '+ commit(items): void',
    '+ release(items): void',
  ],
  info: '**Inventory**: how many of each product can still be sold, and how many are held for checkouts that are paying right now.',
};

const fPricing: DiagramNode = {
  id: 'pricing',
  label: 'PricingEngine',
  kind: 'class',
  x: 400,
  y: 270,
  hidden: true,
  members: ['+ price(cart, rules): PriceBreakdown'],
  info: '**PricingEngine**: applies discount rules to a cart, one after another, and returns the bill.',
};

const fGateway: DiagramNode = {
  id: 'gateway',
  label: 'PaymentGateway',
  kind: 'class',
  stereotype: 'interface',
  x: 675,
  y: 270,
  hidden: true,
  members: ['+ charge(key, amount): boolean'],
  info: '**PaymentGateway**: charges a card or a UPI account through a payment provider. One method, so providers can be swapped and faked in tests.',
};

const fRule: DiagramNode = {
  id: 'rule',
  label: 'DiscountRule',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 405,
  hidden: true,
  members: ['+ getName(): String', '+ discount(cart, soFar): Money'],
  info: '**DiscountRule**: one offer. It says how much to take off, given the cart and the total so far.',
};

const fPercent: DiagramNode = {
  id: 'percent',
  label: 'CategoryPercentOff',
  kind: 'class',
  x: 130,
  y: 430,
  hidden: true,
  members: ['- category: String', '- percent: int'],
  info: '**CategoryPercentOff**: a sale such as 10% off everything in Kitchen.',
};

const fFlat: DiagramNode = {
  id: 'flat',
  label: 'FlatOffAbove',
  kind: 'class',
  x: 670,
  y: 430,
  hidden: true,
  members: ['- code: String', '- amount: Money', '- minimum: Money'],
  info: '**FlatOffAbove**: a coupon such as FLAT150: ₹150 off when the total is at least ₹2,999.',
};

/* ---------- Diagrams 3 and 5: checkout at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'Pay button',
  kind: 'generic',
  x: 90,
  y: 220,
  w: 130,
  info: 'The app’s Pay button handler. It makes one call and shows whatever order comes back.',
};

const rCheckout: DiagramNode = {
  id: 'checkout',
  label: 'checkout: CheckoutService',
  kind: 'object',
  x: 330,
  y: 220,
  w: 240,
  info: 'The checkout facade. It runs the steps in a fixed order and cleans up if a step fails.',
};

const rPricing: DiagramNode = {
  id: 'pricing',
  label: 'pricing: PricingEngine',
  kind: 'object',
  x: 655,
  y: 60,
  w: 220,
  info: 'The pricing engine, with the Saturday sale (10% off Kitchen) and, for Priya, the coupon FLAT150.',
};

const rInventory: DiagramNode = {
  id: 'inventory',
  label: 'inventory: Inventory',
  kind: 'object',
  x: 655,
  y: 170,
  w: 220,
  info: 'Stock for the shop. At the start there’s exactly one 5-liter pressure cooker left.',
};

const rGateway: DiagramNode = {
  id: 'gateway',
  label: 'gateway: FakePaymentGateway',
  kind: 'object',
  x: 645,
  y: 280,
  w: 260,
  info: 'A stand-in payment provider for the demo. It approves charges unless told to decline the next one.',
};

const rOrder: DiagramNode = {
  id: 'order',
  label: 'order: Order',
  kind: 'object',
  x: 655,
  y: 390,
  w: 170,
  hidden: true,
  info: 'The new order. It starts as `CREATED` and only becomes `PAID` once the money is taken.',
};

/* ---------- Diagram 4: the order state machine ---------- */

const sCreated: DiagramNode = { id: 'created', label: 'CREATED', kind: 'generic', x: 90, y: 160, info: 'The order exists and its stock is held, but no money has been taken yet.' };
const sPaid: DiagramNode = { id: 'paid', label: 'PAID', kind: 'generic', x: 300, y: 160, info: 'The payment went through. The warehouse can now pack it.' };
const sShipped: DiagramNode = { id: 'shipped', label: 'SHIPPED', kind: 'generic', x: 510, y: 160, info: 'The parcel has left the warehouse with a courier.' };
const sDelivered: DiagramNode = { id: 'delivered', label: 'DELIVERED', kind: 'generic', x: 720, y: 160, info: 'The customer has the parcel. Nothing moves after this; a return would be a new process.' };
const sCancelled: DiagramNode = { id: 'cancelled', label: 'CANCELLED', kind: 'generic', x: 195, y: 340, info: 'The order won’t be fulfilled. Its stock has gone back on sale.' };

const PRIYA_CART = 'Pressure cooker 5 L  x 1   ₹2,199   Kitchen\nSteel bottle 1 L     x 2     ₹698   Kitchen\nCotton bedsheet      x 1     ₹899   Home';
const PRIYA_BILL = 'Subtotal               ₹3,796\n10% off Kitchen        -₹289.70\nCoupon FLAT150         -₹150\nTotal                  ₹3,356.30';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Saturday, 12 noon. The kitchen sale has just started. Priya and Imran both have the last 5-liter pressure cooker in their carts, and both tap Pay within the same second.\n\nIn a careless design, both see "Order confirmed". The warehouse has one cooker, so one of them gets an apology email two days later. In another version of the bug, Imran’s card is charged but his order says "failed". Or the ₹150 coupon comes off twice. Each is a real kind of bug, and each comes from doing a few steps in the wrong order.',
    },
    {
      kind: 'text',
      text: 'An online store looks like a list of products and a Pay button. The hard part is the second after the tap: work out prices and offers, hold the stock so nobody else takes it, take the money, and move the order through its life. If any step fails, the earlier ones must be undone. Let’s design that second.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The billing counter',
      text: 'Think of the billing counter at a big supermarket. You hand over your basket and deal with one person. Behind the counter, the scanner adds up prices and the offers board takes off discounts. If you go to fetch your wallet, the cashier keeps your items aside so nobody else picks them up. The card machine takes the payment, and only then do you get a bill. If your card is declined, your items go back on the shelf.',
    },
    {
      kind: 'table',
      columns: ['At the billing counter', 'In the design'],
      rows: [
        ['Your basket', '`Cart` with its `CartItem`s'],
        ['The cashier you deal with', '`CheckoutService`: one method, `checkout`'],
        ['The scanner and the offers board', '`PricingEngine` and its `DiscountRule`s'],
        ['Items kept aside while you pay', '`Inventory.reserve`'],
        ['The card or UPI machine', '`PaymentGateway`'],
        ['The printed bill', '`Order` with its `PriceBreakdown`'],
        ['Items back on the shelf after a declined card', '`Inventory.release`'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'SKU', meaning: 'Stock keeping unit: the shop’s code for one product, such as `COOKER-5L`.' },
        { term: 'Reservation', meaning: 'Stock set aside for a checkout that’s paying right now. Nobody else can buy it, but it isn’t sold yet.' },
        { term: 'Commit and release', meaning: 'Commit turns a reservation into a sale; release puts it back on sale.' },
        { term: 'Facade', meaning: 'One simple class in front of several complicated ones.' },
        { term: 'State machine', meaning: 'A fixed set of states plus the allowed moves between them.' },
        { term: 'Idempotency key', meaning: 'A unique id sent with a payment request, so sending it twice charges only once.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'text',
      text: '"Design an online store like Amazon or Flipkart" is far too big for an hour. Ask questions until the scope fits.',
    },
    {
      kind: 'table',
      columns: ['Question', 'Answer for this design'],
      rows: [
        ['What can a customer do?', 'Fill a cart, apply a coupon, and check out.'],
        ['What offers exist?', 'Automatic sales (10% off a category) and coupons (₹150 off above ₹2,999), in a fixed order.'],
        ['Two people buy the last item?', 'Exactly one succeeds; the other hears it’s sold out before paying.'],
        ['The payment fails?', 'The order is cancelled and its stock goes back on sale.'],
        ['After payment?', 'PAID, SHIPPED, DELIVERED; moves out of order are refused.'],
        ['Money?', 'Rupees, stored as paise in a `Money` value object.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** products, stock, carts, discount rules, checkout with stock reservation, payment through a gateway, the order life cycle.',
        '**Out of scope:** search, accounts, delivery, returns, refunds, and reservations that expire on a timer (section 8 shows where the last two fit).',
      ],
    },
    {
      kind: 'text',
      text: 'The answer that shapes everything: **stock is held before money is taken, and released if money isn’t taken.** Get that order wrong, and you either sell what you don’t have or charge for what you can’t send.',
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'table',
      columns: ['Entity', 'Responsibility'],
      rows: [
        ['`Money` (record)', 'An amount in paise with a currency; arithmetic returns new objects.'],
        ['`Product` (record)', 'SKU, name, category and price.'],
        ['`Inventory`', 'Available and reserved stock per SKU. Reserves all of a cart or none of it.'],
        ['`CartItem`, `Cart`', 'What a customer plans to buy, one line per product.'],
        ['`DiscountRule` (interface)', 'One offer, such as `CategoryPercentOff` or `FlatOffAbove`.'],
        ['`PricingEngine`', 'Applies the rules in order and builds a `PriceBreakdown`.'],
        ['`Order`, `OrderStatus`', 'A confirmed purchase and the allowed moves through its life.'],
        ['`PaymentGateway` (interface)', 'Charges an amount, once per idempotency key.'],
        ['`CheckoutService`', 'The facade: runs checkout step by step and undoes earlier steps on failure.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Why do `Product` and `Inventory` live apart? A product’s name and price change a few times a year; its stock changes with every order. Keeping them apart means the busy, locked part stays small, and reading the catalog never waits for a checkout.',
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'text',
      text: 'First the things a customer touches: products, carts and orders. A filled diamond means the whole owns the part; a plain arrow means one class refers to another.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Products, carts and orders',
        width: 800,
        height: 520,
        nodes: [cProduct, cItem, cCart, cOrder, cBreakdown, cStatus, cApplied],
        edges: [
          { id: 'item-product', from: 'item', to: 'product', relation: 'association', toLabel: '1', hidden: true },
          { id: 'cart-item', from: 'cart', to: 'item', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'order-item', from: 'order', to: 'item', relation: 'association', toLabel: '1..*', hidden: true },
          { id: 'order-breakdown', from: 'order', to: 'breakdown', relation: 'composition', hidden: true },
          { id: 'breakdown-applied', from: 'breakdown', to: 'applied', relation: 'composition', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 'order-status', from: 'order', to: 'status', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'Something to sell',
            caption: 'A `Product` is a small record: an SKU, a name, a category and a price. It holds no stock count. That lives in `Inventory`.',
            focus: ['product'],
            inspect: [{ label: 'the last cooker', content: 'sku      = "COOKER-5L"\nname     = "Pressure cooker 5 L"\ncategory = "Kitchen"\nprice    = ₹2,199', language: 'text' }],
          },
          {
            title: 'A line in a cart',
            caption: 'A `CartItem` pairs one product with a quantity. Two steel bottles at ₹349 make a line total of ₹698.',
            show: ['item', 'item-product'],
            focus: ['item', 'product'],
            activeEdges: ['item-product'],
          },
          {
            title: 'The cart owns its lines',
            caption: 'A `Cart` keeps one line per SKU. Adding a product that’s already there adds to its quantity. A new cart is empty, so the count starts at zero: `0..*`. Checkout reads the lines with `getItems` and empties the cart with `clear` after a successful payment.',
            show: ['cart', 'cart-item'],
            focus: ['cart', 'item'],
            activeEdges: ['cart-item'],
            inspect: [{ label: 'Priya’s cart', content: PRIYA_CART, language: 'text' }],
          },
          {
            title: 'An order copies the lines',
            caption: 'At checkout, the order takes a copy of the cart’s lines. An order always has at least one line, so the count is `1..*`. Priya can keep shopping with an empty cart without touching her order.',
            show: ['order', 'order-item'],
            focus: ['order', 'item'],
            activeEdges: ['order-item'],
          },
          {
            title: 'The bill is frozen too',
            caption: 'The order owns its `PriceBreakdown`: subtotal, each discount and the total. If the cooker’s price goes up tomorrow, Priya’s bill still says ₹2,199.',
            show: ['breakdown', 'order-breakdown'],
            focus: ['order', 'breakdown'],
            activeEdges: ['order-breakdown'],
            inspect: [{ label: 'Priya’s bill', content: PRIYA_BILL, language: 'text' }],
          },
          {
            title: 'One line per discount',
            caption: 'Each discount on the bill is an `AppliedDiscount`: the offer’s name and the amount it took off. A bill with no offers has none, so the count is `*`.',
            show: ['applied', 'breakdown-applied'],
            focus: ['breakdown', 'applied'],
            activeEdges: ['breakdown-applied'],
          },
          {
            title: 'Where the order is',
            caption: 'An `OrderStatus` value records where the order is in its life. The enum also knows which moves are allowed, so `Order.moveTo` can refuse a bad one.',
            show: ['status', 'order-status'],
            focus: ['order', 'status'],
            activeEdges: ['order-status'],
          },
          {
            title: 'What the customer touches, whole',
            caption: 'A cart is a plan that keeps changing. An order is a frozen copy of the lines and the bill, plus a status that only moves along allowed arrows. Every amount here is a `Money`, never a bare number.',
            focus: ['product', 'item', 'cart', 'order', 'breakdown', 'status', 'applied'],
            activeEdges: ['item-product', 'cart-item', 'order-item', 'order-breakdown', 'order-status', 'breakdown-applied'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the counter itself. `CheckoutService` is a facade: the Pay button talks to it, and it talks to everything else.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Behind the Pay button',
        width: 800,
        height: 500,
        nodes: [fCheckout, fInventory, fPricing, fGateway, fRule, fPercent, fFlat],
        edges: [
          { id: 'checkout-inventory', from: 'checkout', to: 'inventory', relation: 'association', hidden: true },
          { id: 'checkout-pricing', from: 'checkout', to: 'pricing', relation: 'association', hidden: true },
          { id: 'checkout-gateway', from: 'checkout', to: 'gateway', relation: 'association', hidden: true },
          { id: 'pricing-rule', from: 'pricing', to: 'rule', relation: 'dependency', hidden: true },
          { id: 'percent-rule', from: 'percent', to: 'rule', relation: 'implements', hidden: true },
          { id: 'flat-rule', from: 'flat', to: 'rule', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'One door',
            caption: '`CheckoutService` has one method that matters: `checkout(cart, coupon)`. It also keeps the automatic offers, the coupons by code, and every order by id. The app never calls inventory, pricing or payment directly. This is the [Facade](lesson:facade) pattern.',
            focus: ['checkout'],
          },
          {
            title: 'Stock',
            caption: '`Inventory` keeps two numbers per SKU: how many are available, and how many are reserved for checkouts in progress. `addStock` fills the shelf, and `reserve`, `commit` and `release` move stock between the two numbers. A failed `reserve` throws `OutOfStockException`.',
            show: ['inventory', 'checkout-inventory'],
            focus: ['checkout', 'inventory'],
            activeEdges: ['checkout-inventory'],
            inspect: [{ label: 'stock before the sale', content: 'COOKER-5L     available 1    reserved 0\nBOTTLE-1L     available 10   reserved 0\nBEDSHEET-D    available 5    reserved 0', language: 'text' }],
          },
          {
            title: 'Prices',
            caption: '`PricingEngine` turns a cart and a list of rules into a `PriceBreakdown`. It has no state and changes nothing, so it’s safe to call as often as you like.',
            show: ['pricing', 'checkout-pricing'],
            focus: ['checkout', 'pricing'],
            activeEdges: ['checkout-pricing'],
          },
          {
            title: 'Offers are rules',
            caption: 'Each offer is a `DiscountRule`. The engine only uses rules during one call, so the line is a dashed dependency. A new kind of offer is a new class, and the engine never changes: the [Strategy](lesson:strategy) pattern.',
            show: ['rule', 'percent', 'flat', 'pricing-rule', 'percent-rule', 'flat-rule'],
            focus: ['pricing', 'rule', 'percent', 'flat'],
            activeEdges: ['pricing-rule', 'percent-rule', 'flat-rule'],
          },
          {
            title: 'Money',
            caption: '`PaymentGateway` is an interface with one method. A real class calls a payment provider. The demo uses `FakePaymentGateway`, which can be told to decline.',
            show: ['gateway', 'checkout-gateway'],
            focus: ['checkout', 'gateway'],
            activeEdges: ['checkout-gateway'],
          },
          {
            title: 'Nobody knows about anybody',
            caption: 'Look at what is missing. Inventory knows nothing about prices. Pricing knows nothing about stock or payment. Only the facade knows the order of the steps, so that order lives in exactly one place.',
            focus: ['checkout', 'inventory', 'pricing', 'gateway', 'rule', 'percent', 'flat'],
            activeEdges: ['checkout-inventory', 'checkout-pricing', 'checkout-gateway', 'pricing-rule', 'percent-rule', 'flat-rule'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'One line sums up both diagrams: **each class does one job, and only the facade knows the order of the jobs.**',
    },
    { kind: 'heading', text: 'Key flows' },
    {
      kind: 'text',
      text: 'Priya taps Pay first. Her cart has the cooker, two steel bottles and a bedsheet, and she’s typed the coupon FLAT150. Watch the order of the steps: price, hold stock, create the order, take the money, then make the sale final.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Priya checks out',
        width: 800,
        height: 440,
        nodes: [rCode, rCheckout, rPricing, rInventory, rGateway, rOrder],
        edges: [
          { id: 'c-k', from: 'code', to: 'checkout' },
          { id: 'k-p', from: 'checkout', to: 'pricing' },
          { id: 'k-i', from: 'checkout', to: 'inventory' },
          { id: 'k-g', from: 'checkout', to: 'gateway' },
          { id: 'k-o', from: 'checkout', to: 'order' },
        ],
        steps: [
          {
            title: 'Priya taps Pay',
            caption: 'The Pay button handler makes one call: `checkout(cart, "FLAT150")`.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-k'],
            packets: [{ path: ['code', 'checkout'], label: 'checkout(...)' }],
            inspect: [{ label: 'Priya’s cart', content: PRIYA_CART, language: 'text' }],
          },
          {
            title: 'Cheap checks first',
            caption: 'The facade checks that the cart isn’t empty and that FLAT150 is a real coupon. An unknown coupon would stop checkout here, before any stock is touched.',
            focus: ['checkout'],
            nodeState: { checkout: { tone: 'busy', badge: 'checking' } },
            inspect: [{ label: 'rules for this checkout', content: '1. 10% off Kitchen   (automatic, Saturday sale)\n2. Coupon FLAT150    (typed by Priya)', language: 'text' }],
          },
          {
            title: 'Work out the price',
            caption: 'The pricing engine applies the rules in order. Kitchen items add up to ₹2,897, so the sale takes off ₹289.70. That leaves ₹3,506.30, above ₹2,999, so FLAT150 takes off ₹150.',
            focus: ['checkout', 'pricing'],
            activeEdges: ['k-p'],
            packets: [
              { path: ['checkout', 'pricing'], label: 'price(cart, rules)' },
              { path: ['pricing', 'checkout'], label: '₹3,356.30', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'PriceBreakdown', content: PRIYA_BILL, language: 'text' }],
          },
          {
            title: 'Hold the stock',
            caption: 'The facade calls `reserve` with all three lines. The inventory first checks every line, and only then changes anything.',
            focus: ['checkout', 'inventory'],
            activeEdges: ['k-i'],
            packets: [{ path: ['checkout', 'inventory'], label: 'reserve(items)' }],
          },
          {
            title: 'The last cooker is held',
            caption: 'Every line is available, so all three are moved from available to reserved in one locked step. Imran can no longer get this cooker.',
            focus: ['inventory'],
            nodeState: { inventory: { tone: 'ok', badge: 'reserved' } },
            inspect: [{ label: 'stock', content: '               before          after\nCOOKER-5L      avail 1 res 0   avail 0 res 1\nBOTTLE-1L      avail 10 res 0  avail 8 res 2\nBEDSHEET-D     avail 5 res 0   avail 4 res 1', language: 'text' }],
          },
          {
            title: 'Create the order',
            caption: 'The facade creates order OD-1001 with copies of the lines and the bill. Its status is `CREATED`: the stock is held, but no money is taken yet.',
            show: ['order'],
            focus: ['checkout', 'order'],
            activeEdges: ['k-o'],
            nodeState: { order: { tone: 'busy', badge: 'CREATED' } },
            packets: [{ path: ['checkout', 'order'], label: 'new Order(...)', tone: 'data' }],
          },
          {
            title: 'Take the money',
            caption: 'The facade asks the gateway to charge ₹3,356.30, with the order id OD-1001 as the idempotency key, so a repeated request charges only once. The payment goes through and the gateway returns `true`.',
            focus: ['checkout', 'gateway'],
            activeEdges: ['k-g'],
            nodeState: { gateway: { tone: 'ok', badge: 'approved' } },
            packets: [
              { path: ['checkout', 'gateway'], label: 'charge(OD-1001)' },
              { path: ['gateway', 'checkout'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Make the sale final',
            caption: 'The facade calls `commit`. Reserved stock becomes sold stock: the reserved counts go back to zero, and the available counts stay where they are.',
            focus: ['checkout', 'inventory'],
            activeEdges: ['k-i'],
            packets: [{ path: ['checkout', 'inventory'], label: 'commit(items)' }],
            inspect: [{ label: 'stock', content: 'COOKER-5L     available 0   reserved 0\nBOTTLE-1L     available 8   reserved 0\nBEDSHEET-D    available 4   reserved 0', language: 'text' }],
          },
          {
            title: 'Paid',
            caption: 'The order moves from `CREATED` to `PAID`, and Priya’s cart is emptied.',
            focus: ['checkout', 'order'],
            activeEdges: ['k-o'],
            nodeState: { order: { tone: 'ok', badge: 'PAID' } },
            packets: [{ path: ['checkout', 'order'], label: 'moveTo(PAID)' }],
          },
          {
            title: 'The order goes back',
            caption: '`checkout` returns OD-1001, and the app shows "Order confirmed". Every step ran in a fixed order, inside one method.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-k'],
            packets: [{ path: ['checkout', 'code'], label: 'OD-1001', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'An order then moves through its life one step at a time, and the moves aren’t a free choice: a shipped parcel can’t be "un-paid", and a cancelled order can’t be shipped. The rules form a small state machine.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The life of an order',
        width: 800,
        height: 420,
        nodes: [sCreated, sPaid, sShipped, sDelivered, sCancelled],
        edges: [
          { id: 'created-paid', from: 'created', to: 'paid', label: 'paid' },
          { id: 'paid-shipped', from: 'paid', to: 'shipped', label: 'shipped' },
          { id: 'shipped-delivered', from: 'shipped', to: 'delivered', label: 'arrived' },
          { id: 'created-cancelled', from: 'created', to: 'cancelled', label: 'declined' },
          { id: 'paid-cancelled', from: 'paid', to: 'cancelled', label: 'refunded' },
        ],
        steps: [
          {
            title: 'Five states',
            caption: 'Every order is in exactly one of five states. Each arrow is an allowed move, labelled with what causes it. There are no other arrows.',
            focus: ['created', 'paid', 'shipped', 'delivered', 'cancelled'],
          },
          {
            title: 'Priya’s order is created',
            caption: 'OD-1001 starts as `CREATED` while the payment is in progress.',
            focus: ['created'],
            nodeState: { created: { tone: 'busy', badge: 'OD-1001' } },
          },
          {
            title: 'Paid',
            caption: 'The payment is approved, so the order moves to `PAID`. `CREATED` can only go to `PAID` or `CANCELLED`.',
            focus: ['created', 'paid'],
            activeEdges: ['created-paid'],
            nodeState: { paid: { tone: 'ok', badge: 'OD-1001' } },
          },
          {
            title: 'Shipped',
            caption: 'The warehouse hands the parcel to a courier and calls `moveTo(SHIPPED)`.',
            focus: ['paid', 'shipped'],
            activeEdges: ['paid-shipped'],
            nodeState: { shipped: { tone: 'ok', badge: 'OD-1001' } },
          },
          {
            title: 'A move that isn’t allowed',
            caption: 'Someone tries to cancel OD-1001 now. There’s no arrow from `SHIPPED` to `CANCELLED`, so `moveTo` throws and the status stays `SHIPPED`.',
            focus: ['shipped', 'cancelled'],
            nodeState: { shipped: { tone: 'error', badge: 'OD-1001' } },
            inspect: [{ label: 'exception', content: 'IllegalStateException: order OD-1001 cannot go\nfrom SHIPPED to CANCELLED', language: 'text' }],
          },
          {
            title: 'Delivered',
            caption: 'Later the courier confirms the parcel has arrived, and the warehouse system calls `moveTo(DELIVERED)`. That is the only move `SHIPPED` allows.',
            focus: ['shipped', 'delivered'],
            activeEdges: ['shipped-delivered'],
            nodeState: { delivered: { tone: 'ok', badge: 'OD-1001' } },
          },
          {
            title: 'Imran’s order is cancelled',
            caption: 'Imran’s later order, OD-1002, has its payment declined. It goes straight from `CREATED` to `CANCELLED`, and its stock is released.',
            focus: ['created', 'cancelled'],
            activeEdges: ['created-cancelled'],
            nodeState: { cancelled: { tone: 'warn', badge: 'OD-1002' } },
          },
          {
            title: 'A paid order can still be cancelled',
            caption: 'Before it ships, a `PAID` order may be cancelled, which means giving the money back. The table allows the move; the refund call itself is an extension in section 8.',
            focus: ['paid', 'cancelled'],
            activeEdges: ['paid-cancelled'],
            nodeState: { cancelled: { tone: 'warn', badge: 'refunded' } },
          },
          {
            title: 'Two ends',
            caption: '`DELIVERED` and `CANCELLED` have no arrows leaving them. Once an order reaches either one, it never changes again, and any other move throws, as the shipped order did.',
            focus: ['delivered', 'cancelled'],
            nodeState: { delivered: { badge: 'final' }, cancelled: { badge: 'final' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now Imran. He tapped Pay a second after Priya, with the same cooker in his cart. Then he tries again with just a bedsheet, and his card is declined. Watch what the facade undoes each time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Imran’s two failed checkouts',
        width: 800,
        height: 440,
        nodes: [rCode, rCheckout, rPricing, rInventory, rGateway, rOrder],
        edges: [
          { id: 'c-k', from: 'code', to: 'checkout' },
          { id: 'k-p', from: 'checkout', to: 'pricing' },
          { id: 'k-i', from: 'checkout', to: 'inventory' },
          { id: 'k-g', from: 'checkout', to: 'gateway' },
          { id: 'k-o', from: 'checkout', to: 'order' },
        ],
        steps: [
          {
            title: 'Imran taps Pay',
            caption: 'A second after Priya, Imran taps Pay with the same cooker in his cart and no coupon. The handler calls `checkout(cart, null)`.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-k'],
            packets: [{ path: ['code', 'checkout'], label: 'checkout(...)' }],
            inspect: [{ label: 'Imran’s cart', content: 'Pressure cooker 5 L  x 1   ₹2,199   Kitchen', language: 'text' }],
          },
          {
            title: 'Priced first',
            caption: 'The cart isn’t empty and there’s no coupon to check. The Saturday sale takes 10% off the cooker.',
            focus: ['checkout', 'pricing'],
            activeEdges: ['k-p'],
            packets: [
              { path: ['checkout', 'pricing'], label: 'price(cart, rules)' },
              { path: ['pricing', 'checkout'], label: '₹1,979.10', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'PriceBreakdown', content: 'Subtotal               ₹2,199\n10% off Kitchen        -₹219.90\nTotal                  ₹1,979.10', language: 'text' }],
          },
          {
            title: 'The cooker is gone',
            caption: 'Priya’s `reserve` got the lock first and took the last cooker. Available is 0, so Imran’s `reserve` throws `OutOfStockException` before changing anything.',
            focus: ['checkout', 'inventory'],
            activeEdges: ['k-i'],
            nodeState: { inventory: { tone: 'error', badge: 'out of stock' } },
            packets: [
              { path: ['checkout', 'inventory'], label: 'reserve(items)' },
              { path: ['inventory', 'checkout'], label: 'exception', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'exception', content: 'Pressure cooker 5 L: wanted 1, only 0 left', language: 'text' }],
          },
          {
            title: 'Nothing to undo',
            caption: 'No order was created and no money was asked for. The exception reaches the app, which tells Imran the cooker is sold out. Failing this early is cheap.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-k'],
            packets: [{ path: ['checkout', 'code'], label: 'out of stock', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Imran: Pressure cooker 5 L: wanted 1, only 0 left', language: 'text' }],
          },
          {
            title: 'A second try',
            caption: 'Imran swaps the cooker for a bedsheet and taps Pay again, still with no coupon.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-k'],
            packets: [{ path: ['code', 'checkout'], label: 'checkout(...)' }],
          },
          {
            title: 'Priced again',
            caption: 'The bedsheet is in Home, not Kitchen, so the sale takes nothing off. A rule that takes nothing off leaves no line on the bill, so the total is simply ₹899.',
            focus: ['checkout', 'pricing'],
            activeEdges: ['k-p'],
            packets: [
              { path: ['checkout', 'pricing'], label: 'price(cart, rules)' },
              { path: ['pricing', 'checkout'], label: '₹899', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'One bedsheet held',
            caption: 'This time every line is available, so one bedsheet moves from available to reserved.',
            focus: ['checkout', 'inventory'],
            activeEdges: ['k-i'],
            packets: [{ path: ['checkout', 'inventory'], label: 'reserve(items)' }],
            inspect: [{ label: 'stock', content: 'BEDSHEET-D   available 4 -> 3   reserved 0 -> 1', language: 'text' }],
          },
          {
            title: 'Order OD-1002',
            caption: 'The facade creates order OD-1002 as `CREATED`: the bedsheet is held, but no money is taken yet.',
            show: ['order'],
            focus: ['checkout', 'order'],
            activeEdges: ['k-o'],
            nodeState: { order: { tone: 'busy', badge: 'CREATED' } },
            packets: [{ path: ['checkout', 'order'], label: 'new Order(...)', tone: 'data' }],
          },
          {
            title: 'The card is declined',
            caption: 'The facade asks the gateway for ₹899, with OD-1002 as the idempotency key. This time the gateway declines and returns `false`.',
            focus: ['checkout', 'gateway'],
            activeEdges: ['k-g'],
            nodeState: { order: { tone: 'busy', badge: 'CREATED' }, gateway: { tone: 'error', badge: 'declined' } },
            packets: [
              { path: ['checkout', 'gateway'], label: 'charge(OD-1002)' },
              { path: ['gateway', 'checkout'], label: 'false', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Put the bedsheet back',
            caption: 'The facade calls `release`. The reserved bedsheet goes back to available, so another shopper can buy it right away.',
            focus: ['checkout', 'inventory'],
            activeEdges: ['k-i'],
            nodeState: { order: { tone: 'busy', badge: 'CREATED' } },
            packets: [{ path: ['checkout', 'inventory'], label: 'release(items)' }],
            inspect: [{ label: 'stock', content: 'BEDSHEET-D   available 3 -> 4   reserved 1 -> 0', language: 'text' }],
          },
          {
            title: 'Cancel the order',
            caption: 'OD-1002 moves from `CREATED` to `CANCELLED`, one of the two moves the table allows from `CREATED`.',
            focus: ['checkout', 'order'],
            activeEdges: ['k-o'],
            nodeState: { order: { tone: 'warn', badge: 'CANCELLED' } },
            packets: [{ path: ['checkout', 'order'], label: 'moveTo(CANCELLED)' }],
          },
          {
            title: 'The order goes back',
            caption: '`checkout` doesn’t throw here: it returns OD-1002, now `CANCELLED`, and the app shows the decline. Imran’s cart still holds the bedsheet, so he can try another card without adding it again.',
            focus: ['code', 'checkout'],
            activeEdges: ['c-k'],
            nodeState: { order: { tone: 'warn', badge: 'CANCELLED' } },
            packets: [{ path: ['checkout', 'code'], label: 'OD-1002 CANCELLED', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'OD-1002 for Imran: CANCELLED, cart still has 1 item', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Remember the shape of checkout as: **check, price, hold, create, charge, then commit or release.** Every failure after "hold" must release.',
    },
    {
      kind: 'think',
      question: 'Why not take the money first and check the stock afterwards? It would save a step.',
      answer: 'Because then a failed stock check means refunding a payment. A refund is slow to reach the customer, needs another call to the provider that can itself fail, and leaves someone who watched money leave their account. Holding stock first is free to undo: `release` just changes two numbers. Do the cheap, easy-to-undo steps first and the hard-to-undo one, charging money, last.',
    },
    { kind: 'heading', text: 'Discount rules in order' },
    {
      kind: 'text',
      text: 'Offers interact, so their order changes the price. For Priya, the 10% sale and then the ₹150 coupon gives ₹3,356.30; the coupon first and then 10% off would give a different total. Neither order is "right". It’s a business decision, and the code must make it explicit.\n\nOur engine runs the rules in the order given, and each rule sees the total left by the ones before it and caps its discount at that total. No mix of offers can push a bill below zero.',
    },
    {
      kind: 'table',
      columns: ['Rule', 'Applies to', 'Priya’s cart'],
      rows: [
        ['10% off Kitchen (automatic)', 'The Kitchen lines only: ₹2,199 + ₹698 = ₹2,897', '-₹289.70, total now ₹3,506.30'],
        ['Coupon FLAT150', 'The whole total, if it’s at least ₹2,999', '-₹150, total now ₹3,356.30'],
      ],
    },
    {
      kind: 'text',
      text: 'Percentages create fractions of a paisa: 10% of ₹2,197.55 would be ₹219.755. `Money.percent` rounds down to a whole paisa, so the shop never gives away more than it promised. Like any money rule, it’s chosen once and written in one place.\n\nRemember: **discounts are a pipeline with a fixed order, and every rule works on what the previous rule left.**',
    },
    { kind: 'heading', text: 'Code' },
    {
      kind: 'text',
      text: 'We build it one type at a time, smallest first, starting with `Money` from [Entities, Value Objects and Immutability](lesson:entities-and-value-objects): `Money(long amountPaise, String currency)`, where every operation returns a new object. We keep the methods the store needs and add a few: `ofRupees` for prices, `percent` for discounts, `min`, `isPositive`, and a `toString` that prints rupees.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Money.java',
      caption: 'An immutable amount of money, stored as whole paise.',
      code: `import java.util.Objects;

public record Money(long amountPaise, String currency) {

    public Money {
        Objects.requireNonNull(currency, "currency");
        if (!currency.matches("[A-Z]{3}")) {
            throw new IllegalArgumentException("currency must be a 3-letter ISO 4217 code, got " + currency);
        }
    }

    /** A whole number of rupees, in INR. */
    public static Money ofRupees(long rupees) {
        return new Money(Math.multiplyExact(rupees, 100), "INR");
    }

    public static Money zero(String currency) {
        return new Money(0, currency);
    }

    public Money plus(Money other) {
        requireSameCurrency(other);
        return new Money(Math.addExact(amountPaise, other.amountPaise), currency);
    }

    public Money minus(Money other) {
        requireSameCurrency(other);
        return new Money(Math.subtractExact(amountPaise, other.amountPaise), currency);
    }

    public Money times(long factor) {
        return new Money(Math.multiplyExact(amountPaise, factor), currency);
    }

    /** percent% of this amount, rounded down to a whole paisa. */
    public Money percent(int percent) {
        return new Money(Math.floorDiv(Math.multiplyExact(amountPaise, percent), 100), currency);
    }

    public Money min(Money other) {
        return isGreaterThan(other) ? other : this;
    }

    public boolean isGreaterThan(Money other) {
        requireSameCurrency(other);
        return amountPaise > other.amountPaise;
    }

    public boolean isPositive() {
        return amountPaise > 0;
    }

    public boolean isNegative() {
        return amountPaise < 0;
    }

    /** ₹2,199 or ₹3,356.30: digits grouped as people read rupees (₹1,00,000 for a lakh). */
    @Override
    public String toString() {
        long abs = Math.abs(amountPaise);
        String digits = Long.toString(abs / 100);
        int cut = Math.max(0, digits.length() - 3);
        String grouped = digits.substring(cut);
        String rest = digits.substring(0, cut);
        while (!rest.isEmpty()) {
            cut = Math.max(0, rest.length() - 2);
            grouped = rest.substring(cut) + "," + grouped;
            rest = rest.substring(0, cut);
        }
        String symbol = currency.equals("INR") ? "₹" : currency + " ";
        String whole = (amountPaise < 0 ? "-" : "") + symbol + grouped;
        return abs % 100 == 0 ? whole : whole + "." + String.format("%02d", abs % 100);
    }

    private void requireSameCurrency(Money other) {
        if (!currency.equals(other.currency)) {
            throw new IllegalArgumentException("currency mismatch: " + currency + " vs " + other.currency);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'money.ts',
          code: `class Money {
  readonly #amountPaise: number;
  readonly #currency: string;

  constructor(amountPaise: number, currency: string) {
    if (!Number.isSafeInteger(amountPaise)) {
      throw new RangeError(\`amountPaise must be a safe whole number, got \${amountPaise}\`);
    }
    if (!/^[A-Z]{3}$/.test(currency)) {
      throw new RangeError(\`currency must be a 3-letter ISO 4217 code, got \${currency}\`);
    }
    this.#amountPaise = amountPaise;
    this.#currency = currency;
  }

  amountPaise(): number {
    return this.#amountPaise;
  }

  currency(): string {
    return this.#currency;
  }

  /** A whole number of rupees, in INR. */
  static ofRupees(rupees: number): Money {
    return new Money(rupees * 100, 'INR');
  }

  static zero(currency: string): Money {
    return new Money(0, currency);
  }

  plus(other: Money): Money {
    this.requireSameCurrency(other);
    return new Money(this.#amountPaise + other.#amountPaise, this.#currency);
  }

  minus(other: Money): Money {
    this.requireSameCurrency(other);
    return new Money(this.#amountPaise - other.#amountPaise, this.#currency);
  }

  times(factor: number): Money {
    return new Money(this.#amountPaise * factor, this.#currency);
  }

  /** percent% of this amount, rounded down to a whole paisa. */
  percent(percent: number): Money {
    return new Money(Math.floor((this.#amountPaise * percent) / 100), this.#currency);
  }

  min(other: Money): Money {
    return this.isGreaterThan(other) ? other : this;
  }

  isGreaterThan(other: Money): boolean {
    this.requireSameCurrency(other);
    return this.#amountPaise > other.#amountPaise;
  }

  isPositive(): boolean {
    return this.#amountPaise > 0;
  }

  isNegative(): boolean {
    return this.#amountPaise < 0;
  }

  /** ₹2,199 or ₹3,356.30: digits grouped as people read rupees (₹1,00,000 for a lakh). */
  toString(): string {
    const abs = Math.abs(this.#amountPaise);
    const digits = String(Math.floor(abs / 100));
    let cut = Math.max(0, digits.length - 3);
    let grouped = digits.slice(cut);
    let rest = digits.slice(0, cut);
    while (rest !== '') {
      cut = Math.max(0, rest.length - 2);
      grouped = \`\${rest.slice(cut)},\${grouped}\`;
      rest = rest.slice(0, cut);
    }
    const symbol = this.#currency === 'INR' ? '₹' : \`\${this.#currency} \`;
    const whole = \`\${this.#amountPaise < 0 ? '-' : ''}\${symbol}\${grouped}\`;
    return abs % 100 === 0 ? whole : \`\${whole}.\${String(abs % 100).padStart(2, '0')}\`;
  }

  private requireSameCurrency(other: Money): void {
    if (this.#currency !== other.#currency) {
      throw new RangeError(\`currency mismatch: \${this.#currency} vs \${other.#currency}\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Money.ofRupees(2199)` stores 2,19,900 paise. `percent` multiplies first and divides last, with `Math.floorDiv` so it always rounds down: 10% of 2,89,700 paise is exactly 28,970. `toString` drops ".00" and groups digits the usual way, so a lakh reads ₹1,00,000.\n\nA `Product` is a plain record. Its price is a `Money`, never a bare number.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Product.java',
      caption: 'Something the shop sells.',
      code: `public record Product(String sku, String name, String category, Money price) {
    public Product {
        Objects.requireNonNull(sku, "sku");
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(category, "category");
        if (!price.isPositive()) {
            throw new IllegalArgumentException("a price must be above zero, got " + price);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'product.ts',
          code: `class Product {
  readonly sku: string;
  readonly name: string;
  readonly category: string;
  readonly price: Money;

  constructor(sku: string, name: string, category: string, price: Money) {
    if (!price.isPositive()) {
      throw new RangeError(\`a price must be above zero, got \${price}\`);
    }
    this.sku = sku;
    this.name = name;
    this.category = category;
    this.price = price;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A cart line is a product and a quantity, and `lineTotal` multiplies them. In TypeScript, records become classes with `readonly` fields, so Java’s `item.product()` is `item.product` there.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CartItem.java',
      caption: 'One line of a cart.',
      code: `public record CartItem(Product product, int quantity) {
    public CartItem {
        Objects.requireNonNull(product, "product");
        if (quantity < 1) {
            throw new IllegalArgumentException("quantity must be at least 1, got " + quantity);
        }
    }

    public Money lineTotal() {
        return product.price().times(quantity);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cartItem.ts',
          code: `class CartItem {
  readonly product: Product;
  readonly quantity: number;

  constructor(product: Product, quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new RangeError(\`quantity must be a whole number of at least 1, got \${quantity}\`);
    }
    this.product = product;
    this.quantity = quantity;
  }

  lineTotal(): Money {
    return this.product.price.times(this.quantity);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The cart keeps one line per SKU in a `LinkedHashMap`, so lines stay in the order they were added. Adding a product that’s already there replaces its line with one holding the combined quantity: lines are records, so they’re replaced, never edited.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Cart.java',
      caption: 'What one customer plans to buy.',
      code: `import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class Cart {
    private final String customer;
    private final Map<String, CartItem> items = new LinkedHashMap<>();

    public Cart(String customer) {
        this.customer = Objects.requireNonNull(customer, "customer");
    }

    public void add(Product product, int quantity) {
        CartItem added = new CartItem(product, quantity);
        items.merge(product.sku(), added,
                (old, extra) -> new CartItem(old.product(), old.quantity() + extra.quantity()));
    }

    public void remove(String sku) {
        items.remove(sku);
    }

    public List<CartItem> getItems() {
        return List.copyOf(items.values());
    }

    public Money subtotal() {
        Money total = Money.zero("INR");
        for (CartItem item : items.values()) {
            total = total.plus(item.lineTotal());
        }
        return total;
    }

    public boolean isEmpty() {
        return items.isEmpty();
    }

    public void clear() {
        items.clear();
    }

    public String getCustomer() {
        return customer;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cart.ts',
          code: `class Cart {
  private readonly customer: string;
  private readonly items = new Map<string, CartItem>();

  constructor(customer: string) {
    this.customer = customer;
  }

  add(product: Product, quantity: number): void {
    const added = new CartItem(product, quantity);
    const old = this.items.get(product.sku);
    this.items.set(product.sku, old === undefined ? added : new CartItem(old.product, old.quantity + added.quantity));
  }

  remove(sku: string): void {
    this.items.delete(sku);
  }

  getItems(): readonly CartItem[] {
    return [...this.items.values()];
  }

  subtotal(): Money {
    let total = Money.zero('INR');
    for (const item of this.items.values()) {
      total = total.plus(item.lineTotal());
    }
    return total;
  }

  isEmpty(): boolean {
    return this.items.size === 0;
  }

  clear(): void {
    this.items.clear();
  }

  getCustomer(): string {
    return this.customer;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Map.merge` does "insert, or combine with what’s there" in one call. The new `CartItem` is built first, so a quantity of 0 or less is refused before the cart changes. `getItems` returns a copy, which is what the order will keep.\n\nNow the stock. It gets its own exception type, so the app can tell "sold out" apart from a bug and show a friendly message.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OutOfStockException.java',
      caption: 'Not enough stock to reserve.',
      code: `public class OutOfStockException extends RuntimeException {
    public OutOfStockException(String message) {
        super(message);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'outOfStockException.ts',
          code: `class OutOfStockException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OutOfStockException';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Inventory` is the part that stops two people buying the last cooker. Read `reserve` in two passes: the first loop only checks, the second only changes, which makes it all or nothing. In Java, `synchronized` lets only one thread at a time run any of these methods, so two checkouts can’t both see "1 available".',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Inventory.java',
      caption: 'Available and reserved stock, changed all or nothing.',
      code: `import java.util.HashMap;

public class Inventory {
    private final Map<String, Integer> available = new HashMap<>();
    private final Map<String, Integer> reserved = new HashMap<>();

    public synchronized void addStock(String sku, int quantity) {
        if (quantity < 1) {
            throw new IllegalArgumentException("quantity must be at least 1, got " + quantity);
        }
        available.merge(sku, quantity, Integer::sum);
    }

    public synchronized int getAvailable(String sku) {
        return available.getOrDefault(sku, 0);
    }

    /** All or nothing: every line is reserved, or none is and OutOfStockException is thrown. */
    public synchronized void reserve(List<CartItem> items) {
        for (CartItem item : items) {
            int have = available.getOrDefault(item.product().sku(), 0);
            if (have < item.quantity()) {
                throw new OutOfStockException(item.product().name() + ": wanted " + item.quantity()
                        + ", only " + have + " left");
            }
        }
        for (CartItem item : items) {
            available.merge(item.product().sku(), -item.quantity(), Integer::sum);
            reserved.merge(item.product().sku(), item.quantity(), Integer::sum);
        }
    }

    /** The payment went through: reserved stock is now sold. */
    public synchronized void commit(List<CartItem> items) {
        for (CartItem item : items) {
            reserved.merge(item.product().sku(), -item.quantity(), Integer::sum);
        }
    }

    /** The checkout failed: reserved stock goes back on sale. */
    public synchronized void release(List<CartItem> items) {
        for (CartItem item : items) {
            reserved.merge(item.product().sku(), -item.quantity(), Integer::sum);
            available.merge(item.product().sku(), item.quantity(), Integer::sum);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'inventory.ts',
          code: `// One JavaScript thread runs this code, so each method finishes before another starts.
class Inventory {
  private readonly available = new Map<string, number>();
  private readonly reserved = new Map<string, number>();

  addStock(sku: string, quantity: number): void {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new RangeError(\`quantity must be a whole number of at least 1, got \${quantity}\`);
    }
    this.available.set(sku, this.getAvailable(sku) + quantity);
  }

  getAvailable(sku: string): number {
    return this.available.get(sku) ?? 0;
  }

  /** All or nothing: every line is reserved, or none is and OutOfStockException is thrown. */
  reserve(items: readonly CartItem[]): void {
    for (const item of items) {
      const have = this.getAvailable(item.product.sku);
      if (have < item.quantity) {
        throw new OutOfStockException(\`\${item.product.name}: wanted \${item.quantity}, only \${have} left\`);
      }
    }
    for (const item of items) {
      this.change(this.available, item.product.sku, -item.quantity);
      this.change(this.reserved, item.product.sku, item.quantity);
    }
  }

  /** The payment went through: reserved stock is now sold. */
  commit(items: readonly CartItem[]): void {
    for (const item of items) {
      this.change(this.reserved, item.product.sku, -item.quantity);
    }
  }

  /** The checkout failed: reserved stock goes back on sale. */
  release(items: readonly CartItem[]): void {
    for (const item of items) {
      this.change(this.reserved, item.product.sku, -item.quantity);
      this.change(this.available, item.product.sku, item.quantity);
    }
  }

  private change(counts: Map<string, number>, sku: string, delta: number): void {
    counts.set(sku, (counts.get(sku) ?? 0) + delta);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Say a cart holds the cooker and a bedsheet, and only the cooker is sold out: the first loop throws before the bedsheet is touched, so no cart is ever half-reserved. Checking line by line is enough because a cart holds one line per SKU. TypeScript needs no `synchronized`, since one JavaScript thread runs each method to the end; the danger returns only if a method `await`s in the middle ([Concurrency Basics](lesson:concurrency-basics)).\n\nNext, the offers. A rule has a name for the bill and one method that says how much to take off.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DiscountRule.java',
      caption: 'One offer.',
      code: `public interface DiscountRule {
    String getName();

    /** How much to take off, given the cart and the total left by earlier rules. Never more than that total. */
    Money discount(Cart cart, Money totalSoFar);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'discountRule.ts',
          code: `interface DiscountRule {
  getName(): string;

  /** How much to take off, given the cart and the total left by earlier rules. Never more than that total. */
  discount(cart: Cart, totalSoFar: Money): Money;
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CategoryPercentOff.java',
      caption: 'A sale on one category.',
      code: `public class CategoryPercentOff implements DiscountRule {
    private final String category;
    private final int percent;

    public CategoryPercentOff(String category, int percent) {
        if (percent < 1 || percent > 100) {
            throw new IllegalArgumentException("percent must be 1 to 100, got " + percent);
        }
        this.category = Objects.requireNonNull(category, "category");
        this.percent = percent;
    }

    @Override
    public String getName() {
        return percent + "% off " + category;
    }

    @Override
    public Money discount(Cart cart, Money totalSoFar) {
        Money base = Money.zero(totalSoFar.currency());
        for (CartItem item : cart.getItems()) {
            if (item.product().category().equals(category)) {
                base = base.plus(item.lineTotal());
            }
        }
        return base.percent(percent).min(totalSoFar);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'categoryPercentOff.ts',
          code: `class CategoryPercentOff implements DiscountRule {
  private readonly category: string;
  private readonly percent: number;

  constructor(category: string, percent: number) {
    if (!Number.isInteger(percent) || percent < 1 || percent > 100) {
      throw new RangeError(\`percent must be a whole number from 1 to 100, got \${percent}\`);
    }
    this.category = category;
    this.percent = percent;
  }

  getName(): string {
    return \`\${this.percent}% off \${this.category}\`;
  }

  discount(cart: Cart, totalSoFar: Money): Money {
    let base = Money.zero(totalSoFar.currency());
    for (const item of cart.getItems()) {
      if (item.product.category === this.category) {
        base = base.plus(item.lineTotal());
      }
    }
    return base.percent(this.percent).min(totalSoFar);
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FlatOffAbove.java',
      caption: 'A coupon: a fixed amount off above a minimum.',
      code: `public class FlatOffAbove implements DiscountRule {
    private final String code;
    private final Money amount;
    private final Money minimum;

    public FlatOffAbove(String code, Money amount, Money minimum) {
        this.code = Objects.requireNonNull(code, "code");
        this.amount = Objects.requireNonNull(amount, "amount");
        this.minimum = Objects.requireNonNull(minimum, "minimum");
    }

    @Override
    public String getName() {
        return "Coupon " + code;
    }

    @Override
    public Money discount(Cart cart, Money totalSoFar) {
        return minimum.isGreaterThan(totalSoFar) ? Money.zero(totalSoFar.currency()) : amount.min(totalSoFar);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'flatOffAbove.ts',
          code: `class FlatOffAbove implements DiscountRule {
  private readonly code: string;
  private readonly amount: Money;
  private readonly minimum: Money;

  constructor(code: string, amount: Money, minimum: Money) {
    this.code = code;
    this.amount = amount;
    this.minimum = minimum;
  }

  getName(): string {
    return \`Coupon \${this.code}\`;
  }

  discount(cart: Cart, totalSoFar: Money): Money {
    return this.minimum.isGreaterThan(totalSoFar) ? Money.zero(totalSoFar.currency()) : this.amount.min(totalSoFar);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Two offers, two small classes, one shape. The sale looks only at its category’s lines. The coupon looks only at the total so far, so it must run after the sale if the shop wants the minimum checked on the discounted total. Both end with `min(totalSoFar)`, so neither can take off more than is left.\n\nThe bill shows each discount applied, so the engine records each one as a small record, and the whole bill as one more.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AppliedDiscount.java',
      caption: 'One line of savings on the bill.',
      code: `public record AppliedDiscount(String name, Money amount) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'appliedDiscount.ts',
          code: `class AppliedDiscount {
  readonly name: string;
  readonly amount: Money;

  constructor(name: string, amount: Money) {
    this.name = name;
    this.amount = amount;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PriceBreakdown.java',
      caption: 'The bill: subtotal, discounts, total.',
      code: `public record PriceBreakdown(Money subtotal, List<AppliedDiscount> discounts, Money total) {
    public PriceBreakdown {
        discounts = List.copyOf(discounts);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'priceBreakdown.ts',
          code: `class PriceBreakdown {
  readonly subtotal: Money;
  readonly discounts: readonly AppliedDiscount[];
  readonly total: Money;

  constructor(subtotal: Money, discounts: readonly AppliedDiscount[], total: Money) {
    this.subtotal = subtotal;
    this.discounts = [...discounts];
    this.total = total;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The engine is the pipeline from the table: start from the subtotal, let each rule take its cut from what’s left, and write down every cut. It also refuses a rule that breaks the interface’s promise, such as a negative discount.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PricingEngine.java',
      caption: 'Applies the rules in order.',
      code: `import java.util.ArrayList;

public class PricingEngine {
    public PriceBreakdown price(Cart cart, List<DiscountRule> rules) {
        Money subtotal = cart.subtotal();
        Money total = subtotal;
        List<AppliedDiscount> applied = new ArrayList<>();
        for (DiscountRule rule : rules) {
            Money off = rule.discount(cart, total);
            if (off.isNegative() || off.isGreaterThan(total)) {
                throw new IllegalStateException(rule.getName() + " returned an impossible discount: " + off);
            }
            if (off.isPositive()) {
                applied.add(new AppliedDiscount(rule.getName(), off));
                total = total.minus(off);
            }
        }
        return new PriceBreakdown(subtotal, applied, total);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'pricingEngine.ts',
          code: `class PricingEngine {
  price(cart: Cart, rules: readonly DiscountRule[]): PriceBreakdown {
    const subtotal = cart.subtotal();
    let total = subtotal;
    const applied: AppliedDiscount[] = [];
    for (const rule of rules) {
      const off = rule.discount(cart, total);
      if (off.isNegative() || off.isGreaterThan(total)) {
        throw new Error(\`\${rule.getName()} returned an impossible discount: \${off}\`);
      }
      if (off.isPositive()) {
        applied.push(new AppliedDiscount(rule.getName(), off));
        total = total.minus(off);
      }
    }
    return new PriceBreakdown(subtotal, applied, total);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'For Priya, the sale returns ₹289.70 off ₹3,796, and the coupon then sees ₹3,506.30 and returns ₹150. A rule that returns ₹0 leaves no line, so Imran’s bedsheet bill shows no discounts. The engine has no fields, so it’s safe to share between threads.\n\nNow the order and its states. In Java, the enum itself knows which moves are allowed. TypeScript unions can’t carry methods, so the same table becomes a function beside the type.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderStatus.java',
      caption: 'The states, and the allowed moves between them.',
      code: `public enum OrderStatus {
    CREATED, PAID, SHIPPED, DELIVERED, CANCELLED;

    public boolean canMoveTo(OrderStatus next) {
        return switch (this) {
            case CREATED -> next == PAID || next == CANCELLED;
            case PAID -> next == SHIPPED || next == CANCELLED;
            case SHIPPED -> next == DELIVERED;
            case DELIVERED, CANCELLED -> false;
        };
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderStatus.ts',
          code: `type OrderStatus = 'CREATED' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

function canMoveTo(from: OrderStatus, next: OrderStatus): boolean {
  const allowed: Record<OrderStatus, readonly OrderStatus[]> = {
    CREATED: ['PAID', 'CANCELLED'],
    PAID: ['SHIPPED', 'CANCELLED'],
    SHIPPED: ['DELIVERED'],
    DELIVERED: [],
    CANCELLED: [],
  };
  return allowed[from].includes(next);
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'A confirmed purchase that guards its own state.',
      code: `public class Order {
    private final String id;
    private final String customer;
    private final List<CartItem> items;
    private final PriceBreakdown price;
    private OrderStatus status = OrderStatus.CREATED;

    public Order(String id, String customer, List<CartItem> items, PriceBreakdown price) {
        if (items.isEmpty()) {
            throw new IllegalArgumentException("an order needs at least one item");
        }
        this.id = Objects.requireNonNull(id, "id");
        this.customer = Objects.requireNonNull(customer, "customer");
        this.items = List.copyOf(items);
        this.price = Objects.requireNonNull(price, "price");
    }

    public void moveTo(OrderStatus next) {
        if (!status.canMoveTo(next)) {
            throw new IllegalStateException("order " + id + " cannot go from " + status + " to " + next);
        }
        status = next;
    }

    public String getId() {
        return id;
    }

    public String getCustomer() {
        return customer;
    }

    public List<CartItem> getItems() {
        return items;
    }

    public PriceBreakdown getPrice() {
        return price;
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
  private readonly customer: string;
  private readonly items: readonly CartItem[];
  private readonly price: PriceBreakdown;
  private status: OrderStatus = 'CREATED';

  constructor(id: string, customer: string, items: readonly CartItem[], price: PriceBreakdown) {
    if (items.length === 0) {
      throw new RangeError('an order needs at least one item');
    }
    this.id = id;
    this.customer = customer;
    this.items = [...items];
    this.price = price;
  }

  moveTo(next: OrderStatus): void {
    if (!canMoveTo(this.status, next)) {
      throw new Error(\`order \${this.id} cannot go from \${this.status} to \${next}\`);
    }
    this.status = next;
  }

  getId(): string {
    return this.id;
  }

  getCustomer(): string {
    return this.customer;
  }

  getItems(): readonly CartItem[] {
    return this.items;
  }

  getPrice(): PriceBreakdown {
    return this.price;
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
      text: 'There’s no `setStatus`. The only way to change the status is `moveTo`, which asks the table first, so a warehouse bug that tries to cancel a shipped parcel fails loudly. The Java `switch` has no `default`, so a sixth status without decided moves won’t compile. The [State](lesson:state) pattern is the next step when each state needs its own behavior.\n\nNext, payments. The interface takes an idempotency key alongside the amount.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentGateway.java',
      caption: 'Charges money, once per key.',
      code: `public interface PaymentGateway {
    /** Charges the amount. A repeat call with the same key returns the first answer and charges nothing. */
    boolean charge(String idempotencyKey, Money amount);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paymentGateway.ts',
          code: `interface PaymentGateway {
  /** Charges the amount. A repeat call with the same key returns the first answer and charges nothing. */
  charge(idempotencyKey: string, amount: Money): boolean;
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FakePaymentGateway.java',
      caption: 'A payment provider for tests and the demo.',
      code: `public class FakePaymentGateway implements PaymentGateway {
    private final Map<String, Boolean> results = new HashMap<>();
    private boolean declineNextCharge;

    /** Makes the next new charge fail, the way a bank declines a card. */
    public synchronized void declineNext() {
        declineNextCharge = true;
    }

    @Override
    public synchronized boolean charge(String idempotencyKey, Money amount) {
        Boolean earlier = results.get(idempotencyKey);
        if (earlier != null) {
            return earlier;  // same request again: answer the same way, charge nothing
        }
        boolean approved = !declineNextCharge;
        declineNextCharge = false;
        results.put(idempotencyKey, approved);
        System.out.println("  payment " + idempotencyKey + " for " + amount + ": " + (approved ? "approved" : "declined"));
        return approved;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'fakePaymentGateway.ts',
          code: `class FakePaymentGateway implements PaymentGateway {
  private readonly results = new Map<string, boolean>();
  private declineNextCharge = false;

  /** Makes the next new charge fail, the way a bank declines a card. */
  declineNext(): void {
    this.declineNextCharge = true;
  }

  charge(idempotencyKey: string, amount: Money): boolean {
    const earlier = this.results.get(idempotencyKey);
    if (earlier !== undefined) {
      return earlier; // same request again: answer the same way, charge nothing
    }
    const approved = !this.declineNextCharge;
    this.declineNextCharge = false;
    this.results.set(idempotencyKey, approved);
    console.log(\`  payment \${idempotencyKey} for \${amount}: \${approved ? 'approved' : 'declined'}\`);
    return approved;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The fake remembers every key it has seen, like a careful real provider. If the network drops after an approval and the app sends the request again, the second call returns "approved" without charging twice. Stripe’s API documentation describes the same idea: with an idempotency key, "you can safely repeat the request without risk of creating a second object or performing the update twice."\n\nFinally, the facade: check, price, hold, create, charge, then commit or release. Checkouts run on many threads at once, so the order counter is an `AtomicInteger` and the maps are `ConcurrentHashMap`s.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CheckoutService.java',
      caption: 'The one door behind the Pay button.',
      code: `import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

public class CheckoutService {
    private final Inventory inventory;
    private final PricingEngine pricing;
    private final PaymentGateway payments;
    private final List<DiscountRule> automaticRules;
    private final Map<String, DiscountRule> coupons = new ConcurrentHashMap<>();
    private final Map<String, Order> orders = new ConcurrentHashMap<>();
    private final AtomicInteger nextOrderNumber = new AtomicInteger(1001);

    public CheckoutService(Inventory inventory, PricingEngine pricing, PaymentGateway payments,
                           List<DiscountRule> automaticRules) {
        this.inventory = Objects.requireNonNull(inventory, "inventory");
        this.pricing = Objects.requireNonNull(pricing, "pricing");
        this.payments = Objects.requireNonNull(payments, "payments");
        this.automaticRules = List.copyOf(automaticRules);
    }

    public void addCoupon(String code, DiscountRule rule) {
        coupons.put(code, Objects.requireNonNull(rule, "rule"));
    }

    /** couponCode may be null: no coupon. */
    public Order checkout(Cart cart, String couponCode) {
        // 1. Cheap checks, before anything changes.
        if (cart.isEmpty()) {
            throw new IllegalStateException("the cart is empty");
        }
        List<DiscountRule> rules = new ArrayList<>(automaticRules);
        if (couponCode != null) {
            DiscountRule coupon = coupons.get(couponCode);
            if (coupon == null) {
                throw new IllegalArgumentException("unknown coupon " + couponCode);
            }
            rules.add(coupon);
        }
        // 2. Price. 3. Hold the stock (throws OutOfStockException, and then nothing is held).
        PriceBreakdown price = pricing.price(cart, rules);
        List<CartItem> items = cart.getItems();
        inventory.reserve(items);
        // 4. Create the order. 5. Charge.
        Order order = new Order("OD-" + nextOrderNumber.getAndIncrement(), cart.getCustomer(), items, price);
        orders.put(order.getId(), order);
        boolean paid;
        try {
            paid = payments.charge(order.getId(), price.total());
        } catch (RuntimeException e) {
            inventory.release(items);
            order.moveTo(OrderStatus.CANCELLED);
            throw e;
        }
        // 6. Commit or release.
        if (paid) {
            inventory.commit(items);
            order.moveTo(OrderStatus.PAID);
            cart.clear();
        } else {
            inventory.release(items);
            order.moveTo(OrderStatus.CANCELLED);
        }
        return order;
    }

    public Optional<Order> findOrder(String id) {
        return Optional.ofNullable(orders.get(id));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'checkoutService.ts',
          code: `class CheckoutService {
  private readonly inventory: Inventory;
  private readonly pricing: PricingEngine;
  private readonly payments: PaymentGateway;
  private readonly automaticRules: readonly DiscountRule[];
  private readonly coupons = new Map<string, DiscountRule>();
  private readonly orders = new Map<string, Order>();
  private nextOrderNumber = 1001;

  constructor(inventory: Inventory, pricing: PricingEngine, payments: PaymentGateway,
              automaticRules: readonly DiscountRule[]) {
    this.inventory = inventory;
    this.pricing = pricing;
    this.payments = payments;
    this.automaticRules = [...automaticRules];
  }

  addCoupon(code: string, rule: DiscountRule): void {
    this.coupons.set(code, rule);
  }

  /** couponCode may be null: no coupon. */
  checkout(cart: Cart, couponCode: string | null): Order {
    // 1. Cheap checks, before anything changes.
    if (cart.isEmpty()) {
      throw new Error('the cart is empty');
    }
    const rules = [...this.automaticRules];
    if (couponCode !== null) {
      const coupon = this.coupons.get(couponCode);
      if (coupon === undefined) {
        throw new RangeError(\`unknown coupon \${couponCode}\`);
      }
      rules.push(coupon);
    }
    // 2. Price. 3. Hold the stock (throws OutOfStockException, and then nothing is held).
    const price = this.pricing.price(cart, rules);
    const items = cart.getItems();
    this.inventory.reserve(items);
    // 4. Create the order. 5. Charge.
    const order = new Order(\`OD-\${this.nextOrderNumber++}\`, cart.getCustomer(), items, price);
    this.orders.set(order.getId(), order);
    let paid: boolean;
    try {
      paid = this.payments.charge(order.getId(), price.total);
    } catch (e) {
      this.inventory.release(items);
      order.moveTo('CANCELLED');
      throw e;
    }
    // 6. Commit or release.
    if (paid) {
      this.inventory.commit(items);
      order.moveTo('PAID');
      cart.clear();
    } else {
      this.inventory.release(items);
      order.moveTo('CANCELLED');
    }
    return order;
  }

  findOrder(id: string): Order | null {
    return this.orders.get(id) ?? null;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The method reads like a careful cashier’s checklist. Before step 3, nothing has changed, so there’s nothing to undo. After step 3, every path ends in `commit` or `release`, even when the payment call itself throws. That `try`/`catch` matters: without it, a network error during payment would leave the cooker reserved forever, unsellable and unsold. The cart is cleared only after a successful payment.\n\nNow the demo: the Saturday sale from the opening, with Priya, Imran and one cooker.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'One cooker, two shoppers, one declined card.',
      code: `public class Main {
    public static void main(String[] args) {
        Product cooker = new Product("COOKER-5L", "Pressure cooker 5 L", "Kitchen", Money.ofRupees(2199));
        Product bottle = new Product("BOTTLE-1L", "Steel bottle 1 L", "Kitchen", Money.ofRupees(349));
        Product bedsheet = new Product("BEDSHEET-D", "Cotton bedsheet", "Home", Money.ofRupees(899));

        Inventory inventory = new Inventory();
        inventory.addStock(cooker.sku(), 1);
        inventory.addStock(bottle.sku(), 10);
        inventory.addStock(bedsheet.sku(), 5);

        FakePaymentGateway gateway = new FakePaymentGateway();
        CheckoutService checkout = new CheckoutService(inventory, new PricingEngine(), gateway,
                List.of(new CategoryPercentOff("Kitchen", 10)));
        checkout.addCoupon("FLAT150", new FlatOffAbove("FLAT150", Money.ofRupees(150), Money.ofRupees(2999)));

        Cart priya = new Cart("Priya");
        priya.add(cooker, 1);
        priya.add(bottle, 1);
        priya.add(bottle, 1);
        priya.add(bedsheet, 1);
        Cart imran = new Cart("Imran");
        imran.add(cooker, 1);

        Order first = checkout.checkout(priya, "FLAT150");
        printBill(first);

        try {
            checkout.checkout(imran, null);
        } catch (OutOfStockException e) {
            System.out.println("Imran: " + e.getMessage());
        }

        imran.remove(cooker.sku());
        imran.add(bedsheet, 1);
        gateway.declineNext();
        Order second = checkout.checkout(imran, null);
        System.out.println(second.getId() + " for " + second.getCustomer() + ": " + second.getStatus()
                + ", cart still has " + imran.getItems().size() + " item");

        System.out.println("Stock left: cooker " + inventory.getAvailable(cooker.sku())
                + ", bottles " + inventory.getAvailable(bottle.sku())
                + ", bedsheets " + inventory.getAvailable(bedsheet.sku()));

        first.moveTo(OrderStatus.SHIPPED);
        try {
            first.moveTo(OrderStatus.CANCELLED);
        } catch (IllegalStateException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
        System.out.println(first.getId() + " is " + first.getStatus());
    }

    private static void printBill(Order order) {
        System.out.println(order.getId() + " for " + order.getCustomer() + ": " + order.getStatus());
        for (CartItem item : order.getItems()) {
            System.out.println("  " + item.product().name() + " x " + item.quantity() + ": " + item.lineTotal());
        }
        System.out.println("  Subtotal: " + order.getPrice().subtotal());
        for (AppliedDiscount discount : order.getPrice().discounts()) {
            System.out.println("  " + discount.name() + ": -" + discount.amount());
        }
        System.out.println("  Total: " + order.getPrice().total());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function printBill(order: Order): void {
  console.log(\`\${order.getId()} for \${order.getCustomer()}: \${order.getStatus()}\`);
  for (const item of order.getItems()) {
    console.log(\`  \${item.product.name} x \${item.quantity}: \${item.lineTotal()}\`);
  }
  console.log(\`  Subtotal: \${order.getPrice().subtotal}\`);
  for (const discount of order.getPrice().discounts) {
    console.log(\`  \${discount.name}: -\${discount.amount}\`);
  }
  console.log(\`  Total: \${order.getPrice().total}\`);
}

const cooker = new Product('COOKER-5L', 'Pressure cooker 5 L', 'Kitchen', Money.ofRupees(2199));
const bottle = new Product('BOTTLE-1L', 'Steel bottle 1 L', 'Kitchen', Money.ofRupees(349));
const bedsheet = new Product('BEDSHEET-D', 'Cotton bedsheet', 'Home', Money.ofRupees(899));

const inventory = new Inventory();
inventory.addStock(cooker.sku, 1);
inventory.addStock(bottle.sku, 10);
inventory.addStock(bedsheet.sku, 5);

const gateway = new FakePaymentGateway();
const checkout = new CheckoutService(inventory, new PricingEngine(), gateway, [new CategoryPercentOff('Kitchen', 10)]);
checkout.addCoupon('FLAT150', new FlatOffAbove('FLAT150', Money.ofRupees(150), Money.ofRupees(2999)));

const priya = new Cart('Priya');
priya.add(cooker, 1);
priya.add(bottle, 1);
priya.add(bottle, 1);
priya.add(bedsheet, 1);
const imran = new Cart('Imran');
imran.add(cooker, 1);

const first = checkout.checkout(priya, 'FLAT150');
printBill(first);

try {
  checkout.checkout(imran, null);
} catch (e) {
  if (!(e instanceof OutOfStockException)) {
    throw e;
  }
  console.log(\`Imran: \${e.message}\`);
}

imran.remove(cooker.sku);
imran.add(bedsheet, 1);
gateway.declineNext();
const second = checkout.checkout(imran, null);
console.log(\`\${second.getId()} for \${second.getCustomer()}: \${second.getStatus()}, cart still has \${imran.getItems().length} item\`);

console.log(\`Stock left: cooker \${inventory.getAvailable(cooker.sku)}, bottles \${inventory.getAvailable(bottle.sku)}, bedsheets \${inventory.getAvailable(bedsheet.sku)}\`);

first.moveTo('SHIPPED');
try {
  first.moveTo('CANCELLED');
} catch (e) {
  console.log(\`Rejected: \${e instanceof Error ? e.message : String(e)}\`);
}
console.log(\`\${first.getId()} is \${first.getStatus()}\`);`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Output (the same from the Java and TypeScript versions).',
      code: `  payment OD-1001 for ₹3,356.30: approved
OD-1001 for Priya: PAID
  Pressure cooker 5 L x 1: ₹2,199
  Steel bottle 1 L x 2: ₹698
  Cotton bedsheet x 1: ₹899
  Subtotal: ₹3,796
  10% off Kitchen: -₹289.70
  Coupon FLAT150: -₹150
  Total: ₹3,356.30
Imran: Pressure cooker 5 L: wanted 1, only 0 left
  payment OD-1002 for ₹899: declined
OD-1002 for Imran: CANCELLED, cart still has 1 item
Stock left: cooker 0, bottles 8, bedsheets 4
Rejected: order OD-1001 cannot go from SHIPPED to CANCELLED
OD-1001 is SHIPPED`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Priya added the bottle twice, and the cart merged it into one line of 2. Her bill matches the diagram to the paisa. Imran’s first try failed at the stock check, before any payment line printed: no money was ever asked for. His second try was declined, and the bedsheet went straight back on sale, which is why the stock shows 4 bedsheets, not 3. Finally, the shipped order refused to be cancelled.\n\n**The cooker was sold once, the coupon applied once, and no failure left stock or money stuck in between.**',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      columns: ['Decision', 'Principle or pattern', 'Why'],
      rows: [
        ['One `checkout` in front of four subsystems', '[Facade](lesson:facade)', 'The order of steps lives in one place.'],
        ['Each offer is a `DiscountRule`', '[Strategy](lesson:strategy); [Open/Closed](lesson:open-closed)', 'A new offer is a new class.'],
        ['Rules run in a fixed order', 'A pipeline, close to [Chain of Responsibility](lesson:chain-of-responsibility)', 'Offer order is a visible business decision.'],
        ['Reserve before charging', 'Cheap, reversible steps first', 'No overselling, no refunds for stock problems.'],
        ['A table of allowed status moves', 'State machine ([State Diagrams](lesson:state-diagrams))', 'No accidental cancel after shipping.'],
        ['Money in paise', '[Value object](lesson:entities-and-value-objects)', 'Exact sums, one rounding rule.'],
        ['Orders copy lines and bill', 'Snapshot at purchase', 'Later price changes never alter it.'],
        ['Order id as idempotency key', 'Safe retries', 'A repeat never charges twice.'],
      ],
    },
    {
      kind: 'text',
      text: 'Two alternatives are worth knowing. Putting the stock count on `Product` is simpler, but then every checkout locks the record that every product page reads. Skipping reservations and checking stock at payment time works until two payments for the last item finish together. Reserving first turns "who gets the last cooker?" into one quick, locked step that only one checkout can win.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'Priya’s and Imran’s `reserve` calls run one at a time: whoever gets the lock first takes the cooker. One lock for the whole inventory makes every checkout wait for every other. A lock per SKU lets unrelated products sell in parallel, but then a cart must lock its SKUs in a fixed order, such as sorted by SKU, or two carts could deadlock ([Locks, Semaphores and Deadlocks](lesson:locks-and-synchronization)).\n\nIn a real shop, stock lives in a database, and the same idea becomes one conditional update, such as "subtract 1 where available is at least 1", inside a transaction ([Transactions and ACID](lesson:system-design/transactions-and-acid)).',
    },
    {
      kind: 'text',
      text: 'Payments add a harder case. The payment call can time out after the bank has actually taken the money. Our code then releases the stock and cancels the order, but Priya has been charged. The safe answer treats a timeout as "unknown", not "declined": keep the reservation, ask the provider for the payment’s status, and only then commit or release. Repeating the request with the same idempotency key is one way to ask, because Stripe’s documentation says such retries return the saved response of the first request.',
    },
    {
      kind: 'table',
      columns: ['Edge case', 'What the design does'],
      rows: [
        ['Two shoppers want the last item', 'The `synchronized` `reserve` lets only one win; the other gets `OutOfStockException` before paying.'],
        ['One item in the cart is out of stock', 'Nothing is reserved at all.'],
        ['Payment declined', 'Stock released, order `CANCELLED`, cart kept for another try.'],
        ['Payment call throws', 'Stock released, order cancelled, error passed up. (A timeout really needs a status check: see above.)'],
        ['Unknown coupon or empty cart', 'Refused before any stock is held.'],
        ['Discounts larger than the bill', 'Each rule is capped at the remaining total; the engine refuses a rule that breaks that promise.'],
      ],
    },
    {
      kind: 'think',
      question: 'A shopper reaches the payment page, then closes the app without paying. In our design, what happens to the cooker they reserved?',
      answer: 'Nothing, and that’s a problem. In the demo, checkout finishes in one call, so a reservation always ends in commit or release. In a real app, payment can take minutes on a bank page or in a UPI app. If the shopper walks away, the stock stays reserved forever. The fix is an expiry time on each reservation, say 10 minutes, and a background job that releases expired ones. The order moves from `CREATED` to `CANCELLED`, which the state machine already allows.',
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**Reservations that expire.** Store the reservation time with each `CREATED` order. A scheduled job ([Task Scheduler](lesson:project-task-scheduler)) releases the stock of orders still `CREATED` after 10 minutes and cancels them.',
        '**Refunds.** Add `refund(idempotencyKey, amount)` to `PaymentGateway`. Cancelling a `PAID` order calls it before `moveTo(CANCELLED)` and puts the stock back with `Inventory.addStock`.',
        '**Buy 2, get 1 free.** A new `DiscountRule` that returns the price of every third matching item. Nothing else changes.',
        '**Delivery charges.** Free above ₹499, otherwise ₹40: a `DeliveryFeeRule` step after the discounts, and a delivery line in `PriceBreakdown`.',
        '**Tell the customer.** Each status change publishes an event such as `ORDER_SHIPPED`, and the [Notification System](lesson:project-notification-system) sends the WhatsApp message.',
      ],
    },
    {
      kind: 'text',
      text: '`Cart`, `PricingEngine` and the state table survive all five extensions. **Keep each job in its own class, and let one facade know the order of the steps.**',
    },
  ],
  takeaways: [
    'One facade knows the order of checkout: check, price, hold stock, create the order, charge, then commit or release.',
    'Reserve stock before taking money, all or nothing, and release it on every failure, including a payment call that throws.',
    'Make each offer a `DiscountRule` and run the rules in a fixed order on the running total, each capped at what’s left.',
    'Guard the order life cycle with a table of allowed moves.',
    'Keep money as paise in a `Money` value object, snapshot the price into the order, and use the order id as the idempotency key.',
  ],
  explainIt:
    '`Inventory` holds available and reserved counts per SKU, and a `Cart` keeps one line per product. A `CheckoutService` facade is the only entry point: it validates the cart and coupon, prices the cart with a `PricingEngine`, reserves all items or none, creates an `Order` in `CREATED`, and charges a `PaymentGateway` with the order id as the idempotency key. On success it commits the stock and moves the order to `PAID`; on a decline or an exception it releases the stock and cancels. Discounts are `DiscountRule` strategies applied in a fixed order, each capped so the bill never goes negative. Order states follow a transition table. At scale I’d lock per SKU in a fixed order or use a conditional database update, and expire abandoned reservations.',
  references: [
    {
      title: 'Idempotent requests',
      url: 'https://docs.stripe.com/api/idempotent_requests',
      source: 'Stripe API Reference',
      note: 'How a real payment API uses idempotency keys so that retries never charge twice. Short and practical.',
    },
    {
      title: 'Money',
      url: 'https://martinfowler.com/eaaCatalog/money.html',
      source: 'Martin Fowler, Patterns of Enterprise Application Architecture',
      note: 'The Money pattern behind this project’s `Money` value object.',
    },
    {
      title: 'Facade',
      url: 'https://refactoring.guru/design-patterns/facade',
      source: 'Refactoring.Guru',
      note: 'The pattern behind `CheckoutService`, with diagrams and examples.',
    },
    {
      title: 'Strategy',
      url: 'https://refactoring.guru/design-patterns/strategy',
      source: 'Refactoring.Guru',
      note: 'The pattern behind `DiscountRule`.',
    },
  ],
});
