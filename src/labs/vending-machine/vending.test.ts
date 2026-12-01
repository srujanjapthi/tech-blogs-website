import { describe, expect, it } from 'vitest';
import { createRandom } from '../kit/useSimulationClock';
import {
  CAPACITY,
  COINS,
  MISSION_TEXT,
  PRODUCTS,
  PRODUCT_IDS,
  STATE_NAMES,
  allSoldOut,
  edgeOf,
  formatCoins,
  initialMachine,
  makeChange,
  missionsEarned,
  product,
  rupees,
  run,
  step,
  type Action,
  type Coin,
  type Machine,
  type MissionId,
  type Outcome,
  type ProductId,
  type StateName,
  type Step,
} from './vendingModel';

const coin = (c: Coin): Action => ({ type: 'insertCoin', coin: c });
const select = (p: ProductId): Action => ({ type: 'selectProduct', product: p });
const CANCEL: Action = { type: 'cancel' };
const DISPENSE: Action = { type: 'dispense' };
const RESTOCK: Action = { type: 'restock' };
const EMPTY: Action = { type: 'removeAllStock' };

const at = (actions: Action[], start?: Machine): Machine => run(actions, start).machine;
const last = (actions: Action[], start?: Machine): Step => run(actions, start).steps.at(-1)!;

/** Fewest coins for an amount, by exhaustive dynamic programming (to check greedy against). */
function fewestCoins(amount: number): number {
  const best = Array<number>(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let a = 1; a <= amount; a++) for (const c of COINS) if (c <= a) best[a] = Math.min(best[a]!, best[a - c]! + 1);
  return best[amount]!;
}

describe('makeChange', () => {
  it('pays every amount from ₹0 to ₹200 exactly, with the fewest coins', () => {
    for (let amount = 0; amount <= 200; amount++) {
      const coins = makeChange(amount);
      expect(coins.reduce((s, c) => s + c, 0)).toBe(amount);
      expect(coins.length).toBe(fewestCoins(amount));
    }
  });

  it('takes the largest coin first', () => {
    expect(makeChange(18)).toEqual([10, 5, 2, 1]);
    expect(makeChange(29)).toEqual([10, 10, 5, 2, 2]);
    expect(makeChange(0)).toEqual([]);
  });

  it('refuses negative and fractional amounts', () => {
    expect(() => makeChange(-1)).toThrow();
    expect(() => makeChange(2.5)).toThrow();
  });

  it('formats coins compactly', () => {
    expect(rupees(10)).toBe('₹10');
    expect(formatCoins([10, 5])).toBe('₹10 + ₹5');
    expect(formatCoins([10, 10, 10, 10, 2])).toBe('4 × ₹10 + ₹2');
    expect(formatCoins([])).toBe('no coins');
  });
});

describe('setup', () => {
  it('accepts ₹1, ₹2, ₹5 and ₹10 coins', () => {
    expect(COINS.map(rupees)).toEqual(['₹1', '₹2', '₹5', '₹10']);
  });

  it('sells Water ₹20, Cold drink ₹40 and Chips ₹15, starting with 3, 2 and 1', () => {
    expect(PRODUCTS.map((p) => [p.name, rupees(p.price), p.initialStock])).toEqual([
      ['Water', '₹20', 3],
      ['Cold drink', '₹40', 2],
      ['Chips', '₹15', 1],
    ]);
    expect(CAPACITY).toBe(3);
  });

  it('uses whole-rupee prices and starting stock that fits the slots', () => {
    for (const p of PRODUCTS) {
      expect(Number.isInteger(p.price)).toBe(true);
      expect(p.price).toBeGreaterThan(0);
      expect(p.initialStock).toBeGreaterThan(0);
      expect(p.initialStock).toBeLessThanOrEqual(CAPACITY);
    }
  });

  it('starts in Idle with no money and some stock', () => {
    const m = initialMachine();
    expect(m.state).toBe('Idle');
    expect(m.balance).toBe(0);
    expect(m.selected).toBeNull();
    expect(allSoldOut(m)).toBe(false);
  });
});

/* ---------- The full transition table: every action in every state ---------- */

