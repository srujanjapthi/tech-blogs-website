import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const cWalletApi: DiagramNode = {
  id: 'wallet-api',
  label: 'Wallet',
  kind: 'class',
  x: 250,
  y: 114,
  members: [
    '+ openAccount(id: String): Account',
    '+ topUp(key, accountId, amount): Transfer',
    '+ withdraw(key, accountId, amount): Transfer',
    '+ transfer(key, fromId, toId, amount): Transfer',
    '+ history(accountId: String): List<LedgerEntry>',
  ],
  info: '**Wallet** as the payment app sees it. Every method that moves money takes an idempotency key first, then account ids and a `Money` amount.',
};

const cWallet: DiagramNode = {
  id: 'wallet',
  label: 'Wallet',
  kind: 'class',
  x: 250,
  y: 114,
  hidden: true,
  members: [
    '- accounts: Map<String, Account>',
    '- ledger: Ledger',
    '- byKey: Map<String, CompletableFuture<Transfer>>',
    '---',
    '+ openAccount(id: String): Account',
    '+ topUp(key, accountId, amount): Transfer',
    '+ withdraw(key, accountId, amount): Transfer',
    '+ transfer(key, fromId, toId, amount): Transfer',
    '+ history(accountId: String): List<LedgerEntry>',
  ],
  info: '**Wallet**: the one entry point. It owns the accounts, the ledger and the record of every idempotency key it has seen, and it decides the order in which account locks are taken.',
};

const cAccount: DiagramNode = {
  id: 'account',
  label: 'Account',
  kind: 'class',
  x: 134,
  y: 400,
  hidden: true,
  members: [
    '- id: String',
    '- type: AccountType',
    '- balance: Money',
    '- lock: ReentrantLock',
    '---',
    '+ canDebit(amount: Money): boolean',
    '~ debit(amount: Money): void',
    '~ credit(amount: Money): void',
  ],
  info: '**Account**: one balance and its own lock. `~` marks package-private methods: only classes in the same package, here `Wallet`, may move money.',
};

const cLedger: DiagramNode = {
  id: 'ledger',
  label: 'Ledger',
  kind: 'class',
  x: 410,
  y: 400,
  hidden: true,
  members: ['- entries: List<LedgerEntry>', '---', '~ post(id, from, to, amount): void', '+ entriesFor(...): List<LedgerEntry>', '+ balanceOf(...): Money', '+ total(): Money'],
  info: '**Ledger**: the append-only history. Entries are added in pairs and never changed or deleted.',
};

const cEntry: DiagramNode = {
  id: 'entry',
  label: 'LedgerEntry',
  kind: 'class',
  x: 700,
  y: 400,
  hidden: true,
  members: ['- sequence: long', '- transferId: String', '- accountId: String', '- amount: Money', '- balanceAfter: Money'],
  info: '**LedgerEntry**: one line of history. `amount` is negative when money leaves the account and positive when it arrives. `balanceAfter` is the running balance, as on a bank statement.',
};

const cTransfer: DiagramNode = {
  id: 'transfer',
  label: 'Transfer',
  kind: 'class',
  x: 650,
  y: 114,
  hidden: true,
  members: ['- id: String', '- idempotencyKey: String', '- fromId: String', '- toId: String', '- amount: Money', '- status: TransferStatus'],
  info: '**Transfer**: the result of one request, `COMPLETED` or `INSUFFICIENT_FUNDS`. It’s stored under its idempotency key, so a retry gets this same object back.',
};

/* ---------- Diagram 2: one payment and its retry ---------- */

const fCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'payment app API',
  kind: 'generic',
  x: 95,
  y: 220,
  w: 160,
  info: 'The server code that receives Asha’s "Pay" request, with the idempotency key her app generated, and calls the wallet.',
};

const fWallet: DiagramNode = {
  id: 'wallet',
  label: 'wallet: Wallet',
  kind: 'object',
  x: 335,
  y: 220,
  w: 170,
  info: 'The wallet. It checks the request, claims the key, locks both accounts in id order, moves the money and records it.',
};

const fKeys: DiagramNode = {
  id: 'keys',
  label: 'byKey: Map',
  kind: 'object',
  x: 335,
  y: 75,
  w: 150,
  info: 'A `ConcurrentHashMap` from idempotency key to the result of the first request that used it. `putIfAbsent` claims a key in one atomic step.',
};

const fAsha: DiagramNode = {
  id: 'asha',
  label: 'asha: Account',
  kind: 'object',
  x: 625,
  y: 75,
  w: 170,
  info: 'Asha’s account. Before this payment it holds ₹500 from this morning’s top-up.',
};

const fRohan: DiagramNode = {
  id: 'rohan',
  label: 'rohan: Account',
  kind: 'object',
  x: 625,
  y: 220,
  w: 170,
  info: 'Rohan’s account. It’s empty before Asha pays him back.',
};

const fLedger: DiagramNode = {
  id: 'ledger',
  label: 'ledger: Ledger',
  kind: 'object',
  x: 625,
  y: 365,
  w: 170,
  info: 'The ledger. It already holds two entries from the top-up: external −₹500 and asha +₹500.',
};

/* ---------- Diagram 4: two requests the wallet turns down ---------- */

const nCode: DiagramNode = { ...fCode, info: 'The server code behind Asha’s payment screen. It passes each request, with its key, to the wallet.' };
const nWallet: DiagramNode = { ...fWallet, info: 'The wallet. A payment Asha can’t afford is a normal answer, stored under its key. A key reused for a different payment is a caller’s mistake, so it throws.' };
const nKeys: DiagramNode = { ...fKeys, info: 'The map from idempotency key to the result of the first request that used it. `k-101` and `k-102` are already in it.' };
const nAsha: DiagramNode = { ...fAsha, y: 120, info: 'Asha’s account. After paying Rohan back, it holds ₹319.50.' };
const nRohan: DiagramNode = { ...fRohan, y: 310, info: 'Rohan’s account. It holds the ₹180.50 Asha sent him.' };

/* ---------- Diagram 3: deadlock, then lock ordering ---------- */

const dA: DiagramNode = {
  id: 'ta',
  label: 'Thread A',
  sublabel: 'asha pays rohan ₹1',
  kind: 'object',
  x: 110,
  y: 210,
  w: 170,
  info: 'A request thread handling a payment from Asha to Rohan. It must hold both account locks to move the money.',
};

const dB: DiagramNode = {
  id: 'tb',
  label: 'Thread B',
  sublabel: 'rohan pays asha ₹1',
  kind: 'object',
  x: 690,
  y: 210,
  w: 170,
  info: 'Another request thread, at the same moment, handling a payment in the opposite direction.',
};

const dAsha: DiagramNode = {
  id: 'asha',
  label: 'asha: Account',
  kind: 'object',
  x: 400,
  y: 85,
  w: 170,
  info: 'Asha’s account and its lock. Only one thread can hold the lock at a time.',
};

