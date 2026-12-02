import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: noun and verb analysis ---------- */

const STATEMENT =
  'Members borrow books from the library. The library may own\nseveral copies of a book, and each copy has a barcode.\nAdult members may borrow up to 5 copies for 21 days; child\nmembers up to 2 copies for 14 days. A librarian checks copies\nout and back in. When a copy comes back after its due date,\nthe system reports how many days late it is. A librarian can\nmark a copy as lost.';

const nStatement: DiagramNode = {
  id: 'statement',
  label: 'Problem statement',
  sublabel: 'six requirements',
  kind: 'file',
  x: 120,
  y: 195,
  w: 190,
  info: 'Lakshmi’s paragraph: the requirements as the head librarian wrote them, after a round of clarifying questions.',
};

const candidate = (id: string, label: string, x: number, y: number, info: string, stereotype?: string): DiagramNode => ({
  id,
  label,
  kind: 'class',
  x,
  y,
  members: [],
  hidden: true,
  info,
  ...(stereotype ? { stereotype } : {}),
});

const nCandidates: DiagramNode[] = [
  candidate('n-member', 'Member', 360, 90, '**Member**: a person who borrows. Has an ID, a name, a type and a list of loans.'),
  candidate('n-book', 'Book', 540, 90, '**Book**: a title, such as *Malgudi Days*. The statement uses “book” for the title.'),
  candidate('n-item', 'BookItem', 720, 90, '**BookItem**: one physical copy with a barcode. The statement calls it a “copy”.'),
  candidate('n-type', 'MemberType', 360, 200, '**MemberType**: adult or child. Each type comes with a loan limit and a loan period.', 'enum'),
  candidate('n-loan', 'Loan', 540, 200, '**Loan**: one copy lent to one member until a due date. It came from the verb “borrow”, not from a noun.'),
  candidate('n-status', 'CopyStatus', 720, 200, '**CopyStatus**: available, on loan or lost. A fixed set of states for a copy.', 'enum'),
  candidate('n-library', 'Library', 360, 300, '**Library**: the entry point the front desk calls. It holds members and copies and runs checkout and return.'),
  candidate('n-librarian', 'Librarian', 720, 300, '**Librarian**: a person who uses the system. In these requirements, a librarian has no data or rules of their own, so there is no class.'),
];

/* ---------- Diagram 2: walking a scenario through CRC cards ---------- */

const crc = (id: string, label: string, x: number, y: number, lines: string[], info: string, hidden = false): DiagramNode => ({
  id,
  label,
  kind: 'class',
  x,
  y,
  members: lines,
  hidden,
  info,
});

const kLibrary1 = crc('lib1', 'Library', 400, 80, ['checks a copy out', 'checks a copy back in', '---', 'Member, BookItem, Loan'], 'The **Library** card before the walk-through: two responsibilities, three collaborators.');
const kLibrary2 = crc(
  'lib2',
  'Library',
  400,
  80,
  ['checks a copy out', 'checks a copy back in', 'finds the active loan for a copy', '---', 'Member, BookItem, Loan'],
  'The **Library** card after the walk-through. The scenario exposed a missing job, so it gained a third responsibility.',
  true,
);
const kMember = crc('k-member', 'Member', 140, 255, ['knows its type and its loans', 'decides if it may borrow more', '---', 'Loan, MemberType'], 'The **Member** card. It keeps its own loans, so it can decide by itself whether it may borrow more.');
const kItem = crc('k-item', 'BookItem', 660, 255, ['knows its barcode and book', 'knows and changes its status', '---', 'Book, CopyStatus'], 'The **BookItem** card. It knows whether it is available, on loan or lost.');
const kLoan = crc('k-loan', 'Loan', 400, 405, ['knows its copy, member, due date', 'works out the days late', '---', 'BookItem'], 'The **Loan** card. It holds the due date, so it is the one card that can work out the days late.');

/* ---------- Diagram 3: who decides whether Ravi may borrow? ---------- */

const eLibrary: DiagramNode = {
  id: 'library',
  label: 'library: Library',
  kind: 'object',
  x: 130,
  y: 180,
  w: 180,
  info: 'The `Library` object running a checkout. The question is how much of the decision it should make itself.',
};

const eRavi: DiagramNode = {
  id: 'ravi',
  label: 'ravi: Member',
  kind: 'object',
  x: 420,
  y: 180,
  w: 170,
  info: 'Member `M-2`, Ravi, a child member. He already has 2 copies on loan: *Wings of Fire* and *Malgudi Days*.',
};

const eType: DiagramNode = {
  id: 'type',
  label: 'CHILD: MemberType',
  kind: 'object',
  x: 680,
  y: 180,
  w: 190,
  info: 'The `CHILD` constant of the `MemberType` enum. It holds the rules for child members: at most 2 copies, for 14 days.',
};

/* ---------- Code ---------- */

const TYPE_JAVA = `public enum MemberType {
    ADULT(5, 21),
    CHILD(2, 14);

    private final int maxLoans;
    private final int loanDays;

    MemberType(int maxLoans, int loanDays) {
        this.maxLoans = maxLoans;
        this.loanDays = loanDays;
    }

    public int getMaxLoans() {
        return maxLoans;
    }

    public int getLoanDays() {
        return loanDays;
    }
}`;

const TYPE_TS = `type MemberType = 'ADULT' | 'CHILD';

function getMaxLoans(type: MemberType): number {
  switch (type) {
    case 'ADULT':
      return 5;
    case 'CHILD':
      return 2;
  }
}

function getLoanDays(type: MemberType): number {
  switch (type) {
    case 'ADULT':
      return 21;
    case 'CHILD':
      return 14;
  }
}`;

const STATUS_JAVA = `public enum CopyStatus {
    AVAILABLE,
    ON_LOAN,
    LOST
}`;

const STATUS_TS = `type CopyStatus = 'AVAILABLE' | 'ON_LOAN' | 'LOST';`;

