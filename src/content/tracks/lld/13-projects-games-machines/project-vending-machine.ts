import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram ---------- */

const cMachine: DiagramNode = {
  id: 'vm',
  label: 'VendingMachine',
  kind: 'class',
  x: 200,
  y: 104,
  members: [
    '- data: MachineData',
    '- static STATES: Map<StateName, VendingState>',
    '---',
    '+ insertCoin(coin: Coin): String',
    '+ selectProduct(product: Product): String',
    '+ cancel(): String',
    '+ dispense(): String',
    '+ restock(): String',
    '+ removeAllStock(): String',
  ],
  info: '**VendingMachine** is the context: the object the buttons, the motor and the operator’s panel call. Each method passes the request to the current state object.',
};

const cData: DiagramNode = {
  id: 'data',
  label: 'MachineData',
  kind: 'class',
  x: 620,
  y: 120,
  hidden: true,
  members: [
    '- state: StateName',
    '- balanceRupees: int',
    '- selected: Product',
    '- inventory: Inventory',
    '---',
    '+ moveTo(next: StateName): void',
    '+ addCoin(coin: Coin): void',
    '+ takeBalance(): int',
    '+ select(product: Product): void',
    '+ clearSelection(): void',
    '+ getInventory(): Inventory',
  ],
  info: '**MachineData** holds everything that changes: the current state name, the rupees inserted, the chosen product and the stock. State objects read it and change it.',
};

const cStateName: DiagramNode = {
  id: 'sname',
  label: 'StateName',
  kind: 'class',
  stereotype: 'enum',
  x: 620,
  y: 345,
  hidden: true,
  members: ['IDLE', 'HAS_MONEY', 'DISPENSING', 'OUT_OF_SERVICE'],
  info: '**StateName** lists the four states. The data stores the current name, and each state object names the next state with it instead of referring to another state class.',
};

const cState: DiagramNode = {
  id: 'state',
  label: 'VendingState',
  kind: 'class',
  stereotype: 'interface',
  x: 230,
  y: 347,
  hidden: true,
  members: [
    '+ insertCoin(m: MachineData, coin: Coin): String',
    '+ selectProduct(m: MachineData, product: Product): String',
    '+ cancel(m: MachineData): String',
    '+ dispense(m: MachineData): String',
    '+ restock(m: MachineData): String',
    '+ removeAllStock(m: MachineData): String',
  ],
  info: '**VendingState** has one method per thing the machine can be asked to do. Every state must answer every request, even when the answer is "no".',
};

const cIdle: DiagramNode = { id: 'idle', label: 'IdleState', kind: 'class', x: 100, y: 488, hidden: true, members: [], info: '**IdleState**: waiting for a customer. A coin starts a purchase.' };
const cHas: DiagramNode = { id: 'has', label: 'HasMoneyState', kind: 'class', x: 290, y: 488, hidden: true, members: [], info: '**HasMoneyState**: money is in. It takes more coins, a product choice, or a cancel.' };
const cDisp: DiagramNode = { id: 'disp', label: 'DispensingState', kind: 'class', x: 480, y: 488, hidden: true, members: [], info: '**DispensingState**: the sale is decided and the item is dropping. It refuses everything except `dispense`.' };
const cOut: DiagramNode = { id: 'out', label: 'OutOfServiceState', kind: 'class', x: 680, y: 488, hidden: true, members: [], info: '**OutOfServiceState**: every product is sold out. It returns coins at once and waits for a restock.' };

/* ---------- Diagram: the types the states work with ---------- */

const tProduct: DiagramNode = {
  id: 'product',
  label: 'Product',
  kind: 'class',
  stereotype: 'enum',
  x: 130,
  y: 100,
  hidden: true,
  members: ['WATER', 'COLD_DRINK', 'CHIPS', '---', '+ getLabel(): String', '+ getPriceRupees(): int'],
  info: '**Product**: the three things the machine sells, each with the name on the display and a price in whole rupees.',
};

const tInventory: DiagramNode = {
  id: 'inv',
  label: 'Inventory',
  kind: 'class',
  x: 440,
  y: 110,
  hidden: true,
  members: [
    '+ static CAPACITY: int',
    '- counts: Map<Product, Integer>',
    '---',
    '+ isInStock(product: Product): boolean',
    '+ takeOne(product: Product): void',
    '+ refillAll(): void',
    '+ removeAll(): void',
    '+ isAllSoldOut(): boolean',
    '+ isAllFull(): boolean',
  ],
  info: '**Inventory** counts the items in each slot, up to 3 per slot. It’s created outside the machine and handed in, so the line from `MachineData` is an aggregation.',
};

const tData: DiagramNode = {
  id: 'data',
  label: 'MachineData',
  kind: 'class',
  x: 260,
  y: 335,
  hidden: true,
  members: ['- balanceRupees: int', '- inventory: Inventory', '---', '+ addCoin(coin: Coin): void', '+ takeBalance(): int'],
  info: '**MachineData**, showing only the parts that touch stock and money. Its other fields and methods are in the diagram above.',
};

const tCoin: DiagramNode = {
  id: 'coin',
  label: 'Coin',
  kind: 'class',
  stereotype: 'enum',
  x: 710,
  y: 100,
  hidden: true,
  members: ['TEN', 'FIVE', 'TWO', 'ONE', '---', '+ getRupees(): int'],
  info: '**Coin**: the four accepted coins, declared largest first, because change-making walks them in that order.',
};

const tChange: DiagramNode = {
  id: 'change',
  label: 'ChangeMaker',
  kind: 'class',
  x: 620,
  y: 340,
  hidden: true,
  members: ['+ static makeChange(rupees: int): List<Coin>', '+ static format(coins: List<Coin>): String'],
  info: '**ChangeMaker** turns an amount into coins, largest first, and formats a list of coins for the display. It has only static methods.',
};

/* ---------- Diagram 2: the state machine ---------- */

const stIdle: DiagramNode = { id: 'Idle', label: 'Idle', kind: 'generic', x: 120, y: 90, w: 150, info: 'No customer money in the machine, and at least one product in stock. The machine starts here.' };
const stHas: DiagramNode = { id: 'HasMoney', label: 'HasMoney', kind: 'generic', x: 680, y: 90, w: 150, info: 'A customer has put in money that isn’t spent or refunded yet.' };
const stDisp: DiagramNode = { id: 'Dispensing', label: 'Dispensing', kind: 'generic', x: 680, y: 370, w: 150, info: 'A product is paid for and dropping. Stock goes down and change is paid when `dispense` runs.' };
const stOut: DiagramNode = { id: 'OutOfService', label: 'OutOfService', kind: 'generic', x: 120, y: 370, w: 150, info: 'Every product is sold out, or the operator removed all stock. Coins come straight back.' };

/* ---------- Diagram 3: one purchase at run time ---------- */

