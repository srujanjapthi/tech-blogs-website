/**
 * Pure model for the vending machine lab. No React, fully deterministic.
 *
 * It is written the way the State pattern is written: the machine (the
 * context) does not decide anything itself. Every button press is passed to
 * the current state object (IdleState, HasMoneyState, DispensingState or
 * OutOfServiceState), and that object decides what happens and which state
 * comes next. Actions a state does not allow are still passed to it, and it
 * answers them in its own way (usually "no", staying in the same state).
 *
 * Money is whole rupees: every coin and price in this lab is a whole number
 * of rupees, so no paise are needed. Change and refunds are paid greedily,
 * largest coin first, assuming the machine holds an unlimited number of each
 * coin. Greedy gives the fewest coins for ₹10/₹5/₹2/₹1 (the tests check this
 * against an exhaustive search).
 */

export type StateName = 'Idle' | 'HasMoney' | 'Dispensing' | 'OutOfService';
export const STATE_NAMES: readonly StateName[] = ['Idle', 'HasMoney', 'Dispensing', 'OutOfService'];

/** Coins the machine accepts, in whole rupees. */
export type Coin = 1 | 2 | 5 | 10;
export const COINS: readonly Coin[] = [1, 2, 5, 10];

export type ProductId = 'water' | 'coldDrink' | 'chips';

export interface ProductInfo {
  id: ProductId;
  name: string;
  /** Whole rupees. */
  price: number;
  initialStock: number;
}

/** Every slot holds at most this many items. "Restock" fills every slot to it. */
export const CAPACITY = 3;

export const PRODUCTS: readonly ProductInfo[] = [
  { id: 'water', name: 'Water', price: 20, initialStock: 3 },
  { id: 'coldDrink', name: 'Cold drink', price: 40, initialStock: 2 },
  { id: 'chips', name: 'Chips', price: 15, initialStock: 1 },
];

export const PRODUCT_IDS: readonly ProductId[] = PRODUCTS.map((p) => p.id);

export function product(id: ProductId): ProductInfo {
  const info = PRODUCTS.find((p) => p.id === id);
  if (!info) throw new Error(`unknown product ${id}`);
  return info;
}

/** Everything the machine (the context) holds. Immutable: actions return a new one. */
export interface Machine {
  readonly state: StateName;
  /** Rupees inserted by the current customer and not yet spent or refunded. */
  readonly balance: number;
  readonly stock: Readonly<Record<ProductId, number>>;
  /** The product being dispensed. Set only in Dispensing. */
  readonly selected: ProductId | null;
}

export function initialMachine(): Machine {
  const stock = Object.fromEntries(PRODUCTS.map((p) => [p.id, p.initialStock])) as Record<ProductId, number>;
  return { state: 'Idle', balance: 0, stock, selected: null };
}

export type Action =
  | { type: 'insertCoin'; coin: Coin }
  | { type: 'selectProduct'; product: ProductId }
  | { type: 'cancel' }
  | { type: 'dispense' }
  | { type: 'restock' }
  | { type: 'removeAllStock' };

export type ActionType = Action['type'];

/**
 * What the state object did with the action. "refused" means the state did
 * not allow it (or there was nothing to do) and the machine stayed put.
 */
export type Outcome = 'coin-added' | 'selected' | 'dispensed' | 'refunded' | 'restocked' | 'emptied' | 'refused';

/** The answer a state object gives for one action. */
export interface Decision {
  machine: Machine;
  outcome: Outcome;
  /** What the state object checked and decided, e.g. "balance ₹40 >= price ₹40, so move to Dispensing". */
  detail: string;
  /** One or two plain sentences for the learner. */
  narration: string;
  /** Coins pushed to the coin return by this action (change, refund or a rejected coin). */
  coinsOut: readonly Coin[];
  /** The product that dropped into the tray, if any. */
  itemOut: ProductId | null;
  /** Change paid by a completed purchase (0 for exact money); null for every other action. */
  change: number | null;
}

/** One action as the lab shows it: the decision plus who handled it. */
export interface Step extends Decision {
  action: Action;
  from: StateName;
  to: StateName;
  /** Class name of the state object that handled the action, e.g. "HasMoneyState". */
  handler: string;
  /** The method call, e.g. "selectProduct(Cold drink)". */
  call: string;
}

/* ---------- Helpers ---------- */

/** "₹10". */
export const rupees = (n: number): string => `₹${n}`;

