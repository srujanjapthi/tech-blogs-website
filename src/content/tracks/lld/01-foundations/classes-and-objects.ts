import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: one class, many objects ---------- */

const code: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the main method',
  kind: 'generic',
  x: 100,
  y: 230,
  w: 150,
  info: 'The code that uses the class: here, the `main` method of a small program. It creates objects and calls their methods.',
};

const menuItemClass: DiagramNode = {
  id: 'cls',
  label: 'MenuItem',
  kind: 'class',
  x: 400,
  y: 110,
  members: ['name', 'pricePaise', 'available', '---', 'priceFor(quantity)', 'markSoldOut()', 'isAvailable()', 'static formatPaise(paise)'],
  info: 'The **class**: the shape every menu line follows. It lists what each dish has (three fields) and can do (its methods), but holds no dish data itself. The underlined method is static: it belongs to the class, not to any one dish.',
};

const dosaObject: DiagramNode = {
  id: 'dosa',
  label: 'dosa: MenuItem',
  kind: 'object',
  x: 300,
  y: 345,
  w: 175,
  hidden: true,
  info: 'An **object** of class `MenuItem`, made with `new`: one filled-in line of the menu. The label reads "variable name: class name". It has its own copy of every field.',
};

const coffeeObject: DiagramNode = {
  id: 'coffee',
  label: 'coffee: MenuItem',
  kind: 'object',
  x: 560,
  y: 345,
  w: 175,
  hidden: true,
  info: 'A second object of the same class. Its fields are separate from the dosa’s, so changing one never changes the other.',
};

/* ---------- Diagram 2: two variables, one object ---------- */

const varDosa: DiagramNode = {
  id: 'v-dosa',
  label: 'dosa',
  sublabel: 'variable',
  kind: 'generic',
  x: 120,
  y: 90,
  w: 140,
  info: 'A variable. It does not contain the object. It contains a **reference**: the information needed to find the object in memory.',
};

const varSpecial: DiagramNode = {
  id: 'v-special',
  label: 'special',
  sublabel: 'variable',
  kind: 'generic',
  x: 120,
  y: 200,
  w: 140,
  hidden: true,
  info: 'The chalkboard special. `MenuItem special = dosa;` copied the reference stored in `dosa`, so both variables lead to the same object.',
};

const varOther: DiagramNode = {
  id: 'v-other',
  label: 'other',
  sublabel: 'variable',
  kind: 'generic',
  x: 120,
  y: 310,
  w: 140,
  hidden: true,
  info: 'A third variable, holding a reference to a brand-new object made with `new`.',
};

const objOne: DiagramNode = {
  id: 'obj-1',
  label: 'MenuItem object',
  sublabel: 'Masala Dosa, 9000',
  kind: 'object',
  x: 520,
  y: 145,
  w: 180,
  info: 'The one object that `dosa` and `special` both refer to. There is only one copy of its fields.',
};

