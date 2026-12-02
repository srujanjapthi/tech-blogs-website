import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram ---------- */

const cAtm: DiagramNode = {
  id: 'atm',
  label: 'Atm',
  kind: 'class',
  x: 400,
  y: 110,
  members: [
    '- state: AtmState',
    '- card: Card',
    '- transactions: List<Transaction>',
    '---',
    '+ insertCard(card: Card): String',
    '+ enterPin(pin: String): String',
    '+ withdraw(amountRupees: int): String',
    '+ checkBalance(): String',
    '+ ejectCard(): String',
  ],
  info: '**Atm** is the machine the customer talks to. Each method checks the current state first, then does its work and moves to the next state. It returns the text for the screen.',
};

const cState: DiagramNode = {
  id: 'state',
  label: 'AtmState',
  kind: 'class',
  stereotype: 'enum',
  x: 90,
  y: 80,
  hidden: true,
  members: ['IDLE', 'CARD_INSERTED', 'AUTHENTICATED'],
  info: '**AtmState**: the three states of a session. No card; card in but PIN not yet accepted; PIN accepted.',
};

const cCard: DiagramNode = {
  id: 'card',
  label: 'Card',
  kind: 'class',
  x: 110,
  y: 240,
  hidden: true,
  members: ['- number: String'],
  info: '**Card** is a record with the card number. The ATM holds at most one card at a time.',
};

const cBank: DiagramNode = {
  id: 'bank',
  label: 'BankService',
  kind: 'class',
  stereotype: 'interface',
  x: 212,
  y: 350,
  hidden: true,
  members: [
    '+ verifyPin(cardNumber: String, pin: String): PinResult',
    '+ getBalancePaise(cardNumber: String): long',
    '+ withdraw(cardNumber: String, amountPaise: long): boolean',
  ],
  info: '**BankService** is everything the ATM needs from the bank. The ATM never sees a balance field or a stored PIN: it asks.',
};

const cMemBank: DiagramNode = {
  id: 'membank',
  label: 'InMemoryBank',
  kind: 'class',
  x: 285,
  y: 522,
  hidden: true,
  members: [
    '+ static MAX_PIN_ATTEMPTS: int',
    '- pins: Map<String, String>',
    '- balances: Map<String, Long>',
    '- failedAttempts: Map<String, Integer>',
  ],
  info: '**InMemoryBank** is a simple bank for the demo and for tests. A real one would call the bank’s servers over the network.',
};

const cPin: DiagramNode = {
  id: 'pin',
  label: 'PinResult',
  kind: 'class',
  stereotype: 'enum',
  x: 65,
  y: 522,
  hidden: true,
  members: ['CORRECT', 'WRONG', 'BLOCKED'],
  info: '**PinResult** is the bank’s answer to one PIN attempt. BLOCKED covers both the attempt that used up the last try and every attempt after it.',
};

const cNotes: DiagramNode = {
  id: 'notes',
  label: 'NoteDispenser',
  kind: 'class',
  x: 614,
  y: 385,
  hidden: true,
  members: [
    '- noteValue: int',
    '- count: int',
    '- next: NoteDispenser',
    '---',
    '+ plan(amount: int): Optional<Map<Integer, Integer>>',
    '+ release(plan: Map<Integer, Integer>): void',
  ],
  info: '**NoteDispenser** is one link in the chain: the cassette for one kind of note. Its `next` field points to the link for the next smaller note, or is `null` at the end.',
};

const cTx: DiagramNode = {
  id: 'tx',
  label: 'Transaction',
  kind: 'class',
  x: 700,
  y: 80,
  hidden: true,
  members: ['- id: int', '- cardNumber: String', '- type: TransactionType', '- amountPaise: long', '- success: boolean'],
  info: '**Transaction** is an unchangeable record of one request: a balance check or a withdrawal, and whether it worked.',
};

const cTxType: DiagramNode = {
  id: 'txtype',
  label: 'TransactionType',
  kind: 'class',
  stereotype: 'enum',
  x: 700,
  y: 250,
  hidden: true,
  members: ['BALANCE_INQUIRY', 'WITHDRAWAL'],
  info: '**TransactionType** says what kind of request a record is about.',
};

/* ---------- Diagram 2: the session states ---------- */

const sIdle: DiagramNode = { id: 'Idle', label: 'Idle', kind: 'generic', x: 100, y: 220, w: 140, info: 'No card in the machine. The ATM waits for the next person in the queue.' };
const sCard: DiagramNode = { id: 'CardInserted', label: 'CardInserted', kind: 'generic', x: 400, y: 220, w: 140, info: 'A card is in, and the ATM is waiting for the right PIN.' };
const sAuth: DiagramNode = { id: 'Authenticated', label: 'Authenticated', kind: 'generic', x: 700, y: 220, w: 150, info: 'The bank accepted the PIN. The customer can check the balance and withdraw cash, as often as they like.' };

/* ---------- Diagram 3 and 4: withdrawing cash ---------- */

const rCode: DiagramNode = { id: 'code', label: 'Your code', sublabel: 'the keypad', kind: 'generic', x: 90, y: 200, w: 140, info: 'The keypad and screen. It calls the ATM’s methods and shows what they return.' };
const rAtm: DiagramNode = { id: 'atm', label: 'atm: Atm', kind: 'object', x: 320, y: 200, w: 140, info: 'The ATM, in state AUTHENTICATED for Ravi’s card, 4000-0001.' };
const rBank: DiagramNode = { id: 'bank', label: 'bank: InMemoryBank', kind: 'object', x: 320, y: 350, w: 190, info: 'The bank. It owns Ravi’s balance and decides whether the money can be taken.' };
const rD500: DiagramNode = { id: 'd500', label: 'd500: NoteDispenser', kind: 'object', x: 620, y: 70, w: 200, info: 'The first link: the ₹500 cassette. Its `next` is the ₹200 link.' };
const rD200: DiagramNode = { id: 'd200', label: 'd200: NoteDispenser', kind: 'object', x: 620, y: 200, w: 200, info: 'The second link: the ₹200 cassette. Its `next` is the ₹100 link.' };
const rD100: DiagramNode = { id: 'd100', label: 'd100: NoteDispenser', kind: 'object', x: 620, y: 330, w: 200, info: 'The last link: the ₹100 cassette. Its `next` is `null`.' };

/* ---------- Diagram 5: two refusals ---------- */

const fCash: DiagramNode = {
  id: 'cash',
  label: 'cash: NoteDispenser',
  sublabel: '₹500 → ₹200 → ₹100',
  kind: 'object',
  x: 620,
  y: 200,
  w: 200,
  info: 'The ATM’s `cash` field: the ₹500 link at the head of the chain. The ₹200 and ₹100 links sit behind it and plan exactly as in the diagrams above.',
};

/* ---------- Diagram 6: two withdrawals at once ---------- */