const BOOK_JAVA = `public class Book {
    private final String title;
    private final String author;

    public Book(String title, String author) {
        this.title = title;
        this.author = author;
    }

    public String getTitle() {
        return title;
    }

    public String getAuthor() {
        return author;
    }
}`;

const BOOK_TS = `class Book {
  private readonly title: string;
  private readonly author: string;

  constructor(title: string, author: string) {
    this.title = title;
    this.author = author;
  }

  getTitle(): string {
    return this.title;
  }

  getAuthor(): string {
    return this.author;
  }
}`;

const ITEM_JAVA = `public class BookItem {
    private final String barcode;
    private final Book book;
    private CopyStatus status = CopyStatus.AVAILABLE;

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

    public boolean isAvailable() {
        return status == CopyStatus.AVAILABLE;
    }

    public void markOnLoan() {
        if (!isAvailable()) {
            throw new IllegalStateException(barcode + " is " + status);
        }
        status = CopyStatus.ON_LOAN;
    }

    public void markReturned() {
        status = CopyStatus.AVAILABLE;
    }

    public void markLost() {
        status = CopyStatus.LOST;
    }
}`;

const ITEM_TS = `class BookItem {
  private readonly barcode: string;
  private readonly book: Book;
  private status: CopyStatus = 'AVAILABLE';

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

  isAvailable(): boolean {
    return this.status === 'AVAILABLE';
  }

  markOnLoan(): void {
    if (!this.isAvailable()) {
      throw new Error(\`\${this.barcode} is \${this.status}\`);
    }
    this.status = 'ON_LOAN';
  }

  markReturned(): void {
    this.status = 'AVAILABLE';
  }

  markLost(): void {
    this.status = 'LOST';
  }
}`;

const LOAN_JAVA = `import java.time.LocalDate;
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
        long days = ChronoUnit.DAYS.between(dueOn, returnedOn);
        return Math.max(0, days);
    }
}`;

const LOAN_TS = `class Loan {
  private static readonly MS_PER_DAY = 24 * 60 * 60 * 1000;
  private readonly item: BookItem;
  private readonly memberId: string;
  private readonly dueOn: Date;

  constructor(item: BookItem, memberId: string, borrowedOn: Date, loanDays: number) {
    this.item = item;
    this.memberId = memberId;
    this.dueOn = new Date(borrowedOn.getTime() + loanDays * Loan.MS_PER_DAY);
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
    const days = Math.round((returnedOn.getTime() - this.dueOn.getTime()) / Loan.MS_PER_DAY);
    return Math.max(0, days);
  }
}`;

const MEMBER_JAVA = `import java.util.ArrayList;
import java.util.List;

public class Member {
    private final String id;
    private final String name;
    private final MemberType type;
    private final List<Loan> loans = new ArrayList<>();

    public Member(String id, String name, MemberType type) {
        this.id = id;
        this.name = name;
        this.type = type;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public int getMaxLoans() {
        return type.getMaxLoans();
    }

    public int getLoanDays() {
        return type.getLoanDays();
    }

    public boolean canBorrow() {
        return loans.size() < type.getMaxLoans();
    }

    public void addLoan(Loan loan) {
        if (!canBorrow()) {
            throw new IllegalStateException(name + " may borrow at most " + getMaxLoans() + " copies");
        }
        loans.add(loan);
    }

    public void removeLoan(Loan loan) {
        loans.remove(loan);
    }
}`;

const MEMBER_TS = `class Member {
  private readonly id: string;
  private readonly name: string;
  private readonly type: MemberType;
  private readonly loans: Loan[] = [];

  constructor(id: string, name: string, type: MemberType) {
    this.id = id;
    this.name = name;
    this.type = type;
  }

  getId(): string {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  getMaxLoans(): number {
    return getMaxLoans(this.type);
  }

  getLoanDays(): number {
    return getLoanDays(this.type);
  }

  canBorrow(): boolean {
    return this.loans.length < getMaxLoans(this.type);
  }

  addLoan(loan: Loan): void {
    if (!this.canBorrow()) {
      throw new Error(\`\${this.name} may borrow at most \${this.getMaxLoans()} copies\`);
    }
    this.loans.push(loan);
  }

  removeLoan(loan: Loan): void {
    const index = this.loans.indexOf(loan);
    if (index >= 0) {
      this.loans.splice(index, 1);
    }
  }
}`;

const LIBRARY_JAVA = `import java.util.HashMap;
import java.util.Map;

public class Library {
    private final Map<String, Member> members = new HashMap<>();
    private final Map<String, BookItem> items = new HashMap<>();
    // Active loans by the barcode of the borrowed copy.
    private final Map<String, Loan> activeLoans = new HashMap<>();

    public void addMember(Member member) {
        members.put(member.getId(), member);
    }

    public void addItem(BookItem item) {
        items.put(item.getBarcode(), item);
    }

    public Loan checkout(String memberId, String barcode, LocalDate today) {
        Member member = findMember(memberId);
        BookItem item = findItem(barcode);
        if (!member.canBorrow()) {
            throw new IllegalStateException(member.getName() + " may borrow at most " + member.getMaxLoans() + " copies");
        }
        if (!item.isAvailable()) {
            throw new IllegalStateException(barcode + " is " + item.getStatus());
        }
        Loan loan = new Loan(item, memberId, today, member.getLoanDays());
        item.markOnLoan();
        member.addLoan(loan);
        activeLoans.put(barcode, loan);
        return loan;
    }

    public long returnItem(String barcode, LocalDate today) {
        Loan loan = activeLoans.remove(barcode);
        if (loan == null) {
            throw new IllegalStateException(barcode + " is not on loan");
        }
        findMember(loan.getMemberId()).removeLoan(loan);
        loan.getItem().markReturned();
        return loan.daysLate(today);
    }

    public void markLost(String barcode) {
        findItem(barcode).markLost();
    }

    private Member findMember(String memberId) {
        Member member = members.get(memberId);
        if (member == null) {
            throw new IllegalArgumentException("No member with ID " + memberId);
        }
        return member;
    }

    private BookItem findItem(String barcode) {
        BookItem item = items.get(barcode);
        if (item == null) {
            throw new IllegalArgumentException("No copy with barcode " + barcode);
        }
        return item;
    }
}`;