const objTwo: DiagramNode = {
  id: 'obj-2',
  label: 'MenuItem object',
  sublabel: 'Masala Dosa, 9000',
  kind: 'object',
  x: 520,
  y: 310,
  w: 180,
  hidden: true,
  info: 'A separate object with the same field values. Same data, different object.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Lakshmi runs a small dosa place, and Arjun is putting her menu on his food app. Every dish has a name, a price and whether it is available today. When the milk runs out at 4 pm, Filter Coffee must show as sold out, right away.\n\nArjun’s first try keeps the menu in three arrays. The dish at position 1 is described by `names[1]`, `pricesPaise[1]` and `available[1]`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The menu spread across three arrays. Nothing ties a name to its price except the position.',
      code: `public class Main {
    public static void main(String[] args) {
        String[] names = {"Masala Dosa", "Filter Coffee", "Mango Lassi"};
        long[] pricesPaise = {9000, 4000, 6000};
        boolean[] available = {true, true, true};

        // The milk ran out: you must remember that coffee lives at position 1.
        available[1] = false;

        System.out.println(names[0] + " x 2 = " + pricesPaise[0] * 2 + " paise");
        // Masala Dosa x 2 = 18000 paise
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const names = ['Masala Dosa', 'Filter Coffee', 'Mango Lassi'];
const pricesPaise = [9000, 4000, 6000];
const available = [true, true, true];

// The milk ran out: you must remember that coffee lives at position 1.
available[1] = false;

console.log(\`\${names[0]} x 2 = \${pricesPaise[0] * 2} paise\`);
// Masala Dosa x 2 = 18000 paise`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** It works: two dosas cost 18000 paise, which is ₹180. But only the position holds a dish together. Nothing says that `names[1]` and `available[1]` are the same dish. You just have to remember.\n\nThen someone sorts `names` alphabetically, to make the menu look neat, and forgets the other two arrays. Filter Coffee now costs ₹90, Masala Dosa ₹60, and Mango Lassi shows as sold out. No error appears. The menu is simply wrong.\n\n**When only a position number ties data together, the data drifts apart.**',
    },
    { kind: 'heading', text: 'The menu card' },
    {
      kind: 'text',
      text: 'Think of the menu card at Lakshmi’s place. Every line has the same three things: a name, a price and whether it is available today. The *shape* of a line is the same for every dish. Only the values change: “Masala Dosa, ₹90” on one line, “Filter Coffee, ₹40, sold out” on another.\n\nIn code, that shared shape is a **class**, and each dish on the card is an **object** made from it. The class also says what you can do with any line, such as “price for two”. A dish’s name can never again drift away from its price.',
    },
    {
      kind: 'table',
      caption: 'Every part of the menu card has a partner in the code.',
      columns: ['On the menu card', 'In the code'],
      rows: [
        ['The layout every line follows', 'The **class** `MenuItem`'],
        ['One line: “Masala Dosa, ₹90, available”', 'One **object**, also called an **instance**'],
        ['The name, the price, the sold-out mark', '**Fields** (also called attributes): `name`, `pricePaise`, `available`'],
        ['Pricing a line for two, crossing it out', '**Methods**: `priceFor(2)`, `markSoldOut()`'],
        ['Writing a new line on the card', '`new` creates an object, and the **constructor** fills it in'],
        ['A rule for the whole card: how prices are written', 'A **static** member: it belongs to the class, not to one dish'],
      ],
    },
    {
      kind: 'text',
      text: '**A class is the shape of a menu line. An object is one line, filled in.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Class', meaning: 'A description of the fields and methods every object of one kind has. `MenuItem` is a class.' },
        { term: 'Object (instance)', meaning: 'One thing made from a class, with its own field values: one dish on the menu.' },
        { term: 'Field', meaning: 'A piece of data each object keeps, such as `name` or `pricePaise`. Also called an attribute.' },
        { term: 'Method', meaning: 'Something an object can do, written inside the class, such as `priceFor(2)` or `markSoldOut()`.' },
        { term: 'Constructor', meaning: 'The code that runs when `new` creates an object, to fill in its fields.' },
        { term: 'Reference', meaning: 'What a variable holds: a way to reach an object, not the object itself. Two variables can refer to one object.' },
        { term: 'Static member', meaning: 'A field or method that belongs to the class itself, with one copy shared by every object.' },
      ],
    },
    { kind: 'heading', text: 'Your first class' },
    {
      kind: 'text',
      text: 'Here is `MenuItem` as a class. Read it top to bottom: first the fields, then the constructor, then the methods.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuItem.java',
      caption: 'A class with three fields, a constructor and five methods.',
      code: `public class MenuItem {
    private final String name;
    private final long pricePaise;
    private boolean available = true;

    public MenuItem(String name, long pricePaise) {
        this.name = name;
        this.pricePaise = pricePaise;
    }

    public String getName() {
        return name;
    }

    public long getPricePaise() {
        return pricePaise;
    }

    public boolean isAvailable() {
        return available;
    }

    public void markSoldOut() {
        available = false;
    }

    public long priceFor(int quantity) {
        return pricePaise * quantity;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'menuItem.ts',
          code: `class MenuItem {
  private readonly name: string;
  private readonly pricePaise: number;
  private available = true;

  constructor(name: string, pricePaise: number) {
    this.name = name;
    this.pricePaise = pricePaise;
  }

  getName(): string {
    return this.name;
  }

  getPricePaise(): number {
    return this.pricePaise;
  }

  isAvailable(): boolean {
    return this.available;
  }

  markSoldOut(): void {
    this.available = false;
  }

  priceFor(quantity: number): number {
    return this.pricePaise * quantity;
  }
}`,
        },
      ],
    },
    {
      kind: 'list',
      items: [
        '**Fields.** Each `MenuItem` object will have its own `name`, `pricePaise` and `available`. A field can start with a value, as `available = true` does.',
        '**`private`** means only code inside this class can use the field. Other code must go through the methods. [Encapsulation](lesson:encapsulation) explains why this matters so much.',
        '**`final`** in Java, or **`readonly`** in TypeScript, means the field is set once, when the object is created, and never changes. A dish’s name and price stay fixed here. Its availability can change, so it is not final.',
        '**The constructor** has the same name as the class in Java, and is called `constructor` in TypeScript. It has no return type. It runs once per new object and fills in the fields.',
        '**Methods** are functions that work on the object’s own fields. `priceFor(2)` multiplies this dish’s price by 2. A method whose return type is `void` returns nothing.',
      ],
    },
    {
      kind: 'text',
      text: 'One word needs a closer look: **`this`**. Inside a constructor or method, `this` means "the object this code is running for". In the constructor, `this.name = name` copies the parameter `name` into the new object’s field `name`. Without `this.`, both names would mean the parameter.\n\nJava lets you leave out `this.` when nothing else has the same name, as in `return name;`. TypeScript always needs it.',
    },
    { kind: 'heading', text: 'Why the price is 9000, not 90.00' },
    {
      kind: 'text',
      text: 'A masala dosa costs ₹90, yet the code stores `9000`. Prices are kept in **paise**, as whole numbers. 100 paise make ₹1, so ₹90 is 9000, and the same dosa with 5% GST, ₹94.50, is 9450.\n\nWhy not store 90.00? Computers keep numbers with a decimal point in a format called binary floating point. It cannot hold an amount like 0.10 exactly, so tiny errors creep into sums. Watch ten paise plus twenty paise.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The same sum in rupees with decimals, and in whole paise.',
      code: `public class Main {
    public static void main(String[] args) {
        double rupees = 0.10 + 0.20;  // ₹0.10 + ₹0.20, with decimals
        long paise = 10 + 20;         // the same amounts in paise
        System.out.println(rupees);   // 0.30000000000000004
        System.out.println(paise);    // 30
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const rupees = 0.1 + 0.2; // ₹0.10 + ₹0.20, with decimals
const paise = 10 + 20; // the same amounts in paise
console.log(rupees); // 0.30000000000000004
console.log(paise); // 30`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** With decimals, the sum came out as 0.30000000000000004 rupees, not 0.30. Add up thousands of orders and round the result, and a total can end up a paisa off. Whole paise add up exactly.\n\nIn Java the type is `long`, because an `int` counting paise tops out at about ₹2.1 crore. In TypeScript, `number` holds whole numbers exactly up to about 9 quadrillion, which is about ₹90 lakh crore in paise.\n\n**Store money as whole paise. Turn it into rupees only when a person needs to read it.**',
    },
    { kind: 'heading', text: 'Creating objects with new' },
    {
      kind: 'text',
      text: 'A class on its own is only the shape of a line. To get a real dish, you create an object with **`new`**: `new MenuItem("Masala Dosa", 9000)`. That sets aside memory for a new object, runs the constructor to fill in its fields, and gives back a reference to it. Here is Arjun’s code adding two dishes.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One class, two objects',
        width: 800,
        height: 410,
        nodes: [code, menuItemClass, dosaObject, coffeeObject],
        edges: [
          { id: 'dosa-cls', from: 'dosa', to: 'cls', label: 'instance of', dashed: true, hidden: true },
          { id: 'coffee-cls', from: 'coffee', to: 'cls', dashed: true, hidden: true },
          { id: 'code-dosa', from: 'code', to: 'dosa', hidden: true },
          { id: 'code-coffee', from: 'code', to: 'coffee', hidden: true },
          { id: 'code-cls', from: 'code', to: 'cls' },
        ],
        steps: [
          {
            title: 'The class is a description',
            caption: 'The class says every menu item has a name, a price and an availability flag, and lists what it can do. It is the layout of a menu line. No dish exists yet, so there is no dish data anywhere.',
            focus: ['cls'],
          },
          {
            title: 'new asks for an object',
            caption: 'Your code runs `new MenuItem("Masala Dosa", 9000)`. Java (or JavaScript, for TypeScript code) sets aside memory for one new object with room for each field.',
            focus: ['code', 'cls'],
            activeEdges: ['code-cls'],
            packets: [{ path: ['code', 'cls'], label: 'new MenuItem(…)' }],
          },
          {
            title: 'The constructor fills in the fields',
            caption: 'The constructor runs for the new object. `this.name = name` stores "Masala Dosa", and `this.pricePaise = pricePaise` stores 9000. The field `available` already starts as `true`.',
            show: ['dosa', 'dosa-cls'],
            focus: ['cls', 'dosa'],
            activeEdges: ['dosa-cls'],
            nodeState: { dosa: { tone: 'ok', badge: 'new object' } },
            inspect: [{ label: 'dosa: fields', content: 'name       = "Masala Dosa"\npricePaise = 9000\navailable  = true', language: 'text' }],
          },
          {
            title: 'The variable holds a reference',
            caption: '`new` gives back a reference to the object, and `MenuItem dosa = …` stores it in the variable `dosa`. The arrow is that reference.',
            show: ['code-dosa'],
            focus: ['code', 'dosa'],
            activeEdges: ['code-dosa'],
            packets: [{ path: ['dosa', 'code'], label: 'reference', tone: 'response' }],
            inspect: [{ label: 'Variables in main', content: 'dosa  ->  the MenuItem object "Masala Dosa"', language: 'text' }],
          },
          {
            title: 'A second object, its own fields',
            caption: '`new MenuItem("Filter Coffee", 4000)` creates a second object from the same class: a second line on the menu. It gets its own copy of every field.',
            show: ['coffee', 'coffee-cls', 'code-coffee'],
            focus: ['code', 'cls', 'coffee'],
            activeEdges: ['code-coffee', 'coffee-cls'],
            nodeState: { coffee: { tone: 'ok', badge: 'new object' } },
            inspect: [
              { label: 'dosa: fields', content: 'name       = "Masala Dosa"\npricePaise = 9000\navailable  = true', language: 'text' },
              { label: 'coffee: fields', content: 'name       = "Filter Coffee"\npricePaise = 4000\navailable  = true', language: 'text' },
            ],
          },
          {
            title: 'Calling a method on one object',
            caption: 'A customer wants two dosas, so your code calls `dosa.priceFor(2)`. While the method runs, `this` means the dosa, so `this.pricePaise` is 9000.',
            focus: ['code', 'dosa'],
            activeEdges: ['code-dosa'],
            packets: [{ path: ['code', 'dosa'], label: 'priceFor(2)' }],
            inspect: [{ label: 'Inside priceFor', content: 'this       = dosa\nquantity   = 2\nreturns this.pricePaise * quantity = 9000 * 2', language: 'text' }],
          },
          {
            title: 'The method returns a value',
            caption: 'The method returns 18000: two dosas, ₹180, in paise. Nothing inside the object changed, because `priceFor` only reads fields.',
            focus: ['code', 'dosa'],
            activeEdges: ['code-dosa'],
            packets: [{ path: ['dosa', 'code'], label: '18000', tone: 'response' }],
          },
          {
            title: 'Changing one object leaves the other alone',
            caption: 'The milk runs out. `coffee.markSoldOut()` sets `available` to `false` on the coffee only. The two objects share a class, not their data.',
            focus: ['code', 'coffee'],
            activeEdges: ['code-coffee'],
            nodeState: { coffee: { tone: 'warn', badge: 'sold out' } },
            packets: [{ path: ['code', 'coffee'], label: 'markSoldOut()' }],
            inspect: [
              { label: 'dosa: fields', content: 'name       = "Masala Dosa"\npricePaise = 9000\navailable  = true', language: 'text' },
              { label: 'coffee: fields', content: 'name       = "Filter Coffee"\npricePaise = 4000\navailable  = false', language: 'text' },
            ],
          },
          {
            title: 'A static method belongs to the class',
            caption: 'The underlined method is **static**. You call it on the class name, `MenuItem.formatPaise(18000)`, with no dish involved. It has no `this`, so it can only use its parameters.',
            focus: ['code', 'cls'],
            activeEdges: ['code-cls'],
            nodeState: { coffee: { tone: 'warn', badge: 'sold out' } },
            packets: [{ path: ['code', 'cls'], label: 'formatPaise(18000)' }],
          },
          {
            title: 'The class answers',
            caption: 'The static method turns 18000 paise into the text "₹180.00" and returns it; its code comes later in the lesson. One class gave us two dishes, each with its own fields, plus a helper that needs no dish at all.',
            focus: ['code', 'cls', 'dosa', 'coffee'],
            activeEdges: ['code-cls'],
            nodeState: { coffee: { tone: 'warn', badge: 'sold out' } },
            packets: [{ path: ['cls', 'code'], label: '"₹180.00"', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Here is the same sequence as code. A method is called with a dot: `object.method(arguments)`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Creating two objects and calling their methods.',
      code: `public class Main {
    public static void main(String[] args) {
        MenuItem dosa = new MenuItem("Masala Dosa", 9000);
        MenuItem coffee = new MenuItem("Filter Coffee", 4000);

        System.out.println(dosa.getName());        // Masala Dosa
        System.out.println(dosa.priceFor(2));      // 18000

        coffee.markSoldOut();
        System.out.println(coffee.isAvailable());  // false
        System.out.println(dosa.isAvailable());    // true
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const dosa = new MenuItem('Masala Dosa', 9000);
const coffee = new MenuItem('Filter Coffee', 4000);

console.log(dosa.getName()); // Masala Dosa
console.log(dosa.priceFor(2)); // 18000

coffee.markSoldOut();
console.log(coffee.isAvailable()); // false
console.log(dosa.isAvailable()); // true`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Two objects came from one class. `dosa.priceFor(2)` used the dosa’s own price. `coffee.markSoldOut()` changed only the coffee, so the dosa is still available.\n\n**One class, many objects, and each object keeps its own fields.**',
    },
    { kind: 'heading', text: 'A variable holds a reference, not the object' },
    {
      kind: 'text',
      text: 'This idea surprises almost everyone at first. A variable of a class type does not contain the object. It contains a **reference** to it: a way to find the object in memory. Assigning one variable to another copies the reference, not the object.\n\nPicture the chalkboard outside Lakshmi’s place: “Today’s special: Masala Dosa”. The board does not hold a second dosa. It points at the dish on the menu. When the batter runs out, the special is sold out too. In code, the chalkboard is `MenuItem special = dosa;`.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two variables, one object',
        width: 800,
        height: 370,
        nodes: [varDosa, varSpecial, varOther, objOne, objTwo],
        edges: [
          { id: 'd-1', from: 'v-dosa', to: 'obj-1' },
          { id: 's-1', from: 'v-special', to: 'obj-1', hidden: true },
          { id: 'o-2', from: 'v-other', to: 'obj-2', hidden: true },
        ],
        steps: [
          {
            title: 'One variable, one object',
            caption: '`MenuItem dosa = new MenuItem("Masala Dosa", 9000);` creates one object. The variable `dosa` holds a reference to it, drawn as the arrow.',
            focus: ['v-dosa', 'obj-1'],
            activeEdges: ['d-1'],
            inspect: [{ label: 'The object’s fields', content: 'name       = "Masala Dosa"\npricePaise = 9000\navailable  = true', language: 'text' }],
          },
          {
            title: 'Copying the variable copies the reference',
            caption: 'The chalkboard goes up: `MenuItem special = dosa;` makes a second variable and copies the reference into it. No new object is created. Both arrows lead to the same object.',
            show: ['v-special', 's-1'],
            focus: ['v-dosa', 'v-special', 'obj-1'],
            activeEdges: ['d-1', 's-1'],
          },
          {
            title: 'A change through one variable',
            caption: 'The batter runs out. `special.markSoldOut()` follows the reference in `special` and changes the object it finds.',
            focus: ['v-special', 'obj-1'],
            activeEdges: ['s-1'],
            nodeState: { 'obj-1': { tone: 'warn', badge: 'sold out' } },
            packets: [{ path: ['v-special', 'obj-1'], label: 'markSoldOut()' }],
            inspect: [{ label: 'The object’s fields', content: 'name       = "Masala Dosa"\npricePaise = 9000\navailable  = false', language: 'text' }],
          },
          {
            title: 'Seen through the other variable',
            caption: '`dosa.isAvailable()` follows the reference in `dosa` to the same object, and gets `false`. Nobody touched `dosa`, but its object changed.',
            focus: ['v-dosa', 'obj-1'],
            activeEdges: ['d-1'],
            nodeState: { 'obj-1': { tone: 'warn', badge: 'sold out' } },
            packets: [
              { path: ['v-dosa', 'obj-1'], label: 'isAvailable()' },
              { path: ['obj-1', 'v-dosa'], label: 'false', tone: 'response', delay: 1 },
            ],
          },
          {
            title: '== asks "the same object?"',
            caption: 'Comparing two references with `==` (Java) or `===` (TypeScript) asks whether they lead to the same object. Here they do.',
            focus: ['v-dosa', 'v-special', 'obj-1'],
            activeEdges: ['d-1', 's-1'],
            inspect: [{ label: 'Comparison', content: 'special == dosa   ->  true', language: 'text' }],
          },
          {
            title: 'A new object with the same data',
            caption: '`MenuItem other = new MenuItem("Masala Dosa", 9000);` creates a second object. Its fields hold the same values, but it is a separate object.',
            show: ['v-other', 'obj-2', 'o-2'],
            focus: ['v-other', 'obj-2'],
            activeEdges: ['o-2'],
          },
          {
            title: 'Equal data, different objects',
            caption: '`other == dosa` is `false`. The two objects look alike, but `==` only checks whether two arrows lead to the same box.',
            focus: ['v-dosa', 'v-other', 'obj-1', 'obj-2'],
            activeEdges: ['d-1', 'o-2'],
            inspect: [{ label: 'Comparison', content: 'other == dosa   ->  false', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The chalkboard special, as code.',
      code: `public class Main {
    public static void main(String[] args) {
        MenuItem dosa = new MenuItem("Masala Dosa", 9000);
        MenuItem special = dosa;  // copies the reference, not the object

        special.markSoldOut();
        System.out.println(dosa.isAvailable());  // false

        MenuItem other = new MenuItem("Masala Dosa", 9000);
        System.out.println(special == dosa);     // true
        System.out.println(other == dosa);       // false
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const dosa = new MenuItem('Masala Dosa', 9000);
const special = dosa; // copies the reference, not the object

special.markSoldOut();
console.log(dosa.isAvailable()); // false

const other = new MenuItem('Masala Dosa', 9000);
console.log(special === dosa); // true
console.log(other === dosa); // false`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The dish was marked sold out through `special`, yet `dosa.isAvailable()` printed `false`: one object, two variables. `other` got a brand-new object with the same data, and `==` said `false`, because it compares arrows, not data.\n\n**Assigning a variable copies the arrow, never the object.**',
    },
    {
      kind: 'think',
      question: 'After `MenuItem special = dosa;`, you write `special = new MenuItem("Filter Coffee", 4000);`. Does `dosa` now refer to the coffee?',
      answer: 'No. Assigning to `special` replaces the reference stored in `special` and nothing else. `dosa` still refers to the Masala Dosa object. You rubbed out the chalkboard and wrote a new special; the menu line did not change. Calling a method through a variable can change the shared object. Assigning to a variable only changes that variable.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Asking "do these have the same data?"',
      text: 'Sometimes you do want "same data" rather than "same object". Java has an `equals` method for that, but for your own classes it only checks for the same object until you write your own version. TypeScript has no built-in equivalent. [Entities and value objects](lesson:entities-and-value-objects) shows how to do it correctly.',
    },
    { kind: 'heading', text: 'Instance members and static members' },
    {
      kind: 'text',
      text: 'Fields and methods are called **members** of a class. Most are **instance members**: each object has its own copy of the field, and the method runs for one object, which is `this`.\n\nSome things belong to the whole menu card, not to one line. Every price the app shows is written the same way, like ₹94.50. That rule needs no dish. A member like that is marked **`static`**: it belongs to the class itself. A static field has one copy for the whole program. A static method has no `this`, and you call it on the class name.\n\nYou have used static members already: `Math.max(3, 7)` and `Integer.MAX_VALUE` in Java, `Number.isInteger(7)` and `Number.MAX_SAFE_INTEGER` in TypeScript.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuItem.java',
      caption: 'The complete MenuItem, with a static method and a toString method added at the end.',
      code: `public class MenuItem {
    private final String name;
    private final long pricePaise;
    private boolean available = true;

    public MenuItem(String name, long pricePaise) {
        this.name = name;
        this.pricePaise = pricePaise;
    }

    public String getName() {
        return name;
    }

    public long getPricePaise() {
        return pricePaise;
    }

    public boolean isAvailable() {
        return available;
    }

    public void markSoldOut() {
        available = false;
    }

    public long priceFor(int quantity) {
        return pricePaise * quantity;
    }

    // Static: belongs to the class. It uses only its parameter, never "this".
    public static String formatPaise(long paise) {
        return String.format("₹%d.%02d", paise / 100, paise % 100);
    }

    @Override
    public String toString() {
        return name + " (" + formatPaise(pricePaise) + ")";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'menuItem.ts',
          code: `class MenuItem {
  private readonly name: string;
  private readonly pricePaise: number;
  private available = true;

  constructor(name: string, pricePaise: number) {
    this.name = name;
    this.pricePaise = pricePaise;
  }

  getName(): string {
    return this.name;
  }

  getPricePaise(): number {
    return this.pricePaise;
  }

  isAvailable(): boolean {
    return this.available;
  }

  markSoldOut(): void {
    this.available = false;
  }

  priceFor(quantity: number): number {
    return this.pricePaise * quantity;
  }

  // Static: belongs to the class. It uses only its parameter, never "this".
  static formatPaise(paise: number): string {
    const rupees = Math.floor(paise / 100);
    const rest = String(paise % 100).padStart(2, '0');
    return \`₹\${rupees}.\${rest}\`;
  }

  toString(): string {
    return \`\${this.name} (\${MenuItem.formatPaise(this.pricePaise)})\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look at `formatPaise`. In Java, dividing two whole numbers drops the remainder, so `9450 / 100` is 94, and `9450 % 100` is the remainder, 50. TypeScript’s `/` keeps decimals, so it uses `Math.floor`. `toString` is an instance method that calls the static one, without the class name, which code inside the class may do.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Calling the static method on the class, and printing an object.',
      code: `public class Main {
    public static void main(String[] args) {
        MenuItem dosa = new MenuItem("Masala Dosa", 9000);

        System.out.println(MenuItem.formatPaise(18000));  // ₹180.00
        System.out.println(MenuItem.formatPaise(9450));   // ₹94.50
        System.out.println(dosa);                         // Masala Dosa (₹90.00)
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const dosa = new MenuItem('Masala Dosa', 9000);

console.log(MenuItem.formatPaise(18000)); // ₹180.00
console.log(MenuItem.formatPaise(9450)); // ₹94.50
console.log(String(dosa)); // Masala Dosa (₹90.00)`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The first two lines called the static method on the class name, with no dish involved: two dosas became ₹180.00, and the dosa with GST became ₹94.50. The last line printed an object, so Java called the dish’s own `toString`.',
    },
    {
      kind: 'table',
      columns: ['', 'Instance member', 'Static member'],
      rows: [
        ['Belongs to', 'Each object', 'The class'],
        ['Copies of a field', 'One per object', 'One for the whole program'],
        ['How you call a method', '`dosa.priceFor(2)`', '`MenuItem.formatPaise(18000)`'],
        ['Can use `this`', 'Yes: `this` is the object', 'No: there is no object'],
        ['Good for', 'Data and behavior of one thing', 'Constants and helpers that need no object'],
      ],
    },
    {
      kind: 'text',
      text: 'Java also lets you write `dosa.formatPaise(…)`, but avoid it: it reads as if the dish mattered.\n\nUse static members sparingly. A static field that changes is shared by all code, which makes the program harder to follow and to test. [Singleton](lesson:singleton) and [Design anti-patterns](lesson:design-anti-patterns) come back to this.\n\n**Instance members belong to one dish. Static members belong to the whole card.**',
    },
    { kind: 'heading', text: 'toString: an object as text' },
    {
      kind: 'text',
      text: 'Every Java object already has a `toString` method. By default it returns the class name, an `@` sign and a number in hexadecimal, such as `MenuItem@1b6d3586`. Your own `toString` replaces that with something readable, and `System.out.println(dosa)` calls it for you.\n\n`@Override` asks the compiler to check that you really are replacing an existing method. Misspell the name, and compiling fails instead of silently adding a new method. [Inheritance](lesson:inheritance) explains where the original comes from.\n\nIn TypeScript, `String(dosa)` and template strings call `toString`. `console.log(dosa)` on its own prints the object’s fields instead.',
    },
  ],
  takeaways: [
    'A **class** describes the fields (data) and methods (behavior) every object of it has. An **object** is one instance, like one line on a menu card, with its own field values.',
    '`new` creates an object, runs the **constructor** to fill in its fields, and returns a reference to it. Inside a method, `this` is the object the method runs for.',
    'A variable holds a **reference**, not the object. Copying a variable copies the reference, so two variables can share one object.',
    '`==` (or `===`) asks "the same object?", not "the same data?".',
    '**Static** members belong to the class: one copy, called on the class name, with no `this`.',
    'Store money as whole paise (`long` in Java), because floating point cannot hold ₹0.10 exactly. Turn paise into rupees only to show them.',
  ],
  explainIt:
    'A class describes a kind of thing: the fields each instance has and the methods that work on them. An object is one instance, created with `new`, and the constructor fills in its fields. On a menu card, every line has the same shape, so `MenuItem` is the class and the masala dosa is one object with its own name and price. Variables hold references to objects, so assigning one variable to another shares the object instead of copying it, and `==` checks for the same object. Static members belong to the class rather than to any object, like a helper that formats paise as rupees.',
  references: [
    {
      title: 'Lesson: Classes and Objects',
      url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/index.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'The official beginner tutorial on fields, constructors, methods, `this` and static members. Written for Java 8, and still accurate for these basics.',
    },
    {
      title: 'Classes',
      url: 'https://www.typescriptlang.org/docs/handbook/2/classes.html',
      source: 'TypeScript Handbook',
      note: 'Everything about TypeScript classes, from fields and constructors to static members.',
    },
    {
      title: 'The Floating-Point Guide: Basic Answers',
      url: 'https://floating-point-gui.de/basic/',
      source: 'floating-point-gui.de',
      note: 'A short explanation of why 0.1 + 0.2 is not 0.3, with advice for money: use a decimal type, or whole numbers of the smallest unit.',
    },
  ],
});
