import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 0: the first version, everyone makes their own ---------- */

const bPricing: DiagramNode = {
  id: 'pricing',
  label: 'pricing: DeliveryPricing',
  kind: 'object',
  x: 135,
  y: 90,
  w: 236,
  info: 'A `DeliveryPricing` object. In the first version it writes `new AppConfig()` whenever it needs a setting.',
};

const bOrders: DiagramNode = {
  id: 'orders',
  label: 'orders: OrderService',
  kind: 'object',
  x: 135,
  y: 290,
  w: 236,
  info: 'An `OrderService` object, in another part of the app. It also writes `new AppConfig()`.',
};

const bFirst: DiagramNode = {
  id: 'cfg1',
  label: 'forPricing: AppConfig',
  kind: 'object',
  x: 430,
  y: 90,
  w: 210,
  hidden: true,
  info: 'The AppConfig object that `DeliveryPricing` created. It holds the values from the file as they were when it was read.',
};

const bSecond: DiagramNode = {
  id: 'cfg2',
  label: 'forOrders: AppConfig',
  kind: 'object',
  x: 430,
  y: 290,
  w: 210,
  hidden: true,
  info: 'A second AppConfig object, created by `OrderService`. It read the same file again.',
};

const bFile: DiagramNode = {
  id: 'file',
  label: 'app.properties',
  sublabel: 'settings file',
  kind: 'file',
  x: 685,
  y: 190,
  w: 160,
  info: 'The settings file: the delivery fee, the free-delivery amount and more. Reading and parsing it is slow next to reading a field.',
};

/* ---------- Diagram 1: the structure, built up ---------- */

const FEE_FIELD = '- deliveryFeePaise: long';
const FEE_GETTER = '+ getDeliveryFeePaise(): long';

const cConfigPublic: DiagramNode = {
  id: 'cfg1',
  label: 'AppConfig',
  kind: 'class',
  x: 560,
  y: 210,
  members: [FEE_FIELD, '---', '+ AppConfig()', FEE_GETTER],
  info: '**AppConfig** as an ordinary class, shown with one of its settings. Its constructor is public, so any code can write `new AppConfig()` and read the file again.',
};

const cConfigPrivate: DiagramNode = {
  id: 'cfg2',
  label: 'AppConfig',
  kind: 'class',
  x: 560,
  y: 210,
  hidden: true,
  members: [FEE_FIELD, '---', '- AppConfig()', FEE_GETTER],
  info: '**AppConfig** with a private constructor (the `-` sign). Only code inside the class can create an AppConfig now.',
};

const cConfigField: DiagramNode = {
  id: 'cfg3',
  label: 'AppConfig',
  kind: 'class',
  x: 560,
  y: 210,
  hidden: true,
  members: ['- static instance: AppConfig', FEE_FIELD, '---', '- AppConfig()', FEE_GETTER],
  info: '**AppConfig** with a private static field, `instance`. It is underlined because it is static: there is one copy for the whole program, and it will hold the one object.',
};

const cConfigSingleton: DiagramNode = {
  id: 'cfg4',
  label: 'AppConfig',
  kind: 'class',
  x: 560,
  y: 210,
  hidden: true,
  members: ['- static instance: AppConfig', FEE_FIELD, '---', '- AppConfig()', '+ static getInstance(): AppConfig', FEE_GETTER],
  info: '**AppConfig** as a Singleton: a private constructor, a private static field for the one instance, and a public static method that returns it.',
};

const cPricing: DiagramNode = {
  id: 'pricing',
  label: 'DeliveryPricing',
  kind: 'class',
  x: 170,
  y: 110,
  hidden: true,
  members: ['---', '+ feeFor(totalPaise: long): long'],
  info: '**DeliveryPricing** works out the delivery fee for an order. It needs the fee from the configuration.',
};

const cOrders: DiagramNode = {
  id: 'orders',
  label: 'OrderService',
  kind: 'class',
  x: 170,
  y: 320,
  hidden: true,
  members: ['---', '+ checkout(totalPaise: long): void'],
  info: '**OrderService** places orders. It also reads settings from the configuration.',
};

/* ---------- Diagram 2: two callers, one object ---------- */

const rPricing: DiagramNode = {
  id: 'pricing',
  label: 'pricing: DeliveryPricing',
  kind: 'object',
  x: 135,
  y: 90,
  w: 236,
  info: 'A `DeliveryPricing` object. It calls `AppConfig.getInstance()` when it needs the delivery fee.',
};

const rOrders: DiagramNode = {
  id: 'orders',
  label: 'orders: OrderService',
  kind: 'object',
  x: 135,
  y: 290,
  w: 236,
  info: 'An `OrderService` object. It also calls `AppConfig.getInstance()`, from a different part of the program.',
};

const rClass: DiagramNode = {
  id: 'cls',
  label: 'AppConfig',
  sublabel: 'the class itself',
  kind: 'class',
  x: 430,
  y: 190,
  w: 150,
  info: 'The **class** `AppConfig`, not an object. Its static field `instance` and static method `getInstance()` belong to the class, so they exist before any AppConfig object does.',
};

const rConfig: DiagramNode = {
  id: 'config',
  label: 'config: AppConfig',
  kind: 'object',
  x: 675,
  y: 190,
  w: 180,
  hidden: true,
  info: 'The one `AppConfig` object. It holds the settings read from the file: the control tower of our app.',
};

/* ---------- Diagram 3: the race ---------- */

const tA: DiagramNode = {
  id: 'ta',
  label: 'Thread A',
  sublabel: 'request 1',
  kind: 'worker',
  x: 110,
  y: 100,
  info: 'A **thread**: one path of execution through the code. Thread A is handling Ravi’s request.',
};

const tB: DiagramNode = {
  id: 'tb',
  label: 'Thread B',
  sublabel: 'request 2',
  kind: 'worker',
  x: 110,
  y: 300,
  info: 'A second thread, handling Meera’s request at the same moment.',
};

const tClass: DiagramNode = {
  id: 'cls',
  label: 'AppConfig',
  sublabel: 'static instance',
  kind: 'class',
  x: 400,
  y: 200,
  w: 150,
  info: 'The `AppConfig` class with the lazy `getInstance()` from above: check `instance == null`, then create. Two separate steps, with nothing stopping another thread between them.',
};

const tFirst: DiagramNode = {
  id: 'first',
  label: 'first: AppConfig',
  kind: 'object',
  x: 670,
  y: 100,
  w: 180,
  hidden: true,
  info: 'The AppConfig object created by thread A.',
};

