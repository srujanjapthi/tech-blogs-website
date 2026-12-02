import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the six steps, applied to a library ---------- */

const step = (id: string, label: string, sublabel: string, kind: DiagramNode['kind'], x: number, y: number, info: string): DiagramNode => ({
  id,
  label,
  sublabel,
  kind,
  x,
  y,
  w: 180,
  info,
});

const mSteps: DiagramNode[] = [
  step('s1', '1. Clarify', 'requirements, scope', 'user', 130, 90, 'Ask questions until you know what the system must do and what it does not need to do. Write the answers down as a short list.'),
  step('s2', '2. Entities', 'the things involved', 'search', 400, 90, 'List the kinds of things the requirements talk about: books, copies, members, loans. Each one is a candidate class.'),
  step('s3', '3. Relate', 'jobs and links', 'service', 670, 90, 'Decide how the entities connect (who holds a reference to whom, and how many) and which entity is responsible for each job.'),
  step('s4', '4. Draw', 'the class diagram', 'class', 670, 260, 'Sketch the classes with their key fields and methods, and the lines between them. A sketch, not a complete specification.'),
  step('s5', '5. Code', 'the core flows', 'function', 400, 260, 'Write the classes and the one or two flows that matter most, then run them. Working code for the core beats half-written code for everything.'),
  step('s6', '6. Extend', 'and trade-offs', 'monitor', 130, 260, 'Show how the design absorbs likely follow-up requirements, discuss what happens when two requests arrive at once, and name the trade-offs you made.'),
];

/* ---------- Diagram 2: the class diagram, built up ---------- */

const cBook: DiagramNode = {
  id: 'book',
  label: 'Book',
  kind: 'class',
  x: 682,
  y: 480,
  members: ['- title: String', '- author: String'],
  hidden: true,
  info: '**Book**: a title in the catalog, such as *Malgudi Days* by R. K. Narayan. It describes what the book is, not any one copy of it.',
};

const cItem: DiagramNode = {
  id: 'item',
  label: 'BookItem',
  kind: 'class',
  x: 682,
  y: 290,
  members: ['- barcode: String', '- book: Book', '- available: boolean', '---', '+ isAvailable(): boolean', '+ markBorrowed(): void', '+ markReturned(): void'],
  hidden: true,
  info: '**BookItem**: one physical copy on the shelf, identified by its barcode. A member borrows a copy, never a title.',
};

const cMember: DiagramNode = {
  id: 'member',
  label: 'Member',
  kind: 'class',
  x: 120,
  y: 298,
  members: ['+ static MAX_LOANS: int', '- id: String', '- loans: List<Loan>', '---', '+ canBorrow(): boolean', '+ addLoan(loan: Loan): void', '+ removeLoan(loan: Loan): void'],
  hidden: true,
  info: '**Member**: a person with a library card. It keeps its own active loans, so it can answer “may I borrow one more?” by itself.',
};

const cLoan: DiagramNode = {
  id: 'loan',
  label: 'Loan',
  kind: 'class',
  x: 420,
  y: 455,
  members: ['- item: BookItem', '- memberId: String', '- dueOn: LocalDate', '---', '+ daysLate(on: LocalDate): long'],
  hidden: true,
  info: '**Loan**: the record that one member has one copy until a due date. It knows its due date, so it works out how many days late a return is.',
};

const cLibrary: DiagramNode = {
  id: 'library',
  label: 'Library',
  kind: 'class',
  x: 400,
  y: 88,
  members: [
    '- static LOAN_DAYS: int',
    '- members: Map<String, Member>',
    '- items: Map<String, BookItem>',
    '- activeLoans: Map<String, Loan>',
    '---',
    '+ checkout(memberId, barcode, today): Loan',
    '+ returnItem(barcode, today): long',
  ],
  hidden: true,
  info: '**Library**: the entry point the front desk calls. It finds the member and the copy, checks the rules, and records the loan. In both methods, `memberId` and `barcode` are strings and `today` is a date.',
};

/* ---------- Diagram 3: the checkout flow at run time ---------- */

const rDesk: DiagramNode = {
  id: 'desk',
  label: 'Your code',
  sublabel: 'the front desk',
  kind: 'generic',
  x: 95,
  y: 200,
  w: 150,
  info: 'The code behind the front desk. The librarian scans Asha’s card and the book, and this code calls the library. In the demo below it is the `main` method.',
};

const rLibrary: DiagramNode = {
  id: 'library',
  label: 'library: Library',
  kind: 'object',
  x: 335,
  y: 200,
  w: 180,
  info: 'The one `Library` object. It holds every member and copy in maps keyed by ID and barcode.',
};

const rAsha: DiagramNode = {
  id: 'asha',
  label: 'asha: Member',
  kind: 'object',
  x: 625,
  y: 80,
  w: 170,
  info: 'Member `M-1`, Asha. She has no loans yet.',
};

const rCopy: DiagramNode = {
  id: 'copy',
  label: 'b1: BookItem',
  kind: 'object',
  x: 625,
  y: 200,
  w: 170,
  info: 'Copy `B-1` of *Wings of Fire*, one of the library’s two copies. It is on the shelf, so `available` is `true`.',
};

const rLoan: DiagramNode = {
  id: 'loan',
  label: 'loan: Loan',
  kind: 'object',
  x: 625,
  y: 320,
  w: 170,
  hidden: true,
  info: 'The new `Loan` object. It exists only after both rules have passed.',
};