const LIBRARY_TS = `class Library {
  private readonly members = new Map<string, Member>();
  private readonly items = new Map<string, BookItem>();
  // Active loans by the barcode of the borrowed copy.
  private readonly activeLoans = new Map<string, Loan>();

  addMember(member: Member): void {
    this.members.set(member.getId(), member);
  }

  addItem(item: BookItem): void {
    this.items.set(item.getBarcode(), item);
  }

  checkout(memberId: string, barcode: string, today: Date): Loan {
    const member = this.findMember(memberId);
    const item = this.findItem(barcode);
    if (!member.canBorrow()) {
      throw new Error(\`\${member.getName()} may borrow at most \${member.getMaxLoans()} copies\`);
    }
    if (!item.isAvailable()) {
      throw new Error(\`\${barcode} is \${item.getStatus()}\`);
    }
    const loan = new Loan(item, memberId, today, member.getLoanDays());
    item.markOnLoan();
    member.addLoan(loan);
    this.activeLoans.set(barcode, loan);
    return loan;
  }

  returnItem(barcode: string, today: Date): number {
    const loan = this.activeLoans.get(barcode);
    if (loan === undefined) {
      throw new Error(\`\${barcode} is not on loan\`);
    }
    this.activeLoans.delete(barcode);
    this.findMember(loan.getMemberId()).removeLoan(loan);
    loan.getItem().markReturned();
    return loan.daysLate(today);
  }

  markLost(barcode: string): void {
    this.findItem(barcode).markLost();
  }

  private findMember(memberId: string): Member {
    const member = this.members.get(memberId);
    if (member === undefined) {
      throw new RangeError(\`No member with ID \${memberId}\`);
    }
    return member;
  }

  private findItem(barcode: string): BookItem {
    const item = this.items.get(barcode);
    if (item === undefined) {
      throw new RangeError(\`No copy with barcode \${barcode}\`);
    }
    return item;
  }
}`;

const MAIN_JAVA = `import java.time.LocalDate;

public class Main {
    public static void main(String[] args) {
        Library library = new Library();
        library.addMember(new Member("M-1", "Asha", MemberType.ADULT));
        library.addMember(new Member("M-2", "Ravi", MemberType.CHILD));
        Book wingsOfFire = new Book("Wings of Fire", "A. P. J. Abdul Kalam");
        Book malgudiDays = new Book("Malgudi Days", "R. K. Narayan");
        Book theGuide = new Book("The Guide", "R. K. Narayan");
        library.addItem(new BookItem("B-1", wingsOfFire));
        library.addItem(new BookItem("B-2", wingsOfFire));
        library.addItem(new BookItem("B-3", malgudiDays));
        library.addItem(new BookItem("B-4", theGuide));

        LocalDate march2 = LocalDate.of(2026, 3, 2);
        Loan asha = library.checkout("M-1", "B-1", march2);
        System.out.println("Asha (adult) borrowed B-1, due " + asha.getDueOn());
        Loan ravi = library.checkout("M-2", "B-2", march2);
        System.out.println("Ravi (child) borrowed B-2, due " + ravi.getDueOn());

        library.checkout("M-2", "B-3", march2);
        try {
            library.checkout("M-2", "B-4", march2);
        } catch (IllegalStateException e) {
            System.out.println("Refused: " + e.getMessage());
        }

        library.markLost("B-4");
        try {
            library.checkout("M-1", "B-4", march2);
        } catch (IllegalStateException e) {
            System.out.println("Refused: " + e.getMessage());
        }

        long daysLate = library.returnItem("B-2", LocalDate.of(2026, 3, 18));
        System.out.println("B-2 returned " + daysLate + " days late");
        // Asha (adult) borrowed B-1, due 2026-03-23
        // Ravi (child) borrowed B-2, due 2026-03-16
        // Refused: Ravi may borrow at most 2 copies
        // Refused: B-4 is LOST
        // B-2 returned 2 days late
    }
}`;