/** A representative machine in each state. */
const IDLE = initialMachine(); // stock 3/2/1, so restock has work to do
const IDLE_FULL = at([RESTOCK]);
const HAS_MONEY = at([coin(10)]); // ₹10: not enough for anything (Chips is ₹15)
const HAS_MONEY_RICH = at([coin(10), coin(10), coin(10), coin(10), coin(10)]); // ₹50: enough for anything
const HAS_MONEY_FULL = at([RESTOCK, coin(10)]);
const DISPENSING = at([coin(10), coin(10), coin(10), coin(10), select('coldDrink')]); // exact ₹40
const OUT_OF_SERVICE = at([EMPTY]);

const ALL_ACTIONS: readonly Action[] = [...COINS.map(coin), ...PRODUCT_IDS.map(select), CANCEL, DISPENSE, RESTOCK, EMPTY];

const label = (a: Action) => (a.type === 'insertCoin' ? `insertCoin(${a.coin})` : a.type === 'selectProduct' ? `selectProduct(${a.product})` : a.type);

type Expect = [StateName, Outcome];

const TABLE: { name: string; machine: Machine; expect: (a: Action) => Expect }[] = [
  {
    name: 'Idle',
    machine: IDLE,
    expect: (a) =>
      ({
        insertCoin: ['HasMoney', 'coin-added'],
        selectProduct: ['Idle', 'refused'],
        cancel: ['Idle', 'refused'],
        dispense: ['Idle', 'refused'],
        restock: ['Idle', 'restocked'],
        removeAllStock: ['OutOfService', 'emptied'],
      })[a.type] as Expect,
  },
  {
    name: 'Idle, every slot full',
    machine: IDLE_FULL,
    expect: (a) => (a.type === 'restock' ? ['Idle', 'refused'] : TABLE[0]!.expect(a)),
  },
  {
    name: 'HasMoney, ₹10 (too little for anything)',
    machine: HAS_MONEY,
    expect: (a) =>
      ({
        insertCoin: ['HasMoney', 'coin-added'],
        selectProduct: ['HasMoney', 'refused'],
        cancel: ['Idle', 'refunded'],
        dispense: ['HasMoney', 'refused'],
        restock: ['HasMoney', 'restocked'],
        removeAllStock: ['HasMoney', 'refused'],
      })[a.type] as Expect,
  },
  {
    name: 'HasMoney, ₹50 (enough for anything in stock)',
    machine: HAS_MONEY_RICH,
    expect: (a) => (a.type === 'selectProduct' ? ['Dispensing', 'selected'] : TABLE[2]!.expect(a)),
  },
  {
    name: 'HasMoney, every slot full',
    machine: HAS_MONEY_FULL,
    expect: (a) => (a.type === 'restock' ? ['HasMoney', 'refused'] : TABLE[2]!.expect(a)),
  },
  {
    name: 'Dispensing',
    machine: DISPENSING,
    expect: (a) => (a.type === 'dispense' ? ['Idle', 'dispensed'] : ['Dispensing', 'refused']),
  },
  {
    name: 'OutOfService',
    machine: OUT_OF_SERVICE,
    expect: (a) => (a.type === 'restock' ? ['Idle', 'restocked'] : ['OutOfService', 'refused']),
  },
];

describe('transition table', () => {
  it('covers all four states', () => {
    expect(new Set(TABLE.map((row) => row.machine.state))).toEqual(new Set(STATE_NAMES));
  });

  for (const row of TABLE) {
    describe(row.name, () => {
      for (const action of ALL_ACTIONS) {
        it(`${label(action)}`, () => {
          const s = step(row.machine, action);
          const [to, outcome] = row.expect(action);
          expect([s.to, s.outcome]).toEqual([to, outcome]);
          // The state object for the current state always handles the action.
          expect(s.from).toBe(row.machine.state);
          expect(s.handler).toBe(`${row.machine.state}State`);
          // A refusal changes nothing.
          if (s.outcome === 'refused') expect(s.machine).toEqual(row.machine);
          expect(s.detail.length).toBeGreaterThan(0);
          expect(s.narration.length).toBeGreaterThan(0);
        });
      }
    });
  }

  it('selecting a sold-out product in HasMoney is refused and keeps the balance', () => {
    const sold = at([coin(10), coin(5), select('chips'), DISPENSE]); // the only Chips
    expect(sold.stock.chips).toBe(0);
    const s = last([coin(10), coin(10), select('chips')], sold);
    expect(s.outcome).toBe('refused');
    expect(s.to).toBe('HasMoney');
    expect(s.machine.balance).toBe(20);
    expect(s.detail).toContain('Sold out');
  });

  it('the last dispense goes to OutOfService instead of Idle', () => {
    const lastItem: Machine = { ...DISPENSING, stock: { water: 0, coldDrink: 1, chips: 0 } };
    const s = step(lastItem, DISPENSE);
    expect(s.to).toBe('OutOfService');
    expect(s.machine.stock.coldDrink).toBe(0);
    expect(s.detail).toContain('OutOfService');
  });

  it('a coin inserted in Dispensing or OutOfService comes straight back', () => {
    expect(step(DISPENSING, coin(5)).coinsOut).toEqual([5]);
    expect(step(OUT_OF_SERVICE, coin(10)).coinsOut).toEqual([10]);
    expect(step(DISPENSING, coin(5)).machine.balance).toBe(DISPENSING.balance);
  });
});

