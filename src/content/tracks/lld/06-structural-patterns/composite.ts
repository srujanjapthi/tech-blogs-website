import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the structure, built up ---------- */

const cComponent: DiagramNode = {
  id: 'comp',
  label: 'MenuComponent',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 85,
  members: ['+ getName(): String', '+ getPricePaise(): long', '+ print(indent: String): void'],
  info: '**MenuComponent** is the component: the one interface for every part of the menu. A single dish and a whole section both have a name, a price and a way to print themselves.',
};

const cItem: DiagramNode = {
  id: 'item',
  label: 'MenuItem',
  kind: 'class',
  x: 170,
  y: 330,
  members: ['- name: String', '- pricePaise: long', '---', '+ getName(): String', '+ getPricePaise(): long', '+ print(indent: String): void'],
  hidden: true,
  info: '**MenuItem** is the leaf: one dish, such as a masala dosa, with a name and a price. It has no children, so its methods answer straight from its own fields.',
};

const cMenu: DiagramNode = {
  id: 'menu',
  label: 'Menu',
  kind: 'class',
  x: 620,
  y: 330,
  members: [
    '- name: String',
    '- children: List<MenuComponent>',
    '---',
    '+ add(c: MenuComponent): void',
    '+ remove(c: MenuComponent): void',
    '+ getName(): String',
    '+ getPricePaise(): long',
    '+ print(indent: String): void',
  ],
  hidden: true,
  info: '**Menu** is the composite: a group with a name and a list of children, such as Breakfast or the mini thali. It answers each question by asking its children and combining their answers.',
};

/* ---------- Diagram 2: one call travels down the tree ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 80,
  y: 180,
  w: 130,
  info: 'The code that built Lakshmi’s menu and now wants its total. It holds a reference to the top `Menu` only.',
};

const rMenu: DiagramNode = {
  id: 'menu',
  label: 'menu: Menu',
  kind: 'object',
  x: 265,
  y: 180,
  w: 140,
  info: 'The whole menu, named "Lakshmi Bhavan". Its children are the Breakfast section and the filter coffee, in that order.',
};

const rBreakfast: DiagramNode = {
  id: 'breakfast',
  label: 'breakfast: Menu',
  kind: 'object',
  x: 470,
  y: 110,
  w: 170,
  info: 'A section inside the menu. To `menu` it is just a `MenuComponent`. Its children are two dishes.',
};

const rCoffee: DiagramNode = {
  id: 'coffee',
  label: 'coffee: MenuItem',
  kind: 'object',
  x: 470,
  y: 280,
  w: 175,
  info: 'Filter coffee, a single dish that sits directly on the top menu, next to the Breakfast section. Price: ₹30, stored as 3000 paise.',
};

const rDosa: DiagramNode = {
  id: 'dosa',
  label: 'dosa: MenuItem',
  kind: 'object',
  x: 695,
  y: 55,
  w: 190,
  info: 'Masala dosa, a leaf inside the Breakfast section. Price: ₹90, stored as 9000 paise.',
};

const rIdli: DiagramNode = {
  id: 'idli',
  label: 'idli: MenuItem',
  kind: 'object',
  x: 695,
  y: 170,
  w: 190,
  info: 'Idli vada, the second leaf inside the Breakfast section. Price: ₹60, stored as 6000 paise.',
};

/* ---------- Before Composite: two lists, and print loses the order ---------- */

const tMenu: DiagramNode = {
  ...rMenu,
  info: 'The first-version menu, "Lakshmi Bhavan". It keeps dishes in `items` and sections in `subMenus`: two lists.',
};

const tBreakfast: DiagramNode = {
  ...rBreakfast,
  x: 520,
  y: 90,
  info: 'The Breakfast section. Lakshmi added it to the menu first, so it sits in the menu’s `subMenus` list.',
};

const tCoffee: DiagramNode = {
  ...rCoffee,
  x: 520,
  y: 290,
  info: 'Filter coffee. Lakshmi added it second, but as a dish it goes into the separate `items` list.',
};