/**
 * Greedy change-making: take as many of the largest coin as fit, then the
 * next, and so on. Assumes an unlimited supply of every coin.
 */
export function makeChange(amount: number): Coin[] {
  if (!Number.isInteger(amount) || amount < 0) throw new Error(`cannot make change for ${amount}`);
  const out: Coin[] = [];
  let left = amount;
  for (const coin of [...COINS].sort((a, b) => b - a)) {
    while (left >= coin) {
      out.push(coin);
      left -= coin;
    }
  }
  if (left !== 0) throw new Error(`${rupees(amount)} cannot be paid with ${COINS.map(rupees).join(', ')} coins`);
  return out;
}

/** "₹10 + ₹5", or "4 × ₹10 + ₹2" when a coin repeats more than twice. */
export function formatCoins(coins: readonly Coin[]): string {
  if (coins.length === 0) return 'no coins';
  const parts: string[] = [];
  for (const coin of [...COINS].sort((a, b) => b - a)) {
    const n = coins.filter((c) => c === coin).length;
    if (n === 0) continue;
    if (n <= 2) for (let i = 0; i < n; i++) parts.push(rupees(coin));
    else parts.push(`${n} × ${rupees(coin)}`);
  }
  return parts.join(' + ');
}

export const allSoldOut = (m: Machine): boolean => PRODUCT_IDS.every((id) => m.stock[id] === 0);
export const allFull = (m: Machine): boolean => PRODUCT_IDS.every((id) => m.stock[id] === CAPACITY);

const fullStock = (): Record<ProductId, number> => Object.fromEntries(PRODUCT_IDS.map((id) => [id, CAPACITY])) as Record<ProductId, number>;
const emptyStock = (): Record<ProductId, number> => Object.fromEntries(PRODUCT_IDS.map((id) => [id, 0])) as Record<ProductId, number>;

function decision(machine: Machine, outcome: Outcome, detail: string, narration: string, extra: Partial<Pick<Decision, 'coinsOut' | 'itemOut' | 'change'>> = {}): Decision {
  return { machine, outcome, detail, narration, coinsOut: extra.coinsOut ?? [], itemOut: extra.itemOut ?? null, change: extra.change ?? null };
}

/** The state answers "no": nothing changes except, maybe, a coin pushed straight back. */
function refuse(machine: Machine, detail: string, narration: string, coinsOut: readonly Coin[] = []): Decision {
  return decision(machine, 'refused', detail, narration, { coinsOut });
}

/* ---------- The State pattern ---------- */

/** The interface every state object implements: one method per thing the machine can be asked to do. */
export interface VendingState {
  readonly name: StateName;
  readonly className: string;
  insertCoin(m: Machine, coin: Coin): Decision;
  selectProduct(m: Machine, id: ProductId): Decision;
  cancel(m: Machine): Decision;
  dispense(m: Machine): Decision;
  restock(m: Machine): Decision;
  removeAllStock(m: Machine): Decision;
}

class IdleState implements VendingState {
  readonly name = 'Idle';
  readonly className = 'IdleState';

  insertCoin(m: Machine, coin: Coin): Decision {
    return decision(
      { ...m, state: 'HasMoney', balance: coin },
      'coin-added',
      `balance ₹0 + ${rupees(coin)} = ${rupees(coin)}, so move to HasMoney`,
      `IdleState accepted the ${rupees(coin)} coin and moved the machine to HasMoney. From now on, HasMoneyState handles every button.`,
    );
  }

  selectProduct(m: Machine, id: ProductId): Decision {
    const p = product(id);
    return refuse(
      m,
      `balance is ₹0, so answer "Insert money first" and stay in Idle`,
      `In Idle there is no money yet, so IdleState answers "Insert money first" and the machine stays in Idle. ${p.name} costs ${rupees(p.price)}.`,
    );
  }

  cancel(m: Machine): Decision {
    return refuse(m, 'no money inserted, so nothing to refund; stay in Idle', 'There is no money to give back. IdleState answers "Nothing to refund" and the machine stays in Idle.');
  }

  dispense(m: Machine): Decision {
    return refuse(m, 'no product selected, so nothing to dispense; stay in Idle', 'Nothing has been bought, so there is nothing to dispense. IdleState ignores the request and the machine stays in Idle.');
  }

