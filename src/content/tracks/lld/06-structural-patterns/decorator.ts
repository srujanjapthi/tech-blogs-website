import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const DESC = '+ getDescription(): String';
const PRICE = '+ getPricePaise(): long';

const cDish: DiagramNode = {
  id: 'dish',
  label: 'Dish',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 70,
  members: [DESC, PRICE],
  info: '**Dish**, the **component** interface. Anything Priya can put in her cart is a `Dish`: the plain dosa, and the dosa inside any number of add-ons.',
};

const cDosa: DiagramNode = {
  id: 'dosa',
  label: 'MasalaDosa',
  kind: 'class',
  x: 160,
  y: 275,
  members: [DESC, PRICE],
  hidden: true,
  info: '**MasalaDosa**, the **concrete component**: the real dish at the center, ₹90. It knows nothing about butter or cheese.',
};

const cBase: DiagramNode = {
  id: 'base',
  label: 'DishDecorator',
  kind: 'class',
  stereotype: 'abstract',
  x: 545,
  y: 275,
  members: ['- inner: Dish', '---', DESC, PRICE],
  hidden: true,
  info: '**DishDecorator**, the **base decorator**. It is a `Dish`, and it holds a `Dish`. By default it passes both calls to the dish inside. It is abstract, so it is only ever used through a subclass.',
};

const cButter: DiagramNode = {
  id: 'butter',
  label: 'ExtraButter',
  kind: 'class',
  x: 410,
  y: 455,
  members: [DESC, PRICE],
  hidden: true,
  info: '**ExtraButter** asks the dish inside for its answers, then adds “, extra butter” and ₹20.',
};

const cCheese: DiagramNode = {
  id: 'cheese',
  label: 'Cheese',
  kind: 'class',
  x: 675,
  y: 455,
  members: [DESC, PRICE],
  hidden: true,
  info: '**Cheese** does the same with “, cheese” and ₹30.',
};

/* ---------- Diagram 2: building the order at run time ---------- */

const bCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the dish variable',
  kind: 'generic',
  x: 130,
  y: 190,
  w: 160,
  info: 'The cart code. It keeps one variable, `dish`, typed as the `Dish` interface. Each tap moves that variable to a new outer layer.',
};

const rCheese: DiagramNode = {
  id: 'cheese',
  label: 'cheese: Cheese',
  kind: 'object',
  x: 540,
  y: 70,
  w: 240,
  info: 'The outer layer. Your code talks to this object and believes it is talking to “a `Dish`”.',
};

const rButter: DiagramNode = {
  id: 'butter',
  label: 'butter: ExtraButter',
  kind: 'object',
  x: 540,
  y: 190,
  w: 240,
  info: 'The middle layer. Its `inner` field holds the dosa. It is called by the cheese layer, but it only knows its caller as some code using a `Dish`.',
};

const rDosa: DiagramNode = {
  id: 'dosa',
  label: 'dosa: MasalaDosa',
  kind: 'object',
  x: 540,
  y: 310,
  w: 240,
  info: 'The real dish at the center. It answers “Masala dosa” and 9000 paise, whatever is wrapped around it.',
};

/* ---------- Diagram 3: one price call through the layers ---------- */

const pCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'printing the bill',
  kind: 'generic',
  x: 130,
  y: 70,
  w: 160,
  info: 'The cart code that prints the bill line. It holds only the outermost object, typed `Dish`.',
};

/* ---------- Before: a subclass per combination ---------- */

const xDosa: DiagramNode = {
  id: 'dosa',
  label: 'MasalaDosa',
  kind: 'class',
  x: 400,
  y: 75,
  members: [DESC, PRICE],
  info: '**MasalaDosa**, the plain dish: “Masala dosa”, 9000 paise. Every subclass below starts from it.',
};

const xButter: DiagramNode = {
  id: 'butter',
  label: 'MasalaDosaWithButter',
  kind: 'class',
  x: 125,
  y: 300,
  members: ['- static BUTTER_PAISE: long', '---', DESC, PRICE],
  hidden: true,
  info: 'A dosa that is also buttered. It adds “, extra butter” and ₹20 to what `super` returns.',
};

const xCheese: DiagramNode = {
  id: 'cheese',
  label: 'MasalaDosaWithCheese',
  kind: 'class',
  x: 400,
  y: 300,
  members: ['- static CHEESE_PAISE: long', '---', DESC, PRICE],
  hidden: true,
  info: 'A dosa with cheese: “, cheese” and ₹30 on top of the plain dosa.',
};

