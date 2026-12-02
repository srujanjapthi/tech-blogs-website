import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: a machine coding round, phase by phase ---------- */

const phase = (id: string, label: string, sublabel: string, kind: DiagramNode['kind'], x: number, y: number, info: string): DiagramNode => ({
  id,
  label,
  sublabel,
  kind,
  x,
  y,
  w: 180,
  info,
});

const tPhases: DiagramNode[] = [
  phase('p1', 'Read and ask', 'minutes 0 to 10', 'file', 130, 90, 'Read the whole problem, ask what will be evaluated, and write your assumptions down where the interviewer can see them. The cook reading the brief and checking the pantry.'),
  phase('p2', 'Skeleton', 'minutes 10 to 25', 'class', 400, 90, 'Create the classes and enums with fields and empty or simple methods, and a `main` that compiles. From here on, the code always compiles.'),
  phase('p3', 'Core flow', 'minutes 25 to 55', 'function', 670, 90, 'Make the most important flow work from start to end, and run it. The main dish comes first; breadth comes later.'),
  phase('p4', 'Edge cases', 'minutes 55 to 70', 'search', 670, 260, 'Add the checks that refuse bad requests: unknown IDs, limits, wrong states. Each refusal gets a line in the demo.'),
  phase('p5', 'Demo and tidy', 'minutes 70 to 85', 'monitor', 400, 260, 'Rename unclear things, delete dead code, add a few checks or tests, and run everything one last time. No new features now: this is plating time.'),
  phase('p6', 'Walk through', 'minutes 85 to 90', 'user', 130, 260, 'Explain the design, show the demo, name the trade-offs, and say what you would do next with more time.'),
];

/* ---------- Diagram 2: from a God class to focused classes ---------- */

const gGod: DiagramNode = {
  id: 'god',
  label: 'LibrarySystem',
  kind: 'class',
  x: 400,
  y: 230,
  members: [
    '- memberNames: Map<String, String>',
    '- loanCounts: Map<String, Integer>',
    '- copyAvailable: Map<String, Boolean>',
    '- dueDates: Map<String, LocalDate>',
    '---',
    '+ checkout(memberId, barcode, today): void',
    '+ returnItem(barcode, today): long',
    '+ canBorrow(memberId): boolean',
    '+ isAvailable(barcode): boolean',
    '+ daysLate(barcode, today): long',
    '+ finePaise(barcode, today): long',
  ],
  info: '**LibrarySystem**: one class that holds every piece of data in maps keyed by strings, and every rule in its methods. It works, and it is where every future change will land.',
};

const gLibrary: DiagramNode = {
  id: 'library',
  label: 'Library',
  kind: 'class',
  x: 400,
  y: 75,
  members: ['- finePolicy: FinePolicy', '---', '+ checkout(memberId, barcode, today): Loan', '+ returnItem(barcode, today): long'],
  hidden: true,
  info: '**Library** after the split. It finds objects and runs the flows in order. It still holds the members and copies, though this picture shows only its fine policy.',
};

const gMember: DiagramNode = {
  id: 'member',
  label: 'Member',
  kind: 'class',
  x: 130,
  y: 265,
  members: ['- loans: List<Loan>', '---', '+ canBorrow(): boolean'],
  hidden: true,
  info: '**Member** owns its loans and the borrowing rule. The `loanCounts` map is gone.',
};

const gLoan: DiagramNode = {
  id: 'loan',
  label: 'Loan',
  kind: 'class',
  x: 400,
  y: 265,
  members: ['- dueOn: LocalDate', '---', '+ daysLate(on: LocalDate): long'],
  hidden: true,
  info: '**Loan** owns the due date and the lateness calculation. The `dueDates` map is gone.',
};

const gItem: DiagramNode = {
  id: 'item',
  label: 'BookItem',
  kind: 'class',
  x: 400,
  y: 420,
  members: ['- available: boolean', '---', '+ isAvailable(): boolean'],
  hidden: true,
  info: '**BookItem** owns whether the copy is on the shelf. The `copyAvailable` map is gone.',
};

