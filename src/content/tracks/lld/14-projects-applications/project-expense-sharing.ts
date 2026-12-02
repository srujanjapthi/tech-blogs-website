import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the core model, built up ---------- */

const cUser: DiagramNode = {
  id: 'user',
  label: 'User',
  kind: 'class',
  x: 360,
  y: 450,
  members: ['- id: String', '- name: String', '---', '+ getId(): String', '+ getName(): String'],
  info: '**User**: one friend in the app, with an id and a name. Two users are the same user when their ids match.',
};

const cGroup: DiagramNode = {
  id: 'group',
  label: 'Group',
  kind: 'class',
  x: 400,
  y: 105,
  hidden: true,
  members: [
    '- members: List<User>',
    '- expenses: List<Expense>',
    '- payments: List<Transfer>',
    '- balances: BalanceSheet',
    '---',
    '+ addExpense(...): Expense',
    '+ settleUp(from, to, paise): void',
    '+ getBalance(user): long',
    '+ suggestTransfers(): List<Transfer>',
  ],
  info: '**Group**: the Goa trip itself. It is the only class your code talks to. It checks every expense, keeps the history and keeps the balances up to date.',
};

const cExpense: DiagramNode = {
  id: 'expense',
  label: 'Expense',
  kind: 'class',
  x: 115,
  y: 270,
  hidden: true,
  members: ['- id: int', '- description: String', '- paidBy: User', '- amountPaise: long', '- splits: List<Split>'],
  info: '**Expense**: one bill. Who paid, how much, and every person’s share of it. Once created, it never changes.',
};

const cSplit: DiagramNode = {
  id: 'split',
  label: 'Split',
  kind: 'class',
  stereotype: 'record',
  x: 115,
  y: 455,
  hidden: true,
  members: ['- user: User', '- amountPaise: long'],
  info: '**Split**: one person’s share of one expense, in paise. A Java record: a small class that only carries values.',
};

const cSheet: DiagramNode = {
  id: 'sheet',
  label: 'BalanceSheet',
  kind: 'class',
  x: 670,
  y: 310,
  hidden: true,
  members: ['- balances: Map<User, Long>', '---', '+ apply(e: Expense): void', '+ applyPayment(from, to, paise)', '+ getBalance(u: User): long', '+ snapshot(): Map<User, Long>'],
  info: '**BalanceSheet**: one running number per member. Positive means the group owes you money. Negative means you owe the group.',
};

const cSimplifier: DiagramNode = {
  id: 'simplifier',
  label: 'DebtSimplifier',
  kind: 'class',
  x: 580,
  y: 450,
  hidden: true,
  members: ['+ simplify(balances): List<Transfer>'],
  info: '**DebtSimplifier**: turns the balances into a short list of payments, each one a `Transfer` (from, to, amount).',
};

const cTransfer: DiagramNode = {
  id: 'transfer',
  label: 'Transfer',
  kind: 'class',
  stereotype: 'record',
  x: 690,
  y: 105,
  hidden: true,
  members: ['- from: User', '- to: User', '- amountPaise: long'],
  info: '**Transfer**: one payment from one friend to another. The group stores the payments people really made, and the simplifier suggests new ones in the same shape.',
};

/* ---------- Diagram 2: the split strategies ---------- */

const sStrategy: DiagramNode = {
  id: 'strategy',
  label: 'SplitStrategy',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 70,
  members: ['+ split(paise: long): List<Split>'],
  info: '**SplitStrategy**: one method that turns a total into shares. Every way of splitting a bill implements it.',
};

const sEqual: DiagramNode = {
  id: 'equal',
  label: 'EqualSplit',
  kind: 'class',
  x: 130,
  y: 250,
  hidden: true,
  members: ['- weights: Map<User, Long>', '---', '+ split(paise: long): List<Split>'],
  info: '**EqualSplit**: everyone listed pays the same, give or take one paisa.',
};

const sExact: DiagramNode = {
  id: 'exact',
  label: 'ExactSplit',
  kind: 'class',
  x: 400,
  y: 250,
  hidden: true,
  members: ['- amounts: Map<User, Long>', '---', '+ split(paise: long): List<Split>'],
  info: '**ExactSplit**: the person adding the bill types each share. The strategy only checks that the shares add up to the total.',
};

const sPercent: DiagramNode = {
  id: 'percent',
  label: 'PercentSplit',
  kind: 'class',
  x: 670,
  y: 250,
  hidden: true,
  members: ['- percents: Map<User, Long>', '---', '+ split(paise: long): List<Split>'],
  info: '**PercentSplit**: each person pays a whole-number percentage, and the percentages add up to 100.',
};

const sAllocator: DiagramNode = {
  id: 'allocator',
  label: 'PaiseAllocator',
  kind: 'class',
  x: 400,
  y: 400,
  hidden: true,
  members: ['+ static allocate(paise, weights): List<Split>'],
  info: '**PaiseAllocator**: divides a total by weights, rounds every share down, then hands out the leftover paise. The shares always add up to the total.',
};

/* ---------- Diagram 3: adding the dinner ---------- */

const fCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the app',
  kind: 'generic',
  x: 100,
  y: 210,
  w: 140,
  info: 'The app screen where Rohan types the dinner bill. It calls one method on the group.',
};

const fGroup: DiagramNode = {
  id: 'group',
  label: 'goa: Group',
  kind: 'object',
  x: 330,
  y: 210,
  w: 150,
  info: 'The Goa trip group: Asha, Rohan, Meera and Kabir. It decides the order of the work.',
};

const fSplit: DiagramNode = {
  id: 'split',
  label: 'equal: EqualSplit',
  kind: 'object',
  x: 630,
  y: 70,
  w: 190,
  info: 'An equal split between Asha, Rohan and Meera, in that order. Kabir skipped dinner.',
};

const fExpense: DiagramNode = {
  id: 'expense',
  label: 'dinner: Expense',
  kind: 'object',
  x: 630,
  y: 210,
  w: 190,
  hidden: true,
  info: 'The new expense: ₹1,000 paid by Rohan, with three shares.',
};

const fSheet: DiagramNode = {
  id: 'sheet',
  label: 'balances: BalanceSheet',
  kind: 'object',
  x: 630,
  y: 350,
  w: 220,
  info: 'The group’s running balances, one number per member, in paise.',
};

/* ---------- Diagram 4: a bill that doesn't add up ---------- */

const xCode: DiagramNode = { ...fCode, info: 'The app screen where Meera types the taxi fare and each person’s share.' };
const xGroup: DiagramNode = { ...fGroup, info: 'The Goa trip group. It checks the request, asks the strategy, and changes nothing until every check has passed.' };
const xSplit: DiagramNode = {
  id: 'split',
  label: 'exact: ExactSplit',
  kind: 'object',
  x: 630,
  y: 70,
  w: 190,
  info: 'An exact split with two typed shares: Asha ₹400 and Kabir ₹800. Meera forgot her own ₹650.',
};
const xSheet: DiagramNode = { ...fSheet, info: 'The group’s running balances, after the villa and the dinner.' };

/* ---------- Diagram 6: a payment, then a fresh plan ---------- */

const pCode: DiagramNode = { ...fCode, info: 'The app screen. Kabir records his UPI payment to Asha, then the app asks for a new plan.' };
const pGroup: DiagramNode = { ...fGroup, info: 'The Goa trip group. It records payments and asks the simplifier for a plan whenever the app wants one.' };
const pSheet: DiagramNode = { ...fSheet, y: 80, info: 'The group’s running balances, one number per member, in paise.' };
const pSimplifier: DiagramNode = {
  id: 'simplifier',
  label: 'simplifier: DebtSimplifier',
  kind: 'object',
  x: 600,
  y: 330,
  w: 250,
  info: 'The settlement planner. It works only on a copy of the balances and changes nothing.',
};

/* ---------- Diagram 5: simplifying debts ---------- */

const dKabir: DiagramNode = {
  id: 'kabir',
  label: 'Kabir',
  kind: 'user',
  x: 130,
  y: 90,
  info: 'Kabir paid for nothing on the trip, so he owes the most.',
};

const dMeera: DiagramNode = {
  id: 'meera',
  label: 'Meera',
  kind: 'user',
  x: 130,
  y: 330,
  info: 'Meera paid for the taxi, but her shares of the villa, dinner, groceries and scuba add up to more.',
};

const dAsha: DiagramNode = {
  id: 'asha',
  label: 'Asha',
  kind: 'user',
  x: 670,
  y: 90,
  info: 'Asha paid ₹24,000 for the villa, so the group owes her the most.',
};

const dRohan: DiagramNode = {
  id: 'rohan',
  label: 'Rohan',
  kind: 'user',
  x: 670,
  y: 330,
  info: 'Rohan paid for the dinner, the groceries and the scuba diving.',
};