const rCode: DiagramNode = { id: 'code', label: 'Your code', sublabel: 'the buttons', kind: 'generic', x: 90, y: 210, w: 140, info: 'The buttons, the coin slot and the motor controller. Each one calls a method on the machine.' };
const rVm: DiagramNode = { id: 'vm', label: 'vm: VendingMachine', kind: 'object', x: 330, y: 210, w: 190, info: 'The context. It looks up the object for the current state and passes the request on, together with the machine data.' };
const rData: DiagramNode = { id: 'data', label: 'data: MachineData', kind: 'object', x: 330, y: 370, w: 180, info: 'The machine’s changing data: state name, balance, selected product and stock.' };
const rIdle: DiagramNode = { id: 'idle', label: 'idle: IdleState', kind: 'object', x: 640, y: 60, w: 250, info: 'The shared `IdleState` object. It holds no data of its own.' };
const rHas: DiagramNode = { id: 'has', label: 'hasMoney: HasMoneyState', kind: 'object', x: 640, y: 170, w: 250, info: 'The shared `HasMoneyState` object. Like every state object, it keeps nothing between calls.' };
const rDisp: DiagramNode = { id: 'disp', label: 'dispensing: DispensingState', kind: 'object', x: 640, y: 280, w: 250, info: 'The shared `DispensingState` object. It finishes the sale when the motor reports the drop.' };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 9:40 pm on platform 4 at Pune station. Arjun’s train is running 25 minutes late, and he’s hungry. The vending machine by the stairs sells water for ₹20, a cold drink for ₹40 and chips for ₹15. He has two ₹10 coins. He drops one in and presses Chips. The screen says "Insert ₹5 more". He drops in the second coin, presses Chips again, and a packet falls, with a ₹5 coin rattling into the tray.\n\nLook at what that Chips button just did. With no money in, it should ask for money. With ₹10 in, it asked for ₹5 more. With ₹20 in, it sold chips. And if Arjun had pressed it while the packet was falling, nothing should happen. One button, four meanings. What the button means depends on what the machine is doing at that moment.',
    },
    {
      kind: 'text',
      text: 'The first design most of us write keeps a `status` field and puts a `switch` on it inside every method. Picture `selectProduct` in that version: a case for idle, one for has-money, one for dispensing, one for out-of-service. Then `insertCoin` gets the same four cases, and so do `cancel`, `dispense`, `restock` and `removeAllStock`. That’s 24 cases spread over six methods.\n\nNow the station manager wants a Maintenance mode. You open all six methods and add a case to each. The rule "after the last item, go out of service" hides inside one case of one switch, and nobody can find it a month later.',
    },
    { kind: 'heading', text: 'One small object per situation' },
    {
      kind: 'text',
      text: 'Turn it around. Give each situation its own small object, with its own answer for every button. When a button is pressed, the machine doesn’t think. It asks the object for the current situation, and that object decides what happens and which situation comes next.\n\nThis idea has a name: the [State](lesson:state) pattern. Each situation is a **state**, and each gets one class. The machine itself only passes requests along.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The cards at the canteen counter',
      text: 'Kabir has just started at the station canteen. The manager has pinned four laminated cards by the till: **No customer**, **Customer has paid**, **Handing over food** and **Sold out**. Each card says what to do for anything that can happen: a customer offers money, asks for a dish, or changes their mind. It also says which card to put up next.\n\nKabir doesn’t memorise rules. Whatever happens, he reads the card that’s showing and does exactly what it says. The cards hold no money. The cash drawer and the shelf stay the same whichever card is up, and the canteen on the next platform can use the same four cards.',
    },
    {
      kind: 'table',
      caption: 'Every part of the canteen has a partner in the design.',
      columns: ['At the canteen', 'In the pattern', 'In the vending machine'],
      rows: [
        ['Kabir at the till', 'Context', '`VendingMachine`'],
        ['The four cards', 'State objects', '`IdleState`, `HasMoneyState`, `DispensingState`, `OutOfServiceState`'],
        ['What every card must cover', 'State interface', '`VendingState`, with one method per button'],
        ['"Now put up the Customer has paid card"', 'Transition', '`m.moveTo(StateName.HAS_MONEY)`'],
        ['The cash drawer and the shelf', 'The changing data', '`MachineData`, passed to every state call'],
        ['The same cards on the next platform', 'Shared state objects', 'One object per state, kept in a `static` map'],
      ],
    },
    {
      kind: 'text',
      text: 'The machine never decides anything itself. **It asks the card that’s showing.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Context', meaning: 'The object the outside world calls. Here, `VendingMachine`. It passes every request to the current state object.' },
        { term: 'State object', meaning: 'An object that holds the behavior for one state, such as `HasMoneyState`. It decides what a request does and which state comes next.' },
        { term: 'Transition', meaning: 'A move from one state to another, caused by an event such as inserting a coin.' },
        { term: 'Balance', meaning: 'The money the current customer has put in and not yet spent or got back.' },
        { term: 'Change-making', meaning: 'Working out which coins add up to the change owed.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'text',
      text: 'Before drawing a single class, ask the questions an interviewer expects. Each answer removes a guess from the design.',
    },
    {
      kind: 'table',
      caption: 'Clarifying questions and the answers we design for.',
      columns: ['Question', 'Answer for this project'],
      rows: [
        ['Which coins?', '₹1, ₹2, ₹5 and ₹10 coins. No notes, no cards, no UPI.'],
        ['Which products and prices?', 'Water ₹20, Cold drink ₹40, Chips ₹15. Each slot holds at most 3 items. The machine starts with 3, 2 and 1.'],
        ['Can a customer cancel?', 'Yes, until the item starts dropping. All the money they put in comes back.'],
        ['How is change paid?', 'Largest coin first. We assume the machine never runs out of coins.'],
        ['What happens when everything is sold out?', 'The machine goes out of service and returns any coin at once.'],
        ['What can the operator do?', 'Refill every slot to 3, or remove all stock. Removing stock is refused while a customer has money in the machine, and both are refused while an item is dropping.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** insert coins, choose a product, cancel and get a refund, receive the item and change, sold-out handling, operator restock and removal.',
        '**Out of scope:** UPI and card payments, counting how many coins of each kind the machine holds, prices that change, and remote monitoring. The extensions section shows where the first two would go.',
      ],
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'table',
      caption: 'Each type and what it is responsible for.',
      columns: ['Type', 'Responsibility'],
      rows: [
        ['`Coin`, `Product`', 'Enums for the accepted coins and for the products with their prices.'],
        ['`Inventory`', 'How many of each product are left. Refuses to sell what it doesn’t have.'],
        ['`ChangeMaker`', 'Turns an amount into coins, largest first.'],
        ['`StateName`', 'The names of the four states.'],
        ['`MachineData`', 'The data that changes: state name, balance, selected product, inventory.'],
        ['`VendingState`', 'The interface every state implements: one method per request.'],
        ['`IdleState`, `HasMoneyState`, `DispensingState`, `OutOfServiceState`', 'The behavior of one state each. They decide the outcome and the next state.'],
        ['`VendingMachine`', 'The context: the public API the buttons call. Passes each request to the current state.'],
      ],
    },
    { kind: 'heading', text: 'The class diagram' },
    {
      kind: 'text',
      text: 'The State pattern has three parts: a context, a state interface, and one class per state. In the textbook shape, each state object points back at its context. Refactoring.Guru notes that "State objects may store a backreference to the context object."\n\nOur design takes a slightly different route, the same one the lab below uses. Remember the canteen cards: they don’t hold the cash. In the same way, the changing data lives in its own small class, `MachineData`, and the machine hands it to the state with every call. The state objects then hold no data at all, so one shared object per state is enough.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The vending machine with the State pattern',
        width: 800,
        height: 520,
        nodes: [cMachine, cData, cStateName, cState, cIdle, cHas, cDisp, cOut],
        edges: [
          { id: 'vm-data', from: 'vm', to: 'data', relation: 'composition', fromLabel: '1', toLabel: '1', hidden: true },
          { id: 'data-sname', from: 'data', to: 'sname', relation: 'association', hidden: true },
          { id: 'vm-state', from: 'vm', to: 'state', relation: 'association', toLabel: '4', hidden: true },
          { id: 'state-data', from: 'state', to: 'data', relation: 'dependency', hidden: true },
          { id: 'idle-state', from: 'idle', to: 'state', relation: 'implements', hidden: true },
          { id: 'has-state', from: 'has', to: 'state', relation: 'implements', hidden: true },
          { id: 'disp-state', from: 'disp', to: 'state', relation: 'implements', hidden: true },
          { id: 'out-state', from: 'out', to: 'state', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'The context',
            caption: '`VendingMachine` is what the buttons call: Kabir at the till. Its methods return a short message for the machine’s display. It makes no decisions itself.',
            focus: ['vm'],
          },
          {
            title: 'The data that changes',
            caption: 'The machine creates one `MachineData` and owns it for life, which is composition. It holds the state name, the balance in rupees, the chosen product and the stock.',
            show: ['data', 'vm-data'],
            focus: ['vm', 'data'],
            activeEdges: ['vm-data'],
          },
          {
            title: 'The state names',
            caption: '`StateName` is an enum of the four states. `MachineData` keeps the current one in a single field, and each state object names the next state with it.',
            show: ['sname', 'data-sname'],
            focus: ['data', 'sname'],
            activeEdges: ['data-sname'],
          },
          {
            title: 'The state contract',
            caption: '`VendingState` has one method per request. Each takes the `MachineData` as a parameter, which the dashed dependency arrow shows. The machine keeps a map of four state objects, one per `StateName`.',
            show: ['state', 'vm-state', 'state-data'],
            focus: ['vm', 'state', 'data'],
            activeEdges: ['vm-state', 'state-data'],
          },
          {
            title: 'Idle',
            caption: '`IdleState` implements the interface. Only a coin starts something here. Every other customer button gets a polite "no".',
            show: ['idle', 'idle-state'],
            focus: ['idle', 'state'],
            activeEdges: ['idle-state'],
          },
          {
            title: 'Has money',
            caption: '`HasMoneyState` accepts more coins, a product choice (if it’s paid for and in stock) or a cancel.',
            show: ['has', 'has-state'],
            focus: ['has', 'state'],
            activeEdges: ['has-state'],
          },
          {
            title: 'Dispensing',
            caption: '`DispensingState` lowers the stock and pays change when `dispense` is called. It refuses coins, choices and cancels.',
            show: ['disp', 'disp-state'],
            focus: ['disp', 'state'],
            activeEdges: ['disp-state'],
          },
          {
            title: 'Out of service',
            caption: '`OutOfServiceState` returns every coin and waits for a restock. The four state classes never refer to each other: they name the next state with `StateName`.',
            show: ['out', 'out-state'],
            focus: ['out', 'state'],
            activeEdges: ['out-state'],
          },
          {
            title: 'The whole pattern',
            caption: 'The machine makes no decisions. It reads the state name from the data, looks up that state object and passes the request on. Each state class decides what the button does and which name comes next.',
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Four cards, one till, one cash drawer. **The data stays put; only the card that’s showing changes.**\n\nThe cards lean on a few small helpers: the products, the stock, the coins and the change.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Products, stock, coins and change',
        width: 800,
        height: 420,
        nodes: [tProduct, tInventory, tData, tCoin, tChange],
        edges: [
          { id: 'inv-product', from: 'inv', to: 'product', relation: 'association', hidden: true },
          { id: 'data-inv', from: 'data', to: 'inv', relation: 'aggregation', hidden: true },
          { id: 'change-coin', from: 'change', to: 'coin', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'Three products',
            caption: '`Product` is an enum. Each value knows its label for the display and its price in whole rupees: Water ₹20, Cold drink ₹40, Chips ₹15.',
            show: ['product'],
            focus: ['product'],
          },
          {
            title: 'The stock',
            caption: '`Inventory` keeps a count per product, at most `CAPACITY` (3) per slot. It answers `isInStock`, and `takeOne` refuses a product it doesn’t have.',
            show: ['inv', 'inv-product'],
            focus: ['inv', 'product'],
            activeEdges: ['inv-product'],
          },
          {
            title: 'Handed to the machine data',
            caption: '`MachineData` holds the inventory but doesn’t create it. The inventory is built outside and handed in, so the line is an aggregation (hollow diamond). An operator could, in principle, move it to another machine.',
            show: ['data', 'data-inv'],
            focus: ['data', 'inv'],
            activeEdges: ['data-inv'],
          },
          {
            title: 'Four coins',
            caption: '`Coin` lists the accepted coins, largest first, each with its value in rupees. `addCoin` on the machine data takes one of them.',
            show: ['coin'],
            focus: ['coin', 'data'],
          },
          {
            title: 'Change, largest coin first',
            caption: '`ChangeMaker` has only static methods, so their names are underlined. `makeChange(5)` returns one ₹5 coin, and `format` turns a list of coins into text for the display.',
            show: ['change', 'change-coin'],
            focus: ['change', 'coin'],
            activeEdges: ['change-coin'],
          },
          {
            title: 'Small classes, one job each',
            caption: 'None of these types knows about states. The state objects use them: they ask the inventory, change the balance, and call `ChangeMaker` for refunds and change.',
          },
        ],
      },
    },
    { kind: 'heading', text: 'The states and their transitions' },
    {
      kind: 'text',
      text: 'The class diagram shows structure. A state diagram, as in [State diagrams](lesson:state-diagrams), shows behavior: which event moves the machine from which state to which. Text in square brackets is a **guard**: a condition that must be true for the move to happen.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The four states and the events that move between them',
        width: 800,
        height: 430,
        nodes: [stIdle, stHas, stDisp, stOut],
        edges: [
          { id: 'i-h', from: 'Idle', to: 'HasMoney', label: 'insertCoin', curve: -24, hidden: true },
          { id: 'h-i', from: 'HasMoney', to: 'Idle', label: 'cancel', curve: -24, hidden: true },
          { id: 'h-d', from: 'HasMoney', to: 'Dispensing', label: 'selectProduct [paid, in stock]', hidden: true },
          { id: 'd-i', from: 'Dispensing', to: 'Idle', label: 'dispense [stock left]', hidden: true },
          { id: 'd-o', from: 'Dispensing', to: 'OutOfService', label: 'dispense [all sold out]', hidden: true },
          { id: 'i-o', from: 'Idle', to: 'OutOfService', label: 'removeAllStock', curve: 24, hidden: true },
          { id: 'o-i', from: 'OutOfService', to: 'Idle', label: 'restock', curve: 24, hidden: true },
        ],
        steps: [
          {
            title: 'The machine starts in Idle',
            caption: 'No money is in the machine, and there is stock to sell.',
            focus: ['Idle'],
            nodeState: { Idle: { tone: 'ok', badge: 'start' } },
          },
          {
            title: 'A coin starts a purchase',
            caption: '`insertCoin` in Idle adds the coin to the balance and moves to HasMoney. More coins in HasMoney only add to the balance and stay there.',
            show: ['i-h'],
            focus: ['Idle', 'HasMoney'],
            activeEdges: ['i-h'],
          },
          {
            title: 'Cancel gives the money back',
            caption: '`cancel` in HasMoney refunds the whole balance and returns to Idle.',
            show: ['h-i'],
            focus: ['HasMoney', 'Idle'],
            activeEdges: ['h-i'],
          },
          {
            title: 'A paid choice starts the drop',
            caption: '`selectProduct` moves to Dispensing only if the product is in stock and the balance covers its price. Otherwise the machine answers "Sold out" or "Insert ₹5 more" and stays in HasMoney.',
            show: ['h-d'],
            focus: ['HasMoney', 'Dispensing'],
            activeEdges: ['h-d'],
          },
          {
            title: 'Back to Idle',
            caption: '`dispense` lowers the stock by one and pays the change. If anything is left to sell, the machine returns to Idle.',
            show: ['d-i'],
            focus: ['Dispensing', 'Idle'],
            activeEdges: ['d-i'],
          },
          {
            title: 'The last item',
            caption: 'If that was the last item of every product, `dispense` moves to OutOfService instead.',
            show: ['d-o'],
            focus: ['Dispensing', 'OutOfService'],
            activeEdges: ['d-o'],
          },
          {
            title: 'The operator empties the machine',
            caption: '`removeAllStock` works only from Idle. In HasMoney a customer’s money is inside, and in Dispensing an item is dropping, so both refuse.',
            show: ['i-o'],
            focus: ['Idle', 'OutOfService'],
            activeEdges: ['i-o'],
          },
          {
            title: 'A restock reopens it',
            caption: '`restock` fills every slot to 3. From OutOfService it also moves back to Idle. In Idle or HasMoney it fills the slots and stays put.',
            show: ['o-i'],
            focus: ['OutOfService', 'Idle'],
            activeEdges: ['o-i'],
          },
          {
            title: 'Every other button stays put',
            caption: 'Any pair of state and request without an arrow keeps the machine where it is. The state object still answers: a coin in Dispensing or OutOfService comes straight back, for example.',
            focus: ['Idle', 'HasMoney', 'Dispensing', 'OutOfService'],
            activeEdges: ['i-h', 'h-i', 'h-d', 'd-i', 'd-o', 'i-o', 'o-i'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Seven arrows cover everything that moves the machine. **Every other press is answered, but goes nowhere.**',
    },
    { kind: 'heading', text: 'Key flow: chips for ₹15, paid with two ₹10 coins' },
    {
      kind: 'text',
      text: 'Let’s replay Arjun’s purchase with objects. He presses Chips before paying, puts in ₹10, presses Chips too early, adds another ₹10 and buys Chips for ₹15. Then he presses Cancel, too late. Watch who decides at each step. The machine only looks up the current state object and passes the request on.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One purchase, step by step',
        width: 800,
        height: 410,
        nodes: [rCode, rVm, rData, rIdle, rHas, rDisp],
        edges: [
          { id: 'c-v', from: 'code', to: 'vm' },
          { id: 'v-d', from: 'vm', to: 'data' },
          { id: 'v-i', from: 'vm', to: 'idle' },
          { id: 'v-h', from: 'vm', to: 'has' },
          { id: 'v-x', from: 'vm', to: 'disp' },
          { id: 'i-d', from: 'idle', to: 'data', curve: 50 },
          { id: 'h-d', from: 'has', to: 'data' },
          { id: 'x-d', from: 'disp', to: 'data' },
        ],
        steps: [
          {
            title: 'Waiting in Idle',
            caption: 'Arjun walks up. The machine is in Idle with no money in it, and the slots hold the starting stock.',
            focus: ['vm', 'data'],
            inspect: [{ label: 'data', content: 'state    = IDLE\nbalance  = ₹0\nselected = none\nstock    = Water 3, Cold drink 2, Chips 1', language: 'text' }],
          },
          {
            title: 'Chips, with no money',
            caption: 'Arjun presses Chips before putting in a coin. The state is IDLE, so the request goes to `IdleState`, which answers "Insert money first" and changes nothing.',
            focus: ['code', 'vm', 'idle'],
            activeEdges: ['c-v', 'v-i'],
            packets: [
              { path: ['code', 'vm', 'idle'], label: 'selectProduct' },
              { path: ['idle', 'vm', 'code'], label: 'Insert money first', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'A ₹10 coin goes in',
            caption: 'The coin slot calls `vm.insertCoin(TEN)`.',
            focus: ['code', 'vm'],
            activeEdges: ['c-v'],
            packets: [{ path: ['code', 'vm'], label: 'insertCoin(₹10)' }],
          },
          {
            title: 'The machine asks the Idle object',
            caption: 'The machine reads the state name from the data: IDLE. It looks up the shared `IdleState` object and calls its `insertCoin`, passing the data along.',
            focus: ['vm', 'data', 'idle'],
            activeEdges: ['v-d', 'v-i'],
            packets: [
              { path: ['vm', 'data'], label: 'getState()' },
              { path: ['data', 'vm'], label: 'IDLE', tone: 'response', delay: 1 },
              { path: ['vm', 'idle'], label: 'insertCoin(data)', delay: 2 },
            ],
          },
          {
            title: 'Idle decides',
            caption: '`IdleState` adds ₹10 to the balance and moves the machine to HAS_MONEY, then answers "Balance ₹10". From now on, `HasMoneyState` answers every button.',
            focus: ['code', 'vm', 'idle', 'data'],
            activeEdges: ['i-d', 'v-i', 'c-v'],
            packets: [
              { path: ['idle', 'data'], label: 'addCoin, moveTo', tone: 'data' },
              { path: ['idle', 'vm', 'code'], label: 'Balance ₹10', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'data', content: 'state    = HAS_MONEY\nbalance  = ₹10\nselected = none', language: 'text' }],
          },
          {
            title: 'Chips, too early',
            caption: 'Arjun presses Chips with only ₹10 in. The request goes to `HasMoneyState` now. It sees ₹10 against a price of ₹15, answers "Insert ₹5 more" and changes nothing.',
            focus: ['code', 'vm', 'has'],
            activeEdges: ['c-v', 'v-h'],
            packets: [
              { path: ['code', 'vm', 'has'], label: 'selectProduct' },
              { path: ['has', 'vm', 'code'], label: 'Insert ₹5 more', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Checks', content: 'Chips stock 1 > 0        -> in stock\nbalance ₹10 < price ₹15  -> ₹5 short', language: 'text' }],
          },
          {
            title: 'The second ₹10',
            caption: 'The next coin also reaches `HasMoneyState`, because the state name is still HAS_MONEY. It adds ₹10, stays put and answers "Balance ₹20".',
            focus: ['code', 'vm', 'has'],
            activeEdges: ['c-v', 'v-h'],
            packets: [
              { path: ['code', 'vm', 'has'], label: 'insertCoin(₹10)' },
              { path: ['has', 'vm', 'code'], label: 'Balance ₹20', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'data', content: 'state    = HAS_MONEY\nbalance  = ₹20', language: 'text' }],
          },
          {
            title: 'Chips again',
            caption: '`selectProduct(CHIPS)` goes to `HasMoneyState` once more.',
            focus: ['code', 'vm', 'has'],
            activeEdges: ['c-v', 'v-h'],
            packets: [{ path: ['code', 'vm', 'has'], label: 'selectProduct' }],
          },
          {
            title: 'In stock and paid',
            caption: 'Chips has 1 left, and ₹20 covers the price of ₹15. `HasMoneyState` records the choice, moves to DISPENSING and answers "Dispensing Chips". The stock doesn’t change yet.',
            focus: ['code', 'vm', 'has', 'data'],
            activeEdges: ['h-d', 'v-h', 'c-v'],
            packets: [
              { path: ['has', 'data'], label: 'select, moveTo', tone: 'data' },
              { path: ['has', 'vm', 'code'], label: 'Dispensing Chips', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Checks', content: 'Chips stock 1 > 0         -> in stock\nbalance ₹20 >= price ₹15  -> paid', language: 'text' },
              { label: 'data', content: 'state    = DISPENSING\nbalance  = ₹20\nselected = CHIPS', language: 'text' },
            ],
          },
          {
            title: 'Cancel, too late',
            caption: 'Arjun changes his mind and presses Cancel while the packet drops. The state is DISPENSING now, so `DispensingState` answers. Its answer is "Too late to cancel", and nothing changes.',
            focus: ['code', 'vm', 'disp'],
            activeEdges: ['c-v', 'v-x'],
            packets: [
              { path: ['code', 'vm', 'disp'], label: 'cancel()' },
              { path: ['disp', 'vm', 'code'], label: 'Too late to cancel', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'The motor calls dispense',
            caption: 'When the motor has turned and the packet has dropped, the controller calls `vm.dispense()`. The state is DISPENSING, so `DispensingState` handles it.',
            focus: ['code', 'vm', 'disp'],
            activeEdges: ['c-v', 'v-x'],
            packets: [{ path: ['code', 'vm', 'disp'], label: 'dispense()' }],
          },
          {
            title: 'Stock down, change out',
            caption: 'One packet of chips leaves the stock. The change is ₹20 - ₹15 = ₹5: one ₹5 coin. Water and Cold drink are still in stock, so the next state is IDLE.',
            focus: ['disp', 'data'],
            activeEdges: ['x-d'],
            packets: [{ path: ['disp', 'data'], label: 'takeOne, moveTo', tone: 'data' }],
            inspect: [{ label: 'data', content: 'state    = IDLE\nbalance  = ₹0\nselected = none\nstock    = Water 3, Cold drink 2, Chips 0', language: 'text' }],
          },
          {
            title: 'The display shows the result',
            caption: 'The message travels back to the display, and the ₹5 coin drops into the tray. Chips is now sold out, so the next person who presses it will read "Chips is sold out".',
            focus: ['code', 'vm', 'disp'],
            activeEdges: ['c-v', 'v-x'],
            packets: [{ path: ['disp', 'vm', 'code'], label: 'Dropped Chips', tone: 'response' }],
            inspect: [{ label: 'Display', content: 'Dropped Chips, change ₹5: ₹5', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice that `VendingMachine` never ran an `if`. The same Chips button got two different answers, and each answer came from the object for the state the machine was in. Try it yourself below: press buttons the current state doesn’t allow, and watch which state object answers.',
    },
    {
      kind: 'lab',
      lab: 'vending-machine',
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'The classes follow in dependency order, one per file. Every coin the machine takes and every price on it is a whole number of rupees, so no amount in this design ever needs paise, and a plain `int` of rupees is exact. For the same reason, a `Money` value object, as in [Entities and value objects](lesson:entities-and-value-objects), would add little here.\n\nFirst the coins. The Java enum lists them largest first, because change-making walks them in that order. In TypeScript, a coin is a union of strings, and `getRupees` gives each one its value.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Coin.java',
      caption: 'The accepted coins, largest first.',
      code: `public enum Coin {
    TEN(10),
    FIVE(5),
    TWO(2),
    ONE(1);

    private final int rupees;

    Coin(int rupees) {
        this.rupees = rupees;
    }

    public int getRupees() {
        return rupees;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'coin.ts',
          code: `type Coin = 'TEN' | 'FIVE' | 'TWO' | 'ONE';

function getRupees(coin: Coin): number {
  switch (coin) {
    case 'TEN':
      return 10;
    case 'FIVE':
      return 5;
    case 'TWO':
      return 2;
    case 'ONE':
      return 1;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice the order: `TEN` comes first. Java’s `Coin.values()` returns the constants in the order they’re declared, so change-making can simply walk the list from the top.\n\nNext, the three products, each with the name on the display and its price in rupees. `COLD_DRINK` shows up on the display as "Cold drink".',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Product.java',
      caption: 'Three products and their prices in rupees.',
      code: `public enum Product {
    WATER("Water", 20),
    COLD_DRINK("Cold drink", 40),
    CHIPS("Chips", 15);

    private final String label;
    private final int priceRupees;

    Product(String label, int priceRupees) {
        this.label = label;
        this.priceRupees = priceRupees;
    }

    public String getLabel() {
        return label;
    }

    public int getPriceRupees() {
        return priceRupees;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'product.ts',
          code: `type Product = 'WATER' | 'COLD_DRINK' | 'CHIPS';

function getLabel(product: Product): string {
  switch (product) {
    case 'WATER':
      return 'Water';
    case 'COLD_DRINK':
      return 'Cold drink';
    case 'CHIPS':
      return 'Chips';
  }
}

function getPriceRupees(product: Product): number {
  switch (product) {
    case 'WATER':
      return 20;
    case 'COLD_DRINK':
      return 40;
    case 'CHIPS':
      return 15;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The inventory guards its own counts. Java’s `EnumMap` is a map whose keys are the values of one enum, which fits a machine with one slot per product.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Inventory.java',
      caption: 'Stock per product, up to 3 per slot.',
      code: `import java.util.EnumMap;
import java.util.Map;

public class Inventory {
    public static final int CAPACITY = 3;

    private final Map<Product, Integer> counts = new EnumMap<>(Product.class);

    public Inventory(Map<Product, Integer> start) {
        for (Product product : Product.values()) {
            int count = start.getOrDefault(product, 0);
            if (count < 0 || count > CAPACITY) {
                throw new IllegalArgumentException(product.getLabel() + " count must be 0 to " + CAPACITY);
            }
            counts.put(product, count);
        }
    }

    public int getCount(Product product) {
        return counts.get(product);
    }

    public boolean isInStock(Product product) {
        return getCount(product) > 0;
    }

    public void takeOne(Product product) {
        if (!isInStock(product)) {
            throw new IllegalStateException(product.getLabel() + " is sold out");
        }
        counts.put(product, getCount(product) - 1);
    }

    public void refillAll() {
        counts.replaceAll((product, count) -> CAPACITY);
    }

    public void removeAll() {
        counts.replaceAll((product, count) -> 0);
    }

    public boolean isAllSoldOut() {
        return counts.values().stream().allMatch(count -> count == 0);
    }

    public boolean isAllFull() {
        return counts.values().stream().allMatch(count -> count == CAPACITY);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'inventory.ts',
          code: `class Inventory {
  static readonly CAPACITY = 3;

  private readonly counts = new Map<Product, number>();

  constructor(start: Record<Product, number>) {
    for (const product of ['WATER', 'COLD_DRINK', 'CHIPS'] as const) {
      const count = start[product];
      if (!Number.isInteger(count) || count < 0 || count > Inventory.CAPACITY) {
        throw new RangeError(\`\${getLabel(product)} count must be 0 to \${Inventory.CAPACITY}\`);
      }
      this.counts.set(product, count);
    }
  }

  getCount(product: Product): number {
    return this.counts.get(product) ?? 0;
  }

  isInStock(product: Product): boolean {
    return this.getCount(product) > 0;
  }

  takeOne(product: Product): void {
    if (!this.isInStock(product)) {
      throw new Error(\`\${getLabel(product)} is sold out\`);
    }
    this.counts.set(product, this.getCount(product) - 1);
  }

  refillAll(): void {
    for (const product of this.counts.keys()) {
      this.counts.set(product, Inventory.CAPACITY);
    }
  }

  removeAll(): void {
    for (const product of this.counts.keys()) {
      this.counts.set(product, 0);
    }
  }

  isAllSoldOut(): boolean {
    return [...this.counts.values()].every((count) => count === 0);
  }

  isAllFull(): boolean {
    return [...this.counts.values()].every((count) => count === Inventory.CAPACITY);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Two things to notice. No slot can go below 0 or above `CAPACITY`: the constructor checks the starting counts, and `refillAll` fills to exactly 3. And `takeOne` refuses a sold-out product even if a caller forgets to check first. A class that owns data should protect it, not trust its callers.\n\nNow the change. The method is the one you use at a shop counter: take as many of the largest coin as fit, then the next coin, and so on. This is called a **greedy** method: it makes the best-looking choice at each step and never goes back. For ₹10, ₹5, ₹2 and ₹1 coins it always gives the fewest coins. Not every coin set is that lucky, as the edge cases section shows.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ChangeMaker.java',
      caption: 'Largest coin first, assuming the machine never runs out of coins.',
      code: `import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public final class ChangeMaker {
    private ChangeMaker() {
    }

    public static List<Coin> makeChange(int rupees) {
        List<Coin> coins = new ArrayList<>();
        int left = rupees;
        for (Coin coin : Coin.values()) {
            while (left >= coin.getRupees()) {
                coins.add(coin);
                left -= coin.getRupees();
            }
        }
        if (left != 0) {
            throw new IllegalArgumentException("₹" + rupees + " cannot be paid in these coins");
        }
        return coins;
    }

    public static String format(List<Coin> coins) {
        return coins.stream().map(coin -> "₹" + coin.getRupees()).collect(Collectors.joining(" + "));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'changeMaker.ts',
          code: `class ChangeMaker {
  private constructor() {}

  static makeChange(rupees: number): Coin[] {
    const coins: Coin[] = [];
    let left = rupees;
    for (const coin of ['TEN', 'FIVE', 'TWO', 'ONE'] as const) {
      while (left >= getRupees(coin)) {
        coins.push(coin);
        left -= getRupees(coin);
      }
    }
    if (left !== 0) {
      throw new RangeError(\`₹\${rupees} cannot be paid in these coins\`);
    }
    return coins;
  }

  static format(coins: readonly Coin[]): string {
    return coins.map((coin) => \`₹\${getRupees(coin)}\`).join(' + ');
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Follow ₹7 through the loop: ₹10 is too big, so it takes one ₹5, leaving ₹2, then one ₹2, leaving nothing. With a ₹1 coin in the set, `left` always ends at zero, so the final check never fires today. It’s there for the day someone changes the coins. The class has only static methods, so its constructor is private: nobody needs a `ChangeMaker` object.\n\nNext, the four state names. The state classes use these names to say which state comes next, so they never need to refer to each other.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'StateName.java',
      caption: 'The names of the four states.',
      code: `public enum StateName {
    IDLE,
    HAS_MONEY,
    DISPENSING,
    OUT_OF_SERVICE
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'stateName.ts',
          code: `type StateName = 'IDLE' | 'HAS_MONEY' | 'DISPENSING' | 'OUT_OF_SERVICE';`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`MachineData` is the cash drawer and the shelf from the canteen: everything that changes. Its methods are small and named after what they mean.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MachineData.java',
      caption: 'The machine’s changing data, passed to every state call.',
      code: `import java.util.Optional;

public class MachineData {
    private final Inventory inventory;
    private StateName state;
    private int balanceRupees;
    private Product selected; // set only while dispensing

    public MachineData(Inventory inventory) {
        this.inventory = inventory;
        this.state = inventory.isAllSoldOut() ? StateName.OUT_OF_SERVICE : StateName.IDLE;
    }

    public Inventory getInventory() {
        return inventory;
    }

    public StateName getState() {
        return state;
    }

    public void moveTo(StateName next) {
        state = next;
    }

    public int getBalanceRupees() {
        return balanceRupees;
    }

    public void addCoin(Coin coin) {
        balanceRupees += coin.getRupees();
    }

    /** Empties the balance and returns what it held. */
    public int takeBalance() {
        int taken = balanceRupees;
        balanceRupees = 0;
        return taken;
    }

    public Optional<Product> getSelected() {
        return Optional.ofNullable(selected);
    }

    public void select(Product product) {
        selected = product;
    }

    public void clearSelection() {
        selected = null;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'machineData.ts',
          code: `class MachineData {
  private readonly inventory: Inventory;
  private state: StateName;
  private balanceRupees = 0;
  private selected: Product | null = null; // set only while dispensing

  constructor(inventory: Inventory) {
    this.inventory = inventory;
    this.state = inventory.isAllSoldOut() ? 'OUT_OF_SERVICE' : 'IDLE';
  }

  getInventory(): Inventory {
    return this.inventory;
  }

  getState(): StateName {
    return this.state;
  }

  moveTo(next: StateName): void {
    this.state = next;
  }

  getBalanceRupees(): number {
    return this.balanceRupees;
  }

  addCoin(coin: Coin): void {
    this.balanceRupees += getRupees(coin);
  }

  /** Empties the balance and returns what it held. */
  takeBalance(): number {
    const taken = this.balanceRupees;
    this.balanceRupees = 0;
    return taken;
  }

  getSelected(): Product | null {
    return this.selected;
  }

  select(product: Product): void {
    this.selected = product;
  }

  clearSelection(): void {
    this.selected = null;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look at `takeBalance`: it empties the balance and returns what was in it, in one call. Refunds and change both start there, so no code path can pay out money and forget to clear it. The constructor also makes a quiet decision: a machine created with no stock at all starts in `OUT_OF_SERVICE`.\n\nNow the state interface: what every card must cover. Every method returns the text for the display. Pressing a button that does nothing right now is normal, so it gets a message, not an exception.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'VendingState.java',
      caption: 'One method per request. Every state answers all six.',
      code: `public interface VendingState {
    String insertCoin(MachineData m, Coin coin);

    String selectProduct(MachineData m, Product product);

    String cancel(MachineData m);

    String dispense(MachineData m);

    String restock(MachineData m);

    String removeAllStock(MachineData m);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'vendingState.ts',
          code: `interface VendingState {
  insertCoin(m: MachineData, coin: Coin): string;
  selectProduct(m: MachineData, product: Product): string;
  cancel(m: MachineData): string;
  dispense(m: MachineData): string;
  restock(m: MachineData): string;
  removeAllStock(m: MachineData): string;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The first card: `IdleState`. A coin moves the machine to `HAS_MONEY`, and removing all stock moves it to `OUT_OF_SERVICE`. Every other request is refused, or does nothing.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'IdleState.java',
      caption: 'Waiting for a customer.',
      code: `public class IdleState implements VendingState {
    @Override
    public String insertCoin(MachineData m, Coin coin) {
        m.addCoin(coin);
        m.moveTo(StateName.HAS_MONEY);
        return "Balance ₹" + m.getBalanceRupees();
    }

    @Override
    public String selectProduct(MachineData m, Product product) {
        return "Insert money first";
    }

    @Override
    public String cancel(MachineData m) {
        return "Nothing to refund";
    }

    @Override
    public String dispense(MachineData m) {
        return "Nothing to dispense";
    }

    @Override
    public String restock(MachineData m) {
        if (m.getInventory().isAllFull()) {
            return "Every slot is already full";
        }
        m.getInventory().refillAll();
        return "Restocked to " + Inventory.CAPACITY + " per slot";
    }

    @Override
    public String removeAllStock(MachineData m) {
        m.getInventory().removeAll();
        m.moveTo(StateName.OUT_OF_SERVICE);
        return "All stock removed";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'idleState.ts',
          code: `class IdleState implements VendingState {
  insertCoin(m: MachineData, coin: Coin): string {
    m.addCoin(coin);
    m.moveTo('HAS_MONEY');
    return \`Balance ₹\${m.getBalanceRupees()}\`;
  }

  selectProduct(m: MachineData, product: Product): string {
    return 'Insert money first';
  }

  cancel(m: MachineData): string {
    return 'Nothing to refund';
  }

  dispense(m: MachineData): string {
    return 'Nothing to dispense';
  }

  restock(m: MachineData): string {
    if (m.getInventory().isAllFull()) {
      return 'Every slot is already full';
    }
    m.getInventory().refillAll();
    return \`Restocked to \${Inventory.CAPACITY} per slot\`;
  }

  removeAllStock(m: MachineData): string {
    m.getInventory().removeAll();
    m.moveTo('OUT_OF_SERVICE');
    return 'All stock removed';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`HasMoneyState` holds most of the business rules. `selectProduct` checks stock first and price second, and only then moves to `DISPENSING`. Why stock first? A customer with ₹10 who picks a sold-out product should hear "sold out", not "insert more money" for something they can’t have. `cancel` refunds the whole balance in coins.\n\nNotice that the stock doesn’t change here. That happens in `dispense`, once the item has actually dropped.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'HasMoneyState.java',
      caption: 'A customer has money in the machine.',
      code: `public class HasMoneyState implements VendingState {
    @Override
    public String insertCoin(MachineData m, Coin coin) {
        m.addCoin(coin);
        return "Balance ₹" + m.getBalanceRupees();
    }

    @Override
    public String selectProduct(MachineData m, Product product) {
        if (!m.getInventory().isInStock(product)) {
            return product.getLabel() + " is sold out";
        }
        int missing = product.getPriceRupees() - m.getBalanceRupees();
        if (missing > 0) {
            return "Insert ₹" + missing + " more";
        }
        m.select(product);
        m.moveTo(StateName.DISPENSING);
        return "Dispensing " + product.getLabel();
    }

    @Override
    public String cancel(MachineData m) {
        int refund = m.takeBalance();
        m.moveTo(StateName.IDLE);
        return "Refunded ₹" + refund + ": " + ChangeMaker.format(ChangeMaker.makeChange(refund));
    }

    @Override
    public String dispense(MachineData m) {
        return "Select a product first";
    }

    @Override
    public String restock(MachineData m) {
        if (m.getInventory().isAllFull()) {
            return "Every slot is already full";
        }
        m.getInventory().refillAll();
        return "Restocked to " + Inventory.CAPACITY + " per slot";
    }

    @Override
    public String removeAllStock(MachineData m) {
        return "A customer has money in the machine; try later";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'hasMoneyState.ts',
          code: `class HasMoneyState implements VendingState {
  insertCoin(m: MachineData, coin: Coin): string {
    m.addCoin(coin);
    return \`Balance ₹\${m.getBalanceRupees()}\`;
  }

  selectProduct(m: MachineData, product: Product): string {
    if (!m.getInventory().isInStock(product)) {
      return \`\${getLabel(product)} is sold out\`;
    }
    const missing = getPriceRupees(product) - m.getBalanceRupees();
    if (missing > 0) {
      return \`Insert ₹\${missing} more\`;
    }
    m.select(product);
    m.moveTo('DISPENSING');
    return \`Dispensing \${getLabel(product)}\`;
  }

  cancel(m: MachineData): string {
    const refund = m.takeBalance();
    m.moveTo('IDLE');
    return \`Refunded ₹\${refund}: \${ChangeMaker.format(ChangeMaker.makeChange(refund))}\`;
  }

  dispense(m: MachineData): string {
    return 'Select a product first';
  }

  restock(m: MachineData): string {
    if (m.getInventory().isAllFull()) {
      return 'Every slot is already full';
    }
    m.getInventory().refillAll();
    return \`Restocked to \${Inventory.CAPACITY} per slot\`;
  }

  removeAllStock(m: MachineData): string {
    return 'A customer has money in the machine; try later';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`DispensingState` finishes the sale. In `dispense` it lowers the stock, works out the change from the balance, and picks the next state: `OUT_OF_SERVICE` if that was the last item of every product, otherwise `IDLE`. A coin pushed in meanwhile goes straight back.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DispensingState.java',
      caption: 'The item is dropping. Only dispense does anything.',
      code: `public class DispensingState implements VendingState {
    @Override
    public String insertCoin(MachineData m, Coin coin) {
        return "Busy, returned ₹" + coin.getRupees();
    }

    @Override
    public String selectProduct(MachineData m, Product product) {
        return "Busy dispensing " + selectedLabel(m);
    }

    @Override
    public String cancel(MachineData m) {
        return "Too late to cancel";
    }

    @Override
    public String dispense(MachineData m) {
        Product product = m.getSelected()
                .orElseThrow(() -> new IllegalStateException("Dispensing without a selected product"));
        m.getInventory().takeOne(product);
        int change = m.takeBalance() - product.getPriceRupees();
        m.clearSelection();
        m.moveTo(m.getInventory().isAllSoldOut() ? StateName.OUT_OF_SERVICE : StateName.IDLE);
        if (change == 0) {
            return "Dropped " + product.getLabel() + ", no change";
        }
        return "Dropped " + product.getLabel() + ", change ₹" + change + ": "
                + ChangeMaker.format(ChangeMaker.makeChange(change));
    }

    @Override
    public String restock(MachineData m) {
        return "Busy dispensing " + selectedLabel(m) + "; try later";
    }

    @Override
    public String removeAllStock(MachineData m) {
        return "Busy dispensing " + selectedLabel(m) + "; try later";
    }

    private String selectedLabel(MachineData m) {
        return m.getSelected().map(Product::getLabel).orElse("an item");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'dispensingState.ts',
          code: `class DispensingState implements VendingState {
  insertCoin(m: MachineData, coin: Coin): string {
    return \`Busy, returned ₹\${getRupees(coin)}\`;
  }

  selectProduct(m: MachineData, product: Product): string {
    return \`Busy dispensing \${this.selectedLabel(m)}\`;
  }

  cancel(m: MachineData): string {
    return 'Too late to cancel';
  }

  dispense(m: MachineData): string {
    const product = m.getSelected();
    if (product === null) {
      throw new Error('Dispensing without a selected product');
    }
    m.getInventory().takeOne(product);
    const change = m.takeBalance() - getPriceRupees(product);
    m.clearSelection();
    m.moveTo(m.getInventory().isAllSoldOut() ? 'OUT_OF_SERVICE' : 'IDLE');
    if (change === 0) {
      return \`Dropped \${getLabel(product)}, no change\`;
    }
    return \`Dropped \${getLabel(product)}, change ₹\${change}: \${ChangeMaker.format(ChangeMaker.makeChange(change))}\`;
  }

  restock(m: MachineData): string {
    return \`Busy dispensing \${this.selectedLabel(m)}; try later\`;
  }

  removeAllStock(m: MachineData): string {
    return \`Busy dispensing \${this.selectedLabel(m)}; try later\`;
  }

  private selectedLabel(m: MachineData): string {
    const product = m.getSelected();
    return product === null ? 'an item' : getLabel(product);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Here the rule "after the last item, go out of service" lives in one line, right next to the code that sells the item. That’s the line you couldn’t find in the 24-case version. The one exception in this class is for a real fault: `dispense` with nothing selected means the machine’s own wiring is broken, not that a customer pressed the wrong button.\n\nThe last card, `OutOfServiceState`. There is nothing to sell, so coins come back at once. A restock fills the slots and moves the machine back to `IDLE`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OutOfServiceState.java',
      caption: 'Everything is sold out. Waiting for the operator.',
      code: `public class OutOfServiceState implements VendingState {
    @Override
    public String insertCoin(MachineData m, Coin coin) {
        return "Out of service, returned ₹" + coin.getRupees();
    }

    @Override
    public String selectProduct(MachineData m, Product product) {
        return "Out of service";
    }

    @Override
    public String cancel(MachineData m) {
        return "Nothing to refund";
    }

    @Override
    public String dispense(MachineData m) {
        return "Nothing to dispense";
    }

    @Override
    public String restock(MachineData m) {
        m.getInventory().refillAll();
        m.moveTo(StateName.IDLE);
        return "Restocked to " + Inventory.CAPACITY + " per slot";
    }

    @Override
    public String removeAllStock(MachineData m) {
        return "Already empty";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'outOfServiceState.ts',
          code: `class OutOfServiceState implements VendingState {
  insertCoin(m: MachineData, coin: Coin): string {
    return \`Out of service, returned ₹\${getRupees(coin)}\`;
  }

  selectProduct(m: MachineData, product: Product): string {
    return 'Out of service';
  }

  cancel(m: MachineData): string {
    return 'Nothing to refund';
  }

  dispense(m: MachineData): string {
    return 'Nothing to dispense';
  }

  restock(m: MachineData): string {
    m.getInventory().refillAll();
    m.moveTo('IDLE');
    return \`Restocked to \${Inventory.CAPACITY} per slot\`;
  }

  removeAllStock(m: MachineData): string {
    return 'Already empty';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Finally the context: Kabir at the till. It keeps one shared object per state in a `static` map and passes every request to the object for the current state name. Compare it with the 24-case version it replaces: it has no decisions at all.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'VendingMachine.java',
      caption: 'The context: every button goes to the current state object.',
      code: `import java.util.Map;

public class VendingMachine {
    private static final Map<StateName, VendingState> STATES = Map.of(
            StateName.IDLE, new IdleState(),
            StateName.HAS_MONEY, new HasMoneyState(),
            StateName.DISPENSING, new DispensingState(),
            StateName.OUT_OF_SERVICE, new OutOfServiceState());

    private final MachineData data;

    public VendingMachine(Inventory inventory) {
        this.data = new MachineData(inventory);
    }

    public String insertCoin(Coin coin) {
        return current().insertCoin(data, coin);
    }

    public String selectProduct(Product product) {
        return current().selectProduct(data, product);
    }

    public String cancel() {
        return current().cancel(data);
    }

    public String dispense() {
        return current().dispense(data);
    }

    public String restock() {
        return current().restock(data);
    }

    public String removeAllStock() {
        return current().removeAllStock(data);
    }

    public StateName getState() {
        return data.getState();
    }

    private VendingState current() {
        return STATES.get(data.getState());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'vendingMachine.ts',
          code: `class VendingMachine {
  private static readonly STATES: Readonly<Record<StateName, VendingState>> = {
    IDLE: new IdleState(),
    HAS_MONEY: new HasMoneyState(),
    DISPENSING: new DispensingState(),
    OUT_OF_SERVICE: new OutOfServiceState(),
  };

  private readonly data: MachineData;

  constructor(inventory: Inventory) {
    this.data = new MachineData(inventory);
  }

  insertCoin(coin: Coin): string {
    return this.current().insertCoin(this.data, coin);
  }

  selectProduct(product: Product): string {
    return this.current().selectProduct(this.data, product);
  }

  cancel(): string {
    return this.current().cancel(this.data);
  }

  dispense(): string {
    return this.current().dispense(this.data);
  }

  restock(): string {
    return this.current().restock(this.data);
  }

  removeAllStock(): string {
    return this.current().removeAllStock(this.data);
  }

  getState(): StateName {
    return this.data.getState();
  }

  private current(): VendingState {
    return VendingMachine.STATES[this.data.getState()];
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Every public method is one line: find the current card, hand it the request and the data. The state objects are created once, when the class loads, and shared by every machine.\n\nTime to run it. The demo replays Arjun’s purchase from the flow diagram. Then Neha, next in line, tries to buy chips with small coins, and finally the operator empties and refills the machine. Each line prints the call, the display text and the state afterward. In a real machine the motor controller calls `dispense()` once the item drops. Here the demo calls it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Buttons pressed in order, with the printed output.',
      code: `import java.util.Map;

public class Main {
    public static void main(String[] args) {
        VendingMachine vm = new VendingMachine(new Inventory(Map.of(
                Product.WATER, 3,
                Product.COLD_DRINK, 2,
                Product.CHIPS, 1)));

        // Arjun
        show(vm, "selectProduct(CHIPS)", vm.selectProduct(Product.CHIPS));
        show(vm, "insertCoin(TEN)", vm.insertCoin(Coin.TEN));
        show(vm, "selectProduct(CHIPS)", vm.selectProduct(Product.CHIPS));
        show(vm, "insertCoin(TEN)", vm.insertCoin(Coin.TEN));
        show(vm, "selectProduct(CHIPS)", vm.selectProduct(Product.CHIPS));
        show(vm, "cancel()", vm.cancel());
        show(vm, "dispense()", vm.dispense());
        // Neha
        show(vm, "insertCoin(TWO)", vm.insertCoin(Coin.TWO));
        show(vm, "insertCoin(TWO)", vm.insertCoin(Coin.TWO));
        show(vm, "insertCoin(ONE)", vm.insertCoin(Coin.ONE));
        show(vm, "selectProduct(CHIPS)", vm.selectProduct(Product.CHIPS));
        show(vm, "cancel()", vm.cancel());
        // The operator
        show(vm, "removeAllStock()", vm.removeAllStock());
        show(vm, "insertCoin(TEN)", vm.insertCoin(Coin.TEN));
        show(vm, "restock()", vm.restock());
    }

    private static void show(VendingMachine vm, String call, String display) {
        System.out.println(String.format("%-21s %-30s %s", call, display, vm.getState()));
    }
}

// selectProduct(CHIPS)  Insert money first             IDLE
// insertCoin(TEN)       Balance ₹10                    HAS_MONEY
// selectProduct(CHIPS)  Insert ₹5 more                 HAS_MONEY
// insertCoin(TEN)       Balance ₹20                    HAS_MONEY
// selectProduct(CHIPS)  Dispensing Chips               DISPENSING
// cancel()              Too late to cancel             DISPENSING
// dispense()            Dropped Chips, change ₹5: ₹5   IDLE
// insertCoin(TWO)       Balance ₹2                     HAS_MONEY
// insertCoin(TWO)       Balance ₹4                     HAS_MONEY
// insertCoin(ONE)       Balance ₹5                     HAS_MONEY
// selectProduct(CHIPS)  Chips is sold out              HAS_MONEY
// cancel()              Refunded ₹5: ₹5                IDLE
// removeAllStock()      All stock removed              OUT_OF_SERVICE
// insertCoin(TEN)       Out of service, returned ₹10   OUT_OF_SERVICE
// restock()             Restocked to 3 per slot        IDLE`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function show(vm: VendingMachine, call: string, display: string): void {
  console.log(\`\${call.padEnd(21)} \${display.padEnd(30)} \${vm.getState()}\`);
}

const vm = new VendingMachine(new Inventory({ WATER: 3, COLD_DRINK: 2, CHIPS: 1 }));

// Arjun
show(vm, 'selectProduct(CHIPS)', vm.selectProduct('CHIPS'));
show(vm, 'insertCoin(TEN)', vm.insertCoin('TEN'));
show(vm, 'selectProduct(CHIPS)', vm.selectProduct('CHIPS'));
show(vm, 'insertCoin(TEN)', vm.insertCoin('TEN'));
show(vm, 'selectProduct(CHIPS)', vm.selectProduct('CHIPS'));
show(vm, 'cancel()', vm.cancel());
show(vm, 'dispense()', vm.dispense());
// Neha
show(vm, 'insertCoin(TWO)', vm.insertCoin('TWO'));
show(vm, 'insertCoin(TWO)', vm.insertCoin('TWO'));
show(vm, 'insertCoin(ONE)', vm.insertCoin('ONE'));
show(vm, 'selectProduct(CHIPS)', vm.selectProduct('CHIPS'));
show(vm, 'cancel()', vm.cancel());
// The operator
show(vm, 'removeAllStock()', vm.removeAllStock());
show(vm, 'insertCoin(TEN)', vm.insertCoin('TEN'));
show(vm, 'restock()', vm.restock());

// selectProduct(CHIPS)  Insert money first             IDLE
// insertCoin(TEN)       Balance ₹10                    HAS_MONEY
// selectProduct(CHIPS)  Insert ₹5 more                 HAS_MONEY
// insertCoin(TEN)       Balance ₹20                    HAS_MONEY
// selectProduct(CHIPS)  Dispensing Chips               DISPENSING
// cancel()              Too late to cancel             DISPENSING
// dispense()            Dropped Chips, change ₹5: ₹5   IDLE
// insertCoin(TWO)       Balance ₹2                     HAS_MONEY
// insertCoin(TWO)       Balance ₹4                     HAS_MONEY
// insertCoin(ONE)       Balance ₹5                     HAS_MONEY
// selectProduct(CHIPS)  Chips is sold out              HAS_MONEY
// cancel()              Refunded ₹5: ₹5                IDLE
// removeAllStock()      All stock removed              OUT_OF_SERVICE
// insertCoin(TEN)       Out of service, returned ₹10   OUT_OF_SERVICE
// restock()             Restocked to 3 per slot        IDLE`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Arjun’s visit is the first seven lines, and they match the flow diagram: "Insert money first" while the machine was Idle, "Insert ₹5 more" after one coin, then the drop with one ₹5 coin back. Look at "Too late to cancel". Once the machine was in `DISPENSING`, the cancel went to `DispensingState`, and that card says no.\n\nNeha put in ₹2 + ₹2 + ₹1, but Arjun had bought the last chips. Her refund came back as a single ₹5 coin, because a refund is an amount, not the same coins. And while the machine was out of service, the ₹10 coin came straight back.\n\nHere is Neha’s visit with objects, from the moment her three coins are in.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Sold out, then a refund',
        width: 800,
        height: 410,
        nodes: [rCode, rVm, rData, { ...rHas, y: 110 }],
        edges: [
          { id: 'c-v', from: 'code', to: 'vm' },
          { id: 'v-h', from: 'vm', to: 'has' },
          { id: 'h-d', from: 'has', to: 'data' },
        ],
        steps: [
          {
            title: 'Neha has ₹5 in',
            caption: 'Neha has put in ₹2, ₹2 and ₹1. Her first coin went to `IdleState`, the next two to `HasMoneyState`. Arjun bought the last chips a minute ago.',
            focus: ['vm', 'data'],
            inspect: [{ label: 'data', content: 'state    = HAS_MONEY\nbalance  = ₹5\nselected = none\nstock    = Water 3, Cold drink 2, Chips 0', language: 'text' }],
          },
          {
            title: 'She presses Chips',
            caption: 'The state is HAS_MONEY, so `selectProduct(CHIPS)` goes to `HasMoneyState`.',
            focus: ['code', 'vm', 'has'],
            activeEdges: ['c-v', 'v-h'],
            packets: [{ path: ['code', 'vm', 'has'], label: 'selectProduct' }],
          },
          {
            title: 'Stock first',
            caption: 'Chips has 0 left, so the answer is "Chips is sold out", and the price is never checked. Checking the price first would have told her "Insert ₹10 more" for chips she can’t have. Her ₹5 stays in, so she could still pick something else.',
            focus: ['code', 'vm', 'has'],
            activeEdges: ['c-v', 'v-h'],
            nodeState: { has: { tone: 'warn', badge: 'sold out' } },
            packets: [{ path: ['has', 'vm', 'code'], label: 'Chips is sold out', tone: 'response' }],
            inspect: [{ label: 'Checks', content: 'Chips stock 0  -> sold out\n(price not checked)', language: 'text' }],
          },
          {
            title: 'She cancels',
            caption: 'Neha presses Cancel. The state is still HAS_MONEY, so the request goes to `HasMoneyState` again.',
            focus: ['code', 'vm', 'has'],
            activeEdges: ['c-v', 'v-h'],
            packets: [{ path: ['code', 'vm', 'has'], label: 'cancel()' }],
          },
          {
            title: 'Balance out, back to Idle',
            caption: '`cancel` empties the balance with `takeBalance`, which returns ₹5, and moves the machine back to IDLE.',
            focus: ['has', 'data'],
            activeEdges: ['h-d'],
            packets: [
              { path: ['has', 'data'], label: 'takeBalance()', tone: 'data' },
              { path: ['has', 'data'], label: 'moveTo(IDLE)', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'data', content: 'state    = IDLE\nbalance  = ₹0\nselected = none', language: 'text' }],
          },
          {
            title: 'One ₹5 coin back',
            caption: '`ChangeMaker` turns ₹5 into coins, largest first: a single ₹5 coin. Neha put in three coins and gets one back, because a refund is an amount, not the same coins.',
            focus: ['code', 'vm', 'has'],
            activeEdges: ['c-v', 'v-h'],
            packets: [{ path: ['has', 'vm', 'code'], label: 'Refunded ₹5', tone: 'response' }],
            inspect: [{ label: 'Display', content: 'Refunded ₹5: ₹5', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'The operator wants a fifth state, `Maintenance`, in which the machine refuses customers but lets a technician test the motor. What has to change?',
      answer: 'Add `MAINTENANCE` to `StateName`, write one new class `MaintenanceState` that implements all six methods, and add it to the map in `VendingMachine`. Then decide which existing states can move into it, say `IdleState` and `OutOfServiceState`, and add that transition there. The other state classes, `MachineData` and the demo don’t change.\n\nIf the technician needs a new button, such as `testMotor()`, that’s a new method on `VendingState`, and every state class must answer it. That cost is the main weakness of the State pattern: new states are cheap, new requests touch every state.',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      caption: 'The main decisions, the pattern or principle behind each, and why.',
      columns: ['Decision', 'Pattern or principle', 'Why'],
      rows: [
        ['One class per state', '[State](lesson:state)', 'Each state’s rules sit together and can be read and tested alone. A new state is a new class, not a new branch in six methods.'],
        ['States hold no data; `MachineData` is passed in', 'State objects shared, as in [Flyweight](lesson:flyweight)', 'One object per state serves every machine. The states never refer to each other: they name the next state with `StateName`.'],
        ['States decide the next state', 'State', 'The rule "after the last item, go out of service" lives in `DispensingState`, next to the code that sells the item.'],
        ['`Inventory` and `ChangeMaker` are separate classes', '[Single responsibility](lesson:single-responsibility)', 'Stock rules and coin math can change and be tested without touching any state.'],
        ['Refused buttons return a message', '[Error handling](lesson:error-handling)', 'A wrong button is normal use, not a bug. Exceptions are kept for real faults, such as `dispense` with nothing selected.'],
        ['Stock changes in `dispense`, not `selectProduct`', 'Model the real event', 'The item is only gone once it has dropped. Until then, the sale could still fail.'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** The textbook version gives each state a reference to the `VendingMachine` and lets it call `machine.setState(...)`. That works well too. It means state objects are created per machine, and the machine must expose methods that only states should use.\n\nA plain `enum` with a `switch` in each method is shorter for two or three states that rarely change. Refactoring.Guru gives the same warning: "Applying the pattern can be overkill if a state machine has only a few states or rarely changes." Here, four states that each answer six requests differently make the classes worth it.\n\nCount the states and the buttons before you choose. **Few and stable: a switch. Many and changing: a class per state.**',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'A machine serves one customer at a time, but its events come from different places: the coin slot, the buttons, the motor, and the operator’s panel. If each of these runs on its own thread, two events could change `MachineData` at the same moment. Say a coin’s thread looks up the state while it’s still HAS_MONEY, and adds ₹10 a moment later, just as `dispense` empties the balance. Depending on the exact timing, the ₹10 is wiped out, or left behind in the balance for the next customer.\n\nThe simplest fix in Java is to mark every public method of `VendingMachine` as `synchronized`. Each event then runs to the end before the next starts. Another common shape puts all events in one queue that a single thread works through, as in [Concurrency patterns](lesson:concurrency-patterns). In TypeScript, the event loop already runs one handler at a time.',
    },
    {
      kind: 'list',
      items: [
        '**Change for other coin sets:** largest-first change is only guaranteed to use the fewest coins for some coin sets. Wikipedia’s change-making article uses the old, now withdrawn, coins of 5, 10, 20 and 25 paise: for 40 paise, greedy pays 25 + 10 + 5, but 20 + 20 is fewer.',
        '**Running out of coins:** this design assumes unlimited change. A real machine counts its coins, and may need to refuse a sale it can’t make change for.',
        '**Refund is an amount, not the same coins:** Neha’s ₹2 + ₹2 + ₹1 came back as one ₹5 coin.',
        '**Motor jam:** if the item never drops, `dispense` is never called and the machine stays in `DISPENSING`. A `dispenseFailed()` request that refunds the balance is the fix.',
        '**Power loss:** the balance lives in memory. A real machine would store it, so a customer’s money isn’t forgotten.',
      ],
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'table',
      caption: 'Likely follow-up requirements and where each one plugs in.',
      columns: ['New requirement', 'Change'],
      rows: [
        ['Pay by UPI', 'A new request `payByUpi(product)` on `VendingState`, answered by every state. In Idle it can go straight to Dispensing once the payment is confirmed.'],
        ['Track coin counts and give exact change only', 'A `CoinBox` class that holds counts per coin and makes change from them, or says it can’t. `HasMoneyState` refuses a sale when change is impossible.'],
        ['Prices that change', 'Move the price from the `Product` enum into a `PriceList` class that `HasMoneyState` and `DispensingState` read.'],
        ['Tell the operator when stock runs low', 'An observer on `Inventory`. See [Observer](lesson:observer).'],
      ],
    },
  ],
  takeaways: [
    'The State pattern gives each state its own class; the context only passes requests to the current state object.',
    'Every state answers every request, even if the answer is "no". A refused button is a message, not an exception.',
    'Stateless state objects can be shared: keep the changing data in one place and pass it in.',
    'Change happens at the real event: stock goes down and change is paid in `dispense`, after the item drops.',
    'Largest-coin-first change gives the fewest coins for ₹10, ₹5, ₹2 and ₹1, but not for every coin set, and it assumes the machine has enough coins.',
  ],
  explainIt:
    'I would use the State pattern, because each button means something different in each state. There are four states, Idle, HasMoney, Dispensing and OutOfService, each a class implementing a `VendingState` interface with one method per request. `VendingMachine` is the context: it passes every call to the current state object, together with a `MachineData` object holding the balance, the selected product and the inventory. The state objects hold no data, so one shared object per state is enough, and each one decides the next state. Amounts are whole rupees, because every coin and price is. Stock goes down and change is paid in `dispense`, largest coin first, which is optimal for ₹10, ₹5, ₹2 and ₹1 coins. For concurrency I would serialize events with one lock or one event queue.',
  references: [
    {
      title: 'State',
      url: 'https://refactoring.guru/design-patterns/state',
      source: 'Refactoring.Guru',
      note: 'The pattern this project is built around, with structure, pros and cons, and code in many languages.',
    },
    {
      title: 'Change-making problem',
      url: 'https://en.wikipedia.org/wiki/Change-making_problem',
      source: 'Wikipedia',
      note: 'When the greedy method gives the fewest coins, and examples where it does not.',
    },
  ],
});
