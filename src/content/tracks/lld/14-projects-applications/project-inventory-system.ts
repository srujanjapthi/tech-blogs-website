import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: where stock lives ---------- */

const aWarehouse: DiagramNode = {
  id: 'warehouse',
  label: 'Warehouse',
  kind: 'class',
  x: 132,
  y: 95,
  members: ['- id: String', '- name: String', '- levels: Map<String, StockLevel>', '---', '+ level(sku: String): StockLevel'],
  info: '**Warehouse**: one building that holds stock, such as BLR-1 in Bengaluru. It keeps one `StockLevel` per SKU it has ever stocked.',
};

const aLevel: DiagramNode = {
  id: 'level',
  label: 'StockLevel',
  kind: 'class',
  x: 420,
  y: 125,
  hidden: true,
  members: [
    '- sku: String',
    '- onHand: int',
    '- reserved: int',
    '---',
    '+ getAvailable(): int',
    '~ receive(qty: int)',
    '~ reserve(qty: int)',
    '~ release(qty: int)',
    '~ ship(qty: int)',
    '~ adjust(delta: int)',
    '~ transferOut(qty: int)',
  ],
  info: '**StockLevel**: the counts for one SKU in one warehouse. Units on the shelf, units promised to orders, and what is left to sell.',
};

const aProduct: DiagramNode = {
  id: 'product',
  label: 'Product',
  kind: 'class',
  stereotype: 'record',
  x: 680,
  y: 90,
  hidden: true,
  members: ['- sku: String', '- name: String', '- reorderLevel: int'],
  info: '**Product**: one thing the shop stocks, with the level at which someone should order more.',
};

const aLedger: DiagramNode = {
  id: 'ledger',
  label: 'StockLedger',
  kind: 'class',
  x: 165,
  y: 400,
  hidden: true,
  members: ['- movements: List<StockMovement>', '---', '~ append(...): StockMovement', '+ historyFor(wh, sku): List<StockMovement>'],
  info: '**StockLedger**: the append-only list of every stock movement, in the order they happened. Nothing in it is ever edited or deleted.',
};

const aMovement: DiagramNode = {
  id: 'movement',
  label: 'StockMovement',
  kind: 'class',
  stereotype: 'record',
  x: 470,
  y: 400,
  hidden: true,
  members: [
    '- sequence: long',
    '- at: Instant',
    '- type: MovementType',
    '- warehouseId: String',
    '- sku: String',
    '- quantity: int',
    '- reference: String',
    '- onHandAfter: int',
    '- reservedAfter: int',
  ],
  info: '**StockMovement**: one line of the audit trail. What happened, to which SKU in which warehouse, why (the reference), and the counts right after it.',
};

const aType: DiagramNode = {
  id: 'type',
  label: 'MovementType',
  kind: 'class',
  stereotype: 'enum',
  x: 690,
  y: 400,
  hidden: true,
  members: ['RECEIVE', 'RESERVE', 'RELEASE', 'SHIP', 'ADJUST', 'TRANSFER_OUT', 'TRANSFER_IN'],
  info: '**MovementType**: the seven things that can happen to stock. Every change to a count is exactly one of them.',
};

/* ---------- Diagram 2: the service and its helpers ---------- */

const bService: DiagramNode = {
  id: 'service',
  label: 'InventoryService',
  kind: 'class',
  x: 340,
  y: 140,
  members: [
    '- products: Map<String, Product>',
    '- warehouses: Map<String, Warehouse>',
    '- ledger: StockLedger',
    '---',
    '+ receive(wh, sku, qty, ref)',
    '+ reserve(...): Reservation',
    '+ ship(reservationId)',
    '+ release(reservationId)',
    '+ expireDue(): int',
    '+ adjust(wh, sku, delta, reason)',
    '+ transfer(from, to, sku, qty): String',
  ],
  info: '**InventoryService**: the only door to stock. It keeps the products, the warehouses and the ledger. Every change goes through one of its methods, and every method writes a movement.',
};

const bClock: DiagramNode = {
  id: 'clock',
  label: 'Clock',
  kind: 'class',
  stereotype: 'interface',
  x: 72,
  y: 140,
  hidden: true,
  members: ['+ now(): Instant'],
  info: '**Clock**: where the service gets the time. Expiry and movement times both come from it, and the demo moves it by hand.',
};

const bReservation: DiagramNode = {
  id: 'reservation',
  label: 'Reservation',
  kind: 'class',
  x: 150,
  y: 420,
  hidden: true,
  members: [
    '- id: String',
    '- orderId: String',
    '- warehouseId: String',
    '- lines: Map<String, Integer>',
    '- expiresAt: Instant',
    '- status: ReservationStatus',
    '---',
    '+ isExpired(now: Instant): boolean',
  ],
  info: '**Reservation**: units promised to one order in one warehouse, until a deadline. It ends shipped, released or expired.',
};

const bStatus: DiagramNode = {
  id: 'status',
  label: 'ReservationStatus',
  kind: 'class',
  stereotype: 'enum',
  x: 420,
  y: 420,
  hidden: true,
  members: ['ACTIVE', 'SHIPPED', 'RELEASED', 'EXPIRED'],
  info: '**ReservationStatus**: where a reservation is in its short life. Only `ACTIVE` can move; the other three are final.',
};

const bListener: DiagramNode = {
  id: 'listener',
  label: 'StockListener',
  kind: 'class',
  stereotype: 'interface',
  x: 678,
  y: 140,
  hidden: true,
  members: ['+ onLowStock(a: LowStockAlert)'],
  info: '**StockListener**: anyone who wants to hear when a SKU runs low: a buyer’s dashboard, a WhatsApp message to the warehouse manager, an automatic purchase order.',
};

const bAlert: DiagramNode = {
  id: 'alert',
  label: 'LowStockAlert',
  kind: 'class',
  stereotype: 'record',
  x: 678,
  y: 420,
  hidden: true,
  members: ['- warehouseId: String', '- sku: String', '- available: int', '- reorderLevel: int'],
  info: '**LowStockAlert**: the news itself: which SKU, where, how many are left, and the level it fell to.',
};

/* ---------- Diagram 3: the life of a reservation ---------- */

const sActive: DiagramNode = { id: 'active', label: 'ACTIVE', kind: 'generic', x: 120, y: 200, info: 'The units are promised to the order and nobody else can reserve them. A deadline is running.' };
const sShipped: DiagramNode = { id: 'shipped', label: 'SHIPPED', kind: 'generic', x: 520, y: 70, info: 'The parcel left the warehouse. The units are gone from the shelf and from the reserved count. Final.' };
const sReleased: DiagramNode = { id: 'released', label: 'RELEASED', kind: 'generic', x: 560, y: 200, info: 'The order was cancelled or its payment failed, so the units went back on sale. Final.' };
const sExpired: DiagramNode = { id: 'expired', label: 'EXPIRED', kind: 'generic', x: 520, y: 330, info: 'Nobody shipped or released it before the deadline, so the service released the units itself. Final.' };

/* ---------- Diagrams 4 and 5: shared runtime objects ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'checkout, jobs',
  kind: 'generic',
  x: 85,
  y: 210,
  w: 140,
  info: 'The shop’s checkout and the scheduled job that sweeps old reservations. Both only ever call the service.',
};

const rService: DiagramNode = {
  id: 'service',
  label: 'inv: InventoryService',
  kind: 'object',
  x: 330,
  y: 210,
  w: 210,
  info: 'The inventory service for the shop. It runs one change at a time and writes a movement for each one.',
};

const rClock: DiagramNode = {
  id: 'clock',
  label: 'clock: ManualClock',
  kind: 'object',
  x: 330,
  y: 60,
  w: 190,
  info: 'The service’s clock. In the demo it’s moved by hand to the minute each part of the story needs.',
};

const rLevel: DiagramNode = {
  id: 'level',
  label: 'cooker @ BLR-1',
  sublabel: 'StockLevel',
  kind: 'object',
  x: 650,
  y: 60,
  w: 190,
  info: 'The counts for the 5-liter pressure cooker in the Bengaluru warehouse.',
};

const rLedger: DiagramNode = {
  id: 'ledger',
  label: 'ledger: StockLedger',
  kind: 'object',
  x: 650,
  y: 210,
  w: 190,
  info: 'The audit trail. Each change adds one line; nothing is ever rubbed out.',
};

const rListener: DiagramNode = {
  id: 'listener',
  label: 'lakshmi: StockListener',
  kind: 'object',
  x: 650,
  y: 360,
  w: 220,
  info: 'A listener that sends Lakshmi, the warehouse manager, a message when a SKU runs low.',
};

/* ---------- Diagram 6: the last two cookers ---------- */

const cA: DiagramNode = {
  id: 'a',
  label: 'Your code',
  sublabel: 'order OD-1003',
  kind: 'generic',
  x: 90,
  y: 100,
  w: 140,
  info: 'The checkout thread for Arjun’s order OD-1003: two pressure cookers.',
};

const cB: DiagramNode = {
  id: 'b',
  label: 'Your code',
  sublabel: 'order OD-1004',
  kind: 'generic',
  x: 90,
  y: 320,
  w: 140,
  info: 'The checkout thread for Fatima’s order OD-1004, also two pressure cookers, started in the same instant.',
};

const cService: DiagramNode = { ...rService, x: 360, y: 210, info: 'The inventory service. Its lock lets one change run at a time, so the two orders take turns.' };
const cLevel: DiagramNode = { ...rLevel, x: 660, y: 100, info: 'The cooker counts in BLR-1. Two on the shelf, none promised: the last two units.' };
const cLedger: DiagramNode = { ...rLedger, x: 660, y: 320 };

/* ---------- Diagram 7: a transfer ---------- */