const tSecond: DiagramNode = {
  id: 'second',
  label: 'second: AppConfig',
  kind: 'object',
  x: 670,
  y: 300,
  w: 180,
  hidden: true,
  info: 'A second AppConfig object, created by thread B. A Singleton should never have this: it is the second control tower.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Meera looks after the backend of a food delivery app. Its settings live in one file, `app.properties`: the delivery fee (₹30), the order value that earns free delivery (₹199), the address of the payment provider. A dozen classes need these settings. In the first version, each class simply writes `new AppConfig()`, and every new object reads the file again.\n\nIt is Friday, and it starts raining at 7 pm. The operations team lowers the delivery fee to ₹25 for the evening. The cart page creates a fresh `AppConfig` and shows Ravi ₹25. The pricing code made its own copy at 9 am and still charges ₹30. Ravi sees one number and pays another.',
    },
    { kind: 'heading', text: 'The first version: everyone makes their own' },
    {
      kind: 'text',
      text: 'Here is that first version, with two of the settings. The constructor prints a line where a real app would open and parse the file, so you can watch each read happen. Money is stored as whole paise: ₹30 is 3000 paise, and ₹199 is 19900.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AppConfig.java',
      caption: 'The problem: anyone can create an AppConfig, and each one reads the file.',
      code: `public class AppConfig {
    private final long deliveryFeePaise;
    private final long freeDeliveryFromPaise;

    public AppConfig() {
        System.out.println("Reading app.properties");
        // Simplified: a real app would parse the file here.
        this.deliveryFeePaise = 3000;
        this.freeDeliveryFromPaise = 19900;
    }

    public long getDeliveryFeePaise() {
        return deliveryFeePaise;
    }

    public long getFreeDeliveryFromPaise() {
        return freeDeliveryFromPaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'appConfig.ts',
          code: `class AppConfig {
  private readonly deliveryFeePaise: number;
  private readonly freeDeliveryFromPaise: number;

  constructor() {
    console.log('Reading app.properties');
    // Simplified: a real app would parse the file here.
    this.deliveryFeePaise = 3000;
    this.freeDeliveryFromPaise = 19900;
  }

  getDeliveryFeePaise(): number {
    return this.deliveryFeePaise;
  }

  getFreeDeliveryFromPaise(): number {
    return this.freeDeliveryFromPaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice the public constructor. Nothing in this class says “read me once”. Two parts of the app now each create one, the way `DeliveryPricing` and `OrderService` would.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Two objects, two reads of the same file.',
      code: `AppConfig forPricing = new AppConfig();
AppConfig forOrders = new AppConfig();
System.out.println(forPricing == forOrders);
// Reading app.properties
// Reading app.properties
// false`,
      alternatives: [
        {
          language: 'ts',
          code: `const forPricing = new AppConfig();
const forOrders = new AppConfig();
console.log(forPricing === forOrders);
// Reading app.properties
// Reading app.properties
// false`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Two `new` calls built two objects, and each one read the file. `false` says the two variables point at different objects. Here is the same run, one step at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Everyone makes their own',
        width: 800,
        height: 380,
        nodes: [bPricing, bOrders, bFirst, bSecond, bFile],
        edges: [
          { id: 'p-c1', from: 'pricing', to: 'cfg1', hidden: true },
          { id: 'o-c2', from: 'orders', to: 'cfg2', hidden: true },
          { id: 'c1-f', from: 'cfg1', to: 'file', hidden: true },
          { id: 'c2-f', from: 'cfg2', to: 'file', hidden: true },
        ],
        steps: [
          {
            title: 'Two classes need a setting',
            caption: 'In the first version, any class that needs a setting writes `new AppConfig()`. Watch two of them do it, from two parts of the app.',
            focus: ['pricing', 'orders'],
          },
          {
            title: 'DeliveryPricing makes one',
            caption: '`DeliveryPricing` needs the delivery fee, so it runs `new AppConfig()`. The constructor is public, so nothing stops it.',
            show: ['cfg1', 'p-c1'],
            focus: ['pricing', 'cfg1'],
            activeEdges: ['p-c1'],
            packets: [{ path: ['pricing', 'cfg1'], label: 'new AppConfig()' }],
          },
          {
            title: 'It reads the file',
            caption: 'The new object’s constructor reads `app.properties` and keeps the values it found: a ₹30 delivery fee.',
            show: ['c1-f'],
            focus: ['cfg1', 'file'],
            activeEdges: ['c1-f'],
            nodeState: { cfg1: { badge: 'fee 3000' } },
            packets: [{ path: ['file', 'cfg1'], label: 'fee 3000', tone: 'data' }],
            inspect: [{ label: 'Console', content: 'Reading app.properties', language: 'text' }],
          },
          {
            title: 'OrderService makes another',
            caption: '`OrderService` needs a setting too. It has no way to find the first object, so it runs `new AppConfig()` again.',
            show: ['cfg2', 'o-c2'],
            focus: ['orders', 'cfg2'],
            activeEdges: ['o-c2'],
            packets: [{ path: ['orders', 'cfg2'], label: 'new AppConfig()' }],
          },
          {
            title: 'The file is read again',
            caption: 'The second constructor reads the same file a second time and keeps its own copy of the values.',
            show: ['c2-f'],
            focus: ['cfg2', 'file'],
            activeEdges: ['c2-f'],
            nodeState: { cfg1: { badge: 'fee 3000' }, cfg2: { badge: 'fee 3000' } },
            packets: [{ path: ['file', 'cfg2'], label: 'fee 3000', tone: 'data' }],
            inspect: [{ label: 'Console', content: 'Reading app.properties\nReading app.properties', language: 'text' }],
          },
          {
            title: 'Two copies of one truth',
            caption: 'Two objects, two reads, and nothing stops a third. If the file changes between two reads, as it did at 7 pm on Friday, the copies disagree: Ravi sees ₹25 and pays ₹30.',
            focus: ['cfg1', 'cfg2', 'file'],
            activeEdges: ['c1-f', 'c2-f'],
            nodeState: { cfg1: { badge: 'copy 1' }, cfg2: { tone: 'warn', badge: 'copy 2' } },
            inspect: [{ label: 'Check', content: 'forPricing == forOrders   -> false', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'list',
      items: [
        '**Wasted work.** Reading and parsing a file is slow next to reading a field. Fifty classes means fifty reads.',
        '**Copies can disagree.** That is Ravi’s Friday: an object made at 9 am and one made at 7 pm hold different fees. Reloading settings safely while the app runs is a separate problem. First, everyone must at least share one copy.',
        '**Nothing stops it.** The constructor is public, so the rule “read the file once” lives only in people’s heads.',
      ],
    },
    {
      kind: 'text',
      text: '**If the code allows a second copy, sooner or later someone makes one.**',
    },
    { kind: 'heading', text: 'One tower, many pilots' },
    {
      kind: 'text',
      text: 'What do we actually want? One `AppConfig` object, created once, that every class can reach. And the class itself should make sure nobody creates a second one by mistake.\n\nThis idea has a name: the **Singleton** pattern. The *Design Patterns* book (1994) gives its intent in one line: "Ensure a class only has one instance, and provide a global point of access to it." That is two promises: only one, and reachable from anywhere.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'One control tower',
      text: 'A busy airport has exactly one control tower. Every pilot talks to it on the same radio frequency, printed on every chart. No airline can put up a tower of its own.\n\nWhy so strict? Picture two towers. One clears a plane to land on the main runway while the other clears a different plane to take off from it. One source of truth is the whole point.',
    },
    {
      kind: 'table',
      caption: 'Each part of the airport has a partner in the design.',
      columns: ['At the airport', 'In the pattern', 'In the food app'],
      rows: [
        ['The one control tower', 'The **single instance**', 'The one `AppConfig` object'],
        ['No airline may build its own tower', 'A **private constructor**', '`private AppConfig()`'],
        ['The frequency printed on every chart', 'The **global access point**', '`AppConfig.getInstance()`'],
      ],
    },
    {
      kind: 'text',
      text: '**Everyone talks to the same tower, and nobody can build a second one.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Singleton', meaning: 'A class that allows only one object of itself to exist, and gives the whole program a way to reach that object.' },
        { term: 'Global access point', meaning: 'A way to reach something from anywhere in the program without it being passed in. Here, a public static method such as `AppConfig.getInstance()`.' },
        { term: 'Lazy initialization', meaning: 'Creating an object only when it is first needed, not earlier.' },
        { term: 'Eager initialization', meaning: 'Creating an object up front, before anyone asks for it.' },
        { term: 'Thread', meaning: 'One path of execution through a program. A server often runs many threads at once, for example one per customer request.' },
        { term: 'Thread-safe', meaning: 'Code is thread-safe when it still behaves correctly while several threads run it at the same time.' },
      ],
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'A Singleton needs three pieces: a constructor nobody outside can call, a static field to hold the one object, and a static method that hands it out. Here they are, added one at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Turning AppConfig into a Singleton',
        width: 800,
        height: 420,
        nodes: [cConfigPublic, cConfigPrivate, cConfigField, cConfigSingleton, cPricing, cOrders],
        edges: [
          { id: 'pricing-cfg', from: 'pricing', to: 'cfg4', relation: 'dependency', hidden: true },
          { id: 'orders-cfg', from: 'orders', to: 'cfg4', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'An ordinary class',
            caption: 'Here is `AppConfig` with one of its settings. Its constructor is public, marked `+`, so any code anywhere can create as many AppConfig objects as it likes.',
            focus: ['cfg1'],
          },
          {
            title: 'Lock the constructor',
            caption: 'The constructor becomes private, marked `-`. Now `new AppConfig()` compiles only inside the class itself. Like an airline that wants its own tower, code outside has no way left to build one.',
            hide: ['cfg1'],
            show: ['cfg2'],
            focus: ['cfg2'],
          },
          {
            title: 'A place for the one object',
            caption: 'A private **static** field, `instance`, will hold the single object. It is underlined because it is static: it belongs to the class, so the whole program shares one copy.',
            hide: ['cfg2'],
            show: ['cfg3'],
            focus: ['cfg3'],
            inspect: [{ label: 'Read it aloud', content: '- static instance: AppConfig   (underlined)\n  -> one private field, shared by the whole\n     program, that holds an AppConfig', language: 'text' }],
          },
          {
            title: 'The global access point',
            caption: 'A public static method, `getInstance()`, returns the object in `instance`, creating it the first time if needed. This is the frequency on every chart: callers use the class name, `AppConfig.getInstance()`.',
            hide: ['cfg3'],
            show: ['cfg4'],
            focus: ['cfg4'],
          },
          {
            title: 'DeliveryPricing uses it',
            caption: 'The dashed arrow means “uses”: inside `feeFor`, `DeliveryPricing` calls `AppConfig.getInstance()` to read the fee.',
            show: ['pricing', 'pricing-cfg'],
            focus: ['pricing', 'cfg4'],
            activeEdges: ['pricing-cfg'],
          },
          {
            title: 'So does OrderService',
            caption: '`OrderService` calls the same method from a different part of the app and gets the same object.',
            show: ['orders', 'orders-cfg'],
            focus: ['orders', 'cfg4'],
            activeEdges: ['orders-cfg'],
          },
          {
            title: 'A hidden dependency',
            caption: 'Look at what the two client classes show to the outside: no field and no constructor parameter of type `AppConfig`. The dependency exists only inside method bodies. Keep that in mind: it is the main cost of this pattern.',
            focus: ['pricing', 'orders', 'cfg4'],
            activeEdges: ['pricing-cfg', 'orders-cfg'],
            inspect: [{ label: 'What a reader of the class sees', content: 'new DeliveryPricing()      no AppConfig in sight\nnew OrderService()         no AppConfig in sight\nfeeFor(15000)              reads AppConfig inside', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A locked constructor, one static field and one static method: that is the whole pattern.**',
    },
    { kind: 'heading', text: 'At run time' },
    {
      kind: 'text',
      text: 'Here is what happens when two objects ask for the configuration. `getInstance()` checks the static field, creates the object only if the field is empty, and returns it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two callers, one object',
        width: 800,
        height: 380,
        nodes: [rPricing, rOrders, rClass, rConfig],
        edges: [
          { id: 'p-c', from: 'pricing', to: 'cls' },
          { id: 'o-c', from: 'orders', to: 'cls' },
          { id: 'c-cfg', from: 'cls', to: 'config' },
          { id: 'p-cfg', from: 'pricing', to: 'config', dashed: true, hidden: true },
          { id: 'o-cfg', from: 'orders', to: 'config', dashed: true, hidden: true },
        ],
        steps: [
          {
            title: 'Before anyone asks',
            caption: 'The program has started, but no AppConfig object exists yet. The static field `instance` belongs to the class and holds `null`.',
            focus: ['cls'],
            inspect: [{ label: 'AppConfig (static)', content: 'instance = null', language: 'text' }],
          },
          {
            title: 'The first request',
            caption: '`pricing` needs the delivery fee, so it calls `AppConfig.getInstance()`. This is a call on the class, not on an object.',
            focus: ['pricing', 'cls'],
            activeEdges: ['p-c'],
            packets: [{ path: ['pricing', 'cls'], label: 'getInstance()' }],
          },
          {
            title: 'Nothing there yet, so create it',
            caption: '`instance` is `null`, so `getInstance()` runs `new AppConfig()`. The private constructor is allowed here because this code is inside the class. The constructor reads the file.',
            show: ['config'],
            focus: ['cls', 'config'],
            activeEdges: ['c-cfg'],
            packets: [{ path: ['cls', 'config'], label: 'new AppConfig()' }],
            inspect: [{ label: 'Console', content: 'Reading app.properties', language: 'text' }],
          },
          {
            title: 'Remember it',
            caption: 'The new object’s reference is stored in the static field. From now on, `instance` is not `null`.',
            focus: ['cls', 'config'],
            nodeState: { config: { tone: 'ok', badge: 'the one' } },
            inspect: [
              { label: 'AppConfig (static)', content: 'instance -> config', language: 'text' },
              { label: 'config', content: 'deliveryFeePaise      = 3000    (₹30)\nfreeDeliveryFromPaise = 19900   (₹199)', language: 'text' },
            ],
          },
          {
            title: 'Hand it back',
            caption: '`getInstance()` returns the reference. `pricing` can now read the fee from it.',
            focus: ['pricing', 'cls'],
            activeEdges: ['p-c'],
            packets: [{ path: ['cls', 'pricing'], label: 'config', tone: 'response' }],
          },
          {
            title: 'A second caller',
            caption: 'Later, `orders` calls `AppConfig.getInstance()` from a different part of the app.',
            focus: ['orders', 'cls'],
            activeEdges: ['o-c'],
            packets: [{ path: ['orders', 'cls'], label: 'getInstance()' }],
          },
          {
            title: 'Already there: no new object',
            caption: 'This time `instance` is not `null`, so the `if` is skipped. No constructor runs and the file is not read again. The method returns the same reference.',
            focus: ['orders', 'cls'],
            activeEdges: ['o-c'],
            packets: [{ path: ['cls', 'orders'], label: 'config', tone: 'response' }],
            inspect: [{ label: 'Console', content: '(nothing new)', language: 'text' }],
          },
          {
            title: 'Two references, one object',
            caption: 'Both callers now point at the very same object. One read of the file, one set of values, shared by everyone: one tower for every pilot.',
            show: ['p-cfg', 'o-cfg'],
            focus: ['pricing', 'orders', 'config'],
            activeEdges: ['p-cfg', 'o-cfg'],
            nodeState: { config: { tone: 'ok', badge: 'shared' } },
            inspect: [{ label: 'Check', content: 'forPricing == forOrders   -> true', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'Here is the classic Singleton. `getInstance()` checks whether the object exists yet, creates it if not, and returns it. This is lazy initialization: the file is read on the first call, not when the program starts.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AppConfig.java',
      caption: 'The classic lazy Singleton. Correct with one thread only (see the next section).',
      code: `public final class AppConfig {
    private static AppConfig instance;

    private final long deliveryFeePaise;
    private final long freeDeliveryFromPaise;

    private AppConfig() {
        System.out.println("Reading app.properties");
        // Simplified: a real app would parse the file here.
        this.deliveryFeePaise = 3000;
        this.freeDeliveryFromPaise = 19900;
    }

    public static AppConfig getInstance() {
        if (instance == null) {
            instance = new AppConfig();
        }
        return instance;
    }

    public long getDeliveryFeePaise() {
        return deliveryFeePaise;
    }

    public long getFreeDeliveryFromPaise() {
        return freeDeliveryFromPaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'appConfig.ts',
          code: `class AppConfig {
  private static instance: AppConfig | null = null;

  private readonly deliveryFeePaise: number;
  private readonly freeDeliveryFromPaise: number;

  private constructor() {
    console.log('Reading app.properties');
    // Simplified: a real app would parse the file here.
    this.deliveryFeePaise = 3000;
    this.freeDeliveryFromPaise = 19900;
  }

  static getInstance(): AppConfig {
    if (AppConfig.instance === null) {
      AppConfig.instance = new AppConfig();
    }
    return AppConfig.instance;
  }

  getDeliveryFeePaise(): number {
    return this.deliveryFeePaise;
  }

  getFreeDeliveryFromPaise(): number {
    return this.freeDeliveryFromPaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice the three pieces from the diagram: the private constructor, the static `instance` field and `getInstance()`. The class is also `final`. The private constructor already stops subclasses, and `final` says so out loud.\n\nIn TypeScript, `private constructor()` gives the same protection, but only while compiling. The JavaScript that actually runs has no private constructors.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Two calls, one read, one object.',
      code: `AppConfig forPricing = AppConfig.getInstance();
AppConfig forOrders = AppConfig.getInstance();
System.out.println(forPricing == forOrders);
System.out.println(forOrders.getDeliveryFeePaise());
// Reading app.properties
// true
// 3000`,
      alternatives: [
        {
          language: 'ts',
          code: `const forPricing = AppConfig.getInstance();
const forOrders = AppConfig.getInstance();
console.log(forPricing === forOrders);
console.log(forOrders.getDeliveryFeePaise());
// Reading app.properties
// true
// 3000`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Two calls, but the file was read once: only the first call ran the constructor. `true` says both variables point at the same object, and that object charges everyone 3000 paise, ₹30. On one thread, this is a correct Singleton. A server, though, rarely runs on one thread.',
    },
    { kind: 'heading', text: 'When two threads arrive at once' },
    {
      kind: 'text',
      text: 'A web server handles many requests at the same time, each on its own thread. Threads get a full module later, starting with [Concurrency basics](lesson:concurrency-basics). For now you need one fact: two threads can be inside the same method at the same time. On two processor cores they truly run together. On one core, the computer can pause a thread between any two steps and run the other in the meantime.\n\n`getInstance()` has two steps: check `instance == null`, then create. Watch what happens when Ravi’s and Meera’s requests call it at nearly the same moment.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two threads, two objects',
        width: 800,
        height: 400,
        nodes: [tA, tB, tClass, tFirst, tSecond],
        edges: [
          { id: 'a-c', from: 'ta', to: 'cls' },
          { id: 'b-c', from: 'tb', to: 'cls' },
          { id: 'c-1', from: 'cls', to: 'first', hidden: true },
          { id: 'c-2', from: 'cls', to: 'second', hidden: true },
        ],
        steps: [
          {
            title: 'Thread A checks',
            caption: 'Ravi’s and Meera’s requests arrive at nearly the same moment, on threads A and B, before any AppConfig exists. Thread A calls `getInstance()` and checks `instance == null`. It is `null`, so A decides to create the object.',
            focus: ['ta', 'cls'],
            activeEdges: ['a-c'],
            packets: [{ path: ['ta', 'cls'], label: 'getInstance()' }],
            inspect: [{ label: 'Thread A', content: 'instance == null   -> true\nnext: new AppConfig()', language: 'text' }],
          },
          {
            title: 'A is paused; B checks',
            caption: 'Before A reaches `new`, the computer pauses it and runs thread B. B calls `getInstance()` and checks too. Nothing has been created yet, so B also sees `null`.',
            focus: ['tb', 'cls'],
            activeEdges: ['b-c'],
            nodeState: { ta: { tone: 'warn', badge: 'paused' } },
            packets: [{ path: ['tb', 'cls'], label: 'getInstance()' }],
            inspect: [{ label: 'Thread B', content: 'instance == null   -> true\nnext: new AppConfig()', language: 'text' }],
          },
          {
            title: 'A creates an object',
            caption: 'A resumes and runs `new AppConfig()`. The file is read and the first object exists.',
            show: ['first', 'c-1'],
            focus: ['ta', 'cls', 'first'],
            activeEdges: ['c-1'],
            packets: [{ path: ['cls', 'first'], label: 'new AppConfig()' }],
            inspect: [{ label: 'Console', content: 'Reading app.properties', language: 'text' }],
          },
          {
            title: 'A stores it and returns it',
            caption: 'A writes the first object into `instance` and returns it. Thread A is happy.',
            focus: ['ta', 'cls'],
            activeEdges: ['a-c'],
            packets: [{ path: ['cls', 'ta'], label: 'first', tone: 'response' }],
            inspect: [{ label: 'AppConfig (static)', content: 'instance -> first', language: 'text' }],
          },
          {
            title: 'B creates another one',
            caption: 'B already passed its check, so it does not look again. It runs `new AppConfig()` too. The file is read a second time and a second object exists.',
            show: ['second', 'c-2'],
            focus: ['tb', 'cls', 'second'],
            activeEdges: ['c-2'],
            nodeState: { second: { tone: 'error', badge: 'second copy' } },
            packets: [{ path: ['cls', 'second'], label: 'new AppConfig()', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Reading app.properties\nReading app.properties', language: 'text' }],
          },
          {
            title: 'B overwrites the field',
            caption: 'B writes the second object into `instance`, replacing the first, and returns it.',
            focus: ['tb', 'cls'],
            activeEdges: ['b-c'],
            packets: [{ path: ['cls', 'tb'], label: 'second', tone: 'error' }],
            inspect: [{ label: 'AppConfig (static)', content: 'instance -> second', language: 'text' }],
          },
          {
            title: 'The promise is broken',
            caption: 'Two AppConfig objects exist, and the file was read twice. Thread A holds one that nobody else will ever get. If the file changed between the two reads, A charges a different fee from everyone else: Ravi’s Friday again. This bug depends on timing, so tests almost never catch it.',
            focus: ['ta', 'tb', 'first', 'second'],
            nodeState: { first: { tone: 'warn', badge: 'orphaned' }, second: { tone: 'error', badge: 'second copy' } },
            inspect: [{ label: 'Result', content: 'objects created   2   (expected 1)\nfile reads        2   (expected 1)', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'This shape of bug is called **check-then-act**: a thread decides from a check, and the world changes before it acts. [Concurrency basics](lesson:concurrency-basics) shows it in other places too.\n\n**Between the check and the act, another thread can slip in.**',
    },
    { kind: 'heading', text: 'Thread-safe Singletons in Java' },
    {
      kind: 'text',
      text: 'The simplest fix is to mark `getInstance()` as `synchronized`. That keyword lets only one thread at a time run the method, so the check and the create can no longer be split. It works. The cost is that every call, forever, must take the lock, even though only the very first call needed it.\n\nJava has better options, each resting on a rule in the Java Language Specification (JLS). They are about Java threads, so they have no TypeScript tab. JavaScript runs your code on one thread, so a plain `getInstance()` cannot be interrupted halfway. (An `async` one that uses `await` while loading can still race: two callers can both see `null`.)',
    },
    {
      kind: 'text',
      text: '**1. Eager initialization.** Create the object in a `static final` field, right where the field is declared. The JVM initializes each class once. If two threads try to initialize the same class at the same moment, the specification makes the second wait until the first has finished (JLS section 12.4.2). No locking code is needed.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AppConfig.java',
      caption: 'Eager: created when the class is initialized. Thread-safe with no extra code.',
      code: `public final class AppConfig {
    private static final AppConfig INSTANCE = new AppConfig();

    private final long deliveryFeePaise;
    private final long freeDeliveryFromPaise;

    private AppConfig() {
        System.out.println("Reading app.properties");
        // Simplified: a real app would parse the file here.
        this.deliveryFeePaise = 3000;
        this.freeDeliveryFromPaise = 19900;
    }

    public static AppConfig getInstance() {
        return INSTANCE;
    }

    public long getDeliveryFeePaise() {
        return deliveryFeePaise;
    }

    public long getFreeDeliveryFromPaise() {
        return freeDeliveryFromPaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'appConfig.ts',
          code: `class AppConfig {
  private static readonly instance = new AppConfig();

  private readonly deliveryFeePaise: number;
  private readonly freeDeliveryFromPaise: number;

  private constructor() {
    console.log('Reading app.properties');
    // Simplified: a real app would parse the file here.
    this.deliveryFeePaise = 3000;
    this.freeDeliveryFromPaise = 19900;
  }

  static getInstance(): AppConfig {
    return AppConfig.instance;
  }

  getDeliveryFeePaise(): number {
    return this.deliveryFeePaise;
  }

  getFreeDeliveryFromPaise(): number {
    return this.freeDeliveryFromPaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '“Eager” sounds early, but in Java it is often lazy enough. A class is initialized just before its first real use, such as the first call to one of its static methods (section 12.4.1). So the file is usually read on the first `getInstance()` call. It is read earlier only if code touches some other static method or field of `AppConfig` first. The TypeScript tab is the same idea on a single thread: the static field is created when the class definition runs.',
    },
    {
      kind: 'text',
      text: '**2. The initialization-on-demand holder.** This one makes the object truly lazy and still needs no locks. A small private nested class, `Holder`, owns the field. Java initializes `Holder` only when `getInstance()` first reads `Holder.INSTANCE`, and the same class-initialization rule guarantees that happens once. Every thread that reads the field afterwards sees the finished object.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AppConfig.java',
      caption: 'Holder idiom: lazy, thread-safe, and no locking on any call.',
      code: `public final class AppConfig {
    private final long deliveryFeePaise;
    private final long freeDeliveryFromPaise;

    private AppConfig() {
        System.out.println("Reading app.properties");
        // Simplified: a real app would parse the file here.
        this.deliveryFeePaise = 3000;
        this.freeDeliveryFromPaise = 19900;
    }

    private static final class Holder {
        static final AppConfig INSTANCE = new AppConfig();
    }

    public static AppConfig getInstance() {
        return Holder.INSTANCE;
    }

    public long getDeliveryFeePaise() {
        return deliveryFeePaise;
    }

    public long getFreeDeliveryFromPaise() {
        return freeDeliveryFromPaise;
    }
}`,
    },
    {
      kind: 'text',
      text: 'The authors of "The Double-Checked Locking is Broken" Declaration, Bill Pugh among them, give the same advice: put the singleton in a static field of a separate class. In their words, "the field will not be initialized until the field is referenced."',
    },
    {
      kind: 'text',
      text: '**3. The enum singleton.** An enum is a type with a fixed list of named values. In Java, each value is an object, and an enum can have fields, a constructor and methods. An enum with one value, `INSTANCE`, is a Singleton, and the language itself enforces it.\n\nThe JLS (section 8.9) says that "an enum class has no instances other than those defined by its enum constants." It backs that with three rules. Enum constants cannot be cloned. Creating enum objects through reflection is forbidden. Reflection is a Java feature that lets code call even private constructors at run time. And reading a saved enum back from bytes (deserialization) never creates a duplicate.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AppConfig.java',
      caption: 'Enum singleton. Use it as AppConfig.INSTANCE.getDeliveryFeePaise().',
      code: `public enum AppConfig {
    INSTANCE;

    private final long deliveryFeePaise;
    private final long freeDeliveryFromPaise;

    AppConfig() {
        System.out.println("Reading app.properties");
        // Simplified: a real app would parse the file here.
        this.deliveryFeePaise = 3000;
        this.freeDeliveryFromPaise = 19900;
    }

    public long getDeliveryFeePaise() {
        return deliveryFeePaise;
    }

    public long getFreeDeliveryFromPaise() {
        return freeDeliveryFromPaise;
    }
}`,
    },
    {
      kind: 'text',
      text: 'Notice there is no `getInstance()`: callers write `AppConfig.INSTANCE` and use it. An enum constructor is always private, so it needs no modifier. Joshua Bloch’s *Effective Java* (3rd edition) covers this in Item 3, "Enforce the singleton property with a private constructor or an enum type", and recommends the one-value enum. Its limits: an enum cannot extend another class (it can still implement interfaces), and the object is created when the enum is initialized, like the eager version.',
    },
    {
      kind: 'text',
      text: '**4. Double-checked locking, only with `volatile`.** You will meet this version in older code and in interviews. The idea is to take the lock only on the first call. Check without the lock. If the object is missing, take the lock and check again, because another thread may have created it while this one waited.\n\n`synchronized (AppConfig.class) { … }` is a block that only one thread at a time may enter. Others wait at its start.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AppConfig.java',
      caption: 'Double-checked locking. Correct only because the field is volatile (Java 5 and later).',
      code: `public final class AppConfig {
    private static volatile AppConfig instance;

    private final long deliveryFeePaise;
    private final long freeDeliveryFromPaise;

    private AppConfig() {
        System.out.println("Reading app.properties");
        // Simplified: a real app would parse the file here.
        this.deliveryFeePaise = 3000;
        this.freeDeliveryFromPaise = 19900;
    }

    public static AppConfig getInstance() {
        AppConfig result = instance;          // first check, no lock
        if (result == null) {
            synchronized (AppConfig.class) {
                result = instance;            // second check, with the lock
                if (result == null) {
                    result = new AppConfig();
                    instance = result;
                }
            }
        }
        return result;
    }

    public long getDeliveryFeePaise() {
        return deliveryFeePaise;
    }

    public long getFreeDeliveryFromPaise() {
        return freeDeliveryFromPaise;
    }
}`,
    },
    {
      kind: 'text',
      text: 'Why must the field be `volatile`? This part confuses almost everyone at first, so let’s go slowly. The line `instance = new AppConfig()` looks like one step, but it is several: set aside memory, run the constructor to fill in the fields, store the reference in `instance`. Without `volatile`, the compiler and the processor may reorder these writes, and another thread may see them in a different order. Pugh’s declaration says such writes "can be done or perceived out of order".\n\nThe danger is the first check, which runs without the lock. Picture `AppConfig` with one more field that is not `final`, say a map of extra settings that the constructor fills. Thread B sees that `instance` is not `null`, skips the lock, and reads the map before the constructor’s writes have reached it. It gets an empty map, and nothing in the code warns you.',
    },
    {
      kind: 'text',
      text: 'Our `AppConfig` happens to have only `final` fields, and the JLS gives those a special promise (section 17.5): a thread that sees the object after its constructor has finished sees them set. Pugh’s declaration agrees that double-checked locking works for objects whose fields are all `final`. Do not lean on that. The day someone adds one ordinary field, the bug comes back without a sound.\n\n`volatile` closes the gap for every field. The JLS (section 17.4.5) says: "A write to a `volatile` field (§8.3.1.4) happens-before every subsequent read of that field." Happens-before means the first action’s effects are guaranteed to be visible to the second. The constructor’s writes come before the write to `instance`, so any thread that reads the new reference also sees everything the constructor wrote.',
    },
    {
      kind: 'text',
      text: 'This guarantee arrived with the revised Java memory model in Java 5. Pugh’s declaration is blunt about older versions: the `volatile` fix "does not work under JDK4 and earlier."\n\nThe local variable `result` is a small speed-up: once the object exists, each call reads the volatile field only once. Correctness comes from `volatile`, not from `result`.',
    },
    {
      kind: 'table',
      caption: 'Java Singleton implementations compared.',
      columns: ['Approach', 'When the object is created', 'Thread-safe?', 'Notes'],
      rows: [
        ['Lazy `if (instance == null)`', 'First `getInstance()` call', 'No', 'Fine only in single-threaded code'],
        ['`synchronized` method', 'First `getInstance()` call', 'Yes', 'Every call takes the lock'],
        ['Eager `static final`', 'When the class is initialized (usually first use)', 'Yes', 'Simplest; a good default'],
        ['Holder class', 'First `getInstance()` call', 'Yes', 'Lazy with no locking at all'],
        ['Enum', 'When the enum is initialized', 'Yes', 'Also safe against reflection and deserialization; cannot extend a class'],
        ['Double-checked locking', 'First `getInstance()` call', 'Only with `volatile`', 'Easy to get wrong; prefer the holder'],
      ],
    },
    {
      kind: 'text',
      text: '**In Java, let class initialization do the hard work: use the eager field, the holder or the enum.**',
    },
    { kind: 'heading', text: 'Why Singleton is often a trap' },
    {
      kind: 'text',
      text: 'The pattern keeps both its promises. The trouble comes from the second one, the global access point. Here is `DeliveryPricing` written against the Singleton. It charges the delivery fee unless the order reaches the free-delivery amount.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryPricing.java',
      caption: 'The dependency on AppConfig is hidden inside the method.',
      code: `public class DeliveryPricing {
    public long feeFor(long orderTotalPaise) {
        AppConfig config = AppConfig.getInstance();
        if (orderTotalPaise >= config.getFreeDeliveryFromPaise()) {
            return 0;
        }
        return config.getDeliveryFeePaise();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deliveryPricing.ts',
          code: `class DeliveryPricing {
  feeFor(orderTotalPaise: number): number {
    const config = AppConfig.getInstance();
    if (orderTotalPaise >= config.getFreeDeliveryFromPaise()) {
      return 0;
    }
    return config.getDeliveryFeePaise();
  }
}`,
        },
      ],
    },
    {
      kind: 'list',
      items: [
        '**The class hides what it needs.** `new DeliveryPricing()` takes nothing, yet it cannot work without a readable `app.properties`. You find that out only by reading every method body.',
        '**Tests cannot choose the settings.** To test free delivery at a different amount, you need a different `AppConfig`. There is no way to pass one in, and `getInstance()` always returns the real one.',
        '**Shared state leaks between tests.** If a Singleton holds data that changes, one test can change it and the next test sees the change. Tests then pass alone and fail together, depending on their order.',
        '**“Exactly one” is hard to undo.** Suppose the app later serves Pune and Jaipur with different fees. Every call to `AppConfig.getInstance()` assumed one configuration, and each one must now change.',
        '**Two jobs in one class.** `AppConfig` now holds settings and also controls how many of itself exist. That breaks the [Single responsibility principle](lesson:single-responsibility).',
      ],
    },
    {
      kind: 'text',
      text: 'In the airport picture, every plane’s radio is welded to the real tower’s frequency, so even a trainee in a flight simulator ends up talking to the real tower. **A global access point is easy to reach and hard to replace.**',
    },
    {
      kind: 'think',
      question: 'How is a Singleton different from a class with only static methods, such as Java’s `Math`?',
      answer: 'A Singleton is a real object. It can implement an interface, be passed as an argument, be stored in a field, and be replaced by another implementation that has the same interface. A class of static methods can do none of that: callers are tied to the class name forever. That is also why the fix in the next section works for a Singleton. The object already exists, so you can stop fetching it through a static method and pass it in instead.',
    },
    { kind: 'heading', text: 'The usual better option: create one and pass it in' },
    {
      kind: 'text',
      text: 'Most of the time you do not need a class that *forbids* a second instance. You need an app that *creates* only one. Those are different things. No law of physics stops an airport from building a second tower. The airport simply builds one, and every pilot gets its frequency in the flight plan.\n\nIn code, that means creating the object once at startup and passing it to every class that needs it. That is **dependency injection**, from [Dependency inversion and injection](lesson:dependency-inversion). The place where the app creates its objects and wires them together is the **composition root**, usually `main`.',
    },
    {
      kind: 'text',
      text: '`AppConfig` goes back to being an ordinary class with a public constructor that takes its values. A static method, `load()`, reads the file and returns a new `AppConfig`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AppConfig.java',
      caption: 'AppConfig as a plain class: values in, nothing global.',
      code: `public final class AppConfig {
    private final long deliveryFeePaise;
    private final long freeDeliveryFromPaise;

    public AppConfig(long deliveryFeePaise, long freeDeliveryFromPaise) {
        this.deliveryFeePaise = deliveryFeePaise;
        this.freeDeliveryFromPaise = freeDeliveryFromPaise;
    }

    public static AppConfig load() {
        System.out.println("Reading app.properties");
        // Simplified: a real app would parse the file here.
        return new AppConfig(3000, 19900);
    }

    public long getDeliveryFeePaise() {
        return deliveryFeePaise;
    }

    public long getFreeDeliveryFromPaise() {
        return freeDeliveryFromPaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'appConfig.ts',
          code: `class AppConfig {
  private readonly deliveryFeePaise: number;
  private readonly freeDeliveryFromPaise: number;

  constructor(deliveryFeePaise: number, freeDeliveryFromPaise: number) {
    this.deliveryFeePaise = deliveryFeePaise;
    this.freeDeliveryFromPaise = freeDeliveryFromPaise;
  }

  static load(): AppConfig {
    console.log('Reading app.properties');
    // Simplified: a real app would parse the file here.
    return new AppConfig(3000, 19900);
  }

  getDeliveryFeePaise(): number {
    return this.deliveryFeePaise;
  }

  getFreeDeliveryFromPaise(): number {
    return this.freeDeliveryFromPaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`DeliveryPricing` now asks for its configuration in its constructor. The dependency is right there in the signature, for anyone to see.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryPricing.java',
      caption: 'The dependency is now a constructor parameter.',
      code: `public class DeliveryPricing {
    private final AppConfig config;

    public DeliveryPricing(AppConfig config) {
        this.config = config;
    }

    public long feeFor(long orderTotalPaise) {
        if (orderTotalPaise >= config.getFreeDeliveryFromPaise()) {
            return 0;
        }
        return config.getDeliveryFeePaise();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deliveryPricing.ts',
          code: `class DeliveryPricing {
  private readonly config: AppConfig;

  constructor(config: AppConfig) {
    this.config = config;
  }

  feeFor(orderTotalPaise: number): number {
    if (orderTotalPaise >= this.config.getFreeDeliveryFromPaise()) {
      return 0;
    }
    return this.config.getDeliveryFeePaise();
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The composition root creates one AppConfig. A test passes whatever values it needs.',
      code: `// At startup: read the file once and share the object.
AppConfig config = AppConfig.load();
DeliveryPricing pricing = new DeliveryPricing(config);
System.out.println(pricing.feeFor(15000));
System.out.println(pricing.feeFor(25000));

// In a test: no file, any values you like.
DeliveryPricing freeAlways = new DeliveryPricing(new AppConfig(3000, 0));
System.out.println(freeAlways.feeFor(15000));
// Reading app.properties
// 3000
// 0
// 0`,
      alternatives: [
        {
          language: 'ts',
          code: `// At startup: read the file once and share the object.
const config = AppConfig.load();
const pricing = new DeliveryPricing(config);
console.log(pricing.feeFor(15000));
console.log(pricing.feeFor(25000));

// In a test: no file, any values you like.
const freeAlways = new DeliveryPricing(new AppConfig(3000, 0));
console.log(freeAlways.feeFor(15000));
// Reading app.properties
// 3000
// 0
// 0`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The file was read once, at startup. A ₹150 order (15000 paise) is below ₹199, so it pays the 3000-paise fee, ₹30, and a ₹250 order gets free delivery. Then a test built its own `AppConfig`, with no file at all, where free delivery starts at 0 paise. The Singleton version could not do that.\n\nThe app still has one `AppConfig`, because `main` created one. Tests create as many as they like, and a second city gets a second object.\n\n**Make “only one” a decision in `main`, not a law inside the class.**',
    },
    { kind: 'heading', text: 'Singletons in TypeScript: the module is enough' },
    {
      kind: 'text',
      text: 'In TypeScript and JavaScript, you rarely need the class-based pattern. An ES module is one file with `import` and `export`, and it runs its top-level code once. MDN puts it this way: "Within the same environment, a module is only executed once, even if it has been imported multiple times or referenced in multiple `<script>` tags."\n\nSo an object created at the top of a module is shared by every file that imports it. Leave the class unexported, and other files can use only the one instance.',
    },
    {
      kind: 'code',
      language: 'ts',
      filename: 'appConfig.ts',
      caption: 'TypeScript only: the module creates the one instance. Java has no variables outside classes, so the static-field versions above are its equivalent.',
      code: `class AppConfig {
  private readonly deliveryFeePaise: number;

  constructor() {
    console.log('Reading app.properties');
    // Simplified: a real app would parse the file here.
    this.deliveryFeePaise = 3000;
  }

  getDeliveryFeePaise(): number {
    return this.deliveryFeePaise;
  }
}

// Created once, when the first file imports this module.
export const appConfig = new AppConfig();

// In another file:
// import { appConfig } from './appConfig';
// appConfig.getDeliveryFeePaise();`,
    },
    {
      kind: 'text',
      text: 'One catch: “once” means once per module file that the runtime loads. If a project ends up with two copies of the same package, say two versions in `node_modules`, each copy runs and you get two instances.\n\nA module instance also carries the same costs as a Singleton: anything that imports it is tied to it, and tests cannot easily replace it. The same fix applies. Create the object in your startup file and pass it to the classes that need it.',
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'table',
      columns: ['Use a Singleton when', 'Avoid it when'],
      rows: [
        ['There must be exactly one, and a second would be a real bug: one per process, by nature (like `Runtime`)', 'You only want “usually one”: create one and pass it in'],
        ['The object holds no changing state, or it guards that state carefully', 'It holds changing state that many classes read and write'],
        ['You are writing a small script or tool with no tests to worry about', 'Tests need to swap it for a fake or use other values'],
        ['A framework or library already gives you the object through injection', 'You would be fetching it with `getInstance()` from deep inside business logic'],
      ],
    },
    {
      kind: 'text',
      text: 'Overused Singletons are a well-known anti-pattern: global variables with a class wrapped around them. [Design anti-patterns](lesson:design-anti-patterns) comes back to this.',
    },
    { kind: 'heading', text: 'In real libraries' },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'A Singleton in the JDK',
      text: '`java.lang.Runtime` is a Singleton. Its Java 21 documentation says: "Every Java application has a single instance of class `Runtime`" and "An application cannot create its own instance of this class." You reach it through a static method, as the pattern describes: `Runtime.getRuntime().availableProcessors()`.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Frameworks make this the default',
      text: 'In the Spring framework for Java, every managed object (a “bean”) is a singleton by default: "The singleton scope is the default scope in Spring." But Spring’s documentation stresses that this is not the Gang of Four pattern. The pattern fixes one instance per class loader, while "the scope of the Spring singleton is best described as being per-container and per-bean." Spring creates one object and injects it: the create-one-and-pass-it-in approach from earlier, done by a framework ([Bean Scopes](https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html)).',
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '**[Facade](lesson:facade)**: one entry point to a subsystem. An app usually needs only one, so a facade is sometimes written as a Singleton.',
        '**[Abstract Factory](lesson:abstract-factory)**, **[Builder](lesson:builder)** and **[Prototype](lesson:prototype)**: a factory, a builder or a set of prototypes is often needed only once, so these are sometimes written as Singletons.',
        '**[Flyweight](lesson:flyweight)**: also about sharing objects, but a flyweight factory shares many immutable objects, one per distinct value, while a Singleton has exactly one.',
        '**[Object Pool](lesson:object-pool)**: controls how many objects exist too, but keeps a fixed set of several and lends them out.',
      ],
    },
  ],
  takeaways: [
    'A **Singleton** ensures a class has only one instance and gives global access to it: a private constructor, a private static field and a public static `getInstance()`.',
    'The classic lazy check `if (instance == null)` is not thread-safe: two threads can both see `null` and create two objects.',
    'In Java, prefer an eager `static final` field, the holder class or a one-value enum. They rely on the JVM’s once-only class initialization.',
    'Double-checked locking is correct only with a `volatile` field (Java 5 and later). Without it, a thread can see an object whose fields are not yet filled in.',
    'The global access point hides dependencies and makes testing hard. Usually it is better to create one object in `main` and pass it in.',
    'In TypeScript, a module runs once, so an object exported from a module is already shared.',
  ],
  explainIt:
    'A Singleton guarantees one instance of a class and a global way to reach it, like the one control tower every pilot talks to. It takes a private constructor, a private static field and a public static `getInstance()`. The textbook lazy version checks for null and then creates, which is a race: two threads can each create an object. In Java I would use an eager `static final` field, the holder idiom or a one-value enum, because the JVM initializes a class only once. Double-checked locking works only with a `volatile` field. Still, I usually avoid the pattern because it hides dependencies and makes tests hard. I create one instance in the composition root and inject it, which is what Spring does by default.',
  references: [
    {
      title: 'Singleton',
      url: 'https://refactoring.guru/design-patterns/singleton',
      source: 'Refactoring.Guru',
      note: 'An illustrated walkthrough of the pattern, its structure and its pros and cons.',
    },
    {
      title: 'The "Double-Checked Locking is Broken" Declaration',
      url: 'https://www.cs.umd.edu/~pugh/java/memoryModel/DoubleCheckedLocking.html',
      source: 'Bill Pugh et al., University of Maryland',
      note: 'The classic explanation of why double-checked locking fails without `volatile`, and when final fields save it. Advanced.',
    },
    {
      title: 'Chapter 12. Execution: 12.4 Initialization of Classes and Interfaces',
      url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html',
      source: 'The Java Language Specification, Java SE 21',
      note: 'The rules that make the eager and holder versions safe: when a class is initialized, and the lock that guards it.',
    },
    {
      title: 'Chapter 17. Threads and Locks',
      url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html',
      source: 'The Java Language Specification, Java SE 21',
      note: 'Section 17.4.5 (happens-before, including `volatile`) and 17.5 (final fields): the rules behind double-checked locking. Advanced.',
    },
    {
      title: 'Bean Scopes',
      url: 'https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html',
      source: 'Spring Framework documentation',
      note: 'How a dependency injection container gives you one shared instance without the Singleton pattern.',
    },
    {
      title: 'Using modules on the web',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules/Modules_on_the_web',
      source: 'MDN Web Docs',
      note: 'Includes the rule that a module runs only once, however many times it is imported.',
    },
  ],
});