  restock(m: Machine): Decision {
    if (allFull(m)) {
      return refuse(m, `every slot is already full (${CAPACITY} of ${CAPACITY}), so nothing to do; stay in Idle`, 'Every slot is already full, so there is nothing to restock. The machine stays in Idle.');
    }
    return decision(
      { ...m, stock: fullStock() },
      'restocked',
      `refill every slot to ${CAPACITY}; stay in Idle`,
      `The operator refilled every slot to ${CAPACITY}. Restocking does not change what a customer can do next, so IdleState keeps the machine in Idle.`,
    );
  }

  removeAllStock(m: Machine): Decision {
    return decision(
      { ...m, stock: emptyStock(), state: 'OutOfService' },
      'emptied',
      'set every stock count to 0, so move to OutOfService',
      'The operator took every item out. With nothing left to sell, IdleState moves the machine to OutOfService.',
    );
  }
}

class HasMoneyState implements VendingState {
  readonly name = 'HasMoney';
  readonly className = 'HasMoneyState';

  insertCoin(m: Machine, coin: Coin): Decision {
    const balance = m.balance + coin;
    return decision(
      { ...m, balance },
      'coin-added',
      `balance ${rupees(m.balance)} + ${rupees(coin)} = ${rupees(balance)}; stay in HasMoney`,
      `HasMoneyState added the ${rupees(coin)} coin, so the balance is now ${rupees(balance)}. The machine already had money, so it stays in HasMoney.`,
    );
  }

  selectProduct(m: Machine, id: ProductId): Decision {
    const p = product(id);
    if (m.stock[id] === 0) {
      return refuse(
        m,
        `${p.name} stock is 0, so answer "Sold out" and stay in HasMoney`,
        `${p.name} is sold out. HasMoneyState keeps your ${rupees(m.balance)} and stays in HasMoney, so you can pick something else or cancel.`,
      );
    }
    if (m.balance < p.price) {
      const short = p.price - m.balance;
      return refuse(
        m,
        `balance ${rupees(m.balance)} < price ${rupees(p.price)}, so answer "Insert ${rupees(short)} more" and stay in HasMoney`,
        `${p.name} costs ${rupees(p.price)} but the balance is only ${rupees(m.balance)}. HasMoneyState asks for ${rupees(short)} more and stays in HasMoney.`,
      );
    }
    const change = m.balance - p.price;
    return decision(
      { ...m, state: 'Dispensing', selected: id },
      'selected',
      `balance ${rupees(m.balance)} >= price ${rupees(p.price)}, so move to Dispensing`,
      `The balance covers the price, so HasMoneyState moved the machine to Dispensing and ${p.name} is on its way. ${
        change > 0 ? `You will get ${rupees(change)} change when it drops.` : 'You paid the exact price, so no change is due.'
      }`,
    );
  }

  cancel(m: Machine): Decision {
    const coins = makeChange(m.balance);
    return decision(
      { ...m, state: 'Idle', balance: 0 },
      'refunded',
      `refund ${rupees(m.balance)} as ${formatCoins(coins)}, so move to Idle`,
      `You canceled, so HasMoneyState paid back all ${rupees(m.balance)} (${formatCoins(coins)}) and moved the machine back to Idle. Refunds are paid largest coin first.`,
      { coinsOut: coins },
    );
  }

  dispense(m: Machine): Decision {
    return refuse(
      m,
      'no product selected yet, so answer "Select a product first"; stay in HasMoney',
      'No product has been chosen yet, so there is nothing to dispense. HasMoneyState answers "Select a product first" and stays in HasMoney.',
    );
  }

  restock(m: Machine): Decision {
    if (allFull(m)) {
      return refuse(m, `every slot is already full (${CAPACITY} of ${CAPACITY}), so nothing to do; stay in HasMoney`, 'Every slot is already full, so there is nothing to restock. The machine stays in HasMoney.');
    }
    return decision(
      { ...m, stock: fullStock() },
      'restocked',
      `refill every slot to ${CAPACITY}; stay in HasMoney`,
      `The operator refilled every slot to ${CAPACITY}. Your ${rupees(m.balance)} balance is untouched, so the machine stays in HasMoney.`,
    );
  }

  removeAllStock(m: Machine): Decision {
    return refuse(
      m,
      `a customer has ${rupees(m.balance)} in the machine, so refuse; stay in HasMoney`,
      `A purchase is in progress, so HasMoneyState refuses to empty the machine. Cancel first to get the ${rupees(m.balance)} back, then try again.`,
    );
  }
}

class DispensingState implements VendingState {
  readonly name = 'Dispensing';
  readonly className = 'DispensingState';

