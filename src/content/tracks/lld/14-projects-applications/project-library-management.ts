import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: titles, copies and the catalog ---------- */

const cBook: DiagramNode = {
  id: 'book',
  label: 'Book',
  kind: 'class',
  x: 600,
  y: 90,
  members: ['- isbn: String', '- title: String', '- author: String'],
  info: '**Book** is a title in the catalog, such as *Malgudi Days* by R. K. Narayan. It describes what the book is, not any one copy. In Java it’s a record, because a title never changes.',
};

const cItem: DiagramNode = {
  id: 'item',
  label: 'BookItem',
  kind: 'class',
  x: 330,
  y: 360,
  hidden: true,
  members: [
    '- barcode: String',
    '- status: CopyStatus',
    '- heldFor: String',
    '- holdLastDay: LocalDate',
    '---',
    '+ canBeBorrowedBy(memberId: String): boolean',
    '+ markBorrowed(memberId: String): void',
    '+ markReturned(): void',
    '+ holdFor(memberId: String, lastDay: LocalDate): void',
    '+ releaseHold(): void',
  ],
  info: '**BookItem** is one physical copy, identified by its barcode. It knows whether it’s on the shelf, on loan or held for one member, and it refuses changes that break those rules.',
};

const cStatus: DiagramNode = {
  id: 'status',
  label: 'CopyStatus',
  kind: 'class',
  stereotype: 'enum',
  x: 690,
  y: 360,
  hidden: true,
  members: ['AVAILABLE', 'ON_LOAN', 'ON_HOLD'],
  info: '**CopyStatus** lists the three situations a copy can be in. ON_HOLD means the copy is back from a loan and set aside for the first member in the queue.',
};

const cCatalog: DiagramNode = {
  id: 'catalog',
  label: 'Catalog',
  kind: 'class',
  x: 175,
  y: 90,
  hidden: true,
  members: [
    '- books: Map<String, Book>',
    '- copies: Map<String, BookItem>',
    '---',
    '+ addBook(book: Book): void',
    '+ addCopy(barcode, isbn): BookItem',
    '+ findCopy(barcode): Optional<BookItem>',
    '+ search(text: String): List<Book>',
  ],
  info: '**Catalog** owns the list of titles and copies. It creates copies, finds them by barcode, and searches titles and authors. The parameters of `addCopy` and `findCopy` are strings.',
};

/* ---------- Diagram 2: members, loans and the rules that change ---------- */

const lLibrary: DiagramNode = {
  id: 'library',
  label: 'Library',
  kind: 'class',
  x: 355,
  y: 120,
  members: [
    '- catalog: Catalog',
    '- members: Map<String, Member>',
    '- activeLoans: Map<String, Loan>',
    '- holds: Map<String, Deque<String>>',
    '---',
    '+ checkout(memberId, barcode): Loan',
    '+ returnItem(barcode): long',
    '+ placeHold(memberId, isbn): int',
    '+ expireHolds(): List<BookItem>',
    '+ payFine(memberId, paise): void',
  ],
  info: '**Library** is the entry point the front desk calls. It checks the rules, records loans, charges fines and runs the hold queues. All the IDs it takes are strings.',
};

const lMember: DiagramNode = {
  id: 'member',
  label: 'Member',
  kind: 'class',
  x: 120,
  y: 395,
  hidden: true,
  members: [
    '- id: String',
    '- name: String',
    '- loans: List<Loan>',
    '- finesOwedPaise: long',
    '---',
    '+ canBorrow(): boolean',
    '+ addLoan(loan: Loan): void',
    '+ removeLoan(loan: Loan): void',
    '+ addFine(paise: long): void',
    '+ payFine(paise: long): void',
  ],
  info: '**Member** is a person with a library card. It keeps its own loans and the fines it owes, so it can answer "may I borrow now?" by itself.',
};

const lLoan: DiagramNode = {
  id: 'loan',
  label: 'Loan',
  kind: 'class',
  x: 425,
  y: 395,
  hidden: true,
  members: ['- item: BookItem', '- memberId: String', '- dueOn: LocalDate', '---', '+ daysLate(on: LocalDate): long'],
  info: '**Loan** records that one member has one copy until a due date. It knows its due date, so it works out how many days late a return is.',
};

const lPolicy: DiagramNode = {
  id: 'policy',
  label: 'FinePolicy',
  kind: 'class',
  stereotype: 'interface',
  x: 675,
  y: 80,
  hidden: true,
  members: ['+ finePaise(daysLate: long): long'],
  info: '**FinePolicy** turns a number of days late into a fine in paise. The library holds one and never knows which rule it is.',
};

const lPerDay: DiagramNode = {
  id: 'perday',
  label: 'PerDayFinePolicy',
  kind: 'class',
  x: 675,
  y: 395,
  hidden: true,
  members: ['- paisePerDay: long', '- maxPaise: long', '---', '+ finePaise(daysLate: long): long'],
  info: '**PerDayFinePolicy** charges a fixed amount per day late, up to a maximum. The demo uses ₹5 a day with a cap of ₹200.',
};

const lClock: DiagramNode = {
  id: 'clock',
  label: 'Clock',
  kind: 'class',
  stereotype: 'interface',
  x: 95,
  y: 80,
  hidden: true,
  members: ['+ today(): LocalDate'],
  info: '**Clock** answers one question: what is the date today? The library asks it instead of reading the system date, so a demo or test can set the date.',
};

/* ---------- Diagram 3: the life of one copy ---------- */

const state = (id: string, label: string, x: number, y: number, w: number, info: string, hidden = true): DiagramNode => ({
  id,
  label,
  kind: 'generic',
  x,
  y,
  w,
  hidden,
  info,
});

const sInit = state('init', '●', 50, 110, 64, 'The **initial pseudostate**: a new copy starts here and moves straight to AVAILABLE when the catalog creates it.', false);
const sAvailable = state('available', 'AVAILABLE', 200, 110, 140, '**AVAILABLE**: the copy is on the shelf. Any member who may borrow can check it out.');
const sLoan = state('onloan', 'ON_LOAN', 640, 110, 130, '**ON_LOAN**: a member has the copy. A `Loan` object records who and until when.');
const sHold = state('onhold', 'ON_HOLD', 420, 340, 130, '**ON_HOLD**: the copy is back and set aside for one member, the first in the queue. Nobody else can borrow it until the hold ends.');

/* ---------- Diagram 4: a copy comes back while members wait ---------- */

const rClock: DiagramNode = {
  id: 'clock',
  label: 'clock: ManualClock',
  kind: 'object',
  x: 335,
  y: 80,
  w: 190,
  info: 'The library’s clock. In the demo it’s a `ManualClock` that has been moved forward to 19 March.',
};

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the front desk',
  kind: 'generic',
  x: 90,
  y: 225,
  w: 150,
  info: 'The code behind the front desk. The librarian scans the barcode of the returned copy, and this code calls the library.',
};

const rLibrary: DiagramNode = {
  id: 'library',
  label: 'library: Library',
  kind: 'object',
  x: 335,
  y: 225,
  w: 180,
  info: 'The one `Library` object. It coordinates the return: it asks other objects for answers and makes the changes in a fixed order.',
};

const rLoan: DiagramNode = {
  id: 'loan',
  label: 'loan: Loan',
  kind: 'object',
  x: 640,
  y: 50,
  w: 200,
  info: 'Asha’s loan of copy `B-3`, made on 2 March and due on 16 March.',
};

const rPolicy: DiagramNode = {
  id: 'policy',
  label: 'policy: PerDayFinePolicy',
  kind: 'object',
  x: 640,
  y: 165,
  w: 240,
  info: 'The fine rule the library was built with: ₹5 per day late, at most ₹200.',
};

const rAsha: DiagramNode = {
  id: 'asha',
  label: 'asha: Member',
  kind: 'object',
  x: 640,
  y: 285,
  w: 200,
  info: 'Member `M-1`, Asha. She returned `B-1` three days late a moment ago, so she already owes ₹15.',
};

const rCopy: DiagramNode = {
  id: 'copy',
  label: 'b3: BookItem',
  kind: 'object',
  x: 640,
  y: 400,
  w: 200,
  info: 'Copy `B-3` of *Malgudi Days*, the library’s only copy. Ravi and Meera are waiting for it.',
};

/* ---------- Diagram 5: a checkout, refused and then allowed ---------- */

const kCode: DiagramNode = { ...rCode, x: 90, y: 220, info: 'The code behind the front desk. The librarian scans Asha’s card and the copy she wants, and this code calls the library.' };

const kLibrary: DiagramNode = {
  ...rLibrary,
  x: 335,
  y: 220,
  info: 'The one `Library` object. A checkout checks every rule first, and only then creates the loan and changes the copy and the member.',
};

const kClock: DiagramNode = { ...rClock, x: 335, y: 70, info: 'The library’s clock. The due date is 14 days after the day it reports.' };

const kAsha: DiagramNode = {
  id: 'asha',
  label: 'asha: Member',
  kind: 'object',
  x: 640,
  y: 70,
  w: 200,
  info: 'Member `M-1`, Asha. On 19 March she has no books out, but she owes ₹30 from two late returns.',
};

const kCopy: DiagramNode = {
  id: 'copy',
  label: 'b2: BookItem',
  kind: 'object',
  x: 640,
  y: 190,
  w: 200,
  info: 'Copy `B-2` of *Wings of Fire*. It’s on the shelf: AVAILABLE.',
};