const dRohan: DiagramNode = {
  id: 'rohan',
  label: 'rohan: Account',
  kind: 'object',
  x: 400,
  y: 335,
  w: 170,
  info: 'Rohan’s account and its lock.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Asha and Rohan split a ₹361 lunch, and Rohan paid. Asha opens her wallet app to send him ₹180.50. The screen spins for ten seconds and says "Something went wrong". She taps Pay again, and this time it works.\n\nDid Rohan get ₹180.50, or ₹361? Asha can’t tell, and neither can the app. The first request may have failed before it reached the server, or it may have moved the money and lost only the reply. A wallet that guesses wrong either loses Asha’s money or invents money for Rohan.',
    },
    {
      kind: 'text',
      text: 'Let’s build a wallet that does neither, whether a request is repeated or two requests race. We start with the version most of us would write first.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NaiveWallet.java',
      caption: 'The problem: a map of balances, changed in place.',
      code: `import java.util.HashMap;
import java.util.Map;

public class NaiveWallet {
    private final Map<String, Long> balancesPaise = new HashMap<>();

    public void topUp(String userId, long amountPaise) {
        balancesPaise.merge(userId, amountPaise, Long::sum);
    }

    public boolean pay(String fromId, String toId, long amountPaise) {
        long balance = balancesPaise.getOrDefault(fromId, 0L);
        if (balance < amountPaise) {
            return false;
        }
        balancesPaise.put(fromId, balance - amountPaise);
        balancesPaise.put(toId, balancesPaise.getOrDefault(toId, 0L) + amountPaise);
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'naiveWallet.ts',
          code: `class NaiveWallet {
  private readonly balancesPaise = new Map<string, number>();

  topUp(userId: string, amountPaise: number): void {
    this.balancesPaise.set(userId, (this.balancesPaise.get(userId) ?? 0) + amountPaise);
  }

  pay(fromId: string, toId: string, amountPaise: number): boolean {
    const balance = this.balancesPaise.get(fromId) ?? 0;
    if (balance < amountPaise) {
      return false;
    }
    this.balancesPaise.set(fromId, balance - amountPaise);
    this.balancesPaise.set(toId, (this.balancesPaise.get(toId) ?? 0) + amountPaise);
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'It looks fine, and a quick test passes. Now replay lunch. Asha has ₹500. Her first tap reaches the server, `pay` moves ₹180.50, and the reply is lost on a weak mobile signal. Her second tap calls `pay` again. Rohan now has ₹361, Asha has ₹139, and both think the app is broken. That’s one of four problems.',
    },
    {
      kind: 'list',
      items: [
        '**A retry pays twice.** `pay` can’t tell a new payment from the same payment sent again.',
        '**A race can overdraw.** Two payments from Asha can both read ₹500, both pass the check, and both write back ₹500 minus their own amount. One debit is simply lost, so the wallet pays out money Asha never had. This is the check-then-act race from [Concurrency basics](lesson:concurrency-basics).',
        '**No history.** When Rohan asks "where did my ₹180.50 come from?", nothing can answer, and nothing can check that the numbers add up.',
        '**Money appears from nowhere.** `topUp` raises a balance without taking the money from anywhere.',
      ],
    },
    {
      kind: 'text',
      text: 'Banks solved the last two problems centuries ago with a simple habit. Never just change a balance. Write every movement down twice: once where the money left, and once where it arrived. Then the book always adds up, and a balance is just the sum of an account’s lines.\n\nThis habit is called **double-entry bookkeeping**. Martin Fowler sums it up: "For an accountant you cannot create money, it is only ever moved around."',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Your bank passbook',
      text: 'Open an old bank passbook. Every line shows a date, an amount in or out, and the balance after it. The bank never rubs out a line: a mistake gets a new line that undoes it. And every check has a number. Once the bank has paid a check, presenting the same check again doesn’t pay it twice. Our wallet copies all of this.',
    },
    {
      kind: 'table',
      columns: ['At the bank', 'In our wallet'],
      rows: [
        ['A passbook line with the balance after it', 'A `LedgerEntry` with `balanceAfter`'],
        ['Lines are never erased; mistakes get correcting lines', 'The ledger is append-only'],
        ['Money paid out of one account is paid into another', 'Every transfer writes two entries that add up to zero'],
        ['A check number, paid only once', 'An idempotency key, acted on only once'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Ledger', meaning: 'An append-only list of every money movement. Lines are added, never changed or deleted.' },
        { term: 'Double-entry', meaning: 'Recording each movement as two or more entries that add up to zero.' },
        { term: 'Debit and credit', meaning: 'Here, as on a bank statement, a debit takes money out of an account and a credit puts money in.' },
        { term: 'Idempotency key', meaning: 'A unique id the client sends with a request. A repeat with the same key gets the first result back instead of running again.' },
        { term: 'Lock ordering', meaning: 'Every thread takes locks in the same global order, such as by account id, so no two threads can wait for each other in a circle.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'list',
      items: [
        '**Accounts, top-ups, withdrawals and transfers.** Balances are in rupees, stored as whole paise.',
        '**No overdraft.** A user’s balance never goes below zero; a payment larger than the balance is refused, and nothing changes.',
        '**Money is never lost or created.** Every movement is entries that add up to zero, and every balance can be rebuilt from its entries.',
        '**Safe retries.** Repeating a request with the same idempotency key never moves money twice.',
        '**Safe under concurrency.** Many payments on many threads, without wrong balances or deadlocks.',
        '**History.** An account’s entries in order, each with the balance after it.',
      ],
    },
    {
      kind: 'list',
      items: [
        '**Out of scope** for the core: several currencies, fees, refunds, real bank connections and a database (sections 7 and 8 show where they fit).',
        '**Clarifying questions** worth asking: Can a balance ever go negative, for anyone? Is an unaffordable payment refused or held? How long must a key be remembered? Can a key be reused with different details? One server or many?',
      ],
    },
    {
      kind: 'text',
      text: 'Answers for this lesson: users never go negative, though one special account, described next, may. An unaffordable payment is refused at once and recorded as refused under its key, so a retry gets the same answer. A key reused with different details is an error. Everything runs in one process.',
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'text',
      text: 'Where does a top-up’s ₹500 come from? In double-entry, every credit needs a matching debit. So the wallet has one extra account for the world outside: the banks and cards money comes from and goes back to. A top-up moves ₹500 from **external** to Asha; a withdrawal moves money from Rohan back to external.\n\nThe external account may go negative. Its balance is minus the total that users hold, so the whole ledger always adds up to zero, a check the wallet can run at any moment.',
    },
    {
      kind: 'table',
      columns: ['Entity', 'Responsibility'],
      rows: [
        ['`Money`', 'An amount in paise. Immutable; arithmetic returns new objects and throws on overflow.'],
        ['`Account`', 'One balance, its type (`CUSTOMER` or `EXTERNAL`) and its own lock. Enforces the overdraft rule.'],
        ['`LedgerEntry`', 'One line of history: transfer, account, signed amount, balance after.'],
        ['`Ledger`', 'The append-only list of entries; adds both entries of a transfer together.'],
        ['`Transfer`', 'The result of one request, stored under its key for retries.'],
        ['`Wallet`', 'The entry point: validates, handles keys, locks accounts in id order, moves money, posts to the ledger.'],
      ],
    },
    {
      kind: 'text',
      text: 'Keep one line in mind: **a balance is a summary, and the ledger is the truth.**',
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'diagram',
      diagram: {
        title: 'Wallet, accounts and the ledger',
        width: 800,
        height: 520,
        nodes: [cWalletApi, cWallet, cAccount, cLedger, cEntry, cTransfer],
        edges: [
          { id: 'w-a', from: 'wallet', to: 'account', relation: 'composition', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 'w-l', from: 'wallet', to: 'ledger', relation: 'composition', fromLabel: '1', toLabel: '1', hidden: true },
          { id: 'l-e', from: 'ledger', to: 'entry', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'w-t', from: 'wallet', to: 'transfer', relation: 'association', toLabel: '0..*', hidden: true },
        ],
        steps: [
          {
            title: 'What the app sees',
            caption: '`Wallet` is the only class the payment app talks to. Every method that moves money takes an idempotency key as its first argument.',
            focus: ['wallet-api'],
          },
          {
            title: 'The wallet owns its accounts',
            caption: 'Inside, the wallet keeps a map of accounts. The filled diamond is composition: accounts are created by the wallet and live only inside it. One wallet holds many accounts.',
            hide: ['wallet-api'],
            show: ['wallet', 'account', 'w-a'],
            focus: ['wallet', 'account'],
            activeEdges: ['w-a'],
          },
          {
            title: 'Each account guards its own rule',
            caption: '`canDebit` is where the overdraft rule lives. The account’s `type` is an `AccountType`, CUSTOMER or EXTERNAL, and decides which rule applies. `debit` and `credit` are package-private (`~`), so only the wallet can move money, and each account has its own lock.',
            focus: ['account'],
            inspect: [{ label: 'The overdraft rule', content: 'CUSTOMER  balance may never go below ₹0\nEXTERNAL  may go negative: it stands for banks\n          and cards outside the wallet', language: 'text' }],
          },
          {
            title: 'One ledger',
            caption: 'The wallet owns one ledger. `post` adds both entries of a transfer in one call, so no reader ever sees half a transfer. `entriesFor` and `balanceOf` take an account id and answer from the entries alone; `total` adds up everything.',
            show: ['ledger', 'w-l'],
            focus: ['wallet', 'ledger'],
            activeEdges: ['w-l'],
          },
          {
            title: 'Entries come in pairs',
            caption: 'Each transfer adds two entries with opposite signs. The amounts across the whole ledger therefore always add up to zero.',
            show: ['entry', 'l-e'],
            focus: ['ledger', 'entry'],
            activeEdges: ['l-e'],
            inspect: [{ label: 'Ledger after a ₹500 top-up', content: '#1  t-1  external  -₹500  balance after -₹500\n#2  t-1  asha      +₹500  balance after ₹500\n          sum of amounts:   ₹0', language: 'text' }],
          },
          {
            title: 'Results remembered by key',
            caption: 'The wallet stores each request’s `Transfer` under its idempotency key, with a `TransferStatus`: COMPLETED or INSUFFICIENT_FUNDS. A `CompletableFuture` holds a result that may not exist yet, so a retry that arrives mid-payment can wait for the first one to finish.',
            show: ['transfer', 'w-t'],
            focus: ['wallet', 'transfer'],
            activeEdges: ['w-t'],
          },
          {
            title: 'The whole wallet',
            caption: 'One entry point, accounts that guard their own balance, an append-only ledger, and a result kept for every key. Every amount is a `Money`, and every movement, top-ups and withdrawals included, goes through `transfer`.',
            focus: ['wallet', 'account', 'ledger', 'entry', 'transfer'],
            activeEdges: ['w-a', 'w-l', 'l-e', 'w-t'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flows' },
    {
      kind: 'text',
      text: 'Back to lunch. This morning Asha topped up ₹500, and Rohan’s account is empty. Her app generated the key `k-102` when she first tapped Pay, and it sends that same key on every retry of this payment.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'transfer("k-102", "asha", "rohan", ₹180.50), then the retry',
        width: 800,
        height: 420,
        nodes: [fCode, fWallet, fKeys, fAsha, fRohan, fLedger],
        edges: [
          { id: 'c-w', from: 'code', to: 'wallet' },
          { id: 'w-k', from: 'wallet', to: 'keys' },
          { id: 'w-a', from: 'wallet', to: 'asha' },
          { id: 'w-r', from: 'wallet', to: 'rohan' },
          { id: 'w-l', from: 'wallet', to: 'ledger' },
        ],
        steps: [
          {
            title: 'Asha taps Pay',
            caption: 'The server calls `transfer` with the key from Asha’s app. The wallet first checks the request itself: both accounts exist, they differ, and the amount is positive.',
            focus: ['code', 'wallet'],
            activeEdges: ['c-w'],
            packets: [{ path: ['code', 'wallet'], label: 'transfer(k-102)' }],
            inspect: [
              { label: 'Request', content: 'key    = "k-102"\nfrom   = "asha"\nto     = "rohan"\namount = ₹180.50   (18050 paise)', language: 'text' },
              { label: 'Balances', content: 'asha  ₹500\nrohan ₹0', language: 'text' },
            ],
          },
          {
            title: 'Claim the key',
            caption: '`putIfAbsent` stores a new, unfinished result under `k-102` and returns `null`: nobody has used this key before. From now on, any other request with this key will find it.',
            focus: ['wallet', 'keys'],
            activeEdges: ['w-k'],
            packets: [
              { path: ['wallet', 'keys'], label: 'putIfAbsent' },
              { path: ['keys', 'wallet'], label: 'null', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'byKey', content: '"k-101" -> t-1  (done)\n"k-102" -> pending', language: 'text' }],
          },
          {
            title: 'Lock the smaller id first',
            caption: '`"asha"` comes before `"rohan"`, so the wallet locks Asha’s account first. It would do the same if Rohan were paying Asha.',
            focus: ['wallet', 'asha'],
            activeEdges: ['w-a'],
            nodeState: { asha: { tone: 'busy', badge: 'locked' } },
            packets: [{ path: ['wallet', 'asha'], label: 'lock()' }],
          },
          {
            title: 'Then the other one',
            caption: 'Now it locks Rohan’s account. While the wallet holds both locks, no other payment can touch either balance.',
            focus: ['wallet', 'rohan'],
            activeEdges: ['w-r'],
            nodeState: { asha: { tone: 'busy', badge: 'locked' }, rohan: { tone: 'busy', badge: 'locked' } },
            packets: [{ path: ['wallet', 'rohan'], label: 'lock()' }],
          },
          {
            title: 'Can Asha afford it?',
            caption: 'The check happens under the lock, so the answer stays true until the money moves. ₹500 minus ₹180.50 isn’t negative.',
            focus: ['wallet', 'asha'],
            activeEdges: ['w-a'],
            nodeState: { asha: { tone: 'busy', badge: 'locked' }, rohan: { tone: 'busy', badge: 'locked' } },
            packets: [
              { path: ['wallet', 'asha'], label: 'canDebit(₹180.50)' },
              { path: ['asha', 'wallet'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Debit Asha',
            caption: 'Asha’s balance drops by ₹180.50. `Money` is immutable, so the account now refers to a new `Money` object.',
            focus: ['wallet', 'asha'],
            activeEdges: ['w-a'],
            nodeState: { asha: { tone: 'busy', badge: '₹319.50' }, rohan: { tone: 'busy', badge: 'locked' } },
            packets: [{ path: ['wallet', 'asha'], label: 'debit(₹180.50)', tone: 'data' }],
          },
          {
            title: 'Credit Rohan',
            caption: 'Rohan’s balance rises by the same amount. For a moment the books are out of step, but both locks are held, so nobody can look.',
            focus: ['wallet', 'rohan'],
            activeEdges: ['w-r'],
            nodeState: { asha: { tone: 'busy', badge: '₹319.50' }, rohan: { tone: 'busy', badge: '₹180.50' } },
            packets: [{ path: ['wallet', 'rohan'], label: 'credit(₹180.50)', tone: 'data' }],
          },
          {
            title: 'Write both entries',
            caption: 'The ledger appends two entries for transfer `t-2`, with opposite signs and the balances after them. The ledger still adds up to zero.',
            focus: ['wallet', 'ledger'],
            activeEdges: ['w-l'],
            packets: [{ path: ['wallet', 'ledger'], label: 'post(t-2)', tone: 'data' }],
            inspect: [{ label: 'New ledger entries', content: '#3  t-2  asha   -₹180.50  balance after ₹319.50\n#4  t-2  rohan  +₹180.50  balance after ₹180.50', language: 'text' }],
          },
          {
            title: 'Unlock and answer',
            caption: 'The wallet releases both locks, completes the result stored under `k-102`, and returns it. This is the reply that got lost on Asha’s phone.',
            focus: ['code', 'wallet'],
            activeEdges: ['c-w'],
            nodeState: { asha: { tone: 'ok', badge: '₹319.50' }, rohan: { tone: 'ok', badge: '₹180.50' } },
            packets: [{ path: ['wallet', 'code'], label: 't-2 COMPLETED', tone: 'response' }],
            inspect: [{ label: 'byKey', content: '"k-101" -> t-1  (done)\n"k-102" -> t-2  COMPLETED', language: 'text' }],
          },
          {
            title: 'The app retries',
            caption: 'Asha taps Pay again. Her app sends the same request with the same key, `k-102`.',
            focus: ['code', 'wallet'],
            activeEdges: ['c-w'],
            packets: [{ path: ['code', 'wallet'], label: 'transfer(k-102)' }],
          },
          {
            title: 'The key is taken',
            caption: 'This time `putIfAbsent` returns the earlier result. If the first payment were still running, the retry would wait for it here.',
            focus: ['wallet', 'keys'],
            activeEdges: ['w-k'],
            packets: [
              { path: ['wallet', 'keys'], label: 'putIfAbsent' },
              { path: ['keys', 'wallet'], label: 't-2 (done)', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Same answer, no second payment',
            caption: 'The wallet checks that the retry asks for the same transfer, then returns `t-2` again. No lock is taken and no money moves. Rohan received ₹180.50 exactly once.',
            focus: ['code', 'wallet'],
            activeEdges: ['c-w'],
            nodeState: { asha: { tone: 'ok', badge: '₹319.50' }, rohan: { tone: 'ok', badge: '₹180.50' } },
            packets: [{ path: ['wallet', 'code'], label: 't-2 COMPLETED', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Why lock the smaller id first, instead of the payer and then the payee? Because payments run in both directions at once. Watch what happens when Asha pays Rohan ₹1 at the same moment Rohan pays Asha ₹1.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two opposite payments: deadlock, then lock ordering',
        width: 800,
        height: 420,
        nodes: [dA, dB, dAsha, dRohan],
        edges: [
          { id: 'a-asha', from: 'ta', to: 'asha' },
          { id: 'a-rohan', from: 'ta', to: 'rohan' },
          { id: 'b-asha', from: 'tb', to: 'asha' },
          { id: 'b-rohan', from: 'tb', to: 'rohan' },
        ],
        steps: [
          {
            title: 'Two payments at once',
            caption: 'Each thread needs both locks. First, the naive rule: lock the payer’s account, then the payee’s.',
            focus: ['ta', 'tb', 'asha', 'rohan'],
          },
          {
            title: 'A locks its payer',
            caption: 'Thread A pays from Asha, so it locks Asha’s account.',
            focus: ['ta', 'asha'],
            activeEdges: ['a-asha'],
            nodeState: { asha: { tone: 'busy', badge: 'held by A' } },
            packets: [{ path: ['ta', 'asha'], label: 'lock()' }],
          },
          {
            title: 'B locks its payer',
            caption: 'At the same moment, Thread B pays from Rohan, so it locks Rohan’s account. Both locks were free, so both succeed.',
            focus: ['tb', 'rohan'],
            activeEdges: ['b-rohan'],
            nodeState: { asha: { tone: 'busy', badge: 'held by A' }, rohan: { tone: 'busy', badge: 'held by B' } },
            packets: [{ path: ['tb', 'rohan'], label: 'lock()' }],
          },
          {
            title: 'A waits for Rohan',
            caption: 'Thread A now asks for Rohan’s lock. B holds it, so A waits, still holding Asha’s lock.',
            focus: ['ta', 'rohan'],
            activeEdges: ['a-rohan'],
            nodeState: { ta: { tone: 'warn', badge: 'waiting' }, asha: { tone: 'busy', badge: 'held by A' }, rohan: { tone: 'busy', badge: 'held by B' } },
            packets: [{ path: ['ta', 'rohan'], label: 'lock()', tone: 'error' }],
          },
          {
            title: 'B waits for Asha: deadlock',
            caption: 'Thread B asks for Asha’s lock, which A holds. Each thread waits for the other, forever. This is the circular wait from [Locks, semaphores and deadlocks](lesson:locks-and-synchronization), and both users’ payments hang.',
            focus: ['ta', 'tb', 'asha', 'rohan'],
            activeEdges: ['b-asha', 'a-rohan'],
            nodeState: { ta: { tone: 'error', badge: 'stuck' }, tb: { tone: 'error', badge: 'stuck' }, asha: { tone: 'busy', badge: 'held by A' }, rohan: { tone: 'busy', badge: 'held by B' } },
            packets: [{ path: ['tb', 'asha'], label: 'lock()', tone: 'error' }],
          },
          {
            title: 'The fix: one order for everyone',
            caption: 'Start again with the wallet’s rule: lock the account with the smaller id first, whoever is paying. `"asha"` sorts before `"rohan"`, so both threads go for Asha’s lock first.',
            focus: ['ta', 'tb', 'asha', 'rohan'],
            inspect: [{ label: 'Lock order', content: 'Thread A: asha, then rohan\nThread B: asha, then rohan   (not rohan first)', language: 'text' }],
          },
          {
            title: 'A gets Asha’s lock',
            caption: 'Thread A locks Asha’s account first.',
            focus: ['ta', 'asha'],
            activeEdges: ['a-asha'],
            nodeState: { asha: { tone: 'busy', badge: 'held by A' } },
            packets: [{ path: ['ta', 'asha'], label: 'lock()' }],
          },
          {
            title: 'B waits, holding nothing',
            caption: 'Thread B also asks for Asha’s lock first, and waits. It holds no lock, so it blocks nobody.',
            focus: ['tb', 'asha'],
            activeEdges: ['b-asha'],
            nodeState: { tb: { tone: 'warn', badge: 'waiting' }, asha: { tone: 'busy', badge: 'held by A' } },
            packets: [{ path: ['tb', 'asha'], label: 'lock()', tone: 'error' }],
          },
          {
            title: 'A gets Rohan’s lock',
            caption: 'Rohan’s lock is free, so Thread A takes it. It now holds both.',
            focus: ['ta', 'rohan'],
            activeEdges: ['a-rohan'],
            nodeState: { tb: { tone: 'warn', badge: 'waiting' }, asha: { tone: 'busy', badge: 'held by A' }, rohan: { tone: 'busy', badge: 'held by A' } },
            packets: [{ path: ['ta', 'rohan'], label: 'lock()' }],
          },
          {
            title: 'A finishes and lets go',
            caption: 'Thread A moves ₹1 from Asha to Rohan, posts the two entries and releases both locks.',
            focus: ['ta', 'asha', 'rohan'],
            nodeState: { ta: { tone: 'ok', badge: 'done' }, tb: { tone: 'warn', badge: 'waiting' } },
          },
          {
            title: 'B gets Asha’s lock',
            caption: 'Thread B was waiting for exactly this lock, and now it has it.',
            focus: ['tb', 'asha'],
            activeEdges: ['b-asha'],
            nodeState: { ta: { tone: 'ok', badge: 'done' }, asha: { tone: 'busy', badge: 'held by B' } },
            packets: [{ path: ['asha', 'tb'], label: 'granted', tone: 'response' }],
          },
          {
            title: 'B finishes too',
            caption: 'Thread B locks Rohan’s account, moves ₹1 back to Asha and releases both. A cycle of waiting is impossible when everyone climbs the same ladder in the same direction.',
            focus: ['tb', 'rohan'],
            activeEdges: ['b-rohan'],
            nodeState: { ta: { tone: 'ok', badge: 'done' }, tb: { tone: 'ok', badge: 'done' } },
            packets: [{ path: ['tb', 'rohan'], label: 'lock()' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Two more answers matter. What happens when Asha tries to pay more than she has? And what if her app sends a key it already used, but for a different payment? Both come from the demo below.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A payment Asha can’t afford, then a reused key',
        width: 800,
        height: 400,
        nodes: [nCode, nWallet, nKeys, nAsha, nRohan],
        edges: [
          { id: 'c-w', from: 'code', to: 'wallet' },
          { id: 'w-k', from: 'wallet', to: 'keys' },
          { id: 'w-a', from: 'wallet', to: 'asha' },
          { id: 'w-r', from: 'wallet', to: 'rohan' },
        ],
        steps: [
          {
            title: 'Asha tries to pay ₹400',
            caption: 'Asha now has ₹319.50, and she tries to send Rohan ₹400 with a new key, `k-103`. The request itself is valid: both accounts exist and the amount is positive.',
            focus: ['code', 'wallet'],
            activeEdges: ['c-w'],
            packets: [{ path: ['code', 'wallet'], label: 'transfer(k-103)' }],
            inspect: [
              { label: 'Request', content: 'key    = "k-103"\nfrom   = "asha"\nto     = "rohan"\namount = ₹400   (40000 paise)', language: 'text' },
              { label: 'Balances', content: 'asha  ₹319.50\nrohan ₹180.50', language: 'text' },
            ],
          },
          {
            title: 'Claim the key',
            caption: 'Nobody has used `k-103`, so `putIfAbsent` stores an unfinished result under it and returns `null`. This request does the work.',
            focus: ['wallet', 'keys'],
            activeEdges: ['w-k'],
            packets: [
              { path: ['wallet', 'keys'], label: 'putIfAbsent' },
              { path: ['keys', 'wallet'], label: 'null', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Lock Asha first',
            caption: 'The wallet numbers this attempt `t-3`, then takes the locks in id order, as always: `"asha"` first.',
            focus: ['wallet', 'asha'],
            activeEdges: ['w-a'],
            nodeState: { asha: { tone: 'busy', badge: 'locked' } },
            packets: [{ path: ['wallet', 'asha'], label: 'lock()' }],
          },
          {
            title: 'Then Rohan',
            caption: 'Now it holds both locks, so the answer to "can Asha afford it?" can’t change before it acts on it.',
            focus: ['wallet', 'rohan'],
            activeEdges: ['w-r'],
            nodeState: { asha: { tone: 'busy', badge: 'locked' }, rohan: { tone: 'busy', badge: 'locked' } },
            packets: [{ path: ['wallet', 'rohan'], label: 'lock()' }],
          },
          {
            title: 'She can’t afford it',
            caption: '₹319.50 minus ₹400 would be negative, and a customer account never goes below zero. `canDebit` says no.',
            focus: ['wallet', 'asha'],
            activeEdges: ['w-a'],
            nodeState: { asha: { tone: 'error', badge: '₹319.50' }, rohan: { tone: 'busy', badge: 'locked' } },
            packets: [
              { path: ['wallet', 'asha'], label: 'canDebit(₹400)' },
              { path: ['asha', 'wallet'], label: 'false', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Refused, and remembered',
            caption: 'No debit, no credit, no ledger entries. The wallet unlocks both accounts, stores `t-3 INSUFFICIENT_FUNDS` under `k-103`, and returns it. A retry of `k-103` gets this same answer, even if Asha tops up in between.',
            focus: ['code', 'wallet'],
            activeEdges: ['c-w'],
            nodeState: { asha: { tone: 'ok', badge: '₹319.50' }, rohan: { tone: 'ok', badge: '₹180.50' } },
            packets: [{ path: ['wallet', 'code'], label: 't-3 INSUFFICIENT', tone: 'response' }],
            inspect: [{ label: 'byKey', content: '"k-101" -> t-1  COMPLETED\n"k-102" -> t-2  COMPLETED\n"k-103" -> t-3  INSUFFICIENT_FUNDS', language: 'text' }],
          },
          {
            title: 'An old key, a new amount',
            caption: 'Now a buggy client sends `k-102` again, but asks for ₹50 instead of ₹180.50.',
            focus: ['code', 'wallet'],
            activeEdges: ['c-w'],
            packets: [{ path: ['code', 'wallet'], label: 'transfer(k-102)' }],
            inspect: [{ label: 'Request', content: 'key    = "k-102"\nfrom   = "asha"\nto     = "rohan"\namount = ₹50', language: 'text' }],
          },
          {
            title: 'The key is taken',
            caption: '`putIfAbsent` returns the stored result of the first `k-102` request: `t-2`, ₹180.50 from Asha to Rohan.',
            focus: ['wallet', 'keys'],
            activeEdges: ['w-k'],
            packets: [
              { path: ['wallet', 'keys'], label: 'putIfAbsent' },
              { path: ['keys', 'wallet'], label: 't-2 (done)', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Not the same payment',
            caption: 'The wallet compares the request with `t-2`. Same people, different amount, so it throws instead of returning `t-2`. No lock is taken and no money moves. A key names one payment, never "whatever comes next".',
            focus: ['code', 'wallet'],
            activeEdges: ['c-w'],
            packets: [{ path: ['wallet', 'code'], label: 'key already used', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'refused: key k-102 was already used for a different transfer', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Code' },
    {
      kind: 'text',
      text: 'We build the wallet from the smallest piece up, starting with `Money` from [Entities, value objects and immutability](lesson:entities-and-value-objects): `Money(long amountPaise, String currency)`, a record that never changes, whose arithmetic returns new objects and throws instead of silently overflowing. ₹180.50 is `Money.of(18050, "INR")`. We keep the methods the wallet needs and add a few: `ofRupees`, `negate` for the outgoing side of a transfer, `isPositive`, and a `toString` that prints rupees.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Money.java',
      caption: 'An immutable amount, stored as whole paise.',
      code: `import java.util.Objects;

public record Money(long amountPaise, String currency) {

    public Money {
        Objects.requireNonNull(currency, "currency");
        if (!currency.matches("[A-Z]{3}")) {
            throw new IllegalArgumentException("currency must be a 3-letter ISO 4217 code, got " + currency);
        }
    }

    public static Money of(long amountPaise, String currency) {
        return new Money(amountPaise, currency);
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

    public Money negate() {
        return new Money(Math.negateExact(amountPaise), currency);
    }

    public boolean isNegative() {
        return amountPaise < 0;
    }

    public boolean isPositive() {
        return amountPaise > 0;
    }

    @Override
    public String toString() {
        long abs = Math.abs(amountPaise);
        String symbol = currency.equals("INR") ? "₹" : currency + " ";
        String whole = (amountPaise < 0 ? "-" : "") + symbol + abs / 100;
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

  static of(amountPaise: number, currency: string): Money {
    return new Money(amountPaise, currency);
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

  negate(): Money {
    return new Money(-this.#amountPaise, this.#currency);
  }

  isNegative(): boolean {
    return this.#amountPaise < 0;
  }

  isPositive(): boolean {
    return this.#amountPaise > 0;
  }

  equals(other: Money): boolean {
    return this.#amountPaise === other.#amountPaise && this.#currency === other.#currency;
  }

  toString(): string {
    const abs = Math.abs(this.#amountPaise);
    const symbol = this.#currency === 'INR' ? '₹' : this.#currency + ' ';
    const whole = (this.#amountPaise < 0 ? '-' : '') + symbol + Math.floor(abs / 100);
    return abs % 100 === 0 ? whole : whole + '.' + String(abs % 100).padStart(2, '0');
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
      text: 'No method changes a `Money`; `minus` hands back a new one. That’s what lets two accounts, or two threads, share the same `Money` object safely.\n\nNext, the two kinds of account. The type is the overdraft rule written as data.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AccountType.java',
      caption: 'Who may go below zero.',
      code: `public enum AccountType {
    CUSTOMER, // a user's wallet: never below zero
    EXTERNAL  // banks and cards outside the wallet: may go negative
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'accountType.ts',
          code: `// CUSTOMER: a user's wallet, never below zero.
// EXTERNAL: banks and cards outside the wallet, may go negative.
type AccountType = 'CUSTOMER' | 'EXTERNAL';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'An `Account` holds one balance and protects it. Notice four things. `canDebit` is the overdraft rule, in one place. `debit` and `credit` have no `public`, which in Java makes them package-private, so only the wallet can call them. They also refuse to run unless the calling thread holds this account’s lock: `ReentrantLock.isHeldByCurrentThread()` makes a forgotten lock fail loudly instead of quietly corrupting a balance.\n\nThe balance is `volatile`. It’s written only under the lock, and `volatile` lets threads that read it without the lock see the latest value ([Designing thread-safe classes](lesson:thread-safe-design)).',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Account.java',
      caption: 'One balance, one lock, one overdraft rule.',
      code: `import java.util.concurrent.locks.ReentrantLock;

public class Account {
    private final String id;
    private final AccountType type;
    private final ReentrantLock lock = new ReentrantLock();
    private volatile Money balance = Money.zero("INR"); // written only while holding lock

    public Account(String id, AccountType type) {
        this.id = Objects.requireNonNull(id, "id");
        this.type = Objects.requireNonNull(type, "type");
    }

    public String getId() {
        return id;
    }

    public AccountType getType() {
        return type;
    }

    public Money getBalance() {
        return balance;
    }

    public boolean canDebit(Money amount) {
        return type == AccountType.EXTERNAL || !balance.minus(amount).isNegative();
    }

    void debit(Money amount) {
        requireLockHeld();
        if (!canDebit(amount)) {
            throw new IllegalStateException("insufficient funds in " + id);
        }
        balance = balance.minus(amount);
    }

    void credit(Money amount) {
        requireLockHeld();
        balance = balance.plus(amount);
    }

    void lock() {
        lock.lock();
    }

    void unlock() {
        lock.unlock();
    }

    private void requireLockHeld() {
        if (!lock.isHeldByCurrentThread()) {
            throw new IllegalStateException("lock for " + id + " is not held");
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'account.ts',
          code: `class Account {
  private readonly id: string;
  private readonly type: AccountType;
  private balance: Money = Money.zero('INR');

  constructor(id: string, type: AccountType) {
    this.id = id;
    this.type = type;
  }

  getId(): string {
    return this.id;
  }

  getType(): AccountType {
    return this.type;
  }

  getBalance(): Money {
    return this.balance;
  }

  canDebit(amount: Money): boolean {
    return this.type === 'EXTERNAL' || !this.balance.minus(amount).isNegative();
  }

  /** Called only by Wallet. */
  debit(amount: Money): void {
    if (!this.canDebit(amount)) {
      throw new Error(\`insufficient funds in \${this.id}\`);
    }
    this.balance = this.balance.minus(amount);
  }

  /** Called only by Wallet. */
  credit(amount: Money): void {
    this.balance = this.balance.plus(amount);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The account never decides *when* to move money; it only refuses to break its own rule. The TypeScript version has no lock: JavaScript runs your code on one thread, and nothing in this wallet `await`s, so no payment can run in the middle of another. TypeScript has no package-private access either, so a comment marks the methods only `Wallet` should call.\n\nNow the history. A `LedgerEntry` is one line of it, written once and never changed, so a record suits it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LedgerEntry.java',
      caption: 'One line of history. Negative amounts leave the account; positive ones arrive.',
      code: `public record LedgerEntry(long sequence, String transferId, String accountId, Money amount, Money balanceAfter) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'ledgerEntry.ts',
          code: `type LedgerEntry = {
  readonly sequence: number;
  readonly transferId: string;
  readonly accountId: string;
  readonly amount: Money; // negative: money left the account
  readonly balanceAfter: Money;
};`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The `Ledger` adds entries and answers questions about them. It has no method to change or remove an entry: a mistake is fixed the way banks fix one, with a new, opposite transfer.\n\nIts methods are `synchronized`, so one thread at a time touches the list, and `post` adds a transfer’s two entries in one call, so a reader never sees one without the other. Fowler calls this two-entry shape a *two-legged* transaction.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Ledger.java',
      caption: 'Append-only. Both entries of a transfer go in together.',
      code: `import java.util.ArrayList;
import java.util.List;

public class Ledger {
    private final List<LedgerEntry> entries = new ArrayList<>();

    /** Records one transfer as two entries. Call it after both balances have changed. */
    synchronized void post(String transferId, Account from, Account to, Money amount) {
        entries.add(new LedgerEntry(entries.size() + 1, transferId, from.getId(), amount.negate(), from.getBalance()));
        entries.add(new LedgerEntry(entries.size() + 1, transferId, to.getId(), amount, to.getBalance()));
    }

    public synchronized List<LedgerEntry> entriesFor(String accountId) {
        return entries.stream().filter(e -> e.accountId().equals(accountId)).toList();
    }

    public synchronized Money balanceOf(String accountId) {
        Money sum = Money.zero("INR");
        for (LedgerEntry e : entries) {
            if (e.accountId().equals(accountId)) {
                sum = sum.plus(e.amount());
            }
        }
        return sum;
    }

    /** The sum of every entry. Always zero, because every transfer adds +x and -x. */
    public synchronized Money total() {
        Money sum = Money.zero("INR");
        for (LedgerEntry e : entries) {
            sum = sum.plus(e.amount());
        }
        return sum;
    }

    public synchronized int size() {
        return entries.size();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'ledger.ts',
          code: `class Ledger {
  private readonly entries: LedgerEntry[] = [];

  /** Called only by Wallet. Records one transfer as two entries, after both balances changed. */
  post(transferId: string, from: Account, to: Account, amount: Money): void {
    this.entries.push({ sequence: this.entries.length + 1, transferId, accountId: from.getId(), amount: amount.negate(), balanceAfter: from.getBalance() });
    this.entries.push({ sequence: this.entries.length + 1, transferId, accountId: to.getId(), amount, balanceAfter: to.getBalance() });
  }

  entriesFor(accountId: string): readonly LedgerEntry[] {
    return this.entries.filter((e) => e.accountId === accountId);
  }

  balanceOf(accountId: string): Money {
    return this.entriesFor(accountId).reduce((sum, e) => sum.plus(e.amount), Money.zero('INR'));
  }

  /** The sum of every entry. Always zero, because every transfer adds +x and -x. */
  total(): Money {
    return this.entries.reduce((sum, e) => sum.plus(e.amount), Money.zero('INR'));
  }

  size(): number {
    return this.entries.length;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '"Where did Rohan’s ₹180.50 come from?" is now `entriesFor("rohan")`, and "do the books add up?" is `total()`, which must be zero. `balanceOf` rebuilds a balance from the entries alone, to compare with the balance each account keeps.\n\nA transfer request ends in one of two ways.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'TransferStatus.java',
      caption: 'The two outcomes of a valid request.',
      code: `public enum TransferStatus {
    COMPLETED,
    INSUFFICIENT_FUNDS
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'transferStatus.ts',
          code: `type TransferStatus = 'COMPLETED' | 'INSUFFICIENT_FUNDS';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Not enough money is a normal answer, not a crash, so it’s a status rather than an exception. A broken request, such as an unknown account or a negative amount, is a bug in the caller, so it throws ([Designing error handling](lesson:error-handling)).\n\nThe `Transfer` record is what the wallet remembers under each key.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Transfer.java',
      caption: 'The result of one request, kept for retries.',
      code: `public record Transfer(String id, String idempotencyKey, String fromId, String toId, Money amount, TransferStatus status) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'transfer.ts',
          code: `type Transfer = {
  readonly id: string;
  readonly idempotencyKey: string;
  readonly fromId: string;
  readonly toId: string;
  readonly amount: Money;
  readonly status: TransferStatus;
};`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Finally, the `Wallet`, where the three hard problems are solved. Read `transfer` in three parts.\n\n**Validate first.** An unknown account or a bad amount throws before the key is touched, so the key isn’t used up and the client can fix the request and retry with it.\n\n**Claim the key.** `putIfAbsent` is atomic: of all the requests racing with key `k-102`, exactly one gets `null` back and does the work. Every other one receives the first one’s `CompletableFuture`, and `join()` waits for its result. A key reused for a different payment is refused.\n\n**Move the money under both locks, smaller id first.** `move` orders the two accounts by id, locks them in that order, and checks, debits, credits and posts while holding both. The `finally` blocks release the locks even if something throws.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Wallet.java',
      caption: 'Validation, idempotency keys and lock ordering in one entry point.',
      code: `import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

public class Wallet {
    public static final String EXTERNAL_ID = "external";

    private final Map<String, Account> accounts = new ConcurrentHashMap<>();
    private final Map<String, CompletableFuture<Transfer>> byKey = new ConcurrentHashMap<>();
    private final Ledger ledger = new Ledger();
    private final AtomicLong nextTransferId = new AtomicLong(1);

    public Wallet() {
        accounts.put(EXTERNAL_ID, new Account(EXTERNAL_ID, AccountType.EXTERNAL));
    }

    public Account openAccount(String id) {
        Account account = new Account(id, AccountType.CUSTOMER);
        if (accounts.putIfAbsent(id, account) != null) {
            throw new IllegalArgumentException("account already exists: " + id);
        }
        return account;
    }

    public Transfer topUp(String key, String accountId, Money amount) {
        return transfer(key, EXTERNAL_ID, accountId, amount);
    }

    public Transfer withdraw(String key, String accountId, Money amount) {
        return transfer(key, accountId, EXTERNAL_ID, amount);
    }

    public Transfer transfer(String key, String fromId, String toId, Money amount) {
        Account from = find(fromId);
        Account to = find(toId);
        if (from == to) {
            throw new IllegalArgumentException("cannot transfer to the same account");
        }
        if (!amount.currency().equals("INR") || !amount.isPositive()) {
            throw new IllegalArgumentException("amount must be a positive rupee amount, got " + amount);
        }

        CompletableFuture<Transfer> mine = new CompletableFuture<>();
        CompletableFuture<Transfer> earlier = byKey.putIfAbsent(key, mine);
        if (earlier != null) {
            Transfer first = earlier.join(); // waits if the first request is still running
            requireSameRequest(first, fromId, toId, amount);
            return first;
        }
        try {
            Transfer result = move(key, from, to, amount);
            mine.complete(result);
            return result;
        } catch (RuntimeException e) {
            byKey.remove(key, mine);       // let a later retry run again
            mine.completeExceptionally(e); // wake any request waiting on this key
            throw e;
        }
    }

    public Money balanceOf(String accountId) {
        return find(accountId).getBalance();
    }

    public List<LedgerEntry> history(String accountId) {
        return ledger.entriesFor(find(accountId).getId());
    }

    public Money ledgerBalanceOf(String accountId) {
        return ledger.balanceOf(find(accountId).getId());
    }

    public Money ledgerTotal() {
        return ledger.total();
    }

    public int ledgerSize() {
        return ledger.size();
    }

    private Transfer move(String key, Account from, Account to, Money amount) {
        String id = "t-" + nextTransferId.getAndIncrement();
        // Lock ordering: the smaller account id is always locked first.
        Account first = from.getId().compareTo(to.getId()) < 0 ? from : to;
        Account second = (first == from) ? to : from;
        first.lock();
        try {
            second.lock();
            try {
                if (!from.canDebit(amount)) {
                    return new Transfer(id, key, from.getId(), to.getId(), amount, TransferStatus.INSUFFICIENT_FUNDS);
                }
                from.debit(amount);
                to.credit(amount);
                ledger.post(id, from, to, amount);
                return new Transfer(id, key, from.getId(), to.getId(), amount, TransferStatus.COMPLETED);
            } finally {
                second.unlock();
            }
        } finally {
            first.unlock();
        }
    }

    private Account find(String id) {
        Account account = accounts.get(id);
        if (account == null) {
            throw new IllegalArgumentException("unknown account: " + id);
        }
        return account;
    }

    private static void requireSameRequest(Transfer first, String fromId, String toId, Money amount) {
        if (!first.fromId().equals(fromId) || !first.toId().equals(toId) || !first.amount().equals(amount)) {
            throw new IllegalArgumentException("key " + first.idempotencyKey() + " was already used for a different transfer");
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'wallet.ts',
          code: `class Wallet {
  static readonly EXTERNAL_ID = 'external';

  private readonly accounts = new Map<string, Account>();
  private readonly byKey = new Map<string, Transfer>();
  private readonly ledger = new Ledger();
  private nextTransferId = 1;

  constructor() {
    this.accounts.set(Wallet.EXTERNAL_ID, new Account(Wallet.EXTERNAL_ID, 'EXTERNAL'));
  }

  openAccount(id: string): Account {
    if (this.accounts.has(id)) {
      throw new RangeError(\`account already exists: \${id}\`);
    }
    const account = new Account(id, 'CUSTOMER');
    this.accounts.set(id, account);
    return account;
  }

  topUp(key: string, accountId: string, amount: Money): Transfer {
    return this.transfer(key, Wallet.EXTERNAL_ID, accountId, amount);
  }

  withdraw(key: string, accountId: string, amount: Money): Transfer {
    return this.transfer(key, accountId, Wallet.EXTERNAL_ID, amount);
  }

  transfer(key: string, fromId: string, toId: string, amount: Money): Transfer {
    const from = this.find(fromId);
    const to = this.find(toId);
    if (from === to) {
      throw new RangeError('cannot transfer to the same account');
    }
    if (amount.currency() !== 'INR' || !amount.isPositive()) {
      throw new RangeError(\`amount must be a positive rupee amount, got \${amount}\`);
    }

    const earlier = this.byKey.get(key);
    if (earlier !== undefined) {
      Wallet.requireSameRequest(earlier, fromId, toId, amount);
      return earlier;
    }
    const result = this.move(key, from, to, amount);
    this.byKey.set(key, result);
    return result;
  }

  balanceOf(accountId: string): Money {
    return this.find(accountId).getBalance();
  }

  history(accountId: string): readonly LedgerEntry[] {
    return this.ledger.entriesFor(this.find(accountId).getId());
  }

  ledgerBalanceOf(accountId: string): Money {
    return this.ledger.balanceOf(this.find(accountId).getId());
  }

  ledgerTotal(): Money {
    return this.ledger.total();
  }

  ledgerSize(): number {
    return this.ledger.size();
  }

  private move(key: string, from: Account, to: Account, amount: Money): Transfer {
    const id = \`t-\${this.nextTransferId++}\`;
    const base = { id, idempotencyKey: key, fromId: from.getId(), toId: to.getId(), amount };
    if (!from.canDebit(amount)) {
      return { ...base, status: 'INSUFFICIENT_FUNDS' };
    }
    from.debit(amount);
    to.credit(amount);
    this.ledger.post(id, from, to, amount);
    return { ...base, status: 'COMPLETED' };
  }

  private find(id: string): Account {
    const account = this.accounts.get(id);
    if (account === undefined) {
      throw new RangeError(\`unknown account: \${id}\`);
    }
    return account;
  }

  private static requireSameRequest(first: Transfer, fromId: string, toId: string, amount: Money): void {
    if (first.fromId !== fromId || first.toId !== toId || !first.amount.equals(amount)) {
      throw new RangeError(\`key \${first.idempotencyKey} was already used for a different transfer\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Every movement of money, top-ups and withdrawals included, goes through `transfer`, so the key check, the lock order and the ledger can never be skipped.\n\nThe `catch` block handles a failure nobody expects, such as an overflow. It removes the key so a later retry can run, and wakes any request waiting on the key so none waits forever. In TypeScript, no two calls can overlap, so a plain `Map` of finished results is enough.\n\nNow Asha’s day as a demo.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'A top-up, a payment and its retry, a refusal, a misused key and a withdrawal.',
      code: `public class Main {
    public static void main(String[] args) {
        Wallet wallet = new Wallet();
        wallet.openAccount("asha");
        wallet.openAccount("rohan");

        show(wallet.topUp("k-101", "asha", Money.ofRupees(500)));
        show(wallet.transfer("k-102", "asha", "rohan", Money.of(18050, "INR")));
        show(wallet.transfer("k-102", "asha", "rohan", Money.of(18050, "INR"))); // the app retries
        show(wallet.transfer("k-103", "asha", "rohan", Money.ofRupees(400)));
        try {
            wallet.transfer("k-102", "asha", "rohan", Money.ofRupees(50));
        } catch (IllegalArgumentException e) {
            System.out.println("refused: " + e.getMessage());
        }
        show(wallet.withdraw("k-201", "rohan", Money.ofRupees(100)));

        System.out.println("balances: asha " + wallet.balanceOf("asha") + ", rohan " + wallet.balanceOf("rohan")
                + ", external " + wallet.balanceOf(Wallet.EXTERNAL_ID));
        System.out.println("asha's history:");
        for (LedgerEntry e : wallet.history("asha")) {
            System.out.println("  #" + e.sequence() + " " + e.transferId() + " " + e.amount() + " -> " + e.balanceAfter());
        }
        System.out.println("ledger total: " + wallet.ledgerTotal());
        System.out.println("asha's balance matches her entries: " + wallet.ledgerBalanceOf("asha").equals(wallet.balanceOf("asha")));
    }

    private static void show(Transfer t) {
        System.out.println(t.id() + " " + t.fromId() + " -> " + t.toId() + " " + t.amount() + " " + t.status());
    }
}
// t-1 external -> asha ₹500 COMPLETED
// t-2 asha -> rohan ₹180.50 COMPLETED
// t-2 asha -> rohan ₹180.50 COMPLETED
// t-3 asha -> rohan ₹400 INSUFFICIENT_FUNDS
// refused: key k-102 was already used for a different transfer
// t-4 rohan -> external ₹100 COMPLETED
// balances: asha ₹319.50, rohan ₹80.50, external -₹400
// asha's history:
//   #2 t-1 ₹500 -> ₹500
//   #3 t-2 -₹180.50 -> ₹319.50
// ledger total: ₹0
// asha's balance matches her entries: true`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function show(t: Transfer): void {
  console.log(\`\${t.id} \${t.fromId} -> \${t.toId} \${t.amount} \${t.status}\`);
}

const wallet = new Wallet();
wallet.openAccount('asha');
wallet.openAccount('rohan');

show(wallet.topUp('k-101', 'asha', Money.ofRupees(500)));
show(wallet.transfer('k-102', 'asha', 'rohan', Money.of(18050, 'INR')));
show(wallet.transfer('k-102', 'asha', 'rohan', Money.of(18050, 'INR'))); // the app retries
show(wallet.transfer('k-103', 'asha', 'rohan', Money.ofRupees(400)));
try {
  wallet.transfer('k-102', 'asha', 'rohan', Money.ofRupees(50));
} catch (e) {
  if (e instanceof Error) console.log(\`refused: \${e.message}\`);
}
show(wallet.withdraw('k-201', 'rohan', Money.ofRupees(100)));

console.log(\`balances: asha \${wallet.balanceOf('asha')}, rohan \${wallet.balanceOf('rohan')}, external \${wallet.balanceOf(Wallet.EXTERNAL_ID)}\`);
console.log("asha's history:");
for (const e of wallet.history('asha')) {
  console.log(\`  #\${e.sequence} \${e.transferId} \${e.amount} -> \${e.balanceAfter}\`);
}
console.log(\`ledger total: \${wallet.ledgerTotal()}\`);
console.log(\`asha's balance matches her entries: \${wallet.ledgerBalanceOf('asha').equals(wallet.balanceOf('asha'))}\`);
// t-1 external -> asha ₹500 COMPLETED
// t-2 asha -> rohan ₹180.50 COMPLETED
// t-2 asha -> rohan ₹180.50 COMPLETED
// t-3 asha -> rohan ₹400 INSUFFICIENT_FUNDS
// refused: key k-102 was already used for a different transfer
// t-4 rohan -> external ₹100 COMPLETED
// balances: asha ₹319.50, rohan ₹80.50, external -₹400
// asha's history:
//   #2 t-1 ₹500 -> ₹500
//   #3 t-2 -₹180.50 -> ₹319.50
// ledger total: ₹0
// asha's balance matches her entries: true`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The top-up moved ₹500 from external to Asha as `t-1`. The retry of `k-102` printed `t-2` a second time: it’s the stored result of the first call, so Rohan was paid once. The ₹400 payment was refused, because Asha had only ₹319.50 left, and its answer is stored under `k-103` so a retry hears the same thing. The misused key `k-102`, sent with ₹50, was rejected: a key names one payment, never "whatever comes next".\n\nExternal sits at −₹400: ₹500 came in, ₹100 went out to Rohan’s bank, and Asha’s ₹319.50 plus Rohan’s ₹80.50 is exactly ₹400. That’s why the ledger total is ₹0. Asha’s history starts at entry 2, because entry 1 is the external side of her top-up.',
    },
    {
      kind: 'text',
      text: 'The last demo runs on real threads, so it’s Java only. Two threads pay in opposite directions 400 times each, the exact shape that deadlocked in the diagram. Then eight threads send the same request with the same key at once, like an app retrying too eagerly on a flaky network.\n\n`try (ExecutorService pool = ...)` uses a Java 19 feature: an `ExecutorService` can be closed like a file, and its `close()` method "waits until all tasks have completed execution", as its documentation puts it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ConcurrentDemo.java',
      caption: 'Java only: opposite payments on two threads, then one key sent from eight threads at once.',
      code: `import java.util.ArrayList;
import java.util.Set;
import java.util.TreeSet;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class ConcurrentDemo {
    public static void main(String[] args) throws Exception {
        Wallet wallet = new Wallet();
        wallet.openAccount("asha");
        wallet.openAccount("rohan");
        wallet.topUp("seed-1", "asha", Money.ofRupees(500));
        wallet.topUp("seed-2", "rohan", Money.ofRupees(500));

        // Part 1: two threads pay in opposite directions, 400 times each.
        List<Future<?>> tasks = new ArrayList<>();
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            tasks.add(pool.submit(() -> payMany(wallet, "a", "asha", "rohan")));
            tasks.add(pool.submit(() -> payMany(wallet, "r", "rohan", "asha")));
        } // close() waits for both tasks
        for (Future<?> task : tasks) {
            task.get(); // rethrows anything a task threw
        }
        System.out.println("after 800 opposite payments: asha " + wallet.balanceOf("asha")
                + ", rohan " + wallet.balanceOf("rohan"));
        System.out.println("ledger entries: " + wallet.ledgerSize() + ", total " + wallet.ledgerTotal());

        // Part 2: the same request, with the same key, from eight threads at once.
        List<Future<Transfer>> calls = new ArrayList<>();
        try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
            for (int i = 0; i < 8; i++) {
                calls.add(pool.submit(() -> wallet.transfer("k-bill", "asha", "rohan", Money.ofRupees(250))));
            }
        }
        Set<String> ids = new TreeSet<>();
        for (Future<Transfer> call : calls) {
            ids.add(call.get().id());
        }
        System.out.println("8 calls with key k-bill returned transfers " + ids);
        System.out.println("asha " + wallet.balanceOf("asha") + ", rohan " + wallet.balanceOf("rohan"));
    }

    private static void payMany(Wallet wallet, String prefix, String fromId, String toId) {
        for (int i = 1; i <= 400; i++) {
            Transfer t = wallet.transfer(prefix + "-" + i, fromId, toId, Money.ofRupees(1));
            if (t.status() != TransferStatus.COMPLETED) {
                throw new IllegalStateException("unexpected " + t);
            }
        }
    }
}
// after 800 opposite payments: asha ₹500, rohan ₹500
// ledger entries: 1604, total ₹0
// 8 calls with key k-bill returned transfers [t-803]
// asha ₹250, rohan ₹750`,
    },
    {
      kind: 'text',
      text: '**What just happened.** The two threads interleaved their 800 payments differently on every run, yet the program always finished and printed the same lines. Each started with ₹500 and sends at most ₹400, so no payment ever ran short. The ledger holds 1,604 entries: 2 for each of the 802 transfers, top-ups included. Of the eight calls with `k-bill`, exactly one won `putIfAbsent` and moved ₹250; the other seven waited on its result and returned the same `t-803`.\n\nNow change one line in `move` to lock `from` first and `to` second. Run it a few times and, sooner or later, part 1 freezes forever: the deadlock from the diagram.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'TypeScript and async code',
      text: 'The TypeScript wallet needs no locks because `transfer` never `await`s. Real Node.js code would `await` a database or a fraud check mid-payment, and another payment could run in that gap. The fix is the same idea: an async mutex per account ([Locks, semaphores and deadlocks](lesson:locks-and-synchronization)), taken in account-id order.',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      columns: ['Decision', 'Pattern or principle', 'Why'],
      rows: [
        ['Every movement is two entries that sum to zero', 'Double-entry bookkeeping (Fowler’s Accounting Transaction)', 'Money can’t appear or vanish, and the books can be checked any time'],
        ['Append-only ledger; fixes are new transfers', 'Immutable history', 'Audits work and every balance can be rebuilt'],
        ['An `EXTERNAL` account for banks and cards', 'Overdraft rule per account type', 'Top-ups and withdrawals balance too'],
        ['`Money`, not a bare `long`', '[Value object](lesson:entities-and-value-objects)', 'No overflow or currency mix-ups; safe to share'],
        ['Results stored under idempotency keys', 'Idempotent receiver ([Delivery guarantees and idempotency](lesson:system-design/delivery-guarantees-and-idempotency))', 'Retries are safe; a reused key is caught'],
        ['Locks in account-id order, one per account', 'Lock ordering; fine-grained locking', 'No deadlock, and unrelated payments run in parallel'],
        ['One `transfer` for every movement', 'Single entry point ([Facade](lesson:facade)-like)', 'No new feature can skip keys, locks or the ledger'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** Keeping only the ledger, with no stored balances, is the purest design, but it slows down as history grows, so real systems usually store balances too and check them against the ledger, as `ledgerBalanceOf` does. A single global lock would also prevent deadlock, but every payment would wait for every other one. Optimistic locking with version numbers ([Designing thread-safe classes](lesson:thread-safe-design)) works well when conflicts are rare and is common in databases.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'How payment companies describe this',
      text: 'Stripe’s API accepts an `Idempotency-Key` header. For its v1 API, the documentation says Stripe "saves the status code and body of the first request made with a given idempotency key", and that retries with the same key return that saved response. It "compares incoming parameters to those of the original request and errors if they’re not the same". If incoming parameters fail validation, no result is saved, so the request can be retried. Our wallet follows the same three rules.\n\nIn 2024, Stripe described its internal Ledger system on its engineering blog. It says Ledger "is based on double-entry bookkeeping" and is "an immutable log of events": transactions published into it "cannot be deleted or modified".',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'list',
      items: [
        '**Check, then act, under the lock.** `canDebit` and `debit` run while both locks are held; a check made before taking them could be stale by the time the money moves.',
        '**Lock ordering everywhere.** The rule works only if every code path follows it, which is why top-ups and withdrawals go through `transfer`.',
        '**The ledger lock comes last.** `post` takes the ledger’s lock while account locks are held, and the ledger never asks for an account lock, so no cycle can form.',
        '**A hot account.** Every top-up and withdrawal locks the external account. Real systems split it, for example one external account per bank, or batch its entries.',
        '**Keys pile up.** `byKey` grows forever. Stripe’s documentation says keys can be removed once they’re at least 24 hours old; a real wallet stores each key with a timestamp and deletes old ones.',
        '**A database and many servers.** In production a payment is one database transaction: insert both entries, update both balances, store the key under a unique constraint, and lock rows with `SELECT ... FOR UPDATE` in account-id order ([Transactions and ACID](lesson:system-design/transactions-and-acid)). Row locks then protect every server, not just one process.',
      ],
    },
    {
      kind: 'think',
      question: 'A teammate suggests dropping idempotency keys. Instead, `transfer` would refuse a payment if the same payer sent the same amount to the same person in the last minute. What goes wrong?',
      answer: 'Two things. It blocks real payments: Asha may genuinely pay Rohan ₹20 for tea twice in a minute. And it doesn’t even stop duplicates under concurrency: two retries can both check "any similar payment?" before either is recorded, and both go through. That’s check-then-act again. An idempotency key names one *intent*, created once by the app when Asha first taps Pay, and `putIfAbsent` claims it atomically. Amount and time can’t do that job.',
    },
    {
      kind: 'think',
      question: 'If the ledger total were ever ₹1 instead of ₹0, what would you conclude?',
      answer: 'That some code wrote an entry without its opposite: money was created. Every transfer adds +x and −x, so only a bug can move the total. Double-entry turns that silent bug into a number you can alert on.',
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**Fees.** A ₹2 fee on a withdrawal becomes three entries: Rohan −₹102, external +₹100, a `fees` account +₹2. Fowler calls this a *multi-legged* transaction; the entries still add up to zero, and `post` would take a list of entries.',
        '**Refunds and reversals.** A refund is a new transfer in the opposite direction, linked to the original, like a correcting line in a passbook.',
        '**Holds.** A cab app may hold ₹300 at booking and charge ₹230 at the end. Add an `available` balance next to the total, and a `Hold` that moves money between them; the overdraft check uses the available balance.',
        '**Dated history.** Add a timestamp to each entry from an injected clock ([Designing for testability](lesson:designing-for-testability)).',
        '**Several currencies.** `Money` already refuses to mix currencies. Give each account a currency, and make an exchange a transfer between two accounts at a recorded rate.',
      ],
    },
  ],
  takeaways: [
    'Never just change a balance. Record every movement as ledger entries that add up to zero; a balance is a summary of its entries.',
    'An external account stands for money outside the wallet, so top-ups and withdrawals balance too, and the ledger always totals zero.',
    'Idempotency keys make retries safe: claim the key atomically, store the result, return it to every repeat, and refuse a key reused for a different payment.',
    'Check and move money while holding both account locks, always taken in account-id order, so opposite payments can’t deadlock.',
    'Not enough money is a stored result; a malformed request throws and doesn’t use up its key.',
  ],
  explainIt:
    'I model the wallet as a ledger, not a table of balances. Every transfer, top-ups and withdrawals included, posts two entries that add up to zero, with an external account standing for banks and cards, so money is never created or lost. Customer accounts never go below zero. Each request carries an idempotency key: the wallet claims it with an atomic `putIfAbsent` and stores the result, so a retry gets the same answer. To move money, it locks both accounts in account-id order, then checks, debits, credits and posts while holding both; the fixed order removes the circular wait. In production this becomes one database transaction with row locks in id order and a unique constraint on the key.',
  references: [
    {
      title: 'Accounting Transaction',
      url: 'https://martinfowler.com/eaaDev/AccountingTransaction.html',
      source: 'Martin Fowler',
      note: 'Two-legged and multi-legged transactions whose entries must sum to zero, with Java code.',
    },
    {
      title: 'Idempotent requests',
      url: 'https://docs.stripe.com/api/idempotent_requests',
      source: 'Stripe API reference',
      note: 'A production idempotency-key contract: what is saved, when parameters must match, and when keys expire.',
    },
    {
      title: 'Ledger: Stripe’s system for tracking and validating money movement',
      url: 'https://stripe.dev/blog/ledger-stripe-system-for-tracking-and-validating-money-movement',
      source: 'Stripe engineering blog',
      note: 'How a payments company uses an immutable, double-entry log to check that money is accounted for. Advanced.',
    },
    {
      title: 'ReentrantLock (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html',
      source: 'Oracle Java API documentation',
      note: 'The lock used per account, including `isHeldByCurrentThread` for checking that a lock is held.',
    },
    {
      title: 'ConcurrentHashMap (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html',
      source: 'Oracle Java API documentation',
      note: 'The atomic `putIfAbsent` that claims an idempotency key.',
    },
  ],
});