const BALANCES_AFTER_VILLA = 'Asha    ₹18,000.00\nRohan   -₹6,000.00\nMeera   -₹6,000.00\nKabir   -₹6,000.00\nsum          ₹0.00';
const BALANCES_AFTER_DINNER = 'Asha    ₹17,666.66\nRohan   -₹5,333.33\nMeera   -₹6,333.33\nKabir   -₹6,000.00\nsum          ₹0.00';
const FINAL_BALANCES = 'Asha    ₹14,266.66\nRohan    ₹4,416.62\nMeera   -₹8,583.30\nKabir  -₹10,099.98\nsum          ₹0.00';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s the last night of a Goa trip. Four friends sit on the villa steps with their phones out. Asha paid ₹24,000 for the villa. Rohan paid for a dinner, the groceries and the scuba diving. Meera paid for a taxi. Kabir paid for nothing and knows it.\n\nNow someone has to work out who owes whom. Meera opens a spreadsheet. Twenty minutes later there are twelve rows of "X owes Y", two arguments about the dinner, and one paisa nobody can account for.',
    },
    {
      kind: 'text',
      text: 'An expense sharing app does that job, and it hides two real problems: splitting a bill fairly when it doesn’t divide evenly, and settling up with as few payments as possible. The first one breaks the very first line of code most of us would write.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The first idea: divide the bill by the number of people.',
      code: `long dinnerPaise = 1_000_00;   // ₹1,000 for three people
long share = dinnerPaise / 3;
System.out.println("Each pays " + share + " paise");
System.out.println("Collected " + share * 3 + " paise");
System.out.println(1000.0 / 3);`,
      alternatives: [
        {
          language: 'ts',
          code: `const dinnerPaise = 1_000_00; // ₹1,000 for three people
const share = Math.floor(dinnerPaise / 3);
console.log(\`Each pays \${share} paise\`);
console.log(\`Collected \${share * 3} paise\`);
console.log(1000 / 3);`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Output (the same from Java and TypeScript).',
      code: `Each pays 33333 paise
Collected 99999 paise
333.3333333333333`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Whole-number division threw away the remainder. Each friend owes ₹333.33, but three of those make ₹999.99. Rohan paid ₹1,000, so one paisa has vanished. A decimal doesn’t help either: 333.333… can’t be paid, and binary floating point can’t even store it exactly.\n\nOne paisa sounds harmless, but now the balances no longer add up to zero, and every total the app shows is slightly off. The fix is a clear rule for where the leftover paisa goes. We’ll build that rule, and then a way to settle the whole trip in three payments instead of twelve.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The trip kitty',
      text: 'Many groups run a trip with a kitty: a shared pot of money. Whoever pays a bill is paid back from the pot, and everyone’s share of the bill comes out of their part of the pot. Nobody owes a particular friend. Each person only has one number: how much the pot owes them, or how much they owe the pot. Our design works exactly like that pot, even though no real pot exists.',
    },
    {
      kind: 'table',
      columns: ['In the kitty', 'In the design'],
      rows: [
        ['The pot of money', '`BalanceSheet`, with one running number per person'],
        ['A bill someone paid', '`Expense`: the payer, the total and every share'],
        ['"Your part of the bill"', '`Split`: one person’s share, in paise'],
        ['How a bill is shared (equally, by amounts, by percent)', '`SplitStrategy` and its three classes'],
        ['Squaring up at the end of the trip', '`settleUp`, guided by `suggestTransfers`'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Paisa', meaning: 'One hundredth of a rupee (plural: paise). Every amount is stored as a whole number of paise, so ₹1,000 is 1,00,000.' },
        { term: 'Net balance', meaning: 'One number per person: what the group owes them (positive) or what they owe the group (negative). A group’s balances add up to zero.' },
        { term: 'Creditor and debtor', meaning: 'A creditor is owed money: a positive balance. A debtor owes money: a negative balance.' },
        { term: 'Settle up', meaning: 'A real payment between two friends, recorded so both balances move towards zero.' },
        { term: 'Greedy algorithm', meaning: 'An algorithm that makes the best-looking choice at each step and never goes back to change it.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'text',
      text: 'In an interview the problem is often one line: "Design Splitwise." Pin it down with questions first.',
    },
    {
      kind: 'table',
      columns: ['Question', 'Answer for this design'],
      rows: [
        ['Who pays a bill?', 'One person pays the whole bill. Several payers on one bill is an extension.'],
        ['Who shares a bill?', 'Any members of the group, with or without the payer.'],
        ['How can a bill be split?', 'Equally, by exact amounts, or by whole-number percentages.'],
        ['What if a bill doesn’t divide evenly?', 'Shares are whole paise and must add up to the bill exactly. A rule decides who pays the leftover paise.'],
        ['What does "who owes whom" mean?', 'A short list of payments that brings everyone to zero. Fewer is better.'],
        ['One currency or many?', 'One currency per group: rupees, stored as paise.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** groups, expenses with a split strategy, rejecting invalid expenses, balances, suggested payments, and recording a payment.',
        '**Out of scope:** editing or deleting expenses, several currencies, several payers on one bill, accounts and logins, storage. The extensions section shows where the first three fit.',
      ],
    },
    {
      kind: 'text',
      text: 'One answer shapes the whole design: we track **balances**, not individual debts. "Meera owes Rohan ₹333.33" is a debt. "Meera is down ₹8,583.30 overall" is a balance. Debts pile up with every bill. A balance is always one number per person.',
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'text',
      text: 'Pick out the nouns in the requirements: user, group, expense, share, balance, payment. Each becomes a class, plus one interface for the ways of splitting.',
    },
    {
      kind: 'table',
      columns: ['Entity', 'Kind', 'Responsibility'],
      rows: [
        ['`User`', 'class', 'A friend with an id and a name, equal to any user with the same id.'],
        ['`Split`', 'record', 'One person’s share of one expense, in paise.'],
        ['`SplitStrategy`', 'interface', 'Turns a total into shares. `EqualSplit`, `ExactSplit` and `PercentSplit` implement it.'],
        ['`PaiseAllocator`', 'helper class', 'Divides a total by weights without losing a paisa.'],
        ['`Expense`', 'class', 'One bill: payer, total and shares. Refuses shares that don’t add up.'],
        ['`BalanceSheet`', 'class', 'One running balance per member.'],
        ['`Transfer`', 'record', 'One payment: from, to, amount.'],
        ['`DebtSimplifier`', 'class', 'Turns balances into a short list of transfers.'],
        ['`Group`', 'class', 'The entry point: members, expense history, payments, balances.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Why is splitting an interface instead of a `switch` inside `Group`? Because the ways of splitting keep growing: by shares (2 for a couple, 1 for a single), by items, by nights stayed. Each new way is a new class, and `Group` never changes. That’s the [Open/Closed Principle](lesson:open-closed) and the [Strategy](lesson:strategy) pattern.',
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'text',
      text: 'We draw it in two parts, starting with the core model: the group, its expenses and its balances. A filled diamond is composition and an open arrow is an association, as in [Relationships Between Classes](lesson:class-relationships).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The core model',
        width: 800,
        height: 520,
        nodes: [cUser, cGroup, cExpense, cSplit, cSheet, cSimplifier, cTransfer],
        edges: [
          { id: 'group-transfer', from: 'group', to: 'transfer', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'group-user', from: 'group', to: 'user', relation: 'association', fromLabel: '*', toLabel: '2..*', hidden: true },
          { id: 'group-expense', from: 'group', to: 'expense', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'expense-user', from: 'expense', to: 'user', relation: 'association', toLabel: '1', hidden: true },
          { id: 'expense-split', from: 'expense', to: 'split', relation: 'composition', fromLabel: '1', toLabel: '1..*', hidden: true },
          { id: 'split-user', from: 'split', to: 'user', relation: 'association', toLabel: '1', hidden: true },
          { id: 'group-sheet', from: 'group', to: 'sheet', relation: 'composition', hidden: true },
          { id: 'group-simplifier', from: 'group', to: 'simplifier', relation: 'composition', hidden: true },
        ],
        steps: [
          {
            title: 'A friend',
            caption: '`User` holds an id and a name. Two `User` objects with the same id are the same friend, so `equals` compares ids.',
            focus: ['user'],
          },
          {
            title: 'A group of friends',
            caption: 'The Goa trip is a `Group` with four members. A group needs at least two. One friend can be in many groups, which is the `*` at the group end. In `addExpense(...)`, the dots stand for a description, the payer, the amount in paise and a split strategy.',
            show: ['group', 'group-user'],
            focus: ['group', 'user'],
            activeEdges: ['group-user'],
          },
          {
            title: 'The group keeps every expense',
            caption: 'Each bill becomes an `Expense` that the group creates and stores. A new group has no expenses yet, so the count starts at zero: `0..*`.',
            show: ['expense', 'group-expense'],
            focus: ['group', 'expense'],
            activeEdges: ['group-expense'],
          },
          {
            title: 'Exactly one payer',
            caption: 'Every expense points to the one user who paid it. Several payers on one bill is an extension.',
            show: ['expense-user'],
            focus: ['expense', 'user'],
            activeEdges: ['expense-user'],
          },
          {
            title: 'Shares',
            caption: 'An expense holds one `Split` per person sharing it: at least one. Each split names a user and an amount in paise. The splits of an expense always add up to its total.',
            show: ['split', 'expense-split', 'split-user'],
            focus: ['expense', 'split', 'user'],
            activeEdges: ['expense-split', 'split-user'],
          },
          {
            title: 'Running balances',
            caption: 'The group owns one `BalanceSheet`. Every expense and every payment updates it at once, so reading a balance never means adding up the whole history.',
            show: ['sheet', 'group-sheet'],
            focus: ['group', 'sheet'],
            activeEdges: ['group-sheet'],
            inspect: [{ label: 'balances at the end of the trip', content: FINAL_BALANCES, language: 'text' }],
          },
          {
            title: 'The settlement planner',
            caption: 'Finally, `DebtSimplifier` reads a copy of the balances and suggests who should pay whom. It changes nothing: only real payments, through `settleUp`, move the balances.',
            show: ['simplifier', 'group-simplifier'],
            focus: ['group', 'simplifier'],
            activeEdges: ['group-simplifier'],
          },
          {
            title: 'Payments are kept too',
            caption: 'A `Transfer` is one payment: from, to and an amount. The group keeps every payment people really made, next to the expenses, and `DebtSimplifier` returns its suggested plan as a list of the same records.',
            show: ['transfer', 'group-transfer'],
            focus: ['group', 'transfer', 'simplifier'],
            activeEdges: ['group-transfer'],
          },
          {
            title: 'The whole model',
            caption: 'The group checks and stores, the balance sheet keeps one number per friend, and the simplifier only suggests. The history of expenses and payments is the truth; the balances can always be rebuilt from it.',
            focus: ['user', 'group', 'expense', 'split', 'sheet', 'simplifier', 'transfer'],
            activeEdges: ['group-user', 'group-expense', 'expense-user', 'expense-split', 'split-user', 'group-sheet', 'group-simplifier', 'group-transfer'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The second part is the splitting. `Group` only knows the interface. It hands over a total and gets shares back, without knowing how they were worked out.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Three ways to split a bill',
        width: 800,
        height: 460,
        nodes: [sStrategy, sEqual, sExact, sPercent, sAllocator],
        edges: [
          { id: 'equal-strategy', from: 'equal', to: 'strategy', relation: 'implements', hidden: true },
          { id: 'exact-strategy', from: 'exact', to: 'strategy', relation: 'implements', hidden: true },
          { id: 'percent-strategy', from: 'percent', to: 'strategy', relation: 'implements', hidden: true },
          { id: 'equal-allocator', from: 'equal', to: 'allocator', relation: 'dependency', hidden: true },
          { id: 'percent-allocator', from: 'percent', to: 'allocator', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'One question',
            caption: '`SplitStrategy` asks one question: given this total in paise, what is each person’s share? The answer must add up to the total, to the paisa.',
            focus: ['strategy'],
          },
          {
            title: 'Split equally',
            caption: '`EqualSplit` gives everyone listed the same weight, 1. The dashed line with a hollow triangle means "implements the interface".',
            show: ['equal', 'equal-strategy'],
            focus: ['equal', 'strategy'],
            activeEdges: ['equal-strategy'],
          },
          {
            title: 'Split by amounts',
            caption: '`ExactSplit` is for the taxi, where Meera knows each fare: ₹400, ₹650 and ₹800. It does no maths. It only checks that the amounts add up to ₹1,850.',
            show: ['exact', 'exact-strategy'],
            focus: ['exact', 'strategy'],
            activeEdges: ['exact-strategy'],
          },
          {
            title: 'Split by percent',
            caption: '`PercentSplit` is for the groceries: 30%, 20% and 50%. It refuses percentages that don’t add up to 100.',
            show: ['percent', 'percent-strategy'],
            focus: ['percent', 'strategy'],
            activeEdges: ['percent-strategy'],
          },
          {
            title: 'One rounding rule for both',
            caption: 'An equal split is a split by weights where every weight is 1. A percent split is a split by weights 30, 20 and 50. So both hand the real work to `PaiseAllocator`, and the rounding rule lives in exactly one place.',
            show: ['allocator', 'equal-allocator', 'percent-allocator'],
            focus: ['equal', 'percent', 'allocator'],
            activeEdges: ['equal-allocator', 'percent-allocator'],
          },
          {
            title: 'The group sees only the interface',
            caption: 'A dashed open arrow is a dependency: the strategy uses the allocator briefly, inside one call. None of these classes knows about groups or balances, so each one can be tested with nothing but a total and a list of people.',
            focus: ['strategy', 'equal', 'exact', 'percent', 'allocator'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Remember this line from the diagrams: **the group decides when, the strategy decides how much, and the balance sheet remembers.**',
    },
    { kind: 'heading', text: 'Key flow: adding a bill' },
    {
      kind: 'text',
      text: 'The villa is already in the app: ₹24,000 paid by Asha, split four ways, so ₹6,000 each. Now Rohan adds the ₹1,000 dinner, shared by Asha, Rohan and Meera. Watch where the leftover paisa goes.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Rohan adds the dinner',
        width: 800,
        height: 410,
        nodes: [fCode, fGroup, fSplit, fExpense, fSheet],
        edges: [
          { id: 'c-g', from: 'code', to: 'group' },
          { id: 'g-s', from: 'group', to: 'split' },
          { id: 'g-e', from: 'group', to: 'expense' },
          { id: 'g-b', from: 'group', to: 'sheet' },
        ],
        steps: [
          {
            title: 'After the villa',
            caption: 'Asha paid ₹24,000 and her own share was ₹6,000, so the group owes her ₹18,000. The other three each owe ₹6,000. Positive and negative balances cancel out exactly.',
            focus: ['group', 'sheet'],
            inspect: [{ label: 'balances', content: BALANCES_AFTER_VILLA, language: 'text' }],
          },
          {
            title: 'Rohan adds the dinner',
            caption: 'Your code calls `addExpense` with a description, the payer, the amount in paise and a strategy object that already knows who shares the bill.',
            focus: ['code', 'group'],
            activeEdges: ['c-g'],
            packets: [{ path: ['code', 'group'], label: 'addExpense(...)' }],
            inspect: [{ label: 'arguments', content: 'description = "Dinner"\npaidBy      = Rohan\namountPaise = 100000      (₹1,000)\nstrategy    = EqualSplit(Asha, Rohan, Meera)', language: 'text' }],
          },
          {
            title: 'Check before anything else',
            caption: 'The group checks that Rohan is a member and that the amount is above zero. If either check failed, it would throw an exception here, before anything changed.',
            focus: ['group'],
            nodeState: { group: { tone: 'busy', badge: 'checking' } },
          },
          {
            title: 'Ask the strategy',
            caption: 'The group calls `split(100000)`. It doesn’t know or care that this is an equal split.',
            focus: ['group', 'split'],
            activeEdges: ['g-s'],
            packets: [{ path: ['group', 'split'], label: 'split(100000)' }],
          },
          {
            title: 'Round down, then hand out the leftover',
            caption: 'Each share is 100000 / 3, rounded down to 33,333 paise, which hands out 99,999. The one leftover paisa goes to the first person in the list, Asha. The strategy returns three `Split` objects that add up to exactly 1,00,000 paise.',
            focus: ['group', 'split'],
            activeEdges: ['g-s'],
            packets: [{ path: ['split', 'group'], label: '3 splits', tone: 'response' }],
            inspect: [
              { label: 'allocation', content: '100000 x 1 / 3 = 33333, remainder 1   (each person)\nhanded out     = 3 x 33333 = 99999\nleftover       = 100000 - 99999 = 1 paisa\nall remainders tie, so the first listed gets it\n\nAsha 33334   Rohan 33333   Meera 33333', language: 'text' },
              { label: 'splits', content: 'Asha  ₹333.34\nRohan ₹333.33\nMeera ₹333.33', language: 'text' },
            ],
          },
          {
            title: 'The expense is created',
            caption: 'The group checks that every share belongs to a member, then creates the `Expense`. Its constructor adds up the shares one more time and refuses the expense if they don’t equal the total.',
            show: ['expense'],
            focus: ['group', 'expense'],
            activeEdges: ['g-e'],
            nodeState: { expense: { tone: 'ok', badge: 'adds up' } },
            packets: [{ path: ['group', 'expense'], label: 'new Expense(...)', tone: 'data' }],
          },
          {
            title: 'Four numbers move',
            caption: 'The group stores the expense and calls `apply(dinner)` on the balance sheet. Rohan paid, so his balance goes up by ₹1,000; then each share comes off its owner. The total change is +1,00,000 - 1,00,000 = 0, so the balances still add up to zero.',
            focus: ['group', 'sheet'],
            activeEdges: ['g-b'],
            nodeState: { sheet: { tone: 'ok', badge: 'sum = 0' } },
            packets: [{ path: ['group', 'sheet'], label: 'apply(dinner)' }],
            inspect: [
              { label: 'changes', content: 'Rohan +₹1,000.00   (paid)\nAsha    -₹333.34\nRohan   -₹333.33\nMeera   -₹333.33', language: 'text' },
              { label: 'balances', content: BALANCES_AFTER_DINNER, language: 'text' },
            ],
          },
          {
            title: 'The expense goes back',
            caption: '`addExpense` returns the new expense, so the app can show it in the group’s list. One bill, four balances moved, and they still add up to zero.',
            focus: ['code', 'group'],
            activeEdges: ['c-g'],
            packets: [{ path: ['group', 'code'], label: 'dinner', tone: 'response' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'When a bill doesn’t add up' },
    {
      kind: 'text',
      text: 'Meera adds the ₹1,850 taxi with exact amounts. She types ₹400 for Asha and ₹800 for Kabir, and forgets her own ₹650. The shares make ₹1,200, not ₹1,850. Watch where the mistake is caught, and what it never reaches.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Meera’s first taxi split is refused',
        width: 800,
        height: 410,
        nodes: [xCode, xGroup, xSplit, xSheet],
        edges: [
          { id: 'c-g', from: 'code', to: 'group' },
          { id: 'g-s', from: 'group', to: 'split' },
          { id: 'g-b', from: 'group', to: 'sheet' },
        ],
        steps: [
          {
            title: 'Meera adds the taxi',
            caption: 'Your code calls `addExpense` with the taxi’s amount and an `ExactSplit` holding the two shares Meera typed.',
            focus: ['code', 'group'],
            activeEdges: ['c-g'],
            packets: [{ path: ['code', 'group'], label: 'addExpense(...)' }],
            inspect: [{ label: 'arguments', content: 'description = "Taxi"\npaidBy      = Meera\namountPaise = 185000      (₹1,850)\nstrategy    = ExactSplit(Asha 40000, Kabir 80000)', language: 'text' }],
          },
          {
            title: 'The first checks pass',
            caption: 'Meera is a member, and ₹1,850 is above zero. Nothing is wrong with the request itself.',
            focus: ['group'],
            nodeState: { group: { tone: 'busy', badge: 'checking' } },
          },
          {
            title: 'Ask the strategy',
            caption: 'The group calls `split(185000)`, exactly as it did for the dinner. It doesn’t know this strategy works differently.',
            focus: ['group', 'split'],
            activeEdges: ['g-s'],
            packets: [{ path: ['group', 'split'], label: 'split(185000)' }],
          },
          {
            title: 'The shares don’t add up',
            caption: 'The exact split adds up the typed amounts: 1,20,000 paise. That isn’t 1,85,000, so it throws, and the message says how far off the shares are.',
            focus: ['group', 'split'],
            activeEdges: ['g-s'],
            nodeState: { split: { tone: 'error', badge: 'sum ≠ total' } },
            packets: [{ path: ['split', 'group'], label: 'exception', tone: 'error' }],
            inspect: [{ label: 'ExactSplit.split', content: 'Asha  40000\nKabir 80000\nsum   120000  !=  185000  -> throw', language: 'text' }],
          },
          {
            title: 'The app shows why',
            caption: 'The group doesn’t catch the exception, so it reaches the app with the message intact.',
            focus: ['code', 'group'],
            activeEdges: ['c-g'],
            packets: [{ path: ['group', 'code'], label: 'rejected', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Rejected: the exact amounts add up to ₹1,200.00, not ₹1,850.00', language: 'text' }],
          },
          {
            title: 'The balances never saw it',
            caption: 'No expense was created, no balance moved, and the next expense id is still 3. Meera types all three shares, and the taxi goes through like the dinner did.',
            focus: ['group', 'sheet'],
            activeEdges: ['g-b'],
            nodeState: { sheet: { tone: 'ok', badge: 'unchanged' } },
            inspect: [{ label: 'balances', content: BALANCES_AFTER_DINNER, language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A bad bill is stopped before the first change, so the balances only ever see bills that add up.**',
    },
    { kind: 'heading', text: 'Where does the leftover paisa go?' },
    {
      kind: 'text',
      text: 'When a bill doesn’t divide evenly, someone pays a paisa more than the others. That’s unavoidable. What matters is that a rule decides it, and that the rule never loses or invents money.\n\nThe rule here has two parts. First, round every share down to a whole paisa: that drops less than one paisa per person, so fewer paise are left over than there are people. Second, hand the leftover out one paisa each.',
    },
    {
      kind: 'table',
      columns: ['Rule for the leftover', 'Good', 'Bad'],
      rows: [
        ['First people in the list', 'Simple, and the same input always gives the same shares.', 'The same person keeps paying the extra paisa if lists always start with them.'],
        ['The payer absorbs it', 'Nobody else ever pays extra.', 'The payer quietly loses money on every uneven bill.'],
        ['Random', 'Fair over many bills.', 'Two runs give different answers, so bugs and tests are hard to reproduce.'],
        ['Largest remainder first (used here)', 'Whoever’s exact share was closest to rounding up gets the paisa. Fair in proportion.', 'Needs a tie-break, here the order of the list.'],
      ],
    },
    {
      kind: 'text',
      text: 'The groceries show the largest-remainder rule at work. The bill is ₹1,499.91, split 30% to Meera, 20% to Kabir and 50% to Rohan. The exact shares are 44,997.3, 29,998.2 and 74,995.5 paise. Rounding down gives 1,49,990, so one paisa is left. Rohan’s remainder, .5, is the largest, so he gets it, even though he’s last in the list.\n\nIn an equal split every remainder is the same, so the tie-break decides: the first person listed. Both cases come from one method, `PaiseAllocator.allocate`: **round down, then hand out what’s left, one paisa each.**',
    },
    {
      kind: 'think',
      question: 'Why not round each share to the nearest paisa instead of rounding down?',
      answer: 'Because rounding to the nearest can go wrong both ways. Split ₹1,000 three ways: 333.333… rounds to 333.33 three times, and a paisa disappears. Split ₹2,000 three ways: 666.666… rounds to 666.67 three times, and the shares make ₹2,000.01, a paisa that never existed. Rounding down always lands at or below the total, so the fix is always the same: hand out the missing paise. Martin Fowler’s Money pattern warns about this trap too.',
    },
    { kind: 'heading', text: 'Settling up with fewer payments' },
    {
      kind: 'text',
      text: 'By the end of the trip there are five expenses. Each creates a debt from every person who shared it to the person who paid: twelve debts, and twelve UPI payments to square up one holiday.\n\nNetting each pair helps: if Rohan owes Asha ₹6,000 and Asha owes Rohan ₹3,333.34, Rohan simply pays the difference. That leaves six debts. The real improvement starts from the balances instead.',
    },
    {
      kind: 'text',
      text: 'Here’s the key observation. Asha doesn’t care *who* pays her ₹14,266.66, as long as she gets it. Kabir doesn’t care who he pays, as long as he pays ₹10,099.98 in total. So any set of payments that brings every balance to zero is a correct settlement.\n\nThe greedy plan: whoever owes the most pays whoever is owed the most, as much as either needs. Repeat until everyone is at zero.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Settling the Goa trip',
        width: 800,
        height: 420,
        nodes: [dKabir, dMeera, dAsha, dRohan],
        edges: [
          { id: 'k-a', from: 'kabir', to: 'asha', hidden: true },
          { id: 'm-a', from: 'meera', to: 'asha', hidden: true },
          { id: 'r-a', from: 'rohan', to: 'asha', hidden: true },
          { id: 'm-r', from: 'meera', to: 'rohan', hidden: true },
          { id: 'k-r', from: 'kabir', to: 'rohan', hidden: true },
          { id: 'k-m', from: 'kabir', to: 'meera', hidden: true },
        ],
        steps: [
          {
            title: 'Six debts after netting pairs',
            caption: 'Five expenses created twelve debts. Netting each pair of friends leaves six. Each arrow points from the person who owes to the person who is owed.',
            show: ['k-a', 'm-a', 'r-a', 'm-r', 'k-r', 'k-m'],
            focus: ['kabir', 'meera', 'asha', 'rohan'],
            activeEdges: ['k-a', 'm-a', 'r-a', 'm-r', 'k-r', 'k-m'],
            inspect: [{ label: 'debts after netting pairs', content: 'Kabir -> Asha    ₹6,000.00\nMeera -> Asha    ₹5,600.00\nRohan -> Asha    ₹2,666.66\nMeera -> Rohan   ₹3,783.30\nKabir -> Rohan   ₹3,299.98\nKabir -> Meera     ₹800.00', language: 'text' }],
          },
          {
            title: 'Only the balance matters',
            caption: 'Forget the arrows. Each person has one balance: what they paid minus what they owe. The balances add up to zero, because every rupee one person is owed, someone else owes.',
            hide: ['k-a', 'm-a', 'r-a', 'm-r', 'k-r', 'k-m'],
            focus: ['kabir', 'meera', 'asha', 'rohan'],
            nodeState: {
              asha: { tone: 'ok', badge: '+₹14,266.66' },
              rohan: { tone: 'ok', badge: '+₹4,416.62' },
              meera: { tone: 'warn', badge: '-₹8,583.30' },
              kabir: { tone: 'warn', badge: '-₹10,099.98' },
            },
            inspect: [{ label: 'balances', content: FINAL_BALANCES, language: 'text' }],
          },
          {
            title: 'Biggest debt meets biggest credit',
            caption: 'Kabir owes the most and Asha is owed the most. Kabir pays the smaller of the two numbers, ₹10,099.98, which clears his debt completely.',
            focus: ['kabir', 'asha'],
            nodeState: {
              asha: { tone: 'ok', badge: '+₹14,266.66' },
              kabir: { tone: 'warn', badge: '-₹10,099.98' },
            },
            inspect: [{ label: 'round 1', content: 'largest creditor: Asha   ₹14,266.66\nlargest debtor:   Kabir  ₹10,099.98\namount = min(14,266.66, 10,099.98) = ₹10,099.98', language: 'text' }],
          },
          {
            title: 'Transfer 1: Kabir pays Asha',
            caption: 'Kabir is now at zero and drops out. Asha is still owed ₹4,166.68.',
            show: ['k-a'],
            focus: ['kabir', 'asha'],
            activeEdges: ['k-a'],
            packets: [{ path: ['kabir', 'asha'], label: '₹10,099.98', tone: 'data' }],
            nodeState: {
              kabir: { tone: 'ok', badge: 'settled' },
              asha: { tone: 'ok', badge: '+₹4,166.68' },
            },
          },
          {
            title: 'Pick again',
            caption: 'The order has changed. Rohan, owed ₹4,416.62, is now the largest creditor, ahead of Asha. Meera is the only debtor left.',
            focus: ['meera', 'rohan'],
            nodeState: {
              rohan: { tone: 'ok', badge: '+₹4,416.62' },
              meera: { tone: 'warn', badge: '-₹8,583.30' },
              asha: { badge: '+₹4,166.68' },
              kabir: { badge: 'settled' },
            },
            inspect: [{ label: 'round 2', content: 'largest creditor: Rohan  ₹4,416.62\nlargest debtor:   Meera  ₹8,583.30\namount = min(4,416.62, 8,583.30) = ₹4,416.62', language: 'text' }],
          },
          {
            title: 'Transfer 2: Meera pays Rohan',
            caption: 'Rohan is settled. Meera still owes ₹4,166.68, which is exactly what Asha is still owed. That’s no coincidence: the balances always add up to zero.',
            show: ['m-r'],
            focus: ['meera', 'rohan'],
            activeEdges: ['m-r'],
            packets: [{ path: ['meera', 'rohan'], label: '₹4,416.62', tone: 'data' }],
            nodeState: {
              rohan: { tone: 'ok', badge: 'settled' },
              meera: { tone: 'warn', badge: '-₹4,166.68' },
              asha: { badge: '+₹4,166.68' },
              kabir: { badge: 'settled' },
            },
          },
          {
            title: 'Transfer 3 settles two people',
            caption: 'Meera pays Asha ₹4,166.68. The last transfer of the greedy plan always settles two people at once, because the last two balances must cancel each other.',
            show: ['m-a'],
            focus: ['meera', 'asha'],
            activeEdges: ['m-a'],
            packets: [{ path: ['meera', 'asha'], label: '₹4,166.68', tone: 'data' }],
            nodeState: {
              meera: { tone: 'ok', badge: 'settled' },
              asha: { tone: 'ok', badge: 'settled' },
              rohan: { badge: 'settled' },
              kabir: { badge: 'settled' },
            },
          },
          {
            title: 'Three payments',
            caption: 'Twelve debts became six after netting pairs, and three with the greedy plan. Four people, three payments: that is n - 1, the most the greedy plan ever needs.',
            focus: ['kabir', 'meera', 'asha', 'rohan'],
            activeEdges: ['k-a', 'm-r', 'm-a'],
            inspect: [{ label: 'suggested transfers', content: 'Kabir pays Asha  ₹10,099.98\nMeera pays Rohan  ₹4,416.62\nMeera pays Asha   ₹4,166.68', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Why at most n - 1 transfers, for n people whose balance isn’t zero? Each transfer moves the smaller of two amounts, so it brings at least one person to zero, and they drop out. The last transfer settles two people at once.\n\nThe greedy plan isn’t always the smallest plan, though. The true minimum comes from splitting the people into as many groups as possible whose balances add up to zero on their own. Each such group settles inside itself with one transfer fewer than its size.',
    },
    {
      kind: 'text',
      text: 'Finding that best grouping can mean trying a huge number of ways to divide the people. Finding the minimum number of transfers is **NP-hard**: no known algorithm solves every case quickly, and the work can grow exponentially with group size. Tom Verhoeff’s 2004 paper on settling debts includes an NP-hard variant, and C. Pătcaş’s work on the debts’ clearing problem states the result directly.\n\nFor friends on a trip, that doesn’t matter: greedy is fast, simple and never needs more than n - 1 payments. **The biggest debt pays the biggest credit, until everyone is at zero.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Splitwise',
      text: 'Splitwise’s help page *What is Simplify Debts?* describes a group setting that restructures who owes whom to minimize the total number of payments needed to settle up. The page says it "never changes anyone’s total balance" and only changes the payment paths. That’s the same idea as this section: balances are fixed, and only the payments are chosen.',
    },
    {
      kind: 'think',
      question: 'Five friends end a trip with these balances: Asha +₹4,000, Ravi +₹3,000, Meera -₹3,000, Kabir -₹2,000, Neha -₹2,000. How many transfers does the greedy plan make, and can you do better?',
      answer: 'Greedy makes four. Meera (largest debt) pays Asha ₹3,000, leaving Asha owed ₹1,000. Kabir pays Ravi ₹2,000, leaving Ravi owed ₹1,000. Then Neha pays Asha ₹1,000 and Ravi ₹1,000. Three are enough: Meera pays Ravi ₹3,000, and Kabir and Neha each pay Asha ₹2,000. The trick is spotting two groups that cancel on their own, {Ravi, Meera} and {Asha, Kabir, Neha}. Spotting such groups in general is the NP-hard part.',
    },
    { kind: 'heading', text: 'Key flow: a payment, then a fresh plan' },
    {
      kind: 'text',
      text: 'Kabir sends Asha ₹10,099.98 on UPI and records it in the app. Then the app asks for the plan again. Watch which object changes, and which one only reads.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Kabir pays Asha, and the plan is worked out again',
        width: 800,
        height: 410,
        nodes: [pCode, pGroup, pSheet, pSimplifier],
        edges: [
          { id: 'c-g', from: 'code', to: 'group' },
          { id: 'g-b', from: 'group', to: 'sheet' },
          { id: 'g-s', from: 'group', to: 'simplifier' },
        ],
        steps: [
          {
            title: 'Kabir records his payment',
            caption: 'Your code calls `settleUp(kabir, asha, 1009998)`: a real payment that has already happened on UPI.',
            focus: ['code', 'group'],
            activeEdges: ['c-g'],
            packets: [{ path: ['code', 'group'], label: 'settleUp(...)' }],
          },
          {
            title: 'Checks first',
            caption: 'Both are members, they are different people, and the amount is above zero. Then the group stores the payment in its list of payments.',
            focus: ['group'],
            nodeState: { group: { tone: 'busy', badge: 'checking' } },
            inspect: [{ label: 'payments', content: 'Kabir pays Asha ₹10,099.98', language: 'text' }],
          },
          {
            title: 'Two balances move',
            caption: 'Kabir paid, so his balance goes up by ₹10,099.98, to zero. Asha received it, so hers comes down by the same amount. The sum stays zero.',
            focus: ['group', 'sheet'],
            activeEdges: ['g-b'],
            nodeState: { sheet: { tone: 'ok', badge: 'sum = 0' } },
            packets: [{ path: ['group', 'sheet'], label: 'applyPayment(...)' }],
            inspect: [{ label: 'balances', content: 'Asha     ₹4,166.68   (was ₹14,266.66)\nRohan    ₹4,416.62\nMeera   -₹8,583.30\nKabir        ₹0.00   (was -₹10,099.98)\nsum          ₹0.00', language: 'text' }],
          },
          {
            title: 'The app asks for a plan',
            caption: 'Nothing stored the old plan, so there is nothing to cross out. The app simply calls `suggestTransfers()` again.',
            focus: ['code', 'group'],
            activeEdges: ['c-g'],
            packets: [{ path: ['code', 'group'], label: 'suggestTransfers()' }],
          },
          {
            title: 'A copy of the balances',
            caption: 'The group asks the balance sheet for a snapshot: a copy the simplifier can read but can’t change.',
            focus: ['group', 'sheet'],
            activeEdges: ['g-b'],
            packets: [
              { path: ['group', 'sheet'], label: 'snapshot()' },
              { path: ['sheet', 'group'], label: 'copy', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The greedy plan again',
            caption: 'Kabir is at zero, so he isn’t in the plan. Rohan is now owed the most, so Meera pays him first, and then pays Asha the rest.',
            focus: ['group', 'simplifier'],
            activeEdges: ['g-s'],
            packets: [
              { path: ['group', 'simplifier'], label: 'simplify(copy)' },
              { path: ['simplifier', 'group'], label: '2 transfers', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'rounds', content: 'Rohan +4,416.62  vs  Meera -8,583.30  ->  ₹4,416.62\nAsha  +4,166.68  vs  Meera -4,166.68  ->  ₹4,166.68', language: 'text' }],
          },
          {
            title: 'Two payments left',
            caption: 'The plan goes back to the app. Only `settleUp` moved money; asking for a plan is always safe, however often the app asks.',
            focus: ['code', 'group'],
            activeEdges: ['c-g'],
            packets: [{ path: ['group', 'code'], label: 'plan', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Suggested:\n  Meera pays Rohan ₹4,416.62\n  Meera pays Asha ₹4,166.68', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'We build it one class at a time, smallest first. `User` is an entity: two objects with the same id are the same friend, so `equals` and `hashCode` compare ids. That matters because users are keys in maps. [Entities, Value Objects and Immutability](lesson:entities-and-value-objects) explains why both methods must agree.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'User.java',
      caption: 'A friend, identified by id.',
      code: `import java.util.Objects;

public class User {
    private final String id;
    private final String name;

    public User(String id, String name) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("a user needs a name");
        }
        this.id = Objects.requireNonNull(id, "id");
        this.name = name;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    @Override
    public boolean equals(Object other) {
        return other instanceof User user && id.equals(user.id);
    }

    @Override
    public int hashCode() {
        return id.hashCode();
    }

    @Override
    public String toString() {
        return name;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'user.ts',
          code: `// A TypeScript Map compares keys by reference, so the app passes the same User object around.
class User {
  private readonly id: string;
  private readonly name: string;

  constructor(id: string, name: string) {
    if (name.trim() === '') {
      throw new RangeError('a user needs a name');
    }
    this.id = id;
    this.name = name;
  }

  getId(): string {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  toString(): string {
    return this.name;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'In Java, a `HashMap` uses `equals` and `hashCode`, so two `User` objects with id `u1` find the same balance. TypeScript’s `Map` has no such hook and compares object references, so the TypeScript version reuses one object per friend.\n\nNext, a helper that prints paise as rupees with the usual digit groups: ₹1,00,000.00 for a lakh.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Rupees.java',
      caption: 'Paise in, readable rupees out.',
      code: `public final class Rupees {
    private Rupees() {
    }

    /** 3333300 paise becomes "₹33,333.00"; 10000000 becomes "₹1,00,000.00". */
    public static String format(long paise) {
        String sign = paise < 0 ? "-" : "";
        long abs = Math.abs(paise);
        String digits = Long.toString(abs / 100);
        // The last three digits form one group; every group before them has two digits.
        int cut = Math.max(0, digits.length() - 3);
        String grouped = digits.substring(cut);
        String rest = digits.substring(0, cut);
        while (!rest.isEmpty()) {
            cut = Math.max(0, rest.length() - 2);
            grouped = rest.substring(cut) + "," + grouped;
            rest = rest.substring(0, cut);
        }
        return sign + "₹" + grouped + "." + String.format("%02d", abs % 100);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'rupees.ts',
          code: `class Rupees {
  private constructor() {}

  /** 3333300 paise becomes "₹33,333.00"; 10000000 becomes "₹1,00,000.00". */
  static format(paise: number): string {
    const sign = paise < 0 ? '-' : '';
    const abs = Math.abs(paise);
    const digits = String(Math.floor(abs / 100));
    // The last three digits form one group; every group before them has two digits.
    let cut = Math.max(0, digits.length - 3);
    let grouped = digits.slice(cut);
    let rest = digits.slice(0, cut);
    while (rest !== '') {
      cut = Math.max(0, rest.length - 2);
      grouped = \`\${rest.slice(cut)},\${grouped}\`;
      rest = rest.slice(0, cut);
    }
    return \`\${sign}₹\${grouped}.\${String(abs % 100).padStart(2, '0')}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'It splits off the last three digits, then works leftwards two at a time. The grouping is written by hand so both languages print exactly the same text.\n\nNow the two small value types. A `Split` is one person’s share: a Java **record** whose compact constructor (`public Split { … }`) checks the values before the fields are set.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Split.java',
      caption: 'One person’s share of one bill.',
      code: `public record Split(User user, long amountPaise) {
    public Split {
        Objects.requireNonNull(user, "user");
        if (amountPaise < 0) {
            throw new IllegalArgumentException("a share cannot be negative, got " + amountPaise);
        }
    }

    @Override
    public String toString() {
        return user.getName() + " " + Rupees.format(amountPaise);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'split.ts',
          code: `class Split {
  readonly user: User;
  readonly amountPaise: number;

  constructor(user: User, amountPaise: number) {
    if (!Number.isInteger(amountPaise) || amountPaise < 0) {
      throw new RangeError(\`a share must be a whole number of paise, 0 or more, got \${amountPaise}\`);
    }
    this.user = user;
    this.amountPaise = amountPaise;
  }

  toString(): string {
    return \`\${this.user.getName()} \${Rupees.format(this.amountPaise)}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A `Transfer` is one suggested or recorded payment. In TypeScript, both value types are classes with `readonly` fields, so Java’s `split.amountPaise()` is `split.amountPaise` there.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Transfer.java',
      caption: 'One payment from one friend to another.',
      code: `public record Transfer(User from, User to, long amountPaise) {
    @Override
    public String toString() {
        return from.getName() + " pays " + to.getName() + " " + Rupees.format(amountPaise);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'transfer.ts',
          code: `class Transfer {
  readonly from: User;
  readonly to: User;
  readonly amountPaise: number;

  constructor(from: User, to: User, amountPaise: number) {
    this.from = from;
    this.to = to;
    this.amountPaise = amountPaise;
  }

  toString(): string {
    return \`\${this.from.getName()} pays \${this.to.getName()} \${Rupees.format(this.amountPaise)}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Neither value can change after it’s created, so both are safe to hand out and keep in lists. The strategy interface is one method, and its comment states the promise every implementation must keep.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SplitStrategy.java',
      caption: 'How a total becomes shares.',
      code: `import java.util.List;

public interface SplitStrategy {
    /** Returns one share per person. The shares add up to exactly totalPaise. */
    List<Split> split(long totalPaise);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'splitStrategy.ts',
          code: `interface SplitStrategy {
  /** Returns one share per person. The shares add up to exactly totalPaise. */
  split(totalPaise: number): readonly Split[];
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the heart of the rounding rule. `PaiseAllocator` splits a total in proportion to weights, in three parts: compute every share rounded down and remember what rounding dropped, sort people by that remainder, then hand out the leftover paise one each.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaiseAllocator.java',
      caption: 'Round down, then hand out the leftover paise by largest remainder.',
      code: `import java.util.ArrayList;
import java.util.Map;

public final class PaiseAllocator {
    private PaiseAllocator() {
    }

    /** Splits totalPaise in proportion to the weights. The shares always add up to totalPaise. */
    public static List<Split> allocate(long totalPaise, Map<User, Long> weights) {
        List<User> users = new ArrayList<>(weights.keySet());
        long weightSum = 0;
        for (User user : users) {
            long weight = weights.get(user);
            if (weight <= 0) {
                throw new IllegalArgumentException("every weight must be positive, got " + weight);
            }
            weightSum = Math.addExact(weightSum, weight);
        }
        long[] shares = new long[users.size()];
        long[] remainders = new long[users.size()];
        long handedOut = 0;
        for (int i = 0; i < users.size(); i++) {
            long scaled = Math.multiplyExact(totalPaise, weights.get(users.get(i)));
            shares[i] = scaled / weightSum;      // rounded down to a whole paisa
            remainders[i] = scaled % weightSum;  // the part that rounding down dropped
            handedOut += shares[i];
        }
        // Largest remainder first. List.sort is stable, so ties keep the order the people were given in.
        List<Integer> order = new ArrayList<>();
        for (int i = 0; i < users.size(); i++) {
            order.add(i);
        }
        order.sort((a, b) -> Long.compare(remainders[b], remainders[a]));
        long leftover = totalPaise - handedOut;  // always fewer paise than there are people
        for (int k = 0; k < leftover; k++) {
            shares[order.get(k)]++;
        }
        List<Split> result = new ArrayList<>();
        for (int i = 0; i < users.size(); i++) {
            result.add(new Split(users.get(i), shares[i]));
        }
        return List.copyOf(result);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paiseAllocator.ts',
          code: `class PaiseAllocator {
  private constructor() {}

  /** Splits totalPaise in proportion to the weights. The shares always add up to totalPaise. */
  static allocate(totalPaise: number, weights: ReadonlyMap<User, number>): readonly Split[] {
    const users = [...weights.keys()];
    let weightSum = 0;
    for (const user of users) {
      const weight = weights.get(user) ?? 0;
      if (!Number.isInteger(weight) || weight <= 0) {
        throw new RangeError(\`every weight must be a positive whole number, got \${weight}\`);
      }
      weightSum += weight;
    }
    const shares: number[] = [];
    const remainders: number[] = [];
    let handedOut = 0;
    users.forEach((user, i) => {
      const scaled = totalPaise * (weights.get(user) ?? 0);
      shares[i] = Math.floor(scaled / weightSum); // rounded down to a whole paisa
      remainders[i] = scaled % weightSum; // the part that rounding down dropped
      handedOut += shares[i];
    });
    // Largest remainder first. Array sort is stable, so ties keep the order the people were given in.
    const order = users.map((_, i) => i).sort((a, b) => remainders[b] - remainders[a]);
    const leftover = totalPaise - handedOut; // always fewer paise than there are people
    for (let k = 0; k < leftover; k++) {
      shares[order[k]]++;
    }
    return users.map((user, i) => new Split(user, shares[i]));
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Run the groceries through it and you get the numbers from earlier: remainders of 30, 20 and 50, so the one leftover paisa goes to Rohan.\n\nTwo details keep it correct. `Math.multiplyExact` and `Math.addExact` throw instead of silently wrapping around on a huge number. And both languages promise a **stable** sort, so equal remainders keep their original order. The Java documentation for `List.sort` says "The sort is stable", and JavaScript has required it since ECMAScript 2019.',
    },
    {
      kind: 'text',
      text: 'With the allocator in place, the equal split is tiny: everyone gets a weight of 1. A `LinkedHashMap` keeps people in the order they were listed, which is the tie-break order, and the constructor refuses anyone listed twice.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'EqualSplit.java',
      caption: 'Everyone listed pays the same, give or take one paisa.',
      code: `import java.util.LinkedHashMap;

public class EqualSplit implements SplitStrategy {
    private final Map<User, Long> weights = new LinkedHashMap<>();

    public EqualSplit(List<User> people) {
        for (User person : people) {
            weights.put(person, 1L);
        }
        if (weights.isEmpty() || weights.size() != people.size()) {
            throw new IllegalArgumentException("an equal split needs at least one person, each listed once");
        }
    }

    @Override
    public List<Split> split(long totalPaise) {
        return PaiseAllocator.allocate(totalPaise, weights);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'equalSplit.ts',
          code: `class EqualSplit implements SplitStrategy {
  private readonly weights = new Map<User, number>();

  constructor(people: readonly User[]) {
    for (const person of people) {
      this.weights.set(person, 1);
    }
    if (this.weights.size === 0 || this.weights.size !== people.length) {
      throw new RangeError('an equal split needs at least one person, each listed once');
    }
  }

  split(totalPaise: number): readonly Split[] {
    return PaiseAllocator.allocate(totalPaise, this.weights);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A map can’t hold the same key twice, so a duplicate name makes the map smaller than the list, and one size check catches it.\n\nThe exact split does no math at all. It turns each typed amount into a share and checks the sum.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ExactSplit.java',
      caption: 'Shares typed by hand, checked against the total.',
      code: `public class ExactSplit implements SplitStrategy {
    private final Map<User, Long> amounts;

    /** Pass a LinkedHashMap: the shares come back in the map's order. */
    public ExactSplit(Map<User, Long> amounts) {
        if (amounts.isEmpty()) {
            throw new IllegalArgumentException("an exact split needs at least one person");
        }
        this.amounts = new LinkedHashMap<>(amounts);
    }

    @Override
    public List<Split> split(long totalPaise) {
        List<Split> result = new ArrayList<>();
        long sum = 0;
        for (Map.Entry<User, Long> entry : amounts.entrySet()) {
            result.add(new Split(entry.getKey(), entry.getValue()));
            sum = Math.addExact(sum, entry.getValue());
        }
        if (sum != totalPaise) {
            throw new IllegalArgumentException("the exact amounts add up to " + Rupees.format(sum)
                    + ", not " + Rupees.format(totalPaise));
        }
        return List.copyOf(result);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'exactSplit.ts',
          code: `class ExactSplit implements SplitStrategy {
  private readonly amounts: ReadonlyMap<User, number>;

  constructor(amounts: ReadonlyMap<User, number>) {
    if (amounts.size === 0) {
      throw new RangeError('an exact split needs at least one person');
    }
    this.amounts = new Map(amounts);
  }

  split(totalPaise: number): readonly Split[] {
    const result: Split[] = [];
    let sum = 0;
    for (const [user, amount] of this.amounts) {
      result.push(new Split(user, amount));
      sum += amount;
    }
    if (sum !== totalPaise) {
      throw new RangeError(\`the exact amounts add up to \${Rupees.format(sum)}, not \${Rupees.format(totalPaise)}\`);
    }
    return result;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The constructor copies the map, so later changes to the caller’s map can’t change this split. If Meera types ₹400 and ₹800 for a ₹1,850 taxi, the message tells her how far off she is.\n\nThe percent split checks its input once, in the constructor, and hands the percentages to the allocator as weights.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PercentSplit.java',
      caption: 'Whole-number percentages that add up to 100.',
      code: `public class PercentSplit implements SplitStrategy {
    private final Map<User, Long> percents = new LinkedHashMap<>();

    /** Pass a LinkedHashMap: ties in rounding go to the earlier person. */
    public PercentSplit(Map<User, Integer> percents) {
        int sum = 0;
        for (Map.Entry<User, Integer> entry : percents.entrySet()) {
            if (entry.getValue() <= 0) {
                throw new IllegalArgumentException("a percentage must be above 0, got " + entry.getValue());
            }
            sum += entry.getValue();
            this.percents.put(entry.getKey(), (long) entry.getValue());
        }
        if (sum != 100) {
            throw new IllegalArgumentException("the percentages add up to " + sum + ", not 100");
        }
    }

    @Override
    public List<Split> split(long totalPaise) {
        return PaiseAllocator.allocate(totalPaise, percents);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'percentSplit.ts',
          code: `class PercentSplit implements SplitStrategy {
  private readonly percents = new Map<User, number>();

  constructor(percents: ReadonlyMap<User, number>) {
    let sum = 0;
    for (const [user, percent] of percents) {
      if (!Number.isInteger(percent) || percent <= 0) {
        throw new RangeError(\`a percentage must be a whole number above 0, got \${percent}\`);
      }
      sum += percent;
      this.percents.set(user, percent);
    }
    if (sum !== 100) {
      throw new RangeError(\`the percentages add up to \${sum}, not 100\`);
    }
  }

  split(totalPaise: number): readonly Split[] {
    return PaiseAllocator.allocate(totalPaise, this.percents);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A bad split is refused when it’s created, long before it touches a balance. Percentages like 33.33% work too, stored as hundredths of a percent (3,333 out of 10,000).\n\nNext, `Expense`. Its constructor is the last line of defense: whatever strategy produced the shares, they must add up to the total, or the expense never exists.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Expense.java',
      caption: 'One bill, and a guarantee that its shares add up.',
      code: `public class Expense {
    private final int id;
    private final String description;
    private final User paidBy;
    private final long amountPaise;
    private final List<Split> splits;

    public Expense(int id, String description, User paidBy, long amountPaise, List<Split> splits) {
        long sum = 0;
        for (Split split : splits) {
            sum = Math.addExact(sum, split.amountPaise());
        }
        if (sum != amountPaise) {
            throw new IllegalArgumentException("the shares add up to " + sum + " paise, not " + amountPaise);
        }
        this.id = id;
        this.description = Objects.requireNonNull(description, "description");
        this.paidBy = Objects.requireNonNull(paidBy, "paidBy");
        this.amountPaise = amountPaise;
        this.splits = List.copyOf(splits);
    }

    public int getId() {
        return id;
    }

    public String getDescription() {
        return description;
    }

    public User getPaidBy() {
        return paidBy;
    }

    public long getAmountPaise() {
        return amountPaise;
    }

    public List<Split> getSplits() {
        return splits;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'expense.ts',
          code: `class Expense {
  private readonly id: number;
  private readonly description: string;
  private readonly paidBy: User;
  private readonly amountPaise: number;
  private readonly splits: readonly Split[];

  constructor(id: number, description: string, paidBy: User, amountPaise: number, splits: readonly Split[]) {
    const sum = splits.reduce((total, split) => total + split.amountPaise, 0);
    if (sum !== amountPaise) {
      throw new RangeError(\`the shares add up to \${sum} paise, not \${amountPaise}\`);
    }
    this.id = id;
    this.description = description;
    this.paidBy = paidBy;
    this.amountPaise = amountPaise;
    this.splits = [...splits];
  }

  getId(): number {
    return this.id;
  }

  getDescription(): string {
    return this.description;
  }

  getPaidBy(): User {
    return this.paidBy;
  }

  getAmountPaise(): number {
    return this.amountPaise;
  }

  getSplits(): readonly Split[] {
    return this.splits;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`List.copyOf` makes an unmodifiable copy, so `getSplits` can return it directly. An expense is a fact about the past.\n\nThe balance sheet maps each member to a balance. In `apply`, the payer goes up by the whole bill, then every share comes off its owner. The shares add up to the bill, so the total change is always zero.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'BalanceSheet.java',
      caption: 'One running balance per member.',
      code: `import java.util.Collections;

public class BalanceSheet {
    // Positive: the group owes this person. Negative: this person owes the group.
    private final Map<User, Long> balances = new LinkedHashMap<>();

    public BalanceSheet(List<User> members) {
        for (User member : members) {
            balances.put(member, 0L);
        }
    }

    public void apply(Expense expense) {
        add(expense.getPaidBy(), expense.getAmountPaise());
        for (Split split : expense.getSplits()) {
            add(split.user(), -split.amountPaise());
        }
    }

    public void applyPayment(User from, User to, long amountPaise) {
        add(from, amountPaise);
        add(to, -amountPaise);
    }

    public long getBalance(User user) {
        return balances.getOrDefault(user, 0L);
    }

    public Map<User, Long> snapshot() {
        return Collections.unmodifiableMap(new LinkedHashMap<>(balances));
    }

    private void add(User user, long deltaPaise) {
        balances.merge(user, deltaPaise, Math::addExact);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'balanceSheet.ts',
          code: `class BalanceSheet {
  // Positive: the group owes this person. Negative: this person owes the group.
  private readonly balances = new Map<User, number>();

  constructor(members: readonly User[]) {
    for (const member of members) {
      this.balances.set(member, 0);
    }
  }

  apply(expense: Expense): void {
    this.add(expense.getPaidBy(), expense.getAmountPaise());
    for (const split of expense.getSplits()) {
      this.add(split.user, -split.amountPaise);
    }
  }

  applyPayment(from: User, to: User, amountPaise: number): void {
    this.add(from, amountPaise);
    this.add(to, -amountPaise);
  }

  getBalance(user: User): number {
    return this.balances.get(user) ?? 0;
  }

  snapshot(): ReadonlyMap<User, number> {
    return new Map(this.balances);
  }

  private add(user: User, deltaPaise: number): void {
    this.balances.set(user, (this.balances.get(user) ?? 0) + deltaPaise);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A payment works the other way round: when Kabir pays Asha, Kabir’s balance goes up (he owes less) and Asha’s goes down. `snapshot` returns a copy, so the simplifier can’t touch the real balances.\n\nNow the greedy plan. `open` holds everyone not yet at zero. Each round picks the largest creditor and the largest debtor, moves the smaller amount, and drops whoever reaches zero.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DebtSimplifier.java',
      caption: 'The biggest debt pays the biggest credit, until everyone is at zero.',
      code: `public class DebtSimplifier {
    /** Greedy plan: at most n - 1 transfers for n people whose balance is not zero. */
    public List<Transfer> simplify(Map<User, Long> balances) {
        Map<User, Long> open = new LinkedHashMap<>();
        balances.forEach((user, balance) -> {
            if (balance != 0) {
                open.put(user, balance);
            }
        });
        List<Transfer> transfers = new ArrayList<>();
        while (!open.isEmpty()) {
            User creditor = largest(open, 1);
            User debtor = largest(open, -1);
            if (creditor == null || debtor == null) {
                throw new IllegalArgumentException("the balances do not add up to zero");
            }
            long amount = Math.min(open.get(creditor), -open.get(debtor));
            transfers.add(new Transfer(debtor, creditor, amount));
            move(open, creditor, -amount);
            move(open, debtor, amount);
        }
        return List.copyOf(transfers);
    }

    /** sign 1: the largest balance above zero. sign -1: the largest debt. Ties go to the earlier member. */
    private User largest(Map<User, Long> open, int sign) {
        User best = null;
        for (Map.Entry<User, Long> entry : open.entrySet()) {
            long size = entry.getValue() * sign;
            if (size > 0 && (best == null || size > open.get(best) * sign)) {
                best = entry.getKey();
            }
        }
        return best;
    }

    private void move(Map<User, Long> open, User user, long deltaPaise) {
        long now = open.get(user) + deltaPaise;
        if (now == 0) {
            open.remove(user);  // settled: this person drops out
        } else {
            open.put(user, now);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'debtSimplifier.ts',
          code: `class DebtSimplifier {
  /** Greedy plan: at most n - 1 transfers for n people whose balance is not zero. */
  simplify(balances: ReadonlyMap<User, number>): readonly Transfer[] {
    const open = new Map<User, number>();
    for (const [user, balance] of balances) {
      if (balance !== 0) {
        open.set(user, balance);
      }
    }
    const transfers: Transfer[] = [];
    while (open.size > 0) {
      const creditor = this.largest(open, 1);
      const debtor = this.largest(open, -1);
      if (creditor === null || debtor === null) {
        throw new RangeError('the balances do not add up to zero');
      }
      const amount = Math.min(open.get(creditor) ?? 0, -(open.get(debtor) ?? 0));
      transfers.push(new Transfer(debtor, creditor, amount));
      this.move(open, creditor, -amount);
      this.move(open, debtor, amount);
    }
    return transfers;
  }

  /** sign 1: the largest balance above zero. sign -1: the largest debt. Ties go to the earlier member. */
  private largest(open: ReadonlyMap<User, number>, sign: number): User | null {
    let best: User | null = null;
    let bestSize = 0;
    for (const [user, balance] of open) {
      const size = balance * sign;
      if (size > bestSize) {
        best = user;
        bestSize = size;
      }
    }
    return best;
  }

  private move(open: Map<User, number>, user: User, deltaPaise: number): void {
    const now = (open.get(user) ?? 0) + deltaPaise;
    if (now === 0) {
      open.delete(user); // settled: this person drops out
    } else {
      open.set(user, now);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`largest` finds both people: with `sign` set to -1, the most negative balance becomes the biggest number. Each round removes at least one person, so the loop always ends, and the `null` check refuses balances that don’t add up to zero. Each round scans the map, so the plan is O(n²): nothing for a group of friends. A heap (Java’s `PriorityQueue`) would make each round O(log n).',
    },
    {
      kind: 'text',
      text: 'Finally, `Group`, the one class your code talks to. Read `addExpense` from top to bottom: it’s the flow from the diagram. Every check comes before the first change, so a rejected expense leaves the group exactly as it was.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Group.java',
      caption: 'The entry point: members, history and balances.',
      code: `import java.util.HashSet;

public class Group {
    private final String name;
    private final List<User> members;
    private final List<Expense> expenses = new ArrayList<>();
    private final List<Transfer> payments = new ArrayList<>();
    private final BalanceSheet balances;
    private final DebtSimplifier simplifier = new DebtSimplifier();
    private int nextExpenseId = 1;

    public Group(String name, List<User> members) {
        if (members.size() < 2 || new HashSet<>(members).size() != members.size()) {
            throw new IllegalArgumentException("a group needs at least two different members");
        }
        this.name = Objects.requireNonNull(name, "name");
        this.members = List.copyOf(members);
        this.balances = new BalanceSheet(this.members);
    }

    public Expense addExpense(String description, User paidBy, long amountPaise, SplitStrategy strategy) {
        requireMember(paidBy);
        if (amountPaise <= 0) {
            throw new IllegalArgumentException("an expense must be above zero, got " + amountPaise);
        }
        List<Split> splits = strategy.split(amountPaise);
        for (Split split : splits) {
            requireMember(split.user());
        }
        Expense expense = new Expense(nextExpenseId, description, paidBy, amountPaise, splits);
        nextExpenseId++;
        expenses.add(expense);
        balances.apply(expense);
        return expense;
    }

    public void settleUp(User from, User to, long amountPaise) {
        requireMember(from);
        requireMember(to);
        if (from.equals(to) || amountPaise <= 0) {
            throw new IllegalArgumentException("a payment needs two different people and an amount above zero");
        }
        payments.add(new Transfer(from, to, amountPaise));
        balances.applyPayment(from, to, amountPaise);
    }

    public long getBalance(User user) {
        requireMember(user);
        return balances.getBalance(user);
    }

    public List<Transfer> suggestTransfers() {
        return simplifier.simplify(balances.snapshot());
    }

    public List<User> getMembers() {
        return members;
    }

    public List<Expense> getExpenses() {
        return List.copyOf(expenses);
    }

    public List<Transfer> getPayments() {
        return List.copyOf(payments);
    }

    private void requireMember(User user) {
        if (!members.contains(user)) {
            throw new IllegalArgumentException(user + " is not a member of " + name);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'group.ts',
          code: `class Group {
  private readonly name: string;
  private readonly members: readonly User[];
  private readonly expenses: Expense[] = [];
  private readonly payments: Transfer[] = [];
  private readonly balances: BalanceSheet;
  private readonly simplifier = new DebtSimplifier();
  private nextExpenseId = 1;

  constructor(name: string, members: readonly User[]) {
    if (members.length < 2 || new Set(members).size !== members.length) {
      throw new RangeError('a group needs at least two different members');
    }
    this.name = name;
    this.members = [...members];
    this.balances = new BalanceSheet(this.members);
  }

  addExpense(description: string, paidBy: User, amountPaise: number, strategy: SplitStrategy): Expense {
    this.requireMember(paidBy);
    if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
      throw new RangeError(\`an expense must be a whole number of paise above zero, got \${amountPaise}\`);
    }
    const splits = strategy.split(amountPaise);
    for (const split of splits) {
      this.requireMember(split.user);
    }
    const expense = new Expense(this.nextExpenseId, description, paidBy, amountPaise, splits);
    this.nextExpenseId++;
    this.expenses.push(expense);
    this.balances.apply(expense);
    return expense;
  }

  settleUp(from: User, to: User, amountPaise: number): void {
    this.requireMember(from);
    this.requireMember(to);
    if (from === to || !Number.isInteger(amountPaise) || amountPaise <= 0) {
      throw new RangeError('a payment needs two different people and an amount above zero');
    }
    this.payments.push(new Transfer(from, to, amountPaise));
    this.balances.applyPayment(from, to, amountPaise);
  }

  getBalance(user: User): number {
    this.requireMember(user);
    return this.balances.getBalance(user);
  }

  suggestTransfers(): readonly Transfer[] {
    return this.simplifier.simplify(this.balances.snapshot());
  }

  getMembers(): readonly User[] {
    return this.members;
  }

  getExpenses(): readonly Expense[] {
    return [...this.expenses];
  }

  getPayments(): readonly Transfer[] {
    return [...this.payments];
  }

  private requireMember(user: User): void {
    if (!this.members.includes(user)) {
      throw new RangeError(\`\${user} is not a member of \${this.name}\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Group` holds no math of its own: it checks, then delegates. The id counter goes up only after the expense is safely built, so a rejected bill never wastes an id.\n\nNow the whole trip: five expenses, one taxi split that doesn’t add up, the balances and the plan, then Kabir’s payment and a fresh plan.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The Goa trip, from the first bill to the first payment.',
      code: `public class Main {
    public static void main(String[] args) {
        User asha = new User("u1", "Asha");
        User rohan = new User("u2", "Rohan");
        User meera = new User("u3", "Meera");
        User kabir = new User("u4", "Kabir");
        Group goa = new Group("Goa trip", List.of(asha, rohan, meera, kabir));

        goa.addExpense("Villa", asha, 24_000_00, new EqualSplit(List.of(asha, rohan, meera, kabir)));
        Expense dinner = goa.addExpense("Dinner", rohan, 1_000_00, new EqualSplit(List.of(asha, rohan, meera)));
        System.out.println("Dinner: " + dinner.getSplits());

        Map<User, Long> wrong = new LinkedHashMap<>();
        wrong.put(asha, 400_00L);
        wrong.put(kabir, 800_00L);
        try {
            goa.addExpense("Taxi", meera, 1_850_00, new ExactSplit(wrong));
        } catch (IllegalArgumentException e) {
            System.out.println("Rejected: " + e.getMessage());
        }

        Map<User, Long> taxi = new LinkedHashMap<>();
        taxi.put(asha, 400_00L);
        taxi.put(meera, 650_00L);
        taxi.put(kabir, 800_00L);
        goa.addExpense("Taxi", meera, 1_850_00, new ExactSplit(taxi));

        Map<User, Integer> groceries = new LinkedHashMap<>();
        groceries.put(meera, 30);
        groceries.put(kabir, 20);
        groceries.put(rohan, 50);
        Expense shop = goa.addExpense("Groceries", rohan, 1_499_91, new PercentSplit(groceries));
        System.out.println("Groceries: " + shop.getSplits());

        goa.addExpense("Scuba diving", rohan, 12_000_00, new EqualSplit(List.of(asha, rohan, meera, kabir)));

        System.out.println("Balances:");
        for (User member : goa.getMembers()) {
            System.out.println("  " + member + " " + Rupees.format(goa.getBalance(member)));
        }
        System.out.println("Suggested:");
        goa.suggestTransfers().forEach(t -> System.out.println("  " + t));

        goa.settleUp(kabir, asha, 10_099_98);
        System.out.println("Recorded: Kabir paid Asha " + Rupees.format(10_099_98));
        System.out.println("Suggested:");
        goa.suggestTransfers().forEach(t -> System.out.println("  " + t));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const asha = new User('u1', 'Asha');
const rohan = new User('u2', 'Rohan');
const meera = new User('u3', 'Meera');
const kabir = new User('u4', 'Kabir');
const goa = new Group('Goa trip', [asha, rohan, meera, kabir]);

goa.addExpense('Villa', asha, 24_000_00, new EqualSplit([asha, rohan, meera, kabir]));
const dinner = goa.addExpense('Dinner', rohan, 1_000_00, new EqualSplit([asha, rohan, meera]));
console.log(\`Dinner: [\${dinner.getSplits().join(', ')}]\`);

try {
  const wrong = new Map([[asha, 400_00], [kabir, 800_00]]);
  goa.addExpense('Taxi', meera, 1_850_00, new ExactSplit(wrong));
} catch (e) {
  console.log(\`Rejected: \${e instanceof Error ? e.message : String(e)}\`);
}

const taxi = new Map([[asha, 400_00], [meera, 650_00], [kabir, 800_00]]);
goa.addExpense('Taxi', meera, 1_850_00, new ExactSplit(taxi));

const groceries = new Map([[meera, 30], [kabir, 20], [rohan, 50]]);
const shop = goa.addExpense('Groceries', rohan, 1_499_91, new PercentSplit(groceries));
console.log(\`Groceries: [\${shop.getSplits().join(', ')}]\`);

goa.addExpense('Scuba diving', rohan, 12_000_00, new EqualSplit([asha, rohan, meera, kabir]));

console.log('Balances:');
for (const member of goa.getMembers()) {
  console.log(\`  \${member} \${Rupees.format(goa.getBalance(member))}\`);
}
console.log('Suggested:');
goa.suggestTransfers().forEach((t) => console.log(\`  \${t}\`));

goa.settleUp(kabir, asha, 10_099_98);
console.log(\`Recorded: Kabir paid Asha \${Rupees.format(10_099_98)}\`);
console.log('Suggested:');
goa.suggestTransfers().forEach((t) => console.log(\`  \${t}\`));`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Output (the same from the Java and TypeScript versions).',
      code: `Dinner: [Asha ₹333.34, Rohan ₹333.33, Meera ₹333.33]
Rejected: the exact amounts add up to ₹1,200.00, not ₹1,850.00
Groceries: [Meera ₹449.97, Kabir ₹299.98, Rohan ₹749.96]
Balances:
  Asha ₹14,266.66
  Rohan ₹4,416.62
  Meera -₹8,583.30
  Kabir -₹10,099.98
Suggested:
  Kabir pays Asha ₹10,099.98
  Meera pays Rohan ₹4,416.62
  Meera pays Asha ₹4,166.68
Recorded: Kabir paid Asha ₹10,099.98
Suggested:
  Meera pays Rohan ₹4,416.62
  Meera pays Asha ₹4,166.68`,
    },
    {
      kind: 'text',
      text: '**What just happened.** The dinner’s extra paisa went to Asha, the first person listed. The groceries’ extra paisa went to Rohan, the largest remainder. The wrong taxi split was refused, and because the check ran before any change, the balances never saw it. The four balances add up to zero, and the plan needs three payments.\n\nAfter Kabir pays, the app doesn’t cross out a line of a stored plan. It simply asks again, from the new balances. **The plan is always worked out fresh from the balances; only payments are stored.**',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      columns: ['Decision', 'Principle or pattern', 'Why'],
      rows: [
        ['Store money as whole paise in a `long`', 'Exact arithmetic', 'Floating point can’t store most decimal amounts exactly; whole paise always add up.'],
        ['Splitting behind `SplitStrategy`', '[Strategy](lesson:strategy), [Open/Closed](lesson:open-closed)', 'A new way to split is a new class. `Group` never changes.'],
        ['One `PaiseAllocator` for equal and percent splits', 'DRY', 'The leftover-paisa rule can’t drift apart between two copies.'],
        ['Track balances, not debts', 'Keep the model small', 'One number per person instead of a list that grows with every bill.'],
        ['Keep the expense list as well as the balances', 'History as the source of truth', 'Balances can be rebuilt from expenses and payments, which makes editing and auditing possible.'],
        ['Shares checked in the strategy and again in `Expense`', 'Fail fast; protect invariants', 'A buggy future strategy still can’t create an expense that doesn’t add up.'],
        ['`DebtSimplifier` reads a copy and changes nothing', 'Command-query separation', 'Asking for a plan is always safe; only `settleUp` moves money.'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** Many solutions make `EqualExpense`, `ExactExpense` and `PercentExpense` subclasses of `Expense`. That ties the way a bill was split to the bill forever, and a fourth way means a fourth subclass; composition keeps `Expense` one simple class ([Composition Over Inheritance](lesson:composition-over-inheritance)). Another option stores a debt for every pair of friends. It answers "how much do I owe Rohan?" directly, but it grows with the square of the group size and still needs simplifying.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'On a server, Asha and Rohan could add bills to the same group at the same moment. `balances.merge` on a plain `LinkedHashMap` isn’t safe across threads: one update can overwrite the other, and the balances stop adding up to zero.\n\nThe simplest fix is one lock per group: make `addExpense` and `settleUp` `synchronized`, or give each group a `ReentrantLock`. Different groups never wait for each other. A real service puts the expense and the balance changes in one database transaction instead ([Locks, Semaphores and Deadlocks](lesson:locks-and-synchronization)).',
    },
    {
      kind: 'table',
      columns: ['Edge case', 'What the design does'],
      rows: [
        ['Exact amounts that don’t add up', '`ExactSplit` throws with both sums in the message. Nothing changes.'],
        ['Percentages that don’t add up to 100', '`PercentSplit` refuses to be created.'],
        ['A payer or sharer who isn’t in the group', '`Group` throws before any change.'],
        ['An amount of zero or less', '`Group` throws. A refund is recorded as a payment the other way round.'],
        ['The payer doesn’t share the bill', 'Allowed. Asha can pay for a birthday dinner she isn’t eating.'],
        ['Someone pays more than they owe', 'Allowed. Their balance turns positive, and the next plan pays them back.'],
      ],
    },
    {
      kind: 'think',
      question: 'Suppose two threads call `addExpense` at the same time and there’s no lock. What exactly can go wrong with `nextExpenseId`?',
      answer: 'Both threads can read `nextExpenseId` as 6 before either adds 1, so two different bills get id 6. Then both can write 7, so the counter went up once for two bills. This is the read-modify-write race from [Concurrency Basics and Race Conditions](lesson:concurrency-basics). A lock around the whole method fixes it, and so would an `AtomicInteger` for the counter alone. The balances need the lock anyway, so one lock per group covers both.',
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**Split by shares.** A couple counts as 2 and a single friend as 1. A `ShareSplit` passes those numbers to `PaiseAllocator` as weights, and nothing else changes.',
        '**Edit or delete an expense.** The history is kept, so replace the expense and rebuild the balance sheet, or apply the old expense in reverse (every number negated) and then the new one.',
        '**Several payers on one bill.** Asha pays ₹600 and Meera ₹400 of a ₹1,000 dinner. Replace `paidBy` with a list of payer `Split`s that must add up like the shares, and let `apply` credit each payer.',
        '**Several currencies.** One balance sheet per currency, using a `Money` value object with a currency code. Converting at settle-up needs an agreed exchange rate: a product decision, not a coding one.',
        '**Tell people when a bill is added.** The group publishes an "expense added" event, and a notifier sends a WhatsApp message: the [Observer](lesson:observer) pattern, built out in [Notification System](lesson:project-notification-system).',
      ],
    },
    {
      kind: 'text',
      text: 'Notice what the extensions didn’t touch: `PaiseAllocator`, `DebtSimplifier` and the balance rules survive all five. That’s the payoff of three small decisions: store paise, track balances, and put each way of splitting behind one interface.',
    },
  ],
  takeaways: [
    'Store money as whole paise. Round every share down, then hand out the leftover paise one each, so shares always add up to the bill.',
    'Track one net balance per person, not a list of debts. The balances always add up to zero, and any settlement plan follows from them.',
    'Put each way of splitting behind a `SplitStrategy`, and share one allocator so the rounding rule lives in one place.',
    'The greedy plan (biggest debt pays biggest credit) settles n people in at most n - 1 transfers. The true minimum is NP-hard in general.',
    'Check everything before changing anything, and let `Expense` refuse shares that don’t add up, so a bad bill never touches the balances.',
  ],
  explainIt:
    'I’d clarify first: one payer per bill, equal, exact or percentage splits, one currency, and a short list of payments to settle up. Amounts are whole paise in a `long`. A `Group` holds the members, the expense history and a `BalanceSheet` with one net balance per person. `addExpense` asks a `SplitStrategy` for the shares, and `Expense` confirms they add up before any balance changes.\n\nUneven bills round every share down and give the leftover paise to the largest remainders, ties by list order. To settle up, the biggest debtor pays the biggest creditor until everyone is at zero: at most n - 1 transfers, while the true minimum is NP-hard. On a server, I’d lock each group or use one database transaction per expense.',
  references: [
    {
      title: 'What is Simplify Debts?',
      url: 'https://kb.splitwise.com/balances-and-expenses/what-is-simplify-debts',
      source: 'Splitwise Help Center',
      note: 'How a real expense sharing app describes reducing the number of payments without changing anyone’s balance. Short and non-technical.',
    },
    {
      title: 'Settling Multiple Debts Efficiently: An Invitation to Computing Science',
      url: 'https://www.infedu.vu.lt/journal/INFEDU/article/612',
      source: 'Tom Verhoeff, Informatics in Education (2004)',
      note: 'A gentle paper on settling group debts, written with strong high-school students in mind. It includes an NP-hard variant.',
    },
    {
      title: 'The debts’ clearing problem: a new approach',
      url: 'https://arxiv.org/abs/1111.3663',
      source: 'C. Pătcaş, arXiv',
      note: 'Research on clearing debts with the fewest transactions. Its abstract states the problem is NP-hard, as proved in the author’s earlier work. Advanced.',
    },
    {
      title: 'Money',
      url: 'https://martinfowler.com/eaaCatalog/money.html',
      source: 'Martin Fowler, Patterns of Enterprise Application Architecture',
      note: 'The Money pattern, and why rounding money calculations loses small amounts.',
    },
    {
      title: 'Strategy',
      url: 'https://refactoring.guru/design-patterns/strategy',
      source: 'Refactoring.Guru',
      note: 'The pattern behind `SplitStrategy`, with diagrams and examples in many languages.',
    },
  ],
});
