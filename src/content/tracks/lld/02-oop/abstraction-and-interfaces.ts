import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const PAY = '+ pay(amountPaise: long): boolean';

const cOrder: DiagramNode = {
  id: 'order',
  label: 'Order',
  kind: 'class',
  x: 400,
  y: 80,
  members: ['- id: String', '- totalPaise: long', '- paid: boolean', '---', '+ pay(method: PaymentMethod): boolean', '+ isPaid(): boolean'],
  info: '**Order**, trimmed to what this lesson needs. Its `pay` method accepts any `PaymentMethod`. It never names a concrete payment class.',
};

const cMethod: DiagramNode = {
  id: 'pm',
  label: 'PaymentMethod',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 240,
  members: [PAY],
  hidden: true,
  info: '**PaymentMethod**: the contract. One method, `pay`, which takes an amount in paise and returns whether the money was taken.',
};

const cRefundable: DiagramNode = {
  id: 'ref',
  label: 'Refundable',
  kind: 'class',
  stereotype: 'interface',
  x: 675,
  y: 240,
  members: ['+ refund(amountPaise: long): void'],
  hidden: true,
  info: '**Refundable**: a second, separate contract for anything that can give money back.',
};

const cUpi: DiagramNode = {
  id: 'upi',
  label: 'UpiPayment',
  kind: 'class',
  x: 140,
  y: 400,
  members: ['- upiId: String', '---', PAY],
  hidden: true,
  info: '**UpiPayment** collects the money through UPI, using an ID such as `asha@examplebank`.',
};

const cWallet: DiagramNode = {
  id: 'wallet',
  label: 'WalletPayment',
  kind: 'class',
  x: 400,
  y: 400,
  members: ['- balancePaise: long', '---', PAY],
  hidden: true,
  info: '**WalletPayment** pays from an in-app balance. Unlike the others, it can refuse: `pay` returns `false` when the balance is too low.',
};

const cCard: DiagramNode = {
  id: 'card',
  label: 'CardPayment',
  kind: 'class',
  x: 660,
  y: 400,
  members: ['- cardNumber: String', '---', PAY],
  hidden: true,
  info: '**CardPayment** charges a card. It provides `pay`, the one method `PaymentMethod` requires.',
};

const cCard2: DiagramNode = {
  id: 'card2',
  label: 'CardPayment',
  kind: 'class',
  x: 660,
  y: 400,
  members: ['- cardNumber: String', '---', PAY, '+ refund(amountPaise: long): void'],
  hidden: true,
  info: '**CardPayment** now implements two interfaces. It can be used wherever a `PaymentMethod` is expected, and wherever a `Refundable` is expected.',
};

const cFake: DiagramNode = {
  id: 'fake',
  label: 'FakePayment',
  kind: 'class',
  x: 125,
  y: 85,
  members: ['- approve: boolean', '- lastAmountPaise: long', '---', PAY, '+ getLastAmountPaise(): long'],
  hidden: true,
  info: '**FakePayment**, a payment method for tests. It takes no money: it records the amount it was asked for and approves or declines as told.',
};