const kAtm: DiagramNode = { id: 'atm', label: 'atm: Atm', kind: 'object', x: 140, y: 100, w: 150, info: 'Ravi at the ATM. The notes are planned, so `Atm.withdraw` asks the bank for 50000 paise.' };
const kApp: DiagramNode = { id: 'app', label: 'Mobile app', sublabel: 'a ₹500 payment', kind: 'mobile', x: 140, y: 300, w: 150, info: 'A ₹500 payment from Ravi’s account through his bank’s mobile app, at the very same moment. It calls the same `withdraw` on the bank.' };
const kBank: DiagramNode = { id: 'bank', label: 'bank: InMemoryBank', kind: 'object', x: 540, y: 200, w: 200, info: 'One bank object shared by every ATM and app. Each call runs on its own thread.' };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s the first of the month: salary day. At 8 pm there’s a queue of six at the ATM next to the kirana store in Ravi’s lane. Ravi checks his balance first: ₹2,000. His salary hasn’t come in yet, but the milkman and the cable bill won’t wait. He asks for ₹800, and three notes slide out: ₹500, ₹200 and ₹100. Then he asks for ₹600, and gets three ₹200 notes.\n\nWhy not ₹500 + ₹100 the second time? That would be fewer notes. Because the first withdrawal took the last ₹100 note in the machine, and the ATM noticed.',
    },
    {
      kind: 'text',
      text: 'Under that ordinary moment sit three separate design problems. The ATM must remember where the customer is in the session, so it never pays cash before a PIN is accepted. It must count wrong PINs in a way a thief can’t get around. And it must work out which notes to pay, from cassettes that run low, without paying half an amount and then failing.\n\nWe’ll solve each one with a small, focused design: an enum of states with a guard in each method, a bank interface that owns the PIN rules, and a chain of note dispensers, a variant of the [Chain of responsibility](lesson:chain-of-responsibility) pattern.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Counting notes from your wallet',
      text: 'You owe the chemist ₹600. Your wallet has three pockets: one with a ₹500 note, one with three ₹200 notes, and an empty one where the ₹100s usually go. You reach for the ₹500 first, because big notes mean fewer notes. That leaves ₹100 to find. The ₹200s are too big and the ₹100 pocket is empty. So you put the ₹500 back and count out three ₹200s instead.\n\nNotice two things. You worked pocket by pocket, biggest notes first. And you counted the notes in your hand before giving anything to the chemist, so putting the ₹500 back cost nothing.',
    },
    {
      kind: 'table',
      caption: 'Every move with the wallet has a partner in the ATM.',
      columns: ['With your wallet', 'In the ATM'],
      rows: [
        ['One pocket per kind of note', 'One `NoteDispenser` per cassette, linked in a chain'],
        ['Starting with the biggest notes', 'The chain starts at the ₹500 link'],
        ['"₹500 from here, I still need ₹100"', 'The ₹500 link asks the next link to `plan(100)`'],
        ['Putting the ₹500 back when you get stuck', 'Backtracking: trying one note fewer'],
        ['Counting in your hand before you pay', '`plan` changes nothing; `release` takes the notes out'],
      ],
    },
    {
      kind: 'text',
      text: 'Hold on to the wallet: the cash part of this design is exactly that habit, written as code. **Count in your hand first; hand over only when the count works.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Session', meaning: 'Everything between inserting a card and taking it back.' },
        { term: 'Guard', meaning: 'A check at the start of a method that refuses the request if the object is in the wrong state.' },
        { term: 'Cassette', meaning: 'The box inside an ATM that holds a stack of notes. In this design, each cassette holds one kind of note.' },
        { term: 'Dispenser chain', meaning: 'A row of cassette handlers, largest note first. Each pays what it can and passes the rest to the next.' },
        { term: 'Debit', meaning: 'Taking money out of an account. The bank does this; the ATM only asks.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Clarifying questions and the answers we design for.',
      columns: ['Question', 'Answer for this project'],
      rows: [
        ['What can a customer do?', 'Insert a card, enter the PIN, check the balance, withdraw cash, take the card back.'],
        ['How many wrong PINs are allowed?', 'Three wrong PINs in a row block the card. The ATM then keeps it.'],
        ['Which notes does the machine hold?', '₹500, ₹200 and ₹100 notes, in limited numbers.'],
        ['Which amounts can be withdrawn?', 'Multiples of ₹100, the smallest note, that the notes in the machine can make exactly, if the account has the money.'],
        ['Who owns balances and PINs?', 'The bank. The ATM asks the bank through an interface.'],
        ['What is recorded?', 'Every balance check and every withdrawal the ATM tries, successful or not. A mistyped amount is rejected before that.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** the session states, PIN checks with a limit, balance checks, withdrawals with note planning, and a transaction log.',
        '**Out of scope:** deposits, transfers, printed receipts, network failures in detail, and real PIN encryption. The last sections say where they would go.',
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Simplified',
      text: 'This design passes the PIN to the bank as plain text so the code stays short. A real ATM never does that: the PIN pad encrypts the PIN inside the keypad itself, and the bank checks it inside tamper-resistant hardware called a hardware security module.',
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'table',
      caption: 'Each type and what it is responsible for.',
      columns: ['Type', 'Responsibility'],
      rows: [
        ['`Card`', 'The card number of the card in the slot.'],
        ['`PinResult`', 'The bank’s answer to a PIN: correct, wrong, or blocked.'],
        ['`BankService`', 'The interface to the bank: check a PIN, read a balance, take money.'],
        ['`InMemoryBank`', 'A bank kept in memory, for the demo and for tests. Counts wrong PINs per card.'],
        ['`NoteDispenser`', 'One cassette in the chain. Plans which notes to pay, then releases them.'],
        ['`TransactionType`, `Transaction`', 'What kind of request it was, and an unchangeable record of it.'],
        ['`AtmState`', 'The three session states.'],
        ['`Atm`', 'The machine itself: guards each request by state and coordinates bank and dispensers.'],
      ],
    },
    { kind: 'heading', text: 'The class diagram' },
    {
      kind: 'diagram',
      diagram: {
        title: 'The ATM and its collaborators',
        width: 800,
        height: 580,
        nodes: [cAtm, cState, cCard, cBank, cPin, cMemBank, cNotes, cTx, cTxType],
        edges: [
          { id: 'atm-state', from: 'atm', to: 'state', relation: 'association', hidden: true },
          { id: 'atm-card', from: 'atm', to: 'card', relation: 'association', toLabel: '0..1', hidden: true },
          { id: 'atm-bank', from: 'atm', to: 'bank', relation: 'association', hidden: true },
          { id: 'bank-pin', from: 'bank', to: 'pin', relation: 'dependency', hidden: true },
          { id: 'mem-bank', from: 'membank', to: 'bank', relation: 'implements', hidden: true },
          { id: 'atm-notes', from: 'atm', to: 'notes', relation: 'association', hidden: true },
          { id: 'atm-tx', from: 'atm', to: 'tx', relation: 'composition', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 'tx-type', from: 'tx', to: 'txtype', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'The ATM',
            caption: '`Atm` has one method per customer action. Each returns the text to show on the screen.',
            focus: ['atm'],
          },
          {
            title: 'Where the session is',
            caption: 'The `state` field holds one of three `AtmState` values. Every method checks it before doing anything.',
            show: ['state', 'atm-state'],
            focus: ['atm', 'state'],
            activeEdges: ['atm-state'],
          },
          {
            title: 'At most one card',
            caption: 'The `card` field is empty in IDLE and set in the other two states. The multiplicity `0..1` says exactly that.',
            show: ['card', 'atm-card'],
            focus: ['atm', 'card'],
            activeEdges: ['atm-card'],
          },
          {
            title: 'The bank behind an interface',
            caption: 'The ATM talks to the bank only through `BankService`, held in its `bank` field. It can check a PIN, read a balance in paise, and ask to take money.',
            show: ['bank', 'atm-bank'],
            focus: ['atm', 'bank'],
            activeEdges: ['atm-bank'],
          },
          {
            title: 'The bank’s answer to a PIN',
            caption: '`verifyPin` returns a `PinResult`: CORRECT, WRONG or BLOCKED. The dashed arrow is a dependency, because the interface only uses the enum as a return type.',
            show: ['pin', 'bank-pin'],
            focus: ['bank', 'pin'],
            activeEdges: ['bank-pin'],
          },
          {
            title: 'A bank for tests',
            caption: '`InMemoryBank` implements the interface with three maps: PINs, balances and wrong-PIN counts, each keyed by card number. The limit `MAX_PIN_ATTEMPTS` is underlined because it’s static. Counting lives here, in the bank, and not in the ATM.',
            show: ['membank', 'mem-bank'],
            focus: ['membank', 'bank'],
            activeEdges: ['mem-bank'],
          },
          {
            title: 'The cash dispenser chain',
            caption: 'The ATM’s `cash` field holds the first `NoteDispenser`, for ₹500 notes. Its `next` field points to the ₹200 link, and that one to the ₹100 link. A link to its own class is drawn here as a field.',
            show: ['notes', 'atm-notes'],
            focus: ['atm', 'notes'],
            activeEdges: ['atm-notes'],
          },
          {
            title: 'The transaction log',
            caption: 'The ATM creates a `Transaction` for every request it tries and keeps it in its own list, which is composition. Records never change once written.',
            show: ['tx', 'atm-tx'],
            focus: ['atm', 'tx'],
            activeEdges: ['atm-tx'],
          },
          {
            title: 'What kind of request',
            caption: 'Each record says what was asked, with a `TransactionType`: BALANCE_INQUIRY or WITHDRAWAL. A refused withdrawal is still a record, with `success` set to false.',
            show: ['txtype', 'tx-type'],
            focus: ['tx', 'txtype'],
            activeEdges: ['tx-type'],
          },
          {
            title: 'The whole design',
            caption: '`Atm` keeps the session and coordinates. The bank owns PINs and money, the chain owns the notes, and the log keeps what happened. Each rule has exactly one home.',
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Look at what the `Atm` box doesn’t hold: no balance, no stored PIN, no note counts. It knows where the session is and whom to ask. **The ATM remembers the session; the bank remembers the money.**',
    },
    { kind: 'heading', text: 'The session states' },
    {
      kind: 'text',
      text: 'The session has three states. The state diagram shows which action moves the ATM between them. Text in square brackets is a guard, the condition for that move, as in [State diagrams](lesson:state-diagrams).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Idle, CardInserted, Authenticated',
        width: 800,
        height: 440,
        nodes: [sIdle, sCard, sAuth],
        edges: [
          { id: 'i-c', from: 'Idle', to: 'CardInserted', label: 'insertCard', curve: -40, hidden: true },
          { id: 'c-a', from: 'CardInserted', to: 'Authenticated', label: 'enterPin [correct]', hidden: true },
          { id: 'c-i-eject', from: 'CardInserted', to: 'Idle', label: 'ejectCard', curve: -40, hidden: true },
          { id: 'c-i-block', from: 'CardInserted', to: 'Idle', label: 'enterPin [blocked]', curve: -100, hidden: true },
          { id: 'a-i', from: 'Authenticated', to: 'Idle', label: 'ejectCard', curve: 150, hidden: true },
        ],
        steps: [
          {
            title: 'Waiting for a card',
            caption: 'The ATM starts in Idle. The only useful action is inserting a card.',
            focus: ['Idle'],
            nodeState: { Idle: { tone: 'ok', badge: 'start' } },
          },
          {
            title: 'A card goes in',
            caption: '`insertCard` stores the card and moves to CardInserted. The screen asks for the PIN.',
            show: ['i-c'],
            focus: ['Idle', 'CardInserted'],
            activeEdges: ['i-c'],
          },
          {
            title: 'A wrong PIN',
            caption: 'Ravi’s thumb slips and he types 1111. The bank answers WRONG, so the ATM stays in CardInserted and asks again. The bank, not the ATM, counts the miss.',
            focus: ['CardInserted'],
            nodeState: { CardInserted: { tone: 'warn', badge: 'WRONG' } },
            inspect: [{ label: 'Screen', content: 'Wrong PIN, try again', language: 'text' }],
          },
          {
            title: 'The right PIN',
            caption: 'He types 1234. The bank answers CORRECT and resets the count of misses, and the ATM moves to Authenticated.',
            show: ['c-a'],
            focus: ['CardInserted', 'Authenticated'],
            activeEdges: ['c-a'],
          },
          {
            title: 'Changed my mind',
            caption: '`ejectCard` in CardInserted gives the card back and returns to Idle.',
            show: ['c-i-eject'],
            focus: ['CardInserted', 'Idle'],
            activeEdges: ['c-i-eject'],
          },
          {
            title: 'Too many wrong PINs',
            caption: 'On the third wrong PIN in a row, the bank answers BLOCKED. The ATM keeps the card and returns to Idle.',
            show: ['c-i-block'],
            focus: ['CardInserted', 'Idle'],
            activeEdges: ['c-i-block'],
            nodeState: { CardInserted: { tone: 'error', badge: 'card kept' } },
          },
          {
            title: 'Using the account',
            caption: '`checkBalance` and `withdraw` work only in Authenticated, and both stay there. Ravi can make several withdrawals in one session.',
            focus: ['Authenticated'],
            nodeState: { Authenticated: { tone: 'busy', badge: 'cash, balance' } },
          },
          {
            title: 'Done',
            caption: '`ejectCard` ends the session from Authenticated too, and the ATM is back in Idle for the next person in the queue.',
            show: ['a-i'],
            focus: ['Authenticated', 'Idle'],
            activeEdges: ['a-i'],
          },
          {
            title: 'The wrong button, politely refused',
            caption: 'Press Withdraw with no card in, and the guard at the top of `withdraw` answers "Insert a card first" without changing anything. Cash can only come out in Authenticated, because that’s the only state where `withdraw` gets past its guard.',
            focus: ['Idle'],
            nodeState: { Idle: { tone: 'warn', badge: 'refused' } },
            inspect: [{ label: 'Screen', content: 'Insert a card first', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Why not one class per state, as in [Project: Vending machine](lesson:project-vending-machine)? Look at the diagram. Almost every action is allowed in exactly one state and refused in the others. A guard at the top of each method says that in one line. Refactoring.Guru makes the same point about the State pattern: "Applying the pattern can be overkill if a state machine has only a few states or rarely changes."\n\nIf states multiply later (out of cash, maintenance, deposit in progress), switching to state classes is a contained refactoring. **Three states and five buttons: an enum and a guard are enough.**',
    },
    { kind: 'heading', text: 'Key flow: Ravi withdraws ₹800' },
    {
      kind: 'text',
      text: 'Ravi is authenticated. The machine holds two ₹500 notes, five ₹200 notes and one ₹100 note. He asks for ₹800. The rule that keeps this safe is the wallet habit, **plan, then commit**. First the ATM works out which notes it would pay, changing nothing. Then it asks the bank to debit the account. Only if both succeed does it release the notes.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Plan the notes, debit the account, release the notes',
        width: 800,
        height: 400,
        nodes: [rCode, rAtm, rBank, rD500, rD200, rD100],
        edges: [
          { id: 'c-a', from: 'code', to: 'atm' },
          { id: 'a-b', from: 'atm', to: 'bank' },
          { id: 'a-5', from: 'atm', to: 'd500' },
          { id: '5-2', from: 'd500', to: 'd200' },
          { id: '2-1', from: 'd200', to: 'd100' },
        ],
        steps: [
          {
            title: 'Ravi asks for ₹800',
            caption: 'The keypad calls `atm.withdraw(800)`. The state is AUTHENTICATED, so the guard lets it through, and 800 is a multiple of ₹100.',
            focus: ['code', 'atm'],
            activeEdges: ['c-a'],
            packets: [{ path: ['code', 'atm'], label: 'withdraw(800)' }],
          },
          {
            title: 'Plan with the first link',
            caption: 'The ATM asks the head of the chain for a plan. Planning changes no counts.',
            focus: ['atm', 'd500'],
            activeEdges: ['a-5'],
            packets: [{ path: ['atm', 'd500'], label: 'plan(800)' }],
            inspect: [{ label: 'Cassettes', content: '₹500 x 2\n₹200 x 5\n₹100 x 1', language: 'text' }],
          },
          {
            title: '₹500 link: one note',
            caption: 'At most one ₹500 note fits in 800, and the cassette has two. It tries one note and passes the remaining ₹300 to the next link.',
            focus: ['d500', 'd200'],
            activeEdges: ['5-2'],
            nodeState: { d500: { tone: 'busy', badge: 'try 1 x ₹500' } },
            packets: [{ path: ['d500', 'd200'], label: 'plan(300)' }],
          },
          {
            title: '₹200 link: one note',
            caption: 'One ₹200 note fits in 300. It passes the remaining ₹100 on.',
            focus: ['d200', 'd100'],
            activeEdges: ['2-1'],
            nodeState: { d200: { tone: 'busy', badge: 'try 1 x ₹200' } },
            packets: [{ path: ['d200', 'd100'], label: 'plan(100)' }],
          },
          {
            title: '₹100 link: done',
            caption: 'One ₹100 note makes exactly 100, with nothing left. The last link answers with its part of the plan.',
            focus: ['d200', 'd100'],
            activeEdges: ['2-1'],
            nodeState: { d100: { tone: 'ok', badge: '1 x ₹100' } },
            packets: [{ path: ['d100', 'd200'], label: '{100: 1}', tone: 'response' }],
          },
          {
            title: 'The plan grows on the way back',
            caption: 'The ₹200 link adds its note and returns the plan to the ₹500 link.',
            focus: ['d500', 'd200'],
            activeEdges: ['5-2'],
            nodeState: { d200: { tone: 'ok', badge: '1 x ₹200' } },
            packets: [{ path: ['d200', 'd500'], label: '{200: 1, 100: 1}', tone: 'response' }],
          },
          {
            title: 'The full plan',
            caption: 'The ₹500 link adds its note and hands the complete plan to the ATM. Still, no note has moved: the notes are only counted in the hand.',
            focus: ['atm', 'd500'],
            activeEdges: ['a-5'],
            nodeState: { d500: { tone: 'ok', badge: '1 x ₹500' } },
            packets: [{ path: ['d500', 'atm'], label: '1x500,1x200,1x100', tone: 'response' }],
          },
          {
            title: 'The bank debits the account',
            caption: 'The machine can pay, so the ATM asks the bank to take 80000 paise (₹800). The bank checks the balance and debits it in one step.',
            focus: ['atm', 'bank'],
            activeEdges: ['a-b'],
            packets: [
              { path: ['atm', 'bank'], label: 'withdraw(80000)' },
              { path: ['bank', 'atm'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Account 4000-0001', content: 'before = 200000 paise (₹2,000)\nafter  = 120000 paise (₹1,200)', language: 'text' }],
          },
          {
            title: 'Release the notes',
            caption: 'Now the ATM commits the plan. `release` travels down the chain, and each link takes its own notes out of its cassette. The ₹100 cassette is now empty.',
            focus: ['atm', 'd500', 'd200', 'd100'],
            activeEdges: ['a-5', '5-2', '2-1'],
            nodeState: { d100: { tone: 'warn', badge: 'now empty' } },
            packets: [{ path: ['atm', 'd500', 'd200', 'd100'], label: 'release(plan)', tone: 'data' }],
            inspect: [{ label: 'Cassettes', content: '₹500 x 1\n₹200 x 4\n₹100 x 0', language: 'text' }],
          },
          {
            title: 'Cash out',
            caption: 'The ATM records a successful withdrawal and tells Ravi to take the cash. Plan, debit, release: each step ran only after the one before it worked.',
            focus: ['code', 'atm'],
            activeEdges: ['c-a'],
            packets: [{ path: ['atm', 'code'], label: 'Take ₹800', tone: 'response' }],
            inspect: [
              { label: 'Screen', content: 'Take ₹800: 1 x ₹500, 1 x ₹200, 1 x ₹100', language: 'text' },
              { label: 'Transaction log', content: '#1 4000-0001 BALANCE_INQUIRY 0 OK\n#2 4000-0001 WITHDRAWAL 80000 OK', language: 'text' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'If the plan had failed, the bank would never have been asked. If the bank had refused, no note would have moved. **Either way, nothing is half done.**',
    },
    { kind: 'heading', text: 'When the biggest note is the wrong choice' },
    {
      kind: 'text',
      text: 'Each link takes as many of its notes as fit, then passes the rest on. With ₹500, ₹200 and ₹100 notes, and plenty of each, that simple rule is all you need. It never gets stuck, because ₹100 notes can pay any remainder that’s a multiple of ₹100. It also uses the fewest notes: ₹500, ₹200 and ₹100 behave like ₹5, ₹2 and ₹1 coins, a set where largest-first is always best.\n\nThe trouble is that cassettes run out. After Ravi’s ₹800, the ₹100 cassette is empty. Now ask for ₹600 the simple way: one ₹500 leaves ₹100, and nothing left in the machine can pay ₹100. The simple chain says "cannot pay", even though three ₹200 notes are sitting right there.',
    },
    {
      kind: 'text',
      text: 'So each link tries its largest count first and, if the rest of the chain can’t pay what’s left, tries one note fewer, all the way down to zero. Trying a choice, and undoing it when it leads nowhere, is called **backtracking**. It’s the ₹500 note going back into your wallet.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Planning ₹600 with the ₹100 cassette empty',
        width: 800,
        height: 400,
        nodes: [rAtm, rD500, rD200, rD100],
        edges: [
          { id: 'a-5', from: 'atm', to: 'd500' },
          { id: '5-2', from: 'd500', to: 'd200' },
          { id: '2-1', from: 'd200', to: 'd100' },
        ],
        steps: [
          {
            title: 'Plan ₹600',
            caption: 'Ravi asks for ₹600, and the ATM asks the chain to plan it. The cassettes hold one ₹500, four ₹200s and no ₹100s.',
            focus: ['atm', 'd500'],
            activeEdges: ['a-5'],
            packets: [{ path: ['atm', 'd500'], label: 'plan(600)' }],
            inspect: [{ label: 'Cassettes', content: '₹500 x 1\n₹200 x 4\n₹100 x 0', language: 'text' }],
          },
          {
            title: 'Try one ₹500 note',
            caption: 'One ₹500 note fits in 600, and the cassette has one. The ₹500 link tries it first and asks the ₹200 link to pay the remaining ₹100.',
            focus: ['d500', 'd200'],
            activeEdges: ['5-2'],
            nodeState: { d500: { tone: 'busy', badge: 'try 1 x ₹500' } },
            packets: [{ path: ['d500', 'd200'], label: 'plan(100)' }],
          },
          {
            title: '₹200 notes are too big',
            caption: 'No ₹200 note fits in ₹100, so the ₹200 link uses zero notes and passes all ₹100 on to the last link.',
            focus: ['d200', 'd100'],
            activeEdges: ['2-1'],
            nodeState: { d200: { tone: 'busy', badge: 'try 0 x ₹200' } },
            packets: [{ path: ['d200', 'd100'], label: 'plan(100)' }],
          },
          {
            title: 'The ₹100 cassette is empty',
            caption: 'The ₹100 link has no notes, and there is no link after it. It answers: no plan.',
            focus: ['d200', 'd100'],
            activeEdges: ['2-1'],
            nodeState: { d100: { tone: 'error', badge: 'empty' } },
            packets: [{ path: ['d100', 'd200'], label: 'no plan', tone: 'error' }],
          },
          {
            title: 'No plan from here either',
            caption: 'The ₹200 link has already tried its only possible count, zero. With nothing else to try, it passes "no plan" back up.',
            focus: ['d500', 'd200'],
            activeEdges: ['5-2'],
            nodeState: { d200: { tone: 'error', badge: 'nothing to try' } },
            packets: [{ path: ['d200', 'd500'], label: 'no plan', tone: 'error' }],
          },
          {
            title: 'Put the ₹500 back',
            caption: 'The ₹500 link undoes its choice and tries zero notes. Now it asks the ₹200 link to pay all ₹600.',
            focus: ['d500', 'd200'],
            activeEdges: ['5-2'],
            nodeState: { d500: { tone: 'warn', badge: 'try 0 x ₹500' } },
            packets: [{ path: ['d500', 'd200'], label: 'plan(600)' }],
          },
          {
            title: 'Three ₹200 notes',
            caption: 'Three ₹200 notes make exactly 600, and the cassette has four. Nothing is left over, so the ₹100 link isn’t even asked. The answer goes back up.',
            focus: ['d500', 'd200'],
            activeEdges: ['5-2'],
            nodeState: { d200: { tone: 'ok', badge: '3 x ₹200' } },
            packets: [{ path: ['d200', 'd500'], label: '{200: 3}', tone: 'response' }],
          },
          {
            title: 'The plan reaches the ATM',
            caption: 'The ₹500 link adds nothing and passes the plan up. The ATM will pay three ₹200 notes, and so far no note has moved. From here it’s the ₹800 story again: the bank debits ₹600, then `release` takes out the three notes.',
            focus: ['atm', 'd500'],
            activeEdges: ['a-5'],
            nodeState: { d500: { tone: 'ok', badge: '0 x ₹500' } },
            packets: [{ path: ['d500', 'atm'], label: '{200: 3}', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'This is a variant of Chain of responsibility. In the classic form, a request passes along the chain until one handler deals with it. Refactoring.Guru also describes a form in which "In addition to processing a request, handlers pass the request further along the chain." That’s the form used here: each link handles its own note and passes the rest on. **Biggest notes first, but be ready to put one back.**',
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'The types follow in dependency order, one per file. The bank works in paise, like every amount in this course. Withdrawals are asked for in whole rupees, because notes come in whole rupees, and must be a multiple of ₹100, the smallest note.\n\nA card is a value with one field, so it’s a record in Java. TypeScript uses a class with a public `readonly` field of the same name.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Card.java',
      caption: 'The card in the slot.',
      code: `public record Card(String number) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'card.ts',
          code: `class Card {
  readonly number: string;

  constructor(number: string) {
    this.number = number;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The bank’s three possible answers to a PIN. BLOCKED covers both "this attempt used up the last try" and "the card was already blocked".',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PinResult.java',
      caption: 'What the bank says about a PIN.',
      code: `public enum PinResult {
    CORRECT,
    WRONG,
    BLOCKED
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'pinResult.ts',
          code: `type PinResult = 'CORRECT' | 'WRONG' | 'BLOCKED';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The bank interface is all the ATM knows about the bank. Notice what’s missing: no way to read a stored PIN, and no way to set a balance. The ATM can only ask.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'BankService.java',
      caption: 'Everything the ATM needs from the bank.',
      code: `public interface BankService {
    PinResult verifyPin(String cardNumber, String pin);

    long getBalancePaise(String cardNumber);

    /** Takes the money if the balance covers it. Returns false otherwise. */
    boolean withdraw(String cardNumber, long amountPaise);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'bankService.ts',
          code: `interface BankService {
  verifyPin(cardNumber: string, pin: string): PinResult;
  getBalancePaise(cardNumber: string): number;
  /** Takes the money if the balance covers it. Returns false otherwise. */
  withdraw(cardNumber: string, amountPaise: number): boolean;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The in-memory bank counts wrong PINs per card. The count lives here, not in the ATM, for a security reason. If each ATM counted on its own, a thief with a stolen card could try three PINs at every machine in town. The bank sees every attempt, so the limit holds everywhere. A correct PIN resets the count.\n\nIn Java, every method is `synchronized`. Many ATMs share one bank, and the concurrency section explains why that matters for `withdraw`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'InMemoryBank.java',
      caption: 'A bank kept in memory, for the demo and for tests.',
      code: `import java.util.HashMap;
import java.util.Map;

public class InMemoryBank implements BankService {
    public static final int MAX_PIN_ATTEMPTS = 3;

    private final Map<String, String> pins = new HashMap<>();
    private final Map<String, Long> balances = new HashMap<>();
    private final Map<String, Integer> failedAttempts = new HashMap<>();

    public synchronized void openAccount(String cardNumber, String pin, long balancePaise) {
        pins.put(cardNumber, pin);
        balances.put(cardNumber, balancePaise);
        failedAttempts.put(cardNumber, 0);
    }

    @Override
    public synchronized PinResult verifyPin(String cardNumber, String pin) {
        int failed = failedAttempts.getOrDefault(cardNumber, -1);
        if (failed < 0) {
            throw new IllegalArgumentException("Unknown card " + cardNumber);
        }
        if (failed >= MAX_PIN_ATTEMPTS) {
            return PinResult.BLOCKED;
        }
        if (pins.get(cardNumber).equals(pin)) {
            failedAttempts.put(cardNumber, 0);
            return PinResult.CORRECT;
        }
        failedAttempts.put(cardNumber, failed + 1);
        return failed + 1 >= MAX_PIN_ATTEMPTS ? PinResult.BLOCKED : PinResult.WRONG;
    }

    @Override
    public synchronized long getBalancePaise(String cardNumber) {
        Long balance = balances.get(cardNumber);
        if (balance == null) {
            throw new IllegalArgumentException("Unknown card " + cardNumber);
        }
        return balance;
    }

    @Override
    public synchronized boolean withdraw(String cardNumber, long amountPaise) {
        long balance = getBalancePaise(cardNumber);
        if (amountPaise > balance) {
            return false;
        }
        balances.put(cardNumber, balance - amountPaise);
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'inMemoryBank.ts',
          code: `class InMemoryBank implements BankService {
  static readonly MAX_PIN_ATTEMPTS = 3;

  private readonly pins = new Map<string, string>();
  private readonly balances = new Map<string, number>();
  private readonly failedAttempts = new Map<string, number>();

  openAccount(cardNumber: string, pin: string, balancePaise: number): void {
    this.pins.set(cardNumber, pin);
    this.balances.set(cardNumber, balancePaise);
    this.failedAttempts.set(cardNumber, 0);
  }

  verifyPin(cardNumber: string, pin: string): PinResult {
    const failed = this.failedAttempts.get(cardNumber);
    if (failed === undefined) {
      throw new RangeError(\`Unknown card \${cardNumber}\`);
    }
    if (failed >= InMemoryBank.MAX_PIN_ATTEMPTS) {
      return 'BLOCKED';
    }
    if (this.pins.get(cardNumber) === pin) {
      this.failedAttempts.set(cardNumber, 0);
      return 'CORRECT';
    }
    this.failedAttempts.set(cardNumber, failed + 1);
    return failed + 1 >= InMemoryBank.MAX_PIN_ATTEMPTS ? 'BLOCKED' : 'WRONG';
  }

  getBalancePaise(cardNumber: string): number {
    const balance = this.balances.get(cardNumber);
    if (balance === undefined) {
      throw new RangeError(\`Unknown card \${cardNumber}\`);
    }
    return balance;
  }

  withdraw(cardNumber: string, amountPaise: number): boolean {
    const balance = this.getBalancePaise(cardNumber);
    if (amountPaise > balance) {
      return false;
    }
    this.balances.set(cardNumber, balance - amountPaise);
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Follow a stolen card through `verifyPin`. First guess: the count goes from 0 to 1, answer WRONG. Second guess: 2, WRONG. Third guess: 3, which reaches the limit, answer BLOCKED. Any later attempt, at any ATM, stops at the `failed >= MAX_PIN_ATTEMPTS` check before the PIN is even compared.\n\nNow the chain. One class serves every link, because the links differ only in note value and count. Subclasses such as `FiveHundredDispenser` would add files without adding behavior.',
    },
    {
      kind: 'text',
      text: '`plan` is the backtracking search from the diagram, the wallet in code. It starts with as many notes as fit and the cassette holds, and counts down to zero. For each count it asks the rest of the chain to pay what’s left. The first count that works wins, so larger notes are preferred. The plan is a map from note value to number of notes. Java’s `TreeMap` with `Comparator.reverseOrder()` keeps it sorted from the largest note down.\n\n`release` is the commit: each link subtracts its own notes and passes the plan on.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NoteDispenser.java',
      caption: 'One link in the chain: plan first, release later.',
      code: `import java.util.Comparator;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;

public class NoteDispenser {
    private final int noteValue;
    private int count;
    private final NoteDispenser next; // null for the last link

    public NoteDispenser(int noteValue, int count, NoteDispenser next) {
        this.noteValue = noteValue;
        this.count = count;
        this.next = next;
    }

    /** Finds notes from this link and the ones after it that add up to amount. Changes nothing. */
    public Optional<Map<Integer, Integer>> plan(int amount) {
        for (int notes = Math.min(count, amount / noteValue); notes >= 0; notes--) {
            int rest = amount - notes * noteValue;
            Optional<Map<Integer, Integer>> restPlan;
            if (rest == 0) {
                restPlan = Optional.of(new TreeMap<>(Comparator.reverseOrder()));
            } else if (next != null) {
                restPlan = next.plan(rest);
            } else {
                restPlan = Optional.empty();
            }
            if (restPlan.isPresent()) {
                if (notes > 0) {
                    restPlan.get().put(noteValue, notes);
                }
                return restPlan;
            }
        }
        return Optional.empty();
    }

    /** Takes the planned notes out of this cassette and the ones after it. */
    public void release(Map<Integer, Integer> plan) {
        count -= plan.getOrDefault(noteValue, 0);
        if (next != null) {
            next.release(plan);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'noteDispenser.ts',
          code: `class NoteDispenser {
  private readonly noteValue: number;
  private count: number;
  private readonly next: NoteDispenser | null;

  constructor(noteValue: number, count: number, next: NoteDispenser | null) {
    this.noteValue = noteValue;
    this.count = count;
    this.next = next;
  }

  /** Finds notes from this link and the ones after it that add up to amount. Changes nothing. */
  plan(amount: number): Map<number, number> | null {
    for (let notes = Math.min(this.count, Math.floor(amount / this.noteValue)); notes >= 0; notes--) {
      const rest = amount - notes * this.noteValue;
      let restPlan: Map<number, number> | null;
      if (rest === 0) {
        restPlan = new Map();
      } else if (this.next !== null) {
        restPlan = this.next.plan(rest);
      } else {
        restPlan = null;
      }
      if (restPlan !== null) {
        // Put this link's note first, so the plan reads from the largest note down.
        return notes > 0 ? new Map([[this.noteValue, notes], ...restPlan]) : restPlan;
      }
    }
    return null;
  }

  /** Takes the planned notes out of this cassette and the ones after it. */
  release(plan: ReadonlyMap<number, number>): void {
    this.count -= plan.get(this.noteValue) ?? 0;
    if (this.next !== null) {
      this.next.release(plan);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Trace ₹600 with one ₹500, four ₹200s and no ₹100s. The ₹500 link starts its loop at `Math.min(1, 600 / 500)`, which is 1, and asks for ₹100. That comes back empty, so the loop moves on to 0 notes and asks for ₹600. The ₹200 link starts at `Math.min(4, 600 / 200)`, which is 3, and the rest is zero, so it returns `{200: 3}`. Notice that `plan` never touches `count`. Only `release` does.\n\nThe two kinds of request the ATM records:',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'TransactionType.java',
      caption: 'Kinds of request.',
      code: `public enum TransactionType {
    BALANCE_INQUIRY,
    WITHDRAWAL
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'transactionType.ts',
          code: `type TransactionType = 'BALANCE_INQUIRY' | 'WITHDRAWAL';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A transaction record. Failed attempts are recorded too: a run of refused withdrawals is exactly what someone looking into a complaint wants to see.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Transaction.java',
      caption: 'An unchangeable record of one request.',
      code: `public record Transaction(int id, String cardNumber, TransactionType type, long amountPaise, boolean success) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'transaction.ts',
          code: `class Transaction {
  readonly id: number;
  readonly cardNumber: string;
  readonly type: TransactionType;
  readonly amountPaise: number;
  readonly success: boolean;

  constructor(id: number, cardNumber: string, type: TransactionType, amountPaise: number, success: boolean) {
    this.id = id;
    this.cardNumber = cardNumber;
    this.type = type;
    this.amountPaise = amountPaise;
    this.success = success;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The three session states.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AtmState.java',
      caption: 'Where the session is.',
      code: `public enum AtmState {
    IDLE,
    CARD_INSERTED,
    AUTHENTICATED
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'atmState.ts',
          code: `type AtmState = 'IDLE' | 'CARD_INSERTED' | 'AUTHENTICATED';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Finally the ATM. Every public method opens with a guard on `state`. `withdraw` then checks the amount, and follows plan, then commit: plan the notes, ask the bank, and release the notes only if both succeeded. `SMALLEST_NOTE` keeps the ₹100 rule in one named place. The Java `enterPin` uses a switch expression; `yield` gives the value of a case that needs several statements.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Atm.java',
      caption: 'The machine: a guard per method, and plan-then-commit for cash.',
      code: `import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public class Atm {
    public static final int SMALLEST_NOTE = 100;

    private final BankService bank;
    private final NoteDispenser cash;
    private final List<Transaction> transactions = new ArrayList<>();
    private AtmState state = AtmState.IDLE;
    private Card card; // null while no card is inside

    public Atm(BankService bank, NoteDispenser cash) {
        this.bank = bank;
        this.cash = cash;
    }

    public AtmState getState() {
        return state;
    }

    public List<Transaction> getTransactions() {
        return List.copyOf(transactions);
    }

    public String insertCard(Card card) {
        if (state != AtmState.IDLE) {
            return "Take the current card first";
        }
        this.card = card;
        state = AtmState.CARD_INSERTED;
        return "Enter your PIN";
    }

    public String enterPin(String pin) {
        if (state != AtmState.CARD_INSERTED) {
            return state == AtmState.IDLE ? "Insert a card first" : "PIN already accepted";
        }
        return switch (bank.verifyPin(card.number(), pin)) {
            case CORRECT -> {
                state = AtmState.AUTHENTICATED;
                yield "PIN accepted";
            }
            case WRONG -> "Wrong PIN, try again";
            case BLOCKED -> {
                card = null;
                state = AtmState.IDLE;
                yield "Card blocked and kept by the ATM";
            }
        };
    }

    public String checkBalance() {
        if (state != AtmState.AUTHENTICATED) {
            return refusal();
        }
        long paise = bank.getBalancePaise(card.number());
        log(TransactionType.BALANCE_INQUIRY, 0, true);
        return "Balance " + rupees(paise);
    }

    public String withdraw(int amountRupees) {
        if (state != AtmState.AUTHENTICATED) {
            return refusal();
        }
        if (amountRupees <= 0) {
            return "Enter an amount above zero";
        }
        if (amountRupees % SMALLEST_NOTE != 0) {
            return "Enter a multiple of ₹" + SMALLEST_NOTE;
        }
        long paise = amountRupees * 100L;
        Optional<Map<Integer, Integer>> notes = cash.plan(amountRupees);
        if (notes.isEmpty()) {
            log(TransactionType.WITHDRAWAL, paise, false);
            return "This ATM cannot pay ₹" + amountRupees;
        }
        if (!bank.withdraw(card.number(), paise)) {
            log(TransactionType.WITHDRAWAL, paise, false);
            return "Insufficient funds";
        }
        cash.release(notes.get());
        log(TransactionType.WITHDRAWAL, paise, true);
        return "Take ₹" + amountRupees + ": " + describe(notes.get());
    }

    public String ejectCard() {
        if (state == AtmState.IDLE) {
            return "No card inside";
        }
        card = null;
        state = AtmState.IDLE;
        return "Take your card";
    }

    private String refusal() {
        return state == AtmState.IDLE ? "Insert a card first" : "Enter your PIN first";
    }

    private void log(TransactionType type, long amountPaise, boolean success) {
        transactions.add(new Transaction(transactions.size() + 1, card.number(), type, amountPaise, success));
    }

    private static String rupees(long paise) {
        return paise % 100 == 0 ? "₹" + paise / 100 : String.format("₹%d.%02d", paise / 100, paise % 100);
    }

    private static String describe(Map<Integer, Integer> notes) {
        List<String> parts = new ArrayList<>();
        notes.forEach((value, count) -> parts.add(count + " x ₹" + value));
        return String.join(", ", parts);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'atm.ts',
          code: `class Atm {
  static readonly SMALLEST_NOTE = 100;

  private readonly bank: BankService;
  private readonly cash: NoteDispenser;
  private readonly transactions: Transaction[] = [];
  private state: AtmState = 'IDLE';
  private card: Card | null = null;

  constructor(bank: BankService, cash: NoteDispenser) {
    this.bank = bank;
    this.cash = cash;
  }

  getState(): AtmState {
    return this.state;
  }

  getTransactions(): readonly Transaction[] {
    return [...this.transactions];
  }

  insertCard(card: Card): string {
    if (this.state !== 'IDLE') {
      return 'Take the current card first';
    }
    this.card = card;
    this.state = 'CARD_INSERTED';
    return 'Enter your PIN';
  }

  enterPin(pin: string): string {
    if (this.state !== 'CARD_INSERTED' || this.card === null) {
      return this.state === 'IDLE' ? 'Insert a card first' : 'PIN already accepted';
    }
    switch (this.bank.verifyPin(this.card.number, pin)) {
      case 'CORRECT':
        this.state = 'AUTHENTICATED';
        return 'PIN accepted';
      case 'WRONG':
        return 'Wrong PIN, try again';
      case 'BLOCKED':
        this.card = null;
        this.state = 'IDLE';
        return 'Card blocked and kept by the ATM';
    }
  }

  checkBalance(): string {
    if (this.state !== 'AUTHENTICATED' || this.card === null) {
      return this.refusal();
    }
    const paise = this.bank.getBalancePaise(this.card.number);
    this.log(this.card, 'BALANCE_INQUIRY', 0, true);
    return \`Balance \${rupees(paise)}\`;
  }

  withdraw(amountRupees: number): string {
    if (this.state !== 'AUTHENTICATED' || this.card === null) {
      return this.refusal();
    }
    if (!Number.isInteger(amountRupees) || amountRupees <= 0) {
      return 'Enter an amount above zero';
    }
    if (amountRupees % Atm.SMALLEST_NOTE !== 0) {
      return \`Enter a multiple of ₹\${Atm.SMALLEST_NOTE}\`;
    }
    const paise = amountRupees * 100;
    const notes = this.cash.plan(amountRupees);
    if (notes === null) {
      this.log(this.card, 'WITHDRAWAL', paise, false);
      return \`This ATM cannot pay ₹\${amountRupees}\`;
    }
    if (!this.bank.withdraw(this.card.number, paise)) {
      this.log(this.card, 'WITHDRAWAL', paise, false);
      return 'Insufficient funds';
    }
    this.cash.release(notes);
    this.log(this.card, 'WITHDRAWAL', paise, true);
    return \`Take ₹\${amountRupees}: \${describe(notes)}\`;
  }

  ejectCard(): string {
    if (this.state === 'IDLE') {
      return 'No card inside';
    }
    this.card = null;
    this.state = 'IDLE';
    return 'Take your card';
  }

  private refusal(): string {
    return this.state === 'IDLE' ? 'Insert a card first' : 'Enter your PIN first';
  }

  private log(card: Card, type: TransactionType, amountPaise: number, success: boolean): void {
    this.transactions.push(new Transaction(this.transactions.length + 1, card.number, type, amountPaise, success));
  }
}

function rupees(paise: number): string {
  return paise % 100 === 0 ? \`₹\${paise / 100}\` : \`₹\${(paise / 100).toFixed(2)}\`;
}

function describe(notes: ReadonlyMap<number, number>): string {
  return [...notes].map(([value, count]) => \`\${count} x ₹\${value}\`).join(', ');
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Read `withdraw` from top to bottom and you can see the wallet habit: two cheap checks, then count (`plan`), then pay (`bank.withdraw`), and only then hand over (`release`). The TypeScript version also checks `this.card === null` in its guards. The state already rules that out, but the compiler can’t know that, and the check costs nothing. Its two formatting helpers are plain functions, since they use no fields.\n\nTime to replay salary day. The demo loads two ₹500 notes, five ₹200s and a single ₹100. Ravi makes the requests from the opening, plus a few that go wrong. Then someone who found Imran’s lost card at the bus stop tries three PINs.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Two sessions, with the printed output.',
      code: `public class Main {
    public static void main(String[] args) {
        InMemoryBank bank = new InMemoryBank();
        bank.openAccount("4000-0001", "1234", 200_000); // Ravi: ₹2,000 in paise
        bank.openAccount("4000-0002", "9999", 800_000); // Imran: ₹8,000 in paise

        NoteDispenser hundreds = new NoteDispenser(100, 1, null);
        NoteDispenser twoHundreds = new NoteDispenser(200, 5, hundreds);
        NoteDispenser fiveHundreds = new NoteDispenser(500, 2, twoHundreds);
        Atm atm = new Atm(bank, fiveHundreds);

        show(atm, "withdraw(800)", atm.withdraw(800));
        show(atm, "insertCard(4000-0001)", atm.insertCard(new Card("4000-0001")));
        show(atm, "enterPin(1111)", atm.enterPin("1111"));
        show(atm, "enterPin(1234)", atm.enterPin("1234"));
        show(atm, "checkBalance()", atm.checkBalance());
        show(atm, "withdraw(800)", atm.withdraw(800));
        show(atm, "withdraw(600)", atm.withdraw(600));
        show(atm, "withdraw(250)", atm.withdraw(250));
        show(atm, "withdraw(100)", atm.withdraw(100));
        show(atm, "withdraw(700)", atm.withdraw(700));
        show(atm, "ejectCard()", atm.ejectCard());

        show(atm, "insertCard(4000-0002)", atm.insertCard(new Card("4000-0002")));
        show(atm, "enterPin(0000)", atm.enterPin("0000"));
        show(atm, "enterPin(1111)", atm.enterPin("1111"));
        show(atm, "enterPin(2222)", atm.enterPin("2222"));

        for (Transaction t : atm.getTransactions()) {
            System.out.println("#" + t.id() + " " + t.cardNumber() + " " + t.type() + " "
                    + t.amountPaise() + " " + (t.success() ? "OK" : "FAILED"));
        }
    }

    private static void show(Atm atm, String call, String screen) {
        System.out.println(String.format("%-22s %-40s %s", call, screen, atm.getState()));
    }
}

// withdraw(800)          Insert a card first                      IDLE
// insertCard(4000-0001)  Enter your PIN                           CARD_INSERTED
// enterPin(1111)         Wrong PIN, try again                     CARD_INSERTED
// enterPin(1234)         PIN accepted                             AUTHENTICATED
// checkBalance()         Balance ₹2000                            AUTHENTICATED
// withdraw(800)          Take ₹800: 1 x ₹500, 1 x ₹200, 1 x ₹100  AUTHENTICATED
// withdraw(600)          Take ₹600: 3 x ₹200                      AUTHENTICATED
// withdraw(250)          Enter a multiple of ₹100                 AUTHENTICATED
// withdraw(100)          This ATM cannot pay ₹100                 AUTHENTICATED
// withdraw(700)          Insufficient funds                       AUTHENTICATED
// ejectCard()            Take your card                           IDLE
// insertCard(4000-0002)  Enter your PIN                           CARD_INSERTED
// enterPin(0000)         Wrong PIN, try again                     CARD_INSERTED
// enterPin(1111)         Wrong PIN, try again                     CARD_INSERTED
// enterPin(2222)         Card blocked and kept by the ATM         IDLE
// #1 4000-0001 BALANCE_INQUIRY 0 OK
// #2 4000-0001 WITHDRAWAL 80000 OK
// #3 4000-0001 WITHDRAWAL 60000 OK
// #4 4000-0001 WITHDRAWAL 10000 FAILED
// #5 4000-0001 WITHDRAWAL 70000 FAILED`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function show(atm: Atm, call: string, screen: string): void {
  console.log(\`\${call.padEnd(22)} \${screen.padEnd(40)} \${atm.getState()}\`);
}

const bank = new InMemoryBank();
bank.openAccount('4000-0001', '1234', 200_000); // Ravi: ₹2,000 in paise
bank.openAccount('4000-0002', '9999', 800_000); // Imran: ₹8,000 in paise

const hundreds = new NoteDispenser(100, 1, null);
const twoHundreds = new NoteDispenser(200, 5, hundreds);
const fiveHundreds = new NoteDispenser(500, 2, twoHundreds);
const atm = new Atm(bank, fiveHundreds);

show(atm, 'withdraw(800)', atm.withdraw(800));
show(atm, 'insertCard(4000-0001)', atm.insertCard(new Card('4000-0001')));
show(atm, 'enterPin(1111)', atm.enterPin('1111'));
show(atm, 'enterPin(1234)', atm.enterPin('1234'));
show(atm, 'checkBalance()', atm.checkBalance());
show(atm, 'withdraw(800)', atm.withdraw(800));
show(atm, 'withdraw(600)', atm.withdraw(600));
show(atm, 'withdraw(250)', atm.withdraw(250));
show(atm, 'withdraw(100)', atm.withdraw(100));
show(atm, 'withdraw(700)', atm.withdraw(700));
show(atm, 'ejectCard()', atm.ejectCard());

show(atm, 'insertCard(4000-0002)', atm.insertCard(new Card('4000-0002')));
show(atm, 'enterPin(0000)', atm.enterPin('0000'));
show(atm, 'enterPin(1111)', atm.enterPin('1111'));
show(atm, 'enterPin(2222)', atm.enterPin('2222'));

for (const t of atm.getTransactions()) {
  console.log(\`#\${t.id} \${t.cardNumber} \${t.type} \${t.amountPaise} \${t.success ? 'OK' : 'FAILED'}\`);
}

// withdraw(800)          Insert a card first                      IDLE
// insertCard(4000-0001)  Enter your PIN                           CARD_INSERTED
// enterPin(1111)         Wrong PIN, try again                     CARD_INSERTED
// enterPin(1234)         PIN accepted                             AUTHENTICATED
// checkBalance()         Balance ₹2000                            AUTHENTICATED
// withdraw(800)          Take ₹800: 1 x ₹500, 1 x ₹200, 1 x ₹100  AUTHENTICATED
// withdraw(600)          Take ₹600: 3 x ₹200                      AUTHENTICATED
// withdraw(250)          Enter a multiple of ₹100                 AUTHENTICATED
// withdraw(100)          This ATM cannot pay ₹100                 AUTHENTICATED
// withdraw(700)          Insufficient funds                       AUTHENTICATED
// ejectCard()            Take your card                           IDLE
// insertCard(4000-0002)  Enter your PIN                           CARD_INSERTED
// enterPin(0000)         Wrong PIN, try again                     CARD_INSERTED
// enterPin(1111)         Wrong PIN, try again                     CARD_INSERTED
// enterPin(2222)         Card blocked and kept by the ATM         IDLE
// #1 4000-0001 BALANCE_INQUIRY 0 OK
// #2 4000-0001 WITHDRAWAL 80000 OK
// #3 4000-0001 WITHDRAWAL 60000 OK
// #4 4000-0001 WITHDRAWAL 10000 FAILED
// #5 4000-0001 WITHDRAWAL 70000 FAILED`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Ravi’s very first request was refused, because no card was in yet. After one wrong PIN and one right one, his ₹800 matched the first flow diagram and took the only ₹100 note. His ₹600 matched the second: the ₹500 link backed off, and three ₹200s came out.\n\nThen the failures, each for a different reason. The ₹250 request was refused at once, since it isn’t a multiple of ₹100. The ₹100 request passed that check, but the machine was down to one ₹500 and one ₹200, so the plan failed. The ₹700 request could be planned as ₹500 + ₹200, but Ravi had only ₹600 left, so the bank said no and no note moved. Finally, the third wrong guess on Imran’s card blocked it, and the ATM kept it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two refusals, and no note moves',
        width: 800,
        height: 420,
        nodes: [rCode, rAtm, rBank, fCash],
        edges: [
          { id: 'c-a', from: 'code', to: 'atm' },
          { id: 'a-b', from: 'atm', to: 'bank' },
          { id: 'a-c', from: 'atm', to: 'cash' },
        ],
        steps: [
          {
            title: '₹100, with no ₹100 notes',
            caption: 'After the ₹800 and the ₹600, the machine holds one ₹500 and one ₹200, and Ravi has ₹600 left. He asks for ₹100. The state guard and both amount checks pass.',
            focus: ['code', 'atm'],
            activeEdges: ['c-a'],
            packets: [{ path: ['code', 'atm'], label: 'withdraw(100)' }],
            inspect: [
              { label: 'Cassettes', content: '₹500 x 1\n₹200 x 1\n₹100 x 0', language: 'text' },
              { label: 'Account 4000-0001', content: 'balance = 60000 paise (₹600)', language: 'text' },
            ],
          },
          {
            title: 'Plan first',
            caption: 'As always, the ATM asks the chain for a plan before anything else.',
            focus: ['atm', 'cash'],
            activeEdges: ['a-c'],
            packets: [{ path: ['atm', 'cash'], label: 'plan(100)' }],
          },
          {
            title: 'No plan',
            caption: '₹500 and ₹200 notes are too big for ₹100, and the ₹100 cassette is empty. Every link answers "no plan", just as the ₹100 link did in the ₹600 trace.',
            focus: ['atm', 'cash'],
            activeEdges: ['a-c'],
            nodeState: { cash: { tone: 'error', badge: 'can’t make ₹100' } },
            packets: [{ path: ['cash', 'atm'], label: 'no plan', tone: 'error' }],
          },
          {
            title: 'The bank is never asked',
            caption: 'The ATM logs a failed withdrawal and shows "This ATM cannot pay ₹100". Ravi’s account wasn’t touched, because the bank was never asked.',
            focus: ['code', 'atm'],
            activeEdges: ['c-a'],
            nodeState: { bank: { note: 'not asked' } },
            packets: [{ path: ['atm', 'code'], label: 'cannot pay ₹100', tone: 'error' }],
            inspect: [{ label: 'Transaction log', content: '#4 4000-0001 WITHDRAWAL 10000 FAILED', language: 'text' }],
          },
          {
            title: '₹700, more than he has',
            caption: 'Next Ravi asks for ₹700. It’s a multiple of ₹100, so the checks pass again.',
            focus: ['code', 'atm'],
            activeEdges: ['c-a'],
            packets: [{ path: ['code', 'atm'], label: 'withdraw(700)' }],
          },
          {
            title: 'The machine can pay it',
            caption: 'The chain plans one ₹500 and one ₹200, exactly ₹700. Planning moves no note.',
            focus: ['atm', 'cash'],
            activeEdges: ['a-c'],
            nodeState: { cash: { tone: 'ok', badge: '₹500 + ₹200' } },
            packets: [
              { path: ['atm', 'cash'], label: 'plan(700)' },
              { path: ['cash', 'atm'], label: '{500: 1, 200: 1}', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Ask the bank',
            caption: 'The plan worked, so the ATM asks the bank to take 70000 paise from Ravi’s account.',
            focus: ['atm', 'bank'],
            activeEdges: ['a-b'],
            packets: [{ path: ['atm', 'bank'], label: 'withdraw(70000)' }],
          },
          {
            title: 'The bank says no',
            caption: '70000 is more than the 60000 paise in the account, so the bank changes nothing and returns false.',
            focus: ['atm', 'bank'],
            activeEdges: ['a-b'],
            nodeState: { bank: { tone: 'error', badge: 'only ₹600' } },
            packets: [{ path: ['bank', 'atm'], label: 'false', tone: 'error' }],
            inspect: [{ label: 'Account 4000-0001', content: 'balance = 60000 paise (₹600), unchanged', language: 'text' }],
          },
          {
            title: 'Insufficient funds, and every note stays',
            caption: '`release` is never called, so both notes stay in their cassettes, and the log gets a failed record. In both refusals, the machine and the account end exactly as they started.',
            focus: ['code', 'atm'],
            activeEdges: ['c-a'],
            packets: [{ path: ['atm', 'code'], label: 'Insufficient funds', tone: 'error' }],
            inspect: [
              { label: 'Cassettes', content: '₹500 x 1\n₹200 x 1\n₹100 x 0', language: 'text' },
              { label: 'Transaction log', content: '#5 4000-0001 WITHDRAWAL 70000 FAILED', language: 'text' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The log holds five records, with amounts in paise. The ₹250 request isn’t there: a mistyped amount is turned away before the ATM tries anything.',
    },
    {
      kind: 'think',
      question: 'Late at night, only ₹500 notes are left in the machine. A customer asks for ₹1,200. What happens, and is the answer right?',
      answer: 'The plan fails, so the screen says "This ATM cannot pay ₹1200". With only ₹500 notes, every amount the machine can pay is a multiple of ₹500, and ₹1,200 isn’t. So the answer is right, and the backtracking search proves it by trying every count before giving up.\n\nA friendlier ATM could suggest the nearest amounts it can pay, ₹1,000 or ₹1,500, by planning those too.',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      caption: 'The main decisions, the pattern or principle behind each, and why.',
      columns: ['Decision', 'Pattern or principle', 'Why'],
      rows: [
        ['Session states as an enum with a guard per method', 'State machine, kept simple', 'Each action is valid in one or two states. A guard says so in one line. Move to the [State](lesson:state) pattern if states multiply.'],
        ['The bank behind `BankService`', '[Dependency inversion](lesson:dependency-inversion)', 'The ATM can be tested with `InMemoryBank`, and the real bank client can change without touching `Atm`.'],
        ['PIN attempts counted by the bank', 'Put the rule where all the data is', 'Only the bank sees every attempt on a card, at every ATM. Counting in the ATM would let a thief reset the limit by changing machines.'],
        ['Note cassettes as a chain', '[Chain of responsibility](lesson:chain-of-responsibility), variant', 'Adding a cassette for another note is one more link. `Atm` only knows the head of the chain.'],
        ['Plan, then commit', 'All or nothing', 'No note leaves the machine unless the bank has debited the account, and no account is debited for cash the machine can’t pay.'],
        ['Records for `Card` and `Transaction`', '[Value objects](lesson:entities-and-value-objects)', 'A logged transaction must never change after the fact.'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** A chain with no backtracking is shorter, and it’s what many textbook answers show. With full cassettes of ₹500, ₹200 and ₹100 notes, it would even be enough. But it quietly fails whenever the ₹100 cassette runs dry, as Ravi’s ₹600 showed, so the few extra lines are worth it.\n\nThe ATM could also debit the bank first and plan the notes second. Then a plan that fails needs a refund call to the bank, which can itself fail. Planning first avoids that whole problem.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'One ATM serves one customer at a time, so the `Atm` object itself isn’t shared between threads. The bank is a different story. Two ATMs, or an ATM and a mobile app, can withdraw from the same account at the same moment. Without a lock, both could read a balance of ₹600, both decide ₹500 is fine, and both write ₹100. The account would pay out ₹1,000 and lose track of ₹500.\n\nThat’s why `withdraw` in `InMemoryBank` checks and debits inside one `synchronized` method: the check and the change happen as one step. A real bank does the same with database transactions, as in [Transactions and ACID](lesson:system-design/transactions-and-acid). [Locks, semaphores and deadlocks](lesson:locks-and-synchronization) covers the Java tools.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two ₹500 withdrawals at once: without a lock, then with one',
        width: 800,
        height: 400,
        nodes: [kAtm, kApp, kBank],
        edges: [
          { id: 'a-b', from: 'atm', to: 'bank' },
          { id: 'p-b', from: 'app', to: 'bank' },
        ],
        steps: [
          {
            title: 'Two requests, one account',
            caption: 'Ravi’s account holds ₹600. At the same moment, the ATM and the mobile app each ask the bank for ₹500. Each call runs on its own thread. First, imagine `withdraw` without `synchronized`.',
            focus: ['atm', 'app', 'bank'],
            activeEdges: ['a-b', 'p-b'],
            packets: [
              { path: ['atm', 'bank'], label: 'withdraw(50000)' },
              { path: ['app', 'bank'], label: 'withdraw(50000)' },
            ],
            inspect: [{ label: 'Account 4000-0001', content: 'balance = 60000 paise (₹600)', language: 'text' }],
          },
          {
            title: 'Both read ₹600',
            caption: 'The ATM’s thread reads the balance: 60000 paise. Before it writes anything, the app’s thread reads it too, and also sees 60000.',
            focus: ['bank'],
            nodeState: { bank: { tone: 'warn', badge: 'two readers' } },
            inspect: [{ label: 'Inside withdraw', content: 'ATM thread:  balance = 60000\napp thread:  balance = 60000', language: 'text' }],
          },
          {
            title: 'Both write ₹100',
            caption: 'Each thread checks 50000 against the 60000 it read, decides there’s enough, and writes 60000 − 50000 = 10000. The second write lands on top of the first.',
            focus: ['bank'],
            nodeState: { bank: { tone: 'error', badge: 'balance ₹100' } },
            inspect: [{ label: 'Inside withdraw', content: 'ATM thread:  writes 10000\napp thread:  writes 10000', language: 'text' }],
          },
          {
            title: 'Both say yes',
            caption: 'Both calls return true. The ATM releases ₹500 and the app pays ₹500: ₹1,000 has left an account that held ₹600, and the balance still says ₹100. The bank has lost track of ₹500.',
            focus: ['atm', 'app', 'bank'],
            activeEdges: ['a-b', 'p-b'],
            nodeState: { bank: { tone: 'error', badge: '₹500 untracked' } },
            packets: [
              { path: ['bank', 'atm'], label: 'true', tone: 'response' },
              { path: ['bank', 'app'], label: 'true', tone: 'response' },
            ],
          },
          {
            title: 'Again, with synchronized',
            caption: 'Now the real `InMemoryBank`, where `withdraw` is `synchronized`. Same ₹600, same two requests at the same moment.',
            focus: ['atm', 'app', 'bank'],
            activeEdges: ['a-b', 'p-b'],
            packets: [
              { path: ['atm', 'bank'], label: 'withdraw(50000)' },
              { path: ['app', 'bank'], label: 'withdraw(50000)' },
            ],
            inspect: [{ label: 'Account 4000-0001', content: 'balance = 60000 paise (₹600)', language: 'text' }],
          },
          {
            title: 'One thread at a time',
            caption: 'Say the ATM’s thread gets the bank’s lock first. The app’s thread must wait outside `withdraw` until the lock is free.',
            focus: ['atm', 'app', 'bank'],
            nodeState: {
              bank: { tone: 'busy', badge: 'locked by ATM' },
              app: { tone: 'warn', badge: 'waiting' },
            },
          },
          {
            title: 'Check and debit as one step',
            caption: 'With nobody else inside, the ATM’s thread reads 60000, takes 50000 and writes 10000. It returns true and gives up the lock.',
            focus: ['atm', 'bank'],
            activeEdges: ['a-b'],
            nodeState: { bank: { tone: 'ok', badge: 'balance ₹100' } },
            packets: [{ path: ['bank', 'atm'], label: 'true', tone: 'response' }],
          },
          {
            title: 'The second request sees the truth',
            caption: 'Now the app’s thread gets the lock and reads 10000. ₹500 is more than ₹100, so it returns false and the payment is refused. ₹500 left the account once, and every rupee is accounted for.',
            focus: ['app', 'bank'],
            activeEdges: ['p-b'],
            packets: [{ path: ['bank', 'app'], label: 'false', tone: 'error' }],
            inspect: [{ label: 'Account 4000-0001', content: 'balance = 10000 paise (₹100)', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'list',
      items: [
        '**Network timeout after a debit:** the ATM asks the bank to withdraw, and the reply is lost. Retrying could debit twice. Real systems send a unique ID with each request so the bank can spot a repeat, as in [Delivery guarantees and idempotency](lesson:system-design/delivery-guarantees-and-idempotency).',
        '**Cash jam after a debit:** the notes were planned but didn’t come out. The ATM must tell the bank to reverse the withdrawal. That needs a `reverse` method on `BankService` and a transaction ID to reverse.',
        '**Blocked card:** a blocked card stays blocked at the bank. Inserting it again, even at another ATM, gets BLOCKED on the first PIN.',
        '**Forgotten card:** a session timer that ejects or keeps the card after some idle time. It’s one more action that leads to Idle.',
        '**Running out of notes:** planning already respects cassette counts, so an empty cassette simply contributes zero notes, as the ₹100 cassette did for Ravi’s ₹600.',
      ],
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'table',
      caption: 'Likely follow-up requirements and where each one plugs in.',
      columns: ['New requirement', 'Change'],
      rows: [
        ['Deposits', 'A `deposit` method on `BankService` and on `Atm` (guarded by AUTHENTICATED), plus a `DEPOSIT` transaction type. With deposits counted and checked, a `DepositInProgress` state may be worth adding, and with it the State pattern.'],
        ['A cassette for ₹50 notes', 'One more `NoteDispenser` at the end of the chain, and `SMALLEST_NOTE` becomes 50. Nothing else changes.'],
        ['Daily withdrawal limit', 'A check in the bank’s `withdraw`, because only the bank sees every withdrawal on the account.'],
        ['Out-of-cash state', 'A fourth `AtmState`, entered when every cassette is empty, in which `insertCard` is refused.'],
      ],
    },
  ],
  takeaways: [
    'Guard every request with the session state, so cash can never be paid before a PIN is accepted.',
    'Keep security rules where all the data is: the bank counts wrong PINs, so the limit holds across every ATM.',
    'A chain of note dispensers keeps cassette logic out of the ATM; each link pays what it can and passes the rest on.',
    'Largest notes first is optimal for full cassettes of ₹500, ₹200 and ₹100, but it fails when a cassette runs out; backtracking tries fewer large notes before giving up.',
    'Plan, then commit: plan the notes, debit the account, and only then release cash, so nothing is half done.',
  ],
  explainIt:
    'I would model the session as three states, Idle, CardInserted and Authenticated, and guard every method with the state. The ATM talks to the bank through a `BankService` interface, and the bank counts wrong PINs so the limit holds at every machine. Cash comes from a chain of `NoteDispenser` links for ₹500, ₹200 and ₹100 notes. Each link plans how many of its notes to use and passes the rest on, backing off by one note when the chain can’t pay what’s left, so ₹600 still works when the ₹100 cassette is empty. A withdrawal plans the notes first, then asks the bank to debit, and releases notes only if both succeed. Every request is logged, and the bank makes check-and-debit atomic because many ATMs share one account.',
  references: [
    {
      title: 'Chain of Responsibility',
      url: 'https://refactoring.guru/design-patterns/chain-of-responsibility',
      source: 'Refactoring.Guru',
      note: 'The pattern behind the note dispensers, including the variant where every handler processes the request.',
    },
    {
      title: 'State',
      url: 'https://refactoring.guru/design-patterns/state',
      source: 'Refactoring.Guru',
      note: 'When to move from a state enum to state classes, and when that would be overkill.',
    },
    {
      title: 'Synchronized Methods',
      url: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/syncmeth.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'Why the bank’s check-and-debit must run as one step.',
    },
  ],
});