  private selectedName(m: Machine): string {
    return m.selected ? product(m.selected).name : 'the item';
  }

  insertCoin(m: Machine, coin: Coin): Decision {
    const name = this.selectedName(m);
    return refuse(
      m,
      `busy dispensing ${name}, so return the ${rupees(coin)} coin; stay in Dispensing`,
      `The machine is busy dropping ${name}. DispensingState pushes your ${rupees(coin)} coin straight to the coin return and stays in Dispensing.`,
      [coin],
    );
  }

  selectProduct(m: Machine, id: ProductId): Decision {
    const name = this.selectedName(m);
    return refuse(
      m,
      `already dispensing ${name}, so ignore ${product(id).name}; stay in Dispensing`,
      `One purchase at a time. DispensingState ignores the new choice until ${name} has dropped.`,
    );
  }

  cancel(m: Machine): Decision {
    const name = this.selectedName(m);
    return refuse(
      m,
      `${name} is already dropping, so it is too late to cancel; stay in Dispensing`,
      `Too late to cancel: the sale is decided and ${name} is already dropping. DispensingState ignores the cancel.`,
    );
  }

  dispense(m: Machine): Decision {
    if (!m.selected) throw new Error('Dispensing without a selected product');
    const p = product(m.selected);
    const change = m.balance - p.price;
    const coins = makeChange(change);
    const stock = { ...m.stock, [p.id]: m.stock[p.id] - 1 };
    const next: Machine = { ...m, balance: 0, selected: null, stock, state: 'Idle' };
    const soldOut = allSoldOut(next);
    const after: Machine = soldOut ? { ...next, state: 'OutOfService' } : next;
    const paid = change > 0 ? `return ${rupees(change)} change as ${formatCoins(coins)}` : `no change due (balance ${rupees(m.balance)} = price ${rupees(p.price)})`;
    const where = soldOut ? 'every product is now sold out, so move to OutOfService' : 'so move to Idle';
    const first =
      change > 0
        ? `${p.name} dropped, ${rupees(change)} change came back (${formatCoins(coins)}), and the machine moved to ${after.state}.`
        : `${p.name} dropped with no change due, because you paid the exact price, and the machine moved to ${after.state}.`;
    const second = soldOut
      ? 'That was the last item, so DispensingState chose OutOfService instead of Idle.'
      : change > 0
        ? 'Change is paid largest coin first, assuming the machine never runs out of coins.'
        : 'It is ready for the next customer.';
    return decision(after, 'dispensed', `drop ${p.name}, ${paid}; ${where}`, `${first} ${second}`, { coinsOut: coins, itemOut: p.id, change });
  }

  restock(m: Machine): Decision {
    const name = this.selectedName(m);
    return refuse(m, `busy dispensing ${name}, so the operator must wait; stay in Dispensing`, `The machine is busy dropping ${name}. DispensingState makes the operator wait until it finishes.`);
  }

  removeAllStock(m: Machine): Decision {
    const name = this.selectedName(m);
    return refuse(m, `busy dispensing ${name}, so the operator must wait; stay in Dispensing`, `The machine is busy dropping ${name}. DispensingState makes the operator wait until it finishes.`);
  }
}

class OutOfServiceState implements VendingState {
  readonly name = 'OutOfService';
  readonly className = 'OutOfServiceState';

  insertCoin(m: Machine, coin: Coin): Decision {
    return refuse(
      m,
      `nothing to sell, so return the ${rupees(coin)} coin; stay in OutOfService`,
      `Every product is sold out. OutOfServiceState returns your ${rupees(coin)} coin at once and the machine stays in OutOfService.`,
      [coin],
    );
  }

  selectProduct(m: Machine, id: ProductId): Decision {
    return refuse(
      m,
      `every product is sold out, so answer "Out of service"; stay in OutOfService`,
      `${product(id).name} is sold out, like everything else. OutOfServiceState answers "Out of service" until an operator restocks the machine.`,
    );
  }

  cancel(m: Machine): Decision {
    return refuse(m, 'no money inserted, so nothing to refund; stay in OutOfService', 'There is no money to give back. OutOfServiceState answers "Nothing to refund" and the machine stays in OutOfService.');
  }

  dispense(m: Machine): Decision {
    return refuse(m, 'nothing selected and nothing in stock, so nothing to dispense; stay in OutOfService', 'There is nothing to dispense. OutOfServiceState ignores the request and the machine stays in OutOfService.');
  }