const tDosa: DiagramNode = { ...rDosa, x: 715, y: 210, w: 160 };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Lakshmi runs a busy vegetarian restaurant, Lakshmi Bhavan, and is putting its menu on a food app. The menu has dishes: masala dosa, idli vada, filter coffee. It has sections: Breakfast and Lunch. And inside Lunch sits a group of its own: the mini thali, a plate of rice and sambar, rasam and payasam.\n\nShe wants two things from any part of the menu. Print it, with each level indented. And give its total price, what one of everything inside costs, because she quotes office breakfast orders from it.',
    },
    {
      kind: 'text',
      text: 'Prices are whole paise, as in [Classes and Objects](lesson:classes-and-objects): ₹90 is stored as 9000. A tiny helper turns paise into the rupees people read.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Rupees.java',
      caption: 'Paise in, the rupees people read out.',
      code: `public final class Rupees {
    private Rupees() {
    }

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

  static format(paise: number): string {
    const rest = paise % 100;
    return rest === 0 ? \`₹\${paise / 100}\` : \`₹\${Math.floor(paise / 100)}.\${String(rest).padStart(2, '0')}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Rupees.format(9000)` gives `₹90`, and `Rupees.format(9050)` gives `₹90.50`. Now a single dish: a name, a price, and a way to print itself on one line.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuItem.java',
      caption: 'One dish. This class barely changes later.',
      code: `public class MenuItem {
    private final String name;
    private final long pricePaise;

    public MenuItem(String name, long pricePaise) {
        if (pricePaise < 0) {
            throw new IllegalArgumentException("price cannot be negative: " + pricePaise);
        }
        this.name = name;
        this.pricePaise = pricePaise;
    }

    public String getName() {
        return name;
    }

    public long getPricePaise() {
        return pricePaise;
    }

    public void print(String indent) {
        System.out.println(indent + name + ": " + Rupees.format(pricePaise));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'menuItem.ts',
          code: `class MenuItem {
  private readonly name: string;
  private readonly pricePaise: number;

  constructor(name: string, pricePaise: number) {
    if (pricePaise < 0) {
      throw new RangeError(\`price cannot be negative: \${pricePaise}\`);
    }
    this.name = name;
    this.pricePaise = pricePaise;
  }

  getName(): string {
    return this.name;
  }

  getPricePaise(): number {
    return this.pricePaise;
  }

  print(indent: string): void {
    console.log(\`\${indent}\${this.name}: \${Rupees.format(this.pricePaise)}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice the `indent` parameter of `print`: the spaces to put in front of the line. It is how a dish deep inside the menu will print further to the right.\n\nNow a section. It holds dishes and also smaller sections, so the first idea most of us have is to give it two lists.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Menu.java',
      caption: 'The first version: dishes and sections are two different things.',
      code: `import java.util.ArrayList;
import java.util.List;

public class Menu {
    private final String name;
    private final List<MenuItem> items = new ArrayList<>();
    private final List<Menu> subMenus = new ArrayList<>();

    public Menu(String name) {
        this.name = name;
    }

    public void addItem(MenuItem item) {
        items.add(item);
    }

    public void addSubMenu(Menu menu) {
        subMenus.add(menu);
    }

    public long getPricePaise() {
        long total = 0;
        for (MenuItem item : items) {
            total += item.getPricePaise();
        }
        for (Menu menu : subMenus) {
            total += menu.getPricePaise();
        }
        return total;
    }

    public void print(String indent) {
        System.out.println(indent + name + " [" + Rupees.format(getPricePaise()) + "]");
        for (MenuItem item : items) {
            item.print(indent + "  ");
        }
        for (Menu menu : subMenus) {
            menu.print(indent + "  ");
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'menu.ts',
          code: `class Menu {
  private readonly name: string;
  private readonly items: MenuItem[] = [];
  private readonly subMenus: Menu[] = [];

  constructor(name: string) {
    this.name = name;
  }

  addItem(item: MenuItem): void {
    this.items.push(item);
  }

  addSubMenu(menu: Menu): void {
    this.subMenus.push(menu);
  }

  getPricePaise(): number {
    let total = 0;
    for (const item of this.items) {
      total += item.getPricePaise();
    }
    for (const menu of this.subMenus) {
      total += menu.getPricePaise();
    }
    return total;
  }

  print(indent: string): void {
    console.log(\`\${indent}\${this.name} [\${Rupees.format(this.getPricePaise())}]\`);
    for (const item of this.items) {
      item.print(\`\${indent}  \`);
    }
    for (const menu of this.subMenus) {
      menu.print(\`\${indent}  \`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each method loops over the dishes, then again over the sections, and each section adds up its own total the same way. To this `Menu`, a dish and a section are two different things.\n\nLakshmi adds the Breakfast section first and filter coffee second, and expects to see them in that order.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The order Lakshmi chose is lost.',
      code: `Menu breakfast = new Menu("Breakfast");
breakfast.addItem(new MenuItem("Masala dosa", 9000));

Menu menu = new Menu("Lakshmi Bhavan");
menu.addSubMenu(breakfast);
menu.addItem(new MenuItem("Filter coffee", 3000));
menu.print("");
// Lakshmi Bhavan [₹120]
//   Filter coffee: ₹30
//   Breakfast [₹90]
//     Masala dosa: ₹90`,
      alternatives: [
        {
          language: 'ts',
          code: `const breakfast = new Menu('Breakfast');
breakfast.addItem(new MenuItem('Masala dosa', 9000));

const menu = new Menu('Lakshmi Bhavan');
menu.addSubMenu(breakfast);
menu.addItem(new MenuItem('Filter coffee', 3000));
menu.print('');
// Lakshmi Bhavan [₹120]
//   Filter coffee: ₹30
//   Breakfast [₹90]
//     Masala dosa: ₹90`,
        },
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two lists, so print loses Lakshmi’s order',
        width: 800,
        height: 350,
        nodes: [rCode, tMenu, tBreakfast, tCoffee, tDosa],
        edges: [
          { id: 'c-m', from: 'code', to: 'menu' },
          { id: 'm-subs', from: 'menu', to: 'breakfast', label: 'subMenus' },
          { id: 'm-items', from: 'menu', to: 'coffee', label: 'items' },
          { id: 'b-items', from: 'breakfast', to: 'dosa', label: 'items' },
        ],
        steps: [
          {
            title: 'Two lists inside one menu',
            caption: 'Lakshmi added Breakfast first, then filter coffee. The menu filed the section in `subMenus` and the dish in `items`. Nothing records which came first.',
            focus: ['menu', 'breakfast', 'coffee'],
            activeEdges: ['m-subs', 'm-items'],
            inspect: [{ label: 'menu', content: 'items    = [coffee]\nsubMenus = [breakfast]', language: 'text' }],
          },
          {
            title: 'Your code asks for a printout',
            caption: 'Your code calls `menu.print("")` to show the whole menu.',
            focus: ['code', 'menu'],
            activeEdges: ['c-m'],
            packets: [{ path: ['code', 'menu'], label: 'print("")' }],
          },
          {
            title: 'The menu prints its own line',
            caption: 'The menu adds up its total, ₹120, and prints its name with it.',
            focus: ['menu'],
            nodeState: { menu: { tone: 'busy', badge: 'printing' } },
            inspect: [{ label: 'Console', content: 'Lakshmi Bhavan [₹120]', language: 'text' }],
          },
          {
            title: 'Dishes first, always',
            caption: 'The first loop walks `items`. Filter coffee is the only dish, so it prints next, one level in.',
            focus: ['menu', 'coffee'],
            activeEdges: ['m-items'],
            packets: [{ path: ['menu', 'coffee'], label: 'print("  ")' }],
            inspect: [{ label: 'Console', content: 'Lakshmi Bhavan [₹120]\n  Filter coffee: ₹30', language: 'text' }],
          },
          {
            title: 'Then the sections',
            caption: 'Only after every dish does the second loop walk `subMenus`. Breakfast prints its line.',
            focus: ['menu', 'breakfast'],
            activeEdges: ['m-subs'],
            packets: [{ path: ['menu', 'breakfast'], label: 'print("  ")' }],
            inspect: [{ label: 'Console', content: 'Lakshmi Bhavan [₹120]\n  Filter coffee: ₹30\n  Breakfast [₹90]', language: 'text' }],
          },
          {
            title: 'Breakfast prints its dish',
            caption: 'Breakfast runs the same two loops one level down. Its only entry, the masala dosa, prints two levels in.',
            focus: ['breakfast', 'dosa'],
            activeEdges: ['b-items'],
            packets: [{ path: ['breakfast', 'dosa'], label: 'print("    ")' }],
            inspect: [
              {
                label: 'Console',
                content: 'Lakshmi Bhavan [₹120]\n  Filter coffee: ₹30\n  Breakfast [₹90]\n    Masala dosa: ₹90',
                language: 'text',
              },
            ],
          },
          {
            title: 'The order is gone',
            caption: 'Coffee printed before Breakfast, though Lakshmi added it second. Two separate lists cannot remember an order across them, and every new kind of entry would need a third list and a third loop.',
            focus: ['menu', 'breakfast', 'coffee'],
            activeEdges: ['m-subs', 'm-items'],
            nodeState: {
              coffee: { tone: 'warn', badge: 'added 2nd' },
              breakfast: { tone: 'warn', badge: 'added 1st' },
            },
            inspect: [{ label: 'Added, then printed', content: 'added:   Breakfast, Filter coffee\nprinted: Filter coffee, Breakfast', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**What just happened.** The prices are right, but filter coffee printed first. Dishes live in one list and sections in another, so `print` always shows every dish before any section. Lakshmi’s order is gone. The other cracks show up later in the week.',
    },
    {
      kind: 'list',
      items: [
        '**Every operation is written twice.** Each method loops over dishes, then over sections. Counting dishes for the kitchen would need two more loops.',
        '**A new kind of entry touches everything.** A festival combo that costs ₹20 less than its dishes is neither a dish nor a section. It needs a third list, a third add method and a third loop in every method.',
        '**Callers must know the difference.** You must pick `addItem` or `addSubMenu`, and code that receives “something on the menu” must first check its class.',
      ],
    },
    {
      kind: 'text',
      text: 'Four problems, one root: `Menu` treats a dish and a section as unrelated things. From Lakshmi’s side of the counter, they are alike. Both have a name and a price: a dish has its own, a section has the sum of what is inside. Both can be printed. **What if the code treated them alike too?**',
    },
    { kind: 'heading', text: 'One shape for dishes and groups' },
    {
      kind: 'text',
      text: 'Give dishes and sections one shared interface. A section keeps one list of “anything on the menu”, in the order things were added. To find its price, it asks each thing for its price and adds up the answers, never asking what kind of thing it is.\n\nThis idea has a name: the **Composite** pattern. The *Design Patterns* book (1994) gives its intent in two parts: build objects into tree structures that represent part-whole hierarchies, and let clients treat single objects and groups of objects the same way.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Packing to move house',
      text: 'Arjun is moving from Pune to Bengaluru. Into a carton marked Kitchen go a pressure cooker, a tawa, and a small taped-up box of spice jars.\n\nAt the truck, nobody unpacks the carton to weigh it: it weighs what everything inside it weighs, however many boxes deep. And loading one cooker or one sealed carton is the same job.',
    },
    {
      kind: 'table',
      caption: 'Every part of the move has a partner in the design.',
      columns: ['Moving house', 'In the pattern', 'On the menu'],
      rows: [
        ['A cooker, a tawa', '**Leaf**: a thing with no parts', '`MenuItem`: a dosa, a coffee'],
        ['A carton, the spice box inside it', '**Composite**: a group of parts', '`Menu`: Breakfast, the mini thali'],
        ['Anything that fits in a carton', '**Component**: what both share', '`MenuComponent`'],
        ['Weighing a carton', 'Adding up the answers from inside', '`getPricePaise()`'],
        ['Loading either one the same way', 'Treating one and many alike', '`child.print(...)`, with no type check'],
      ],
    },
    {
      kind: 'text',
      text: '**A group answers the same questions as a single item, by asking its parts.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Tree', meaning: 'A structure where each element has at most one parent and any number of children, like cartons inside cartons.' },
        { term: 'Component', meaning: 'The shared interface for every element of the tree. Here, `MenuComponent`.' },
        { term: 'Leaf', meaning: 'An element with no children, which answers by itself. Here, `MenuItem`.' },
        { term: 'Composite', meaning: 'An element that holds children of the component type and passes work on to them. Here, `Menu`.' },
        { term: 'Recursion', meaning: 'A method that calls the same method on smaller parts of the problem, until it reaches parts simple enough to answer directly.' },
      ],
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'Here is the shape of the design before any code. Watch the type of the list inside `Menu`: everything depends on it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A Menu holds MenuComponents, and is one',
        width: 800,
        height: 440,
        nodes: [cComponent, cItem, cMenu],
        edges: [
          { id: 'item-comp', from: 'item', to: 'comp', relation: 'implements', hidden: true },
          { id: 'menu-comp', from: 'menu', to: 'comp', relation: 'implements', hidden: true },
          { id: 'menu-children', from: 'menu', to: 'comp', relation: 'aggregation', curve: 90, toLabel: '0..*', hidden: true },
        ],
        steps: [
          {
            title: 'One interface for every part',
            caption: '`MenuComponent` lists what every part of the menu can do: give its name, give its price in paise, and print itself at a given indent. It is “anything that fits in a carton”.',
            focus: ['comp'],
          },
          {
            title: 'The leaf',
            caption: '`MenuItem` implements the interface. A masala dosa has no parts, so it answers from its own fields: its price is `pricePaise`, and printing is one line.',
            show: ['item', 'item-comp'],
            focus: ['item', 'comp'],
            activeEdges: ['item-comp'],
          },
          {
            title: 'The composite',
            caption: '`Menu` implements the same interface. Code that holds a `MenuComponent` cannot tell, and does not need to know, whether it is one dish or a whole section.',
            show: ['menu', 'menu-comp'],
            focus: ['menu', 'comp'],
            activeEdges: ['menu-comp'],
          },
          {
            title: 'A menu holds components',
            caption: 'The hollow diamond is aggregation: a `Menu` has children, and `0..*` means any number. The list holds `MenuComponent`, not `MenuItem`. So a child can be a dish or another group, nested to any depth, kept in one list and in one order.',
            show: ['menu-children'],
            focus: ['menu', 'comp'],
            activeEdges: ['menu-children'],
          },
          {
            title: 'Adding children is Menu’s job',
            caption: '`add` and `remove` exist only on `Menu`, because only a group can have children. You cannot put a box inside a pressure cooker. Putting them on the interface instead is a real design choice, covered later in this lesson.',
            focus: ['menu'],
          },
          {
            title: 'The loop that closes the tree',
            caption: 'A menu’s `getPricePaise` asks each child for its `getPricePaise` and adds the answers. A child menu does the same with its own children. The calls stop at the dishes, which answer directly.',
            focus: ['comp', 'item', 'menu'],
            activeEdges: ['item-comp', 'menu-comp', 'menu-children'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The list holds the interface, so a group can hold anything, including other groups.**',
    },
    { kind: 'heading', text: 'Building it, one piece at a time' },
    {
      kind: 'text',
      text: 'First the shared interface: three methods that make sense for one dish and for a whole group.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuComponent.java',
      caption: 'The component: what every part of the menu can do.',
      code: `public interface MenuComponent {
    String getName();

    long getPricePaise();

    void print(String indent);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'menuComponent.ts',
          code: `interface MenuComponent {
  getName(): string;
  getPricePaise(): number;
  print(indent: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'For a dish, `getPricePaise` will be its own price. For a group, it will be a sum. Whoever calls it will not know which.\n\nThe leaf is the `MenuItem` from before, plus `implements MenuComponent` and an `@Override` on each method. That is typical: leaves usually exist already, and Composite only gives them a shared type.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuItem.java',
      caption: 'The leaf: one dish, now a MenuComponent.',
      code: `public class MenuItem implements MenuComponent {
    private final String name;
    private final long pricePaise;

    public MenuItem(String name, long pricePaise) {
        if (pricePaise < 0) {
            throw new IllegalArgumentException("price cannot be negative: " + pricePaise);
        }
        this.name = name;
        this.pricePaise = pricePaise;
    }

    @Override
    public String getName() {
        return name;
    }

    @Override
    public long getPricePaise() {
        return pricePaise;
    }

    @Override
    public void print(String indent) {
        System.out.println(indent + name + ": " + Rupees.format(pricePaise));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'menuItem.ts',
          code: `class MenuItem implements MenuComponent {
  private readonly name: string;
  private readonly pricePaise: number;

  constructor(name: string, pricePaise: number) {
    if (pricePaise < 0) {
      throw new RangeError(\`price cannot be negative: \${pricePaise}\`);
    }
    this.name = name;
    this.pricePaise = pricePaise;
  }

  getName(): string {
    return this.name;
  }

  getPricePaise(): number {
    return this.pricePaise;
  }

  print(indent: string): void {
    console.log(\`\${indent}\${this.name}: \${Rupees.format(this.pricePaise)}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the composite. Its one list is typed as `List<MenuComponent>`, so dishes and groups sit side by side, in the order they arrive.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Menu.java',
      caption: 'The composite: one list of children, all of the component type.',
      code: `import java.util.ArrayList;
import java.util.List;

public class Menu implements MenuComponent {
    private final String name;
    private final List<MenuComponent> children = new ArrayList<>();

    public Menu(String name) {
        this.name = name;
    }

    public void add(MenuComponent child) {
        if (child == this) {
            throw new IllegalArgumentException("a menu cannot contain itself");
        }
        children.add(child);
    }

    public void remove(MenuComponent child) {
        children.remove(child);
    }

    @Override
    public String getName() {
        return name;
    }

    @Override
    public long getPricePaise() {
        long total = 0;
        for (MenuComponent child : children) {
            total += child.getPricePaise();
        }
        return total;
    }

    @Override
    public void print(String indent) {
        System.out.println(indent + name + " [" + Rupees.format(getPricePaise()) + "]");
        for (MenuComponent child : children) {
            child.print(indent + "  ");
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'menu.ts',
          code: `class Menu implements MenuComponent {
  private readonly name: string;
  private readonly children: MenuComponent[] = [];

  constructor(name: string) {
    this.name = name;
  }

  add(child: MenuComponent): void {
    if (child === this) {
      throw new RangeError('a menu cannot contain itself');
    }
    this.children.push(child);
  }

  remove(child: MenuComponent): void {
    const index = this.children.indexOf(child);
    if (index !== -1) {
      this.children.splice(index, 1);
    }
  }

  getName(): string {
    return this.name;
  }

  getPricePaise(): number {
    let total = 0;
    for (const child of this.children) {
      total += child.getPricePaise();
    }
    return total;
  }

  print(indent: string): void {
    console.log(\`\${indent}\${this.name} [\${Rupees.format(this.getPricePaise())}]\`);
    for (const child of this.children) {
      child.print(\`\${indent}  \`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'One list replaces two, one `add` replaces two, and each operation has one loop. Inside it, `Menu` calls the interface method without checking what kind of child it holds. A dish answers by itself; a group runs this very same code one level down. That is the recursion.\n\n`add` refuses to add a menu to itself, which catches only the simplest loop. The question after the next diagram covers the general case.\n\nHere is Lakshmi’s menu: Breakfast and filter coffee first, then Lunch with the mini thali inside it. A thali is a group of dishes, so in code it is a `Menu` too.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'One add method, one print call, any depth.',
      code: `public class Main {
    public static void main(String[] args) {
        Menu breakfast = new Menu("Breakfast");
        breakfast.add(new MenuItem("Masala dosa", 9000));
        breakfast.add(new MenuItem("Idli vada", 6000));

        Menu menu = new Menu("Lakshmi Bhavan");
        menu.add(breakfast);
        menu.add(new MenuItem("Filter coffee", 3000));
        System.out.println(menu.getPricePaise()); // 18000

        Menu thali = new Menu("Mini thali");
        thali.add(new MenuItem("Rice and sambar", 6000));
        thali.add(new MenuItem("Rasam", 2500));
        thali.add(new MenuItem("Payasam", 3500));

        Menu lunch = new Menu("Lunch");
        lunch.add(new MenuItem("Lemon rice", 7000));
        lunch.add(thali);
        menu.add(lunch);

        menu.print("");
        // Lakshmi Bhavan [₹370]
        //   Breakfast [₹150]
        //     Masala dosa: ₹90
        //     Idli vada: ₹60
        //   Filter coffee: ₹30
        //   Lunch [₹190]
        //     Lemon rice: ₹70
        //     Mini thali [₹120]
        //       Rice and sambar: ₹60
        //       Rasam: ₹25
        //       Payasam: ₹35
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const breakfast = new Menu('Breakfast');
breakfast.add(new MenuItem('Masala dosa', 9000));
breakfast.add(new MenuItem('Idli vada', 6000));

const menu = new Menu('Lakshmi Bhavan');
menu.add(breakfast);
menu.add(new MenuItem('Filter coffee', 3000));
console.log(menu.getPricePaise()); // 18000

const thali = new Menu('Mini thali');
thali.add(new MenuItem('Rice and sambar', 6000));
thali.add(new MenuItem('Rasam', 2500));
thali.add(new MenuItem('Payasam', 3500));

const lunch = new Menu('Lunch');
lunch.add(new MenuItem('Lemon rice', 7000));
lunch.add(thali);
menu.add(lunch);

menu.print('');
// Lakshmi Bhavan [₹370]
//   Breakfast [₹150]
//     Masala dosa: ₹90
//     Idli vada: ₹60
//   Filter coffee: ₹30
//   Lunch [₹190]
//     Lemon rice: ₹70
//     Mini thali [₹120]
//       Rice and sambar: ₹60
//       Rasam: ₹25
//       Payasam: ₹35`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The first total, 18000 paise, is ₹180. The full printout keeps Lakshmi’s order, and the mini thali sits two levels down, its ₹120 the sum of its three dishes. No class knew how deep the menu would go, and no line asked whether a child was a dish or a group.\n\n**Nest anything anywhere: the code that walks the menu never changes.**',
    },
    { kind: 'heading', text: 'One call, all the way down' },
    {
      kind: 'text',
      text: 'The line `menu.getPricePaise()` returned 18000. Behind that one call, five objects took part. Here it is, call by call.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'getPricePaise travels down the tree and the sums come back up',
        width: 800,
        height: 340,
        nodes: [rCode, rMenu, rBreakfast, rCoffee, rDosa, rIdli],
        edges: [
          { id: 'code-menu', from: 'code', to: 'menu' },
          { id: 'menu-breakfast', from: 'menu', to: 'breakfast' },
          { id: 'menu-coffee', from: 'menu', to: 'coffee' },
          { id: 'breakfast-dosa', from: 'breakfast', to: 'dosa' },
          { id: 'breakfast-idli', from: 'breakfast', to: 'idli' },
        ],
        steps: [
          {
            title: 'The tree',
            caption: 'The small menu from the start of the demo. `menu` holds two children in its list: the Breakfast section and the filter coffee. Breakfast holds two dishes. Each arrow is a reference from a parent to a child.',
            focus: ['menu', 'breakfast', 'coffee', 'dosa', 'idli'],
            activeEdges: ['menu-breakfast', 'menu-coffee', 'breakfast-dosa', 'breakfast-idli'],
            inspect: [
              { label: 'menu.children', content: '[breakfast, coffee]', language: 'text' },
              { label: 'breakfast.children', content: '[dosa, idli]', language: 'text' },
            ],
          },
          {
            title: 'Your code asks the top menu',
            caption: 'Your code calls `menu.getPricePaise()`. It does not know or care how many levels sit below.',
            focus: ['code', 'menu'],
            activeEdges: ['code-menu'],
            packets: [{ path: ['code', 'menu'], label: 'getPricePaise()' }],
          },
          {
            title: 'The first child is a section',
            caption: '`menu` starts its loop with `total = 0`. Its first child is `breakfast`. To `menu` it is just a `MenuComponent`, so it calls the same method on it.',
            focus: ['menu', 'breakfast'],
            activeEdges: ['menu-breakfast'],
            packets: [{ path: ['menu', 'breakfast'], label: 'getPricePaise()' }],
            inspect: [{ label: 'menu (waiting)', content: 'total = 0', language: 'text' }],
          },
          {
            title: 'Breakfast asks its first child',
            caption: '`breakfast` runs the very same `Menu` code, one level down. It starts its own `total = 0` and asks its first child, the masala dosa.',
            focus: ['breakfast', 'dosa'],
            activeEdges: ['breakfast-dosa'],
            packets: [{ path: ['breakfast', 'dosa'], label: 'getPricePaise()' }],
            inspect: [{ label: 'breakfast (waiting)', content: 'total = 0', language: 'text' }],
          },
          {
            title: 'A leaf answers directly',
            caption: '`dosa` is a `MenuItem`. It has no children, so it simply returns its own price: 9000 paise, which is ₹90. This is where the recursion stops.',
            focus: ['breakfast', 'dosa'],
            activeEdges: ['breakfast-dosa'],
            nodeState: { dosa: { tone: 'ok', badge: '9000' } },
            packets: [{ path: ['dosa', 'breakfast'], label: '9000', tone: 'response' }],
            inspect: [{ label: 'breakfast', content: 'total = 0 + 9000 = 9000', language: 'text' }],
          },
          {
            title: 'Breakfast asks its second child',
            caption: 'The loop moves on to the idli vada.',
            focus: ['breakfast', 'idli'],
            activeEdges: ['breakfast-idli'],
            packets: [{ path: ['breakfast', 'idli'], label: 'getPricePaise()' }],
          },
          {
            title: 'Another leaf answers',
            caption: '`idli` returns 6000. Breakfast has no more children.',
            focus: ['breakfast', 'idli'],
            activeEdges: ['breakfast-idli'],
            nodeState: { idli: { tone: 'ok', badge: '6000' } },
            packets: [{ path: ['idli', 'breakfast'], label: '6000', tone: 'response' }],
            inspect: [{ label: 'breakfast', content: 'total = 9000 + 6000 = 15000', language: 'text' }],
          },
          {
            title: 'Breakfast returns its sum',
            caption: '`breakfast` returns 15000 to `menu`. From above, a whole section answered exactly as a single dish would: with one number.',
            focus: ['menu', 'breakfast'],
            activeEdges: ['menu-breakfast'],
            nodeState: { breakfast: { tone: 'ok', badge: '15000' } },
            packets: [{ path: ['breakfast', 'menu'], label: '15000', tone: 'response' }],
            inspect: [{ label: 'menu', content: 'total = 0 + 15000 = 15000', language: 'text' }],
          },
          {
            title: 'The second child is a leaf',
            caption: '`menu` asks its second child, `coffee`, with the same call. It treats the dish exactly as it treated the section.',
            focus: ['menu', 'coffee'],
            activeEdges: ['menu-coffee'],
            packets: [{ path: ['menu', 'coffee'], label: 'getPricePaise()' }],
          },
          {
            title: 'Coffee answers',
            caption: '`coffee` returns its own price, 3000.',
            focus: ['menu', 'coffee'],
            activeEdges: ['menu-coffee'],
            nodeState: { coffee: { tone: 'ok', badge: '3000' } },
            packets: [{ path: ['coffee', 'menu'], label: '3000', tone: 'response' }],
            inspect: [{ label: 'menu', content: 'total = 15000 + 3000 = 18000', language: 'text' }],
          },
          {
            title: 'The total comes back',
            caption: '`menu` returns 18000 paise, which is ₹180. One call from your code reached every object in the tree, and not one `if` asked what kind of object it was.',
            focus: ['code', 'menu'],
            activeEdges: ['code-menu'],
            nodeState: { menu: { tone: 'ok', badge: '18000' } },
            packets: [{ path: ['menu', 'code'], label: '18000', tone: 'response' }],
            inspect: [{ label: 'Console', content: '18000', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Each object is visited once, so the cost grows with the size of the tree. `print` repeats work, because it calls `getPricePaise` at every level and the sums below are added up again each time. For a menu that does not matter. For millions of nodes, you would compute the totals in one pass.',
    },
    {
      kind: 'think',
      question: 'What happens if Lunch holds the mini thali, and someone then adds Lunch to the mini thali?',
      answer: 'The tree becomes a cycle. `lunch.getPricePaise()` asks the thali, which asks Lunch, which asks the thali again, forever. In Java this ends with a `StackOverflowError`; in TypeScript running on Node.js, a `RangeError` saying the call stack size was exceeded. The `child == this` check in `add` only stops a menu from holding itself directly. A complete check walks down from the new child and refuses the add if it finds the parent. If each component keeps a link to its one parent, the check is cheaper: walk up from the parent to the top, and refuse the add if you meet the new child.',
    },
    { kind: 'heading', text: 'Where do add and remove go?' },
    {
      kind: 'text',
      text: 'We put `add` and `remove` on `Menu` only. The alternative declares them on `MenuComponent`, so every element has them, and a dish throws an exception, or quietly does nothing, when asked to add a child.\n\nNeither choice is free. The two options are usually called **design for transparency** and **design for type safety**.',
    },
    {
      kind: 'table',
      caption: 'Two places for the child-management methods.',
      columns: ['', 'On the component (transparency)', 'On the composite only (type safety)'],
      rows: [
        ['What clients see', 'One type with every method. Code never needs to know if it holds a leaf or a group.', 'Code that adds children must hold a `Menu`, not just a `MenuComponent`.'],
        ['A mistake such as adding to a dish', 'Compiles, then fails at run time (or does nothing).', 'Does not compile.'],
        ['Fits best when', 'Code builds and edits the tree generically, without knowing the kinds of node.', 'The tree is built in one place, then mostly read.'],
      ],
    },
    {
      kind: 'text',
      text: 'The original *Design Patterns* book chose transparency. We chose type safety, because the compiler catches the mistake, and a menu is built once and then mostly read. Whoever builds the menu knows it is building a `Menu`. Everyone who reads the menu needs only `MenuComponent`.',
    },
    {
      kind: 'think',
      question: 'How would Lakshmi’s festival combo, a dosa and a coffee for ₹20 less, fit in now?',
      answer: 'As one new class, `Combo`, that implements `MenuComponent` and returns its dishes’ sum minus 2000 paise. `Menu` does not change: to a menu, a combo is one more `MenuComponent`.',
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'list',
      items: [
        '**Use it when the data is a tree of parts and wholes**, and callers should not care which they hold. Menus, folders, organization charts, the parts list of a machine, shapes grouped in a drawing app.',
        '**Use it when operations combine results from below**: totals, counts, printing, searching, rendering.',
        '**Do not use it when the structure is flat.** A plain list of dishes needs no tree.',
        '**Do not force it when leaves and groups share little.** If half the interface makes no sense for a leaf, the shared type becomes vague. A smaller interface, or two separate types, is clearer.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Composite in the JDK',
      text: 'Java’s desktop toolkit, AWT, is built this way. Its documentation says: "A generic Abstract Window Toolkit(AWT) container object is a component that can contain other AWT components." In code, `Container` extends `Component`, and `Container.add(Component)` accepts buttons, labels and other containers alike. A window is a tree of components, and the toolkit lays out and draws it by walking that tree.',
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '[Decorator](lesson:decorator) has a similar shape, but holds exactly one object of the same interface and adds behavior to it. A composite holds many and combines their results.',
        '[Iterator](lesson:iterator) walks through the elements of a tree without the caller writing the recursion. [Visitor](lesson:visitor) adds new operations, such as exporting the menu, without editing every class.',
        '[Flyweight](lesson:flyweight) can share leaf objects that appear many times in a large tree, to save memory.',
        '[Chain of Responsibility](lesson:chain-of-responsibility) often runs along the tree: a request that a child cannot handle goes up to its parent.',
        'The [In-Memory File System](lesson:project-file-system) project uses Composite for directories and files.',
      ],
    },
  ],
  takeaways: [
    '**Composite** arranges objects in a tree and lets callers treat a single object and a group of objects the same way.',
    'The leaf and the composite implement one **component** interface, and the composite keeps its children as that type.',
    'Operations are recursive: a composite calls the same method on each child and combines the answers. Leaves end the recursion.',
    '`add` and `remove` on the component give transparency; on the composite only, they give type safety, so the compiler catches misuse.',
    'Use it for real part-whole trees. Guard against cycles, and do not force a shared interface on objects that have little in common.',
  ],
  explainIt:
    'Composite is for trees where callers should not care whether they hold one object or a group. Like a moving carton, a group weighs what everything inside it weighs. I define one interface, `MenuComponent`, with `getPricePaise` and `print`. A leaf, `MenuItem`, answers directly. A composite, `Menu`, keeps a list of `MenuComponent` children and answers by asking each child and combining the results, so sections can nest to any depth. I put `add` and `remove` on the composite only, so the compiler stops anyone adding children to a leaf. The costs: the shared interface must fit both kinds of object, and cycles must be guarded against.',
  references: [
    {
      title: 'Composite',
      url: 'https://refactoring.guru/design-patterns/composite',
      source: 'Refactoring.Guru',
      note: 'The pattern with diagrams, a step-by-step implementation and its relations to other patterns. Beginner friendly.',
    },
    {
      title: 'Composite pattern',
      url: 'https://en.wikipedia.org/wiki/Composite_pattern',
      source: 'Wikipedia',
      note: 'A summary that names the two designs, for transparency and for type safety, with the trade-off of each.',
    },
    {
      title: 'Class Container (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.desktop/java/awt/Container.html',
      source: 'Oracle JDK 21 API documentation',
      note: 'A real composite: an AWT component that holds other components, with its add and getComponents methods.',
    },
  ],
});
