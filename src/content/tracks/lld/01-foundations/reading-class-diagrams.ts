import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: building the MenuItem box, one compartment at a time ---------- */

const MI_FIELDS = ['name: String', 'pricePaise: long', 'available: boolean'];
const MI_PRIVATE_FIELDS = ['- name: String', '- pricePaise: long', '- available: boolean'];
const MI_METHODS = [
  '+ MenuItem(name: String, pricePaise: long)',
  '+ getName(): String',
  '+ getPricePaise(): long',
  '+ priceFor(quantity: int): long',
  '+ markSoldOut(): void',
  '+ isAvailable(): boolean',
];

/** Versions of the same box, swapped step by step at the same position. */
const miVersion = (id: string, members: string[], info: string, hidden = true): DiagramNode => ({
  id,
  label: 'MenuItem',
  kind: 'class',
  x: 230,
  y: 215,
  members,
  hidden,
  info,
});

const miName = miVersion('mi-0', [], 'The top compartment holds the class name, like the label on a room. A name in **PascalCase** (each word capitalized) is the convention in Java and TypeScript.', false);
const miFields = miVersion('mi-1', MI_FIELDS, 'The second compartment lists the fields, one per line, as `name: Type`.');
const miVisible = miVersion('mi-2', MI_PRIVATE_FIELDS, 'The minus sign marks each field as **private**: only code inside `MenuItem` can use it.');
const miMethods = miVersion('mi-3', [...MI_PRIVATE_FIELDS, '---', ...MI_METHODS], 'The third compartment lists the methods. The first line is the constructor: it has the class’s name and no return type.');
const miStatic = miVersion('mi-4', [...MI_PRIVATE_FIELDS, '---', ...MI_METHODS, '+ static formatPaise(paise: long): String'], 'The complete box. The underlined method is **static**: it belongs to the class, not to any one dish.');
const miSketch = miVersion('mi-5', ['- pricePaise: long', '---', '+ priceFor(quantity: int): long'], 'The same class, drawn for a conversation about pricing. Everything else is left out on purpose.');

const orderItem1: DiagramNode = {
  id: 'oi',
  label: 'OrderItem',
  kind: 'class',
  x: 600,
  y: 215,
  members: ['- menuItem: MenuItem', '- quantity: int', '---', '+ subtotalPaise(): long'],
  hidden: true,
  info: '**OrderItem**: one line of an order, such as "2 × Masala Dosa". Its field `menuItem` has the type `MenuItem`, another class from the same design.',
};

/* ---------- Diagram 2: interfaces, abstract classes and enums ---------- */

const paymentMethod: DiagramNode = {
  id: 'pm',
  label: 'PaymentMethod',
  kind: 'class',
  stereotype: 'interface',
  x: 180,
  y: 110,
  members: ['+ pay(amountPaise: long): boolean'],
  info: '**PaymentMethod** is an interface: a list of methods with no code behind them. Any class that can pay, by card or UPI, will provide `pay`. [Abstraction and interfaces](lesson:abstraction-and-interfaces) builds it.',
};

const orderStatus: DiagramNode = {
  id: 'status',
  label: 'OrderStatus',
  kind: 'class',
  stereotype: 'enum',
  x: 600,
  y: 110,
  members: ['PLACED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'],
  hidden: true,
  info: '**OrderStatus** is an enum: a type whose only possible values are the ones listed. An order’s status is always exactly one of these five.',
};

const notificationSender: DiagramNode = {
  id: 'sender',
  label: 'NotificationSender',
  kind: 'class',
  stereotype: 'abstract',
  x: 400,
  y: 320,
  members: ['- sentCount: int', '---', '+ send(to: String, text: String): void', '+ getSentCount(): int', '# abstract deliver(to: String, text: String): void'],
  hidden: true,
  info: '**NotificationSender** is an abstract class: it has a field and working methods, but one method, `deliver`, has no code. Classes such as an SMS sender or an email sender will fill it in.',
};

/* ---------- Diagram 3: a preview of the lines between classes ---------- */

const pOrder: DiagramNode = {
  id: 'order',
  label: 'Order',
  kind: 'class',
  x: 210,
  y: 90,
  members: ['- items: List<OrderItem>', '- status: OrderStatus', '---', '+ totalPaise(): long', '+ pay(method: PaymentMethod): boolean'],
  info: '**Order**: holds a list of order items and a status, adds up the total, and pays using any payment method.',
};

