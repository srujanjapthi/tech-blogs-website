import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the structure, built up ---------- */

const BILL_FIELDS = ['- billTo: String', '- lines: List<LineItem>'];
const BILL_METHODS = [
  '+ addressTo(billTo: String): void',
  '+ addLine(name: String, amountPaise: long): LineItem',
  '+ getLine(name: String): LineItem',
  '+ totalPaise(): long',
];

const cLineItem: DiagramNode = {
  id: 'line',
  label: 'LineItem',
  kind: 'class',
  x: 610,
  y: 330,
  hidden: true,
  members: ['- name: String', '- amountPaise: long', '---', '+ changeAmount(amountPaise: long): void', '+ copy(): LineItem'],
  info: '**LineItem**: one row on a bill, such as Water ₹400. Its amount can change, which is exactly why a bill’s copy needs line items of its own.',
};

const cBillPlain: DiagramNode = {
  id: 'bill1',
  label: 'Bill',
  kind: 'class',
  x: 610,
  y: 105,
  members: [...BILL_FIELDS, '---', ...BILL_METHODS],
  info: '**Bill**: who the bill is for, and a list of line items. A template is just a bill that is set up once and then copied.',
};

const cBill: DiagramNode = {
  id: 'bill2',
  label: 'Bill',
  kind: 'class',
  x: 610,
  y: 105,
  hidden: true,
  members: [...BILL_FIELDS, '---', ...BILL_METHODS, '+ copy(): Bill'],
  info: '**Bill**, now a **prototype**: it can copy itself with `copy()`. The copy includes private fields, and the caller does not need to know how a bill is put together.',
};

const cRegistry: DiagramNode = {
  id: 'registry',
  label: 'TemplateRegistry',
  kind: 'class',
  x: 175,
  y: 105,
  hidden: true,
  members: ['- templates: Map<String, Bill>', '---', '+ register(name: String, template: Bill): void', '+ create(name: String): Bill'],
  info: '**TemplateRegistry**, the client. It keeps ready-made bills by name, and `create(name)` hands out a fresh copy of one.',
};

/* ---------- Diagram 2: shallow and deep copies in memory ---------- */

const mTemplate: DiagramNode = {
  id: 'template',
  label: 'template: Bill',
  kind: 'object',
  x: 125,
  y: 105,
  w: 190,
  info: 'The month’s template bill. Its list holds references to two `LineItem` objects.',
};

const mMaintenance: DiagramNode = {
  id: 'maintenance',
  label: 'maintenance: LineItem',
  kind: 'object',
  x: 425,
  y: 75,
  w: 210,
  info: 'The template’s Maintenance line: ₹2,500, stored as 250000 paise.',
};

const mWater: DiagramNode = {
  id: 'water',
  label: 'water: LineItem',
  kind: 'object',
  x: 425,
  y: 185,
  w: 210,
  info: 'The template’s Water line: ₹400, stored as 40000 paise.',
};

const mShallow: DiagramNode = {
  id: 'shallow',
  label: 'ravi: Bill',
  kind: 'object',
  x: 125,
  y: 315,
  w: 190,
  hidden: true,
  info: 'Ravi’s bill, made by a shallow copy. It is a new Bill with a new list, but the list holds references to the *same* LineItem objects as the template.',
};

const mDeep: DiagramNode = {
  id: 'deep',
  label: 'ravi: Bill',
  kind: 'object',
  x: 125,
  y: 315,
  w: 190,
  hidden: true,
  info: 'Ravi’s bill, made by a deep copy. A new Bill with a new list of new LineItem objects.',
};

const mMaintenance2: DiagramNode = {
  id: 'maintenance2',
  label: 'maintenance2: LineItem',
  kind: 'object',
  x: 675,
  y: 285,
  w: 220,
  hidden: true,
  info: 'A copy of the Maintenance line that belongs only to Ravi’s bill.',
};

const mWater2: DiagramNode = {
  id: 'water2',
  label: 'water2: LineItem',
  kind: 'object',
  x: 675,
  y: 380,
  w: 220,
  hidden: true,
  info: 'A copy of the Water line that belongs only to Ravi’s bill.',
};