const xBoth: DiagramNode = {
  id: 'both',
  label: 'MasalaDosaWithButterAndCheese',
  kind: 'class',
  x: 665,
  y: 300,
  members: ['- static BUTTER_PAISE: long', '- static CHEESE_PAISE: long', '---', DESC, PRICE],
  hidden: true,
  info: 'Both add-ons at once. It can extend only one parent, so it repeats the butter code and the cheese code.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Priya is ordering breakfast on a food app before her 10 am meeting. She picks a masala dosa from the place near her office: ₹90. Under it are two toggles, Extra butter for ₹20 and Cheese for ₹30. She turns both on, and the cart line changes to “Masala dosa, extra butter, cheese ₹140”.\n\nSomewhere in that app, code turned three taps into one line on a bill. Every dish on the menu has add-ons like these, and every customer mixes them differently. How would you model that? The first idea most of us have is a class for each combination. Let’s build that and watch it grow.',
    },
    {
      kind: 'text',
      text: 'Every item in a cart can answer two questions: what goes on the bill, and what it costs. That is our interface. Money is stored as a whole number of paise, never as rupees with decimals, so ₹90 is `9000`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Dish.java',
      caption: 'Anything that can go in the cart.',
      code: `public interface Dish {
    String getDescription();

    long getPricePaise();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'dish.ts',
          code: `interface Dish {
  getDescription(): string;
  getPricePaise(): number;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Any class that implements `Dish` promises these two answers, and the cart relies on nothing else. The dosa is the simplest dish there is. A real app would load its name and price from the menu. Here they are fixed, so we can watch the add-ons.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MasalaDosa.java',
      caption: 'The plain dish: ₹90.',
      code: `public class MasalaDosa implements Dish {
    private static final long PRICE_PAISE = 9000; // ₹90

    @Override
    public String getDescription() {
        return "Masala dosa";
    }

    @Override
    public long getPricePaise() {
        return PRICE_PAISE;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'masalaDosa.ts',
          code: `class MasalaDosa implements Dish {
  private static readonly PRICE_PAISE = 9000; // ₹90

  getDescription(): string {
    return 'Masala dosa';
  }

  getPricePaise(): number {
    return MasalaDosa.PRICE_PAISE;
  }
}`,
        },
      ],
    },
    { kind: 'heading', text: 'The first idea: a subclass per combination' },
    {
      kind: 'text',
      text: 'A plain dosa answers both questions on its own. Now Priya taps Extra butter. Two things change: the bill gets “, extra butter”, and the price goes up by ₹20. The natural first move is [inheritance](lesson:inheritance): a dosa that is also buttered.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MasalaDosaWithButter.java',
      caption: 'The first attempt: a subclass for one add-on.',
      code: `public class MasalaDosaWithButter extends MasalaDosa {
    private static final long BUTTER_PAISE = 2000; // ₹20

    @Override
    public String getDescription() {
        return super.getDescription() + ", extra butter";
    }

    @Override
    public long getPricePaise() {
        return super.getPricePaise() + BUTTER_PAISE;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'masalaDosaWithButter.ts',
          code: `class MasalaDosaWithButter extends MasalaDosa {
  private static readonly BUTTER_PAISE = 2000; // ₹20

  getDescription(): string {
    return super.getDescription() + ', extra butter';
  }

  getPricePaise(): number {
    return super.getPricePaise() + MasalaDosaWithButter.BUTTER_PAISE;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`super.getDescription()` asks the parent, `MasalaDosa`, for its answer, and the subclass adds its own part. For one add-on, that works.\n\nNow add cheese. You need `MasalaDosaWithCheese`, and also `MasalaDosaWithButterAndCheese`, because a class can extend only one parent. Every new add-on doubles the count, since each existing class needs a version with it and one without.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One subclass for every combination of add-ons',
        width: 800,
        height: 400,
        nodes: [xDosa, xButter, xCheese, xBoth],
        edges: [
          { id: 'butter-dosa', from: 'butter', to: 'dosa', relation: 'inherits', hidden: true },
          { id: 'cheese-dosa', from: 'cheese', to: 'dosa', relation: 'inherits', hidden: true },
          { id: 'both-dosa', from: 'both', to: 'dosa', relation: 'inherits', hidden: true },
        ],
        steps: [
          {
            title: 'One dish, one class',
            caption: 'The plain dosa knows its own answers: “Masala dosa” and 9000 paise. Now watch what each new add-on costs in classes.',
            focus: ['dosa'],
          },
          {
            title: 'Butter: a subclass',
            caption: '`MasalaDosaWithButter` extends `MasalaDosa` (solid line, hollow triangle). It asks `super` for the dosa’s answers and adds “, extra butter” and ₹20.',
            show: ['butter', 'butter-dosa'],
            focus: ['butter', 'dosa'],
            activeEdges: ['butter-dosa'],
          },
          {
            title: 'Cheese: another subclass',
            caption: '`MasalaDosaWithCheese` does the same with “, cheese” and ₹30. So far, one class per add-on.',
            show: ['cheese', 'cheese-dosa'],
            focus: ['cheese', 'dosa'],
            activeEdges: ['cheese-dosa'],
          },
          {
            title: 'Both: a third class',
            caption: 'Priya wants butter and cheese. A class can extend only one parent, so `MasalaDosaWithButterAndCheese` extends the dosa and copies the code of both add-ons.',
            show: ['both', 'both-dosa'],
            focus: ['both', 'dosa', 'butter', 'cheese'],
            activeEdges: ['both-dosa'],
            nodeState: { both: { tone: 'warn', badge: 'copied code' } },
            inspect: [
              {
                label: 'Its getPricePaise',
                content: 'return super.getPricePaise()\n        + BUTTER_PAISE + CHEESE_PAISE;',
                language: 'java',
              },
            ],
          },
          {
            title: 'Butter goes up to ₹25',
            caption: 'The restaurant raises the price of butter. Two classes keep their own copy of `BUTTER_PAISE`, and both must be edited. Miss one, and the same add-on has two prices.',
            focus: ['butter', 'both'],
            nodeState: {
              butter: { tone: 'error', badge: 'edit ₹20 → ₹25' },
              both: { tone: 'error', badge: 'edit ₹20 → ₹25' },
            },
          },
          {
            title: 'Following Priya’s taps',
            caption: 'The app learns the add-ons only when Priya taps, so it needs code that picks one of the four classes. Every new add-on makes this picker longer.',
            focus: ['dosa', 'butter', 'cheese', 'both'],
            activeEdges: ['butter-dosa', 'cheese-dosa', 'both-dosa'],
            inspect: [
              {
                label: 'Picking a class from the taps',
                content: 'Dish dish;\nif (butter && cheese) {\n    dish = new MasalaDosaWithButterAndCheese();\n} else if (butter) {\n    dish = new MasalaDosaWithButter();\n} else if (cheese) {\n    dish = new MasalaDosaWithCheese();\n} else {\n    dish = new MasalaDosa();\n}',
                language: 'java',
              },
            ],
          },
          {
            title: 'Paneer doubles it again',
            caption: 'A third add-on means every class here needs a version with paneer: eight classes for one dosa, and 80 for a menu of ten dosas. The count doubles with every add-on.',
            focus: ['dosa', 'butter', 'cheese', 'both'],
            activeEdges: ['butter-dosa', 'cheese-dosa', 'both-dosa'],
            nodeState: { dosa: { tone: 'warn', badge: '×2 per add-on' } },
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Classes needed for one dish, with a subclass per combination of add-ons.',
      columns: ['Add-ons on the menu', 'Classes for one dish', 'Example'],
      rows: [
        ['1 (extra butter)', '2', '`MasalaDosa`, `MasalaDosaWithButter`'],
        ['2 (+ cheese)', '4', '… plus `MasalaDosaWithCheese`, `MasalaDosaWithButterAndCheese`'],
        ['3 (+ paneer)', '8', 'Every earlier class, with and without paneer'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**The count explodes.** With *n* add-ons you need 2 to the power *n* classes for one dish. A menu with ten dosas and three add-ons needs 80.',
        '**Code is copied.** `MasalaDosaWithButterAndCheese` repeats the logic of both of its one-add-on siblings. When butter goes up to ₹25, you edit every class with butter in its name.',
        '**The choice is fixed when you compile.** Priya picks add-ons while she orders. To follow her taps, the app needs a `switch` that picks one of the four classes, and it grows with every add-on.',
      ],
    },
    {
      kind: 'text',
      text: '**Subclasses multiply with every add-on. We want add-ons that simply add up.**',
    },
    { kind: 'heading', text: 'Wrap it instead' },
    {
      kind: 'text',
      text: 'Look at what extra butter really does. It does not care which dish it is on. It asks whatever is inside for its name and price, and adds its own. So make butter a separate object that *holds* a dish, and *is* a dish itself. Then cheese can hold the buttered dosa as easily as a plain one. Read `new Cheese(dish)` as “this dish, with cheese”.\n\nThis idea has a name: the **Decorator** pattern. A decorator wraps an object that has the same interface as itself, and adds something before or after passing each call on.\n\nRefactoring.Guru puts it this way: Decorator lets you attach new behaviors to an object by placing it inside wrapper objects that contain those behaviors. The pattern is also called **Wrapper**.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A phone with a cover and a screen guard',
      text: 'Kabir’s new phone goes into a back cover, and then gets a screen guard on top. He still uses it exactly like a phone: same screen, same buttons, same calls. When he taps, the tap lands on the screen guard and passes through to the glass underneath. Each layer adds one thing, grip or scratch protection. The layers stack, and he can peel one off without changing the phone.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Component', meaning: 'The interface shared by the real object and every wrapper. Here: `Dish`.' },
        { term: 'Concrete component', meaning: 'The real object at the center, like the phone itself. Here: `MasalaDosa`.' },
        { term: 'Decorator', meaning: 'An object that implements the component interface, holds another component, and adds something around the calls it passes on, like the cover. Here: `ExtraButter` and `Cheese`.' },
        { term: 'Wrapped object', meaning: 'The object a decorator holds, in its `inner` field: the concrete component or another decorator. Some books call it the **wrappee**.' },
        { term: 'Forwarding', meaning: 'Passing a call on to the wrapped object, like a tap passing through the screen guard. Also called delegation.' },
      ],
    },
    {
      kind: 'text',
      text: '**A decorator is the same kind of thing as what it wraps. That one fact is what lets layers stack.**',
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'The whole trick is in one class that has two lines to the same interface. Step through and watch for it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Decorators are dishes that hold a dish',
        width: 800,
        height: 520,
        nodes: [cDish, cDosa, cBase, cButter, cCheese],
        edges: [
          { id: 'dosa-dish', from: 'dosa', to: 'dish', relation: 'implements', hidden: true },
          { id: 'base-dish', from: 'base', to: 'dish', relation: 'implements', hidden: true },
          { id: 'base-has', from: 'base', to: 'dish', relation: 'association', toLabel: '1', curve: 60, hidden: true },
          { id: 'butter-base', from: 'butter', to: 'base', relation: 'inherits', hidden: true },
          { id: 'cheese-base', from: 'cheese', to: 'base', relation: 'inherits', hidden: true },
        ],
        steps: [
          {
            title: 'The component interface',
            caption: '`Dish` promises two answers: a description for the bill and a price in paise. Everything that follows is a `Dish`.',
            focus: ['dish'],
          },
          {
            title: 'The real dish',
            caption: '`MasalaDosa` implements the interface (dashed line, hollow triangle). It knows its own name and price, and nothing about add-ons.',
            show: ['dosa', 'dosa-dish'],
            focus: ['dosa', 'dish'],
            activeEdges: ['dosa-dish'],
          },
          {
            title: 'The base decorator is a Dish',
            caption: '`DishDecorator` also implements `Dish`. So a decorator can go anywhere a dish can go, including inside another decorator. Its name is in italics because the class is abstract.',
            show: ['base', 'base-dish'],
            focus: ['base', 'dish'],
            activeEdges: ['base-dish'],
          },
          {
            title: '... and it holds a Dish',
            caption: 'The curved line is an association: each decorator holds exactly one `Dish`, in its `inner` field. The field’s type is the interface, so the dish inside can be the dosa or another add-on.',
            show: ['base-has'],
            focus: ['base', 'dish'],
            activeEdges: ['base-dish', 'base-has'],
          },
          {
            title: 'One class per add-on: butter',
            caption: '`ExtraButter` inherits from the base decorator (solid line, hollow triangle). It overrides both methods to add “, extra butter” and ₹20 to whatever the dish inside says.',
            show: ['butter', 'butter-base'],
            focus: ['butter', 'base'],
            activeEdges: ['butter-base'],
          },
          {
            title: 'One class per add-on: cheese',
            caption: '`Cheese` does the same with ₹30. It knows nothing about butter, and butter knows nothing about it.',
            show: ['cheese', 'cheese-base'],
            focus: ['cheese', 'base'],
            activeEdges: ['cheese-base'],
          },
          {
            title: 'Add-ons add up instead of multiplying',
            caption: 'Each add-on is one class, and any combination is built while the app runs, by wrapping. A third add-on means a third decorator class, not eight classes per dish.',
            focus: ['dish', 'dosa', 'base', 'butter', 'cheese'],
            activeEdges: ['dosa-dish', 'base-dish', 'base-has', 'butter-base', 'cheese-base'],
            inspect: [
              {
                label: 'Classes needed for one dish',
                content: 'add-ons   subclass per combination   decorators\n   1                 2                      1\n   2                 4                      2\n   3                 8                      3',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '`DishDecorator` points to `Dish` twice: once because it *is* a dish, once because it *holds* one. **Is a dish, has a dish: that is the whole pattern.**',
    },
    { kind: 'heading', text: 'Building it, one piece at a time' },
    {
      kind: 'text',
      text: 'We start with the base decorator, because both add-ons build on it. It stores the dish inside and passes both calls straight through. On its own it adds nothing. Its job is to hold that forwarding code once, so each add-on writes only the part it changes.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DishDecorator.java',
      caption: 'The base decorator: a Dish that forwards to a Dish.',
      code: `public abstract class DishDecorator implements Dish {
    private final Dish inner;

    protected DishDecorator(Dish inner) {
        this.inner = inner;
    }

    @Override
    public String getDescription() {
        return inner.getDescription();
    }

    @Override
    public long getPricePaise() {
        return inner.getPricePaise();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'dishDecorator.ts',
          code: `abstract class DishDecorator implements Dish {
  private readonly inner: Dish;

  protected constructor(inner: Dish) {
    this.inner = inner;
  }

  getDescription(): string {
    return this.inner.getDescription();
  }

  getPricePaise(): number {
    return this.inner.getPricePaise();
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice two things. The constructor accepts any `Dish`, so the dish inside can be the dosa or another add-on. And the field is private, so an add-on reaches the dish inside only through `super`, and cannot skip the forwarding by accident.\n\nNow extra butter. Put it next to `MasalaDosaWithButter` from the first attempt. The method bodies are the same. Only the parent changed, from `MasalaDosa` to `DishDecorator`, and that lets butter wrap *any* dish.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ExtraButter.java',
      caption: 'An add-on: ask the dish inside, then add your part.',
      code: `public class ExtraButter extends DishDecorator {
    private static final long BUTTER_PAISE = 2000; // ₹20

    public ExtraButter(Dish inner) {
        super(inner);
    }

    @Override
    public String getDescription() {
        return super.getDescription() + ", extra butter";
    }

    @Override
    public long getPricePaise() {
        return super.getPricePaise() + BUTTER_PAISE;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'extraButter.ts',
          code: `class ExtraButter extends DishDecorator {
  private static readonly BUTTER_PAISE = 2000; // ₹20

  constructor(inner: Dish) {
    super(inner);
  }

  getDescription(): string {
    return super.getDescription() + ', extra butter';
  }

  getPricePaise(): number {
    return super.getPricePaise() + ExtraButter.BUTTER_PAISE;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Read `getPricePaise` slowly. `super.getPricePaise()` runs the base decorator’s version, which asks the dish inside for its price. Only when that answer comes back does butter add its 2000 paise. Butter never learns what it is wrapped around. It only knows it holds a `Dish`.\n\nCheese has exactly the same shape, with its own words and its own price.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Cheese.java',
      caption: 'A second add-on. It knows nothing about butter.',
      code: `public class Cheese extends DishDecorator {
    private static final long CHEESE_PAISE = 3000; // ₹30

    public Cheese(Dish inner) {
        super(inner);
    }

    @Override
    public String getDescription() {
        return super.getDescription() + ", cheese";
    }

    @Override
    public long getPricePaise() {
        return super.getPricePaise() + CHEESE_PAISE;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cheese.ts',
          code: `class Cheese extends DishDecorator {
  private static readonly CHEESE_PAISE = 3000; // ₹30

  constructor(inner: Dish) {
    super(inner);
  }

  getDescription(): string {
    return super.getDescription() + ', cheese';
  }

  getPricePaise(): number {
    return super.getPricePaise() + Cheese.CHEESE_PAISE;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now Priya’s order. We start with the plain dosa and wrap it once for each tap. The variable `dish` is typed as the interface, so it can hold the plain dosa or any layer around it. We print the bill line after every tap. Every price on this menu is a whole number of rupees, so dividing the paise by 100 gives the exact rupee amount.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Each tap wraps the order in one more layer.',
      code: `Dish dish = new MasalaDosa();
System.out.println(dish.getDescription() + ": ₹" + dish.getPricePaise() / 100);

dish = new ExtraButter(dish); // Priya taps Extra butter
System.out.println(dish.getDescription() + ": ₹" + dish.getPricePaise() / 100);

dish = new Cheese(dish); // then Cheese
System.out.println(dish.getDescription() + ": ₹" + dish.getPricePaise() / 100);

// Masala dosa: ₹90
// Masala dosa, extra butter: ₹110
// Masala dosa, extra butter, cheese: ₹140`,
      alternatives: [
        {
          language: 'ts',
          code: `let dish: Dish = new MasalaDosa();
console.log(\`\${dish.getDescription()}: ₹\${dish.getPricePaise() / 100}\`);

dish = new ExtraButter(dish); // Priya taps Extra butter
console.log(\`\${dish.getDescription()}: ₹\${dish.getPricePaise() / 100}\`);

dish = new Cheese(dish); // then Cheese
console.log(\`\${dish.getDescription()}: ₹\${dish.getPricePaise() / 100}\`);

// Masala dosa: ₹90
// Masala dosa, extra butter: ₹110
// Masala dosa, extra butter, cheese: ₹140`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The bill line grew with each tap: ₹90, ₹110, ₹140. The line to stare at is `dish = new ExtraButter(dish)`. The right side runs first, building a butter layer around the current dish. Only then does the variable move to the new, outer layer.\n\nNobody wrote `MasalaDosaWithButterAndCheese`. That combination exists only as three objects, one inside the next. Here are the three taps again.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building Priya’s dosa, one tap at a time',
        width: 800,
        height: 380,
        nodes: [bCode, { ...rCheese, hidden: true }, { ...rButter, hidden: true }, { ...rDosa, hidden: true }],
        edges: [
          { id: 'c-dosa', from: 'code', to: 'dosa', hidden: true },
          { id: 'c-butter', from: 'code', to: 'butter', hidden: true },
          { id: 'c-cheese', from: 'code', to: 'cheese', hidden: true },
          { id: 'butter-dosa', from: 'butter', to: 'dosa', hidden: true },
          { id: 'cheese-butter', from: 'cheese', to: 'butter', hidden: true },
        ],
        steps: [
          {
            title: 'A plain masala dosa',
            caption: 'Your code runs `new MasalaDosa()` and stores it in `dish`. The line from your code is that variable. The bill line reads ₹90.',
            show: ['dosa', 'c-dosa'],
            focus: ['code', 'dosa'],
            activeEdges: ['c-dosa'],
            inspect: [
              { label: 'References', content: 'dish -> dosa', language: 'text' },
              { label: 'Console', content: 'Masala dosa: ₹90', language: 'text' },
            ],
          },
          {
            title: 'Priya taps Extra butter',
            caption: 'The right side of `dish = new ExtraButter(dish)` runs first. It creates a butter object and hands it the current dish, the dosa, to keep in its `inner` field. The variable still points at the dosa.',
            show: ['butter', 'butter-dosa'],
            focus: ['butter', 'dosa'],
            activeEdges: ['butter-dosa'],
            inspect: [{ label: 'References', content: 'dish         -> dosa\nbutter.inner -> dosa', language: 'text' }],
          },
          {
            title: 'The variable moves out a layer',
            caption: 'Now the assignment happens: `dish` points at the butter. Your code can no longer reach the dosa directly, only through the butter. The bill line reads ₹110.',
            hide: ['c-dosa'],
            show: ['c-butter'],
            focus: ['code', 'butter', 'dosa'],
            activeEdges: ['c-butter', 'butter-dosa'],
            inspect: [
              { label: 'References', content: 'dish         -> butter\nbutter.inner -> dosa', language: 'text' },
              { label: 'Console', content: 'Masala dosa, extra butter: ₹110', language: 'text' },
            ],
          },
          {
            title: 'Priya taps Cheese',
            caption: '`new Cheese(dish)` wraps whatever `dish` holds now: the buttered dosa. Cheese does not know or care that there is a dosa further in.',
            show: ['cheese', 'cheese-butter'],
            focus: ['cheese', 'butter'],
            activeEdges: ['cheese-butter'],
            inspect: [{ label: 'References', content: 'dish         -> butter\ncheese.inner -> butter\nbutter.inner -> dosa', language: 'text' }],
          },
          {
            title: 'The variable moves out again',
            caption: '`dish` now points at the cheese, the outermost layer. The bill line reads ₹140.',
            hide: ['c-butter'],
            show: ['c-cheese'],
            focus: ['code', 'cheese'],
            activeEdges: ['c-cheese'],
            inspect: [
              { label: 'References', content: 'dish         -> cheese\ncheese.inner -> butter\nbutter.inner -> dosa', language: 'text' },
              { label: 'Console', content: 'Masala dosa, extra butter, cheese: ₹140', language: 'text' },
            ],
          },
          {
            title: 'Three objects, one Dish',
            caption: 'Your code holds one reference, typed `Dish`. It cannot tell whether that dish has no add-ons or ten. And no class for this particular combination exists anywhere.',
            focus: ['code', 'cheese', 'butter', 'dosa'],
            activeEdges: ['c-cheese', 'cheese-butter', 'butter-dosa'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Following one price through the layers' },
    {
      kind: 'text',
      text: 'The last line printed ₹140. Where did that number come from? Your code asked the outermost object one question, `getPricePaise()`. Step through how the question travels in, and how the answer grows on its way back out.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'getPricePaise goes all the way in, and the total grows on the way out',
        width: 800,
        height: 370,
        nodes: [pCode, rCheese, rButter, rDosa],
        edges: [
          { id: 'c-ch', from: 'code', to: 'cheese' },
          { id: 'ch-b', from: 'cheese', to: 'butter' },
          { id: 'b-d', from: 'butter', to: 'dosa' },
        ],
        steps: [
          {
            title: 'Your code asks for the price',
            caption: 'Your code calls `getPricePaise()` on what it knows only as a `Dish`. The call lands on the outermost layer, the cheese.',
            focus: ['code', 'cheese'],
            activeEdges: ['c-ch'],
            packets: [{ path: ['code', 'cheese'], label: 'getPricePaise()' }],
          },
          {
            title: 'Cheese asks first',
            caption: 'Cheese cannot add ₹30 to nothing. It first needs the price of the dish inside it, so it calls `getPricePaise()` on its `inner` dish, the butter layer.',
            focus: ['cheese', 'butter'],
            activeEdges: ['ch-b'],
            packets: [{ path: ['cheese', 'butter'], label: 'getPricePaise()' }],
          },
          {
            title: 'So does the butter',
            caption: 'Butter is in the same position. It asks the dish inside it: the dosa.',
            focus: ['butter', 'dosa'],
            activeEdges: ['b-d'],
            packets: [{ path: ['butter', 'dosa'], label: 'getPricePaise()' }],
          },
          {
            title: 'The dosa answers',
            caption: 'The dosa holds no other dish. It returns its own price, 9000 paise.',
            focus: ['butter', 'dosa'],
            activeEdges: ['b-d'],
            packets: [{ path: ['dosa', 'butter'], label: '9000', tone: 'response' }],
          },
          {
            title: 'Butter adds its share',
            caption: 'Now butter does its one job: it adds its 2000 paise to the answer it got.',
            focus: ['butter'],
            nodeState: { butter: { tone: 'busy', badge: 'adds ₹20' } },
            inspect: [{ label: 'Inside getPricePaise', content: '9000 + 2000 = 11000', language: 'text' }],
          },
          {
            title: 'Butter answers the cheese',
            caption: 'Butter returns 11000 to its caller. It does not know the caller is a cheese layer.',
            focus: ['cheese', 'butter'],
            activeEdges: ['ch-b'],
            packets: [{ path: ['butter', 'cheese'], label: '11000', tone: 'response' }],
          },
          {
            title: 'Cheese adds its share',
            caption: 'Cheese adds its 3000 paise.',
            focus: ['cheese'],
            nodeState: { cheese: { tone: 'busy', badge: 'adds ₹30' } },
            inspect: [{ label: 'Inside getPricePaise', content: '11000 + 3000 = 14000', language: 'text' }],
          },
          {
            title: 'Your code gets the total',
            caption: 'Cheese returns 14000 paise, which is ₹140. From your code’s side, it asked one `Dish` one question. The description took the same path, each layer adding its words on the way out.',
            focus: ['code', 'cheese'],
            activeEdges: ['c-ch'],
            packets: [{ path: ['cheese', 'code'], label: '14000', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Masala dosa, extra butter, cheese: ₹140', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The dosa answered first, and the outermost layer added its part last. Every layer here worked on the way back out, after the inner call returned. A decorator can just as well work on the way in. Java’s `CipherOutputStream` runs data through its cipher first, usually to encrypt it, then writes the result to the stream it wraps.\n\n**One question goes in through every layer. The answer grows on its way back out.**',
    },
    { kind: 'heading', text: 'Choosing the layers at run time' },
    {
      kind: 'text',
      text: 'Priya’s toggles are just settings that the app reads while it runs. Here is how the cart code might use them. Her colleague Arjun orders the same dosa, with cheese only. The variable starts as the plain dosa and is replaced by a wrapper around itself for each toggle that is on.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Wrapping only what the customer picked.',
      code: `boolean extraButter = false;
boolean cheese = true;

Dish dish = new MasalaDosa();
if (extraButter) {
    dish = new ExtraButter(dish);
}
if (cheese) {
    dish = new Cheese(dish);
}
System.out.println(dish.getDescription() + ": ₹" + dish.getPricePaise() / 100);
// Masala dosa, cheese: ₹120`,
      alternatives: [
        {
          language: 'ts',
          code: `const extraButter: boolean = false;
const cheese: boolean = true;

let dish: Dish = new MasalaDosa();
if (extraButter) {
  dish = new ExtraButter(dish);
}
if (cheese) {
  dish = new Cheese(dish);
}
console.log(\`\${dish.getDescription()}: ₹\${dish.getPricePaise() / 100}\`);
// Masala dosa, cheese: ₹120`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Butter was off, so its `if` did nothing. Cheese was on, so the dosa got one layer, and Arjun’s bill shows ₹120. Two toggles give four possible orders, and no class exists for any particular one. A third add-on means one more `if` and one more decorator class.',
    },
    {
      kind: 'think',
      question: 'Priya could have tapped Cheese first and Extra butter second. Does the order of the layers matter?',
      answer: 'For these two, no: ₹20 + ₹30 is ₹50 in either order, and only the bill reads differently. Order matters as soon as a layer does more than add. Picture a “20% off dosas” offer written as a decorator. Wrap it around the plain dosa, and the add-ons stay full price: ₹72 + ₹20 + ₹30 = ₹122. Wrap it around everything, and the add-ons get the discount too: ₹112. Same layers, different bill.\n\nStreams have a famous case: compress first, then encrypt. Good encryption makes data look random, and random data has no patterns left to compress. When layers change the result, their order is part of the design.',
    },
    { kind: 'heading', text: 'Decorators in Java I/O' },
    {
      kind: 'text',
      text: 'The best-known decorators are in Java’s own `java.io` package. `InputStream` is the component: an abstract class rather than an interface, but the idea is the same. `FileInputStream` is a concrete component that reads bytes from a file. `FilterInputStream` is the base decorator. Its documentation says it "wraps some other input stream, which it uses as its basic source of data, possibly transforming the data along the way or providing additional functionality."\n\nIts subclasses are the concrete decorators. `BufferedInputStream` "adds functionality to another input stream-namely, the ability to buffer the input", which means it reads many bytes at once and hands them out one by one. `GZIPInputStream` decompresses GZIP data. `DataInputStream` reads Java values such as `int` from the bytes.',
    },
    {
      kind: 'text',
      text: 'This block is Java-specific, so it has no TypeScript tab. It reads a compressed file of numbers by stacking three decorators around a file stream, the same way Priya’s order stacked two add-ons around a dosa.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Three JDK decorators around one file stream.',
      code: `import java.io.BufferedInputStream;
import java.io.DataInputStream;
import java.io.FileInputStream;
import java.util.zip.GZIPInputStream;

try (DataInputStream in = new DataInputStream(
        new BufferedInputStream(
                new GZIPInputStream(
                        new FileInputStream("scores.bin.gz"))))) {
    int count = in.readInt();
    System.out.println(count + " scores in the file");
}`,
    },
    {
      kind: 'text',
      text: 'Read the nested `new` calls from the inside out, like the dosa. `FileInputStream` reads raw bytes from the file. `GZIPInputStream` decompresses them. `BufferedInputStream` reads ahead from the stream inside it, many bytes at a time, and hands them out from memory. `DataInputStream` turns four of those bytes into one `int`. Each layer is an `InputStream` holding an `InputStream`, just as each add-on is a `Dish` holding a `Dish`.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Refactoring.Guru lists more decorators in the JDK. Nearly every subclass of `InputStream`, `OutputStream`, `Reader` and `Writer` that takes an object of its own type in its constructor is one. So are the `Collections` methods `unmodifiableList`, `synchronizedList` and `checkedList` (and their siblings for sets and maps). Each returns a list that wraps yours and adds one behavior: refusing changes, locking around every call, or checking element types.',
    },
    { kind: 'heading', text: 'The costs' },
    {
      kind: 'list',
      items: [
        '**Many small objects.** Priya’s dosa is three objects. Debugging means stepping through each layer, and stack traces get longer.',
        '**Order can matter, and it is easy to get wrong.** The same layers in a different order can give a different result.',
        '**Identity is lost.** Once the dosa is wrapped, `dish instanceof MasalaDosa` is false, and any extra methods the dosa has are hidden behind the interface.',
        '**Removing a middle layer is awkward.** If Priya turns butter off but keeps cheese, the app cannot pull the butter layer out. It rebuilds the stack from the dosa up.',
        '**The interface must stay small.** Every decorator must provide every method of the component. A base decorator that forwards everything, like `DishDecorator` or `FilterInputStream`, keeps this manageable.',
      ],
    },
    { kind: 'heading', text: 'When to use a decorator, and when not' },
    {
      kind: 'list',
      items: [
        '**Use one** when optional features must be combined freely, and especially when the combination is chosen while the program runs.',
        '**Use one** for general-purpose extras around an existing interface: buffering, compression, logging, timing, retries, caching.',
        '**Use one** when you cannot subclass the class you want to extend, for example because it is `final`. Wrapping needs only its interface.',
        '**Skip it** when there is one fixed feature that every object needs. Put it in the class itself.',
        '**Skip it** when the interface is large and changes often. Every decorator would have to keep up.',
      ],
    },
    {
      kind: 'think',
      question: '`ExtraButter` and `Cheese` differ only in a name and a price. Does each add-on really need its own class?',
      answer: 'Not here. One `AddOn` decorator that takes a name and a price in its constructor would cover both, and real menus usually store add-ons as data. Separate classes earn their place when each layer *behaves* differently: a “20% off” offer multiplies instead of adding, and in `java.io`, buffering, decompressing and reading numbers are different jobs. Use a class per decorator when the layers do different things, and data when they only hold different values.',
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'table',
      columns: ['Pattern', 'How it compares'],
      rows: [
        ['[Adapter](lesson:adapter)', 'Also wraps one object, but gives it a *different* interface. A decorator keeps the same interface.'],
        ['[Proxy](lesson:proxy)', 'Same structure, same interface. A proxy controls *access* to the real object (when it is created, who may call it). A decorator *adds behavior* and is usually stacked by the client.'],
        ['[Composite](lesson:composite)', 'A tree where a node can hold many children. A decorator is like a node with exactly one child that adds something.'],
        ['[Chain of Responsibility](lesson:chain-of-responsibility)', 'Also a line of wrappers, but any handler may stop the request. A decorator always passes the call on.'],
        ['[Strategy](lesson:strategy)', 'Changes the algorithm *inside* an object. A decorator adds layers *around* it.'],
      ],
    },
  ],
  takeaways: [
    'A **decorator** implements an interface and holds another object of the same interface. It adds its part before or after passing each call on.',
    'Because a decorator is the same type as what it wraps, decorators stack. One class per add-on replaces a subclass for every combination.',
    'A call travels in through every layer, and the answer comes back out through each one. When layers change the result, their order is part of the design.',
    'A base decorator that forwards every method keeps concrete decorators small, as `FilterInputStream` does for Java’s streams.',
    'The costs are many small objects, order mistakes and lost identity. Use decorators for optional features that combine freely, not for one fixed behavior.',
  ],
  explainIt:
    'Decorator adds behavior to an object by wrapping it in another object with the same interface. Picture a food app: a `Dish` interface has `getDescription` and `getPricePaise`, and `MasalaDosa` implements it at ₹90. An abstract `DishDecorator` both implements `Dish` and holds one, and `ExtraButter` and `Cheese` extend it: each asks the dish inside for its answer, then adds its own name and price. Because every wrapper is still a `Dish`, I can stack add-ons in any combination while the app runs, instead of writing a subclass for every combination, which doubles with each new add-on. Order matters once a layer does more than add, such as a percentage discount. Java’s I/O streams, such as a `BufferedInputStream` wrapping a `FileInputStream`, are the classic real example.',
  references: [
    {
      title: 'Decorator',
      url: 'https://refactoring.guru/design-patterns/decorator',
      source: 'Refactoring.Guru',
      note: 'The pattern with diagrams, its pros and cons, and how it differs from Adapter, Proxy and Composite.',
    },
    {
      title: 'Decorator in Java',
      url: 'https://refactoring.guru/design-patterns/decorator/java/example',
      source: 'Refactoring.Guru',
      note: 'A second worked example, with encryption and compression decorators around a data source, plus a list of decorators in the JDK.',
    },
    {
      title: 'FilterInputStream (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/FilterInputStream.html',
      source: 'Oracle JDK documentation',
      note: 'The base decorator of Java’s input streams, with its list of subclasses.',
    },
    {
      title: 'BufferedInputStream (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/BufferedInputStream.html',
      source: 'Oracle JDK documentation',
      note: 'A concrete decorator that adds buffering to any input stream.',
    },
  ],
});