const kLoan: DiagramNode = {
  id: 'loan',
  label: 'loan: Loan',
  kind: 'object',
  x: 640,
  y: 310,
  w: 200,
  hidden: true,
  info: 'Asha’s new loan of `B-2`, made on 23 March and due on 6 April.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Saturday morning at the city library. Ravi walks in for *Malgudi Days*, the book his English teacher recommended. The shelf is empty: the library’s only copy is out with Asha. Ravi asks the librarian to keep it for him when it comes back. Meera, behind him in the line, asks for the same thing.\n\nThat’s a lot of rules for one book. Who gets it first? How long does the library keep it aside? What does Asha pay for returning it late, and can she borrow again before she pays?\n\nIn [A method for any design problem](lesson:approach-to-lld-problems) you designed the checkout desk of a small library. Now let’s grow it into the whole system: holds, fines, search and the hold shelf.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Copy (book item)', meaning: 'One physical book with its own barcode. A library may own several copies of one title.' },
        { term: 'Loan', meaning: 'The record that one member has one copy until a due date.' },
        { term: 'Hold', meaning: 'A member’s place in the queue for a title whose copies are all out. Some libraries call it a reservation.' },
        { term: 'Hold shelf', meaning: 'Where a returned copy waits for the first member in the queue to collect it, for a few days.' },
        { term: 'Fine', meaning: 'Money a member owes for returning a copy late, worked out from the number of days late.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'text',
      text: 'Start with questions. Each answer is a rule the code must follow, and each question you skip becomes a guess hidden in the code.',
    },
    {
      kind: 'table',
      caption: 'Clarifying questions and the answers this project designs for.',
      columns: ['Question', 'Answer for this project'],
      rows: [
        ['Does a member borrow a title or a copy?', 'A copy. The catalog lists titles; each copy has a barcode.'],
        ['How many books can a member have?', 'At most 3 at a time.'],
        ['How long is a loan?', '14 days from the day of checkout.'],
        ['What happens when a copy comes back late?', 'A fine of ₹5 per day late, capped at ₹200. The rule should be easy to change.'],
        ['Can a member with unpaid fines borrow?', 'No. They pay first.'],
        ['What if every copy is out?', 'The member places a hold. Holds are served first come, first served.'],
        ['How long does a held copy wait?', 'Three days after it comes back. Then the next member in the queue gets it, or it returns to the shelf.'],
        ['How do members find books?', 'Search by part of the title or the author’s name, ignoring capital letters.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** add titles, copies and members; check out and return copies; work out fines and accept payment; place holds and serve them in order; expire holds that nobody collected; search the catalog.',
        '**Out of scope:** renewals, librarian accounts and permissions, notifications to members, e-books, and storing data in a database. The extensions section shows where these would plug in.',
      ],
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'text',
      text: 'Pick out the nouns in the requirements: book, copy, member, loan, hold, fine, catalog. Most become classes. Two don’t. A hold needs very little data, just a member ID in a queue, so it doesn’t get its own class. A fine is a number the member owes, worked out by a rule that changes, so the *rule* becomes an interface.',
    },
    {
      kind: 'table',
      caption: 'Each class and what it is responsible for.',
      columns: ['Class', 'Responsibility'],
      rows: [
        ['`Book`', 'A title: ISBN, title and author. Never changes.'],
        ['`BookItem`, `CopyStatus`', 'One copy and its status. Refuses to be lent while out, or to anyone but the member it is held for.'],
        ['`Catalog`', 'Stores titles and copies, creates copies, finds copies by barcode, searches.'],
        ['`Member`', 'Keeps its loans and the fines it owes. Knows whether it may borrow.'],
        ['`Loan`', 'One copy lent to one member, with a due date. Counts the days late.'],
        ['`FinePolicy`', 'Turns days late into a fine. `PerDayFinePolicy` is the rule used here.'],
        ['`Clock`', 'Tells the library today’s date.'],
        ['`Library`', 'The entry point: checkout, return, holds, fines. Coordinates the others.'],
      ],
    },
    { kind: 'heading', text: 'The class diagram' },
    {
      kind: 'text',
      text: 'We draw the catalog side first. A library may own three copies of *Wings of Fire*, and a member borrows one particular copy. So the title and the copy are different things, and that split shapes everything else.\n\nA filled diamond is composition, a hollow diamond is aggregation, and an open arrow is an association. The numbers are multiplicities, as in [Relationships between classes](lesson:class-relationships).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Titles, copies and the catalog',
        width: 800,
        height: 480,
        nodes: [cBook, cItem, cStatus, cCatalog],
        edges: [
          { id: 'item-book', from: 'item', to: 'book', relation: 'association', fromLabel: '*', toLabel: '1', hidden: true },
          { id: 'item-status', from: 'item', to: 'status', relation: 'association', hidden: true },
          { id: 'catalog-item', from: 'catalog', to: 'item', relation: 'composition', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 'catalog-book', from: 'catalog', to: 'book', relation: 'aggregation', fromLabel: '1', toLabel: '*', hidden: true },
        ],
        steps: [
          {
            title: 'A title',
            caption: '`Book` describes a title: its ISBN, title and author. It says nothing about where any copy is. The ISBN is the book’s unique number, and the system uses it as the key.',
            focus: ['book'],
          },
          {
            title: 'Copies of a title',
            caption: 'A `BookItem` is one copy with a barcode. Many copies can share one title, which the `*` and `1` show. Members borrow copies, never titles.',
            show: ['item', 'item-book'],
            focus: ['item', 'book'],
            activeEdges: ['item-book'],
          },
          {
            title: 'Every copy has a status',
            caption: '`CopyStatus` is an enum with three values. `heldFor` and `holdLastDay` have values only while the copy is ON_HOLD. Each method under the line is one move in the copy’s life, and each checks the current status before it changes anything.',
            show: ['status', 'item-status'],
            focus: ['item', 'status'],
            activeEdges: ['item-status'],
          },
          {
            title: 'The catalog creates copies',
            caption: '`Catalog.addCopy` creates each `BookItem` and keeps it in a map by barcode, where `findCopy` looks it up. No other class creates copies, so the line is a composition.',
            show: ['catalog', 'catalog-item'],
            focus: ['catalog', 'item'],
            activeEdges: ['catalog-item'],
          },
          {
            title: 'The catalog lists titles',
            caption: 'The catalog also keeps titles by ISBN. A `Book` is made outside and handed to `addBook`, and it makes sense on its own, so this line is an aggregation: a hollow diamond. `search` looks through these titles.',
            show: ['catalog-book'],
            focus: ['catalog', 'book'],
            activeEdges: ['catalog-book'],
          },
          {
            title: 'The catalog side, whole',
            caption: 'Titles never change, and copies carry the state. That split lets the library own three copies of one book, and it puts every lending rule for a copy in one class: `BookItem`.',
            focus: ['book', 'item', 'status', 'catalog'],
            activeEdges: ['item-book', 'item-status', 'catalog-item', 'catalog-book'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the people side, plus two things the library shouldn’t decide for itself: the fine rule and today’s date. Both sit behind interfaces, so the library never names a concrete rule and never reads the system clock.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Members, loans and the rules that change',
        width: 800,
        height: 510,
        nodes: [lLibrary, lMember, lLoan, lPolicy, lPerDay, lClock],
        edges: [
          { id: 'lib-member', from: 'library', to: 'member', relation: 'association', toLabel: '*', hidden: true },
          { id: 'lib-loan', from: 'library', to: 'loan', relation: 'association', toLabel: '*', hidden: true },
          { id: 'member-loan', from: 'member', to: 'loan', relation: 'association', fromLabel: '1', toLabel: '0..3', hidden: true },
          { id: 'lib-policy', from: 'library', to: 'policy', relation: 'association', hidden: true },
          { id: 'perday-policy', from: 'perday', to: 'policy', relation: 'implements', hidden: true },
          { id: 'lib-clock', from: 'library', to: 'clock', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'The library is the entry point',
            caption: '`Library` has the operations the front desk needs: checkout, return, holds, the daily `expireHolds` job and paying a fine. Its `catalog` field is the `Catalog` from the first diagram. `holds` maps each ISBN to a queue of member IDs.',
            focus: ['library'],
          },
          {
            title: 'The library knows its members',
            caption: 'Members are kept in a map by member ID. The `*` means any number.',
            show: ['member', 'lib-member'],
            focus: ['library', 'member'],
            activeEdges: ['lib-member'],
          },
          {
            title: 'And every active loan',
            caption: '`activeLoans` maps the barcode of each borrowed copy to its loan. A return starts from a barcode, so this is the lookup the desk needs.',
            show: ['loan', 'lib-loan'],
            focus: ['library', 'loan'],
            activeEdges: ['lib-loan'],
          },
          {
            title: 'A member has up to three loans',
            caption: 'The multiplicity `0..3` is the loan limit written into the diagram. `Member.canBorrow` enforces it in code, together with the rule about unpaid fines, and `addLoan` refuses a loan that would break either rule.',
            show: ['member-loan'],
            focus: ['member', 'loan'],
            activeEdges: ['member-loan'],
          },
          {
            title: 'The fine rule is an interface',
            caption: '`FinePolicy` has one method: days late in, paise out. The library asks it on every return.',
            show: ['policy', 'lib-policy'],
            focus: ['library', 'policy'],
            activeEdges: ['lib-policy'],
          },
          {
            title: 'One fine rule',
            caption: '`PerDayFinePolicy` charges per day up to a cap. A rule with a grace day, or a lower rate for children, would be another class. This is the [Strategy](lesson:strategy) pattern.',
            show: ['perday', 'perday-policy'],
            focus: ['perday', 'policy'],
            activeEdges: ['perday-policy'],
          },
          {
            title: 'Today’s date comes from a clock',
            caption: 'Due dates, fines and hold expiry all depend on the date. The library asks a `Clock`, so the demo below can jump 17 days ahead with one call.',
            show: ['clock', 'lib-clock'],
            focus: ['library', 'clock'],
            activeEdges: ['lib-clock'],
          },
          {
            title: 'The whole desk',
            caption: 'The library coordinates, and members and loans keep their own rules. The fine rule and the date come in from outside, so a new rule or a test date changes nothing in `Library`.',
            focus: ['library', 'member', 'loan', 'policy', 'perday', 'clock'],
            activeEdges: ['lib-member', 'lib-loan', 'member-loan', 'lib-policy', 'perday-policy', 'lib-clock'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The life of a copy' },
    {
      kind: 'text',
      text: 'Holds make a copy’s life more interesting. Before writing code, let’s draw the states a copy can be in and the events that move it, as in [State diagrams](lesson:state-diagrams). Every rule about who may borrow a copy comes from this one picture.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The states of one copy',
        width: 800,
        height: 400,
        nodes: [sInit, sAvailable, sLoan, sHold],
        edges: [
          { id: 'init-av', from: 'init', to: 'available', hidden: true },
          { id: 'av-loan', from: 'available', to: 'onloan', label: 'checkout', curve: -30, hidden: true },
          { id: 'loan-av', from: 'onloan', to: 'available', label: 'return [no holds]', curve: -30, hidden: true },
          { id: 'loan-hold', from: 'onloan', to: 'onhold', label: 'return [holds]', hidden: true },
          { id: 'hold-loan', from: 'onhold', to: 'onloan', label: 'holder checks out', curve: 60, hidden: true },
          { id: 'hold-av', from: 'onhold', to: 'available', label: 'expire [no holds]', hidden: true },
        ],
        steps: [
          {
            title: 'A new copy is on the shelf',
            caption: 'When the catalog creates a copy, it starts as AVAILABLE.',
            show: ['available', 'init-av'],
            focus: ['init', 'available'],
            activeEdges: ['init-av'],
          },
          {
            title: 'Checkout',
            caption: 'A member who may borrow checks the copy out. It becomes ON_LOAN, and a `Loan` records the due date.',
            show: ['onloan', 'av-loan'],
            focus: ['available', 'onloan'],
            activeEdges: ['av-loan'],
          },
          {
            title: 'Return with nobody waiting',
            caption: 'The text in square brackets is a guard: the transition happens only if it is true. With no holds on the title, the copy goes back on the shelf.',
            show: ['loan-av'],
            focus: ['onloan', 'available'],
            activeEdges: ['loan-av'],
          },
          {
            title: 'Return with members waiting',
            caption: 'If anyone holds the title, the copy skips the shelf. It goes ON_HOLD for the first member in the queue, with a last day to collect it.',
            show: ['onhold', 'loan-hold'],
            focus: ['onloan', 'onhold'],
            activeEdges: ['loan-hold'],
          },
          {
            title: 'The holder collects it',
            caption: 'Only the member it is held for can check it out. A checkout by anyone else is refused, because `canBeBorrowedBy` compares the member ID.',
            show: ['hold-loan'],
            focus: ['onhold', 'onloan'],
            activeEdges: ['hold-loan'],
          },
          {
            title: 'Nobody came',
            caption: 'After the last day, the daily `expireHolds` job ends the hold. With nobody else in the queue, the copy returns to the shelf.',
            show: ['hold-av'],
            focus: ['onhold', 'available'],
            activeEdges: ['hold-av'],
          },
          {
            title: 'Or the next member gets it',
            caption: 'If someone else is waiting, `expireHolds` frees the copy and holds it again at once, for that member, with a new last day. That’s how B-3 passes from Ravi to Meera in the demo. These are the only moves `BookItem` allows; any other call throws.',
            focus: ['onhold'],
            nodeState: { onhold: { tone: 'ok', badge: 'held for M-3', note: 'new last day: 26 March' } },
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flow: a copy comes back while members wait' },
    {
      kind: 'text',
      text: 'The return is the busiest flow. It ends a loan, may charge a fine, and may hand the copy to the next member in line. It’s 19 March. Asha borrowed *Malgudi Days* (copy `B-3`) on 2 March, so it was due on 16 March. While she had it, Ravi and then Meera placed holds.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Asha returns B-3 three days late',
        width: 800,
        height: 450,
        nodes: [rCode, rLibrary, rClock, rLoan, rPolicy, rAsha, rCopy],
        edges: [
          { id: 'c-l', from: 'code', to: 'library' },
          { id: 'l-clock', from: 'library', to: 'clock' },
          { id: 'l-loan', from: 'library', to: 'loan' },
          { id: 'l-pol', from: 'library', to: 'policy' },
          { id: 'l-asha', from: 'library', to: 'asha' },
          { id: 'l-copy', from: 'library', to: 'copy' },
        ],
        steps: [
          {
            title: 'The desk calls returnItem',
            caption: 'The librarian scans the barcode. The desk code calls `library.returnItem("B-3")`.',
            focus: ['code', 'library'],
            activeEdges: ['c-l'],
            packets: [{ path: ['code', 'library'], label: 'returnItem(B-3)' }],
          },
          {
            title: 'The loan is found and removed',
            caption: 'The library removes the loan from `activeLoans` by barcode. An unknown barcode would stop here with an error, before anything changed.',
            focus: ['library'],
            inspect: [{ label: 'library.activeLoans', content: 'before: B-3 -> loan(M-1, due 2026-03-16)\nafter:  (empty)', language: 'text' }],
          },
          {
            title: 'What day is it?',
            caption: 'The fine depends on today’s date, so the library asks its clock instead of the computer’s calendar. The demo moved the clock to 19 March.',
            focus: ['library', 'clock'],
            activeEdges: ['l-clock'],
            packets: [
              { path: ['library', 'clock'], label: 'today()' },
              { path: ['clock', 'library'], label: '2026-03-19', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Asha’s list of loans shrinks',
            caption: 'The library asks Asha’s member object to forget the loan. She now has no books out.',
            focus: ['library', 'asha'],
            activeEdges: ['l-asha'],
            packets: [{ path: ['library', 'asha'], label: 'removeLoan(loan)' }],
          },
          {
            title: 'How late is it?',
            caption: 'The loan knows its due date, so it does the counting: 16 March to 19 March is 3 days.',
            focus: ['library', 'loan'],
            activeEdges: ['l-loan'],
            packets: [
              { path: ['library', 'loan'], label: 'daysLate(03-19)' },
              { path: ['loan', 'library'], label: '3', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'What does that cost?',
            caption: 'The library passes the 3 days to its fine policy. It never sees the rate or the cap.',
            focus: ['library', 'policy'],
            activeEdges: ['l-pol'],
            packets: [
              { path: ['library', 'policy'], label: 'finePaise(3)' },
              { path: ['policy', 'library'], label: '1500', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'PerDayFinePolicy', content: 'fine = min(3 x 500, 20000) = 1500 paise (₹15)', language: 'text' }],
          },
          {
            title: 'Asha owes the fine',
            caption: 'The fine is added to what Asha already owes from returning `B-1` late a moment earlier.',
            focus: ['library', 'asha'],
            activeEdges: ['l-asha'],
            nodeState: { asha: { tone: 'warn', badge: 'owes ₹30' } },
            packets: [{ path: ['library', 'asha'], label: 'addFine(1500)' }],
            inspect: [{ label: 'asha (M-1)', content: 'loans          = []\nfinesOwedPaise = 3000 (₹30)', language: 'text' }],
          },
          {
            title: 'The copy is back',
            caption: 'The copy changes from ON_LOAN to AVAILABLE. For a moment it’s free for anyone.',
            focus: ['library', 'copy'],
            activeEdges: ['l-copy'],
            packets: [{ path: ['library', 'copy'], label: 'markReturned()' }],
            inspect: [{ label: 'b3 (B-3)', content: 'status = AVAILABLE', language: 'text' }],
          },
          {
            title: 'Someone is waiting',
            caption: 'The library looks up the queue for the book’s ISBN. It isn’t empty, so it takes the first member ID off the front.',
            focus: ['library'],
            nodeState: { library: { tone: 'busy', badge: 'queue' } },
            inspect: [{ label: 'library.holds', content: 'ISBN-002 before: [M-2, M-3]\nISBN-002 after:  [M-3]\nnext member:     M-2 (Ravi)', language: 'text' }],
          },
          {
            title: 'The copy is held for Ravi',
            caption: 'The copy moves to the hold shelf for Ravi. He has until 22 March, three days from today, to collect it.',
            focus: ['library', 'copy'],
            activeEdges: ['l-copy'],
            nodeState: { copy: { tone: 'ok', badge: 'held for M-2' } },
            packets: [{ path: ['library', 'copy'], label: 'holdFor(M-2)' }],
            inspect: [{ label: 'b3 (B-3)', content: 'status      = ON_HOLD\nheldFor     = M-2\nholdLastDay = 2026-03-22', language: 'text' }],
          },
          {
            title: 'The desk shows the fine',
            caption: 'The library returns the fine in paise. The desk tells Asha she owes ₹15 for this book.',
            focus: ['code', 'library'],
            activeEdges: ['c-l'],
            packets: [{ path: ['library', 'code'], label: '1500', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'B-3 back, fine ₹15', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice that the copy became AVAILABLE and then ON_HOLD inside one call. As long as only one request runs at a time, nobody can see it on the shelf in between. We’ll come back to that under concurrency.\n\n**A returned book doesn’t go back to the shelf if someone is waiting. It goes to the hold shelf, with a name on it.**',
    },
    { kind: 'heading', text: 'Key flow: a checkout, refused and then allowed' },
    {
      kind: 'text',
      text: 'Asha is still at the desk, and she asks for *Wings of Fire*, copy `B-2`. She now owes ₹30, and the rule says she pays first. Watch the library check every rule before it changes anything, so a refusal leaves nothing half done.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Asha asks for B-2, pays, and borrows it',
        width: 800,
        height: 400,
        nodes: [kCode, kLibrary, kClock, kAsha, kCopy, kLoan],
        edges: [
          { id: 'c-l', from: 'code', to: 'library' },
          { id: 'l-clock', from: 'library', to: 'clock' },
          { id: 'l-asha', from: 'library', to: 'asha' },
          { id: 'l-copy', from: 'library', to: 'copy' },
          { id: 'l-loan', from: 'library', to: 'loan', hidden: true },
        ],
        steps: [
          {
            title: 'Asha asks for B-2',
            caption: 'It’s 19 March. The librarian scans Asha’s card and copy `B-2`, and the desk code calls `library.checkout("M-1", "B-2")`.',
            focus: ['code', 'library'],
            activeEdges: ['c-l'],
            packets: [{ path: ['code', 'library'], label: 'checkout(M-1, B-2)' }],
          },
          {
            title: 'Check the member first',
            caption: 'The library finds Asha and the copy, then checks the rules in order. She has no books out, so the limit of three is fine. But she owes 3,000 paise.',
            focus: ['library', 'asha'],
            activeEdges: ['l-asha'],
            nodeState: { asha: { tone: 'warn', badge: 'owes ₹30' } },
            packets: [
              { path: ['library', 'asha'], label: 'fines owed?' },
              { path: ['asha', 'library'], label: '3000', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Rules, in order', content: 'loans 0 < 3          ok\nfines owed 0         no: 3000 paise\ncopy can be lent     (not checked yet)', language: 'text' }],
          },
          {
            title: 'Refused, with nothing to undo',
            caption: 'The library throws before it has created a loan or touched the copy. `B-2` is still on the shelf, and the desk shows the reason.',
            focus: ['code', 'library'],
            activeEdges: ['c-l'],
            nodeState: { asha: { tone: 'warn', badge: 'owes ₹30' } },
            packets: [{ path: ['library', 'code'], label: 'owes ₹30', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Asha refused: Asha owes ₹30 in fines', language: 'text' }],
          },
          {
            title: '23 March: Asha pays',
            caption: 'Four days later Asha pays ₹30. The desk calls `library.payFine("M-1", 3000)`, and the library passes the payment to her member object, which refuses an amount bigger than what she owes.',
            focus: ['code', 'library', 'asha'],
            activeEdges: ['c-l', 'l-asha'],
            nodeState: { asha: { tone: 'ok', badge: 'owes ₹0' } },
            packets: [{ path: ['code', 'library', 'asha'], label: 'payFine(3000)' }],
            inspect: [{ label: 'asha (M-1)', content: 'finesOwedPaise: 3000 -> 0', language: 'text' }],
          },
          {
            title: 'She asks again',
            caption: 'The desk calls `checkout("M-1", "B-2")` a second time.',
            focus: ['code', 'library'],
            activeEdges: ['c-l'],
            packets: [{ path: ['code', 'library'], label: 'checkout(M-1, B-2)' }],
          },
          {
            title: 'Every rule passes',
            caption: 'Asha has no books out and owes nothing. Last, the copy says it can be lent to her: it’s on the shelf, not held for someone else.',
            focus: ['library', 'copy'],
            activeEdges: ['l-copy'],
            packets: [
              { path: ['library', 'copy'], label: 'canBeBorrowedBy' },
              { path: ['copy', 'library'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Rules, in order', content: 'loans 0 < 3          ok\nfines owed 0         ok\ncopy can be lent     ok (AVAILABLE)', language: 'text' }],
          },
          {
            title: 'What day is it?',
            caption: 'Only now does anything get created. The due date is 14 days after today, so the library asks its clock.',
            focus: ['library', 'clock'],
            activeEdges: ['l-clock'],
            packets: [
              { path: ['library', 'clock'], label: 'today()' },
              { path: ['clock', 'library'], label: '2026-03-23', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'A new loan',
            caption: 'The library creates the loan. The loan works out its own due date: 23 March plus 14 days is 6 April.',
            show: ['loan', 'l-loan'],
            focus: ['library', 'loan'],
            activeEdges: ['l-loan'],
            packets: [{ path: ['library', 'loan'], label: 'new Loan(...)', tone: 'data' }],
            inspect: [{ label: 'loan', content: 'item     = B-2\nmemberId = M-1\ndueOn    = 2026-04-06', language: 'text' }],
          },
          {
            title: 'The copy goes out',
            caption: 'The copy moves from AVAILABLE to ON_LOAN. `markBorrowed` asks `canBeBorrowedBy` once more, as a safety net.',
            focus: ['library', 'copy'],
            activeEdges: ['l-copy'],
            nodeState: { copy: { tone: 'busy', badge: 'ON_LOAN' } },
            packets: [{ path: ['library', 'copy'], label: 'markBorrowed(M-1)' }],
          },
          {
            title: 'Asha’s list grows',
            caption: 'Asha’s member object adds the loan, and the library files it in `activeLoans` under `B-2`, ready for the return.',
            focus: ['library', 'asha'],
            activeEdges: ['l-asha'],
            nodeState: { copy: { tone: 'busy', badge: 'ON_LOAN' } },
            packets: [{ path: ['library', 'asha'], label: 'addLoan(loan)' }],
            inspect: [{ label: 'library.activeLoans', content: 'B-2 -> loan(M-1, due 2026-04-06)', language: 'text' }],
          },
          {
            title: 'The desk prints the due date',
            caption: 'The library returns the loan. The first checkout changed nothing because it stopped at the first broken rule. The second changed things only after the last check passed.',
            focus: ['code', 'library'],
            activeEdges: ['c-l'],
            nodeState: { copy: { tone: 'busy', badge: 'ON_LOAN' } },
            packets: [{ path: ['library', 'code'], label: 'loan', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Asha borrowed B-2, due 2026-04-06', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Check every rule first, then change things. A refused checkout leaves the library exactly as it was.**',
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'Money is stored as whole paise: a ₹5 fine is 500 paise, so no amount ever needs a fraction. Dates are Java `LocalDate` values: a date with no time of day. JavaScript’s `Date` always carries a time, so the TypeScript tab uses `Date` values at midnight UTC.\n\nWe start with time, because loans, fines and holds all depend on it. Java already has `java.time.Clock`, and production code often passes one to `LocalDate.now(clock)`. A one-method interface of our own does the same job and keeps both tabs alike. The TypeScript file also holds three small date helpers.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Clock.java',
      caption: 'Where the library gets today’s date.',
      code: `import java.time.LocalDate;

public interface Clock {
    LocalDate today();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'clock.ts',
          code: `interface Clock {
  today(): Date;
}

/** The date \`days\` days after \`date\`. Dates are midnight UTC. */
function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000);
}

/** Whole days from \`from\` to \`to\`; negative if \`to\` is earlier. */
function daysBetween(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / 86_400_000);
}

/** A date as YYYY-MM-DD, the way Java prints a LocalDate. */
function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'For the demo we want a clock that moves only when we say so. Then "17 days later" happens instantly, and the output is the same on every run.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ManualClock.java',
      caption: 'A clock you move by hand.',
      code: `import java.time.LocalDate;

public class ManualClock implements Clock {
    private LocalDate today;

    public ManualClock(LocalDate start) {
        this.today = start;
    }

    @Override
    public LocalDate today() {
        return today;
    }

    public void advanceDays(int days) {
        if (days < 0) {
            throw new IllegalArgumentException("Time cannot go backwards: " + days);
        }
        today = today.plusDays(days);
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

  today(): Date {
    return this.current;
  }

  advanceDays(days: number): void {
    if (days < 0) {
      throw new RangeError(\`Time cannot go backwards: \${days}\`);
    }
    this.current = addDays(this.current, days);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Fines are stored in paise, but people read rupees. A tiny helper turns one into the other: `Rupees.format(1500)` is `₹15`, and `Rupees.format(1550)` is `₹15.50`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Rupees.java',
      caption: 'Paise in, a rupee amount for people out.',
      code: `public final class Rupees {
    private Rupees() {
    }

    /** Formats paise as rupees: 1500 becomes "₹15", 1550 becomes "₹15.50". */
    public static String format(long paise) {
        return paise % 100 == 0 ? "₹" + paise / 100 : String.format("₹%d.%02d", paise / 100, paise % 100);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'rupees.ts',
          code: `class Rupees {
  private constructor() {}

  /** Formats paise as rupees: 1500 becomes "₹15", 1550 becomes "₹15.50". */
  static format(paise: number): string {
    return paise % 100 === 0 ? \`₹\${paise / 100}\` : \`₹\${(paise / 100).toFixed(2)}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A title never changes, so in Java it’s a **record**: a class whose fields are fixed at creation, with accessors named after the fields (`book.title()`). The TypeScript version uses `readonly` fields with the same names.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Book.java',
      caption: 'A title in the catalog.',
      code: `public record Book(String isbn, String title, String author) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'book.ts',
          code: `class Book {
  readonly isbn: string;
  readonly title: string;
  readonly author: string;

  constructor(isbn: string, title: string, author: string) {
    this.isbn = isbn;
    this.title = title;
    this.author = author;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Next, the three states from the state diagram.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CopyStatus.java',
      caption: 'Where a copy is.',
      code: `public enum CopyStatus {
    AVAILABLE,
    ON_LOAN,
    ON_HOLD
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'copyStatus.ts',
          code: `type CopyStatus = 'AVAILABLE' | 'ON_LOAN' | 'ON_HOLD';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Neither a `Book` nor a `CopyStatus` knows which member has what. That lives in the copy. It guards the state diagram: each method that changes the status first checks that the move is allowed from the current state, and throws if not. `heldFor` and `holdLastDay` have a value only while the copy is ON_HOLD, and every method that leaves that state clears them.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'BookItem.java',
      caption: 'One copy. Every status change checks the state diagram.',
      code: `import java.time.LocalDate;

public class BookItem {
    private final String barcode;
    private final Book book;
    private CopyStatus status = CopyStatus.AVAILABLE;
    private String heldFor;        // member ID while ON_HOLD, otherwise null
    private LocalDate holdLastDay; // last day to collect while ON_HOLD, otherwise null

    public BookItem(String barcode, Book book) {
        this.barcode = barcode;
        this.book = book;
    }

    public String getBarcode() {
        return barcode;
    }

    public Book getBook() {
        return book;
    }

    public CopyStatus getStatus() {
        return status;
    }

    public boolean canBeBorrowedBy(String memberId) {
        return status == CopyStatus.AVAILABLE
                || (status == CopyStatus.ON_HOLD && heldFor.equals(memberId));
    }

    public void markBorrowed(String memberId) {
        if (!canBeBorrowedBy(memberId)) {
            throw new IllegalStateException(barcode + " cannot be lent to " + memberId);
        }
        status = CopyStatus.ON_LOAN;
        heldFor = null;
        holdLastDay = null;
    }

    public void markReturned() {
        if (status != CopyStatus.ON_LOAN) {
            throw new IllegalStateException(barcode + " is not on loan");
        }
        status = CopyStatus.AVAILABLE;
    }

    public void holdFor(String memberId, LocalDate lastDay) {
        if (status != CopyStatus.AVAILABLE) {
            throw new IllegalStateException(barcode + " is not on the shelf");
        }
        status = CopyStatus.ON_HOLD;
        heldFor = memberId;
        holdLastDay = lastDay;
    }

    public boolean isHoldExpired(LocalDate today) {
        return status == CopyStatus.ON_HOLD && today.isAfter(holdLastDay);
    }

    public void releaseHold() {
        if (status != CopyStatus.ON_HOLD) {
            throw new IllegalStateException(barcode + " is not on hold");
        }
        status = CopyStatus.AVAILABLE;
        heldFor = null;
        holdLastDay = null;
    }

    public String describe() {
        String where = switch (status) {
            case AVAILABLE -> "on the shelf";
            case ON_LOAN -> "on loan";
            case ON_HOLD -> "held for " + heldFor + " until " + holdLastDay;
        };
        return barcode + " (" + book.title() + "): " + where;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'bookItem.ts',
          code: `class BookItem {
  private readonly barcode: string;
  private readonly book: Book;
  private status: CopyStatus = 'AVAILABLE';
  private heldFor: string | null = null; // member ID while ON_HOLD
  private holdLastDay: Date | null = null; // last day to collect while ON_HOLD

  constructor(barcode: string, book: Book) {
    this.barcode = barcode;
    this.book = book;
  }

  getBarcode(): string {
    return this.barcode;
  }

  getBook(): Book {
    return this.book;
  }

  getStatus(): CopyStatus {
    return this.status;
  }

  canBeBorrowedBy(memberId: string): boolean {
    return this.status === 'AVAILABLE' || (this.status === 'ON_HOLD' && this.heldFor === memberId);
  }

  markBorrowed(memberId: string): void {
    if (!this.canBeBorrowedBy(memberId)) {
      throw new Error(\`\${this.barcode} cannot be lent to \${memberId}\`);
    }
    this.status = 'ON_LOAN';
    this.heldFor = null;
    this.holdLastDay = null;
  }

  markReturned(): void {
    if (this.status !== 'ON_LOAN') {
      throw new Error(\`\${this.barcode} is not on loan\`);
    }
    this.status = 'AVAILABLE';
  }

  holdFor(memberId: string, lastDay: Date): void {
    if (this.status !== 'AVAILABLE') {
      throw new Error(\`\${this.barcode} is not on the shelf\`);
    }
    this.status = 'ON_HOLD';
    this.heldFor = memberId;
    this.holdLastDay = lastDay;
  }

  isHoldExpired(today: Date): boolean {
    return this.status === 'ON_HOLD' && this.holdLastDay !== null && today.getTime() > this.holdLastDay.getTime();
  }

  releaseHold(): void {
    if (this.status !== 'ON_HOLD') {
      throw new Error(\`\${this.barcode} is not on hold\`);
    }
    this.status = 'AVAILABLE';
    this.heldFor = null;
    this.holdLastDay = null;
  }

  describe(): string {
    return \`\${this.barcode} (\${this.book.title}): \${this.where()}\`;
  }

  private where(): string {
    switch (this.status) {
      case 'AVAILABLE':
        return 'on the shelf';
      case 'ON_LOAN':
        return 'on loan';
      case 'ON_HOLD':
        return \`held for \${this.heldFor} until \${this.holdLastDay === null ? '?' : isoDate(this.holdLastDay)}\`;
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that `canBeBorrowedBy` is the one question every checkout asks: is the copy on the shelf, or held for this very member? Ask a copy to `holdFor` someone while it’s still out, or to `markReturned` while it sits on the shelf, and it throws instead of slipping into a state the diagram doesn’t allow.\n\nA loan works out its due date when it’s created and counts the days late on return, because it holds the dates. `ChronoUnit.DAYS.between` counts whole days between two dates. A loan made on 2 March is due on 16 March. Returned on 19 March, it’s 3 days late. Returned early, on 10 March, the count is -6, so `Math.max(0, …)` turns it into 0.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Loan.java',
      caption: 'One copy lent to one member until a due date.',
      code: `import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

public class Loan {
    private final BookItem item;
    private final String memberId;
    private final LocalDate dueOn;

    public Loan(BookItem item, String memberId, LocalDate borrowedOn, int loanDays) {
        this.item = item;
        this.memberId = memberId;
        this.dueOn = borrowedOn.plusDays(loanDays);
    }

    public BookItem getItem() {
        return item;
    }

    public String getMemberId() {
        return memberId;
    }

    public LocalDate getDueOn() {
        return dueOn;
    }

    public long daysLate(LocalDate returnedOn) {
        return Math.max(0, ChronoUnit.DAYS.between(dueOn, returnedOn));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'loan.ts',
          code: `class Loan {
  private readonly item: BookItem;
  private readonly memberId: string;
  private readonly dueOn: Date;

  constructor(item: BookItem, memberId: string, borrowedOn: Date, loanDays: number) {
    this.item = item;
    this.memberId = memberId;
    this.dueOn = addDays(borrowedOn, loanDays);
  }

  getItem(): BookItem {
    return this.item;
  }

  getMemberId(): string {
    return this.memberId;
  }

  getDueOn(): Date {
    return this.dueOn;
  }

  daysLate(returnedOn: Date): number {
    return Math.max(0, daysBetween(this.dueOn, returnedOn));
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A member keeps two rules about itself: at most three loans, and no borrowing while a fine is unpaid. `canBorrow` answers both from data the member owns, and `addLoan` enforces them as a safety net. Fines can only go up through `addFine` and down through `payFine`, and neither accepts a nonsense amount, so the balance can never go negative.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Member.java',
      caption: 'A member, with loans and fines owed.',
      code: `import java.util.ArrayList;
import java.util.List;

public class Member {
    public static final int MAX_LOANS = 3;

    private final String id;
    private final String name;
    private final List<Loan> loans = new ArrayList<>();
    private long finesOwedPaise;

    public Member(String id, String name) {
        this.id = id;
        this.name = name;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public int getLoanCount() {
        return loans.size();
    }

    public long getFinesOwedPaise() {
        return finesOwedPaise;
    }

    public boolean canBorrow() {
        return loans.size() < MAX_LOANS && finesOwedPaise == 0;
    }

    public void addLoan(Loan loan) {
        if (!canBorrow()) {
            throw new IllegalStateException(name + " cannot borrow now");
        }
        loans.add(loan);
    }

    public void removeLoan(Loan loan) {
        loans.remove(loan);
    }

    public void addFine(long paise) {
        if (paise <= 0) {
            throw new IllegalArgumentException("A fine must be positive: " + paise);
        }
        finesOwedPaise += paise;
    }

    public void payFine(long paise) {
        if (paise <= 0 || paise > finesOwedPaise) {
            throw new IllegalArgumentException("Cannot pay " + Rupees.format(paise) + "; " + name
                    + " owes " + Rupees.format(finesOwedPaise));
        }
        finesOwedPaise -= paise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'member.ts',
          code: `class Member {
  static readonly MAX_LOANS = 3;

  private readonly id: string;
  private readonly name: string;
  private readonly loans: Loan[] = [];
  private finesOwedPaise = 0;

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
  }

  getId(): string {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  getLoanCount(): number {
    return this.loans.length;
  }

  getFinesOwedPaise(): number {
    return this.finesOwedPaise;
  }

  canBorrow(): boolean {
    return this.loans.length < Member.MAX_LOANS && this.finesOwedPaise === 0;
  }

  addLoan(loan: Loan): void {
    if (!this.canBorrow()) {
      throw new Error(\`\${this.name} cannot borrow now\`);
    }
    this.loans.push(loan);
  }

  removeLoan(loan: Loan): void {
    const index = this.loans.indexOf(loan);
    if (index >= 0) {
      this.loans.splice(index, 1);
    }
  }

  addFine(paise: number): void {
    if (!Number.isInteger(paise) || paise <= 0) {
      throw new RangeError(\`A fine must be a positive whole number of paise: \${paise}\`);
    }
    this.finesOwedPaise += paise;
  }

  payFine(paise: number): void {
    if (!Number.isInteger(paise) || paise <= 0 || paise > this.finesOwedPaise) {
      throw new RangeError(\`Cannot pay \${Rupees.format(paise)}; \${this.name} owes \${Rupees.format(this.finesOwedPaise)}\`);
    }
    this.finesOwedPaise -= paise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Fine rules change: a lower rate for students, a grace day, a cap. So the rule is an interface with one method.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FinePolicy.java',
      caption: 'The contract for working out a fine.',
      code: `public interface FinePolicy {
    long finePaise(long daysLate);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'finePolicy.ts',
          code: `interface FinePolicy {
  finePaise(daysLate: number): number;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The rule this library uses: ₹5 per day late, never more than ₹200. Zero days late gives zero paise, so the library can call it on every return without a special case.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PerDayFinePolicy.java',
      caption: 'A rate per day late, up to a maximum.',
      code: `public class PerDayFinePolicy implements FinePolicy {
    private final long paisePerDay;
    private final long maxPaise;

    public PerDayFinePolicy(long paisePerDay, long maxPaise) {
        if (paisePerDay < 0 || maxPaise < 0) {
            throw new IllegalArgumentException("Fine amounts cannot be negative");
        }
        this.paisePerDay = paisePerDay;
        this.maxPaise = maxPaise;
    }

    @Override
    public long finePaise(long daysLate) {
        return Math.min(daysLate * paisePerDay, maxPaise);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'perDayFinePolicy.ts',
          code: `class PerDayFinePolicy implements FinePolicy {
  private readonly paisePerDay: number;
  private readonly maxPaise: number;

  constructor(paisePerDay: number, maxPaise: number) {
    if (paisePerDay < 0 || maxPaise < 0) {
      throw new RangeError('Fine amounts cannot be negative');
    }
    this.paisePerDay = paisePerDay;
    this.maxPaise = maxPaise;
  }

  finePaise(daysLate: number): number {
    return Math.min(daysLate * this.paisePerDay, this.maxPaise);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'So `new PerDayFinePolicy(500, 20000)` charges ₹15 for three days late, and a book returned two months late still costs only ₹200. Another library would pass a different policy, and nothing else would change.\n\nThe catalog creates every copy itself and files it twice: by barcode for the desk, and by ISBN for "which copies does this title have?". That second map is an **index**: extra data kept only to make one lookup fast. `LinkedHashMap` keeps entries in the order they were added, so search results come out in a fixed order. `search` lowercases both sides, so Narayan, NARAYAN and narayan all match.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Catalog.java',
      caption: 'Titles, copies and search.',
      code: `import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

public class Catalog {
    private final Map<String, Book> books = new LinkedHashMap<>();
    private final Map<String, BookItem> copies = new LinkedHashMap<>();
    private final Map<String, List<BookItem>> copiesByIsbn = new LinkedHashMap<>();

    public void addBook(Book book) {
        books.put(book.isbn(), book);
    }

    public BookItem addCopy(String barcode, String isbn) {
        if (copies.containsKey(barcode)) {
            throw new IllegalArgumentException("Barcode " + barcode + " is already used");
        }
        BookItem copy = new BookItem(barcode, getBook(isbn));
        copies.put(barcode, copy);
        copiesByIsbn.computeIfAbsent(isbn, key -> new ArrayList<>()).add(copy);
        return copy;
    }

    public Book getBook(String isbn) {
        Book book = books.get(isbn);
        if (book == null) {
            throw new IllegalArgumentException("No book with ISBN " + isbn);
        }
        return book;
    }

    public Optional<BookItem> findCopy(String barcode) {
        return Optional.ofNullable(copies.get(barcode));
    }

    public List<BookItem> copiesOf(String isbn) {
        return List.copyOf(copiesByIsbn.getOrDefault(isbn, List.of()));
    }

    public List<BookItem> allCopies() {
        return List.copyOf(copies.values());
    }

    public long countOnShelf(String isbn) {
        return copiesOf(isbn).stream().filter(c -> c.getStatus() == CopyStatus.AVAILABLE).count();
    }

    /** Titles whose title or author contains the text, ignoring case. */
    public List<Book> search(String text) {
        String wanted = text.toLowerCase(Locale.ROOT);
        List<Book> result = new ArrayList<>();
        for (Book book : books.values()) {
            if (book.title().toLowerCase(Locale.ROOT).contains(wanted)
                    || book.author().toLowerCase(Locale.ROOT).contains(wanted)) {
                result.add(book);
            }
        }
        return result;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'catalog.ts',
          code: `class Catalog {
  private readonly books = new Map<string, Book>();
  private readonly copies = new Map<string, BookItem>();
  private readonly copiesByIsbn = new Map<string, BookItem[]>();

  addBook(book: Book): void {
    this.books.set(book.isbn, book);
  }

  addCopy(barcode: string, isbn: string): BookItem {
    if (this.copies.has(barcode)) {
      throw new RangeError(\`Barcode \${barcode} is already used\`);
    }
    const copy = new BookItem(barcode, this.getBook(isbn));
    this.copies.set(barcode, copy);
    const list = this.copiesByIsbn.get(isbn) ?? [];
    list.push(copy);
    this.copiesByIsbn.set(isbn, list);
    return copy;
  }

  getBook(isbn: string): Book {
    const book = this.books.get(isbn);
    if (book === undefined) {
      throw new RangeError(\`No book with ISBN \${isbn}\`);
    }
    return book;
  }

  findCopy(barcode: string): BookItem | null {
    return this.copies.get(barcode) ?? null;
  }

  copiesOf(isbn: string): readonly BookItem[] {
    return [...(this.copiesByIsbn.get(isbn) ?? [])];
  }

  allCopies(): readonly BookItem[] {
    return [...this.copies.values()];
  }

  countOnShelf(isbn: string): number {
    return this.copiesOf(isbn).filter((c) => c.getStatus() === 'AVAILABLE').length;
  }

  /** Titles whose title or author contains the text, ignoring case. */
  search(text: string): Book[] {
    const wanted = text.toLowerCase();
    return [...this.books.values()].filter(
      (book) => book.title.toLowerCase().includes(wanted) || book.author.toLowerCase().includes(wanted),
    );
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Finally the library, which runs the desk. Read `returnItem` next to the flow diagram above: the calls come in the same order. Four details matter.',
    },
    {
      kind: 'list',
      items: [
        '`checkout` checks every rule before it changes anything, so a refused checkout leaves no half-made loan behind.',
        'Each hold queue is a `Deque`: a double-ended queue. `addLast` joins the back and `pollFirst` takes from the front, which gives first come, first served. In TypeScript a plain array does the same with `push` and `shift`.',
        '`placeHold` refuses a hold while a copy of the title is on the shelf. The member should simply borrow it.',
        '`expireHolds` is meant to run once a day, for example from a scheduled job. It frees every copy whose last collection day has passed and offers it to the next member in line.',
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Library.java',
      caption: 'The entry point: checkout, return, holds and fines.',
      code: `import java.time.LocalDate;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Library {
    private static final int LOAN_DAYS = 14;
    private static final int HOLD_PICKUP_DAYS = 3;

    private final Catalog catalog;
    private final FinePolicy finePolicy;
    private final Clock clock;
    private final Map<String, Member> members = new HashMap<>();
    // Active loans by the barcode of the borrowed copy.
    private final Map<String, Loan> activeLoans = new HashMap<>();
    // For each ISBN, the IDs of members waiting for it, first come first served.
    private final Map<String, Deque<String>> holds = new HashMap<>();

    public Library(Catalog catalog, FinePolicy finePolicy, Clock clock) {
        this.catalog = catalog;
        this.finePolicy = finePolicy;
        this.clock = clock;
    }

    public void addMember(Member member) {
        members.put(member.getId(), member);
    }

    public Loan checkout(String memberId, String barcode) {
        Member member = findMember(memberId);
        BookItem item = findCopy(barcode);
        // Check every rule before changing anything.
        if (member.getLoanCount() >= Member.MAX_LOANS) {
            throw new IllegalStateException(member.getName() + " already has " + Member.MAX_LOANS + " books");
        }
        if (member.getFinesOwedPaise() > 0) {
            throw new IllegalStateException(member.getName() + " owes " + Rupees.format(member.getFinesOwedPaise()) + " in fines");
        }
        if (!item.canBeBorrowedBy(memberId)) {
            String reason = item.getStatus() == CopyStatus.ON_LOAN ? "on loan" : "held for another member";
            throw new IllegalStateException(barcode + " is " + reason);
        }
        Loan loan = new Loan(item, memberId, clock.today(), LOAN_DAYS);
        item.markBorrowed(memberId);
        member.addLoan(loan);
        activeLoans.put(barcode, loan);
        return loan;
    }

    /** Ends the loan of this copy and returns the fine charged, in paise. */
    public long returnItem(String barcode) {
        Loan loan = activeLoans.remove(barcode);
        if (loan == null) {
            throw new IllegalStateException(barcode + " is not on loan");
        }
        LocalDate today = clock.today();
        Member member = findMember(loan.getMemberId());
        member.removeLoan(loan);
        long fine = finePolicy.finePaise(loan.daysLate(today));
        if (fine > 0) {
            member.addFine(fine);
        }
        BookItem item = loan.getItem();
        item.markReturned();
        offerToNextInQueue(item, today);
        return fine;
    }

    /** Joins the queue for a title and returns the member's place in it. */
    public int placeHold(String memberId, String isbn) {
        Member member = findMember(memberId);
        Book book = catalog.getBook(isbn);
        if (catalog.countOnShelf(isbn) > 0) {
            throw new IllegalStateException("A copy of " + book.title() + " is on the shelf");
        }
        Deque<String> queue = holds.computeIfAbsent(isbn, key -> new ArrayDeque<>());
        if (queue.contains(memberId)) {
            throw new IllegalStateException(member.getName() + " already has a hold on " + book.title());
        }
        queue.addLast(memberId);
        return queue.size();
    }

    /** Ends holds nobody collected in time. Returns the copies it changed. */
    public List<BookItem> expireHolds() {
        LocalDate today = clock.today();
        List<BookItem> changed = new ArrayList<>();
        for (BookItem item : catalog.allCopies()) {
            if (item.isHoldExpired(today)) {
                item.releaseHold();
                offerToNextInQueue(item, today);
                changed.add(item);
            }
        }
        return changed;
    }

    public void payFine(String memberId, long paise) {
        findMember(memberId).payFine(paise);
    }

    private void offerToNextInQueue(BookItem item, LocalDate today) {
        Deque<String> queue = holds.get(item.getBook().isbn());
        if (queue == null || queue.isEmpty()) {
            return;
        }
        item.holdFor(queue.pollFirst(), today.plusDays(HOLD_PICKUP_DAYS));
    }

    private Member findMember(String memberId) {
        Member member = members.get(memberId);
        if (member == null) {
            throw new IllegalArgumentException("No member with ID " + memberId);
        }
        return member;
    }

    private BookItem findCopy(String barcode) {
        return catalog.findCopy(barcode)
                .orElseThrow(() -> new IllegalArgumentException("No copy with barcode " + barcode));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'library.ts',
          code: `class Library {
  private static readonly LOAN_DAYS = 14;
  private static readonly HOLD_PICKUP_DAYS = 3;

  private readonly catalog: Catalog;
  private readonly finePolicy: FinePolicy;
  private readonly clock: Clock;
  private readonly members = new Map<string, Member>();
  // Active loans by the barcode of the borrowed copy.
  private readonly activeLoans = new Map<string, Loan>();
  // For each ISBN, the IDs of members waiting for it, first come first served.
  private readonly holds = new Map<string, string[]>();

  constructor(catalog: Catalog, finePolicy: FinePolicy, clock: Clock) {
    this.catalog = catalog;
    this.finePolicy = finePolicy;
    this.clock = clock;
  }

  addMember(member: Member): void {
    this.members.set(member.getId(), member);
  }

  checkout(memberId: string, barcode: string): Loan {
    const member = this.findMember(memberId);
    const item = this.findCopy(barcode);
    // Check every rule before changing anything.
    if (member.getLoanCount() >= Member.MAX_LOANS) {
      throw new Error(\`\${member.getName()} already has \${Member.MAX_LOANS} books\`);
    }
    if (member.getFinesOwedPaise() > 0) {
      throw new Error(\`\${member.getName()} owes \${Rupees.format(member.getFinesOwedPaise())} in fines\`);
    }
    if (!item.canBeBorrowedBy(memberId)) {
      const reason = item.getStatus() === 'ON_LOAN' ? 'on loan' : 'held for another member';
      throw new Error(\`\${barcode} is \${reason}\`);
    }
    const loan = new Loan(item, memberId, this.clock.today(), Library.LOAN_DAYS);
    item.markBorrowed(memberId);
    member.addLoan(loan);
    this.activeLoans.set(barcode, loan);
    return loan;
  }

  /** Ends the loan of this copy and returns the fine charged, in paise. */
  returnItem(barcode: string): number {
    const loan = this.activeLoans.get(barcode);
    if (loan === undefined) {
      throw new Error(\`\${barcode} is not on loan\`);
    }
    this.activeLoans.delete(barcode);
    const today = this.clock.today();
    const member = this.findMember(loan.getMemberId());
    member.removeLoan(loan);
    const fine = this.finePolicy.finePaise(loan.daysLate(today));
    if (fine > 0) {
      member.addFine(fine);
    }
    const item = loan.getItem();
    item.markReturned();
    this.offerToNextInQueue(item, today);
    return fine;
  }

  /** Joins the queue for a title and returns the member's place in it. */
  placeHold(memberId: string, isbn: string): number {
    const member = this.findMember(memberId);
    const book = this.catalog.getBook(isbn);
    if (this.catalog.countOnShelf(isbn) > 0) {
      throw new Error(\`A copy of \${book.title} is on the shelf\`);
    }
    const queue = this.holds.get(isbn) ?? [];
    if (queue.includes(memberId)) {
      throw new Error(\`\${member.getName()} already has a hold on \${book.title}\`);
    }
    queue.push(memberId);
    this.holds.set(isbn, queue);
    return queue.length;
  }

  /** Ends holds nobody collected in time. Returns the copies it changed. */
  expireHolds(): BookItem[] {
    const today = this.clock.today();
    const changed: BookItem[] = [];
    for (const item of this.catalog.allCopies()) {
      if (item.isHoldExpired(today)) {
        item.releaseHold();
        this.offerToNextInQueue(item, today);
        changed.push(item);
      }
    }
    return changed;
  }

  payFine(memberId: string, paise: number): void {
    this.findMember(memberId).payFine(paise);
  }

  private offerToNextInQueue(item: BookItem, today: Date): void {
    const next = this.holds.get(item.getBook().isbn)?.shift();
    if (next === undefined) {
      return;
    }
    item.holdFor(next, addDays(today, Library.HOLD_PICKUP_DAYS));
  }

  private findMember(memberId: string): Member {
    const member = this.members.get(memberId);
    if (member === undefined) {
      throw new RangeError(\`No member with ID \${memberId}\`);
    }
    return member;
  }

  private findCopy(barcode: string): BookItem {
    const item = this.catalog.findCopy(barcode);
    if (item === null) {
      throw new RangeError(\`No copy with barcode \${barcode}\`);
    }
    return item;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Every desk action now has one method, and none of them holds a rule that belongs to a copy, a member or a loan. **The library coordinates; each object guards its own rules.**\n\nNow let’s run three weeks of library life in a fraction of a second. Three titles, four copies and three members. The clock starts on 2 March 2026 and moves forward twice. A small `borrow` helper prints either the due date or the reason for a refusal.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Three weeks at the library, with the printed output.',
      code: `import java.time.LocalDate;

public class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(LocalDate.of(2026, 3, 2));
        Catalog catalog = new Catalog();
        catalog.addBook(new Book("ISBN-001", "Wings of Fire", "A. P. J. Abdul Kalam"));
        catalog.addBook(new Book("ISBN-002", "Malgudi Days", "R. K. Narayan"));
        catalog.addBook(new Book("ISBN-003", "The Guide", "R. K. Narayan"));
        catalog.addCopy("B-1", "ISBN-001");
        catalog.addCopy("B-2", "ISBN-001");
        catalog.addCopy("B-3", "ISBN-002");
        catalog.addCopy("B-4", "ISBN-003");

        Library library = new Library(catalog, new PerDayFinePolicy(500, 20000), clock);
        library.addMember(new Member("M-1", "Asha"));
        library.addMember(new Member("M-2", "Ravi"));
        library.addMember(new Member("M-3", "Meera"));

        System.out.println("-- " + clock.today());
        borrow(library, "Asha", "M-1", "B-1");
        borrow(library, "Asha", "M-1", "B-3");
        borrow(library, "Ravi", "M-2", "B-3");
        System.out.println("Ravi is number " + library.placeHold("M-2", "ISBN-002") + " for Malgudi Days");
        System.out.println("Meera is number " + library.placeHold("M-3", "ISBN-002") + " for Malgudi Days");

        clock.advanceDays(17);
        System.out.println("-- " + clock.today());
        System.out.println("B-1 back, fine " + Rupees.format(library.returnItem("B-1")));
        System.out.println("B-3 back, fine " + Rupees.format(library.returnItem("B-3")));
        System.out.println(catalog.findCopy("B-3").orElseThrow().describe());
        borrow(library, "Meera", "M-3", "B-3");
        borrow(library, "Asha", "M-1", "B-2");

        clock.advanceDays(4);
        System.out.println("-- " + clock.today());
        for (BookItem copy : library.expireHolds()) {
            System.out.println("Hold expired. " + copy.describe());
        }
        borrow(library, "Meera", "M-3", "B-3");
        library.payFine("M-1", 3000);
        borrow(library, "Asha", "M-1", "B-2");

        for (Book book : catalog.search("narayan")) {
            System.out.println(book.title() + " by " + book.author() + ": "
                    + catalog.countOnShelf(book.isbn()) + " on the shelf");
        }
    }

    private static void borrow(Library library, String name, String memberId, String barcode) {
        try {
            Loan loan = library.checkout(memberId, barcode);
            System.out.println(name + " borrowed " + barcode + ", due " + loan.getDueOn());
        } catch (IllegalStateException e) {
            System.out.println(name + " refused: " + e.getMessage());
        }
    }
}

// -- 2026-03-02
// Asha borrowed B-1, due 2026-03-16
// Asha borrowed B-3, due 2026-03-16
// Ravi refused: B-3 is on loan
// Ravi is number 1 for Malgudi Days
// Meera is number 2 for Malgudi Days
// -- 2026-03-19
// B-1 back, fine ₹15
// B-3 back, fine ₹15
// B-3 (Malgudi Days): held for M-2 until 2026-03-22
// Meera refused: B-3 is held for another member
// Asha refused: Asha owes ₹30 in fines
// -- 2026-03-23
// Hold expired. B-3 (Malgudi Days): held for M-3 until 2026-03-26
// Meera borrowed B-3, due 2026-04-06
// Asha borrowed B-2, due 2026-04-06
// Malgudi Days by R. K. Narayan: 0 on the shelf
// The Guide by R. K. Narayan: 1 on the shelf`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function borrow(library: Library, name: string, memberId: string, barcode: string): void {
  try {
    const loan = library.checkout(memberId, barcode);
    console.log(\`\${name} borrowed \${barcode}, due \${isoDate(loan.getDueOn())}\`);
  } catch (e) {
    if (e instanceof Error) console.log(\`\${name} refused: \${e.message}\`);
  }
}

const clock = new ManualClock(new Date('2026-03-02'));
const catalog = new Catalog();
catalog.addBook(new Book('ISBN-001', 'Wings of Fire', 'A. P. J. Abdul Kalam'));
catalog.addBook(new Book('ISBN-002', 'Malgudi Days', 'R. K. Narayan'));
catalog.addBook(new Book('ISBN-003', 'The Guide', 'R. K. Narayan'));
catalog.addCopy('B-1', 'ISBN-001');
catalog.addCopy('B-2', 'ISBN-001');
catalog.addCopy('B-3', 'ISBN-002');
catalog.addCopy('B-4', 'ISBN-003');

const library = new Library(catalog, new PerDayFinePolicy(500, 20000), clock);
library.addMember(new Member('M-1', 'Asha'));
library.addMember(new Member('M-2', 'Ravi'));
library.addMember(new Member('M-3', 'Meera'));

console.log(\`-- \${isoDate(clock.today())}\`);
borrow(library, 'Asha', 'M-1', 'B-1');
borrow(library, 'Asha', 'M-1', 'B-3');
borrow(library, 'Ravi', 'M-2', 'B-3');
console.log(\`Ravi is number \${library.placeHold('M-2', 'ISBN-002')} for Malgudi Days\`);
console.log(\`Meera is number \${library.placeHold('M-3', 'ISBN-002')} for Malgudi Days\`);

clock.advanceDays(17);
console.log(\`-- \${isoDate(clock.today())}\`);
console.log(\`B-1 back, fine \${Rupees.format(library.returnItem('B-1'))}\`);
console.log(\`B-3 back, fine \${Rupees.format(library.returnItem('B-3'))}\`);
console.log(catalog.findCopy('B-3')?.describe());
borrow(library, 'Meera', 'M-3', 'B-3');
borrow(library, 'Asha', 'M-1', 'B-2');

clock.advanceDays(4);
console.log(\`-- \${isoDate(clock.today())}\`);
for (const copy of library.expireHolds()) {
  console.log(\`Hold expired. \${copy.describe()}\`);
}
borrow(library, 'Meera', 'M-3', 'B-3');
library.payFine('M-1', 3000);
borrow(library, 'Asha', 'M-1', 'B-2');

for (const book of catalog.search('narayan')) {
  console.log(\`\${book.title} by \${book.author}: \${catalog.countOnShelf(book.isbn)} on the shelf\`);
}

// -- 2026-03-02
// Asha borrowed B-1, due 2026-03-16
// Asha borrowed B-3, due 2026-03-16
// Ravi refused: B-3 is on loan
// Ravi is number 1 for Malgudi Days
// Meera is number 2 for Malgudi Days
// -- 2026-03-19
// B-1 back, fine ₹15
// B-3 back, fine ₹15
// B-3 (Malgudi Days): held for M-2 until 2026-03-22
// Meera refused: B-3 is held for another member
// Asha refused: Asha owes ₹30 in fines
// -- 2026-03-23
// Hold expired. B-3 (Malgudi Days): held for M-3 until 2026-03-26
// Meera borrowed B-3, due 2026-04-06
// Asha borrowed B-2, due 2026-04-06
// Malgudi Days by R. K. Narayan: 0 on the shelf
// The Guide by R. K. Narayan: 1 on the shelf`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Follow *Malgudi Days*. Ravi was first in the queue, so the returned copy waited on the hold shelf for him until 22 March. Meera couldn’t jump the queue, even standing at the desk. Ravi never came, so on 23 March the daily job passed the copy to Meera, and she borrowed it.\n\nAsha returned two books three days late, at ₹5 a day each, so she owed ₹30. The desk refused her next book until she paid. And a search for "narayan" found both R. K. Narayan titles, whatever the capital letters.',
    },
    {
      kind: 'think',
      question: 'Ravi lost his turn because he didn’t collect the copy in time. Should he go back into the queue? Where would that rule live?',
      answer: 'Libraries differ, so ask. Many simply drop the hold, which is what this code does: `offerToNextInQueue` took Ravi off the queue when the copy was set aside for him. If the library wants a second chance, `expireHolds` would add the expired holder’s ID to the back of the queue before offering the copy to the next member. That change stays inside `Library`, because the library owns the queues. If several such rules appear (second chances, priority for staff, limits on holds per member), they could move into a `HoldPolicy` interface, the same way fines did.',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      caption: 'The main decisions, the pattern or principle behind each, and why.',
      columns: ['Decision', 'Pattern or principle', 'Why'],
      rows: [
        ['Separate `Book` and `BookItem`', '[Entities and value objects](lesson:entities-and-value-objects)', 'A title is a value that never changes. A copy is an entity with its own barcode and status. Mixing them makes "three copies of *Wings of Fire*" impossible to model.'],
        ['Fine rule behind `FinePolicy`', '[Strategy](lesson:strategy), [Open/closed](lesson:open-closed)', 'Fine rules change and differ by library. A new rule is a new class; `Library` doesn’t change.'],
        ['`BookItem` checks every status change', '[Encapsulation](lesson:encapsulation)', 'The state diagram is enforced in one class. No caller can put a held copy on loan to the wrong member.'],
        ['`Catalog` split from `Library`', '[Single responsibility](lesson:single-responsibility)', 'Storing and searching titles is one job; lending rules are another. Search could move to a search engine without touching loans.'],
        ['Date from an injected `Clock`', '[Dependency inversion](lesson:dependency-inversion), [Testability](lesson:designing-for-testability)', 'Fines and hold expiry can be tested on exact dates, and the demo prints the same output every run.'],
        ['Holds as a queue of member IDs', '[YAGNI](lesson:dry-kiss-yagni)', 'A hold needs no data beyond who and in what order. A `Hold` class can come later if holds gain dates or priorities.'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** One option stores fines as a list of `Fine` records, one per late return, instead of a single balance. That keeps a history and allows waiving the fine for one book. It’s a good extension, but these rules only need the balance.\n\nAnother option gives `Member` the job of checking out (`member.borrow(copy)`). It reads naturally, but checkout also touches the copy, the loan map and the hold queues. Only the library sees all of them.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'Two librarians at two desks can scan the same copy at the same moment, on two threads. Both threads check `canBeBorrowedBy`, both see `true`, and both create a loan. That’s the check-then-act race from [Concurrency basics](lesson:concurrency-basics). The return flow has a quieter version: between `markReturned` and `holdFor`, a second thread could check out the copy that Ravi is waiting for.\n\nThe simplest fix in Java is to mark the public methods of `Library` as `synchronized`. Then only one thread at a time runs any of them, and each flow finishes before the next one starts. A library handles a few requests per second, so one lock costs nothing you’d notice. The TypeScript version needs no lock: these methods contain no `await`, so JavaScript runs each one to the end before anything else runs.\n\nNow say the city joins all its branch libraries into one system with many servers. An in-memory lock no longer covers every request, so the database has to refuse the second loan of a copy, for example with a unique constraint on the barcode in the active loans table. [Movie ticket booking](lesson:project-movie-ticket-booking) works through those database options in detail.',
    },
    {
      kind: 'list',
      items: [
        '**Early return:** `daysLate` is never negative, so the fine is zero.',
        '**Very late return:** the cap in `PerDayFinePolicy` stops the fine at ₹200.',
        '**Unknown barcode or member:** an `IllegalArgumentException` before anything changes.',
        '**Returning a copy that isn’t out:** refused, because there is no active loan for that barcode.',
        '**Hold while a copy is on the shelf, or a second hold by the same member:** refused.',
        '**Overpaying a fine:** refused, so the balance never goes below zero.',
        '**A member is removed while in a queue:** out of scope here. A real system would remove their holds at the same time.',
      ],
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'table',
      caption: 'Likely follow-up requirements and where each one plugs in.',
      columns: ['New requirement', 'Change'],
      rows: [
        ['Renewals', 'A `renew(barcode)` method on `Library`: refuse it if anyone holds the title, otherwise replace the loan with one due 14 days later.'],
        ['Different rules for children and adults', 'A member type, and a `FinePolicy` or loan limit chosen by type. Nothing else changes.'],
        ['Email when a held copy is ready', 'An observer: the library publishes "copy held for member" and a notifier sends the email. See [Observer](lesson:observer) and [Notification system](lesson:project-notification-system).'],
        ['Data survives a restart', 'Store members, copies and loans behind repository interfaces. See [Repository](lesson:repository-pattern).'],
        ['Fast search over a large catalog', 'Replace the loop in `Catalog.search` with an index from each word to the titles that contain it. See [Search and inverted indexes](lesson:system-design/search-and-inverted-indexes).'],
      ],
    },
  ],
  takeaways: [
    'Separate the title (`Book`) from the copy (`BookItem`): members borrow copies, and only copies have a status.',
    'Draw the copy’s states first. Then make one class enforce every allowed move and refuse the rest.',
    'Put the rule that changes, the fine, behind an interface, and inject the clock so date rules can be tested exactly.',
    'Check every rule before changing anything, so a refused request leaves no half-finished state.',
    'A hold queue is first come, first served: a deque per title, with a last day to collect and a daily job that expires holds.',
  ],
  explainIt:
    'I’d first clarify the loan rules, the fine rule, and how holds work. The core split is between `Book`, an unchangeable title, and `BookItem`, a copy with a barcode and a status: available, on loan or on hold. `Member` keeps its loans and fines, and `Loan` counts days late from its due date. `Library` coordinates checkout, return and holds, and `Catalog` handles titles, copies and search. The fine rule is a `FinePolicy` strategy, and the date comes from an injected `Clock`. On return, the library charges any fine and shelves the copy or holds it for the next member in the queue. For two desks at once I’d synchronize the library’s methods, and with several servers I’d let the database refuse a second active loan for one copy.',
  references: [
    {
      title: 'Strategy',
      url: 'https://refactoring.guru/design-patterns/strategy',
      source: 'Refactoring.Guru',
      note: 'The pattern behind the fine policy, with structure diagrams and examples in many languages.',
    },
    {
      title: 'ArrayDeque (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html',
      source: 'Java SE 21 API documentation',
      note: 'The queue used for holds: no capacity limit, no null elements, and not thread-safe on its own.',
    },
    {
      title: 'Clock (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/Clock.html',
      source: 'Java SE 21 API documentation',
      note: 'Java’s built-in clock abstraction, and why passing a clock in makes date logic testable.',
    },
  ],
});