describe('what each state object says', () => {
  it('explains a purchase the way the lesson does', () => {
    const s = last([coin(10), coin(10), coin(10), coin(10), select('coldDrink')]);
    expect(s.handler).toBe('HasMoneyState');
    expect(s.call).toBe('selectProduct(Cold drink)');
    expect(s.detail).toBe('balance ₹40 >= price ₹40, so move to Dispensing');
  });

  it('answers "Insert money first" when a product is selected in Idle', () => {
    const s = step(IDLE, select('water'));
    expect(s.handler).toBe('IdleState');
    expect(s.detail).toContain('Insert money first');
    expect(s.to).toBe('Idle');
  });

  it('asks for the missing amount when the balance is short', () => {
    const s = last([coin(10), coin(5), coin(2), select('water')]);
    expect(s.detail).toBe('balance ₹17 < price ₹20, so answer "Insert ₹3 more" and stay in HasMoney');
  });

  it('pays change largest coin first when dispensing', () => {
    // ₹33 for Chips (₹15): ₹18 change = ₹10 + ₹5 + ₹2 + ₹1.
    const s = last([coin(10), coin(10), coin(10), coin(2), coin(1), select('chips'), DISPENSE]);
    expect(s.change).toBe(18);
    expect(s.coinsOut).toEqual([10, 5, 2, 1]);
    expect(s.itemOut).toBe('chips');
    expect(s.narration).toContain('largest coin first');
  });

  it('refunds the whole balance on cancel, largest coin first', () => {
    // ₹2 + ₹2 + ₹2 + ₹1 + ₹5 + ₹5 = ₹17 comes back as ₹10 + ₹5 + ₹2, not as the coins put in.
    const s = last([coin(2), coin(2), coin(2), coin(1), coin(5), coin(5), CANCEL]);
    expect(s.coinsOut).toEqual([10, 5, 2]);
    expect(s.machine.balance).toBe(0);
  });

  it('keeps narration short: at most two sentences, no em dashes or exclamation marks', () => {
    const texts = new Set<string>();
    for (const row of TABLE) for (const a of ALL_ACTIONS) texts.add(step(row.machine, a).narration);
    const lastColdDrink: Machine = { ...DISPENSING, stock: { water: 0, coldDrink: 1, chips: 0 } };
    texts.add(step(lastColdDrink, DISPENSE).narration);
    texts.add(step({ ...lastColdDrink, balance: 50 }, DISPENSE).narration);
    texts.add(last([coin(10), coin(10), select('chips'), DISPENSE]).narration);
    texts.add(last([coin(10), coin(10), coin(10), select('water')]).narration);
    for (const t of texts) {
      expect(t.split(/(?<=\.)\s+/).length, t).toBeLessThanOrEqual(2);
      expect(t).not.toMatch(/[—–!¢]/);
    }
  });
});

describe('diagram arrows', () => {
  it('lights the arrow a transition travelled, and the HasMoney loop for an added coin', () => {
    expect(edgeOf(step(IDLE, coin(5)))).toBe('Idle>HasMoney');
    expect(edgeOf(step(HAS_MONEY, coin(5)))).toBe('HasMoney>HasMoney');
    expect(edgeOf(step(HAS_MONEY, CANCEL))).toBe('HasMoney>Idle');
    expect(edgeOf(step(HAS_MONEY_RICH, select('coldDrink')))).toBe('HasMoney>Dispensing');
    expect(edgeOf(step(DISPENSING, DISPENSE))).toBe('Dispensing>Idle');
    expect(edgeOf(step({ ...DISPENSING, stock: { water: 0, coldDrink: 1, chips: 0 } }, DISPENSE))).toBe('Dispensing>OutOfService');
    expect(edgeOf(step(IDLE, EMPTY))).toBe('Idle>OutOfService');
    expect(edgeOf(step(OUT_OF_SERVICE, RESTOCK))).toBe('OutOfService>Idle');
    expect(edgeOf(step(IDLE, select('coldDrink')))).toBeNull();
  });
});