const tCode: DiagramNode = { ...rCode, sublabel: 'warehouse app', info: 'The warehouse app, where Lakshmi sends one cooker to the Pune warehouse.' };
const tBlr: DiagramNode = { ...rLevel, info: 'The cooker counts in BLR-1, the warehouse sending the unit.' };
const tPun: DiagramNode = {
  id: 'pun',
  label: 'cooker @ PUN-1',
  sublabel: 'StockLevel',
  kind: 'object',
  x: 330,
  y: 60,
  w: 190,
  info: 'The cooker counts in PUN-1, the Pune warehouse. It has none yet.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Monday, 9 am. Lakshmi runs the shop’s Bengaluru warehouse. The screen says there are 3 pressure cookers. The shelf has 2. Over the weekend, either a cooker went missing or a number went wrong. Nobody can say which, because the system keeps only today’s count.\n\nThere’s more. A checkout from Saturday still holds a cooker for a shopper who closed the app. And the cookers ran low on Sunday, but nobody ordered more, because nothing told anyone.',
    },
    {
      kind: 'text',
      text: 'In the [Online Store](lesson:project-online-store), stock was two numbers per SKU, available and reserved, in one place. That stopped two shoppers buying the last cooker. A real inventory system must also say where each unit went, which promises are stale, which warehouse has stock, and who should hear that a SKU is running low. Let’s design that.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The kirana store’s stock register',
      text: 'Think of a careful kirana store owner with a stock register. Every delivery gets a line: "Mon, 20 packets of biscuits, from the distributor". So does every sale, every packet kept aside for a regular customer, and every burst packet thrown away. No line is ever rubbed out. If the shelf and the register disagree, the owner reads back through the lines to find when it went wrong. When a shelf runs low, they note it down to reorder.',
    },
    {
      kind: 'table',
      columns: ['In the stock register', 'In the design'],
      rows: [
        ['One shop or godown', '`Warehouse`'],
        ['The count of one item in it', '`StockLevel`: on hand, reserved, available'],
        ['One line in the register', '`StockMovement`'],
        ['The register itself, never erased', '`StockLedger`'],
        ['A packet kept aside for a customer until evening', '`Reservation` with an expiry time'],
        ['The "reorder soon" note', '`LowStockAlert`, sent to every `StockListener`'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'SKU', meaning: 'Stock keeping unit: the shop’s code for one product, such as `COOKER-5L`.' },
        { term: 'On hand', meaning: 'Units physically in the warehouse right now.' },
        { term: 'Reserved', meaning: 'Units on the shelf that are promised to orders and not yet shipped.' },
        { term: 'Available', meaning: 'On hand minus reserved: what can still be promised to a new order.' },
        { term: 'Stock movement', meaning: 'One recorded change to stock, such as a delivery received or an order shipped.' },
        { term: 'Reorder level', meaning: 'The available count at which someone should order more of a SKU.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'text',
      text: '"Design an inventory system" could mean a whole company’s supply chain. Ask questions until it fits in an hour.',
    },
    {
      kind: 'table',
      columns: ['Question', 'Answer for this design'],
      rows: [
        ['What changes stock?', 'Deliveries, reservations, releases, shipments, adjustments after a count, and transfers between warehouses.'],
        ['Do we need history?', 'Yes. Every change is recorded in order, with the counts after it, and never edited.'],
        ['How long does a reservation last?', 'Until a deadline, such as 15 minutes. Then the units go back on sale by themselves.'],
        ['Two orders want the last units?', 'Exactly one gets them. The other hears "out of stock".'],
        ['Who hears about low stock?', 'Anyone who subscribes: one message when a SKU falls to its reorder level, not one per order.'],
        ['One warehouse or many?', 'Many, each with its own counts. A transfer moves units between two.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** products, warehouses, stock levels, the movement history, reservations that expire, low-stock alerts, transfers.',
        '**Out of scope:** pricing, payment and carts (the online store’s job), choosing which warehouse ships an order, purchase orders, and batches with expiry dates. The Extensions section shows where some of them fit.',
      ],
    },
    {
      kind: 'text',
      text: 'The answer that shapes everything: **a count is never just changed. Every change is a movement, written down, and the count follows from the movements.**',
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'table',
      columns: ['Entity', 'Responsibility'],
      rows: [
        ['`Product` (record)', 'SKU, name and reorder level.'],
        ['`Warehouse`', 'One building, with a `StockLevel` per SKU.'],
        ['`StockLevel`', 'On hand and reserved for one SKU in one warehouse.'],
        ['`StockMovement` (record), `MovementType`', 'One line of history and its kind.'],
        ['`StockLedger`', 'The append-only list of movements.'],
        ['`Reservation`, `ReservationStatus`', 'Units promised to one order until a deadline.'],
        ['`StockListener`, `LowStockAlert`', 'Who hears about low stock, and what they hear.'],
        ['`Clock`', 'The current time, which tests can control.'],
        ['`InventoryService`', 'The single entry point: runs each change, writes its movement, sends alerts.'],
      ],
    },
    {
      kind: 'text',
      text: 'How does this line up with the online store? Its `available` count is our available, on hand minus reserved. Its `reserve`, `commit` and `release` are our `reserve`, `ship` and `release`. The store’s `Inventory` could hand its work to this service; checkout would just keep the reservation id that `reserve` returns.',
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'text',
      text: 'First, where stock lives and how its history is kept. A filled diamond means the whole owns the part; a plain arrow means one class refers to another. `~` marks package-private methods: only classes in the same package, here the service, may call them.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Where stock lives',
        width: 800,
        height: 520,
        nodes: [aWarehouse, aLevel, aProduct, aLedger, aMovement, aType],
        edges: [
          { id: 'w-l', from: 'warehouse', to: 'level', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'l-p', from: 'level', to: 'product', relation: 'association', toLabel: '1', hidden: true },
          { id: 'g-m', from: 'ledger', to: 'movement', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'm-t', from: 'movement', to: 'type', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'A warehouse',
            caption: 'A `Warehouse` is one building, such as BLR-1 in Bengaluru. It keeps its counts in a map from SKU to `StockLevel`, and `level` finds or creates the one for a SKU.',
            focus: ['warehouse'],
          },
          {
            title: 'One count per SKU',
            caption: 'Each `StockLevel` belongs to exactly one warehouse, so it’s composition. A new warehouse has no levels yet: `0..*`. The cooker in BLR-1 and the cooker in PUN-1 are two different levels.',
            show: ['level', 'w-l'],
            focus: ['warehouse', 'level'],
            activeEdges: ['w-l'],
          },
          {
            title: 'Two numbers stored, one worked out',
            caption: 'A level stores on hand and reserved. Available isn’t stored: `getAvailable` works it out, so the three numbers can never disagree. The methods that change the counts are package-private.',
            focus: ['level'],
            inspect: [{ label: 'cooker @ BLR-1', content: 'onHand    = 6   (on the shelf)\nreserved  = 2   (promised to OD-1001)\navailable = 4   (6 - 2, worked out)', language: 'text' }],
          },
          {
            title: 'Which product',
            caption: 'Each level is for one product, named by its SKU. The `Product` record, which the service keeps, carries the name and the reorder level: for the cooker, 2.',
            show: ['product', 'l-p'],
            focus: ['level', 'product'],
            activeEdges: ['l-p'],
          },
          {
            title: 'The register',
            caption: 'The `StockLedger` is the stock register. It can add a movement and list the history of one SKU in one warehouse. It has no method to change or delete one.',
            show: ['ledger'],
            focus: ['ledger'],
          },
          {
            title: 'One line per change',
            caption: 'The ledger owns its movements. Each `StockMovement` records when, what, where, how many, why, and the counts right after it, like the balance column in a bank passbook.',
            show: ['movement', 'g-m'],
            focus: ['ledger', 'movement'],
            activeEdges: ['g-m'],
            inspect: [{ label: 'movement #6', content: 'at        = 10:10\ntype      = SHIP\nwhere     = BLR-1, COOKER-5L\nquantity  = 2\nreference = OD-1001\nafter     = on hand 4, reserved 0', language: 'text' }],
          },
          {
            title: 'Seven kinds of change',
            caption: 'A `MovementType` names each kind of change. A transfer writes two movements: `TRANSFER_OUT` at one warehouse and `TRANSFER_IN` at the other.',
            show: ['type', 'm-t'],
            focus: ['movement', 'type'],
            activeEdges: ['m-t'],
          },
          {
            title: 'Counts and history, whole',
            caption: 'The top row says how much stock there is now. The bottom row says how it got there. Every change to the top row adds a line to the bottom row.',
            focus: ['warehouse', 'level', 'product', 'ledger', 'movement', 'type'],
            activeEdges: ['w-l', 'l-p', 'g-m', 'm-t'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the service in front of it all, and the classes it works with.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The service and its helpers',
        width: 800,
        height: 520,
        nodes: [bService, bClock, bReservation, bStatus, bListener, bAlert],
        edges: [
          { id: 's-c', from: 'service', to: 'clock', relation: 'association', hidden: true },
          { id: 's-r', from: 'service', to: 'reservation', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'r-st', from: 'reservation', to: 'status', relation: 'association', hidden: true },
          { id: 's-l', from: 'service', to: 'listener', relation: 'association', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'l-a', from: 'listener', to: 'alert', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'One door',
            caption: '`InventoryService` keeps the products, warehouses and ledger from the first diagram. Every change to stock is one of its seven methods, and each method writes its movement. Nothing else can change a count. This is the [Facade](lesson:facade) idea again.',
            focus: ['service'],
          },
          {
            title: 'Time comes from a clock',
            caption: 'Expiry depends on the time, so the service asks a `Clock` instead of reading the system time. Tests and the demo use a clock they can move by hand.',
            show: ['clock', 's-c'],
            focus: ['service', 'clock'],
            activeEdges: ['s-c'],
          },
          {
            title: 'Promises with a deadline',
            caption: 'The service owns its reservations. Each one holds the order id, the warehouse, the SKUs and quantities, and when it expires.',
            show: ['reservation', 's-r'],
            focus: ['service', 'reservation'],
            activeEdges: ['s-r'],
            inspect: [{ label: 'R-2', content: 'orderId   = OD-1002\nwarehouse = BLR-1\nlines     = COOKER-5L x 1\nexpiresAt = 10:30\nstatus    = ACTIVE', language: 'text' }],
          },
          {
            title: 'Where a reservation is',
            caption: 'A `ReservationStatus` is `ACTIVE` until the reservation is shipped, released or expired. Those three are final.',
            show: ['status', 'r-st'],
            focus: ['reservation', 'status'],
            activeEdges: ['r-st'],
          },
          {
            title: 'Who wants to know',
            caption: '`StockListener` is an interface with one method. The service keeps a list of listeners and knows nothing else about them: the [Observer](lesson:observer) pattern.',
            show: ['listener', 's-l'],
            focus: ['service', 'listener'],
            activeEdges: ['s-l'],
          },
          {
            title: 'What they hear',
            caption: 'A listener receives a `LowStockAlert` record during one call, so the line is a dashed dependency. The alert says which SKU, where, how many are left, and the reorder level.',
            show: ['alert', 'l-a'],
            focus: ['listener', 'alert'],
            activeEdges: ['l-a'],
            inspect: [{ label: 'alert', content: 'warehouseId  = BLR-1\nsku          = COOKER-5L\navailable    = 2\nreorderLevel = 2', language: 'text' }],
          },
          {
            title: 'The whole service',
            caption: 'One service changes stock, a clock decides when promises run out, and listeners hear about low stock without the service knowing who they are.',
            focus: ['service', 'clock', 'reservation', 'status', 'listener', 'alert'],
            activeEdges: ['s-c', 's-r', 'r-st', 's-l', 'l-a'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'One line sums up both diagrams: **the counts say what is there now, the ledger says how it got there, and only the service writes either.**',
    },
    { kind: 'heading', text: 'Key flows' },
    {
      kind: 'text',
      text: 'Here is Saturday morning in BLR-1, which the demo below replays. At 10:00 a delivery brings 6 cookers and 20 steel bottles. At 10:05 Ravi’s order OD-1001 reserves 2 cookers and a bottle, and at 10:10 it ships. At 10:12 Lakshmi finds a crushed box and adjusts the cookers down by 1. That leaves 3, all available.\n\nA reservation starts `ACTIVE` and ends in one of three ways.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The life of a reservation',
        width: 800,
        height: 400,
        nodes: [sActive, sShipped, sReleased, sExpired],
        edges: [
          { id: 'a-s', from: 'active', to: 'shipped', label: 'ship' },
          { id: 'a-r', from: 'active', to: 'released', label: 'release' },
          { id: 'a-e', from: 'active', to: 'expired', label: 'deadline passed' },
        ],
        steps: [
          {
            title: 'Four states',
            caption: 'Every reservation is in one of four states. Each arrow is an allowed move, labelled with what causes it. All three arrows leave `ACTIVE`.',
            focus: ['active', 'shipped', 'released', 'expired'],
          },
          {
            title: 'R-1 is created',
            caption: 'At 10:05 Ravi’s order reserves 2 cookers and a bottle. Reservation R-1 starts `ACTIVE`, with a deadline 15 minutes away.',
            focus: ['active'],
            nodeState: { active: { tone: 'busy', badge: 'R-1 until 10:20' } },
          },
          {
            title: 'R-1 ships',
            caption: 'At 10:10 the parcel leaves. `ship` moves R-1 to `SHIPPED`, and its units leave both the shelf and the reserved count.',
            focus: ['active', 'shipped'],
            activeEdges: ['a-s'],
            nodeState: { shipped: { tone: 'ok', badge: 'R-1' } },
          },
          {
            title: 'R-2 runs out of time',
            caption: 'At 10:15 Neha’s order OD-1002 reserves a cooker as R-2, until 10:30. Her UPI payment never completes. At 10:35 the sweep finds R-2 past its deadline and moves it to `EXPIRED`, and the cooker goes back on sale.',
            focus: ['active', 'expired'],
            activeEdges: ['a-e'],
            nodeState: { expired: { tone: 'warn', badge: 'R-2' } },
          },
          {
            title: 'Too late to ship',
            caption: 'A packer who scans R-2 after that is refused. No arrow leaves `EXPIRED`, so `ship` throws and the counts stay as they are.',
            focus: ['expired', 'shipped'],
            nodeState: { expired: { tone: 'error', badge: 'R-2' } },
            inspect: [{ label: 'exception', content: 'IllegalStateException: reservation R-2 is EXPIRED', language: 'text' }],
          },
          {
            title: 'Released on purpose',
            caption: 'If a payment is declined or the shopper cancels, checkout calls `release` before the deadline. The reservation moves to `RELEASED`, and the units go back on sale at once instead of waiting for the sweep.',
            focus: ['active', 'released'],
            activeEdges: ['a-r'],
            nodeState: { released: { tone: 'warn', badge: 'cancelled' } },
          },
          {
            title: 'Three ends',
            caption: 'Shipped, released and expired are final. Whichever way it ends, every unit a reservation held is accounted for: gone with the parcel, or back on sale.',
            focus: ['shipped', 'released', 'expired'],
            nodeState: { shipped: { badge: 'final' }, released: { badge: 'final' }, expired: { badge: 'final' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now follow R-2 through the objects. Watch three things: the time comes from the clock, every change writes a movement, and the low-stock alert goes out once, when the cooker falls to its reorder level of 2.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Neha’s reservation: reserved, alerted, expired',
        width: 800,
        height: 420,
        nodes: [rCode, rService, rClock, rLevel, rLedger, rListener],
        edges: [
          { id: 'c-s', from: 'code', to: 'service' },
          { id: 's-c', from: 'service', to: 'clock' },
          { id: 's-l', from: 'service', to: 'level' },
          { id: 's-g', from: 'service', to: 'ledger' },
          { id: 's-n', from: 'service', to: 'listener' },
        ],
        steps: [
          {
            title: 'Neha checks out',
            caption: 'At 10:15 checkout asks the service to hold one cooker in BLR-1 for order OD-1002, for 15 minutes.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'reserve(OD-1002)' }],
            inspect: [
              { label: 'request', content: 'orderId   = OD-1002\nwarehouse = BLR-1\nlines     = COOKER-5L x 1\nttl       = 15 minutes', language: 'text' },
              { label: 'cooker @ BLR-1', content: 'on hand 3   reserved 0   available 3', language: 'text' },
            ],
          },
          {
            title: 'What time is it?',
            caption: 'The deadline is measured from now, so the service asks its clock. It’s 10:15, so R-2 will expire at 10:30.',
            focus: ['service', 'clock'],
            activeEdges: ['s-c'],
            packets: [
              { path: ['service', 'clock'], label: 'now()' },
              { path: ['clock', 'service'], label: '10:15', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Hold one cooker',
            caption: 'Three are available and Neha wants one, so the check passes. The level’s reserved count goes up by one. On hand doesn’t change: the cooker is still on the shelf.',
            focus: ['service', 'level'],
            activeEdges: ['s-l'],
            nodeState: { level: { tone: 'ok', badge: 'available 2' } },
            packets: [{ path: ['service', 'level'], label: 'reserve(1)', tone: 'data' }],
            inspect: [{ label: 'cooker @ BLR-1', content: 'on hand 3   reserved 1   available 2', language: 'text' }],
          },
          {
            title: 'Write it down',
            caption: 'The service appends movement #8 to the ledger, with the counts right after the change.',
            focus: ['service', 'ledger'],
            activeEdges: ['s-g'],
            packets: [{ path: ['service', 'ledger'], label: 'append(RESERVE)', tone: 'data' }],
            inspect: [{ label: 'movement #8', content: '10:15 RESERVE 1 OD-1002 -> on hand 3, reserved 1', language: 'text' }],
          },
          {
            title: 'Low stock',
            caption: 'Available went from 3 to 2, and the cooker’s reorder level is 2. It just crossed the line, so after releasing its lock the service tells every listener. Lakshmi gets a message.',
            focus: ['service', 'listener'],
            activeEdges: ['s-n'],
            nodeState: { listener: { tone: 'warn', badge: 'alerted' } },
            packets: [{ path: ['service', 'listener'], label: 'onLowStock(...)', tone: 'event' }],
            inspect: [{ label: 'Console', content: 'ALERT: COOKER-5L at BLR-1 down to 2 (reorder level 2)', language: 'text' }],
          },
          {
            title: 'R-2 goes back',
            caption: 'The service returns R-2, `ACTIVE` until 10:30. Checkout sends Neha to her UPI app to pay.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['service', 'code'], label: 'R-2', tone: 'response' }],
          },
          {
            title: 'The sweep',
            caption: 'Neha never finishes paying, and her deadline passes at 10:30. At 10:35 the scheduled sweep job calls `expireDue`.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'expireDue()' }],
          },
          {
            title: 'Past the deadline',
            caption: 'The service asks the clock again. It’s 10:35, and R-2 expired at 10:30, so R-2 moves to `EXPIRED`.',
            focus: ['service', 'clock'],
            activeEdges: ['s-c'],
            packets: [
              { path: ['service', 'clock'], label: 'now()' },
              { path: ['clock', 'service'], label: '10:35', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The cooker goes back on sale',
            caption: 'The reserved count drops by one. Available is 3 again, so another shopper can buy it.',
            focus: ['service', 'level'],
            activeEdges: ['s-l'],
            nodeState: { level: { tone: 'ok', badge: 'available 3' } },
            packets: [{ path: ['service', 'level'], label: 'release(1)', tone: 'data' }],
            inspect: [{ label: 'cooker @ BLR-1', content: 'on hand 3   reserved 0   available 3', language: 'text' }],
          },
          {
            title: 'And that is written down too',
            caption: 'Movement #9 records the release, with a reference that says why. Months later, the history still explains it.',
            focus: ['service', 'ledger'],
            activeEdges: ['s-g'],
            packets: [{ path: ['service', 'ledger'], label: 'append(RELEASE)', tone: 'data' }],
            inspect: [{ label: 'movement #9', content: '10:35 RELEASE 1 OD-1002 expired -> on hand 3, reserved 0', language: 'text' }],
          },
          {
            title: 'One expired',
            caption: '`expireDue` returns 1, the number of reservations it expired. Rising stock never sends an alert, so Lakshmi hears nothing. Every unit R-2 held is back on sale, and the ledger says why.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['service', 'code'], label: '1', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Two rules came out of that flow. **A promise that nobody keeps must end by itself.** And **an alert fires when a line is crossed, not every time stock is below it.** Otherwise a busy SKU would send a message on every order, and people would stop reading them.\n\nNext, a transfer. At 10:40 Lakshmi sends one cooker to the new Pune warehouse, PUN-1. A transfer is two changes in two warehouses, and both must happen or neither.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One cooker from BLR-1 to PUN-1',
        width: 800,
        height: 420,
        nodes: [tCode, rService, tPun, tBlr, rLedger, rListener],
        edges: [
          { id: 'c-s', from: 'code', to: 'service' },
          { id: 's-b', from: 'service', to: 'level' },
          { id: 's-p', from: 'service', to: 'pun' },
          { id: 's-g', from: 'service', to: 'ledger' },
          { id: 's-n', from: 'service', to: 'listener' },
        ],
        steps: [
          {
            title: 'Lakshmi sends a cooker',
            caption: 'The warehouse app calls `transfer` from BLR-1 to PUN-1, for one cooker.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'transfer(...)' }],
            inspect: [{ label: 'before', content: 'cooker @ BLR-1   on hand 3   reserved 0\ncooker @ PUN-1   on hand 0   reserved 0', language: 'text' }],
          },
          {
            title: 'Take it out of BLR-1',
            caption: 'Three are available in BLR-1, so one can go. Only available units can leave: a unit promised to an order stays where it is.',
            focus: ['service', 'level'],
            activeEdges: ['s-b'],
            nodeState: { level: { tone: 'ok', badge: 'on hand 2' } },
            packets: [{ path: ['service', 'level'], label: 'transferOut(1)', tone: 'data' }],
          },
          {
            title: 'Write the first half',
            caption: 'Movement #10 records `TRANSFER_OUT` at BLR-1, with the transfer’s id, TR-1, as its reference.',
            focus: ['service', 'ledger'],
            activeEdges: ['s-g'],
            packets: [{ path: ['service', 'ledger'], label: 'append(OUT)', tone: 'data' }],
            inspect: [{ label: 'movement #10', content: '10:40 TRANSFER_OUT 1 TR-1 BLR-1 -> on hand 2, reserved 0', language: 'text' }],
          },
          {
            title: 'Put it into PUN-1',
            caption: 'In the same locked step, Pune’s cooker count goes from 0 to 1.',
            focus: ['service', 'pun'],
            activeEdges: ['s-p'],
            nodeState: { level: { tone: 'ok', badge: 'on hand 2' }, pun: { tone: 'ok', badge: 'on hand 1' } },
            packets: [{ path: ['service', 'pun'], label: 'receive(1)', tone: 'data' }],
          },
          {
            title: 'Write the second half',
            caption: 'Movement #11 records `TRANSFER_IN` at PUN-1 with the same reference. An auditor can pair the two lines by TR-1.',
            focus: ['service', 'ledger'],
            activeEdges: ['s-g'],
            packets: [{ path: ['service', 'ledger'], label: 'append(IN)', tone: 'data' }],
            inspect: [{ label: 'movement #11', content: '10:40 TRANSFER_IN 1 TR-1 PUN-1 -> on hand 1, reserved 0', language: 'text' }],
          },
          {
            title: 'BLR-1 is low again',
            caption: 'BLR-1’s available count fell from 3 to 2, crossing the reorder level a second time. Lakshmi gets a second message.',
            focus: ['service', 'listener'],
            activeEdges: ['s-n'],
            nodeState: { listener: { tone: 'warn', badge: 'alerted' } },
            packets: [{ path: ['service', 'listener'], label: 'onLowStock(...)', tone: 'event' }],
            inspect: [{ label: 'Console', content: 'ALERT: COOKER-5L at BLR-1 down to 2 (reorder level 2)', language: 'text' }],
          },
          {
            title: 'TR-1 goes back',
            caption: 'The service returns the transfer id. The shop as a whole still has 3 cookers: the transfer moved one, and created or lost none.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['service', 'code'], label: 'TR-1', tone: 'response' }],
            inspect: [{ label: 'after', content: 'cooker @ BLR-1   on hand 2   reserved 0\ncooker @ PUN-1   on hand 1   reserved 0', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the moment from the online store, in this design. At 10:41 BLR-1 has its last two cookers. Arjun’s order OD-1003 and Fatima’s order OD-1004 each want both of them, and both checkouts call `reserve` in the same instant.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two orders, the last two cookers',
        width: 800,
        height: 420,
        nodes: [cA, cB, cService, cLevel, cLedger],
        edges: [
          { id: 'a-s', from: 'a', to: 'service' },
          { id: 'b-s', from: 'b', to: 'service' },
          { id: 's-l', from: 'service', to: 'level' },
          { id: 's-g', from: 'service', to: 'ledger' },
        ],
        steps: [
          {
            title: 'Two calls at once',
            caption: 'Two checkout threads call `reserve` together, each for 2 cookers. There are exactly 2 available.',
            focus: ['a', 'b', 'service'],
            activeEdges: ['a-s', 'b-s'],
            packets: [
              { path: ['a', 'service'], label: 'reserve(OD-1003)' },
              { path: ['b', 'service'], label: 'reserve(OD-1004)' },
            ],
            inspect: [{ label: 'cooker @ BLR-1', content: 'on hand 2   reserved 0   available 2', language: 'text' }],
          },
          {
            title: 'One gets the lock',
            caption: 'The service runs one change at a time. Arjun’s call gets the lock first. Fatima’s thread waits at the door, holding nothing.',
            focus: ['a', 'service', 'b'],
            nodeState: { service: { tone: 'busy', badge: 'OD-1003' }, b: { tone: 'warn', badge: 'waiting' } },
          },
          {
            title: 'Check every line',
            caption: 'Under the lock, the service asks how many cookers are available. Two, and Arjun wants two, so the check passes.',
            focus: ['service', 'level'],
            activeEdges: ['s-l'],
            nodeState: { b: { tone: 'warn', badge: 'waiting' } },
            packets: [
              { path: ['service', 'level'], label: 'getAvailable()' },
              { path: ['level', 'service'], label: '2', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Hold both',
            caption: 'Still under the same lock, the reserved count goes to 2. Nothing could change between the check and this step.',
            focus: ['service', 'level'],
            activeEdges: ['s-l'],
            nodeState: { level: { tone: 'ok', badge: 'available 0' }, b: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['service', 'level'], label: 'reserve(2)', tone: 'data' }],
          },
          {
            title: 'Movement #12',
            caption: 'The reservation is written down with the counts after it.',
            focus: ['service', 'ledger'],
            activeEdges: ['s-g'],
            nodeState: { b: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['service', 'ledger'], label: 'append(RESERVE)', tone: 'data' }],
            inspect: [{ label: 'movement #12', content: '10:41 RESERVE 2 OD-1003 -> on hand 2, reserved 2', language: 'text' }],
          },
          {
            title: 'No new alert',
            caption: 'Available fell from 2 to 0, but it was already at the reorder level before. Lakshmi heard at 10:40, so she isn’t told again.',
            focus: ['service'],
            nodeState: { b: { tone: 'warn', badge: 'waiting' } },
            inspect: [{ label: 'low-stock check', content: 'before 2, after 0, reorder level 2\ncrossed from above 2 to 2 or below? no', language: 'text' }],
          },
          {
            title: 'Arjun gets R-3',
            caption: 'The service lets go of its lock and returns R-3 to Arjun’s checkout.',
            focus: ['a', 'service'],
            activeEdges: ['a-s'],
            nodeState: { b: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['service', 'a'], label: 'R-3', tone: 'response' }],
          },
          {
            title: 'Fatima’s turn',
            caption: 'Fatima’s call gets the lock now and runs the same check. Zero cookers are available.',
            focus: ['service', 'level'],
            activeEdges: ['s-l'],
            nodeState: { service: { tone: 'busy', badge: 'OD-1004' } },
            packets: [
              { path: ['service', 'level'], label: 'getAvailable()' },
              { path: ['level', 'service'], label: '0', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Out of stock',
            caption: 'The check fails before anything changes, so the service throws `OutOfStockException`. No count moves and no movement is written.',
            focus: ['b', 'service'],
            activeEdges: ['b-s'],
            nodeState: { b: { tone: 'error', badge: 'sold out' } },
            packets: [{ path: ['service', 'b'], label: 'out of stock', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'OD-1004: COOKER-5L at BLR-1: wanted 2, only 0 available', language: 'text' }],
          },
          {
            title: 'One winner, no oversell',
            caption: 'Two cookers, two promised, one history line. Fatima hears "sold out" in the app now, instead of an apology email in two days.',
            focus: ['a', 'b', 'service', 'level', 'ledger'],
            nodeState: { a: { tone: 'ok', badge: 'R-3' }, b: { tone: 'error', badge: 'sold out' } },
            inspect: [{ label: 'cooker @ BLR-1', content: 'on hand 2   reserved 2   available 0', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The shape to remember: **check every line and change every line under one lock, so the check is still true when the change happens.**',
    },
    {
      kind: 'think',
      question: 'Why can’t checkout just call `available(...)` first, and call `reserve` only if enough are left? It would save an exception.',
      answer: 'Because the answer can go stale between the two calls. Arjun’s and Fatima’s checkouts could both ask, both hear "2 available", and both call `reserve`. That’s the check-then-act race from [Concurrency Basics](lesson:concurrency-basics). The check must happen inside `reserve`, under the same lock as the change. Asking first is fine for showing "Only 2 left" on a product page, but never as the guard.',
    },
    { kind: 'heading', text: 'Code' },
    {
      kind: 'text',
      text: 'We build it smallest piece first. Counts are plain `int`s, and time is a Java `Instant`, a point on the timeline; the TypeScript tab uses `Date`.\n\nTime comes first, because it decides when a reservation runs out. As in the [Movie Ticket Booking](lesson:project-movie-ticket-booking) project, a one-method interface of our own does the job of Java’s `java.time.Clock` and keeps both tabs alike.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Clock.java',
      caption: 'Where the service gets the current time.',
      code: `import java.time.Instant;

public interface Clock {
    Instant now();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'clock.ts',
          code: `interface Clock {
  now(): Date;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'For tests and the demo, a clock that moves only when we say so. Then a reservation expires exactly when the story needs it to, and the output is the same on every run.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ManualClock.java',
      caption: 'A clock you move by hand.',
      code: `import java.time.Duration;

public class ManualClock implements Clock {
    private Instant now;

    public ManualClock(Instant start) {
        this.now = start;
    }

    @Override
    public Instant now() {
        return now;
    }

    public void advanceMinutes(long minutes) {
        if (minutes < 0) {
            throw new IllegalArgumentException("time cannot go backwards: " + minutes);
        }
        now = now.plus(Duration.ofMinutes(minutes));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'manualClock.ts',
          code: `class ManualClock implements Clock {
  private current: Date;

  constructor(start: Date) {
    this.current = start;
  }

  now(): Date {
    return this.current;
  }

  advanceMinutes(minutes: number): void {
    if (minutes < 0) {
      throw new RangeError(\`time cannot go backwards: \${minutes}\`);
    }
    this.current = new Date(this.current.getTime() + minutes * 60_000);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A `Product` is a small record. In Java, a record is a class whose fields are set once, with accessors like `product.sku()`; the TypeScript class uses `readonly` fields with the same names. The reorder level lives here because it belongs to the product, not to one movement.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Product.java',
      caption: 'Something the shop stocks.',
      code: `import java.util.Objects;

public record Product(String sku, String name, int reorderLevel) {
    public Product {
        Objects.requireNonNull(sku, "sku");
        Objects.requireNonNull(name, "name");
        if (reorderLevel < 0) {
            throw new IllegalArgumentException("reorderLevel must not be negative, got " + reorderLevel);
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
  readonly reorderLevel: number;

  constructor(sku: string, name: string, reorderLevel: number) {
    if (!Number.isInteger(reorderLevel) || reorderLevel < 0) {
      throw new RangeError(\`reorderLevel must be a whole number, not negative, got \${reorderLevel}\`);
    }
    this.sku = sku;
    this.name = name;
    this.reorderLevel = reorderLevel;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '"Not enough stock" gets its own exception, as in the online store, so checkout can tell "sold out" apart from a bug and show a friendly message.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OutOfStockException.java',
      caption: 'Not enough available stock.',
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
      text: 'A `StockLevel` holds the two stored numbers and refuses anything that would make them wrong: reserving more than is available, shipping more than is reserved, or an adjustment that leaves fewer on the shelf than are promised.\n\nThe changing methods have no `public`, which in Java makes them package-private. Only the service, in the same package, can call them, so no code can change a count without writing a movement.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'StockLevel.java',
      caption: 'On hand and reserved for one SKU in one warehouse.',
      code: `public class StockLevel {
    private final String sku;
    private int onHand;
    private int reserved;

    public StockLevel(String sku) {
        this.sku = Objects.requireNonNull(sku, "sku");
    }

    public String getSku() {
        return sku;
    }

    public int getOnHand() {
        return onHand;
    }

    public int getReserved() {
        return reserved;
    }

    public int getAvailable() {
        return onHand - reserved;
    }

    void receive(int quantity) {
        onHand += positive(quantity);
    }

    void reserve(int quantity) {
        if (positive(quantity) > getAvailable()) {
            throw new OutOfStockException(sku + ": wanted " + quantity + ", only " + getAvailable() + " available");
        }
        reserved += quantity;
    }

    void release(int quantity) {
        if (positive(quantity) > reserved) {
            throw new IllegalStateException("cannot release " + quantity + " of " + sku + ", only " + reserved + " reserved");
        }
        reserved -= quantity;
    }

    void ship(int quantity) {
        if (positive(quantity) > reserved) {
            throw new IllegalStateException("cannot ship " + quantity + " of " + sku + ", only " + reserved + " reserved");
        }
        reserved -= quantity;
        onHand -= quantity;
    }

    void adjust(int delta) {
        if (delta == 0 || onHand + delta < reserved) {
            throw new IllegalStateException("cannot adjust " + sku + " by " + delta + ": " + reserved + " are reserved");
        }
        onHand += delta;
    }

    void transferOut(int quantity) {
        if (positive(quantity) > getAvailable()) {
            throw new OutOfStockException(sku + ": wanted " + quantity + ", only " + getAvailable() + " available");
        }
        onHand -= quantity;
    }

    private static int positive(int quantity) {
        if (quantity < 1) {
            throw new IllegalArgumentException("quantity must be at least 1, got " + quantity);
        }
        return quantity;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'stockLevel.ts',
          code: `class StockLevel {
  private readonly sku: string;
  private onHand = 0;
  private reserved = 0;

  constructor(sku: string) {
    this.sku = sku;
  }

  getSku(): string {
    return this.sku;
  }

  getOnHand(): number {
    return this.onHand;
  }

  getReserved(): number {
    return this.reserved;
  }

  getAvailable(): number {
    return this.onHand - this.reserved;
  }

  // The methods below are called only by InventoryService.
  receive(quantity: number): void {
    this.onHand += StockLevel.positive(quantity);
  }

  reserve(quantity: number): void {
    if (StockLevel.positive(quantity) > this.getAvailable()) {
      throw new OutOfStockException(\`\${this.sku}: wanted \${quantity}, only \${this.getAvailable()} available\`);
    }
    this.reserved += quantity;
  }

  release(quantity: number): void {
    if (StockLevel.positive(quantity) > this.reserved) {
      throw new Error(\`cannot release \${quantity} of \${this.sku}, only \${this.reserved} reserved\`);
    }
    this.reserved -= quantity;
  }

  ship(quantity: number): void {
    if (StockLevel.positive(quantity) > this.reserved) {
      throw new Error(\`cannot ship \${quantity} of \${this.sku}, only \${this.reserved} reserved\`);
    }
    this.reserved -= quantity;
    this.onHand -= quantity;
  }

  adjust(delta: number): void {
    if (!Number.isInteger(delta) || delta === 0 || this.onHand + delta < this.reserved) {
      throw new Error(\`cannot adjust \${this.sku} by \${delta}: \${this.reserved} are reserved\`);
    }
    this.onHand += delta;
  }

  transferOut(quantity: number): void {
    if (StockLevel.positive(quantity) > this.getAvailable()) {
      throw new OutOfStockException(\`\${this.sku}: wanted \${quantity}, only \${this.getAvailable()} available\`);
    }
    this.onHand -= quantity;
  }

  private static positive(quantity: number): number {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new RangeError(\`quantity must be a whole number of at least 1, got \${quantity}\`);
    }
    return quantity;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look at `ship`: it lowers both numbers by the same amount, so available doesn’t move, and shipping can never trigger a low-stock alert. TypeScript has no package-private access, so a comment marks the methods only the service should call.\n\nA `Warehouse` is a building with a map of levels. `level` creates a level the first time a SKU is mentioned, so a warehouse never has to be told about every product in advance.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Warehouse.java',
      caption: 'One building and its counts.',
      code: `import java.util.HashMap;
import java.util.Map;

public class Warehouse {
    private final String id;
    private final String name;
    private final Map<String, StockLevel> levels = new HashMap<>();

    public Warehouse(String id, String name) {
        this.id = Objects.requireNonNull(id, "id");
        this.name = Objects.requireNonNull(name, "name");
    }

    public StockLevel level(String sku) {
        return levels.computeIfAbsent(sku, StockLevel::new);
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'warehouse.ts',
          code: `class Warehouse {
  private readonly id: string;
  private readonly name: string;
  private readonly levels = new Map<string, StockLevel>();

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
  }

  level(sku: string): StockLevel {
    let level = this.levels.get(sku);
    if (level === undefined) {
      level = new StockLevel(sku);
      this.levels.set(sku, level);
    }
    return level;
  }

  getId(): string {
    return this.id;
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
      text: 'Now the history. The seven kinds of movement are an enum; in TypeScript, a union of strings.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MovementType.java',
      caption: 'Every kind of change to stock.',
      code: `public enum MovementType {
    RECEIVE, RESERVE, RELEASE, SHIP, ADJUST, TRANSFER_OUT, TRANSFER_IN
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'movementType.ts',
          code: `type MovementType = 'RECEIVE' | 'RESERVE' | 'RELEASE' | 'SHIP' | 'ADJUST' | 'TRANSFER_OUT' | 'TRANSFER_IN';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A `StockMovement` is written once and never changed, so a record suits it. `quantity` is the number of units moved; only an `ADJUST` can be negative. The two counts after the change make each line check itself, like the balance column in a passbook.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'StockMovement.java',
      caption: 'One line of the audit trail.',
      code: `public record StockMovement(long sequence, Instant at, MovementType type, String warehouseId, String sku,
                            int quantity, String reference, int onHandAfter, int reservedAfter) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'stockMovement.ts',
          code: `type StockMovement = {
  readonly sequence: number;
  readonly at: Date;
  readonly type: MovementType;
  readonly warehouseId: string;
  readonly sku: string;
  readonly quantity: number; // negative only for ADJUST
  readonly reference: string;
  readonly onHandAfter: number;
  readonly reservedAfter: number;
};`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The `StockLedger` only adds and reads. `append` numbers each movement and copies the counts from the level right after the change. There is no update and no delete: a wrong count is fixed with a new `ADJUST` line, never by editing an old one.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'StockLedger.java',
      caption: 'Append-only history.',
      code: `import java.util.ArrayList;
import java.util.List;

public class StockLedger {
    private final List<StockMovement> movements = new ArrayList<>();

    /** Records one change. Call it right after the level has changed. */
    synchronized StockMovement append(Instant at, MovementType type, String warehouseId, StockLevel level,
                                      int quantity, String reference) {
        StockMovement movement = new StockMovement(movements.size() + 1, at, type, warehouseId, level.getSku(),
                quantity, reference, level.getOnHand(), level.getReserved());
        movements.add(movement);
        return movement;
    }

    public synchronized List<StockMovement> historyFor(String warehouseId, String sku) {
        return movements.stream()
                .filter(m -> m.warehouseId().equals(warehouseId) && m.sku().equals(sku))
                .toList();
    }

    public synchronized int size() {
        return movements.size();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'stockLedger.ts',
          code: `class StockLedger {
  private readonly movements: StockMovement[] = [];

  /** Called only by InventoryService, right after the level has changed. */
  append(at: Date, type: MovementType, warehouseId: string, level: StockLevel,
         quantity: number, reference: string): StockMovement {
    const movement: StockMovement = {
      sequence: this.movements.length + 1, at, type, warehouseId, sku: level.getSku(),
      quantity, reference, onHandAfter: level.getOnHand(), reservedAfter: level.getReserved(),
    };
    this.movements.push(movement);
    return movement;
  }

  historyFor(warehouseId: string, sku: string): readonly StockMovement[] {
    return this.movements.filter((m) => m.warehouseId === warehouseId && m.sku === sku);
  }

  size(): number {
    return this.movements.length;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A reservation’s four states come next. Only `ACTIVE` can move.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ReservationStatus.java',
      caption: 'Where a reservation is.',
      code: `public enum ReservationStatus {
    ACTIVE, SHIPPED, RELEASED, EXPIRED
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'reservationStatus.ts',
          code: `type ReservationStatus = 'ACTIVE' | 'SHIPPED' | 'RELEASED' | 'EXPIRED';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A `Reservation` keeps its lines sorted by SKU in a `TreeMap`, so the history comes out in the same order on every run. A later version with one lock per SKU can also take those locks in that fixed order, which prevents deadlock ([Locks, Semaphores and Deadlocks](lesson:locks-and-synchronization)). `moveTo` refuses any move out of a final state, which is how a late `ship` gets refused.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Reservation.java',
      caption: 'Units promised to one order, until a deadline.',
      code: `import java.util.Collections;
import java.util.TreeMap;

public class Reservation {
    private final String id;
    private final String orderId;
    private final String warehouseId;
    private final Map<String, Integer> lines;
    private final Instant expiresAt;
    private ReservationStatus status = ReservationStatus.ACTIVE;

    public Reservation(String id, String orderId, String warehouseId, Map<String, Integer> lines, Instant expiresAt) {
        if (lines.isEmpty()) {
            throw new IllegalArgumentException("a reservation needs at least one line");
        }
        this.id = Objects.requireNonNull(id, "id");
        this.orderId = Objects.requireNonNull(orderId, "orderId");
        this.warehouseId = Objects.requireNonNull(warehouseId, "warehouseId");
        this.lines = Collections.unmodifiableMap(new TreeMap<>(lines));
        this.expiresAt = Objects.requireNonNull(expiresAt, "expiresAt");
    }

    public boolean isExpired(Instant now) {
        return status == ReservationStatus.ACTIVE && !now.isBefore(expiresAt);
    }

    void moveTo(ReservationStatus next) {
        if (status != ReservationStatus.ACTIVE || next == ReservationStatus.ACTIVE) {
            throw new IllegalStateException("reservation " + id + " is " + status);
        }
        status = next;
    }

    public String getId() {
        return id;
    }

    public String getOrderId() {
        return orderId;
    }

    public String getWarehouseId() {
        return warehouseId;
    }

    public Map<String, Integer> getLines() {
        return lines;
    }

    public Instant getExpiresAt() {
        return expiresAt;
    }

    public ReservationStatus getStatus() {
        return status;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'reservation.ts',
          code: `class Reservation {
  private readonly id: string;
  private readonly orderId: string;
  private readonly warehouseId: string;
  private readonly lines: ReadonlyMap<string, number>;
  private readonly expiresAt: Date;
  private status: ReservationStatus = 'ACTIVE';

  constructor(id: string, orderId: string, warehouseId: string, lines: ReadonlyMap<string, number>, expiresAt: Date) {
    if (lines.size === 0) {
      throw new RangeError('a reservation needs at least one line');
    }
    this.id = id;
    this.orderId = orderId;
    this.warehouseId = warehouseId;
    this.lines = new Map([...lines].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
    this.expiresAt = expiresAt;
  }

  isExpired(now: Date): boolean {
    return this.status === 'ACTIVE' && now.getTime() >= this.expiresAt.getTime();
  }

  /** Called only by InventoryService. */
  moveTo(next: ReservationStatus): void {
    if (this.status !== 'ACTIVE' || next === 'ACTIVE') {
      throw new Error(\`reservation \${this.id} is \${this.status}\`);
    }
    this.status = next;
  }

  getId(): string {
    return this.id;
  }

  getOrderId(): string {
    return this.orderId;
  }

  getWarehouseId(): string {
    return this.warehouseId;
  }

  getLines(): ReadonlyMap<string, number> {
    return this.lines;
  }

  getExpiresAt(): Date {
    return this.expiresAt;
  }

  getStatus(): ReservationStatus {
    return this.status;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The alert is a small record, and the listener an interface with one method. One method means a Java lambda can be a listener, as the demo shows; in TypeScript, any object with an `onLowStock` method fits.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LowStockAlert.java',
      caption: 'The news: which SKU, where, how many left.',
      code: `public record LowStockAlert(String warehouseId, String sku, int available, int reorderLevel) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'lowStockAlert.ts',
          code: `type LowStockAlert = {
  readonly warehouseId: string;
  readonly sku: string;
  readonly available: number;
  readonly reorderLevel: number;
};`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'StockListener.java',
      caption: 'Anyone who wants to hear about low stock.',
      code: `public interface StockListener {
    void onLowStock(LowStockAlert alert);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'stockListener.ts',
          code: `interface StockListener {
  onLowStock(alert: LowStockAlert): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Finally, the `InventoryService`. Every public method has the same shape: find the level, change it, write the movement. Read `reserve` in two passes, like the online store’s: the first loop only checks, the second only changes, so a reservation is all or nothing.\n\nTwo details matter for concurrency. Every change runs under the service’s one lock, `synchronized` on `this`. And alerts are collected inside the lock but sent after it: a listener that sends a WhatsApp message might take a second, and it must not hold up every other order.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'InventoryService.java',
      caption: 'The only door to stock.',
      code: `import java.util.LinkedHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

public class InventoryService {
    private final Clock clock;
    private final Map<String, Product> products = new HashMap<>();
    private final Map<String, Warehouse> warehouses = new HashMap<>();
    private final Map<String, Reservation> reservations = new LinkedHashMap<>();
    private final StockLedger ledger = new StockLedger();
    private final List<StockListener> listeners = new CopyOnWriteArrayList<>();
    private int nextReservation = 1;
    private int nextTransfer = 1;

    public InventoryService(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    public synchronized void addProduct(Product product) {
        products.put(product.sku(), product);
    }

    public synchronized void addWarehouse(String id, String name) {
        if (warehouses.putIfAbsent(id, new Warehouse(id, name)) != null) {
            throw new IllegalArgumentException("warehouse already exists: " + id);
        }
    }

    public void subscribe(StockListener listener) {
        listeners.add(Objects.requireNonNull(listener, "listener"));
    }

    public synchronized void receive(String warehouseId, String sku, int quantity, String reference) {
        StockLevel level = level(warehouseId, sku);
        level.receive(quantity);
        record(MovementType.RECEIVE, warehouseId, level, quantity, reference);
    }

    /** All or nothing: every line is reserved, or OutOfStockException is thrown and nothing changes. */
    public Reservation reserve(String orderId, String warehouseId, Map<String, Integer> lines, Duration ttl) {
        List<LowStockAlert> alerts = new ArrayList<>();
        Reservation reservation;
        synchronized (this) {
            for (Map.Entry<String, Integer> line : lines.entrySet()) {   // 1. check every line
                StockLevel level = level(warehouseId, line.getKey());
                if (line.getValue() < 1) {
                    throw new IllegalArgumentException("quantity must be at least 1, got " + line.getValue());
                }
                if (line.getValue() > level.getAvailable()) {
                    throw new OutOfStockException(line.getKey() + " at " + warehouseId + ": wanted " + line.getValue()
                            + ", only " + level.getAvailable() + " available");
                }
            }
            reservation = new Reservation("R-" + nextReservation++, orderId, warehouseId, lines, clock.now().plus(ttl));
            for (Map.Entry<String, Integer> line : reservation.getLines().entrySet()) {   // 2. change every line
                StockLevel level = level(warehouseId, line.getKey());
                int before = level.getAvailable();
                level.reserve(line.getValue());
                record(MovementType.RESERVE, warehouseId, level, line.getValue(), orderId);
                checkLowStock(warehouseId, level, before, alerts);
            }
            reservations.put(reservation.getId(), reservation);
        }
        announce(alerts);   // outside the lock
        return reservation;
    }

    public synchronized void ship(String reservationId) {
        Reservation reservation = find(reservationId);
        if (reservation.isExpired(clock.now())) {
            expire(reservation);   // the sweep hasn't run yet: expire it now, then refuse below
        }
        reservation.moveTo(ReservationStatus.SHIPPED);   // throws unless ACTIVE
        for (Map.Entry<String, Integer> line : reservation.getLines().entrySet()) {
            StockLevel level = level(reservation.getWarehouseId(), line.getKey());
            level.ship(line.getValue());
            record(MovementType.SHIP, reservation.getWarehouseId(), level, line.getValue(), reservation.getOrderId());
        }
    }

    public synchronized void release(String reservationId) {
        Reservation reservation = find(reservationId);
        reservation.moveTo(ReservationStatus.RELEASED);
        giveBack(reservation, reservation.getOrderId());
    }

    /** Run by a scheduled job, say every minute. Returns how many reservations expired. */
    public synchronized int expireDue() {
        Instant now = clock.now();
        int expired = 0;
        for (Reservation reservation : reservations.values()) {
            if (reservation.isExpired(now)) {
                expire(reservation);
                expired++;
            }
        }
        return expired;
    }

    /** A correction after a stock count: delta is negative for missing or damaged units. */
    public void adjust(String warehouseId, String sku, int delta, String reason) {
        List<LowStockAlert> alerts = new ArrayList<>();
        synchronized (this) {
            StockLevel level = level(warehouseId, sku);
            int before = level.getAvailable();
            level.adjust(delta);
            record(MovementType.ADJUST, warehouseId, level, delta, reason);
            checkLowStock(warehouseId, level, before, alerts);
        }
        announce(alerts);
    }

    /** Moves available units between warehouses in one step. Returns the transfer id. */
    public String transfer(String fromId, String toId, String sku, int quantity) {
        List<LowStockAlert> alerts = new ArrayList<>();
        String transferId;
        synchronized (this) {
            if (fromId.equals(toId)) {
                throw new IllegalArgumentException("cannot transfer within " + fromId);
            }
            StockLevel from = level(fromId, sku);
            StockLevel to = level(toId, sku);
            int before = from.getAvailable();
            from.transferOut(quantity);
            transferId = "TR-" + nextTransfer++;
            record(MovementType.TRANSFER_OUT, fromId, from, quantity, transferId);
            to.receive(quantity);
            record(MovementType.TRANSFER_IN, toId, to, quantity, transferId);
            checkLowStock(fromId, from, before, alerts);
        }
        announce(alerts);
        return transferId;
    }

    public synchronized int available(String warehouseId, String sku) {
        return level(warehouseId, sku).getAvailable();
    }

    public List<StockMovement> history(String warehouseId, String sku) {
        return ledger.historyFor(warehouseId, sku);
    }

    private void expire(Reservation reservation) {
        reservation.moveTo(ReservationStatus.EXPIRED);
        giveBack(reservation, reservation.getOrderId() + " expired");
    }

    private void giveBack(Reservation reservation, String reference) {
        for (Map.Entry<String, Integer> line : reservation.getLines().entrySet()) {
            StockLevel level = level(reservation.getWarehouseId(), line.getKey());
            level.release(line.getValue());
            record(MovementType.RELEASE, reservation.getWarehouseId(), level, line.getValue(), reference);
        }
    }

    private void record(MovementType type, String warehouseId, StockLevel level, int quantity, String reference) {
        ledger.append(clock.now(), type, warehouseId, level, quantity, reference);
    }

    /** Alerts only when available crosses from above the reorder level to at or below it. */
    private void checkLowStock(String warehouseId, StockLevel level, int before, List<LowStockAlert> alerts) {
        int reorderLevel = products.get(level.getSku()).reorderLevel();
        int after = level.getAvailable();
        if (before > reorderLevel && after <= reorderLevel) {
            alerts.add(new LowStockAlert(warehouseId, level.getSku(), after, reorderLevel));
        }
    }

    private void announce(List<LowStockAlert> alerts) {
        for (LowStockAlert alert : alerts) {
            for (StockListener listener : listeners) {
                listener.onLowStock(alert);
            }
        }
    }

    private StockLevel level(String warehouseId, String sku) {
        Warehouse warehouse = warehouses.get(warehouseId);
        if (warehouse == null) {
            throw new IllegalArgumentException("unknown warehouse: " + warehouseId);
        }
        if (!products.containsKey(sku)) {
            throw new IllegalArgumentException("unknown SKU: " + sku);
        }
        return warehouse.level(sku);
    }

    private Reservation find(String reservationId) {
        Reservation reservation = reservations.get(reservationId);
        if (reservation == null) {
            throw new IllegalArgumentException("unknown reservation: " + reservationId);
        }
        return reservation;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'inventoryService.ts',
          code: `// One JavaScript thread runs this code, and no method awaits, so each change finishes before another starts.
class InventoryService {
  private readonly clock: Clock;
  private readonly products = new Map<string, Product>();
  private readonly warehouses = new Map<string, Warehouse>();
  private readonly reservations = new Map<string, Reservation>();
  private readonly ledger = new StockLedger();
  private readonly listeners: StockListener[] = [];
  private nextReservation = 1;
  private nextTransfer = 1;

  constructor(clock: Clock) {
    this.clock = clock;
  }

  addProduct(product: Product): void {
    this.products.set(product.sku, product);
  }

  addWarehouse(id: string, name: string): void {
    if (this.warehouses.has(id)) {
      throw new RangeError(\`warehouse already exists: \${id}\`);
    }
    this.warehouses.set(id, new Warehouse(id, name));
  }

  subscribe(listener: StockListener): void {
    this.listeners.push(listener);
  }

  receive(warehouseId: string, sku: string, quantity: number, reference: string): void {
    const level = this.level(warehouseId, sku);
    level.receive(quantity);
    this.record('RECEIVE', warehouseId, level, quantity, reference);
  }

  /** All or nothing: every line is reserved, or OutOfStockException is thrown and nothing changes. */
  reserve(orderId: string, warehouseId: string, lines: ReadonlyMap<string, number>, ttlMinutes: number): Reservation {
    const alerts: LowStockAlert[] = [];
    for (const [sku, quantity] of lines) { // 1. check every line
      const level = this.level(warehouseId, sku);
      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new RangeError(\`quantity must be a whole number of at least 1, got \${quantity}\`);
      }
      if (quantity > level.getAvailable()) {
        throw new OutOfStockException(\`\${sku} at \${warehouseId}: wanted \${quantity}, only \${level.getAvailable()} available\`);
      }
    }
    const expiresAt = new Date(this.clock.now().getTime() + ttlMinutes * 60_000);
    const reservation = new Reservation(\`R-\${this.nextReservation++}\`, orderId, warehouseId, lines, expiresAt);
    for (const [sku, quantity] of reservation.getLines()) { // 2. change every line
      const level = this.level(warehouseId, sku);
      const before = level.getAvailable();
      level.reserve(quantity);
      this.record('RESERVE', warehouseId, level, quantity, orderId);
      this.checkLowStock(warehouseId, level, before, alerts);
    }
    this.reservations.set(reservation.getId(), reservation);
    this.announce(alerts);
    return reservation;
  }

  ship(reservationId: string): void {
    const reservation = this.find(reservationId);
    if (reservation.isExpired(this.clock.now())) {
      this.expire(reservation); // the sweep hasn't run yet: expire it now, then refuse below
    }
    reservation.moveTo('SHIPPED'); // throws unless ACTIVE
    for (const [sku, quantity] of reservation.getLines()) {
      const level = this.level(reservation.getWarehouseId(), sku);
      level.ship(quantity);
      this.record('SHIP', reservation.getWarehouseId(), level, quantity, reservation.getOrderId());
    }
  }

  release(reservationId: string): void {
    const reservation = this.find(reservationId);
    reservation.moveTo('RELEASED');
    this.giveBack(reservation, reservation.getOrderId());
  }

  /** Run by a scheduled job, say every minute. Returns how many reservations expired. */
  expireDue(): number {
    const now = this.clock.now();
    let expired = 0;
    for (const reservation of this.reservations.values()) {
      if (reservation.isExpired(now)) {
        this.expire(reservation);
        expired++;
      }
    }
    return expired;
  }

  /** A correction after a stock count: delta is negative for missing or damaged units. */
  adjust(warehouseId: string, sku: string, delta: number, reason: string): void {
    const alerts: LowStockAlert[] = [];
    const level = this.level(warehouseId, sku);
    const before = level.getAvailable();
    level.adjust(delta);
    this.record('ADJUST', warehouseId, level, delta, reason);
    this.checkLowStock(warehouseId, level, before, alerts);
    this.announce(alerts);
  }

  /** Moves available units between warehouses in one step. Returns the transfer id. */
  transfer(fromId: string, toId: string, sku: string, quantity: number): string {
    if (fromId === toId) {
      throw new RangeError(\`cannot transfer within \${fromId}\`);
    }
    const alerts: LowStockAlert[] = [];
    const from = this.level(fromId, sku);
    const to = this.level(toId, sku);
    const before = from.getAvailable();
    from.transferOut(quantity);
    const transferId = \`TR-\${this.nextTransfer++}\`;
    this.record('TRANSFER_OUT', fromId, from, quantity, transferId);
    to.receive(quantity);
    this.record('TRANSFER_IN', toId, to, quantity, transferId);
    this.checkLowStock(fromId, from, before, alerts);
    this.announce(alerts);
    return transferId;
  }

  available(warehouseId: string, sku: string): number {
    return this.level(warehouseId, sku).getAvailable();
  }

  history(warehouseId: string, sku: string): readonly StockMovement[] {
    return this.ledger.historyFor(warehouseId, sku);
  }

  private expire(reservation: Reservation): void {
    reservation.moveTo('EXPIRED');
    this.giveBack(reservation, \`\${reservation.getOrderId()} expired\`);
  }

  private giveBack(reservation: Reservation, reference: string): void {
    for (const [sku, quantity] of reservation.getLines()) {
      const level = this.level(reservation.getWarehouseId(), sku);
      level.release(quantity);
      this.record('RELEASE', reservation.getWarehouseId(), level, quantity, reference);
    }
  }

  private record(type: MovementType, warehouseId: string, level: StockLevel, quantity: number, reference: string): void {
    this.ledger.append(this.clock.now(), type, warehouseId, level, quantity, reference);
  }

  /** Alerts only when available crosses from above the reorder level to at or below it. */
  private checkLowStock(warehouseId: string, level: StockLevel, before: number, alerts: LowStockAlert[]): void {
    const reorderLevel = this.products.get(level.getSku())!.reorderLevel;
    const after = level.getAvailable();
    if (before > reorderLevel && after <= reorderLevel) {
      alerts.push({ warehouseId, sku: level.getSku(), available: after, reorderLevel });
    }
  }

  private announce(alerts: readonly LowStockAlert[]): void {
    for (const alert of alerts) {
      for (const listener of this.listeners) {
        listener.onLowStock(alert);
      }
    }
  }

  private level(warehouseId: string, sku: string): StockLevel {
    const warehouse = this.warehouses.get(warehouseId);
    if (warehouse === undefined) {
      throw new RangeError(\`unknown warehouse: \${warehouseId}\`);
    }
    if (!this.products.has(sku)) {
      throw new RangeError(\`unknown SKU: \${sku}\`);
    }
    return warehouse.level(sku);
  }

  private find(reservationId: string): Reservation {
    const reservation = this.reservations.get(reservationId);
    if (reservation === undefined) {
      throw new RangeError(\`unknown reservation: \${reservationId}\`);
    }
    return reservation;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'If the deadline has passed but the sweep hasn’t run yet, `ship` expires the reservation first and then refuses, so a late scan can never ship stock that is back on sale. And every path that changes a count ends in `record`, so the ledger can’t miss a change.\n\nIn TypeScript, `reserve` takes `ttlMinutes` instead of a Java `Duration`, and there is no lock: no method `await`s, so one runs to the end before the next starts.\n\nNow Saturday morning as a demo.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'A delivery, a shipped order, a count correction, an expiry, a transfer and a race for the last two.',
      code: `import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;

public class Main {
    private static final DateTimeFormatter HH_MM = DateTimeFormatter.ofPattern("HH:mm").withZone(ZoneOffset.UTC);

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-11-07T10:00:00Z"));
        InventoryService inv = new InventoryService(clock);
        inv.addProduct(new Product("COOKER-5L", "Pressure cooker 5 L", 2));
        inv.addProduct(new Product("BOTTLE-1L", "Steel bottle 1 L", 5));
        inv.addWarehouse("BLR-1", "Bengaluru");
        inv.addWarehouse("PUN-1", "Pune");
        inv.subscribe(alert -> System.out.println("ALERT: " + alert.sku() + " at " + alert.warehouseId()
                + " down to " + alert.available() + " (reorder level " + alert.reorderLevel() + ")"));

        inv.receive("BLR-1", "COOKER-5L", 6, "PO-501");                  // 10:00
        inv.receive("BLR-1", "BOTTLE-1L", 20, "PO-501");

        clock.advanceMinutes(5);                                          // 10:05
        Reservation r1 = inv.reserve("OD-1001", "BLR-1", Map.of("COOKER-5L", 2, "BOTTLE-1L", 1), Duration.ofMinutes(15));
        show(r1);
        clock.advanceMinutes(5);                                          // 10:10
        inv.ship(r1.getId());

        clock.advanceMinutes(2);                                          // 10:12
        inv.adjust("BLR-1", "COOKER-5L", -1, "count: crushed box");

        clock.advanceMinutes(3);                                          // 10:15
        Reservation r2 = inv.reserve("OD-1002", "BLR-1", Map.of("COOKER-5L", 1), Duration.ofMinutes(15));
        show(r2);

        clock.advanceMinutes(20);                                         // 10:35
        System.out.println("Expired: " + inv.expireDue());
        try {
            inv.ship(r2.getId());
        } catch (IllegalStateException e) {
            System.out.println("Refused: " + e.getMessage());
        }

        clock.advanceMinutes(5);                                          // 10:40
        System.out.println("Transfer " + inv.transfer("BLR-1", "PUN-1", "COOKER-5L", 1));

        clock.advanceMinutes(1);                                          // 10:41
        show(inv.reserve("OD-1003", "BLR-1", Map.of("COOKER-5L", 2), Duration.ofMinutes(15)));
        try {
            inv.reserve("OD-1004", "BLR-1", Map.of("COOKER-5L", 2), Duration.ofMinutes(15));
        } catch (OutOfStockException e) {
            System.out.println("OD-1004: " + e.getMessage());
        }

        printHistory(inv, "BLR-1", "COOKER-5L");
        printHistory(inv, "PUN-1", "COOKER-5L");
        System.out.println("Available cookers: BLR-1 " + inv.available("BLR-1", "COOKER-5L")
                + ", PUN-1 " + inv.available("PUN-1", "COOKER-5L"));
    }

    private static void show(Reservation r) {
        System.out.println(r.getId() + " for " + r.getOrderId() + ": " + r.getStatus() + " until " + HH_MM.format(r.getExpiresAt()));
    }

    private static void printHistory(InventoryService inv, String warehouseId, String sku) {
        System.out.println("History of " + sku + " at " + warehouseId + ":");
        for (StockMovement m : inv.history(warehouseId, sku)) {
            System.out.println("  #" + m.sequence() + " " + HH_MM.format(m.at()) + " " + m.type() + " " + m.quantity()
                    + " " + m.reference() + " -> on hand " + m.onHandAfter() + ", reserved " + m.reservedAfter());
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function hhmm(date: Date): string {
  return date.toISOString().slice(11, 16);
}

function show(r: Reservation): void {
  console.log(\`\${r.getId()} for \${r.getOrderId()}: \${r.getStatus()} until \${hhmm(r.getExpiresAt())}\`);
}

function printHistory(inv: InventoryService, warehouseId: string, sku: string): void {
  console.log(\`History of \${sku} at \${warehouseId}:\`);
  for (const m of inv.history(warehouseId, sku)) {
    console.log(\`  #\${m.sequence} \${hhmm(m.at)} \${m.type} \${m.quantity} \${m.reference} -> on hand \${m.onHandAfter}, reserved \${m.reservedAfter}\`);
  }
}

const clock = new ManualClock(new Date('2026-11-07T10:00:00Z'));
const inv = new InventoryService(clock);
inv.addProduct(new Product('COOKER-5L', 'Pressure cooker 5 L', 2));
inv.addProduct(new Product('BOTTLE-1L', 'Steel bottle 1 L', 5));
inv.addWarehouse('BLR-1', 'Bengaluru');
inv.addWarehouse('PUN-1', 'Pune');
inv.subscribe({
  onLowStock: (alert) => console.log(\`ALERT: \${alert.sku} at \${alert.warehouseId} down to \${alert.available} (reorder level \${alert.reorderLevel})\`),
});

inv.receive('BLR-1', 'COOKER-5L', 6, 'PO-501'); // 10:00
inv.receive('BLR-1', 'BOTTLE-1L', 20, 'PO-501');

clock.advanceMinutes(5); // 10:05
const r1 = inv.reserve('OD-1001', 'BLR-1', new Map([['COOKER-5L', 2], ['BOTTLE-1L', 1]]), 15);
show(r1);
clock.advanceMinutes(5); // 10:10
inv.ship(r1.getId());

clock.advanceMinutes(2); // 10:12
inv.adjust('BLR-1', 'COOKER-5L', -1, 'count: crushed box');

clock.advanceMinutes(3); // 10:15
const r2 = inv.reserve('OD-1002', 'BLR-1', new Map([['COOKER-5L', 1]]), 15);
show(r2);

clock.advanceMinutes(20); // 10:35
console.log(\`Expired: \${inv.expireDue()}\`);
try {
  inv.ship(r2.getId());
} catch (e) {
  console.log(\`Refused: \${e instanceof Error ? e.message : String(e)}\`);
}

clock.advanceMinutes(5); // 10:40
console.log(\`Transfer \${inv.transfer('BLR-1', 'PUN-1', 'COOKER-5L', 1)}\`);

clock.advanceMinutes(1); // 10:41
show(inv.reserve('OD-1003', 'BLR-1', new Map([['COOKER-5L', 2]]), 15));
try {
  inv.reserve('OD-1004', 'BLR-1', new Map([['COOKER-5L', 2]]), 15);
} catch (e) {
  if (!(e instanceof OutOfStockException)) {
    throw e;
  }
  console.log(\`OD-1004: \${e.message}\`);
}

printHistory(inv, 'BLR-1', 'COOKER-5L');
printHistory(inv, 'PUN-1', 'COOKER-5L');
console.log(\`Available cookers: BLR-1 \${inv.available('BLR-1', 'COOKER-5L')}, PUN-1 \${inv.available('PUN-1', 'COOKER-5L')}\`);`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Output (the same from the Java and TypeScript versions).',
      code: `R-1 for OD-1001: ACTIVE until 10:20
ALERT: COOKER-5L at BLR-1 down to 2 (reorder level 2)
R-2 for OD-1002: ACTIVE until 10:30
Expired: 1
Refused: reservation R-2 is EXPIRED
ALERT: COOKER-5L at BLR-1 down to 2 (reorder level 2)
Transfer TR-1
R-3 for OD-1003: ACTIVE until 10:56
OD-1004: COOKER-5L at BLR-1: wanted 2, only 0 available
History of COOKER-5L at BLR-1:
  #1 10:00 RECEIVE 6 PO-501 -> on hand 6, reserved 0
  #4 10:05 RESERVE 2 OD-1001 -> on hand 6, reserved 2
  #6 10:10 SHIP 2 OD-1001 -> on hand 4, reserved 0
  #7 10:12 ADJUST -1 count: crushed box -> on hand 3, reserved 0
  #8 10:15 RESERVE 1 OD-1002 -> on hand 3, reserved 1
  #9 10:35 RELEASE 1 OD-1002 expired -> on hand 3, reserved 0
  #10 10:40 TRANSFER_OUT 1 TR-1 -> on hand 2, reserved 0
  #12 10:41 RESERVE 2 OD-1003 -> on hand 2, reserved 2
History of COOKER-5L at PUN-1:
  #11 10:40 TRANSFER_IN 1 TR-1 -> on hand 1, reserved 0
Available cookers: BLR-1 0, PUN-1 1`,
    },
    {
      kind: 'text',
      text: '**What just happened.** The history explains every number Lakshmi sees. The cooker count went 6, 4, 3, 2, and each step has a line with a reason: an order shipped, a crushed box, a transfer to Pune. Neha’s expired promise is there too, held and then released.\n\nThe alert fired twice, each time the cooker crossed down to 2, and stayed quiet when it fell from 2 to 0. The late scan of R-2 was refused, and Fatima’s order failed without touching anything. The gaps in the numbers are other lines: #2, #3 and #5 are the bottle’s, and #11 is Pune’s. One ledger numbers every movement in every warehouse.',
    },
    {
      kind: 'text',
      text: 'The last demo uses real threads, so it’s Java only. In each of 500 rounds, BLR-1 receives 2 cookers, and two threads try to reserve both at the same instant. A `CountDownLatch` holds both threads at a starting line until `countDown` lets them go together. The winner’s reservation is shipped, so every round starts from zero.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ConcurrentDemo.java',
      caption: 'Java only: two threads race for the last two cookers, 500 times.',
      code: `import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class ConcurrentDemo {
    public static void main(String[] args) throws Exception {
        InventoryService inv = new InventoryService(new ManualClock(Instant.parse("2026-11-07T10:41:00Z")));
        inv.addProduct(new Product("COOKER-5L", "Pressure cooker 5 L", 2));
        inv.addWarehouse("BLR-1", "Bengaluru");

        int winners = 0;
        int soldOut = 0;
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            for (int round = 1; round <= 500; round++) {
                inv.receive("BLR-1", "COOKER-5L", 2, "PO-" + round);
                CountDownLatch start = new CountDownLatch(1);
                List<Future<Reservation>> calls = new ArrayList<>();
                for (String orderId : List.of("A-" + round, "B-" + round)) {
                    calls.add(pool.submit(() -> {
                        start.await(); // wait at the starting line
                        return inv.reserve(orderId, "BLR-1", Map.of("COOKER-5L", 2), Duration.ofMinutes(15));
                    }));
                }
                start.countDown(); // go
                for (Future<Reservation> call : calls) {
                    try {
                        inv.ship(call.get().getId());
                        winners++;
                    } catch (ExecutionException e) {
                        if (!(e.getCause() instanceof OutOfStockException)) {
                            throw e;
                        }
                        soldOut++;
                    }
                }
            }
        }
        System.out.println("rounds: 500, winners: " + winners + ", sold out: " + soldOut);
        System.out.println("available now: " + inv.available("BLR-1", "COOKER-5L")
                + ", movements: " + inv.history("BLR-1", "COOKER-5L").size());
    }
}
// rounds: 500, winners: 500, sold out: 500
// available now: 0, movements: 1500`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Every round had exactly one winner and one "sold out", however the threads interleaved. The ledger holds 1,500 lines: a receive, a reserve and a ship per round, and nothing for the refused calls.\n\nNow delete `synchronized (this)` from `reserve` and run it. It soon breaks: in some round both threads pass the check before either changes the count, and both reserve. Four cookers are promised with two on the shelf, and the demo crashes when it tries to ship them. Without the lock, the guarantee is gone.',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      columns: ['Decision', 'Principle or pattern', 'Why'],
      rows: [
        ['Every change is a movement in an append-only ledger', 'Audit trail; close to [event sourcing](lesson:system-design/event-sourcing-and-cqrs)', 'Every count can be explained.'],
        ['Store on hand and reserved; work out available', 'One source of truth', 'The counts never disagree.'],
        ['Only the service changes stock', '[Facade](lesson:facade); [encapsulation](lesson:encapsulation)', 'No change skips its movement.'],
        ['Reservations expire; a sweep releases them', 'Leases with expiry', 'Unkept promises end by themselves.'],
        ['Alerts go to `StockListener`s', '[Observer](lesson:observer)', 'New channels need no service change.'],
        ['Alert on crossing, after the lock', 'Edge-triggered events', 'One message per drop; no listener slows orders.'],
        ['Time from an injected `Clock`', '[Designing for testability](lesson:designing-for-testability)', 'Expiry is testable to the minute.'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** Keeping only the movements, with no stored counts, is the purest design: a count is the sum of its lines. It gets slower as history grows, so we store the counts too and can check them against the history, as the [Digital Wallet](lesson:project-digital-wallet) does with its ledger. Expiring reservations lazily, only when someone looks, leaves counts wrong until someone happens to look. A sweep that runs every minute keeps them true within a minute.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'One lock for the whole service is simple and correct, but every order waits for every other, even in other cities. The next step is a lock per warehouse, or per stock level. A reservation then locks its SKUs in sorted order, which its `TreeMap` already gives, and a transfer locks its two warehouses in id order, exactly like the wallet’s accounts.\n\nIn a database, the same guarantee becomes one conditional update inside a transaction, such as "add 2 to reserved where on hand minus reserved is at least 2", followed by an insert into the movements table ([Transactions and ACID](lesson:system-design/transactions-and-acid)). If the update changes no row, the stock wasn’t there.',
    },
    {
      kind: 'table',
      columns: ['Edge case', 'What the design does'],
      rows: [
        ['Two orders want the last units', 'One lock around check and change: one wins, the other gets `OutOfStockException`.'],
        ['One line of a reservation is short', 'Nothing is reserved: every line is checked before any changes.'],
        ['A shopper walks away mid-payment', 'The sweep expires the reservation and writes a `RELEASE`.'],
        ['A packer scans an expired reservation', '`ship` expires it if needed, then refuses.'],
        ['A count finds fewer units than reserved', '`adjust` refuses. Someone must first release a reservation, which is a business decision.'],
        ['Stock keeps falling below the reorder level', 'One alert at the crossing, none while it stays below.'],
        ['A listener throws or is slow', 'It runs after the lock is released, so stock stays correct and other orders don’t wait. Its exception would still reach the caller, so a real listener should catch its own errors, hand the alert to a queue and return.'],
      ],
    },
    {
      kind: 'think',
      question: 'A teammate suggests fixing Monday’s mystery by editing the wrong movement: change the 10:12 adjustment from -1 to 0. What’s wrong with that?',
      answer: 'The ledger stops being evidence. Its whole point is that every line was true when written, so anyone can replay it and trust the result. If a line can change, nobody can tell an honest correction from a cover-up. The fix is a new line: an `ADJUST +1` with a reference like "count: box found, see #7". The old line stays, and the new one explains it. Banks fix passbooks the same way.',
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**Goods in transit.** A truck to Pune takes a day. Split `transfer` into `dispatch`, which writes `TRANSFER_OUT`, and `arrive`, which writes `TRANSFER_IN`. Units on the truck count in neither warehouse.',
        '**Automatic purchase orders.** A new `StockListener` drafts a purchase order when a SKU crosses its reorder level. The service doesn’t change.',
        '**Choosing a warehouse.** A `FulfillmentStrategy` picks which warehouse reserves for an order, say the nearest with enough stock: the [Strategy](lesson:strategy) pattern.',
        '**Batches and expiry dates.** For medicines or milk, split a stock level into batches with their own expiry dates, and ship the oldest first.',
        '**Old reservations.** Finished reservations stay in the map forever. Archive them after a day; the ledger lines already tell their story.',
      ],
    },
    {
      kind: 'text',
      text: '`StockLevel`, the ledger and the reservation states survive all five extensions. **Change stock only through movements, and the history will always explain the count.**',
    },
  ],
  takeaways: [
    'Never just change a count: record every change as a movement in an append-only ledger, with the counts after it.',
    'Store on hand and reserved, and work out available, so the numbers can never disagree.',
    'Reserve all lines or none, checking and changing under one lock; a check made outside the lock goes stale.',
    'Give every reservation a deadline, and let a sweep release the ones nobody shipped or released.',
    'Send low-stock alerts to listeners when stock crosses the reorder level, and send them after releasing the lock.',
  ],
  explainIt:
    'Each warehouse keeps a `StockLevel` per SKU with on-hand and reserved counts; available is worked out, never stored. An `InventoryService` is the only way to change stock, and every change appends a `StockMovement` with the counts after it to an append-only ledger. Reservations are all or nothing: check every line, then change every line, under one lock, with a deadline from an injected clock. A scheduled sweep expires the ones nobody shipped or released. When available crosses a reorder level, `StockListener`s hear about it after the lock is released. At scale I’d lock per warehouse in a fixed order, or use conditional updates in a database transaction.',
  references: [
    {
      title: 'Event Sourcing',
      url: 'https://martinfowler.com/eaaDev/EventSourcing.html',
      source: 'Martin Fowler',
      note: 'Storing every change as a sequence of events, and rebuilding state from them: the idea behind the stock ledger.',
    },
    {
      title: 'Observer',
      url: 'https://refactoring.guru/design-patterns/observer',
      source: 'Refactoring.Guru',
      note: 'The pattern behind `StockListener`, with diagrams and examples.',
    },
    {
      title: 'CountDownLatch (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CountDownLatch.html',
      source: 'Oracle Java API documentation',
      note: 'The starting line used in the concurrent demo to release both threads at once.',
    },
  ],
});