const pItem: DiagramNode = {
  id: 'item',
  label: 'OrderItem',
  kind: 'class',
  x: 210,
  y: 290,
  members: ['- menuItem: MenuItem', '- quantity: int', '---', '+ subtotalPaise(): long'],
  hidden: true,
  info: '**OrderItem**: one line of an order. It lives only inside its order.',
};

const pMenu: DiagramNode = {
  id: 'menu',
  label: 'MenuItem',
  kind: 'class',
  x: 210,
  y: 462,
  members: ['- name: String', '- pricePaise: long'],
  hidden: true,
  info: '**MenuItem**: one dish, such as the ₹90 masala dosa. Many order items, in many orders, can refer to the same dish. Its methods are left out here.',
};

const pStatus: DiagramNode = {
  id: 'st',
  label: 'OrderStatus',
  kind: 'class',
  stereotype: 'enum',
  x: 480,
  y: 440,
  members: ['PLACED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'],
  hidden: true,
  info: '**OrderStatus**: the five values an order’s status can take.',
};

const pMethod: DiagramNode = {
  id: 'method',
  label: 'PaymentMethod',
  kind: 'class',
  stereotype: 'interface',
  x: 620,
  y: 100,
  members: ['+ pay(amountPaise: long): boolean'],
  hidden: true,
  info: '**PaymentMethod**: the interface every way of paying provides.',
};