const gFine: DiagramNode = {
  id: 'fine',
  label: 'FinePolicy',
  kind: 'class',
  stereotype: 'interface',
  x: 665,
  y: 265,
  members: ['+ finePaise(daysLate: long): long'],
  hidden: true,
  info: '**FinePolicy**: the fine rules behind an interface. A library that charges differently gets a new class, and `Library` does not change.',
};

const gPerDay: DiagramNode = {
  id: 'per-day',
  label: 'PerDayFinePolicy',
  kind: 'class',
  x: 585,
  y: 410,
  members: ['- paisePerDay: long', '- maxPaise: long'],
  hidden: true,
  info: '**PerDayFinePolicy**: a fine per day late, up to a cap. Built with 500 and 20000 paise, it charges ₹5 a day and at most ₹200.',
};

const gNoFine: DiagramNode = {
  id: 'no-fine',
  label: 'NoFinePolicy',
  kind: 'class',
  x: 735,
  y: 410,
  members: [],
  hidden: true,
  info: '**NoFinePolicy**: never charges, for a library such as a children’s reading room.',
};

/* ---------- Code ---------- */

const FINE_JAVA = `public interface FinePolicy {
    long finePaise(long daysLate);
}`;

const FINE_TS = `interface FinePolicy {
  finePaise(daysLate: number): number;
}`;

const PER_DAY_JAVA = `public class PerDayFinePolicy implements FinePolicy {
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
        if (daysLate < 0) {
            throw new IllegalArgumentException("daysLate cannot be negative: " + daysLate);
        }
        return Math.min(daysLate * paisePerDay, maxPaise);
    }
}`;

const PER_DAY_TS = `class PerDayFinePolicy implements FinePolicy {
  private readonly paisePerDay: number;
  private readonly maxPaise: number;

  constructor(paisePerDay: number, maxPaise: number) {
    if (!Number.isInteger(paisePerDay) || !Number.isInteger(maxPaise) || paisePerDay < 0 || maxPaise < 0) {
      throw new RangeError('Fine amounts must be whole paise and cannot be negative');
    }
    this.paisePerDay = paisePerDay;
    this.maxPaise = maxPaise;
  }

  finePaise(daysLate: number): number {
    if (!Number.isInteger(daysLate) || daysLate < 0) {
      throw new RangeError(\`daysLate must be a whole number, 0 or more: \${daysLate}\`);
    }
    return Math.min(daysLate * this.paisePerDay, this.maxPaise);
  }
}`;

const NO_FINE_JAVA = `public class NoFinePolicy implements FinePolicy {
    @Override
    public long finePaise(long daysLate) {
        return 0;
    }
}`;

const NO_FINE_TS = `class NoFinePolicy implements FinePolicy {
  finePaise(daysLate: number): number {
    return 0;
  }
}`;

const MAIN_JAVA = `public class Main {
    private static void check(String label, boolean passed) {
        System.out.println((passed ? "PASS " : "FAIL ") + label);
    }

    public static void main(String[] args) {
        FinePolicy perDay = new PerDayFinePolicy(500, 20000); // ₹5 a day, at most ₹200
        check("on time costs nothing", perDay.finePaise(0) == 0);
        check("3 days late costs ₹15", perDay.finePaise(3) == 1500);
        check("40 days late reaches the ₹200 cap exactly", perDay.finePaise(40) == 20000);
        check("50 days late is still ₹200", perDay.finePaise(50) == 20000);
        check("no-fine policy charges nothing", new NoFinePolicy().finePaise(50) == 0);

        boolean rejected;
        try {
            perDay.finePaise(-1);
            rejected = false;
        } catch (IllegalArgumentException e) {
            rejected = true;
        }
        check("negative days are rejected", rejected);
        // PASS on time costs nothing
        // PASS 3 days late costs ₹15
        // PASS 40 days late reaches the ₹200 cap exactly
        // PASS 50 days late is still ₹200
        // PASS no-fine policy charges nothing
        // PASS negative days are rejected
    }
}`;