/* ---------- Code ---------- */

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
    private boolean available = true;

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

    public boolean isAvailable() {
        return available;
    }

    public void markBorrowed() {
        if (!available) {
            throw new IllegalStateException(barcode + " is already on loan");
        }
        available = false;
    }

    public void markReturned() {
        available = true;
    }
}`;

const ITEM_TS = `class BookItem {
  private readonly barcode: string;
  private readonly book: Book;
  private available = true;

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

  isAvailable(): boolean {
    return this.available;
  }

  markBorrowed(): void {
    if (!this.available) {
      throw new Error(\`\${this.barcode} is already on loan\`);
    }
    this.available = false;
  }

  markReturned(): void {
    this.available = true;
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
    public static final int MAX_LOANS = 3;

    private final String id;
    private final String name;
    private final List<Loan> loans = new ArrayList<>();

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

    public boolean canBorrow() {
        return loans.size() < MAX_LOANS;
    }

    public void addLoan(Loan loan) {
        if (!canBorrow()) {
            throw new IllegalStateException(name + " already has " + MAX_LOANS + " books");
        }
        loans.add(loan);
    }

    public void removeLoan(Loan loan) {
        loans.remove(loan);
    }
}`;

const MEMBER_TS = `class Member {
  static readonly MAX_LOANS = 3;

  private readonly id: string;
  private readonly name: string;
  private readonly loans: Loan[] = [];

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

  canBorrow(): boolean {
    return this.loans.length < Member.MAX_LOANS;
  }

  addLoan(loan: Loan): void {
    if (!this.canBorrow()) {
      throw new Error(\`\${this.name} already has \${Member.MAX_LOANS} books\`);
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
    private static final int LOAN_DAYS = 14;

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
        // Check every rule before changing anything.
        if (!member.canBorrow()) {
            throw new IllegalStateException(member.getName() + " already has " + Member.MAX_LOANS + " books");
        }
        if (!item.isAvailable()) {
            throw new IllegalStateException(barcode + " is already on loan");
        }
        Loan loan = new Loan(item, memberId, today, LOAN_DAYS);
        item.markBorrowed();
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
  private static readonly LOAN_DAYS = 14;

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
    // Check every rule before changing anything.
    if (!member.canBorrow()) {
      throw new Error(\`\${member.getName()} already has \${Member.MAX_LOANS} books\`);
    }
    if (!item.isAvailable()) {
      throw new Error(\`\${barcode} is already on loan\`);
    }
    const loan = new Loan(item, memberId, today, Library.LOAN_DAYS);
    item.markBorrowed();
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
        library.addMember(new Member("M-1", "Asha"));
        library.addMember(new Member("M-2", "Ravi"));
        Book wingsOfFire = new Book("Wings of Fire", "A. P. J. Abdul Kalam");
        Book malgudiDays = new Book("Malgudi Days", "R. K. Narayan");
        Book theGuide = new Book("The Guide", "R. K. Narayan");
        Book swamiAndFriends = new Book("Swami and Friends", "R. K. Narayan");
        library.addItem(new BookItem("B-1", wingsOfFire));
        library.addItem(new BookItem("B-2", wingsOfFire));
        library.addItem(new BookItem("B-3", malgudiDays));
        library.addItem(new BookItem("B-4", theGuide));
        library.addItem(new BookItem("B-5", swamiAndFriends));

        LocalDate march2 = LocalDate.of(2026, 3, 2);
        Loan loan = library.checkout("M-1", "B-1", march2);
        System.out.println("Asha borrowed B-1, due " + loan.getDueOn());

        try {
            library.checkout("M-2", "B-1", march2);
        } catch (IllegalStateException e) {
            System.out.println("Refused: " + e.getMessage());
        }
        Loan ravi = library.checkout("M-2", "B-2", march2);
        System.out.println("Ravi borrowed B-2, due " + ravi.getDueOn());

        library.checkout("M-1", "B-3", march2);
        library.checkout("M-1", "B-4", march2);
        try {
            library.checkout("M-1", "B-5", march2);
        } catch (IllegalStateException e) {
            System.out.println("Refused: " + e.getMessage());
        }

        LocalDate march19 = LocalDate.of(2026, 3, 19);
        long daysLate = library.returnItem("B-1", march19);
        System.out.println("B-1 returned " + daysLate + " days late");

        Loan next = library.checkout("M-1", "B-5", march19);
        System.out.println("Asha borrowed B-5, due " + next.getDueOn());
        // Asha borrowed B-1, due 2026-03-16
        // Refused: B-1 is already on loan
        // Ravi borrowed B-2, due 2026-03-16
        // Refused: Asha already has 3 books
        // B-1 returned 3 days late
        // Asha borrowed B-5, due 2026-04-02
    }
}`;

const MAIN_TS = `function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

const library = new Library();
library.addMember(new Member('M-1', 'Asha'));
library.addMember(new Member('M-2', 'Ravi'));
const wingsOfFire = new Book('Wings of Fire', 'A. P. J. Abdul Kalam');
const malgudiDays = new Book('Malgudi Days', 'R. K. Narayan');
const theGuide = new Book('The Guide', 'R. K. Narayan');
const swamiAndFriends = new Book('Swami and Friends', 'R. K. Narayan');
library.addItem(new BookItem('B-1', wingsOfFire));
library.addItem(new BookItem('B-2', wingsOfFire));
library.addItem(new BookItem('B-3', malgudiDays));
library.addItem(new BookItem('B-4', theGuide));
library.addItem(new BookItem('B-5', swamiAndFriends));

const march2 = new Date('2026-03-02');
const loan = library.checkout('M-1', 'B-1', march2);
console.log(\`Asha borrowed B-1, due \${isoDate(loan.getDueOn())}\`);

try {
  library.checkout('M-2', 'B-1', march2);
} catch (e) {
  if (e instanceof Error) console.log(\`Refused: \${e.message}\`);
}
const ravi = library.checkout('M-2', 'B-2', march2);
console.log(\`Ravi borrowed B-2, due \${isoDate(ravi.getDueOn())}\`);

library.checkout('M-1', 'B-3', march2);
library.checkout('M-1', 'B-4', march2);
try {
  library.checkout('M-1', 'B-5', march2);
} catch (e) {
  if (e instanceof Error) console.log(\`Refused: \${e.message}\`);
}

const march19 = new Date('2026-03-19');
const daysLate = library.returnItem('B-1', march19);
console.log(\`B-1 returned \${daysLate} days late\`);

const next = library.checkout('M-1', 'B-5', march19);
console.log(\`Asha borrowed B-5, due \${isoDate(next.getDueOn())}\`);
// Asha borrowed B-1, due 2026-03-16
// Refused: B-1 is already on loan
// Ravi borrowed B-2, due 2026-03-16
// Refused: Asha already has 3 books
// B-1 returned 3 days late
// Asha borrowed B-5, due 2026-04-02`;

const OUTPUT = `Asha borrowed B-1, due 2026-03-16
Refused: B-1 is already on loan
Ravi borrowed B-2, due 2026-03-16
Refused: Asha already has 3 books
B-1 returned 3 days late
Asha borrowed B-5, due 2026-04-02`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 11 am, and Priya’s first design interview has just begun. The interviewer types one line into the shared document: “Design the book checkout for a library.” Then they wait. Priya has a blank page and about 45 minutes.\n\nThere are two common ways to lose from here. Some people start typing a `Library` class at once. Twenty minutes in, they notice that a member borrows one *copy* of a book, not the book itself, and rewrite everything with the clock running. Others draw boxes for 40 minutes and never run a line of code.\n\nBoth traps have the same cure: a fixed order of work. With it, you always know what to do next, even on a problem you have never seen.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'How a good tailor works',
      text: 'Think of a tailor stitching you a kurta. First they ask what it’s for and take your measurements. They list the pieces: front, back, two sleeves, a collar. They decide which seam joins which piece, chalk the pattern on the cloth, and only then cut and stitch the main seams. You try it on. Last comes the talk about later: “Can it be let out if I need more room?”\n\nA tailor who cuts before measuring wastes the cloth. One who keeps redrawing the chalk lines never hands you a kurta. Design work goes wrong in exactly the same two ways.',
    },
    {
      kind: 'table',
      caption: 'Each thing the tailor does has a partner step in design.',
      columns: ['At the tailor', 'The step', 'In the library problem'],
      rows: [
        ['Asks what it’s for, takes measurements', '1. Clarify', 'Who uses it? How many books? How long?'],
        ['Lists the pieces', '2. Entities', '`Book`, `BookItem`, `Member`, `Loan`, `Library`'],
        ['Decides which seam joins which piece', '3. Relate', 'A member holds loans; each loan points to one copy'],
        ['Chalks the pattern on the cloth', '4. Draw', 'The class diagram'],
        ['Stitches the main seams; you try it on', '5. Code', 'Checkout and return, run in a short demo'],
        ['“Can it be let out later?”', '6. Extend', 'Holds, fines, two requests at the same moment'],
      ],
    },
    {
      kind: 'text',
      text: '**Measure before you cut, and try it on before you talk about alterations.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Requirement', meaning: 'Something the system must do, stated so you can check it. “A member can borrow at most 3 books at a time” is a requirement.' },
        { term: 'Scope', meaning: 'The set of requirements you will design for now. Anything *out of scope* is left out on purpose, and you say so.' },
        { term: 'Entity', meaning: 'A kind of thing the problem talks about that has its own data and identity, such as a member or a copy of a book. Most entities become classes.' },
        { term: 'Core flow', meaning: 'One important action, followed call by call through the objects. “Check out a book” is the core flow of a library.' },
        { term: 'Trade-off', meaning: 'A choice that gains something and costs something else. Naming the cost is part of the design.' },
      ],
    },
    { kind: 'heading', text: 'The six steps at a glance' },
    {
      kind: 'text',
      text: 'Each step answers one question and hands something concrete to the next. Here is what each one produces for a small city library: one front desk, a few thousand books, and members with library cards.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Six steps from a vague problem to working code',
        width: 800,
        height: 330,
        nodes: mSteps,
        edges: [
          { id: 'e12', from: 's1', to: 's2' },
          { id: 'e23', from: 's2', to: 's3' },
          { id: 'e34', from: 's3', to: 's4' },
          { id: 'e45', from: 's4', to: 's5' },
          { id: 'e56', from: 's5', to: 's6' },
        ],
        steps: [
          {
            title: 'The problem arrives',
            caption: 'The prompt is short on purpose. It doesn’t say who uses the system, how many books a member may take, or what happens when a book comes back late. Finding those gaps is the first part of the job.',
            focus: ['s1'],
            inspect: [{ label: 'The prompt', content: 'Design the book checkout for a library.', language: 'text' }],
          },
          {
            title: 'Step 1: ask before you design',
            caption: 'Priya asks a handful of questions and writes down the answers. Each answer removes a guess. Asking about fines and holds also lets her agree to leave them out for now.',
            focus: ['s1'],
            nodeState: { s1: { tone: 'busy', badge: 'about 5 min' } },
            inspect: [
              {
                label: 'Questions and answers',
                content: 'Who uses it?          Librarians at the front desk.\nSeveral copies of one book?   Yes, each has a barcode.\nHow many books per member?   At most 3 at a time.\nHow long is a loan?          14 days.\nFines, holds, search?        Out of scope for now.',
                language: 'text',
              },
            ],
          },
          {
            title: 'Step 1 ends with a written list',
            caption: 'The answers become a short, numbered list of requirements, plus a list of what is out of scope. Everything she designs from now on should trace back to a line here.',
            focus: ['s1'],
            nodeState: { s1: { tone: 'ok', badge: 'done' } },
            inspect: [
              {
                label: 'Requirements',
                content: 'R1  A member checks out an available copy.\nR2  A member has at most 3 copies at a time.\nR3  A loan is due 14 days after checkout.\nR4  A member returns a copy; we report days late.\n\nOut of scope: fines, holds, search, payments.',
                language: 'text',
              },
            ],
          },
          {
            title: 'Step 2: find the entities',
            caption: 'She reads the requirements and lists the things they talk about. Book and copy are different: one title can have many copies. The verb “checks out” hides a thing too: the loan itself.',
            focus: ['s1', 's2'],
            activeEdges: ['e12'],
            packets: [{ path: ['s1', 's2'], label: 'requirements', tone: 'data' }],
            inspect: [{ label: 'Entities', content: 'Book       a title, such as Malgudi Days\nBookItem   one physical copy, with a barcode\nMember     a person with a library card\nLoan       one copy lent to one member until a date\nLibrary    the entry point the front desk calls', language: 'text' }],
          },
          {
            title: 'Step 3: relationships and responsibilities',
            caption: 'She decides who knows whom, how many, and who owns each job. A job goes to the entity that has the data it needs: the loan knows its due date, so the loan works out the days late.',
            focus: ['s2', 's3'],
            activeEdges: ['e23'],
            packets: [{ path: ['s2', 's3'], label: 'entities', tone: 'data' }],
            inspect: [
              { label: 'Relationships', content: 'A BookItem is a copy of 1 Book.\nA Member holds 0 to 3 Loans.\nA Loan refers to 1 BookItem.', language: 'text' },
              { label: 'Responsibilities', content: 'BookItem  knows if it is on the shelf\nMember    decides if it may borrow more\nLoan      works out the days late\nLibrary   checks the rules, records the loan', language: 'text' },
            ],
          },
          {
            title: 'Step 4: draw the class diagram',
            caption: 'The entities, their key fields and methods, and the lines between them go on the board. Only what helps the conversation. The full diagram appears further down.',
            focus: ['s3', 's4'],
            activeEdges: ['e34'],
            packets: [{ path: ['s3', 's4'], label: 'jobs and links', tone: 'data' }],
            inspect: [{ label: 'Sketch', content: 'Library  o--> * Member\nLibrary  o--> * BookItem\nLibrary  ---> * Loan        (active loans)\nMember   ---> 0..3 Loan\nLoan     ---> 1 BookItem\nBookItem ---> 1 Book', language: 'text' }],
          },
          {
            title: 'Step 5: code the core flows',
            caption: 'She writes the classes and the checkout and return flows, then runs them with a short demo. The demo shows the rules working: a copy already on loan is refused, and so is a fourth book.',
            focus: ['s4', 's5'],
            activeEdges: ['e45'],
            packets: [{ path: ['s4', 's5'], label: 'class sketch', tone: 'data' }],
            inspect: [{ label: 'Console', content: OUTPUT, language: 'text' }],
          },
          {
            title: 'Step 6: extensions, concurrency and trade-offs',
            caption: 'Finally, she puts the design under pressure. Where would holds and fines plug in? What if two checkout requests for the same copy arrive at the same moment? What did she trade away, and why?',
            focus: ['s5', 's6'],
            activeEdges: ['e56'],
            packets: [{ path: ['s5', 's6'], label: 'working code', tone: 'data' }],
            inspect: [
              {
                label: 'Questions to answer',
                content: 'Add holds: where does the waiting list live?\nAdd fines: which class changes?\nTwo requests, one copy, same moment: what breaks?\nWhy memberId in Loan instead of a Member?',
                language: 'text',
              },
            ],
          },
          {
            title: 'One line in, working code out',
            caption: 'A one-line prompt became a requirements list, five classes, a diagram, a running demo and a list of follow-ups. Each step handed the next one something concrete, so Priya always knew what to do next.',
            focus: ['s1', 's2', 's3', 's4', 's5', 's6'],
            activeEdges: ['e12', 'e23', 'e34', 'e45', 'e56'],
            nodeState: { s1: { tone: 'ok', badge: 'requirements' }, s2: { tone: 'ok', badge: '5 entities' }, s3: { tone: 'ok', badge: 'jobs and links' }, s4: { tone: 'ok', badge: 'diagram' }, s5: { tone: 'ok', badge: 'runs' }, s6: { tone: 'ok', badge: 'follow-ups' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'In an interview the clock matters, so it helps to know roughly how long each step takes. Treat this as a starting plan, not a rule. Interviewers steer: if yours asks for code early, move to code early.',
    },
    {
      kind: 'table',
      caption: 'A rough time plan. Leave a few minutes at the start for introductions and at the end for your own questions.',
      columns: ['Step', 'The question it answers', 'What you produce', '45-minute round', '60-minute round'],
      rows: [
        ['1. Clarify', 'What must the system do, and what not?', 'A list of requirements and an out-of-scope list', '~5 min', '~7 min'],
        ['2. Entities', 'What kinds of things are involved?', 'A list of candidate classes', '~5 min', '~5 min'],
        ['3. Relate', 'Who knows whom, and who does which job?', 'Relationships with multiplicity; one job per class', '~5 min', '~5 min'],
        ['4. Draw', 'What does the design look like as a whole?', 'A class diagram sketch', '~5 min', '~8 min'],
        ['5. Code', 'Does the design actually work?', 'Classes and the core flows, with a small demo', '~15 min', '~20 min'],
        ['6. Extend', 'Will it survive change and load?', 'Answers about extensions, concurrency and trade-offs', '~5 min', '~10 min'],
      ],
    },
    { kind: 'heading', text: 'Step 1: clarify requirements and scope' },
    {
      kind: 'text',
      text: 'A one-line prompt is vague on purpose. Part of what’s being checked is whether you ask before you build. Ask about behavior and rules, not technology. The list below covers the usual questions.\n\nWrite the answers down as numbered requirements. Numbers let you say later, “this method covers R2.” Then write a second, shorter list: what you will **not** build. Out-of-scope items aren’t forgotten. They come back in step 6 as extensions.',
    },
    {
      kind: 'list',
      items: [
        '**Users and actions.** Who does what? Here, a librarian checks books out and in for a member.',
        '**Limits and rules.** How many books at once? How long is a loan? Can a member renew?',
        '**Unhappy paths.** What if the copy is already on loan, the member is at the limit, or the book comes back late?',
        '**Scale and concurrency.** Is there one front desk or several? This decides whether step 6 needs a concurrency answer.',
        '**What to leave out.** Agree on it out loud: “I’ll leave fines and holds for later, if that’s OK.”',
      ],
    },
    {
      kind: 'think',
      question: 'Why write down what is out of scope? Nobody is going to build it anyway.',
      answer: 'Because it protects your time and sets expectations. Without the list, you may drift into designing fines halfway through the checkout code. The interviewer may also wonder whether you forgot them. A written out-of-scope list shows you saw these features and chose to postpone them. It also hands you a ready-made agenda for step 6.',
    },
    {
      kind: 'text',
      text: '**Every question you skip becomes a guess hidden in your code.**',
    },
    { kind: 'heading', text: 'Steps 2 and 3: entities, relationships and responsibilities' },
    {
      kind: 'text',
      text: 'Read your requirements and pick out the things they talk about. Each kind of thing with its own data is a candidate class. For the library, the first pass gives book, member and library.\n\nTwo entities need a closer look. The library owns two copies of *Wings of Fire*, and a member borrows one particular copy. So **book** (the title) and **book item** (one copy with a barcode) are different classes. The second hidden entity is the **loan**. “Checks out” is a verb, but each checkout has its own data: which copy, which member, and a due date. When an event has data of its own, the event usually deserves a class. [From Requirements to Classes](lesson:from-requirements-to-classes) covers this search in depth.',
    },
    {
      kind: 'text',
      text: 'Then give each class its job. A useful rule: put each job in the class that already has the data for it. The table records the result of step 3.',
    },
    {
      kind: 'table',
      columns: ['Class', 'Responsibility', 'Knows', 'Works with'],
      rows: [
        ['`Book`', 'Describes a title', 'Title, author', 'Nothing'],
        ['`BookItem`', 'Tracks one copy and whether it is on the shelf', 'Barcode, its book, available or not', '`Book`'],
        ['`Member`', 'Decides whether it may borrow another copy', 'ID, name, its active loans', '`Loan`'],
        ['`Loan`', 'Records one borrowing and works out lateness', 'The copy, the member’s ID, the due date', '`BookItem`'],
        ['`Library`', 'Runs checkout and return: finds objects, checks rules, records loans', 'All members, copies and active loans', 'All of the above'],
      ],
    },
    {
      kind: 'text',
      text: '**Look for the copy behind the book, and the loan behind the verb.**',
    },
    { kind: 'heading', text: 'Step 4: draw the class diagram' },
    {
      kind: 'text',
      text: 'Now turn the table into a class diagram, using the notation from [Reading Class Diagrams](lesson:reading-class-diagrams) and the lines from [Relationships Between Classes](lesson:class-relationships). Keep it a sketch. Show the fields and methods the core flows need, and leave out simple getters.\n\nWe build it one class at a time, simplest first, and check each line against the requirements.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The library checkout, as a class diagram',
        width: 800,
        height: 520,
        nodes: [cLibrary, cMember, cItem, cLoan, cBook],
        edges: [
          { id: 'item-book', from: 'item', to: 'book', relation: 'association', fromLabel: '*', toLabel: '1', hidden: true },
          { id: 'member-loan', from: 'member', to: 'loan', relation: 'association', fromLabel: '1', toLabel: '0..3', hidden: true },
          { id: 'loan-item', from: 'loan', to: 'item', relation: 'association', toLabel: '1', hidden: true },
          { id: 'lib-member', from: 'library', to: 'member', relation: 'aggregation', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 'lib-item', from: 'library', to: 'item', relation: 'aggregation', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 'lib-loan', from: 'library', to: 'loan', relation: 'association', toLabel: '*', hidden: true },
        ],
        steps: [
          {
            title: 'Book: the title',
            caption: 'Start with the simplest class. `Book` describes a title, such as *Malgudi Days*, and nothing else. Its fields never change after it is created.',
            show: ['book'],
            focus: ['book'],
          },
          {
            title: 'BookItem: one copy',
            caption: '`BookItem` is a copy with a barcode and an `available` flag. The line with an open arrowhead is an association: each copy refers to its book. Many copies (`*`) share one book (`1`).',
            show: ['item', 'item-book'],
            focus: ['item', 'book'],
            activeEdges: ['item-book'],
          },
          {
            title: 'Member: the borrower',
            caption: '`Member` keeps a list of its active loans, and the limit lives in the constant `MAX_LOANS = 3`. That makes `canBorrow()` easy: fewer than 3 loans means yes. This covers requirement R2.',
            show: ['member'],
            focus: ['member'],
          },
          {
            title: 'Loan: the event that became a class',
            caption: 'A `Loan` holds a due date and works out the days late (R3 and R4). A member holds from zero to three loans, which is what the `0..3` multiplicity says.',
            show: ['loan', 'member-loan'],
            focus: ['member', 'loan'],
            activeEdges: ['member-loan'],
          },
          {
            title: 'A loan refers to one copy',
            caption: 'Each loan points to exactly one copy. Notice that `Loan` stores the member’s ID, not a `Member` object. A member knows its loans, but a loan never needs the member object, so there is no two-way link to keep in sync. Step 6 comes back to this choice.',
            show: ['loan-item'],
            focus: ['loan', 'item'],
            activeEdges: ['loan-item'],
          },
          {
            title: 'Library holds the members',
            caption: '`Library` is the entry point. It keeps every member in a map keyed by ID. The hollow diamond is aggregation: members are created outside and handed to the library. Its `LOAN_DAYS = 14` covers R3.',
            show: ['library', 'lib-member'],
            focus: ['library', 'member'],
            activeEdges: ['lib-member'],
          },
          {
            title: '…and every copy',
            caption: 'It keeps every copy the same way, in a map keyed by barcode. That is how `checkout` turns the scanned barcode into a `BookItem`.',
            show: ['lib-item'],
            focus: ['library', 'item'],
            activeEdges: ['lib-item'],
          },
          {
            title: 'Library tracks active loans',
            caption: '`Library` also keeps active loans by barcode, so a return can find the loan from the copy alone. It creates each `Loan` inside `checkout`.',
            show: ['lib-loan'],
            focus: ['library', 'loan'],
            activeEdges: ['lib-loan'],
          },
          {
            title: 'Check every requirement has a home',
            caption: 'Before coding, walk down the requirements list. Each one should land on a class and a method. If one has no home, the diagram is missing something.',
            focus: ['library', 'member', 'item', 'loan', 'book'],
            inspect: [
              {
                label: 'Requirement to method',
                content: 'R1  Library.checkout, BookItem.isAvailable\nR2  Member.canBorrow (MAX_LOANS = 3)\nR3  Loan, due LOAN_DAYS after checkout\nR4  Library.returnItem, Loan.daysLate',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'A sketch, not a specification',
      text: 'Martin Fowler calls this way of using UML “UML as sketch”: a quick drawing to discuss a design, not a complete blueprint. In his words: “The essence of sketching is selectivity.” ([Uml As Sketch](https://martinfowler.com/bliki/UmlAsSketch.html)) On a whiteboard, it’s fine to leave out types and getters.',
    },
    {
      kind: 'text',
      text: '**Like the tailor’s chalk lines, the diagram only has to be good enough to cut from.**',
    },
    { kind: 'heading', text: 'Step 5: code the core flows' },
    {
      kind: 'text',
      text: 'Pick the one or two flows that matter most. For a library, those are checkout and return. Before writing code, trace the checkout through the objects, call by call. If the trace feels awkward, the design is wrong, and fixing a diagram is far cheaper than fixing code.\n\nIt’s 2 March. Asha walks up to the desk with copy B-1 of *Wings of Fire*.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Asha checks out copy B-1',
        width: 800,
        height: 380,
        nodes: [rDesk, rLibrary, rAsha, rCopy, rLoan],
        edges: [
          { id: 'd-l', from: 'desk', to: 'library' },
          { id: 'l-a', from: 'library', to: 'asha' },
          { id: 'l-c', from: 'library', to: 'copy' },
          { id: 'l-n', from: 'library', to: 'loan', hidden: true },
        ],
        steps: [
          {
            title: 'The desk asks for a checkout',
            caption: 'The librarian scans Asha’s card and the book. The desk code calls `checkout` with her member ID, the copy’s barcode and today’s date.',
            focus: ['desk', 'library'],
            activeEdges: ['d-l'],
            packets: [{ path: ['desk', 'library'], label: 'checkout(M-1, B-1)' }],
            inspect: [{ label: 'Call', content: 'library.checkout("M-1", "B-1", 2026-03-02)', language: 'text' }],
          },
          {
            title: 'The library finds both objects',
            caption: 'The library looks up the member and the copy in its maps. An unknown ID or barcode would stop here with an error, before anything changes.',
            focus: ['library'],
            nodeState: { library: { tone: 'busy', badge: 'lookup' } },
            inspect: [{ label: 'Lookups', content: 'members.get("M-1")  -> asha\nitems.get("B-1")    -> b1', language: 'text' }],
          },
          {
            title: 'May Asha borrow?',
            caption: 'The library doesn’t count Asha’s loans itself. It asks her. The member owns the list of loans, so the member answers.',
            focus: ['library', 'asha'],
            activeEdges: ['l-a'],
            packets: [{ path: ['library', 'asha'], label: 'canBorrow()' }],
          },
          {
            title: 'Yes: 0 of 3 loans',
            caption: 'Asha has no loans, which is fewer than the limit of 3, so she returns `true`.',
            focus: ['library', 'asha'],
            activeEdges: ['l-a'],
            nodeState: { asha: { tone: 'ok', badge: '0 of 3' } },
            packets: [{ path: ['asha', 'library'], label: 'true', tone: 'response' }],
          },
          {
            title: 'Is the copy on the shelf?',
            caption: 'Next, the library asks the copy whether it is available.',
            focus: ['library', 'copy'],
            activeEdges: ['l-c'],
            packets: [{ path: ['library', 'copy'], label: 'isAvailable()' }],
          },
          {
            title: 'Yes: it is available',
            caption: 'The copy returns `true`. Both rules have passed, and nothing has changed yet. Checking every rule before the first change means a refusal never leaves things half done.',
            focus: ['library', 'copy'],
            activeEdges: ['l-c'],
            nodeState: { copy: { tone: 'ok', badge: 'available' } },
            packets: [{ path: ['copy', 'library'], label: 'true', tone: 'response' }],
          },
          {
            title: 'The library creates the loan',
            caption: 'Now the library creates a `Loan` for copy B-1 and member M-1. The loan works out its own due date: 14 days after 2 March is 16 March.',
            show: ['loan', 'l-n'],
            focus: ['library', 'loan'],
            activeEdges: ['l-n'],
            packets: [{ path: ['library', 'loan'], label: 'new Loan(...)', tone: 'data' }],
            inspect: [{ label: 'loan', content: 'item     = b1\nmemberId = "M-1"\ndueOn    = 2026-03-16', language: 'text' }],
          },
          {
            title: 'The copy leaves the shelf',
            caption: 'The library tells the copy it has been borrowed. The copy sets `available` to `false`, so the next request for B-1 is refused.',
            focus: ['library', 'copy'],
            activeEdges: ['l-c'],
            nodeState: { copy: { tone: 'warn', badge: 'on loan' } },
            packets: [{ path: ['library', 'copy'], label: 'markBorrowed()' }],
            inspect: [{ label: 'b1', content: 'barcode   = "B-1"\navailable = false', language: 'text' }],
          },
          {
            title: 'Asha records the loan',
            caption: 'The library hands the loan to Asha, who adds it to her list. She now has 1 of 3.',
            focus: ['library', 'asha'],
            activeEdges: ['l-a'],
            nodeState: { asha: { badge: '1 of 3' } },
            packets: [{ path: ['library', 'asha'], label: 'addLoan(loan)' }],
          },
          {
            title: 'The loan goes back to the desk',
            caption: 'The library files the loan under barcode B-1 for the return flow, and returns it. The desk prints the due date on Asha’s slip.',
            focus: ['desk', 'library'],
            activeEdges: ['d-l'],
            packets: [{ path: ['library', 'desk'], label: 'loan', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Asha borrowed B-1, due 2026-03-16', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The trace worked, so the design is ready to code. We write the classes in the order we drew them, simplest first, each in its own file.\n\n`Book` holds a title and an author. Both are set once in the constructor and never change, so it has getters and no setters.',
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
      text: '`BookItem` is one copy on the shelf. It answers one question, “are you available?”, and changes its own flag.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'BookItem.java',
      caption: 'One physical copy, identified by its barcode.',
      code: ITEM_JAVA,
      alternatives: [{ language: 'ts', filename: 'bookItem.ts', code: ITEM_TS }],
    },
    {
      kind: 'text',
      text: 'Notice that `markBorrowed` refuses to lend a copy that is already out. The copy protects its own rule, even if a caller forgets to check first.\n\n`Loan` records one borrowing. It works out its due date in the constructor and the days late on return, because it is the class that holds the dates.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Loan.java',
      caption: 'One copy lent to one member until a due date.',
      code: LOAN_JAVA,
      alternatives: [{ language: 'ts', filename: 'loan.ts', code: LOAN_TS }],
    },
    {
      kind: 'text',
      text: 'In Java, a `LocalDate` is a date with no time of day, and `ChronoUnit.DAYS.between` counts the whole days from one date to another. An early return gives a negative count, and `Math.max(0, …)` turns it into zero. TypeScript has no date-only type, so its version uses `Date` values at midnight UTC and counts the milliseconds between them.\n\n`Member` keeps its active loans in a private list. Nobody outside the class ever sees that list.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Member.java',
      caption: 'A person with a library card and up to 3 loans.',
      code: MEMBER_JAVA,
      alternatives: [{ language: 'ts', filename: 'member.ts', code: MEMBER_TS }],
    },
    {
      kind: 'text',
      text: 'Other classes ask `canBorrow()` instead of counting loans themselves. `addLoan` checks the limit of 3 again, as a safety net, so even a careless caller can’t hand Asha a fourth book.\n\n`Library` runs the two flows. Read `checkout` next to the trace above: the calls come in the same order.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Library.java',
      caption: 'The entry point: checkout and return.',
      code: LIBRARY_JAVA,
      alternatives: [{ language: 'ts', filename: 'library.ts', code: LIBRARY_TS }],
    },
    {
      kind: 'text',
      text: 'Both `if` checks run before anything changes, so a refusal never leaves a copy marked as borrowed with no loan behind it. `returnItem` goes the other way: it finds the loan by barcode, takes it off the member, puts the copy back on the shelf and reports the days late.\n\nLast comes a short demo that runs both flows and the rules that can refuse them. The library has two copies of *Wings of Fire* (B-1 and B-2) and one copy each of three R. K. Narayan books. Everything stays in memory: in an interview, a database is rarely what’s being tested.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Checkouts, two refusals, a late return, and a fourth book once there is room.',
      code: MAIN_JAVA,
      alternatives: [{ language: 'ts', filename: 'main.ts', code: MAIN_TS }],
    },
    {
      kind: 'text',
      text: '**What just happened.** Asha took B-1, so the desk refused that same copy to Ravi. He took B-2, the other copy of the same title, just as step 2 predicted. Asha then took two more books and hit the limit of 3 (R2). On 19 March she returned B-1 three days late (R4), which freed a slot for *Swami and Friends*.\n\nNotice what the code doesn’t check. Asha still has two overdue books, and nothing stops her, because fines were out of scope. [Project: Library Management System](lesson:project-library-management) adds them: ₹5 a day, capped at ₹200, and no new books until she pays.',
    },
    {
      kind: 'text',
      text: 'Return is the other core flow, and the trace is worth doing for it too. Here is 19 March, when Asha brings B-1 back.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'B-1 comes back three days late',
        width: 800,
        height: 380,
        nodes: [rDesk, rLibrary, rAsha, rCopy, { ...rLoan, hidden: false, info: 'Asha’s loan for copy B-1, created on 2 March and due on 16 March.' }],
        edges: [
          { id: 'd-l', from: 'desk', to: 'library' },
          { id: 'l-a', from: 'library', to: 'asha' },
          { id: 'l-c', from: 'library', to: 'copy' },
          { id: 'l-n', from: 'library', to: 'loan' },
        ],
        steps: [
          {
            title: 'The desk asks for a return',
            caption: 'It is 19 March. The librarian scans copy B-1, and the desk code calls `returnItem` with the barcode and today’s date. Asha holds 3 of 3 loans.',
            focus: ['desk', 'library'],
            activeEdges: ['d-l'],
            nodeState: { asha: { tone: 'warn', badge: '3 of 3' }, copy: { tone: 'warn', badge: 'on loan' } },
            packets: [{ path: ['desk', 'library'], label: 'returnItem(B-1)' }],
            inspect: [{ label: 'Call', content: 'library.returnItem("B-1", 2026-03-19)', language: 'text' }],
          },
          {
            title: 'Find the loan by barcode',
            caption: 'The desk only has a barcode, so the library removes the loan filed under B-1 in `activeLoans`. Had nothing been filed there, it would refuse with “B-1 is not on loan” before changing anything.',
            focus: ['library', 'loan'],
            nodeState: { library: { tone: 'busy', badge: 'lookup' }, asha: { tone: 'warn', badge: '3 of 3' }, copy: { tone: 'warn', badge: 'on loan' } },
            inspect: [{ label: 'Lookup', content: 'activeLoans.remove("B-1")  -> loan\nloan.dueOn = 2026-03-16', language: 'text' }],
          },
          {
            title: 'Whose loan is it?',
            caption: 'The loan stores only the member’s ID, so the library asks for it and looks Asha up in its map. This is the extra lookup that the `memberId` trade-off in step 6 costs.',
            focus: ['library', 'loan'],
            activeEdges: ['l-n'],
            nodeState: { asha: { tone: 'warn', badge: '3 of 3' }, copy: { tone: 'warn', badge: 'on loan' } },
            packets: [
              { path: ['library', 'loan'], label: 'getMemberId()' },
              { path: ['loan', 'library'], label: '"M-1"', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Asha drops the loan',
            caption: 'The library tells Asha to remove the loan from her list. She now has 2 of 3, so she may borrow again.',
            focus: ['library', 'asha'],
            activeEdges: ['l-a'],
            nodeState: { asha: { tone: 'ok', badge: '2 of 3' }, copy: { tone: 'warn', badge: 'on loan' } },
            packets: [{ path: ['library', 'asha'], label: 'removeLoan(loan)' }],
          },
          {
            title: 'The copy goes back on the shelf',
            caption: 'The library takes the copy from the loan and marks it returned. `available` is `true` again, so the next request for B-1 will succeed.',
            focus: ['library', 'copy'],
            activeEdges: ['l-c'],
            nodeState: { asha: { tone: 'ok', badge: '2 of 3' }, copy: { tone: 'ok', badge: 'available' } },
            packets: [{ path: ['library', 'copy'], label: 'markReturned()' }],
            inspect: [{ label: 'b1', content: 'barcode   = "B-1"\navailable = true', language: 'text' }],
          },
          {
            title: 'How late is it?',
            caption: 'Only the loan knows its due date, so the library asks it. From 16 March to 19 March is 3 days.',
            focus: ['library', 'loan'],
            activeEdges: ['l-n'],
            nodeState: { loan: { tone: 'warn', badge: '3 days late' }, asha: { tone: 'ok', badge: '2 of 3' }, copy: { tone: 'ok', badge: 'available' } },
            packets: [
              { path: ['library', 'loan'], label: 'daysLate(19 Mar)' },
              { path: ['loan', 'library'], label: '3', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The answer goes back to the desk',
            caption: 'The desk prints the days late. Asha is back to 2 of 3, which is why her next checkout, *Swami and Friends*, goes through. Fines were out of scope, so nothing else happens.',
            focus: ['desk', 'library'],
            activeEdges: ['d-l'],
            nodeState: { asha: { tone: 'ok', badge: '2 of 3' }, copy: { tone: 'ok', badge: 'available' } },
            packets: [{ path: ['library', 'desk'], label: '3', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'B-1 returned 3 days late', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Trace the flow on the board first. Then the code is just the trace, written down.**',
    },
    { kind: 'heading', text: 'Step 6: extensions, concurrency and trade-offs' },
    {
      kind: 'text',
      text: 'Working code isn’t the end. The last step shows the design can survive what comes next. Take the out-of-scope list from step 1 and say, for each item, where it would plug in. You don’t build these. Martin Fowler’s note on [Yagni](https://martinfowler.com/bliki/Yagni.html) (“You Aren’t Gonna Need It”) explains why: a feature built before it is needed costs time now, and its extra code slows other work later.',
    },
    {
      kind: 'table',
      caption: 'How the library design absorbs three likely follow-up requests.',
      columns: ['Follow-up', 'Where it plugs in', 'What stays unchanged'],
      rows: [
        ['Holds: join a waiting list for a title', 'A queue of member IDs for each title, kept by `Library`; `returnItem` offers the returned copy to the first in line', '`Member`, `Loan`'],
        ['Fines for late returns, such as ₹5 a day capped at ₹200', '`returnItem` already gets the days late; a fine policy turns days into an amount in paise. Swappable rules suggest the [Strategy](lesson:strategy) pattern', '`BookItem`, `Book`, `Loan`'],
        ['Copies can be lost', 'Replace the `available` flag with a status enum (`AVAILABLE`, `ON_LOAN`, `LOST`)', '`Loan`, `Member`, `Library`’s flow'],
      ],
    },
    {
      kind: 'text',
      text: 'Then ask the concurrency question: what if two requests arrive at the same moment? Say the desk’s network is slow, the librarian taps Checkout twice for copy B-1, and the two requests run on two threads. Both threads can call `isAvailable()`, both can see `true`, and both can lend the same copy. Even the check inside `markBorrowed` can’t save you, because it is a check followed by an action too. This is the check-then-act race from [Concurrency Basics and Race Conditions](lesson:concurrency-basics). Several desks lending different copies still share the library’s `HashMap`s, which are not safe to change from two threads at once.\n\nThe simplest fix in Java is to mark `checkout` and `returnItem` as `synchronized`, so only one thread at a time runs either method on the library. That is correct, but every checkout now waits in one line, even for different copies. A finer fix locks per copy and per member, and [Locks, Semaphores and Deadlocks](lesson:locks-and-synchronization) shows how to do that without deadlock. With one front desk, say so and keep it simple.',
    },
    {
      kind: 'text',
      text: 'Finally, **name your trade-offs before the interviewer has to ask.** Two examples from this design:',
    },
    {
      kind: 'list',
      items: [
        '**`Loan` stores `memberId`, not a `Member`.** The link stays one-way, so there is nothing to keep in sync. The cost: finding the member from a loan needs a lookup through `Library`, as `returnItem` does.',
        '**A boolean `available` instead of a status enum.** It is enough for two states. The cost: a third state, such as lost, means changing the field. That is cheap today and easy to do later.',
      ],
    },
    {
      kind: 'think',
      question: 'The interviewer interrupts at minute 8 and says, “Let’s see some code.” Your class diagram isn’t drawn yet. What do you do?',
      answer: 'Start coding. The six steps are a default order, not a script to defend. The interviewer is telling you what they want to see. Say in one sentence which classes you have in mind (“Book, BookItem, Member, Loan, and a Library that runs checkout”), then write them, simplest first. The thinking from steps 2 and 3 still happens. It just moves into your code and your commentary.',
    },
    { kind: 'heading', text: 'The same method in every project lesson' },
    {
      kind: 'text',
      text: 'The project lessons at the end of this course, from [Project: LRU Cache](lesson:project-lru-cache) to [Project: Ride-Sharing Service](lesson:project-ride-sharing), all follow one eight-part shape. Each part comes from one of the six steps, so any project doubles as a worked example of the method.',
    },
    {
      kind: 'table',
      columns: ['Part of a project lesson', 'Comes from'],
      rows: [
        ['1. Requirements and clarifying questions', 'Step 1: clarify'],
        ['2. Core entities and their responsibilities', 'Steps 2 and 3: entities, responsibilities'],
        ['3. Class diagram, built up step by step', 'Steps 3 and 4: relationships, drawing'],
        ['4. Key flows as runtime diagrams', 'Step 5: tracing the core flows'],
        ['5. Code with a runnable demo', 'Step 5: coding the core flows'],
        ['6. Design decisions and patterns used', 'Step 6: trade-offs'],
        ['7. Concurrency and edge cases', 'Step 6: concurrency'],
        ['8. Extensions', 'Step 6: extensions'],
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'Steps 2 and 3 are where most designs succeed or fail. [From Requirements to Classes](lesson:from-requirements-to-classes) shows how to find classes in a problem statement and decide which class owns each method. [Design Interviews: Tips and Common Mistakes](lesson:lld-interview-tips) covers what interviewers look for while you work through the steps.',
    },
  ],
  takeaways: [
    'Six steps take you from a vague problem to working code: clarify, find entities, relate them, draw, code the core flows, then extend.',
    'Clarify first, and write the answers as numbered requirements plus an explicit out-of-scope list.',
    'Look for hidden entities: the copy behind a “book”, and the loan behind the verb “checks out”.',
    'Trace the core flow call by call before coding it. A flow that is awkward to trace means the design needs work.',
    'Finish with extensions, concurrency and trade-offs: say where new features plug in, what breaks with two threads, and what each choice costs.',
  ],
  explainIt:
    'I approach a design problem in six steps, the way a tailor measures before cutting. First I clarify requirements and agree on what is out of scope, writing both down. Then I find the entities, such as book, copy, member and loan in a library. I decide how they relate and which class owns each job, then sketch a class diagram. Next I code the one or two core flows, like checkout and return, and run a small demo that shows the rules working. Finally I explain how the design absorbs follow-ups like holds or fines, what happens when two requests race for the same copy, and which trade-offs I made.',
  references: [
    {
      title: 'Uml As Sketch',
      url: 'https://martinfowler.com/bliki/UmlAsSketch.html',
      source: 'Martin Fowler',
      note: 'A short case for drawing quick, selective diagrams instead of complete ones.',
    },
    {
      title: 'Yagni',
      url: 'https://martinfowler.com/bliki/Yagni.html',
      source: 'Martin Fowler',
      note: 'Why you discuss future features instead of building them, and the costs of building them early.',
    },
  ],
});