/* ---------- Invariants under random play ---------- */

describe('random play', () => {
  it('keeps the invariants and never loses or creates money', () => {
    const random = createRandom(7);
    let m = initialMachine();
    let inserted = 0;
    let returned = 0;
    let revenue = 0;
    for (let i = 0; i < 5000; i++) {
      const a = ALL_ACTIONS[Math.floor(random() * ALL_ACTIONS.length)]!;
      const s = step(m, a);
      if (a.type === 'insertCoin') inserted += a.coin;
      returned += s.coinsOut.reduce((sum, c) => sum + c, 0);
      if (s.itemOut) revenue += product(s.itemOut).price;
      m = s.machine;

      expect(inserted).toBe(returned + revenue + m.balance);
      for (const id of PRODUCT_IDS) {
        expect(m.stock[id]).toBeGreaterThanOrEqual(0);
        expect(m.stock[id]).toBeLessThanOrEqual(CAPACITY);
      }
      switch (m.state) {
        case 'Idle':
          expect(m.balance).toBe(0);
          expect(allSoldOut(m)).toBe(false);
          break;
        case 'HasMoney':
          expect(m.balance).toBeGreaterThan(0);
          expect(allSoldOut(m)).toBe(false);
          break;
        case 'Dispensing':
          expect(m.selected).not.toBeNull();
          expect(m.balance).toBeGreaterThanOrEqual(product(m.selected!).price);
          expect(m.stock[m.selected!]).toBeGreaterThan(0);
          break;
        case 'OutOfService':
          expect(m.balance).toBe(0);
          expect(allSoldOut(m)).toBe(true);
          break;
      }
      if (m.state !== 'Dispensing') expect(m.selected).toBeNull();
    }
  });
});

/* ---------- Every mission is achievable ---------- */

describe('missions', () => {
  const earnedBy = (actions: Action[]): Set<MissionId> => new Set(run(actions).steps.flatMap(missionsEarned));

  it('has a text for every mission', () => {
    expect(Object.keys(MISSION_TEXT)).toHaveLength(5);
  });

  it('exact: buy Water (₹20) with ₹10 + ₹10', () => {
    const { steps } = run([coin(10), coin(10), select('water'), DISPENSE]);
    expect(steps.at(-1)!.change).toBe(0);
    const earned = new Set(steps.flatMap(missionsEarned));
    expect(earned.has('exact')).toBe(true);
    expect(earned.has('change')).toBe(false);
  });

  it('change: buy Chips (₹15) with ₹10 + ₹10 and get ₹5 back', () => {
    const { steps } = run([coin(10), coin(10), select('chips'), DISPENSE]);
    expect(steps.at(-1)!.change).toBe(5);
    expect(steps.at(-1)!.coinsOut).toEqual([5]);
    const earned = new Set(steps.flatMap(missionsEarned));
    expect(earned.has('change')).toBe(true);
    expect(earned.has('exact')).toBe(false);
  });

  it('refund: insert a coin and cancel', () => {
    expect(earnedBy([coin(5), CANCEL]).has('refund')).toBe(true);
    // Cancel with no money is a refusal, not a refund.
    expect(earnedBy([CANCEL]).has('refund')).toBe(false);
  });

  it('refused: select a product in Idle', () => {
    expect(earnedBy([select('coldDrink')]).has('refused')).toBe(true);
  });

  it('out-of-service: remove all stock, or sell every item', () => {
    expect(earnedBy([EMPTY]).has('out-of-service')).toBe(true);

    const buyAll: Action[] = [];
    for (const p of PRODUCTS) {
      for (let i = 0; i < p.initialStock; i++) buyAll.push(...makeChange(p.price).map(coin), select(p.id), DISPENSE);
    }
    const { machine, steps } = run(buyAll);
    expect(machine.state).toBe('OutOfService');
    expect(steps.flatMap(missionsEarned)).toContain('out-of-service');
    // Every purchase but the last went back to Idle.
    expect(steps.filter((s) => s.outcome === 'dispensed').map((s) => s.to)).toEqual([...Array(5).fill('Idle'), 'OutOfService']);
  });
});