  restock(m: Machine): Decision {
    return decision(
      { ...m, stock: fullStock(), state: 'Idle' },
      'restocked',
      `refill every slot to ${CAPACITY}, so move to Idle`,
      'The operator refilled the machine, so OutOfServiceState moved it back to Idle. It can sell again.',
    );
  }

  removeAllStock(m: Machine): Decision {
    return refuse(m, 'every slot is already empty, so nothing to do; stay in OutOfService', 'The machine is already empty, so there is nothing to remove. It stays in OutOfService.');
  }
}

/** One shared, stateless object per state, as the State pattern usually does. */
export const STATES: Readonly<Record<StateName, VendingState>> = {
  Idle: new IdleState(),
  HasMoney: new HasMoneyState(),
  Dispensing: new DispensingState(),
  OutOfService: new OutOfServiceState(),
};

export function callText(action: Action): string {
  switch (action.type) {
    case 'insertCoin':
      return `insertCoin(${rupees(action.coin)})`;
    case 'selectProduct':
      return `selectProduct(${product(action.product).name})`;
    default:
      return `${action.type}()`;
  }
}

/**
 * The context (VendingMachine): it does not decide anything, it only passes
 * the action to the current state object and keeps whatever state comes back.
 */
export function step(m: Machine, action: Action): Step {
  const state = STATES[m.state];
  let d: Decision;
  switch (action.type) {
    case 'insertCoin':
      d = state.insertCoin(m, action.coin);
      break;
    case 'selectProduct':
      d = state.selectProduct(m, action.product);
      break;
    case 'cancel':
      d = state.cancel(m);
      break;
    case 'dispense':
      d = state.dispense(m);
      break;
    case 'restock':
      d = state.restock(m);
      break;
    case 'removeAllStock':
      d = state.removeAllStock(m);
      break;
  }
  return { ...d, action, from: m.state, to: d.machine.state, handler: state.className, call: callText(action) };
}

/** Applies several actions in a row; handy for tests. */
export function run(actions: readonly Action[], start: Machine = initialMachine()): { machine: Machine; steps: Step[] } {
  const steps: Step[] = [];
  let m = start;
  for (const a of actions) {
    const s = step(m, a);
    steps.push(s);
    m = s.machine;
  }
  return { machine: m, steps };
}

/* ---------- Missions ---------- */

export type MissionId = 'exact' | 'change' | 'refund' | 'refused' | 'out-of-service';

export const MISSION_TEXT: Record<MissionId, string> = {
  exact: 'Buy a product with the exact money, so no change comes back. For example, pay ₹10 + ₹10 for Water.',
  change: 'Pay more than the price and get change back. For example, pay ₹10 + ₹10 for Chips and get ₹5 back.',
  refund: 'Insert some coins, then cancel to get a refund.',
  refused: 'Press a button the current state does not allow, for example select a product while the machine is in Idle.',
  'out-of-service': 'Make the machine go to OutOfService: sell the last item, or remove all stock.',
};

export function missionsEarned(s: Step): MissionId[] {
  const out: MissionId[] = [];
  if (s.outcome === 'dispensed' && s.change === 0) out.push('exact');
  if (s.outcome === 'dispensed' && (s.change ?? 0) > 0) out.push('change');
  if (s.outcome === 'refunded') out.push('refund');
  if (s.outcome === 'refused') out.push('refused');
  if (s.to === 'OutOfService' && s.from !== 'OutOfService') out.push('out-of-service');
  return out;
}

/* ---------- Narration ---------- */

export type NarrationTone = 'neutral' | 'ok' | 'warn' | 'error';

export const INTRO_NARRATION =
  'The machine starts in Idle. Every button you press is passed to the current state object, which decides what happens and which state comes next.';

export function narrationTone(s: Step): NarrationTone {
  if (s.outcome === 'refused') return 'warn';
  if (s.to === 'OutOfService') return 'error';
  if (s.outcome === 'dispensed' || s.outcome === 'refunded') return 'ok';
  return 'neutral';
}

/**
 * The arrow in the state diagram that a step travelled, if the diagram draws
 * one. Actions that stay in the same state have no arrow, except adding a
 * coin in HasMoney, which the diagram draws as a loop.
 */
export function edgeOf(s: Step): string | null {
  if (s.from !== s.to) return `${s.from}>${s.to}`;
  if (s.from === 'HasMoney' && s.outcome === 'coin-added') return 'HasMoney>HasMoney';
  return null;
}