const pCard: DiagramNode = {
  id: 'card',
  label: 'CardPayment',
  kind: 'class',
  x: 620,
  y: 280,
  members: ['- cardNumber: String', '---', '+ pay(amountPaise: long): boolean'],
  hidden: true,
  info: '**CardPayment**: one way of paying. It provides the `pay` method that `PaymentMethod` lists.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Priya has just joined Arjun’s team, and he wants her opinion on the order design before he writes the code. A dozen files would take her an hour to read. A paragraph would be vague about details such as "what does `pay` return?".\n\nInstead, he draws six boxes and a few lines on the whiteboard. Within ten minutes Priya points at the `Order` box. “There is a `totalPaise()` method, but no `total` field. Where is the total kept?” A sharp question, and nobody has written a line of code yet.\n\nThat drawing is a **class diagram**. It shows each class as a box with its fields and methods, and draws lines between classes that work together. One page shows the shape of a whole design.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A floor plan for code',
      text: 'A flat listed for rent often comes with a floor plan. Each room is a labelled box: Bedroom 2, Kitchen, Balcony. A thin arc shows where a door swings, and a double line marks a window. Learn those symbols once, and you can read the plan of any flat.\n\nA floor plan also leaves things out. It does not show the fridge, and nobody thinks the flat has no fridge. It shows just enough to judge the layout.',
    },
    {
      kind: 'table',
      caption: 'Every part of a floor plan has a partner in a class diagram.',
      columns: ['On a floor plan', 'In a class diagram'],
      rows: [
        ['A room with its label', 'A class box with the class name on top'],
        ['What is written inside a room: its size', 'The fields and methods inside the box'],
        ['Door and window symbols, the same on every plan', 'Symbols such as `+`, `-` and «interface», the same in every diagram'],
        ['Doors between rooms', 'Lines between boxes'],
        ['The fridge that is not drawn', 'Members left out because they do not matter here'],
      ],
    },
    {
      kind: 'text',
      text: '**Learn the symbols once, and you can read any team’s design in minutes.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'UML', meaning: 'The Unified Modeling Language: a standard set of diagram types for describing software. The class diagram is the one you will use most.' },
        { term: 'Class diagram', meaning: 'A UML diagram of classes, their members and the relationships between them. It shows structure, not what happens over time.' },
        { term: 'Compartment', meaning: 'One horizontal section of a class box: the name, the fields, or the methods.' },
        { term: 'Visibility', meaning: 'Which code may use a member: any code, only the class itself, or something in between. Shown by a symbol such as `+` or `-`.' },
        { term: 'Signature', meaning: 'A method’s name, its parameters with their types, and its return type.' },
        { term: 'Stereotype', meaning: 'A word in guillemets (« ») above a name that says what kind of box it is, such as «interface». Strictly, UML calls built-in words like «interface» keywords, but many people call them all stereotypes.' },
      ],
    },
    { kind: 'heading', text: 'One box, three compartments' },
    {
      kind: 'text',
      text: 'Here is the `MenuItem` class from [Classes and objects](lesson:classes-and-objects): a dish with a name, a price in paise and a sold-out flag. We draw it as a UML box, one part at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the MenuItem box',
        width: 800,
        height: 420,
        nodes: [miName, miFields, miVisible, miMethods, miStatic, miSketch, orderItem1],
        steps: [
          {
            title: 'The name',
            caption: 'The top compartment holds the class name. This box alone already says "the design has a class called `MenuItem`", the way a room label says "there is a kitchen".',
            focus: ['mi-0'],
          },
          {
            title: 'Fields, as name: Type',
            caption: 'The second compartment lists the fields. UML writes the name first, then a colon, then the type: `pricePaise: long`. That is the reverse of Java’s `long pricePaise`, and the same order as TypeScript.',
            hide: ['mi-0'],
            show: ['mi-1'],
            focus: ['mi-1'],
            inspect: [{ label: 'Read it aloud', content: 'pricePaise: long\n  -> a field named pricePaise, of type long', language: 'text' }],
          },
          {
            title: 'Visibility symbols',
            caption: 'A symbol in front of each member says who may use it. `-` means private: only `MenuItem`’s own code. All three fields are private, exactly as in the code.',
            hide: ['mi-1'],
            show: ['mi-2'],
            focus: ['mi-2'],
            inspect: [{ label: 'The four symbols', content: '+  public     any code\n-  private    only this class\n#  protected  this class and its subclasses\n~  package    classes in the same package', language: 'text' }],
          },
          {
            title: 'Methods, as signatures',
            caption: 'The third compartment lists the methods: `name(parameter: Type): ReturnType`. The first line is the constructor. It has the class’s name and no return type.',
            hide: ['mi-2'],
            show: ['mi-3'],
            focus: ['mi-3'],
            inspect: [{ label: 'Read it aloud', content: '+ priceFor(quantity: int): long\n  -> a public method priceFor that takes an int\n     called quantity and returns a long', language: 'text' }],
          },
          {
            title: 'Static members are underlined',
            caption: 'A **static** member belongs to the class, not to each object. UML shows that by underlining it. `formatPaise` is the static helper from the last lesson that turns paise into text such as "₹180.00".',
            hide: ['mi-3'],
            show: ['mi-4'],
            focus: ['mi-4'],
            inspect: [{ label: 'Read it aloud', content: '+ formatPaise(paise: long): String   (underlined)\n  -> a public static method: call it as\n     MenuItem.formatPaise(18000)', language: 'text' }],
          },
          {
            title: 'A type can be another class',
            caption: 'In `OrderItem`, the field `menuItem` has the type `MenuItem`. Types are not only `int` or `String`: any class in the design can be a type.',
            show: ['oi'],
            focus: ['mi-4', 'oi'],
          },
          {
            title: 'Show only what the reader needs',
            caption: 'Real diagrams leave members out. To discuss pricing, this box keeps one field and one method. A missing member does not mean the class lacks it, just as a plan without a fridge does not mean the flat has none.',
            hide: ['mi-4', 'oi'],
            show: ['mi-5'],
            focus: ['mi-5'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Here is the code that the complete box describes. Compare them line by line: each field and each method in the code has one line in the box.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuItem.java',
      caption: 'The code behind the complete MenuItem box.',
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

    public long priceFor(int quantity) {
        return pricePaise * quantity;
    }

    public void markSoldOut() {
        available = false;
    }

    public boolean isAvailable() {
        return available;
    }

    public static String formatPaise(long paise) {
        return String.format("₹%d.%02d", paise / 100, paise % 100);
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

  priceFor(quantity: number): number {
    return this.pricePaise * quantity;
  }

  markSoldOut(): void {
    this.available = false;
  }

  isAvailable(): boolean {
    return this.available;
  }

  static formatPaise(paise: number): string {
    const rupees = Math.floor(paise / 100);
    const rest = String(paise % 100).padStart(2, '0');
    return \`₹\${rupees}.\${rest}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice what the box leaves out: that `available` starts as `true`, and how `formatPaise` builds its text. The box tells you *what* a class has and offers. The code tells you *how*.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Types in this course’s diagrams',
      text: 'UML lets you write types in any language’s style. This course writes them the Java way: `long`, `int`, `boolean`, `String`, `List<OrderItem>`. In TypeScript terms, read `long` and `int` as `number`, `String` as `string`, and `List<OrderItem>` as `OrderItem[]`. Strict UML writes a list as `items: OrderItem[*]`, where `[*]` means "any number of". You will see both styles in the wild.',
    },
    { kind: 'heading', text: 'The visibility symbols' },
    {
      kind: 'text',
      text: 'Each language spells visibility its own way. The diagram symbols are the same for all of them.',
    },
    {
      kind: 'table',
      columns: ['Symbol', 'Meaning', 'Java', 'TypeScript'],
      rows: [
        ['`+`', 'Public: any code may use it', '`public`', '`public`, or no keyword (members are public by default)'],
        ['`-`', 'Private: only the class itself', '`private`', '`private`, or a `#` before the name'],
        ['`#`', 'Protected: the class and its subclasses', '`protected` (also open to the same package)', '`protected`'],
        ['`~`', 'Package: classes in the same package', 'No keyword at all (called package-private)', 'No equivalent'],
      ],
    },
    {
      kind: 'text',
      text: 'In Java, `protected` also lets every class in the same package use the member, not only subclasses. A **subclass** is a class built on top of another one, covered in [Inheritance](lesson:inheritance). And in TypeScript, `private` is checked only when the code is compiled, while `#` privacy is enforced when the program runs. [Encapsulation](lesson:encapsulation) shows the difference.\n\n**A plus sign opens a member to everyone. A minus sign keeps it inside the class.**',
    },
    { kind: 'heading', text: 'Interfaces, abstract classes and enums' },
    {
      kind: 'text',
      text: 'Not every box is a plain class. A stereotype above the name tells you which kind of box you are reading. Three kinds come up constantly. Interfaces and abstract classes get full lessons later; for now, just learn to recognize them.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Three special kinds of box',
        width: 800,
        height: 420,
        nodes: [paymentMethod, orderStatus, notificationSender],
        steps: [
          {
            title: '«interface»: a promise of methods',
            caption: 'An **interface** lists methods without code. Any class that implements `PaymentMethod` promises to provide `pay(amountPaise: long): boolean`. Interfaces usually have only a method compartment.',
            focus: ['pm'],
            inspect: [{ label: 'Read it aloud', content: '«interface» PaymentMethod\n  -> anything that can pay an amount in paise\n     and report whether it worked', language: 'text' }],
          },
          {
            title: '«abstract»: a class with gaps',
            caption: 'An **abstract class** cannot be created on its own with `new`. It usually has fields and working methods, plus some methods with no code yet. UML marks it by writing the name in italics, or by adding `{abstract}` after or below the name. Italics are easy to miss, so this course writes «abstract» above the name.',
            show: ['sender'],
            focus: ['sender'],
          },
          {
            title: 'Abstract methods are in italics',
            caption: 'The last line, `deliver`, is in italics: it is an **abstract method**, with a signature but no code. A class that fills it in, such as an SMS sender, decides how the text is delivered. The `#` makes it protected.',
            focus: ['sender'],
            inspect: [{ label: 'Read it aloud', content: '# deliver(to: String, text: String): void   (italic)\n  -> a protected method with no code here;\n     each subclass must provide it', language: 'text' }],
          },
          {
            title: '«enum»: a fixed list of values',
            caption: 'An **enum** (short for enumeration) is a type with a fixed set of named values. An `OrderStatus` is always one of these five, never anything else. The values go in a compartment below the name, one per line.',
            show: ['status'],
            focus: ['status'],
          },
          {
            title: 'Telling them apart at a glance',
            caption: 'Read the stereotype first. It tells you whether the box is a promise, a class with gaps or a list of values, before you read a single member.',
            focus: ['pm', 'status', 'sender'],
            inspect: [{ label: 'Quick guide', content: '«interface»  methods only, no code: a promise\n«abstract»   name in italics: cannot be created, has gaps\n«enum»       a fixed list of named values\n(no label)   an ordinary class', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Here are the three boxes as code, one file each. First the interface. It has a single method signature ending in a semicolon, with no body. Card payments and UPI payments will each provide that body in their own way.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentMethod.java',
      caption: 'The «interface» box: a method signature and no code.',
      code: `public interface PaymentMethod {
    boolean pay(long amountPaise);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'paymentMethod.ts',
          code: `interface PaymentMethod {
  pay(amountPaise: number): boolean;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Next the enum. The UML standard’s keyword for it is «enumeration», and tools that follow the standard show that word. This course writes the shorter «enum»; read the two as the same. Java has an `enum` keyword. In TypeScript, an enum here is a union of string values: a type whose only allowed values are the strings listed.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderStatus.java',
      caption: 'The «enum» box: five named values and nothing else.',
      code: `public enum OrderStatus {
    PLACED, PREPARING, OUT_FOR_DELIVERY, DELIVERED, CANCELLED
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderStatus.ts',
          code: `type OrderStatus = 'PLACED' | 'PREPARING' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Last, the abstract class. Notice the word `abstract` twice: on the class, and on `deliver`, the method with no body. The private field `sentCount` matches the `-` line in the box, and the protected `deliver` matches the `#` line.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NotificationSender.java',
      caption: 'The «abstract» box: working code with one gap.',
      code: `public abstract class NotificationSender {
    private int sentCount;

    public void send(String to, String text) {
        deliver(to, text);
        sentCount++;
    }

    public int getSentCount() {
        return sentCount;
    }

    // No body: each subclass decides how to deliver.
    protected abstract void deliver(String to, String text);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'notificationSender.ts',
          code: `abstract class NotificationSender {
  private sentCount = 0;

  send(to: string, text: string): void {
    this.deliver(to, text);
    this.sentCount++;
  }

  getSentCount(): number {
    return this.sentCount;
  }

  // No body: each subclass decides how to deliver.
  protected abstract deliver(to: string, text: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`send` does the shared work: it calls `deliver`, then counts the message. An SMS sender and an email sender would each fill in only the gap.\n\n**Read the word above the name before you read anything else in the box.**',
    },
    {
      kind: 'think',
      question: 'Back to Priya’s question. The `Order` box shows `+ totalPaise(): long` but no `total` field. Is the diagram missing something?',
      answer: 'Not necessarily. A method in the box tells you what you can ask the class, not how it answers. `totalPaise()` can add up the order items each time it is called, with no field at all. That is often better: a stored total can fall out of date when an item is added, while a calculated one cannot. Fields describe what an object stores. Methods describe what it can do.',
    },
    { kind: 'heading', text: 'A first look at the lines between boxes' },
    {
      kind: 'text',
      text: 'On a floor plan, doors show how rooms connect. In a class diagram, lines show how classes depend on each other, and the shape at each end carries the meaning. [Relationships between classes](lesson:class-relationships) covers every kind in depth. For now, here is Arjun’s whiteboard drawing, one line at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Part of the food delivery app',
        width: 800,
        height: 540,
        nodes: [pOrder, pItem, pMenu, pStatus, pMethod, pCard],
        edges: [
          { id: 'order-item', from: 'order', to: 'item', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'item-menu', from: 'item', to: 'menu', relation: 'association', toLabel: '1', hidden: true },
          { id: 'order-st', from: 'order', to: 'st', relation: 'association', toLabel: '1', hidden: true },
          { id: 'order-method', from: 'order', to: 'method', relation: 'dependency', hidden: true },
          { id: 'card-method', from: 'card', to: 'method', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'Start with Order',
            caption: 'One box. Its fields mention two other types, `OrderItem` and `OrderStatus`, and one method takes a `PaymentMethod`. Each of those becomes a line.',
            focus: ['order'],
          },
          {
            title: 'A filled diamond: owns its parts',
            caption: 'The filled diamond sits at the whole, `Order`. Read it as "an order is made of order items", like the lines on a bill. Items are created by their order and disappear with it. The numbers say one order has `0..*` items: zero or more. A new order starts empty.',
            show: ['item', 'order-item'],
            focus: ['order', 'item'],
            activeEdges: ['order-item'],
          },
          {
            title: 'A plain arrow: knows about',
            caption: 'A solid line with an open arrowhead means "holds a reference to". Each order item refers to exactly `1` menu item. The menu item does not belong to the order item: the masala dosa stays on the menu after the order is gone.',
            show: ['menu', 'item-menu'],
            focus: ['item', 'menu'],
            activeEdges: ['item-menu'],
          },
          {
            title: 'A field of enum type',
            caption: 'The `status` field refers to one `OrderStatus` value, drawn as the same kind of arrow. Many diagrams leave lines to enums out and rely on the field’s type instead.',
            show: ['st', 'order-st'],
            focus: ['order', 'st'],
            activeEdges: ['order-st'],
          },
          {
            title: 'A dashed arrow: uses for a moment',
            caption: 'A dashed line with an open arrowhead means "uses briefly". `Order` receives a `PaymentMethod` as a parameter of `pay` and does not keep it in a field.',
            show: ['method', 'order-method'],
            focus: ['order', 'method'],
            activeEdges: ['order-method'],
          },
          {
            title: 'A dashed line with a hollow triangle: implements',
            caption: 'The hollow triangle points at the interface. Read it as "`CardPayment` implements `PaymentMethod`": it provides the `pay` method the interface promises.',
            show: ['card', 'card-method'],
            focus: ['card', 'method'],
            activeEdges: ['card-method'],
          },
          {
            title: 'Reading the whole picture',
            caption: 'Notice what is missing: no line runs from `Order` to `CardPayment`. `Order` knows only the interface, so UPI or wallet payments can be added without touching it. That idea is the subject of [Abstraction and interfaces](lesson:abstraction-and-interfaces).',
            focus: ['order', 'item', 'menu', 'st', 'method', 'card'],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'The line ends you just met. The full set, with code for each, is in Relationships between classes.',
      columns: ['Line', 'Read it as', 'In the diagram'],
      rows: [
        ['Solid, filled diamond at one end', '"is made of": the parts live and die with the whole', '`Order` ◆── `OrderItem`'],
        ['Solid, open arrowhead', '"holds a reference to"', '`OrderItem` ──> `MenuItem`'],
        ['Dashed, open arrowhead', '"uses briefly", for example as a parameter', '`Order` - - > `PaymentMethod`'],
        ['Dashed, hollow triangle', '"implements" an interface', '`CardPayment` - - ▷ `PaymentMethod`'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'A sketch, not a blueprint',
      text: 'Most teams use class diagrams the way Arjun used the whiteboard: quick sketches of one part of a design, not complete specifications. Martin Fowler puts it simply in [UML as Sketch](https://martinfowler.com/bliki/UmlAsSketch.html): "The essence of sketching is selectivity." Draw the classes and members that matter for the question at hand, and leave the rest out.',
    },
  ],
  takeaways: [
    'A UML class box has three compartments: the name, the fields as `name: Type`, and the methods as `name(param: Type): ReturnType`.',
    'Visibility symbols: `+` public, `-` private, `#` protected, `~` package.',
    'Static members are underlined. Abstract classes and abstract methods are in italics.',
    'A stereotype above the name marks special boxes: «interface» (methods only), «abstract» (cannot be created directly, has gaps), «enum» (a fixed list of values).',
    'Lines show relationships, and their ends carry the meaning: diamonds for "made of", arrows for "refers to" or "uses", hollow triangles for "implements".',
    'Like a floor plan without the furniture, a diagram is selective. A member that is not drawn may still exist.',
  ],
  explainIt:
    'A UML class diagram shows each class as a box with three compartments: the name, the fields written as `name: Type`, and the methods written as signatures with parameter and return types. A symbol in front of each member shows its visibility: plus for public, minus for private, hash for protected and tilde for package. Static members are underlined, abstract ones are in italics, and stereotypes such as «interface» or «enum» mark special kinds of type. Lines between boxes show relationships, such as a filled diamond for a whole that owns its parts, or a hollow triangle for implementing an interface. I draw only the classes and members that matter for the discussion, as a sketch rather than a full specification.',
  references: [
    {
      title: 'About the Unified Modeling Language Specification Version 2.5.1',
      url: 'https://www.omg.org/spec/UML/2.5.1/',
      source: 'Object Management Group (OMG)',
      note: 'The official UML standard (December 2017). Long and formal: use it to settle a notation question, not to learn from.',
    },
    {
      title: 'UML As Sketch',
      url: 'https://martinfowler.com/bliki/UmlAsSketch.html',
      source: 'Martin Fowler',
      note: 'A short page on using UML to communicate, which is how most teams use it.',
    },
    {
      title: 'Controlling Access to Members of a Class',
      url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'Java’s four access levels in one table, matching the four UML visibility symbols.',
    },
  ],
});