const MAIN_TS = `function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

const library = new Library();
library.addMember(new Member('M-1', 'Asha', 'ADULT'));
library.addMember(new Member('M-2', 'Ravi', 'CHILD'));
const wingsOfFire = new Book('Wings of Fire', 'A. P. J. Abdul Kalam');
const malgudiDays = new Book('Malgudi Days', 'R. K. Narayan');
const theGuide = new Book('The Guide', 'R. K. Narayan');
library.addItem(new BookItem('B-1', wingsOfFire));
library.addItem(new BookItem('B-2', wingsOfFire));
library.addItem(new BookItem('B-3', malgudiDays));
library.addItem(new BookItem('B-4', theGuide));

const march2 = new Date('2026-03-02');
const asha = library.checkout('M-1', 'B-1', march2);
console.log(\`Asha (adult) borrowed B-1, due \${isoDate(asha.getDueOn())}\`);
const ravi = library.checkout('M-2', 'B-2', march2);
console.log(\`Ravi (child) borrowed B-2, due \${isoDate(ravi.getDueOn())}\`);

library.checkout('M-2', 'B-3', march2);
try {
  library.checkout('M-2', 'B-4', march2);
} catch (e) {
  if (e instanceof Error) console.log(\`Refused: \${e.message}\`);
}

library.markLost('B-4');
try {
  library.checkout('M-1', 'B-4', march2);
} catch (e) {
  if (e instanceof Error) console.log(\`Refused: \${e.message}\`);
}

const daysLate = library.returnItem('B-2', new Date('2026-03-18'));
console.log(\`B-2 returned \${daysLate} days late\`);
// Asha (adult) borrowed B-1, due 2026-03-23
// Ravi (child) borrowed B-2, due 2026-03-16
// Refused: Ravi may borrow at most 2 copies
// Refused: B-4 is LOST
// B-2 returned 2 days late`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Lakshmi is the head librarian at the city library. She has agreed to try a new checkout system, and she sends you what she wants in one paragraph. It reads like any message from a busy person: plain sentences, a few rules, and not a word about classes.\n\nYour classes are in there somewhere, along with their fields and methods. Mixed in with them are words that should never become code at all. In [A Method for Any Design Problem](lesson:approach-to-lld-problems), the library’s classes seemed to appear on their own. This time we find them on purpose, slowly: steps 2 and 3 of the method.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Planning a family wedding',
      text: 'Think of a family planning a wedding. The to-do list is full of nouns: hall, caterer, invitations, guests, flowers. Each relative takes a few jobs. A week before the day, someone walks through it hour by hour: “6 pm, the band arrives. 7 pm, guests start coming. Who greets them at the gate?” Silence. Nobody had that job.\n\nJobs also go to whoever has what the job needs. Your cousin keeps the guest list, so she sends the invitations. Nobody borrows the list from her just to send them themselves.',
    },
    {
      kind: 'table',
      caption: 'Each part of the wedding plan has a partner in design.',
      columns: ['Planning the wedding', 'In design', 'In the library'],
      rows: [
        ['The to-do list: hall, caterer, guests', 'Nouns in the requirements', 'member, book, copy'],
        ['Each relative’s jobs, and who they work with', 'A CRC card', 'A card each for `Member`, `Loan` and the rest'],
        ['Walking through the day, hour by hour', 'Acting out a scenario', 'Ravi returns a copy two days late'],
        ['“Who greets the guests?” Nobody', 'A missing responsibility', 'Who finds the loan for a barcode?'],
        ['The cousin with the guest list sends invitations', 'Information Expert', '`Loan` works out the days late'],
      ],
    },
    {
      kind: 'text',
      text: '**Write the list, hand out the jobs, then rehearse the day.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Candidate class', meaning: 'A word or idea from the requirements that might become a class. Many candidates are rejected or turn into fields.' },
        { term: 'Noun and verb analysis', meaning: 'Reading the requirements and listing the nouns (possible classes and fields) and the verbs (possible methods).' },
        { term: 'CRC card', meaning: 'An index card with a class name, its responsibilities and its collaborators. CRC stands for Class, Responsibility, Collaboration.' },
        { term: 'Collaborator', meaning: 'Another class that a class calls, or is called by, while doing its job.' },
        { term: 'Information expert', meaning: 'The class that has the data a job needs. The rule says to give the job to that class.' },
      ],
    },
    { kind: 'heading', text: 'What Lakshmi wrote' },
    {
      kind: 'text',
      text: 'Here is her paragraph, split into numbered lines after a round of clarifying questions. Compared with the checkout desk in the previous lesson, there are two new rules. Members now come in two types with different limits, and a copy can be lost.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        'Members borrow books from the library.',
        'The library may own several copies of a book, and each copy has a barcode.',
        'Adult members may borrow up to 5 copies for 21 days. Child members may borrow up to 2 copies for 14 days.',
        'A librarian checks copies out and back in.',
        'When a copy comes back after its due date, the system reports how many days late it is.',
        'A librarian can mark a copy as lost.',
      ],
    },
    { kind: 'heading', text: 'Nouns and verbs: a first list of candidates' },
    {
      kind: 'text',
      text: 'The oldest trick for finding classes is the wedding to-do list: read the requirements and mark the words. Nouns hint at classes or fields. Verbs hint at methods. It takes a few minutes and gives you a list to argue with.\n\nThe list is a starting point, not an answer. Here is the analysis, one decision at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From the problem statement to candidate classes',
        width: 800,
        height: 360,
        nodes: [nStatement, ...nCandidates],
        steps: [
          {
            title: 'Start from the text',
            caption: 'Put the whole paragraph where you can see it. Every class you end up with should trace back to a phrase in it.',
            focus: ['statement'],
            inspect: [{ label: 'Problem statement', content: STATEMENT, language: 'text' }],
          },
          {
            title: 'Mark the nouns',
            caption: 'List every noun and noun phrase, without judging yet. Notice that “book” and “copy” are both there, and so are “librarian” and “system”.',
            focus: ['statement'],
            inspect: [{ label: 'Nouns', content: 'member, book, library, copy, barcode,\nadult member, child member, day, librarian,\ndue date, system', language: 'text' }],
          },
          {
            title: 'The clear winners',
            caption: 'Member, book and copy each have their own data and their own identity, so each becomes a class. “Copy” becomes `BookItem`: one physical copy of a `Book`.',
            show: ['n-member', 'n-book', 'n-item'],
            focus: ['n-member', 'n-book', 'n-item'],
          },
          {
            title: 'Some nouns are only data',
            caption: 'A barcode is a single value that belongs to a copy, so it becomes a field. The due date is also a single value. But whose field? No class so far owns it. Keep that question open.',
            focus: ['n-item'],
            inspect: [{ label: 'Nouns that become fields', content: 'barcode   ->  BookItem.barcode\ndue date  ->  ?  (no owner yet)\nday       ->  a unit, part of "21 days"', language: 'text' }],
          },
          {
            title: 'Adult and child: a type, not two classes',
            caption: 'Adults and children differ only in two numbers: a loan limit and a loan period. That is data, from a fixed set of two. An enum fits.',
            show: ['n-type'],
            focus: ['n-member', 'n-type'],
            inspect: [{ label: 'Rules per type', content: 'ADULT   at most 5 copies, 21 days\nCHILD   at most 2 copies, 14 days', language: 'text' }],
          },
          {
            title: 'The library: keep it as the entry point',
            caption: 'The library holds every member and copy, and the front desk needs one object to call. `Library` stays, as the place where checkout and return start.',
            show: ['n-library'],
            focus: ['n-library'],
          },
          {
            title: 'The librarian: a user, not a class',
            caption: 'The librarian operates the system but has no data or rules of their own here. “The system” is the program itself. Neither becomes a class. A rule like “only senior librarians can mark copies lost” would change that.',
            show: ['n-librarian'],
            focus: ['n-librarian'],
            nodeState: { 'n-librarian': { tone: 'error', badge: 'not a class' } },
          },
          {
            title: 'Now the verbs',
            caption: 'List the verbs. Most become methods: check out, check in, mark as lost. One is different.',
            hide: ['n-librarian'],
            focus: ['statement'],
            inspect: [{ label: 'Verbs', content: 'borrow, own, check out, check in,\nreport (days late), mark (as lost)', language: 'text' }],
          },
          {
            title: '“Borrow” hides a class',
            caption: 'Each borrowing has its own data: which copy, which member, and when it is due. A verb with its own data is an event worth recording, so it becomes a class: `Loan`. The due date has found its owner.',
            show: ['n-loan'],
            focus: ['n-loan', 'n-member', 'n-item'],
            inspect: [{ label: 'Loan', content: 'copy      which BookItem\nmember    who borrowed it\ndue date  when it must come back', language: 'text' }],
          },
          {
            title: '“Mark as lost” adds a state',
            caption: 'A copy can now be available, on loan or lost. Three fixed states call for a second enum, `CopyStatus`, instead of a true-or-false flag.',
            show: ['n-status'],
            focus: ['n-item', 'n-status'],
          },
          {
            title: 'The candidate list',
            caption: 'Seven candidates survive: four classes for things and events, two enums for fixed sets of values, and the entry point. Two nouns became fields, and two were dropped.',
            focus: ['n-member', 'n-book', 'n-item', 'n-type', 'n-loan', 'n-status', 'n-library'],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'The decisions from the analysis, with the reason for each.',
      columns: ['Word in the text', 'Decision', 'Why'],
      rows: [
        ['member, book, copy', 'Classes: `Member`, `Book`, `BookItem`', 'Each has its own data and identity'],
        ['library', 'Class: `Library`', 'The entry point that holds members and copies'],
        ['barcode, due date', 'Fields', 'Single values that belong to another class'],
        ['adult, child', 'Enum: `MemberType`', 'A fixed set whose members differ only in data'],
        ['borrow', 'Class: `Loan`', 'An event with its own data'],
        ['mark as lost', 'Enum: `CopyStatus`', 'A copy now has three fixed states'],
        ['librarian, system', 'Nothing', 'A user of the program, and the program itself'],
      ],
    },
    {
      kind: 'text',
      text: '**Every noun gets a verdict: class, field, or nothing.**',
    },
    { kind: 'heading', text: 'Where noun analysis falls short' },
    {
      kind: 'text',
      text: 'Noun and verb analysis is quick, but it reads English, not meaning. Know its blind spots so you can correct for them.',
    },
    {
      kind: 'list',
      items: [
        '**One word, two ideas.** “Book” meant the copy in line 1 (members borrow books) and the title in line 2. Only thinking about the rules (a member borrows one particular copy) separates them.',
        '**Two words, one idea.** A statement may say member, borrower and patron for the same person. The analysis gives you three candidates for one class.',
        '**Important classes hide in verbs.** `Loan` was never a noun. Watch for verbs that carry data of their own: borrow, book, pay, transfer.',
        '**Nouns that are only data.** Barcode, name and due date look like nouns but are fields. A candidate with one value and no behavior is usually a field.',
        '**It says nothing about behavior.** The list tells you that `Loan` and `Member` exist. It doesn’t tell you which of them should work out the due date.',
      ],
    },
    {
      kind: 'think',
      question: 'Why not make `AdultMember` and `ChildMember` subclasses of `Member`? They are two kinds of member.',
      answer: 'Because they differ only in data, not in behavior. Both follow the same rule (“fewer loans than my limit”), just with different numbers. Subclasses would repeat the same code to return two constants. There is also a practical problem. Ravi will turn 18 one day and become an adult, but in Java an object keeps the class it was created with for its whole life. A `type` field holding an enum value can simply be changed. Inheritance fits when the behavior differs, as [Inheritance](lesson:inheritance) explains.',
    },
    { kind: 'heading', text: 'CRC cards: test the candidates by acting them out' },
    {
      kind: 'text',
      text: 'A list of classes isn’t a design until each class has a job, just as a list of relatives isn’t a wedding plan. Kent Beck and Ward Cunningham described a simple tool for this in their 1989 OOPSLA paper, [A Laboratory For Teaching Object-Oriented Thinking](https://c2.com/doc/oopsla89/paper.html). They wrote each class on a 4" x 6" index card with three parts.',
    },
    {
      kind: 'list',
      items: [
        '**Class name** at the top. The paper says the class name “creates a vocabulary for discussing a design.”',
        '**Responsibilities**: what the class knows and what it does, in short phrases.',
        '**Collaborators**: the other classes that send it messages or receive messages from it while it does its job.',
      ],
    },
    {
      kind: 'text',
      text: 'Then you rehearse the day. Pick a concrete case, such as “Ravi returns copy B-2 two days late”, and act it out. The paper encourages learners to pick up the card whose role they are playing while they act out the scenario. When a step has no card to hold it, you have found a missing responsibility: the “who greets the guests?” moment.\n\nIn the diagram below, each card is drawn as a box: the name on top, responsibilities in the middle, collaborators at the bottom. These are plain sentences, not UML members.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Acting out a late return with CRC cards',
        width: 800,
        height: 480,
        nodes: [kLibrary1, kLibrary2, kMember, kItem, kLoan],
        edges: [
          { id: 'lib-member', from: 'lib2', to: 'k-member', hidden: true },
          { id: 'lib-item', from: 'lib2', to: 'k-item', hidden: true },
          { id: 'lib-loan', from: 'lib2', to: 'k-loan', hidden: true },
        ],
        steps: [
          {
            title: 'Four cards on the table',
            caption: 'Write one card per candidate that does work. The enums and `Book` only hold data, so they appear as collaborators instead of cards of their own.',
            focus: ['lib1', 'k-member', 'k-item', 'k-loan'],
          },
          {
            title: 'Pick up the Library card',
            caption: 'The scenario: Ravi returns copy B-2 on 18 March, and it was due on 16 March. The front desk calls the library, so you pick up the `Library` card. “Checks a copy back in” is on it.',
            focus: ['lib1'],
            nodeState: { lib1: { tone: 'busy', badge: 'holding' } },
            inspect: [{ label: 'Scenario', content: 'Ravi returns copy B-2 on 2026-03-18.\nIt was due on 2026-03-16.', language: 'text' }],
          },
          {
            title: 'A gap: who finds the loan?',
            caption: 'The desk only has a barcode. To check the copy in, the library first needs the loan for B-2. No card says it can find a loan from a copy. The rehearsal has found a missing responsibility.',
            focus: ['lib1', 'k-loan'],
            nodeState: { lib1: { tone: 'warn', badge: 'gap' } },
          },
          {
            title: 'Add the responsibility',
            caption: 'The library already holds members and copies, so it can also keep active loans by barcode. Write the new line on its card. In code, this becomes the `activeLoans` map.',
            hide: ['lib1'],
            show: ['lib2', 'lib-member', 'lib-item', 'lib-loan'],
            focus: ['lib2'],
            nodeState: { lib2: { tone: 'ok', badge: 'updated' } },
          },
          {
            title: 'Tell the member',
            caption: 'With the loan found, Ravi’s list of loans must lose it. The `Member` card knows its loans, so the library tells the member to remove it.',
            focus: ['lib2', 'k-member'],
            activeEdges: ['lib-member'],
            nodeState: { 'k-member': { tone: 'ok', badge: '1 of 2' } },
            packets: [{ path: ['lib2', 'k-member'], label: 'remove loan' }],
          },
          {
            title: 'Put the copy back on the shelf',
            caption: 'Next, the copy’s status goes back to available. The `BookItem` card knows and changes its status, so it does this itself.',
            focus: ['lib2', 'k-item'],
            activeEdges: ['lib-item'],
            nodeState: { 'k-item': { tone: 'ok', badge: 'AVAILABLE' } },
            packets: [{ path: ['lib2', 'k-item'], label: 'back on shelf' }],
          },
          {
            title: 'Ask the loan how late it is',
            caption: 'Last, the desk needs the days late. That depends on the due date, and only the `Loan` card knows it. So the library hands the question to the loan, along with today’s date.',
            focus: ['lib2', 'k-loan'],
            activeEdges: ['lib-loan'],
            packets: [{ path: ['lib2', 'k-loan'], label: 'days late?' }],
          },
          {
            title: 'The loan answers: 2 days',
            caption: '18 March minus 16 March is 2 days. The loan’s card already said “works out the days late”, so it needs no change. The library reports 2 to the desk.',
            focus: ['lib2', 'k-loan'],
            activeEdges: ['lib-loan'],
            nodeState: { 'k-loan': { tone: 'ok', badge: '2 days' } },
            packets: [{ path: ['k-loan', 'lib2'], label: '2', tone: 'response' }],
          },
          {
            title: 'Every step had an owner',
            caption: 'The scenario ran to the end with one change to the cards, in the same order the code will run it. Rehearse a few more, such as a checkout that is refused, before you write code. Each gap is cheaper to fix on a card than in a class.',
            focus: ['lib2', 'k-member', 'k-item', 'k-loan'],
            inspect: [
              { label: 'Reported at the desk', content: 'B-2 returned 2 days late', language: 'text' },
              { label: 'Other scenarios to try', content: 'Ravi tries to borrow a third copy.\nAsha asks for a copy that is marked lost.\nA copy comes back on time.', language: 'text' },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'No cards? Use a list',
      text: 'In an interview you won’t have index cards. Write each class name with two or three short responsibility phrases under it, then talk through one scenario out loud. It is the same exercise, and the interviewer hears your reasoning.',
    },
    { kind: 'heading', text: 'Who owns each method: the information expert' },
    {
      kind: 'text',
      text: 'The cards raise a question at every step: which class should do this job? Craig Larman collected answers to that question as **GRASP**, the General Responsibility Assignment Software Patterns (or Principles). He describes them in his book *Applying UML and Patterns*, first published in 1997 (the third edition came out in 2004).\n\nOne of them answers our question directly: **Information Expert**. In plain words, give a job to the class that has the information the job needs, like the cousin with the guest list. To use it, name the job, list the data it needs, and find the class that already holds most of that data.',
    },
    {
      kind: 'text',
      text: 'Take the job “decide whether Ravi may borrow another copy”. It needs two facts: how many loans Ravi has, and the limit for his member type. Both live in `Member`. Here are two versions: a `Library` that works it out itself, and one that asks the expert.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'May Ravi borrow another copy?',
        width: 800,
        height: 300,
        nodes: [eLibrary, eRavi, eType],
        edges: [
          { id: 'l-r', from: 'library', to: 'ravi' },
          { id: 'r-t', from: 'ravi', to: 'type' },
        ],
        steps: [
          {
            title: 'Version 1: the library asks for data',
            caption: 'In the first version, `Member` only has getters, and the library does the thinking. It starts by asking for Ravi’s member type.',
            focus: ['library', 'ravi'],
            activeEdges: ['l-r'],
            packets: [{ path: ['library', 'ravi'], label: 'getType()' }],
          },
          {
            title: 'It gets CHILD back',
            caption: 'Ravi returns his type. The library now has to know what `CHILD` means.',
            focus: ['library', 'ravi'],
            activeEdges: ['l-r'],
            packets: [{ path: ['ravi', 'library'], label: 'CHILD', tone: 'response' }],
          },
          {
            title: 'It asks for the loan count',
            caption: 'Next it asks how many loans Ravi has, and gets 2.',
            focus: ['library', 'ravi'],
            activeEdges: ['l-r'],
            packets: [
              { path: ['library', 'ravi'], label: 'getLoanCount()' },
              { path: ['ravi', 'library'], label: '2', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The library applies the rule',
            caption: 'The library compares 2 with the limit for children, which it must look up itself. The rule now lives in `Library`, far from the data. If another class needs the same answer, the rule gets copied.',
            focus: ['library'],
            nodeState: { library: { tone: 'warn', badge: 'knows too much' } },
            inspect: [{ label: 'Inside Library (version 1)', content: 'limit = type == ADULT ? 5 : 2\nif loanCount >= limit: refuse', language: 'text' }],
          },
          {
            title: 'Version 2: ask the expert',
            caption: 'In the second version, the library asks one question and leaves the answer to the class that has the data.',
            focus: ['library', 'ravi'],
            activeEdges: ['l-r'],
            packets: [{ path: ['library', 'ravi'], label: 'canBorrow()' }],
          },
          {
            title: 'The member asks its type for the limit',
            caption: 'Ravi knows his loans but not the limit. The limit belongs to his member type, so he asks it. The enum constant `CHILD` is the expert on the rules for children.',
            focus: ['ravi', 'type'],
            activeEdges: ['r-t'],
            packets: [{ path: ['ravi', 'type'], label: 'getMaxLoans()' }],
          },
          {
            title: 'The type answers 2',
            caption: 'The `CHILD` constant returns its limit.',
            focus: ['ravi', 'type'],
            activeEdges: ['r-t'],
            packets: [{ path: ['type', 'ravi'], label: '2', tone: 'response' }],
          },
          {
            title: 'The member decides: no',
            caption: 'Ravi has 2 loans and the limit is 2, so the answer is `false`, and the library refuses: “Ravi may borrow at most 2 copies”. It learned the answer without learning the rule. Changing the limit for children touches one line in `MemberType`.',
            focus: ['library', 'ravi'],
            activeEdges: ['l-r'],
            nodeState: { ravi: { tone: 'ok', badge: '2 of 2' } },
            packets: [{ path: ['ravi', 'library'], label: 'false', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Ask the same question of every job in the requirements, and you get the table below. Notice how little `Library` keeps for itself: finding objects by ID, and running each flow in the right order.',
    },
    {
      kind: 'table',
      columns: ['Job', 'Data it needs', 'Who has it', 'Method'],
      rows: [
        ['May this member borrow?', 'Loan count, limit for the type', '`Member` (and its `MemberType`)', '`Member.canBorrow()`'],
        ['How long is the loan?', 'Loan period for the type', '`Member` (and its `MemberType`)', '`Member.getLoanDays()`'],
        ['When is it due?', 'Checkout date, loan period', '`Loan`, when it is created', '`Loan` constructor'],
        ['How many days late?', 'Due date, return date', '`Loan`', '`Loan.daysLate(on)`'],
        ['Is this copy on the shelf?', 'The copy’s status', '`BookItem`', '`BookItem.isAvailable()`'],
        ['Mark a copy lost', 'The copy’s status', '`BookItem`', '`BookItem.markLost()`'],
        ['Find the loan for a copy', 'All active loans', '`Library`', 'inside `Library.returnItem`'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'When the expert is the wrong choice',
      text: 'Information Expert is a starting rule, not a law. A `Loan` has all the data needed to save itself to a database. Putting SQL inside `Loan` would still be a mistake, because the class would then change for two reasons: loan rules and storage details. Jobs like saving, sending email or printing usually belong in separate classes, even when another class holds the data. [Single Responsibility Principle](lesson:single-responsibility) and [Repository](lesson:repository-pattern) cover this.',
    },
    {
      kind: 'text',
      text: 'This rule is close to “tell, don’t ask” from [DRY, KISS, YAGNI and the Law of Demeter](lesson:dry-kiss-yagni). Martin Fowler’s note on [Tell Dont Ask](https://martinfowler.com/bliki/TellDontAsk.html) puts the core idea simply: keep data and the behavior that uses it together. He also warns against removing every getter. Some queries, such as `getName()`, are useful and harmless.\n\n**Don’t borrow the guest list. Ask the cousin who keeps it.**',
    },
    { kind: 'heading', text: 'Enum, class or interface?' },
    {
      kind: 'text',
      text: 'Every candidate must also become the right *kind* of type. The question to ask is what varies, and whether the set of variations is fixed.',
    },
    {
      kind: 'table',
      columns: ['Use', 'When', 'In the library'],
      rows: [
        ['A field', 'One value with no behavior of its own', '`barcode`, `name`, `dueOn`'],
        ['An enum', 'A fixed, known set of values that differ only in data', '`MemberType` (limit and period), `CopyStatus`'],
        ['A class', 'Something with identity or changing state, plus rules', '`Member`, `BookItem`, `Loan`, `Library`'],
        ['An interface', 'Several interchangeable behaviors, and the set may grow', 'Fine rules that differ per library (an extension)'],
      ],
    },
    {
      kind: 'text',
      text: 'The hardest choice is between an enum and an interface, and one warning sign helps. If you find yourself writing `switch (type)` in several places to pick different *logic*, the variations are behavior, not data. That is the moment to replace the enum with an interface and one class per variation, as [Polymorphism](lesson:polymorphism) shows.\n\nFines are a good example. One library charges ₹5 a day, another charges a flat ₹50, a third charges per day but caps the total at ₹200. That is open-ended behavior, so it would be an interface.\n\n**Fixed set, only data: enum. Open set, different behavior: interface.**',
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'Here is the design as code, each type in its own file, each after the types it uses. We start with the two enums.\n\n`MemberType` is a Java enum with fields. Each constant passes its limit and loan period to the enum’s constructor, so the rules for a type sit right next to its name. In TypeScript, `MemberType` is a union of two strings, and two small functions return each type’s numbers.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MemberType.java',
      caption: 'A fixed set of member types, each with its own rules.',
      code: TYPE_JAVA,
      alternatives: [{ language: 'ts', filename: 'memberType.ts', code: TYPE_TS }],
    },
    {
      kind: 'text',
      text: 'The two `switch` statements in the TypeScript tab pick *numbers*, not logic, so this is still the “only data” case from the table.\n\n`CopyStatus` is the simplest kind of enum: three names and nothing else.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CopyStatus.java',
      caption: 'The three states of a copy.',
      code: STATUS_JAVA,
      alternatives: [{ language: 'ts', filename: 'copyStatus.ts', code: STATUS_TS }],
    },
    {
      kind: 'text',
      text: '`Book` is unchanged from the previous lesson: a title and an author.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Book.java',
      caption: 'A title in the catalog.',
      code: BOOK_JAVA,
      alternatives: [{ language: 'ts', filename: 'book.ts', code: BOOK_TS }],
    },
    {
      kind: 'text',
      text: '`BookItem` now holds a `CopyStatus` instead of a boolean. Every question and change about the status goes through the copy’s own methods.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'BookItem.java',
      caption: 'One copy and its status.',
      code: ITEM_JAVA,
      alternatives: [{ language: 'ts', filename: 'bookItem.ts', code: ITEM_TS }],
    },
    {
      kind: 'text',
      text: 'Notice that `markOnLoan` refuses a lost copy as well as one already on loan, because it checks for `AVAILABLE`. Its error message prints the actual status, such as `B-4 is LOST`.\n\n`Loan` is the information expert on dates. It works out the due date when it is created, and the days late on return.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Loan.java',
      caption: 'One borrowing, and the date arithmetic that goes with it.',
      code: LOAN_JAVA,
      alternatives: [{ language: 'ts', filename: 'loan.ts', code: LOAN_TS }],
    },
    {
      kind: 'text',
      text: 'The loan period arrives as a plain number, so `Loan` doesn’t need to know about member types at all.\n\n`Member` is the expert on whether it may borrow. It holds the loans and asks its type for the numbers.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Member.java',
      caption: 'A member decides its own borrowing questions.',
      code: MEMBER_JAVA,
      alternatives: [{ language: 'ts', filename: 'member.ts', code: MEMBER_TS }],
    },
    {
      kind: 'text',
      text: 'Other classes call `canBorrow()` and `getLoanDays()` and never see the rule itself. If the limits change, `Member` doesn’t even change: `MemberType` does.\n\n`Library` finds objects and calls them in order. Compare `checkout` with the table above: every rule is a call to the class that owns it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Library.java',
      caption: 'The entry point coordinates; the experts decide.',
      code: LIBRARY_JAVA,
      alternatives: [{ language: 'ts', filename: 'library.ts', code: LIBRARY_TS }],
    },
    {
      kind: 'text',
      text: 'The loan period now comes from `member.getLoanDays()`, not from a constant in `Library`. That one call is what lets Asha keep a book for 21 days while Ravi keeps his for 14.\n\nThe demo runs every new rule: both loan periods, the child limit, a lost copy and a late return. The catalog: two copies of *Wings of Fire* (B-1 and B-2), plus *Malgudi Days* (B-3) and *The Guide* (B-4).',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Both member types, a refused checkout, a lost copy and a late return.',
      code: MAIN_JAVA,
      alternatives: [{ language: 'ts', filename: 'main.ts', code: MAIN_TS }],
    },
    {
      kind: 'text',
      text: '**What just happened.** Asha and Ravi borrowed the two copies of *Wings of Fire* on the same day, yet their due dates differ: 23 March for Asha, an adult, and 16 March for Ravi, a child. Ravi then took *Malgudi Days* and reached his limit of 2, so the desk refused *The Guide*. After B-4 was marked lost, it was refused to Asha too, with its status in the message. Finally Ravi returned B-2 on 18 March, two days late. That is the exact scenario we rehearsed with the cards.',
    },
    {
      kind: 'think',
      question: 'A new rule arrives: members with an overdue loan may not borrow anything until they return it. Which class changes?',
      answer: '`Member`, through `canBorrow()`. The rule needs the member’s loans and today’s date. The member holds the loans, and each loan can say whether it is overdue on a given date. So `canBorrow` gains a date parameter and asks each of its loans. `Library` changes only to pass today’s date along. Because the rule had one owner, the change has one home.',
    },
  ],
  takeaways: [
    'Noun and verb analysis gives a quick first list of candidates. Decide for each noun: class, field or nothing.',
    'Watch its blind spots: one word with two meanings, synonyms, and important classes hiding in verbs, like `Loan` in “borrow”.',
    'CRC cards (Beck and Cunningham, 1989) list each class’s responsibilities and collaborators. Acting out a scenario with them exposes missing jobs.',
    'Information Expert, from Craig Larman’s GRASP: give each job to the class that has the data it needs.',
    'Use an enum for a fixed set that differs only in data, a class for things with identity and state, and an interface for behavior that varies and may grow.',
  ],
  explainIt:
    'To get from requirements to classes, I start by marking the nouns and verbs in the problem statement. Each noun becomes a class, a field or nothing, and I look for verbs that carry their own data, like “borrow”, which becomes a `Loan` class. Then I give each class a few responsibilities, CRC-card style, and act out a scenario to find missing jobs. To decide where a method goes, I use Information Expert from Larman’s GRASP: the class with the data does the job. So `Member` decides whether it may borrow, and `Loan` works out the days late. Finally I pick the right kind of type: enums for fixed sets of values, classes for things with state, and interfaces for behavior that varies.',
  references: [
    {
      title: 'A Laboratory For Teaching Object-Oriented Thinking',
      url: 'https://c2.com/doc/oopsla89/paper.html',
      source: 'Kent Beck and Ward Cunningham, OOPSLA 1989',
      note: 'The short original paper on CRC cards, with advice on running scenarios. Very readable.',
    },
    {
      title: 'Applying UML and Patterns, 3rd Edition',
      url: 'https://www.informit.com/store/applying-uml-and-patterns-an-introduction-to-object-9780131489066',
      source: 'Craig Larman, Pearson',
      note: 'The book that introduced GRASP. Chapter 17, “GRASP: Designing Objects with Responsibilities”, is where the patterns begin.',
    },
    {
      title: 'Tell Dont Ask',
      url: 'https://martinfowler.com/bliki/TellDontAsk.html',
      source: 'Martin Fowler',
      note: 'A one-page note on keeping data and behavior together, and where to stop.',
    },
  ],
});