const TEMPLATE_PRINT = 'Bill to: every flat\n  Maintenance: ₹2500\n  Water: ₹400\n  Total: ₹2900';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s the first of the month. Lakshmi is the treasurer of Green Meadows, a housing society in Pune, and every flat gets a maintenance bill: maintenance ₹2,500, water ₹400. Only the name on top changes, and now and then an amount. Ravi in A-101 has a bigger flat, so he pays ₹3,200.\n\nSo the society’s app sets up the bill once, as a **template**, and makes each flat’s bill by copying it. That evening, Meera from A-102 calls. “My maintenance is ₹3,200? It has been ₹2,500 for two years.” She is right, and so is every flat billed after Ravi.\n\nCopying an object sounds easy. It’s also home to one of the sneakiest bugs. Let’s watch it happen.',
    },
    { kind: 'heading', text: 'The first version: copy the bill' },
    {
      kind: 'text',
      text: 'Start with the smallest piece. A `LineItem` is one row on the bill: a name such as Water, and an amount. Money is stored as whole paise, so ₹400 is 40000 paise. The amount can change, because a bigger flat pays more.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LineItem.java',
      caption: 'One row on a bill. Its amount can change.',
      code: `public class LineItem {
    private final String name;
    private long amountPaise;

    public LineItem(String name, long amountPaise) {
        this.name = name;
        this.amountPaise = amountPaise;
    }

    public void changeAmount(long amountPaise) {
        this.amountPaise = amountPaise;
    }

    public String getName() {
        return name;
    }

    public long getAmountPaise() {
        return amountPaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'lineItem.ts',
          code: `class LineItem {
  private readonly name: string;
  private amountPaise: number;

  constructor(name: string, amountPaise: number) {
    this.name = name;
    this.amountPaise = amountPaise;
  }

  changeAmount(amountPaise: number): void {
    this.amountPaise = amountPaise;
  }

  getName(): string {
    return this.name;
  }

  getAmountPaise(): number {
    return this.amountPaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that `name` is `final`, but `amountPaise` is not. Keep an eye on `changeAmount`: it’s where the trouble starts.\n\nNow the bill. Code outside the class could copy one by creating a new bill and adding each line again. But it cannot see the private fields, and it breaks whenever a field is added. So the bill copies itself, with a `copy()` method. Here is a first attempt. It creates a new bill with a new list of lines. That looks safe.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Bill.java',
      caption: 'A first copy() method. Spot the problem before running it.',
      code: `import java.util.ArrayList;
import java.util.List;

public class Bill {
    private String billTo;
    private final List<LineItem> lines;

    public Bill(String billTo) {
        this(billTo, new ArrayList<>());
    }

    private Bill(String billTo, List<LineItem> lines) {
        this.billTo = billTo;
        this.lines = lines;
    }

    public void addressTo(String billTo) {
        if (billTo.isBlank()) {
            throw new IllegalArgumentException("billTo is blank");
        }
        this.billTo = billTo;
    }

    public LineItem addLine(String name, long amountPaise) {
        LineItem line = new LineItem(name, amountPaise);
        lines.add(line);
        return line;
    }

    public LineItem getLine(String name) {
        for (LineItem line : lines) {
            if (line.getName().equals(name)) {
                return line;
            }
        }
        throw new IllegalArgumentException("no line " + name);
    }

    public long totalPaise() {
        long total = 0;
        for (LineItem line : lines) {
            total += line.getAmountPaise();
        }
        return total;
    }

    public Bill copy() {
        return new Bill(billTo, new ArrayList<>(lines));
    }

    public void print() {
        System.out.println("Bill to: " + billTo);
        for (LineItem line : lines) {
            System.out.println("  " + line.getName() + ": ₹" + line.getAmountPaise() / 100);
        }
        System.out.println("  Total: ₹" + totalPaise() / 100);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'bill.ts',
          code: `class Bill {
  private billTo: string;
  private readonly lines: LineItem[];

  constructor(billTo: string, lines: LineItem[] = []) {
    this.billTo = billTo;
    this.lines = lines;
  }

  addressTo(billTo: string): void {
    if (billTo.trim() === '') {
      throw new RangeError('billTo is blank');
    }
    this.billTo = billTo;
  }

  addLine(name: string, amountPaise: number): LineItem {
    const line = new LineItem(name, amountPaise);
    this.lines.push(line);
    return line;
  }

  getLine(name: string): LineItem {
    const line = this.lines.find((l) => l.getName() === name);
    if (line === undefined) {
      throw new RangeError(\`no line \${name}\`);
    }
    return line;
  }

  totalPaise(): number {
    return this.lines.reduce((total, line) => total + line.getAmountPaise(), 0);
  }

  copy(): Bill {
    return new Bill(this.billTo, [...this.lines]);
  }

  print(): void {
    console.log(\`Bill to: \${this.billTo}\`);
    for (const line of this.lines) {
      console.log(\`  \${line.getName()}: ₹\${line.getAmountPaise() / 100}\`);
    }
    console.log(\`  Total: ₹\${this.totalPaise() / 100}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Read `copy()` closely: a new `Bill` and a new `ArrayList`. The TypeScript constructor takes an optional list because a class can have only one constructor. Every amount here is in whole rupees, so dividing by 100 in `print()` is exact.\n\nNow the first of the month: copy the template for Ravi and raise his maintenance, then copy it again for Meera.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Copy the template twice, change one copy, print the other.',
      code: `Bill template = new Bill("every flat");
template.addLine("Maintenance", 250000);
template.addLine("Water", 40000);

Bill ravi = template.copy();
ravi.addressTo("A-101, Ravi");
ravi.getLine("Maintenance").changeAmount(320000); // a bigger flat pays more

Bill meera = template.copy();
meera.addressTo("A-102, Meera");
meera.print();
// Bill to: A-102, Meera
//   Maintenance: ₹3200
//   Water: ₹400
//   Total: ₹3600`,
      alternatives: [
        {
          language: 'ts',
          code: `const template = new Bill('every flat');
template.addLine('Maintenance', 250000);
template.addLine('Water', 40000);

const ravi = template.copy();
ravi.addressTo('A-101, Ravi');
ravi.getLine('Maintenance').changeAmount(320000); // a bigger flat pays more

const meera = template.copy();
meera.addressTo('A-102, Meera');
meera.print();
// Bill to: A-102, Meera
//   Maintenance: ₹3200
//   Water: ₹400
//   Total: ₹3600`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Meera’s bill says ₹3,200, an amount only Ravi should pay. Her name is right, because `addressTo` replaced a field that belongs to her bill alone. But changing Ravi’s maintenance changed the template’s too. Yet `copy()` really did make a new list. So how did Ravi’s ₹3,200 get through?',
    },
    { kind: 'heading', text: 'Shortcuts, not copies' },
    {
      kind: 'text',
      text: 'Picture a folder on your laptop called October bills. The careful way to copy it duplicates every file inside. The lazy way makes a new folder full of **shortcuts** to the old files. Both copies look the same when you open them.\n\nRename the lazy copy, and the old folder doesn’t notice: the folder itself is new. But change a number in a file through a shortcut, and you have changed the only file there is, the one the old folder holds too.',
    },
    {
      kind: 'table',
      caption: 'Each part of the folder has a partner in the code.',
      columns: ['On your laptop', 'In the code'],
      rows: [
        ['The new folder', 'The new `Bill`, with its new list'],
        ['A shortcut inside it', 'A reference in the list'],
        ['The file a shortcut opens', 'A `LineItem` object, still shared with the template'],
        ['Renaming the new folder', '`addressTo(…)`: changes only the copy’s own field'],
        ['Changing a file through a shortcut', '`changeAmount(…)`: changes the line the template holds too'],
        ['Copying every file as well', 'A deep copy: new `LineItem` objects for the new bill'],
      ],
    },
    {
      kind: 'text',
      text: '`new ArrayList<>(lines)` is the lazy folder. It copies the references in the list, not the line items they lead to. **A new list of the same objects is still the same objects.**',
    },
    { kind: 'heading', text: 'The idea has a name: Prototype' },
    {
      kind: 'text',
      text: 'The idea itself is sound: set up one object carefully, then make new ones by copying it and changing a little. It pays off when setting up from scratch is slow or fiddly: in a real app, the charges would be loaded from the committee’s settings and checked.\n\nThis idea has a name: the **Prototype** pattern. The *Design Patterns* book (1994) gives its intent as: "Specify the kinds of objects to create using a prototypical instance, and create new objects by copying this prototype." In plain words: keep a ready-made object, and make new ones by asking it to copy itself.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Prototype', meaning: 'An object used as a model, like the bill template. New objects are made by copying it, then adjusting the copy.' },
        { term: 'Shallow copy', meaning: 'A new object whose fields hold the same values as the original. A field that refers to another object refers to the same one, so the inner object is shared.' },
        { term: 'Deep copy', meaning: 'A new object that also copies the objects it refers to, so nothing that can change is shared.' },
        { term: 'Copy constructor', meaning: 'A constructor that takes an object of the same class and builds an independent copy of it.' },
        { term: 'Prototype registry', meaning: 'A catalog of ready-made prototypes, looked up by name, that hands out copies.' },
      ],
    },
    { kind: 'heading', text: 'What a copy shares, step by step' },
    {
      kind: 'text',
      text: 'As [Classes and objects](lesson:classes-and-objects) showed, a variable holds a reference to an object, not the object. So a list of objects is really a list of references: the shortcuts. Watch Ravi’s bill being copied, first the shallow way, then the deep way.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'What a copy shares',
        width: 800,
        height: 440,
        nodes: [mTemplate, mMaintenance, mWater, mShallow, mDeep, mMaintenance2, mWater2],
        edges: [
          { id: 't-m', from: 'template', to: 'maintenance' },
          { id: 't-w', from: 'template', to: 'water' },
          { id: 's-m', from: 'shallow', to: 'maintenance', hidden: true },
          { id: 's-w', from: 'shallow', to: 'water', hidden: true },
          { id: 'd-m2', from: 'deep', to: 'maintenance2', hidden: true },
          { id: 'd-w2', from: 'deep', to: 'water2', hidden: true },
        ],
        steps: [
          {
            title: 'The template',
            caption: 'First the shallow copy, then the deep one. The template bill holds a list with two references, one to each `LineItem` object. The arrows are those references.',
            focus: ['template', 'maintenance', 'water'],
            activeEdges: ['t-m', 't-w'],
            inspect: [{ label: 'maintenance', content: 'name        = "Maintenance"\namountPaise = 250000      (₹2,500)', language: 'text' }],
          },
          {
            title: 'A shallow copy for Ravi',
            caption: '`copy()` creates a new Bill and a new list. But `new ArrayList<>(lines)` copies the references in the list, not the line items they point to.',
            show: ['shallow'],
            focus: ['template', 'shallow'],
            nodeState: { shallow: { badge: 'new list' } },
          },
          {
            title: 'Same lines, two owners',
            caption: 'Ravi’s list points at the very same two `LineItem` objects. There are two bills but only two line items, and both bills share them.',
            show: ['s-m', 's-w'],
            focus: ['shallow', 'maintenance', 'water', 'template'],
            activeEdges: ['s-m', 's-w', 't-m', 't-w'],
            nodeState: { maintenance: { tone: 'warn', badge: 'shared' }, water: { tone: 'warn', badge: 'shared' } },
          },
          {
            title: 'Change Ravi’s maintenance',
            caption: 'Ravi’s bill calls `changeAmount(320000)` on its Maintenance line. That line is the shared object.',
            focus: ['shallow', 'maintenance'],
            activeEdges: ['s-m'],
            packets: [{ path: ['shallow', 'maintenance'], label: 'changeAmount(…)' }],
            inspect: [{ label: 'maintenance (changed)', content: 'name        = "Maintenance"\namountPaise = 320000      (₹3,200)', language: 'text' }],
          },
          {
            title: 'The template changed too',
            caption: 'Nobody touched the template, yet it now says ₹3,200. It reaches the same line through its own reference. Every bill copied from it from now on, Meera’s included, starts at ₹3,200.',
            focus: ['template', 'maintenance'],
            activeEdges: ['t-m'],
            nodeState: { template: { tone: 'error', badge: 'corrupted' }, maintenance: { tone: 'warn', badge: 'shared' } },
          },
          {
            title: 'Replay the month with a deep copy',
            caption: 'Now start the month again with the fix (code below), from a fresh template at ₹2,500. A deep copy also copies each line item, so Ravi’s new bill points only at its own new lines.',
            hide: ['shallow', 's-m', 's-w'],
            show: ['deep', 'maintenance2', 'water2', 'd-m2', 'd-w2'],
            focus: ['deep', 'maintenance2', 'water2'],
            activeEdges: ['d-m2', 'd-w2'],
            inspect: [
              { label: 'maintenance (template)', content: 'amountPaise = 250000      (₹2,500)', language: 'text' },
              { label: 'maintenance2', content: 'name        = "Maintenance"\namountPaise = 250000\n(a new object with the same values)', language: 'text' },
            ],
          },
          {
            title: 'Change the deep copy',
            caption: 'Ravi’s maintenance goes up to ₹3,200 again. This time the change lands in `maintenance2`, which only Ravi’s bill can reach.',
            focus: ['deep', 'maintenance2'],
            activeEdges: ['d-m2'],
            packets: [{ path: ['deep', 'maintenance2'], label: 'changeAmount(…)' }],
            nodeState: { maintenance2: { tone: 'ok', badge: 'changed' } },
          },
          {
            title: 'The template is safe',
            caption: 'This time the template and its line items never changed, so Meera’s bill will start at ₹2,500. The two bills share nothing that can change. They do share the name strings, and that is fine: a Java `String` can never change.',
            focus: ['template', 'maintenance', 'water'],
            activeEdges: ['t-m', 't-w'],
            nodeState: { template: { tone: 'ok', badge: 'unchanged' } },
            inspect: [{ label: 'template.print()', content: TEMPLATE_PRINT, language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A shallow copy shares its insides. A deep copy shares nothing that can change.**',
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'Green Meadows has more than one template: the monthly maintenance bill, the yearly parking bill. A **prototype registry** keeps them by name. Callers ask for one by name and get a fresh copy, without knowing how it was built.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Prototype with a registry',
        width: 800,
        height: 440,
        nodes: [cBillPlain, cBill, cLineItem, cRegistry],
        edges: [
          { id: 'bill-line', from: 'bill2', to: 'line', relation: 'composition', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 'registry-bill', from: 'registry', to: 'bill2', relation: 'composition', fromLabel: '1', toLabel: '*', hidden: true },
        ],
        steps: [
          {
            title: 'An ordinary class',
            caption: '`Bill` holds who the bill is for and a list of line items. Code outside cannot copy it properly: it cannot see the private fields, and it would break whenever a field is added.',
            focus: ['bill1'],
          },
          {
            title: 'The prototype copies itself',
            caption: '`Bill` gets `copy()`. Code inside the class can read every private field, so the bill itself is the one place that knows how to copy a bill correctly.',
            hide: ['bill1'],
            show: ['bill2'],
            focus: ['bill2'],
          },
          {
            title: 'Its parts copy themselves too',
            caption: 'A bill creates its line items in `addLine` and owns them: the filled diamond is composition, and `1` to `*` means one bill has any number of lines. A copy of a bill needs lines of its own, so `LineItem` gets a `copy()` as well.',
            show: ['line', 'bill-line'],
            focus: ['bill2', 'line'],
            activeEdges: ['bill-line'],
          },
          {
            title: 'A registry of prototypes',
            caption: '`TemplateRegistry` keeps ready-made bills by name. The filled diamond again: `register` stores a copy that nobody outside can reach, so the stored templates live and die with the registry.',
            show: ['registry', 'registry-bill'],
            focus: ['registry', 'bill2'],
            activeEdges: ['registry-bill'],
          },
          {
            title: 'create() hands out copies',
            caption: '`create(name)` looks up the prototype and returns `copy()` of it. The registry’s own prototypes are never handed out, so no caller can change them.',
            focus: ['registry', 'bill2', 'line'],
            activeEdges: ['registry-bill', 'bill-line'],
            inspect: [{ label: 'create("maintenance")', content: 'look up    templates.get("maintenance")\nreturn     prototype.copy()   (a deep copy)', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The fix: each class copies its own parts' },
    {
      kind: 'text',
      text: 'A deep copy works best when every class copies its own fields. Start at the bottom. `LineItem` gets a `copy()` that returns a new line with the same name and amount.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LineItem.java',
      caption: 'LineItem can copy itself.',
      code: `public class LineItem {
    private final String name;
    private long amountPaise;

    public LineItem(String name, long amountPaise) {
        this.name = name;
        this.amountPaise = amountPaise;
    }

    public LineItem copy() {
        return new LineItem(name, amountPaise);
    }

    public void changeAmount(long amountPaise) {
        this.amountPaise = amountPaise;
    }

    public String getName() {
        return name;
    }

    public long getAmountPaise() {
        return amountPaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'lineItem.ts',
          code: `class LineItem {
  private readonly name: string;
  private amountPaise: number;

  constructor(name: string, amountPaise: number) {
    this.name = name;
    this.amountPaise = amountPaise;
  }

  copy(): LineItem {
    return new LineItem(this.name, this.amountPaise);
  }

  changeAmount(amountPaise: number): void {
    this.amountPaise = amountPaise;
  }

  getName(): string {
    return this.name;
  }

  getAmountPaise(): number {
    return this.amountPaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Copying the values is all it takes: the number is copied anyway, and the string can be shared because a Java `String` never changes.\n\n`Bill` does the same one level up. Its private copy constructor builds a new list and fills it with a copy of each line. `Bill` doesn’t reach inside `LineItem`; it asks each line to copy itself, so each class stays in charge of its own fields.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Bill.java',
      caption: 'Bill copies its list and asks each line for a copy.',
      code: `public class Bill {
    private String billTo;
    private final List<LineItem> lines;

    public Bill(String billTo) {
        this.billTo = billTo;
        this.lines = new ArrayList<>();
    }

    private Bill(Bill other) {
        this.billTo = other.billTo;
        this.lines = new ArrayList<>();
        for (LineItem line : other.lines) {
            this.lines.add(line.copy());
        }
    }

    public Bill copy() {
        return new Bill(this);
    }

    public void addressTo(String billTo) {
        if (billTo.isBlank()) {
            throw new IllegalArgumentException("billTo is blank");
        }
        this.billTo = billTo;
    }

    public LineItem addLine(String name, long amountPaise) {
        LineItem line = new LineItem(name, amountPaise);
        lines.add(line);
        return line;
    }

    public LineItem getLine(String name) {
        for (LineItem line : lines) {
            if (line.getName().equals(name)) {
                return line;
            }
        }
        throw new IllegalArgumentException("no line " + name);
    }

    public long totalPaise() {
        long total = 0;
        for (LineItem line : lines) {
            total += line.getAmountPaise();
        }
        return total;
    }

    public void print() {
        System.out.println("Bill to: " + billTo);
        for (LineItem line : lines) {
            System.out.println("  " + line.getName() + ": ₹" + line.getAmountPaise() / 100);
        }
        System.out.println("  Total: ₹" + totalPaise() / 100);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'bill.ts',
          code: `class Bill {
  private billTo: string;
  private readonly lines: LineItem[];

  constructor(billTo: string, lines: readonly LineItem[] = []) {
    this.billTo = billTo;
    this.lines = lines.map((line) => line.copy());
  }

  copy(): Bill {
    return new Bill(this.billTo, this.lines);
  }

  addressTo(billTo: string): void {
    if (billTo.trim() === '') {
      throw new RangeError('billTo is blank');
    }
    this.billTo = billTo;
  }

  addLine(name: string, amountPaise: number): LineItem {
    const line = new LineItem(name, amountPaise);
    this.lines.push(line);
    return line;
  }

  getLine(name: string): LineItem {
    const line = this.lines.find((l) => l.getName() === name);
    if (line === undefined) {
      throw new RangeError(\`no line \${name}\`);
    }
    return line;
  }

  totalPaise(): number {
    return this.lines.reduce((total, line) => total + line.getAmountPaise(), 0);
  }

  print(): void {
    console.log(\`Bill to: \${this.billTo}\`);
    for (const line of this.lines) {
      console.log(\`  \${line.getName()}: ₹\${line.getAmountPaise() / 100}\`);
    }
    console.log(\`  Total: ₹\${this.totalPaise() / 100}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The TypeScript constructor copies any lines passed in, and `copy()` passes its own: the same effect as the Java copy constructor.',
    },
    {
      kind: 'think',
      question: 'Should `copy()` always copy everything, all the way down?',
      answer: 'No. Copy what can change and belongs to the object; share what cannot change or does not belong to it. If a bill referred to the `Society` that sends it, the copy should point at the same society, not a duplicate.\n\nThere is another way out, too. If `LineItem` were immutable, with a method that returns a new line instead of changing the amount, even a shallow copy would be safe. The *Design Patterns* book puts the choice this way: "Cloning forces you to decide what if anything will be shared." That decision belongs inside each class, so each class should write its own `copy()`.',
    },
    {
      kind: 'text',
      text: 'Now the registry. It copies the bill it is given in `register`, too. Otherwise the caller could keep a reference and change the stored template later: the same bug, through a different door.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'TemplateRegistry.java',
      caption: 'A prototype registry: prototypes in, copies out.',
      code: `import java.util.HashMap;
import java.util.Map;

public class TemplateRegistry {
    private final Map<String, Bill> templates = new HashMap<>();

    public void register(String name, Bill template) {
        templates.put(name, template.copy());
    }

    public Bill create(String name) {
        Bill template = templates.get(name);
        if (template == null) {
            throw new IllegalArgumentException("no template named " + name);
        }
        return template.copy();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'templateRegistry.ts',
          code: `class TemplateRegistry {
  private readonly templates = new Map<string, Bill>();

  register(name: string, template: Bill): void {
    this.templates.set(name, template.copy());
  }

  create(name: string): Bill {
    const template = this.templates.get(name);
    if (template === undefined) {
      throw new RangeError(\`no template named \${name}\`);
    }
    return template.copy();
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Back to the first of the month, this time through the registry.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Two flats, two independent bills, one untouched template.',
      code: `Bill template = new Bill("every flat");
template.addLine("Maintenance", 250000);
template.addLine("Water", 40000);

TemplateRegistry registry = new TemplateRegistry();
registry.register("maintenance", template);

Bill ravi = registry.create("maintenance");
ravi.addressTo("A-101, Ravi");
ravi.getLine("Maintenance").changeAmount(320000);

Bill meera = registry.create("maintenance");
meera.addressTo("A-102, Meera");

ravi.print();
meera.print();
registry.create("maintenance").print();
// Bill to: A-101, Ravi
//   Maintenance: ₹3200
//   Water: ₹400
//   Total: ₹3600
// Bill to: A-102, Meera
//   Maintenance: ₹2500
//   Water: ₹400
//   Total: ₹2900
// Bill to: every flat
//   Maintenance: ₹2500
//   Water: ₹400
//   Total: ₹2900`,
      alternatives: [
        {
          language: 'ts',
          code: `const template = new Bill('every flat');
template.addLine('Maintenance', 250000);
template.addLine('Water', 40000);

const registry = new TemplateRegistry();
registry.register('maintenance', template);

const ravi = registry.create('maintenance');
ravi.addressTo('A-101, Ravi');
ravi.getLine('Maintenance').changeAmount(320000);

const meera = registry.create('maintenance');
meera.addressTo('A-102, Meera');

ravi.print();
meera.print();
registry.create('maintenance').print();
// Bill to: A-101, Ravi
//   Maintenance: ₹3200
//   Water: ₹400
//   Total: ₹3600
// Bill to: A-102, Meera
//   Maintenance: ₹2500
//   Water: ₹400
//   Total: ₹2900
// Bill to: every flat
//   Maintenance: ₹2500
//   Water: ₹400
//   Total: ₹2900`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Ravi’s maintenance is ₹3,200. Meera’s is still ₹2,500, because Ravi’s change never touched the template. The last `create` proves it: a fresh copy still says ₹2,500. This month, Lakshmi’s phone stays quiet.\n\nPrototype matters most when the code that copies does not know the exact class. Suppose the society adds `ClubhouseBill extends Bill`, with a booking date. If it overrides `copy()` to return a `ClubhouseBill`, the registry can store both kinds and copy each correctly through `copy()`. For that, `Bill`’s copy constructor would be `protected`, so the subclass can call it. And each subclass must override `copy()`, or its copies come back as plain bills.',
    },
    { kind: 'heading', text: 'Why not Java’s Cloneable?' },
    {
      kind: 'text',
      text: 'Java has a built-in copying mechanism: the `Cloneable` interface and the `clone()` method of `Object`. It is widely discouraged for your own classes. The block below is Java only, because TypeScript has nothing like it. Read it, then the list of problems after it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Bill.java',
      caption: 'The same deep copy written with Cloneable. Note what had to change.',
      code: `public class Bill implements Cloneable {
    private String billTo;
    private List<LineItem> lines; // cannot be final: clone() must replace it

    public Bill(String billTo) {
        this.billTo = billTo;
        this.lines = new ArrayList<>();
    }

    @Override
    public Bill clone() {
        try {
            Bill copy = (Bill) super.clone(); // shallow: shares the list
            copy.lines = new ArrayList<>();
            for (LineItem line : lines) {
                copy.lines.add(line.copy());
            }
            return copy;
        } catch (CloneNotSupportedException e) {
            throw new AssertionError("cannot happen: Bill is Cloneable", e);
        }
    }
}`,
    },
    {
      kind: 'list',
      items: [
        '**The interface has no method.** The Java 21 documentation says: "Note that this interface does *not* contain the `clone` method." `Cloneable` only switches on the behavior of `Object.clone()`, which is `protected`. Without the interface, `clone()` throws `CloneNotSupportedException`.',
        '**It starts shallow.** `Object.clone()` copies every field "as if by assignment", and the documentation says plainly that it performs a "shallow copy" of this object, not a "deep copy". It is the lazy folder from earlier, and every field that refers to something that can change must then be fixed by hand.',
        '**Fields lose `final`.** The fix-up assigns `copy.lines` after the copy exists, so that field can no longer be `final`. The class gets weaker just to support copying.',
        '**A checked exception that cannot happen.** You must catch `CloneNotSupportedException` even though the class implements `Cloneable`.',
        '**No constructor runs.** `Object.clone()` creates the new object without calling a constructor, so any checks in the constructor are skipped.',
      ],
    },
    {
      kind: 'text',
      text: 'Joshua Bloch’s *Effective Java* (3rd edition) gives the topic a whole item, Item 13, titled "Override clone judiciously". In practice, copy constructors and `copy()` methods, as above, are the usual choice. The JDK itself uses `clone()` in places: `ArrayList.clone()` "Returns a shallow copy of this ArrayList instance. (The elements themselves are not copied.)" And `clone()` is still the normal way to copy an array.',
    },
    { kind: 'heading', text: 'Copying in TypeScript: spread and structuredClone' },
    {
      kind: 'text',
      text: 'JavaScript has two built-in ways to copy. **Spread** (`[...list]` or `{ ...object }`) is shallow: MDN says it "effectively goes one level deep while copying an array". Our first `copy()` used it in its TypeScript version, and it had exactly the shared-lines bug.\n\n**`structuredClone(value)`** makes a deep copy. MDN describes it as creating "a deep clone of a value using the structured clone algorithm". It handles nested arrays and objects, and even objects that refer to themselves. But it is built for plain data, and it does not keep classes: in the algorithm’s own rules, "the prototype chain is not walked or duplicated." Functions cannot be copied at all.',
    },
    {
      kind: 'code',
      language: 'ts',
      filename: 'structuredClone.ts',
      caption: 'TypeScript only: structuredClone is perfect for plain data and wrong for class instances. Java has no equivalent built in; copy constructors are the Java way.',
      code: `const data = {
  billTo: 'every flat',
  lines: [{ name: 'Maintenance', amountPaise: 250000 }],
};
const dataCopy = structuredClone(data);
dataCopy.lines[0].amountPaise = 320000;
console.log(data.lines[0].amountPaise); // 250000
console.log(dataCopy.lines[0].amountPaise); // 320000

const bill = new Bill('every flat');
const billCopy = structuredClone(bill);
console.log(billCopy instanceof Bill); // false: a plain object with no methods`,
    },
    {
      kind: 'text',
      text: '**What just happened.** The plain data copied perfectly: the original stayed at 250000. The `Bill` came back as a plain object. TypeScript still types it as a `Bill`, so `billCopy.print()` compiles, then crashes at run time: there is no `print` method. For class instances, write a `copy()` method; use `structuredClone` for plain data such as parsed JSON.',
    },
    {
      kind: 'table',
      caption: 'Ways to copy, from least to most independent.',
      columns: ['Technique', 'What you get', 'Use it for'],
      rows: [
        ['Assignment: `b = a`', 'No copy: two references to one object', 'Sharing on purpose'],
        ['`new ArrayList<>(list)`, `[...list]`, `{ ...obj }`, `ArrayList.clone()`', 'Shallow copy: new outer object, shared inner objects', 'Lists of immutable values, such as strings'],
        ['`Object.clone()` via `Cloneable`', 'Shallow copy, then manual fix-ups', 'Arrays; avoid for your own classes'],
        ['Copy constructor or `copy()` method', 'Exactly the copy the class designs: deep where needed', 'Your own classes, in both languages'],
        ['`structuredClone(value)`', 'Deep copy of plain data; class identity is lost', 'Plain objects and arrays in TypeScript'],
      ],
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'list',
      items: [
        '**Use it** when objects are expensive or tedious to set up, and many start out the same: bill and invitation templates, default settings, game levels, test data.',
        '**Use it** when code must copy objects whose exact class it does not know, such as a registry holding several kinds of bill.',
        '**Use it** to replace a set of subclasses that differ only in their starting values: keep one class and several pre-configured prototypes instead.',
        '**Skip it** for immutable objects. If nothing can change, share the one object; a copy adds nothing.',
        '**Be careful** with deep object graphs and objects that refer back to each other. Refactoring.guru notes that cloning objects with circular references can be very tricky.',
      ],
    },
    { kind: 'heading', text: 'In real libraries' },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Copy methods in the JDK',
      text: 'The JDK’s HTTP client builder has a prototype-style method. `HttpRequest.Builder.copy()` "Returns an exact duplicate copy of this `Builder` based on current state. The new builder can then be modified independently of this builder." That is how you make several similar requests from one configured builder.\n\nJava collections often offer copying too, so check how deep it goes. `ArrayList.clone()` and the copy constructor `new ArrayList<>(list)` both copy the list, but not the elements in it.',
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '**[Factory Method](lesson:factory-method)**: creates objects through subclasses. Prototype avoids those subclasses by copying a configured object instead.',
        '**[Abstract Factory](lesson:abstract-factory)**: a concrete factory can keep one prototype per product and return copies of them.',
        '**[Memento](lesson:memento)**: also takes copies of state, but to restore an object later, not to create new ones.',
        '**[Command](lesson:command)**: an undo history sometimes stores copies of commands, made with Prototype.',
        '**[Entities and value objects](lesson:entities-and-value-objects)**: immutable value objects never need copying, which is one reason they are so pleasant to use.',
      ],
    },
  ],
  takeaways: [
    'Prototype creates new objects by copying a ready-made one, such as a bill template, then adjusting the copy.',
    'Let the object copy itself with `copy()`: it sees its private fields, and callers need not know its class.',
    'A shallow copy is a folder of shortcuts: a new list of the same objects. Change one through the copy, and the template changes too.',
    'A deep copy copies everything that can change. Have each class copy its own parts; share only immutable values.',
    'Prefer copy constructors or `copy()` over Java’s `Cloneable`. In TypeScript, spread is shallow and `structuredClone` suits plain data only.',
  ],
  explainIt:
    'Prototype creates new objects by copying a configured one, such as a monthly bill template, instead of building each from scratch. The object copies itself through a `copy()` method, because only it can see its private fields, and callers can then copy it without knowing its concrete class. The main trap is the shallow copy: a new list that still points at the same line items, so changing one flat’s amount changes the template and every later bill. I make each class copy its own mutable parts, through copy constructors, and share only immutable values like strings. In Java I avoid `Cloneable`, because `Object.clone` starts shallow, forces fields to drop `final` and skips constructors. In TypeScript, spread is shallow and `structuredClone` deep-copies plain data but loses the class.',
  references: [
    {
      title: 'Prototype',
      url: 'https://refactoring.guru/design-patterns/prototype',
      source: 'Refactoring.Guru',
      note: 'An illustrated walkthrough, including the prototype registry.',
    },
    {
      title: 'Interface Cloneable',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Cloneable.html',
      source: 'Java SE 21 API documentation',
      note: 'Short and revealing: the interface with no methods that changes how `Object.clone()` behaves.',
    },
    {
      title: 'Window: structuredClone() method',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone',
      source: 'MDN Web Docs',
      note: 'How the built-in deep copy works, with examples.',
    },
    {
      title: 'The structured clone algorithm',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm',
      source: 'MDN Web Docs',
      note: 'What can and cannot be copied, including why class instances lose their methods.',
    },
  ],
});