/* ---------- Diagram 2: one line of code, two different methods at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the main method',
  kind: 'generic',
  x: 100,
  y: 195,
  w: 160,
  info: 'The code behind the checkout screen. It creates the order and the payment methods, then asks the order to pay with whatever Asha taps.',
};

const rOrder: DiagramNode = {
  id: 'order',
  label: 'order: Order',
  kind: 'object',
  x: 370,
  y: 195,
  w: 160,
  info: 'Asha’s order for ₹450 (45000 paise). Its parameter is typed `PaymentMethod`, so it cannot tell, and does not care, which kind of payment it was given.',
};

const rWallet: DiagramNode = {
  id: 'wallet',
  label: 'wallet: WalletPayment',
  kind: 'object',
  x: 655,
  y: 95,
  w: 215,
  info: 'Asha’s wallet, holding ₹300 (30000 paise). To the order it is just "a `PaymentMethod`".',
};

const rCard: DiagramNode = {
  id: 'card',
  label: 'card: CardPayment',
  kind: 'object',
  x: 655,
  y: 295,
  w: 215,
  info: 'Asha’s card, ending in 4242. To the order it is also just "a `PaymentMethod`".',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Asha’s dinner comes to ₹450. At checkout she taps Wallet, and the app says the balance is only ₹300. She taps Card instead, and two seconds later the order is paid.\n\nFor Asha, paying is one tap. Behind it, very different things can happen: a card is charged, money moves over UPI, or a wallet balance goes down. How much of that should `Order` know? The first answer most of us write is: all of it.',
    },
    { kind: 'heading', text: 'The first version: Order knows every way to pay' },
    {
      kind: 'text',
      text: 'Here is that first version, with `Order` trimmed to an ID, a total in paise and a paid flag. Its `pay` method takes the payment method’s name as a string, and a `switch` picks the code to run.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'The problem: Order knows the details of every way to pay.',
      code: `public class Order {
    private final String id;
    private final long totalPaise;
    private boolean paid;

    public Order(String id, long totalPaise) {
        this.id = id;
        this.totalPaise = totalPaise;
    }

    public boolean pay(String method, String account) {
        if (paid) {
            throw new IllegalStateException("Order " + id + " is already paid");
        }
        switch (method) {
            case "CARD" -> {
                String last4 = account.substring(account.length() - 4);
                System.out.println("Charged " + totalPaise + " paise to card ending " + last4);
                paid = true;
            }
            case "UPI" -> {
                System.out.println("Collected " + totalPaise + " paise from UPI ID " + account);
                paid = true;
            }
            default -> throw new IllegalArgumentException("Unknown payment method: " + method);
        }
        return paid;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly id: string;
  private readonly totalPaise: number;
  private paid = false;

  constructor(id: string, totalPaise: number) {
    this.id = id;
    this.totalPaise = totalPaise;
  }

  pay(method: string, account: string): boolean {
    if (this.paid) {
      throw new Error(\`Order \${this.id} is already paid\`);
    }
    switch (method) {
      case 'CARD':
        console.log(\`Charged \${this.totalPaise} paise to card ending \${account.slice(-4)}\`);
        this.paid = true;
        break;
      case 'UPI':
        console.log(\`Collected \${this.totalPaise} paise from UPI ID \${account}\`);
        this.paid = true;
        break;
      default:
        throw new Error(\`Unknown payment method: \${method}\`);
    }
    return this.paid;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Read `pay` slowly. It refuses an order that is already paid, then looks at the string: `"CARD"` charges a card, `"UPI"` collects from a UPI ID, and anything else is an error. Today this works. Then the wallet arrives.',
    },
    {
      kind: 'list',
      items: [
        '**The wallet has nowhere to live.** Its balance cannot sit in `Order`: one wallet pays for many orders.',
        '**Every new way to pay reopens `Order`.** Wallet, gift cards, pay later: each is another case, and another chance to break card and UPI.',
        '**A typo waits for a customer.** `order.pay("Card", …)` compiles happily, then fails when someone taps Pay at 9 pm.',
        '**Tests charge real money.** There is no way to run `Order.pay` without running real payment code.',
      ],
    },
    {
      kind: 'text',
      text: 'All four problems have one root. `Order` knows *how* each payment works, when it only needs to know *that* a payment can be made. **The order should ask for money, not know where it comes from.**',
    },
    { kind: 'heading', text: 'Ask for what, not how' },
    {
      kind: 'text',
      text: 'Picture the order saying one thing to whatever Asha picked: "take ₹450, and tell me if it worked." Each payment knows how to do that its own way, and the order never needs to know which one it got.\n\nThis idea is called **abstraction**: showing what something does and hiding how. Its main tool is an **interface**, a list of methods with no code behind them that any class can promise to provide.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Who bowls the next over',
      text: 'It is the 18th over, and the captain needs a bowler. He does not care how the ball gets there, only that six legal balls are bowled. A fast bowler, a spinner and a medium pacer can all do that job, each their own way.\n\nAn all-rounder bats and bowls, but when the captain needs a bowler, he thinks only of the bowling. And at practice, batters face a bowling machine: it fills the bowler’s role without being a bowler.',
    },
    {
      kind: 'table',
      caption: 'Every part of the cricket team has a partner in the code.',
      columns: ['On the field', 'The idea', 'In the food app'],
      rows: [
        ['"Someone bowl the next over"', 'An **interface**: a job, not a person', '`PaymentMethod`'],
        ['Six legal balls', 'The **contract**', '`pay(amountPaise)` returns `true` or `false`'],
        ['Fast bowler, spinner, medium pacer', '**Implementations**', '`CardPayment`, `UpiPayment`, `WalletPayment`'],
        ['One plan for any bowler', '**Programming to an interface**', '`Order.pay(PaymentMethod method)`'],
        ['An all-rounder who bats and bowls', 'One class, **several interfaces**', '`CardPayment` is also `Refundable`'],
        ['The bowling machine at practice', 'A **fake** for tests', '`FakePayment`'],
      ],
    },
    {
      kind: 'text',
      text: '**`Order` needs a way to pay, not a particular payment class.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Abstraction', meaning: 'Showing what something does and hiding how. Callers depend on the "what" only.' },
        { term: 'Interface', meaning: 'A named list of method signatures with no code behind them.' },
        { term: 'Contract', meaning: 'The promise an interface makes: these methods, with these inputs and outputs.' },
        { term: 'Implement', meaning: 'To provide real code for every method an interface lists.' },
        { term: 'Implementation', meaning: 'A class that implements an interface, such as `CardPayment`. Also the code inside its methods.' },
      ],
    },
    { kind: 'heading', text: 'An interface is a contract' },
    {
      kind: 'text',
      text: 'Start with the "what": any way of paying must take an amount and say whether it worked. That is the whole contract.\n\nOracle’s Java tutorial describes interfaces this way: different teams need to agree on how their code will interact, without knowing how the other side is written. "Generally speaking, *interfaces* are such contracts."',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentMethod.java',
      caption: 'The contract. One method signature, no code.',
      code: `public interface PaymentMethod {
    /** Takes amountPaise from the customer. Returns true if the money was taken. */
    boolean pay(long amountPaise);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paymentMethod.ts',
          code: `interface PaymentMethod {
  /** Takes amountPaise from the customer. Returns true if the money was taken. */
  pay(amountPaise: number): boolean;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'There is no code here at all, so an interface cannot be created with `new`. It only promises that every `PaymentMethod` has a `pay` method taking an amount in paise, returning `true` if the money was taken and `false` if not.\n\nA class **implements** it by saying `implements PaymentMethod` and providing that exact method. The first implementation charges a card. Each class here only prints a line; a real one would call a payment provider. `@Override` asks the Java compiler to check that `pay` really matches the interface.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CardPayment.java',
      caption: 'One way to pay: by card.',
      code: `public class CardPayment implements PaymentMethod {
    private final String cardNumber;

    public CardPayment(String cardNumber) {
        this.cardNumber = cardNumber;
    }

    @Override
    public boolean pay(long amountPaise) {
        String last4 = cardNumber.substring(cardNumber.length() - 4);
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

  constructor(cardNumber: string) {
    this.cardNumber = cardNumber;
  }

  pay(amountPaise: number): boolean {
    console.log(\`Charged \${amountPaise} paise to card ending \${this.cardNumber.slice(-4)}\`);
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`CardPayment` signs the contract with `implements PaymentMethod`, and its card number stays its own business. The second implementation pays with UPI, where each account has an ID such as `asha@examplebank`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'UpiPayment.java',
      caption: 'A second way to pay: by UPI.',
      code: `public class UpiPayment implements PaymentMethod {
    private final String upiId;

    public UpiPayment(String upiId) {
        this.upiId = upiId;
    }

    @Override
    public boolean pay(long amountPaise) {
        System.out.println("Collected " + amountPaise + " paise from UPI ID " + upiId);
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'upiPayment.ts',
          code: `class UpiPayment implements PaymentMethod {
  private readonly upiId: string;

  constructor(upiId: string) {
    this.upiId = upiId;
  }

  pay(amountPaise: number): boolean {
    console.log(\`Collected \${amountPaise} paise from UPI ID \${this.upiId}\`);
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Same signature, completely different data and code: two bowlers, one job. The third implementation pays from an in-app wallet, and the balance that had nowhere to live now lives inside the wallet object.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'WalletPayment.java',
      caption: 'A third way to pay: from a balance that can run out.',
      code: `public class WalletPayment implements PaymentMethod {
    private long balancePaise;

    public WalletPayment(long balancePaise) {
        this.balancePaise = balancePaise;
    }

    @Override
    public boolean pay(long amountPaise) {
        if (amountPaise > balancePaise) {
            System.out.println("Wallet has only " + balancePaise + " paise");
            return false;
        }
        balancePaise -= amountPaise;
        System.out.println("Paid " + amountPaise + " paise from wallet, " + balancePaise + " left");
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'walletPayment.ts',
          code: `class WalletPayment implements PaymentMethod {
  private balancePaise: number;

  constructor(balancePaise: number) {
    this.balancePaise = balancePaise;
  }

  pay(amountPaise: number): boolean {
    if (amountPaise > this.balancePaise) {
      console.log(\`Wallet has only \${this.balancePaise} paise\`);
      return false;
    }
    this.balancePaise -= amountPaise;
    console.log(\`Paid \${amountPaise} paise from wallet, \${this.balancePaise} left\`);
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'This one can say no: if the amount is more than the balance, it takes nothing and returns `false`, an honest answer rather than a crash. **An interface fixes the question. Each class gives its own answer.**',
    },
    { kind: 'heading', text: 'Programming to an interface' },
    {
      kind: 'text',
      text: 'Now `Order` can stop caring how payment works. Its `pay` method takes a parameter of type `PaymentMethod`. Any object whose class implements the interface can be passed in. The order calls `method.pay(totalPaise)` and trusts the contract.\n\nThis is called **programming to an interface**: code that uses an object refers to it by its interface type, not by its concrete class.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Order.java',
      caption: 'Order after the change. It names only the interface.',
      code: `public class Order {
    private final String id;
    private final long totalPaise;
    private boolean paid;

    public Order(String id, long totalPaise) {
        if (totalPaise < 0) {
            throw new IllegalArgumentException("total cannot be negative: " + totalPaise);
        }
        this.id = id;
        this.totalPaise = totalPaise;
    }

    public boolean pay(PaymentMethod method) {
        if (paid) {
            throw new IllegalStateException("Order " + id + " is already paid");
        }
        paid = method.pay(totalPaise);
        return paid;
    }

    public boolean isPaid() {
        return paid;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'order.ts',
          code: `class Order {
  private readonly id: string;
  private readonly totalPaise: number;
  private paid = false;

  constructor(id: string, totalPaise: number) {
    if (totalPaise < 0) {
      throw new RangeError(\`total cannot be negative: \${totalPaise}\`);
    }
    this.id = id;
    this.totalPaise = totalPaise;
  }

  pay(method: PaymentMethod): boolean {
    if (this.paid) {
      throw new Error(\`Order \${this.id} is already paid\`);
    }
    this.paid = method.pay(this.totalPaise);
    return this.paid;
  }

  isPaid(): boolean {
    return this.paid;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look at what `Order` no longer has: no `switch`, no card numbers, no strings to mistype. It hands its total to whatever it was given and stores the answer. The constructor also gained a check against a negative total, as [Encapsulation](lesson:encapsulation) taught.\n\nHere is the class diagram, built one piece at a time. Watch which lines never appear.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Order depends on the interface, never on the payment classes',
        width: 800,
        height: 470,
        nodes: [cOrder, cMethod, cRefundable, cUpi, cWallet, cCard, cCard2, cFake],
        edges: [
          { id: 'order-pm', from: 'order', to: 'pm', relation: 'dependency', hidden: true },
          { id: 'card-pm', from: 'card', to: 'pm', relation: 'implements', hidden: true },
          { id: 'upi-pm', from: 'upi', to: 'pm', relation: 'implements', hidden: true },
          { id: 'wallet-pm', from: 'wallet', to: 'pm', relation: 'implements', hidden: true },
          { id: 'card2-pm', from: 'card2', to: 'pm', relation: 'implements', hidden: true },
          { id: 'card2-ref', from: 'card2', to: 'ref', relation: 'implements', hidden: true },
          { id: 'fake-pm', from: 'fake', to: 'pm', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'Order needs to take a payment',
            caption: '`Order` holds Asha’s total and must collect it. Its `pay` method takes a parameter of type `PaymentMethod`. What is that?',
            focus: ['order'],
          },
          {
            title: 'The contract',
            caption: '`PaymentMethod` is an interface with a single method: `pay(amountPaise: long): boolean`. It says what any payment can do, and nothing about how.',
            show: ['pm'],
            focus: ['pm'],
          },
          {
            title: 'Order depends on the contract',
            caption: 'The dashed arrow means "uses briefly": `Order` receives a `PaymentMethod` as a parameter and calls `pay` on it. This is the only payment type `Order` ever mentions.',
            show: ['order-pm'],
            focus: ['order', 'pm'],
            activeEdges: ['order-pm'],
          },
          {
            title: 'CardPayment implements it',
            caption: 'The dashed line with a hollow triangle means "implements". `CardPayment` provides the `pay` method, with its own card number and its own code.',
            show: ['card', 'card-pm'],
            focus: ['card', 'pm'],
            activeEdges: ['card-pm'],
          },
          {
            title: 'UpiPayment implements it too',
            caption: 'A second class, with different data, keeps the same promise.',
            show: ['upi', 'upi-pm'],
            focus: ['upi', 'pm'],
            activeEdges: ['upi-pm'],
          },
          {
            title: 'And so does WalletPayment',
            caption: 'The wallet keeps its balance in its own private field, where it belongs. Its `pay` can return `false`, which the contract allows.',
            show: ['wallet', 'wallet-pm'],
            focus: ['wallet', 'pm'],
            activeEdges: ['wallet-pm'],
          },
          {
            title: 'The line that is not there',
            caption: 'No line connects `Order` to any of the three classes. A fourth way to pay is one new class. `Order` does not change, and neither do its tests.',
            focus: ['order', 'pm', 'card', 'upi', 'wallet'],
            activeEdges: ['order-pm', 'card-pm', 'upi-pm', 'wallet-pm'],
            inspect: [
              {
                label: 'Adding gift cards',
                content: 'new:       GiftCardPayment implements PaymentMethod\nchanged:   nothing else\nOrder:     untouched',
                language: 'text',
              },
            ],
          },
          {
            title: 'A stand-in for tests',
            caption: 'Tests get a payment method of their own. `FakePayment` takes no money: it records the amount and says yes or no as told, like a bowling machine at practice. `Order` accepts it like any other `PaymentMethod`.',
            show: ['fake', 'fake-pm'],
            focus: ['fake', 'pm', 'order'],
            activeEdges: ['fake-pm', 'order-pm'],
          },
          {
            title: 'A second contract: Refundable',
            caption: 'Some payment methods can also give money back. That is a separate ability, so it gets its own small interface with one method: `refund`.',
            show: ['ref'],
            focus: ['ref'],
          },
          {
            title: 'One class, two interfaces',
            caption: '`CardPayment` now implements both, like an all-rounder. Code that only takes payments sees it as a `PaymentMethod`. Code that issues refunds sees it as a `Refundable`.',
            hide: ['card', 'card-pm'],
            show: ['card2', 'card2-pm', 'card2-ref'],
            focus: ['card2', 'pm', 'ref'],
            activeEdges: ['card2-pm', 'card2-ref'],
          },
          {
            title: 'The whole design',
            caption: 'Four payment classes, two interfaces, and `Order` names only `PaymentMethod`. A new way to pay, or a fake in a test, plugs in without touching it.',
            focus: ['order', 'pm', 'ref', 'upi', 'wallet', 'card2', 'fake'],
            activeEdges: ['order-pm', 'upi-pm', 'wallet-pm', 'card2-pm', 'card2-ref', 'fake-pm'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Every arrow ends at an interface. Now let’s run Asha’s checkout. `wallet` and `card` have the interface type, `PaymentMethod`, which can hold any object whose class implements it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'One Order class, three ways to pay.',
      code: `public class Main {
    public static void main(String[] args) {
        Order order = new Order("A-1001", 45000);
        PaymentMethod wallet = new WalletPayment(30000);
        PaymentMethod card = new CardPayment("4242424242424242");

        System.out.println(order.pay(wallet));
        // Wallet has only 30000 paise
        // false

        System.out.println(order.pay(card));
        // Charged 45000 paise to card ending 4242
        // true

        Order second = new Order("A-1002", 18000);
        System.out.println(second.pay(new UpiPayment("asha@examplebank")));
        // Collected 18000 paise from UPI ID asha@examplebank
        // true
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const order = new Order('A-1001', 45000);
const wallet: PaymentMethod = new WalletPayment(30000);
const card: PaymentMethod = new CardPayment('4242424242424242');

console.log(order.pay(wallet));
// Wallet has only 30000 paise
// false

console.log(order.pay(card));
// Charged 45000 paise to card ending 4242
// true

const second = new Order('A-1002', 18000);
console.log(second.pay(new UpiPayment('asha@examplebank')));
// Collected 18000 paise from UPI ID asha@examplebank
// true`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The wallet held ₹300, less than ₹450, so it printed why and returned `false`. Given the card, the same order came back `true`. The next day, a ₹180 veg burger went through UPI.\n\nNow look closer. The first two calls ran the same line inside `Order`, `paid = method.pay(totalPaise)`, yet one ran the wallet’s code and the other the card’s. The language picks which `pay` to run while the program runs, from the actual object. Here it is, call by call.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same call reaches different code',
        width: 800,
        height: 370,
        nodes: [rCode, rOrder, rWallet, rCard],
        edges: [
          { id: 'c-o', from: 'code', to: 'order' },
          { id: 'o-w', from: 'order', to: 'wallet' },
          { id: 'o-c', from: 'order', to: 'card' },
        ],
        steps: [
          {
            title: 'Three objects',
            caption: 'Asha’s order for ₹450, her wallet holding ₹300, and her card. Your code holds the two payment objects in variables of type `PaymentMethod`.',
            focus: ['order', 'wallet', 'card'],
            inspect: [
              { label: 'order', content: 'id         = "A-1001"\ntotalPaise = 45000\npaid       = false', language: 'text' },
              { label: 'wallet', content: 'balancePaise = 30000', language: 'text' },
            ],
          },
          {
            title: 'Pay with the wallet',
            caption: 'Asha taps Wallet, so your code calls `order.pay(wallet)`. Inside `Order`, the parameter is just "a `PaymentMethod`". The order has no idea it is a wallet.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            packets: [{ path: ['code', 'order'], label: 'pay(wallet)' }],
          },
          {
            title: 'The order calls the contract',
            caption: '`Order` runs `method.pay(totalPaise)`. At run time, the object behind `method` is a `WalletPayment`, so `WalletPayment`’s `pay` runs.',
            focus: ['order', 'wallet'],
            activeEdges: ['o-w'],
            packets: [{ path: ['order', 'wallet'], label: 'pay(45000)' }],
          },
          {
            title: 'The wallet checks its balance',
            caption: '45000 paise is more than the 30000 in the wallet: ₹450 against ₹300. The wallet takes nothing and prints why.',
            focus: ['wallet'],
            nodeState: { wallet: { tone: 'warn', badge: 'too low' } },
            inspect: [{ label: 'Console', content: 'Wallet has only 30000 paise', language: 'text' }],
          },
          {
            title: 'The wallet says no',
            caption: 'The wallet returns `false`. That is a normal answer allowed by the contract, not a crash.',
            focus: ['order', 'wallet'],
            activeEdges: ['o-w'],
            packets: [{ path: ['wallet', 'order'], label: 'false', tone: 'error' }],
          },
          {
            title: 'The order stays unpaid',
            caption: 'The order stores the result in `paid`, which stays `false`, and passes it back. Your code can now ask Asha for another way to pay.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            packets: [{ path: ['order', 'code'], label: 'false', tone: 'error' }],
            inspect: [{ label: 'order', content: 'id         = "A-1001"\ntotalPaise = 45000\npaid       = false', language: 'text' }],
          },
          {
            title: 'Try again with the card',
            caption: 'Asha taps Card. Your code calls `order.pay(card)`: the same method on the same order, with a different argument.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            packets: [{ path: ['code', 'order'], label: 'pay(card)' }],
          },
          {
            title: 'The same line, different code',
            caption: 'The order runs the very same line, `method.pay(totalPaise)`. This time the object is a `CardPayment`, so the card’s `pay` runs.',
            focus: ['order', 'card'],
            activeEdges: ['o-c'],
            packets: [{ path: ['order', 'card'], label: 'pay(45000)' }],
          },
          {
            title: 'The card is charged',
            caption: 'The card is charged ₹450 and returns `true`.',
            focus: ['order', 'card'],
            activeEdges: ['o-c'],
            nodeState: { card: { tone: 'ok', badge: 'charged' } },
            packets: [{ path: ['card', 'order'], label: 'true', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Charged 45000 paise to card ending 4242', language: 'text' }],
          },
          {
            title: 'Paid',
            caption: 'The order records `paid = true` and returns it. `Order` worked with two very different payment objects without a single `if` about their type.',
            focus: ['code', 'order'],
            activeEdges: ['c-o'],
            nodeState: { order: { tone: 'ok', badge: 'paid' } },
            packets: [{ path: ['order', 'code'], label: 'true', tone: 'response' }],
            inspect: [{ label: 'order', content: 'id         = "A-1001"\ntotalPaise = 45000\npaid       = true', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Choosing the method from the actual object at run time is called **dynamic dispatch**, the heart of [Polymorphism](lesson:polymorphism) a few lessons later. **Same line, different object, different code.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Where the advice comes from',
      text: 'The 1994 book *Design Patterns*, by Gamma, Helm, Johnson and Vlissides, states this as a principle of reusable design: "Program to an interface, not an implementation." In a 2005 interview, Erich Gamma explained it: "Once you depend on interfaces only, you’re decoupled from the implementation." ([Design Principles from Design Patterns](https://www.artima.com/articles/design-principles-from-design-patterns), Artima).\n\nThe JDK follows it everywhere. `List` is an interface, and `ArrayList` and `LinkedList` are two of its implementations. Java code usually writes `List<String> names = new ArrayList<>();`, so the rest of the code depends only on `List`.',
    },
    {
      kind: 'table',
      caption: 'The abstraction each caller sees, and the details it never has to know.',
      columns: ['Abstraction (what)', 'Hidden details (how)'],
      rows: [
        ['`PaymentMethod.pay(amountPaise)`', 'Card networks, UPI requests, wallet balances'],
        ['Java’s `List.add(item)`', 'Storing it in an array that grows when full (`ArrayList`) or linking a new node (`LinkedList`)'],
        ['`Order.totalPaise()` from [Encapsulation](lesson:encapsulation)', 'Looping over the order items and adding up subtotals'],
      ],
    },
    { kind: 'heading', text: 'One class, several interfaces' },
    {
      kind: 'text',
      text: 'An interface should describe one ability, like one job on a cricket team. A class can implement any number of interfaces, though it can extend only one class, as [Inheritance](lesson:inheritance) explains. Cards can also give money back, a separate ability, so refunds get a separate contract.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Refundable.java',
      caption: 'A second contract, for giving money back.',
      code: `public interface Refundable {
    void refund(long amountPaise);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'refundable.ts',
          code: `interface Refundable {
  refund(amountPaise: number): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`CardPayment` now lists both interfaces after `implements`, separated by a comma, and provides a method for each.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CardPayment.java',
      caption: 'CardPayment keeps both promises.',
      code: `public class CardPayment implements PaymentMethod, Refundable {
    private final String cardNumber;

    public CardPayment(String cardNumber) {
        this.cardNumber = cardNumber;
    }

    @Override
    public boolean pay(long amountPaise) {
        System.out.println("Charged " + amountPaise + " paise to card ending " + last4());
        return true;
    }

    @Override
    public void refund(long amountPaise) {
        System.out.println("Refunded " + amountPaise + " paise to card ending " + last4());
    }

    private String last4() {
        return cardNumber.substring(cardNumber.length() - 4);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cardPayment.ts',
          code: `class CardPayment implements PaymentMethod, Refundable {
  private readonly cardNumber: string;

  constructor(cardNumber: string) {
    this.cardNumber = cardNumber;
  }

  pay(amountPaise: number): boolean {
    console.log(\`Charged \${amountPaise} paise to card ending \${this.last4()}\`);
    return true;
  }

  refund(amountPaise: number): void {
    console.log(\`Refunded \${amountPaise} paise to card ending \${this.last4()}\`);
  }

  private last4(): string {
    return this.cardNumber.slice(-4);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The private helper `last4` serves both methods; it is a detail of the card, not part of either contract.\n\nBack to Asha. Her dinner arrives without the ₹90 masala dosa, so the app refunds ₹90 to her card. Here is one card object seen through each interface.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'One object, two views.',
      code: `public class Main {
    public static void main(String[] args) {
        CardPayment card = new CardPayment("4242424242424242");
        PaymentMethod payer = card;
        Refundable refunder = card;

        payer.pay(45000);
        refunder.refund(9000);
        // Charged 45000 paise to card ending 4242
        // Refunded 9000 paise to card ending 4242
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const card = new CardPayment('4242424242424242');
const payer: PaymentMethod = card;
const refunder: Refundable = card;

payer.pay(45000);
refunder.refund(9000);
// Charged 45000 paise to card ending 4242
// Refunded 9000 paise to card ending 4242`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** `payer` and `refunder` point at the same card, which was charged ₹450 and refunded ₹90. Through `payer`, code can call only `pay`; through `refunder`, only `refund`. Each caller sees just the ability it needs, the idea behind the [Interface segregation principle](lesson:interface-segregation).\n\n**One interface per ability. A class takes on as many as it truly has.**',
    },
    { kind: 'heading', text: 'The payoff in tests' },
    {
      kind: 'text',
      text: 'In [What is low-level design](lesson:what-is-low-level-design), testing would have charged a real card. Not any more. Like a bowling machine at practice, a test can hand `Order` a fake that takes no money and remembers what it was asked.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FakePayment.java',
      caption: 'A payment method for tests: it charges nothing and remembers what it was asked.',
      code: `public class FakePayment implements PaymentMethod {
    private final boolean approve;
    private long lastAmountPaise = -1;

    public FakePayment(boolean approve) {
        this.approve = approve;
    }

    @Override
    public boolean pay(long amountPaise) {
        lastAmountPaise = amountPaise;
        return approve;
    }

    public long getLastAmountPaise() {
        return lastAmountPaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'fakePayment.ts',
          code: `class FakePayment implements PaymentMethod {
  private readonly approve: boolean;
  private lastAmountPaise = -1;

  constructor(approve: boolean) {
    this.approve = approve;
  }

  pay(amountPaise: number): boolean {
    this.lastAmountPaise = amountPaise;
    return this.approve;
  }

  getLastAmountPaise(): number {
    return this.lastAmountPaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The fake approves or declines as told and records the amount. It starts at -1, so a test can tell whether `pay` ran at all. Here it declines a ₹180 test order.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Checking Order’s behavior without touching any real payment code.',
      code: `public class Main {
    public static void main(String[] args) {
        FakePayment declining = new FakePayment(false);
        Order order = new Order("T-1", 18000);

        System.out.println(order.pay(declining));            // false
        System.out.println(declining.getLastAmountPaise());  // 18000
        System.out.println(order.isPaid());                  // false
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const declining = new FakePayment(false);
const order = new Order('T-1', 18000);

console.log(order.pay(declining)); // false
console.log(declining.getLastAmountPaise()); // 18000
console.log(order.isPaid()); // false`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The fake declined, so the order stayed unpaid, and it recorded 18000: exactly the order’s total. Two facts about `Order`, checked without real payment code. A real test would use a test framework; [Designing for testability](lesson:designing-for-testability) covers that.\n\n**When code depends on an interface, a test can hand it a stand-in.**',
    },
    {
      kind: 'think',
      question: 'Should `PaymentMethod` also have a `getBalancePaise()` method, since wallets have a balance?',
      answer: 'No. An interface should hold only what every implementation can honestly provide and what its callers need. Cards and UPI accounts have no balance the app can read, so they would have to return a made-up value or throw an exception. And `Order` never needs a balance, only whether the payment worked. A wallet balance screen can use `WalletPayment` directly, or a separate interface for things that have a balance.',
    },
    { kind: 'heading', text: 'Language notes' },
    {
      kind: 'text',
      text: '**Default methods (Java).** Since Java 8, an interface may include a **default method**: a method with a body, which implementing classes get unless they provide their own. Oracle’s tutorial says default methods let library authors add new functionality to interfaces while staying compatible with code written for older versions of those interfaces. That is how Java 8 added `sort` to the `List` interface: every existing list class got it without being changed. Keep the core contract as plain method signatures.',
    },
    {
      kind: 'text',
      text: '**Structural typing (TypeScript).** In Java, a class fits an interface only if it says `implements`. TypeScript checks the shape instead: the Handbook says type compatibility "is based on structural subtyping". Any object with a matching `pay` method is a `PaymentMethod`, even a plain object such as `{ pay: () => true }`. In TypeScript, `implements` is a check the compiler runs on the class, not a requirement for using it. Interfaces also vanish when TypeScript is compiled to JavaScript, so you cannot test `x instanceof PaymentMethod` at run time.',
    },
  ],
  takeaways: [
    '**Abstraction** means depending on what an object does, not how it does it.',
    'An **interface** is a contract: method signatures with no code. A class **implements** it by providing every method.',
    '**Program to an interface**: accept and store `PaymentMethod`, not `CardPayment`. Then new implementations need no changes to the code that uses them.',
    'The same call, `method.pay(totalPaise)`, runs different code depending on the actual object at run time.',
    'A class can implement several small interfaces, one per ability, and each caller sees only the one it needs.',
    'Interfaces make testing easy: pass a fake implementation instead of the real one.',
  ],
  explainIt:
    'Abstraction means code depends on what an object does rather than how it does it. An interface expresses that: a contract of method signatures with no implementation. It is like a captain who needs a bowler: any bowler will do, each in their own way. In a food delivery app I would define a `PaymentMethod` interface with `pay(amountPaise)`, implemented by `CardPayment`, `UpiPayment` and `WalletPayment`. `Order.pay` accepts any `PaymentMethod` and never names a concrete class. At run time the actual object decides which code runs, so a new payment type is just one new class. It also lets me test `Order` with a fake payment. A class can implement several small interfaces, such as `PaymentMethod` and `Refundable`.',
  references: [
    {
      title: 'Interfaces',
      url: 'https://docs.oracle.com/javase/tutorial/java/IandI/createinterface.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'Interfaces as contracts, with the Java syntax for declaring and implementing them.',
    },
    {
      title: 'Default Methods',
      url: 'https://docs.oracle.com/javase/tutorial/java/IandI/defaultmethods.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'Why Java 8 added methods with bodies to interfaces, with worked examples.',
    },
    {
      title: 'Type Compatibility',
      url: 'https://www.typescriptlang.org/docs/handbook/type-compatibility.html',
      source: 'TypeScript Handbook',
      note: 'How TypeScript decides that one type fits another by shape rather than by name.',
    },
    {
      title: 'Design Principles from Design Patterns',
      url: 'https://www.artima.com/articles/design-principles-from-design-patterns',
      source: 'Artima (interview with Erich Gamma, 2005)',
      note: 'One of the Design Patterns authors explains "program to an interface" in plain words.',
    },
  ],
});