const MAIN_TS = `function check(label: string, passed: boolean): void {
  console.log(\`\${passed ? 'PASS' : 'FAIL'} \${label}\`);
}

const perDay: FinePolicy = new PerDayFinePolicy(500, 20000); // ₹5 a day, at most ₹200
check('on time costs nothing', perDay.finePaise(0) === 0);
check('3 days late costs ₹15', perDay.finePaise(3) === 1500);
check('40 days late reaches the ₹200 cap exactly', perDay.finePaise(40) === 20000);
check('50 days late is still ₹200', perDay.finePaise(50) === 20000);
check('no-fine policy charges nothing', new NoFinePolicy().finePaise(50) === 0);

let rejected: boolean;
try {
  perDay.finePaise(-1);
  rejected = false;
} catch (e) {
  rejected = e instanceof RangeError;
}
check('negative days are rejected', rejected);
// PASS on time costs nothing
// PASS 3 days late costs ₹15
// PASS 40 days late reaches the ₹200 cap exactly
// PASS 50 days late is still ₹200
// PASS no-fine policy charges nothing
// PASS negative days are rejected`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Kabir has a machine coding round at 2 pm: 90 minutes to build a library checkout. He knows his patterns well. He spends the first 35 minutes on a careful class diagram, with an interface for every class, just in case. At minute 60 his code still doesn’t compile. At minute 85 the interviewer asks, “Can you run it for me?” He can’t.\n\nKabir knew enough to pass. He lost the round on how he used the time, and on how little of his thinking the interviewer could see. Both are fixable, and neither needs more knowledge. What follows is the playbook, from the formats to talking through trade-offs.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Design round', meaning: 'An interview where you design the classes for a problem on a whiteboard or shared document, talk through the key flows, and write some of the code. Often 45 to 60 minutes.' },
        { term: 'Machine coding round', meaning: 'An interview where you write working, well-structured code for a problem in a fixed time, often between one and two hours, usually in a real editor.' },
        { term: 'Demo program', meaning: 'A short `main` method that runs the core flows and the error cases, so you and the interviewer can see the design working. Also called a driver.' },
        { term: 'Extensibility', meaning: 'How easily the design absorbs a new requirement. In an extensible design, a new kind of fine or payment means adding a class, not editing many.' },
        { term: 'Edge case', meaning: 'An unusual but valid situation the code must handle, such as a member at the borrowing limit or a copy that is already out.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Ask about the format',
      text: 'Formats differ between companies and change over time. Before the interview, ask your recruiter what the round looks like. Which languages are allowed? Will you use your own editor? Can you look things up? Are tests expected? Is the code reviewed after the session? The answers change how you spend the time.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A cooking contest on TV',
      text: 'Think of a cooking contest on TV. Each cook gets a brief and 60 minutes. The good ones read the brief twice and check the pantry first. They chop and lay out every ingredient before lighting the stove. They get the main dish cooked, then add the sides, and stop cooking ten minutes early to plate. When the judges arrive, they explain what they made and why.\n\nThe judges can only taste what’s on the plate. They never taste the dish the cook *planned* to make.',
    },
    {
      kind: 'table',
      caption: 'Every part of the contest has a partner in a machine coding round.',
      columns: ['At the cooking contest', 'In a machine coding round'],
      rows: [
        ['Reading the brief, checking the pantry', 'Reading the problem, asking questions'],
        ['Laying out every ingredient', 'A skeleton of classes that compiles'],
        ['Cooking the main dish first', 'The core flow, working end to end'],
        ['Adding the sides', 'Edge cases and refusals'],
        ['Stopping early to plate', 'Tidying up and a final run'],
        ['Explaining the dish to the judges', 'Walking the interviewer through it'],
        ['The judges taste only the plate', 'The interviewer grades only what runs and what they hear'],
      ],
    },
    {
      kind: 'text',
      text: '**A finished dal-chawal beats a half-cooked biryani.**',
    },
    { kind: 'heading', text: 'What interviewers look for' },
    {
      kind: 'text',
      text: 'Every interviewer has their own checklist. Still, the same areas come up again and again, because they are what separates code that is easy to live with from code that merely runs.',
    },
    {
      kind: 'table',
      columns: ['Area', 'What good looks like', 'What hurts'],
      rows: [
        ['Requirements', 'You ask a few sharp questions, write down the answers and agree on the scope', 'Designing for a problem nobody asked, or missing a stated rule'],
        ['Modeling', 'Classes for the real things and events, each with one clear job', 'One class that does everything, or classes with data and no behavior'],
        ['Correctness', 'The core flow works, and invalid requests are refused cleanly', 'Code that never ran, or a demo that crashes'],
        ['Code quality', 'Clear names, small methods, private fields, no copy-pasted logic', 'Names like `data` and `doStuff`, public fields, 80-line methods'],
        ['Extensibility', 'A follow-up requirement lands in one or two classes', 'Every follow-up means editing the same big `switch`'],
        ['Concurrency', 'You spot shared state and say how you would protect it', 'Not noticing that two requests can race for the same copy'],
        ['Communication', 'You think out loud, explain choices, and take hints', 'Long silence, or arguing with every suggestion'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'These areas match what experienced engineers check in everyday code review. Google’s public guide for reviewers, [What to look for in a code review](https://google.github.io/eng-practices/review/reviewer/looking-for.html), starts with design, then functionality, complexity, tests and naming. An interviewer is, in effect, reviewing your code while you write it.',
    },
    {
      kind: 'text',
      text: 'For the code itself, a compact checklist comes from Kent Beck’s rules of simple design. Martin Fowler’s write-up, [Beck Design Rules](https://martinfowler.com/bliki/BeckDesignRules.html), expresses them as “Passes the tests”, “Reveals intention”, “No duplication” and “Fewest elements”. They come in priority order, though Fowler treats the middle two as equals that feed off each other.\n\nIn an interview, “passes the tests” means your demo runs and prints the right output. The other three are what make the code pleasant to read.',
    },
    { kind: 'heading', text: 'Using the time in a machine coding round' },
    {
      kind: 'text',
      text: 'A design round follows the six steps from [A Method for Any Design Problem](lesson:approach-to-lld-problems), with the time plan in that lesson. A machine coding round needs a different plan, because most of the time goes into code. The rule that matters most: **have something that compiles early, and keep it compiling.** That is the cook laying out every ingredient before lighting the stove.\n\nHere is a 90-minute round on the library checkout, phase by phase. The minute marks are a sketch to adapt, not a rule.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A 90-minute machine coding round',
        width: 800,
        height: 340,
        nodes: tPhases,
        edges: [
          { id: 'e12', from: 'p1', to: 'p2' },
          { id: 'e23', from: 'p2', to: 'p3' },
          { id: 'e34', from: 'p3', to: 'p4' },
          { id: 'e45', from: 'p4', to: 'p5' },
          { id: 'e56', from: 'p5', to: 'p6' },
        ],
        steps: [
          {
            title: 'The problem arrives',
            caption: 'You get a page of requirements. Read all of it before you type anything. Look for the rules hidden in the middle, such as limits and what happens when something is refused.',
            focus: ['p1'],
            inspect: [
              {
                label: 'Problem (excerpt)',
                content: 'Build the checkout for a library. Members borrow copies;\neach member may hold at most 3. Loans last 14 days. Report\ndays late on return. Keep data in memory. Show your solution\nworking from a main method.',
                language: 'text',
              },
            ],
          },
          {
            title: 'Read and ask',
            caption: 'Ask what will be evaluated, and confirm anything unclear. Write your assumptions as a comment at the top of the demo, so the interviewer can see them and correct them.',
            focus: ['p1'],
            nodeState: { p1: { tone: 'busy', badge: 'asking' } },
            inspect: [
              {
                label: 'Assumptions (top of Main)',
                content: '// Assumptions agreed with the interviewer:\n// - one library, one front desk (no concurrency for now)\n// - a copy is identified by its barcode\n// - fines and holds are out of scope',
                language: 'text',
              },
            ],
          },
          {
            title: 'A skeleton that compiles',
            caption: 'Create every class with its fields, constructor and method names. Bodies can be simple at first. The point is a structure that compiles, so every later change is small and checkable.',
            focus: ['p1', 'p2'],
            activeEdges: ['e12'],
            packets: [{ path: ['p1', 'p2'], label: 'assumptions', tone: 'data' }],
            nodeState: { p2: { tone: 'ok', badge: 'compiles' } },
            inspect: [{ label: 'Files', content: 'Book.java\nBookItem.java\nLoan.java\nMember.java\nLibrary.java\nMain.java', language: 'text' }],
          },
          {
            title: 'Make the core flow work',
            caption: 'Fill in checkout and return, and run the demo for the happy path. Now something works end to end: the main dish is cooked. Everything after this improves a working program.',
            focus: ['p2', 'p3'],
            activeEdges: ['e23'],
            packets: [{ path: ['p2', 'p3'], label: 'skeleton', tone: 'data' }],
            nodeState: { p3: { tone: 'ok', badge: 'runs' } },
            inspect: [{ label: 'Console', content: 'Asha borrowed B-1, due 2026-03-16\nB-1 returned 0 days late', language: 'text' }],
          },
          {
            title: 'Add the edge cases',
            caption: 'Add the checks that refuse bad requests, one at a time, running the demo after each. Every refusal gets its own line in the demo, so the interviewer sees it handled.',
            focus: ['p3', 'p4'],
            activeEdges: ['e34'],
            packets: [{ path: ['p3', 'p4'], label: 'happy path', tone: 'data' }],
            inspect: [{ label: 'Console', content: 'Refused: B-1 is already on loan\nRefused: Asha already has 3 books\nRefused: No member with ID M-9', language: 'text' }],
          },
          {
            title: 'Tidy and check',
            caption: 'Rename anything unclear, delete dead code, and add a few checks or unit tests for the trickiest rule. Run everything one last time. Stop adding features about 20 minutes before the end: this is plating time.',
            focus: ['p4', 'p5'],
            activeEdges: ['e45'],
            packets: [{ path: ['p4', 'p5'], label: 'all rules', tone: 'data' }],
            nodeState: { p5: { tone: 'ok', badge: 'all pass' } },
          },
          {
            title: 'Walk the interviewer through it',
            caption: 'Explain the classes and why each exists, run the demo, and name your trade-offs. Then say what you would do next: holds, fines, and making checkout safe when two requests arrive at once. At minute 90 the interviewer has seen it run, refusals included.',
            focus: ['p5', 'p6'],
            activeEdges: ['e56'],
            packets: [{ path: ['p5', 'p6'], label: 'working code', tone: 'data' }],
            inspect: [
              {
                label: 'What you say',
                content: '1. The classes and the job of each\n2. The demo, including the refusals\n3. Two trade-offs and why\n4. What I would add next, and where',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'list',
      items: [
        '**Keep data in memory.** Use maps and lists unless the problem asks for a database. Storage is rarely what is being tested.',
        '**Skip the user interface.** A `main` method that prints results is enough, unless the problem says otherwise.',
        '**One class per file, with clear names.** It shows the structure at a glance, and it is what the interviewer will read first.',
        '**Refuse bad input with exceptions.** Use specific types such as `IllegalArgumentException`, with clear messages, as [Designing Error Handling](lesson:error-handling) describes.',
        '**Prefer the standard library.** Avoid frameworks unless the problem asks for one. Setting them up eats time and hides your design.',
      ],
    },
    {
      kind: 'text',
      text: '**Compile early, run often, and stop cooking in time to plate.**',
    },
    { kind: 'heading', text: 'The mistakes that cost the most' },
    {
      kind: 'text',
      text: 'The same few mistakes come up again and again. Kabir made two of them in one afternoon: patterns for their own sake, and no working demo. Each has a simple fix.',
    },
    {
      kind: 'table',
      columns: ['Mistake', 'Why it hurts', 'The fix'],
      rows: [
        ['Jumping straight into code', 'You build the wrong thing, or miss a rule, and rewrite under time pressure', 'Spend the first few minutes on questions and a written requirements list'],
        ['One God class', 'Every rule sits in one place, so every follow-up edits it', 'Give each job to the class that has its data (see the diagram below)'],
        ['Patterns for their own sake', 'Factories and strategies with one implementation add code and hide the design', 'Add a pattern when a requirement calls for it, and say which requirement'],
        ['Ignoring concurrency', 'Shared state with two users is a classic follow-up, and silence suggests you missed it', 'Point out shared state yourself and say how you would protect it'],
        ['No working demo', 'The interviewer cannot see that anything works', 'Get the core flow running early and keep it running'],
        ['Going quiet', 'The interviewer can only grade what they hear', 'Say what you are doing and why, especially when you change your mind'],
        ['Fighting the hints', 'A hint is usually the interviewer steering you toward what they need to see', 'Take the hint, or explain briefly why you would do it differently'],
      ],
    },
    {
      kind: 'text',
      text: 'The God class deserves a closer look, because it hurts most once the follow-up questions start. A God class is a single class that holds most of the data and most of the rules. It usually grows out of a script that kept getting longer. Here is one being split into classes with one job each.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Splitting a God class',
        width: 800,
        height: 480,
        nodes: [gGod, gLibrary, gMember, gLoan, gItem, gFine, gPerDay, gNoFine],
        edges: [
          { id: 'pd-fine', from: 'per-day', to: 'fine', relation: 'implements', hidden: true },
          { id: 'nf-fine', from: 'no-fine', to: 'fine', relation: 'implements', hidden: true },
          { id: 'lib-member', from: 'library', to: 'member', relation: 'aggregation', hidden: true },
          { id: 'lib-loan', from: 'library', to: 'loan', relation: 'association', hidden: true },
          { id: 'member-loan', from: 'member', to: 'loan', relation: 'association', hidden: true },
          { id: 'loan-item', from: 'loan', to: 'item', relation: 'association', hidden: true },
          { id: 'lib-fine', from: 'library', to: 'fine', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'One class does everything',
            caption: '`LibrarySystem` keeps every piece of data in maps keyed by strings, and every rule in its own methods. The demo runs. Nothing looks wrong yet.',
            focus: ['god'],
          },
          {
            title: 'The data for one thing is scattered',
            caption: 'Everything about one loan is spread across maps: the member’s count in one, the copy’s flag in another, the due date in a third. Each update must touch all of them, in the right order, every time.',
            focus: ['god'],
            nodeState: { god: { tone: 'warn', badge: 'scattered' } },
            inspect: [{ label: 'One checkout updates', content: 'loanCounts.put("M-1", 1)\ncopyAvailable.put("B-1", false)\ndueDates.put("B-1", 2026-03-16)', language: 'text' }],
          },
          {
            title: 'Every follow-up lands here',
            caption: 'Now the interviewer asks for changes. Each one means editing this class, and each edit risks breaking the rules already in it.',
            focus: ['god'],
            nodeState: { god: { tone: 'error', badge: 'every change' } },
            inspect: [{ label: 'Follow-up requests', content: 'Child members may borrow only 2.   -> edit LibrarySystem\nCopies can be lost.                -> edit LibrarySystem\nFines differ per library.          -> edit LibrarySystem', language: 'text' }],
          },
          {
            title: 'Keep only the flow in Library',
            caption: 'Start the split. The new `Library` keeps the job of running checkout and return, and hands every rule to the class that owns its data.',
            hide: ['god'],
            show: ['library'],
            focus: ['library'],
          },
          {
            title: 'The borrowing rule moves to Member',
            caption: 'The loan count was one entry in a map. Now each `Member` keeps its own loans and answers `canBorrow()`. A rule for child members changes this class only.',
            show: ['member', 'lib-member'],
            focus: ['library', 'member'],
            activeEdges: ['lib-member'],
          },
          {
            title: 'The dates move to Loan',
            caption: 'The due date and the lateness calculation move into `Loan`, the class for one borrowing. The `dueDates` map is gone, and the library keeps the active loans instead.',
            show: ['loan', 'lib-loan'],
            focus: ['library', 'loan'],
            activeEdges: ['lib-loan'],
          },
          {
            title: 'Each member points to its loans',
            caption: 'Each `Member` holds its own loans, which is how `canBorrow()` counts them. Nothing about a member is spread across maps any more.',
            show: ['member-loan'],
            focus: ['member', 'loan'],
            activeEdges: ['member-loan'],
          },
          {
            title: 'The shelf status moves to BookItem',
            caption: 'Whether a copy is on the shelf now belongs to the copy. Supporting lost copies changes `BookItem` only.',
            show: ['item', 'loan-item'],
            focus: ['loan', 'item'],
            activeEdges: ['loan-item'],
          },
          {
            title: 'Fines go behind an interface',
            caption: 'Fine rules differ per library, so they sit behind `FinePolicy`. `Library` holds whichever policy it was given. A new way of charging is a new class.',
            show: ['fine', 'lib-fine'],
            focus: ['library', 'fine'],
            activeEdges: ['lib-fine'],
          },
          {
            title: 'A first fine rule',
            caption: 'The fine follow-up later in this lesson lands here. `PerDayFinePolicy`, built with ₹5 a day and a ₹200 cap, implements `FinePolicy`.',
            show: ['per-day', 'pd-fine'],
            focus: ['fine', 'per-day'],
            activeEdges: ['pd-fine'],
          },
          {
            title: 'A second rule, nothing else touched',
            caption: '`NoFinePolicy` charges nothing. Adding it changed no other class: not `PerDayFinePolicy`, and not `Library`.',
            show: ['no-fine', 'nf-fine'],
            focus: ['fine', 'no-fine', 'library'],
            activeEdges: ['nf-fine', 'lib-fine'],
          },
          {
            title: 'Each follow-up now has one home',
            caption: 'Replay the same three requests. Each one now lands in a single, small class, and the others stay untouched.',
            focus: ['library', 'member', 'loan', 'item', 'fine'],
            inspect: [{ label: 'Follow-up requests', content: 'Child members may borrow only 2.   -> Member\nCopies can be lost.                -> BookItem\nFines differ per library.          -> a new FinePolicy', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'The interviewer asks you to “make it extensible”. Should you add interfaces for every class, just in case?',
      answer: 'No. Extensible means a *likely* change lands in one place, not that everything is abstract. Ask which changes they have in mind, or name the two or three most likely ones yourself. Then add an interface where one of those changes would otherwise force edits in many places, as with fine rules. Elsewhere, plain classes are easier to read. Google’s review guide makes the same point about code in general: it warns against code made more generic than it needs to be.',
    },
    {
      kind: 'text',
      text: '**When every follow-up edits the same class, the design is telling you something.**',
    },
    { kind: 'heading', text: 'Talking through trade-offs' },
    {
      kind: 'text',
      text: 'Every design choice gives something up. Interviewers often care less about which option you pick than about whether you can see what it costs. A simple four-part shape keeps your answer clear and short.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**The options.** “I could put the fine rules in `Library` behind a `switch`, or behind a `FinePolicy` interface.”',
        '**The choice and the reason.** “I’d use the interface, because you said fine rules differ between libraries.”',
        '**The cost.** “It adds one interface and a class per rule, which is more code than a `switch` for a single rule.”',
        '**When you would change your mind.** “If every library charged the same way, I’d keep it as a simple method on `Library`.”',
      ],
    },
    {
      kind: 'text',
      text: 'Here is that decision in code. As a follow-up, the interviewer asks for fines on late returns: ₹5 a day, capped at ₹200. The `Loan` from earlier already works out the days late, so the fine policy only has to turn days into paise.\n\nFirst, the interface. It has one method.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FinePolicy.java',
      caption: 'The contract for any fine rule.',
      code: FINE_JAVA,
      alternatives: [{ language: 'ts', filename: 'finePolicy.ts', code: FINE_TS }],
    },
    {
      kind: 'text',
      text: 'Notice what it doesn’t know: loans, members, dates. Days in, paise out.\n\n`PerDayFinePolicy` charges a fixed amount per day, up to a cap. For ₹5 a day and at most ₹200, it is built with 500 and 20000 paise.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PerDayFinePolicy.java',
      caption: 'A fine per day late, with a maximum.',
      code: PER_DAY_JAVA,
      alternatives: [{ language: 'ts', filename: 'perDayFinePolicy.ts', code: PER_DAY_TS }],
    },
    {
      kind: 'text',
      text: 'Notice the two guards. The constructor refuses negative amounts, so a policy can never be built broken. `finePaise` refuses a negative number of days, because that would mean a bug in the caller, and quietly returning a strange fine would hide it. TypeScript has only one number type, so its version also checks that every value is a whole number.\n\n`NoFinePolicy` is for a library that doesn’t charge at all, such as a children’s reading room.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NoFinePolicy.java',
      caption: 'A policy that never charges.',
      code: NO_FINE_JAVA,
      alternatives: [{ language: 'ts', filename: 'noFinePolicy.ts', code: NO_FINE_TS }],
    },
    {
      kind: 'text',
      text: 'It is a second rule, added without touching the first, which is exactly the kind of change the interface exists for. Java needs the unused `daysLate` parameter to match the interface. TypeScript would accept the method without it, but keeping it makes the match easy to see.\n\nLast, a demo that checks the rules instead of just printing results. Each line says what it tests and whether it passed. Look at the 40-day line: it sits exactly on the cap, the kind of boundary where off-by-one bugs hide. If the setup includes a test framework such as JUnit, write these as unit tests instead, as [Designing for Testability](lesson:designing-for-testability) shows.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'A demo that checks the fine rules and says what passed.',
      code: MAIN_JAVA,
      alternatives: [{ language: 'ts', filename: 'main.ts', code: MAIN_TS }],
    },
    {
      kind: 'text',
      text: '**What just happened.** Six rules, six PASS lines. Three days at ₹5 is ₹15. Forty days is exactly ₹200, and fifty days is still ₹200, because the cap holds. The no-fine policy charged nothing, and a negative day count was refused with an exception. The interviewer can see every edge case handled without reading a single line of the policy.\n\n**Name the cost of your choice before the interviewer has to.**',
    },
    { kind: 'heading', text: 'When you are stuck or unsure' },
    {
      kind: 'list',
      items: [
        '**Say it.** “I’m not sure whether a member can renew a loan. I’ll assume not, and keep it easy to add.” An open assumption is better than a silent guess.',
        '**Shrink the problem.** Get the simplest version of the flow working, then add one rule at a time.',
        '**Don’t rewrite late.** With 20 minutes left, fix the design in place and explain what you would restructure with more time.',
        '**Be honest about what you don’t know.** If you don’t remember an API, say what you need and write a clearly named helper. Interviewers can tell guessing from reasoning.',
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Practice with the projects',
      text: 'The project lessons in this course are written as worked interview answers. Try one yourself before reading it: set a timer, follow the six steps, and get a demo running. Then compare your design with the lesson’s. [Project: Tic-Tac-Toe](lesson:project-tic-tac-toe) and [Project: LRU Cache](lesson:project-lru-cache) are good first attempts. [Project: Library Management System](lesson:project-library-management) grows this same checkout into a full system with holds and fines.',
    },
  ],
  takeaways: [
    'Ask about the format in advance: languages, editor, internet access, tests, and whether the code is reviewed afterwards.',
    'Interviewers look at requirements, modeling, correctness, code quality, extensibility, concurrency and communication.',
    'In a machine coding round, get a compiling skeleton early, make the core flow work end to end, then add edge cases. Keep it running.',
    'The costliest mistakes are jumping into code, God classes, patterns for their own sake, ignoring concurrency, having no demo and going quiet.',
    'Explain trade-offs in four parts: the options, your choice and reason, its cost, and when you would choose differently.',
  ],
  explainIt:
    'In a design interview I try to show the same things a good code reviewer looks for: clear requirements, classes with one job each, code that works, good names, and a design that absorbs change. I start with questions and a written scope, because building the wrong thing is the most expensive mistake. In a machine coding round I get a compiling skeleton early and the core flow running end to end, then add edge cases, each shown in the demo. I avoid God classes and add patterns only when a requirement needs them, saying which one. I point out shared state and how I would protect it before being asked. When I make a choice, I name the options, my reason, the cost, and when I would choose differently.',
  references: [
    {
      title: 'What to look for in a code review',
      url: 'https://google.github.io/eng-practices/review/reviewer/looking-for.html',
      source: 'Google Engineering Practices',
      note: 'The checklist Google publishes for its reviewers: design, functionality, complexity, tests, naming and more.',
    },
    {
      title: 'Beck Design Rules',
      url: 'https://martinfowler.com/bliki/BeckDesignRules.html',
      source: 'Martin Fowler',
      note: 'Kent Beck’s four rules of simple design, in priority order, with a short explanation of each.',
    },
    {
      title: 'Yagni',
      url: 'https://martinfowler.com/bliki/Yagni.html',
      source: 'Martin Fowler',
      note: 'Why building features before they are needed usually costs more than it saves.',
    },
  ],
});
