import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: one generic class, many uses, one class at run time ---------- */

const gBox: DiagramNode = {
  id: 'box',
  label: 'Box<T>',
  kind: 'class',
  x: 400,
  y: 80,
  members: ['- item: T', '---', '+ Box(item: T)', '+ getItem(): T'],
  info: '`Box<T>`: a generic class. `T` is a type parameter, a placeholder for whatever type each use of the box chooses. Formal UML draws it in a small dashed box on the class’s corner. Many tools, and these diagrams, write it in the name.',
};

const gMenu: DiagramNode = {
  id: 'menu',
  label: 'Box<MenuItem>',
  kind: 'class',
  x: 190,
  y: 300,
  members: ['- item: MenuItem', '---', '+ getItem(): MenuItem'],
  hidden: true,
  info: '`Box<MenuItem>`: the same class with `MenuItem` written in for `T`. This is how the compiler sees a variable declared as `Box<MenuItem>`.',
};

const gString: DiagramNode = {
  id: 'string',
  label: 'Box<String>',
  kind: 'class',
  x: 610,
  y: 300,
  members: ['- item: String', '---', '+ getItem(): String'],
  hidden: true,
  info: '`Box<String>`: the same class again, with `String` for `T`. No new source code was written for it.',
};

const gErased: DiagramNode = {
  id: 'erased',
  label: 'Box',
  kind: 'class',
  x: 400,
  y: 300,
  members: ['- item: Object', '---', '+ getItem(): Object'],
  hidden: true,
  info: '**Box** after compiling (Java). Type erasure replaced `T` with `Object`, so at run time there is a single plain class for every kind of box.',
};

/* ---------- Diagram 2: a generic repository ---------- */

const rIdent: DiagramNode = {
  id: 'ident',
  label: 'Identifiable<ID>',
  kind: 'class',
  stereotype: 'interface',
  x: 205,
  y: 80,
  members: ['+ getId(): ID'],
  hidden: true,
  info: '`Identifiable<ID>`: anything that has an ID of type `ID`. The repository needs this to know which key to store an item under.',
};

const rRepo: DiagramNode = {
  id: 'repo',
  label: 'Repository<T, ID>',
  kind: 'class',
  stereotype: 'interface',
  x: 600,
  y: 80,
  members: ['+ save(item: T): void', '+ findById(id: ID): Optional<T>', '+ findAll(): List<T>'],
  info: '`Repository<T, ID>`: stores items of type `T` and finds them by a key of type `ID`. Two type parameters, separated by a comma.',
};

const rMem: DiagramNode = {
  id: 'mem',
  label: 'InMemoryRepository<T, ID>',
  kind: 'class',
  x: 600,
  y: 300,
  members: ['- items: Map<ID, T>', '---', '+ save(item: T): void', '+ findById(id: ID): Optional<T>', '+ findAll(): List<T>'],
  hidden: true,
  info: '`InMemoryRepository<T extends Identifiable<ID>, ID>`: keeps items in a map from ID to item. Its `T` is bounded: only types that implement `Identifiable<ID>` are allowed.',
};

const rCustomer: DiagramNode = {
  id: 'customer',
  label: 'Customer',
  kind: 'class',
  x: 110,
  y: 300,
  members: ['- id: String', '- name: String', '---', '+ getId(): String', '+ getName(): String'],
  hidden: true,
  info: '**Customer** implements `Identifiable<String>`: its ID is a `String` such as `"C-1"`.',
};

const rRestaurant: DiagramNode = {
  id: 'restaurant',
  label: 'Restaurant',
  kind: 'class',
  x: 300,
  y: 300,
  members: ['- id: String', '- name: String', '---', '+ getId(): String', '+ getName(): String'],
  hidden: true,
  info: '**Restaurant** implements `Identifiable<String>` too. It has nothing else in common with `Customer`.',
};

/* ---------- Diagram 3: producer extends, consumer super ---------- */

const wTips: DiagramNode = {
  id: 'tips',
  label: 'tips: List<Integer>',
  kind: 'object',
  x: 125,
  y: 80,
  w: 210,
  info: 'A list of tips in paise: `[2000, 3000]`, that is ₹20 and ₹30. Here it is a source of numbers.',
};

const wPrices: DiagramNode = {
  id: 'prices',
  label: 'prices: List<Long>',
  kind: 'object',
  x: 125,
  y: 200,
  w: 210,
  info: 'A list of prices in paise: `[18000, 12000]`, that is ₹180 and ₹120. Another source of numbers, of a different type.',
};

const wTotal: DiagramNode = {
  id: 'total',
  label: 'total(amounts)',
  sublabel: 'List<? extends Number>',
  kind: 'generic',
  x: 420,
  y: 140,
  w: 200,
  info: '`Amounts.total` reads numbers from any list whose elements are some kind of `Number`. It never adds to the list.',
};

const wAdd: DiagramNode = {
  id: 'add',
  label: 'addTips(target)',
  sublabel: 'List<? super Integer>',
  kind: 'generic',
  x: 420,
  y: 320,
  w: 200,
  info: '`Amounts.addTips` writes `Integer` values into any list that can hold them: a list of `Integer`, `Number` or `Object`.',
};

const wCollected: DiagramNode = {
  id: 'collected',
  label: 'collected: List<Number>',
  kind: 'object',
  x: 675,
  y: 320,
  w: 230,
  info: 'An empty `List<Number>` that receives the tips. Here the list is a destination.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Fatima works on the support team. A customer calls: "My order from Dosa Corner never came." Fatima types the customer’s ID, `C-2`, and then the restaurant’s ID, `R-7`. Both records appear at once. Behind the screen, the app keeps customers, restaurants and orders in memory, each findable by its ID.\n\nWriting a `CustomerStore`, a `RestaurantStore` and an `OrderStore` would repeat the same code three times. Writing one store that holds plain `Object` values avoids the repetition. But then the compiler can no longer check what goes in or what comes out.\n\nTo see why that hurts, start smaller: a box that holds one item. Here’s the menu item it will hold, from earlier lessons.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuItem.java',
      caption: 'A dish on the menu, with its price in paise (₹1 is 100 paise).',
      code: `import java.util.Objects;

public class MenuItem {
    private final String name;
    private final long pricePaise;

    public MenuItem(String name, long pricePaise) {
        if (pricePaise < 0) {
            throw new IllegalArgumentException("price cannot be negative: " + pricePaise);
        }
        this.name = Objects.requireNonNull(name, "name");
        this.pricePaise = pricePaise;
    }

    public String getName() {
        return name;
    }

    public long getPricePaise() {
        return pricePaise;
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
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A name and a price in paise, checked once in the constructor.\n\nThe box holds an `Object`, the Java type every class extends, so it can hold anything. In TypeScript the matching type is `unknown`: a value of any type, which you must check before using.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Box.java',
      caption: 'The problem: a box that forgets what it holds.',
      code: `public class Box {
    private final Object item;

    public Box(Object item) {
        this.item = Objects.requireNonNull(item, "item");
    }

    public Object getItem() {
        return item;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'box.ts',
          code: `class Box {
  private readonly item: unknown;

  constructor(item: unknown) {
    this.item = item;
  }

  getItem(): unknown {
    return this.item;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The box accepts anything and hands back a plain `Object`. It has forgotten what went in. Now put a Veg Burger in the box and take it out again, once correctly and once by mistake.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Every read needs a cast, and a wrong cast compiles.',
      code: `Box box = new Box(new MenuItem("Veg Burger", 18000));

MenuItem burger = (MenuItem) box.getItem();
System.out.println(burger.getName());  // Veg Burger

try {
    String name = (String) box.getItem();
} catch (ClassCastException e) {
    System.out.println("ClassCastException: the box holds a MenuItem");
}`,
      alternatives: [
        {
          language: 'ts',
          code: `const box = new Box(new MenuItem('Veg Burger', 18000));

const burger = box.getItem() as MenuItem;
console.log(burger.getName()); // Veg Burger

try {
  const name = box.getItem() as string;
  console.log(name.toUpperCase());
} catch (e) {
  console.log('TypeError: the box holds a MenuItem');
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The first read worked, because the cast guessed right. The compiler accepted the wrong cast too. Java caught the mistake only when the program ran, by throwing a `ClassCastException`. TypeScript doesn’t check `as` at run time at all, so the mistake surfaced later, when `toUpperCase` turned out not to exist. In a real app, that line could be far from where the wrong item went in.\n\n**Generics** fix this. The box declares a placeholder for the type it holds, and each use fills it in. The compiler then knows the type, checks it, and removes the need for casts.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Generic class', meaning: 'A class with one or more type parameters, such as `Box<T>`. Also called a generic type.' },
        { term: 'Type parameter', meaning: 'A placeholder for a type, written in angle brackets: the `T` in `Box<T>`. By convention, a single capital letter.' },
        { term: 'Type argument', meaning: 'The actual type filled in for a type parameter when the class is used: the `MenuItem` in `Box<MenuItem>`.' },
        { term: 'Bounded type parameter', meaning: 'A type parameter that only accepts certain types, such as `T extends Comparable<T>`.' },
        { term: 'Wildcard', meaning: 'Java’s `?` in a type such as `List<? extends Number>`: "a list of some type I do not need to name".' },
        { term: 'Type erasure', meaning: 'Java’s compiler removing type arguments after checking them, so they do not exist while the program runs.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Labelled jars',
      text: 'Think of the steel jars on a kitchen shelf. They are all the same design, but each has a label: sugar, salt, rice. Because of the label, nobody pours salt into the sugar jar, and nobody has to taste a spoonful before adding it to the tea. An unlabelled jar can hold anything, and you only find out what was inside when the tea tastes wrong.',
    },
    {
      kind: 'table',
      caption: 'How the jars map to generics.',
      columns: ['On the shelf', 'In the code'],
      rows: [
        ['One jar design for every ingredient', 'One generic class, `Box<T>`'],
        ['The label written on a jar', 'The type argument: `Box<MenuItem>`'],
        ['Refusing to pour salt into the sugar jar', 'A compile error when the type is wrong'],
        ['Using the sugar without tasting it first', 'Reading from the box with no cast'],
        ['An unlabelled jar, tasted before use', 'A `Box` of `Object`, with a cast on every read'],
      ],
    },
    { kind: 'heading', text: 'A generic class' },
    {
      kind: 'text',
      text: 'Here’s the box again, now generic. `<T>` after the class name declares a type parameter. Inside the class, `T` is used like any other type: for the field, the constructor parameter and the return type.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Box.java',
      caption: '`Box<T>`: the type it holds is a parameter.',
      code: `public class Box<T> {
    private final T item;

    public Box(T item) {
        this.item = Objects.requireNonNull(item, "item");
    }

    public T getItem() {
        return item;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'box.ts',
          code: `class Box<T> {
  private readonly item: T;

  constructor(item: T) {
    this.item = item;
  }

  getItem(): T {
    return this.item;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'It’s the same code as before, with `T` wherever `Object` used to be. That one change is the label on the jar.\n\nWhen you use the box, you pass a type argument: `Box<MenuItem>`. In Java, `new Box<>(...)` with empty angle brackets, called the diamond, lets the compiler fill in the type from the variable. TypeScript usually works it out from the constructor argument.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'No casts, and the wrong type no longer compiles.',
      code: `Box<MenuItem> box = new Box<>(new MenuItem("Veg Burger", 18000));

MenuItem burger = box.getItem();       // no cast
System.out.println(burger.getName());  // Veg Burger

// String name = box.getItem();
// does not compile: incompatible types: MenuItem cannot be converted to String`,
      alternatives: [
        {
          language: 'ts',
          code: `const box = new Box(new MenuItem('Veg Burger', 18000)); // Box<MenuItem>

const burger = box.getItem(); // no cast: TypeScript knows it is a MenuItem
console.log(burger.getName()); // Veg Burger

// @ts-expect-error: Type 'MenuItem' is not assignable to type 'string'.
const name: string = box.getItem();`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The burger came out as a `MenuItem` with no cast, and the line that tried to read it as a `String` wouldn’t even compile. Here’s what the compiler does with one generic class.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One generic class, checked at compile time',
        width: 800,
        height: 380,
        nodes: [gBox, gMenu, gString, gErased],
        edges: [
          { id: 'menu-box', from: 'menu', to: 'box', relation: 'dependency', label: '«bind» T -> MenuItem', hidden: true },
          { id: 'string-box', from: 'string', to: 'box', relation: 'dependency', label: '«bind» T -> String', hidden: true },
        ],
        steps: [
          {
            title: 'A class with a placeholder',
            caption: '`Box<T>` is written once. `T` stands for a type that is not known yet: a jar still waiting for its label.',
            focus: ['box'],
          },
          {
            title: 'A box of menu items',
            caption: 'Code declares `Box<MenuItem>`. For that variable, the compiler reads the class with `MenuItem` in place of every `T`. In UML, a dashed arrow marked «bind» means "this is `Box<T>` with `T` filled in".',
            show: ['menu', 'menu-box'],
            focus: ['menu', 'box'],
            activeEdges: ['menu-box'],
          },
          {
            title: 'A box of strings',
            caption: 'Other code declares `Box<String>`. Same source code, a different type argument. Nobody wrote a `StringBox` class.',
            show: ['string', 'string-box'],
            focus: ['string', 'box'],
            activeEdges: ['string-box'],
          },
          {
            title: 'The compiler checks every use',
            caption: 'Reading a `Box<MenuItem>` into a `String` variable is now a compile error, caught before the program ever runs.',
            focus: ['menu'],
            nodeState: { menu: { tone: 'error', badge: 'compile error' } },
            inspect: [
              {
                label: 'javac',
                content: 'String name = box.getItem();\nerror: incompatible types: MenuItem cannot be\nconverted to String',
                language: 'text',
              },
            ],
          },
          {
            title: 'No casts in your code',
            caption: 'Because the compiler knows `getItem()` returns a `MenuItem` here, the cast from the first version is gone.',
            focus: ['menu', 'box'],
            nodeState: { menu: { tone: 'ok', badge: 'no cast' } },
            inspect: [{ label: 'Your code', content: 'MenuItem burger = box.getItem();', language: 'java' }],
          },
          {
            title: 'After compiling: one plain class (Java)',
            caption: 'Java then **erases** the type arguments. `T` becomes `Object`, and the compiler inserts the casts for you, where it has already proved them safe. At run time there is one `Box` class.',
            hide: ['menu', 'string', 'menu-box', 'string-box'],
            show: ['erased'],
            focus: ['box', 'erased'],
            inspect: [{ label: 'What actually runs', content: 'MenuItem burger = (MenuItem) box.getItem();\n                  // cast added by the compiler', language: 'java' }],
          },
          {
            title: 'What erasure means for you',
            caption: 'A `Box<String>` and a `Box<Integer>` are the same class at run time. So a few things are impossible, such as `new T()`. TypeScript erases all its types too, generics included.',
            focus: ['erased'],
            inspect: [
              {
                label: 'Not allowed in Java',
                content: 'new T()            no class to create at run time\nBox<int>           use Box<Integer>: type arguments\n                   must be reference types\nstatic T shared;   one static field for all boxes',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'You can watch erasure happen. Make two boxes with different type arguments, and ask each one for its class.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Erasure in action: two kinds of box, one class.',
      code: `Box<String> name = new Box<>("Veg Burger");
Box<Integer> price = new Box<>(18000);

System.out.println(name.getClass() == price.getClass());  // true
System.out.println(name.getClass().getSimpleName());      // Box`,
      alternatives: [
        {
          language: 'ts',
          code: `const nameBox = new Box('Veg Burger');
const priceBox = new Box(18000);

console.log(nameBox.constructor === priceBox.constructor); // true
console.log(nameBox.constructor.name); // Box`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Both boxes reported the same class while the program ran. The labels were checked by the compiler, then removed.\n\nOracle’s tutorial sums up the trade: erasure means "no new classes are created for parameterized types; consequently, generics incur no runtime overhead." The price is that a generic class can’t ask what its `T` is while it runs.\n\n**Generics move type mistakes from run time to compile time, and in Java they cost nothing while the program runs.**',
    },
    { kind: 'heading', text: 'Generic methods' },
    {
      kind: 'text',
      text: 'A single method can have its own type parameter too. Declare it before the return type: `static <T> Optional<T> first(List<T> items)`. `Optional<T>` is a JDK class for "a `T`, or nothing", so callers can’t forget the empty case. In TypeScript, the usual way to say "or nothing" is the return type `T | null`.\n\nYou rarely write the type argument when calling a generic method. The compiler infers it from the arguments.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'One method, any element type, the type inferred at each call.',
      code: `import java.util.List;
import java.util.Optional;

public class Main {
    static <T> Optional<T> first(List<T> items) {
        return items.isEmpty() ? Optional.empty() : Optional.of(items.get(0));
    }

    public static void main(String[] args) {
        Optional<String> name = first(List.of("Veg Burger", "Fries"));
        Optional<Long> price = first(List.of(18000L, 12000L));
        Optional<String> none = first(List.of());

        System.out.println(name.get() + " " + price.get() + " " + none.isPresent());
        // Veg Burger 18000 false
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function first<T>(items: readonly T[]): T | null {
  return items.length === 0 ? null : items[0];
}

const firstName = first(['Veg Burger', 'Fries']); // string | null
const firstPrice = first([18000, 12000]); // number | null
const nothing = first<string>([]);

console.log(\`\${firstName} \${firstPrice} \${nothing !== null}\`);
// Veg Burger 18000 false`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** `first` was written once, yet it returned a `String`, a `Long` and an empty result, and at each call the compiler knew which type came back.\n\n**A type parameter on a method works like one on a class: written once, filled in at every call.**',
    },
    { kind: 'heading', text: 'A generic repository' },
    {
      kind: 'text',
      text: 'Back to the original problem: one store for customers, restaurants and anything else with an ID. A **repository** is an object that stores and finds items of one type, so the rest of the code never deals with how they are kept. [Repository](lesson:repository-pattern) covers the pattern in full. Here it shows a class with **two** type parameters: the item type `T` and the key type `ID`.\n\nThe store must ask each item for its ID, so items need a common method. That’s a small generic interface.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Identifiable.java',
      caption: 'Anything with an ID. The ID’s type is itself a parameter.',
      code: `public interface Identifiable<ID> {
    ID getId();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'identifiable.ts',
          code: `interface Identifiable<ID> {
  getId(): ID;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'One method, with the ID’s type left open: `String` for customers today, perhaps `Long` for orders tomorrow. Next, the contract for the repository. Interfaces can be generic just like classes.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Repository.java',
      caption: 'Store items of type T, find them by a key of type ID.',
      code: `import java.util.List;
import java.util.Optional;

public interface Repository<T, ID> {
    void save(T item);

    Optional<T> findById(ID id);

    List<T> findAll();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'repository.ts',
          code: `interface Repository<T, ID> {
  save(item: T): void;
  findById(id: ID): T | null;
  findAll(): readonly T[];
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Three methods, all written in terms of `T` and `ID`. Nothing here mentions customers or restaurants.\n\nThe implementation needs to call `getId()` on each item. A plain `T` could be any type at all, so the compiler would refuse. The fix is a **bound**: `T extends Identifiable<ID>` means "`T` may be any type, as long as it implements `Identifiable<ID>`". Inside the class, the compiler then lets you call `getId()` on a `T`.\n\nIn a bound, `extends` is used for interfaces too, in both languages. A `LinkedHashMap` is a map that remembers the order in which keys were added, so `findAll` returns items in the order they were saved.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'InMemoryRepository.java',
      caption: 'One implementation for every kind of item that has an ID.',
      code: `import java.util.LinkedHashMap;
import java.util.Map;

public class InMemoryRepository<T extends Identifiable<ID>, ID> implements Repository<T, ID> {
    private final Map<ID, T> items = new LinkedHashMap<>();

    @Override
    public void save(T item) {
        items.put(item.getId(), item);
    }

    @Override
    public Optional<T> findById(ID id) {
        return Optional.ofNullable(items.get(id));
    }

    @Override
    public List<T> findAll() {
        return List.copyOf(items.values());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'inMemoryRepository.ts',
          code: `class InMemoryRepository<T extends Identifiable<ID>, ID> implements Repository<T, ID> {
  private readonly items = new Map<ID, T>();

  save(item: T): void {
    this.items.set(item.getId(), item);
  }

  findById(id: ID): T | null {
    return this.items.get(id) ?? null;
  }

  findAll(): readonly T[] {
    return [...this.items.values()];
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`save` files each item under its own ID. `findById` returns an empty `Optional` when nothing matches, instead of `null`. `findAll` returns a copy, so callers can’t change the store behind its back.\n\nTwo kinds of item, with nothing else in common. A customer implements `Identifiable<String>`, so its ID is a `String`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Customer.java',
      caption: 'A customer, findable by ID.',
      code: `public class Customer implements Identifiable<String> {
    private final String id;
    private final String name;

    public Customer(String id, String name) {
        this.id = Objects.requireNonNull(id, "id");
        this.name = Objects.requireNonNull(name, "name");
    }

    @Override
    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'customer.ts',
          code: `class Customer implements Identifiable<string> {
  private readonly id: string;
  private readonly name: string;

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
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A customer’s ID is a `String`, so a customer fits any repository whose ID type is `String`. A restaurant does the same. Neither class knows the repository exists.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Restaurant.java',
      caption: 'A restaurant, findable by ID.',
      code: `public class Restaurant implements Identifiable<String> {
    private final String id;
    private final String name;

    public Restaurant(String id, String name) {
        this.id = Objects.requireNonNull(id, "id");
        this.name = Objects.requireNonNull(name, "name");
    }

    @Override
    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'restaurant.ts',
          code: `class Restaurant implements Identifiable<string> {
  private readonly id: string;
  private readonly name: string;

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
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now create one repository for customers and one for restaurants, and use them.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'One repository class, two repositories, each checked by the compiler.',
      code: `Repository<Customer, String> customers = new InMemoryRepository<>();
Repository<Restaurant, String> restaurants = new InMemoryRepository<>();

customers.save(new Customer("C-1", "Asha"));
customers.save(new Customer("C-2", "Meera"));
restaurants.save(new Restaurant("R-7", "Dosa Corner"));

Optional<Customer> found = customers.findById("C-2");
System.out.println(found.isPresent() ? found.get().getName() : "not found");  // Meera
System.out.println(customers.findById("C-9").isPresent());                    // false
System.out.println(customers.findAll().size() + " customers, "
        + restaurants.findAll().size() + " restaurant");                      // 2 customers, 1 restaurant

// customers.save(new Restaurant("R-8", "Wrap Hut"));
// does not compile: a Restaurant is not a Customer`,
      alternatives: [
        {
          language: 'ts',
          code: `const customers: Repository<Customer, string> = new InMemoryRepository<Customer, string>();
const restaurants: Repository<Restaurant, string> = new InMemoryRepository<Restaurant, string>();

customers.save(new Customer('C-1', 'Asha'));
customers.save(new Customer('C-2', 'Meera'));
restaurants.save(new Restaurant('R-7', 'Dosa Corner'));

const found = customers.findById('C-2');
console.log(found !== null ? found.getName() : 'not found'); // Meera
console.log(customers.findById('C-9') !== null); // false
console.log(\`\${customers.findAll().length} customers, \${restaurants.findAll().length} restaurant\`); // 2 customers, 1 restaurant

// @ts-expect-error: a Restaurant is not a Customer
customers.save(new Restaurant('R-8', 'Wrap Hut'));`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Both repositories came from one class. The customer store found Meera by her ID and reported nothing for `C-9`. The last line, saving a restaurant into the customer store, is the salt going into the sugar jar: the compiler refuses it.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Why TypeScript rejects the wrong item too',
      text: 'TypeScript compares types by shape, and `Customer` and `Restaurant` have exactly the same public methods. It still rejects the restaurant, for a subtle reason: both classes have private fields, and TypeScript treats a private member as belonging to the class that declared it. Two classes with only matching public members would be interchangeable. TypeScript also lets you write a bound as a shape directly: `<T extends { id: string }>` accepts any object with a string `id` property.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A generic repository and the types that use it',
        width: 800,
        height: 400,
        nodes: [rIdent, rRepo, rMem, rCustomer, rRestaurant],
        edges: [
          { id: 'mem-repo', from: 'mem', to: 'repo', relation: 'implements', hidden: true },
          { id: 'mem-ident', from: 'mem', to: 'ident', relation: 'dependency', hidden: true },
          { id: 'cust-ident', from: 'customer', to: 'ident', relation: 'implements', hidden: true },
          { id: 'rest-ident', from: 'restaurant', to: 'ident', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'A generic contract',
            caption: '`Repository<T, ID>` has two type parameters. `T` is what it stores. `ID` is the type of the key used to find it.',
            focus: ['repo'],
          },
          {
            title: 'One generic implementation',
            caption: '`InMemoryRepository<T, ID>` implements the interface and stays generic. It keeps a `Map<ID, T>` from each key to its item.',
            show: ['mem', 'mem-repo'],
            focus: ['mem', 'repo'],
            activeEdges: ['mem-repo'],
          },
          {
            title: 'The bound on T',
            caption: 'To store an item, the repository calls `item.getId()`. Its full declaration is `InMemoryRepository<T extends Identifiable<ID>, ID>`: only types that implement `Identifiable` are allowed as `T`.',
            show: ['ident', 'mem-ident'],
            focus: ['mem', 'ident'],
            activeEdges: ['mem-ident'],
            inspect: [{ label: 'Inside save(item)', content: 'items.put(item.getId(), item);\n// allowed only because T extends Identifiable<ID>', language: 'java' }],
          },
          {
            title: 'Customer fits the bound',
            caption: '`Customer` implements `Identifiable<String>`, so it can be the `T` of a repository whose `ID` is `String`.',
            show: ['customer', 'cust-ident'],
            focus: ['customer', 'ident'],
            activeEdges: ['cust-ident'],
          },
          {
            title: 'So does Restaurant',
            caption: '`Restaurant` implements the same interface. It shares nothing else with `Customer`, and needs nothing else.',
            show: ['restaurant', 'rest-ident'],
            focus: ['restaurant', 'ident'],
            activeEdges: ['rest-ident'],
          },
          {
            title: 'One class, many repositories',
            caption: 'Each declaration fills in the parameters. The compiler checks every `save` and `findById` against them. A type that does not implement `Identifiable` is rejected.',
            focus: ['repo', 'mem', 'ident', 'customer', 'restaurant'],
            activeEdges: ['mem-repo', 'mem-ident', 'cust-ident', 'rest-ident'],
            inspect: [
              {
                label: 'Uses of the one class',
                content: 'Repository<Customer, String>    ok\nRepository<Restaurant, String>  ok\nInMemoryRepository<MenuItem, String>\n  error: MenuItem is not Identifiable',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Write the storage logic once, and let the type parameters say what is stored.**',
    },
    { kind: 'heading', text: 'Bounded type parameters' },
    {
      kind: 'text',
      text: 'Bounds are useful in generic methods too. Suppose the app needs the most expensive item in a list. A method `max(List<T> items)` must compare items, but an unbounded `T` has no comparison method.\n\nJava’s built-in `Comparable<T>` interface has one method, `compareTo`. It returns a negative number, zero or a positive number when this object is smaller than, equal to or larger than the other. `String`, `Integer` and many JDK classes implement it. Make `MenuItem` implement it too, comparing by price. TypeScript has no built-in equivalent, so its tab declares a small `Comparable` interface just above the class.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuItem.java',
      caption: 'MenuItem can now be compared with another MenuItem, by price.',
      code: `public class MenuItem implements Comparable<MenuItem> {
    private final String name;
    private final long pricePaise;

    public MenuItem(String name, long pricePaise) {
        if (pricePaise < 0) {
            throw new IllegalArgumentException("price cannot be negative: " + pricePaise);
        }
        this.name = Objects.requireNonNull(name, "name");
        this.pricePaise = pricePaise;
    }

    public String getName() {
        return name;
    }

    public long getPricePaise() {
        return pricePaise;
    }

    @Override
    public int compareTo(MenuItem other) {
        return Long.compare(pricePaise, other.pricePaise);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'menuItem.ts',
          code: `// Java has Comparable built in. TypeScript needs its own.
interface Comparable<T> {
  compareTo(other: T): number;
}

class MenuItem implements Comparable<MenuItem> {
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

  compareTo(other: MenuItem): number {
    return this.pricePaise - other.pricePaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`compareTo` compares prices, so ₹120 fries come before a ₹180 burger.\n\nNow the method. `<T extends Comparable<T>>` reads: "`T` is any type that can be compared with itself". That bound is what allows the call `item.compareTo(best)`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'A bounded generic method works for any comparable type.',
      code: `public class Main {
    static <T extends Comparable<T>> T max(List<T> items) {
        if (items.isEmpty()) {
            throw new IllegalArgumentException("list is empty");
        }
        T best = items.get(0);
        for (T item : items) {
            if (item.compareTo(best) > 0) {
                best = item;
            }
        }
        return best;
    }

    public static void main(String[] args) {
        List<MenuItem> menu = List.of(
                new MenuItem("Fries", 12000),
                new MenuItem("Veg Burger", 18000),
                new MenuItem("Paneer Wrap", 16000));

        System.out.println(max(menu).getName());                  // Veg Burger
        System.out.println(max(List.of("Dosa", "Fries", "Idli"))); // Idli
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function max<T extends Comparable<T>>(items: readonly T[]): T {
  if (items.length === 0) {
    throw new RangeError('list is empty');
  }
  let best = items[0];
  for (const item of items) {
    if (item.compareTo(best) > 0) {
      best = item;
    }
  }
  return best;
}

const menu = [new MenuItem('Fries', 12000), new MenuItem('Veg Burger', 18000), new MenuItem('Paneer Wrap', 16000)];

console.log(max(menu).getName()); // Veg Burger
// TypeScript strings have no compareTo method, so max(['Dosa', 'Fries']) does not compile here.`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** `max` picked the ₹180 Veg Burger. In Java, the same `max` also works on strings, because `String` implements `Comparable<String>`: "Idli" comes last in alphabetical order. Passing a list of `Customer` wouldn’t compile, because `Customer` isn’t comparable.\n\nThe JDK’s own `Collections.max` is declared as `<T extends Object & Comparable<? super T>> T max(Collection<? extends T> coll)`. It looks alarming, but you now know almost every piece. The `?` comes next. The `Object &` part is there so that code compiled before Java had generics keeps working, and you can ignore it.\n\n**A bound is a promise about `T`, and that promise is what lets you call methods on it.**',
    },
    { kind: 'heading', text: 'Wildcards in Java: extends for reading, super for writing' },
    {
      kind: 'text',
      text: 'This section is about Java. There’s a rule that surprises everyone once: a `List<Integer>` is **not** a `List<Number>`, even though every `Integer` is a `Number`. If it were, code holding the list as `List<Number>` could add a `Double` to it, and the list of integers would be corrupted. This rule has a name: Java’s generic types are **invariant**.\n\nSo a method declared as `total(List<Number> amounts)` refuses a `List<Integer>`. A **wildcard** fixes this. `List<? extends Number>` means "a list of some type that extends `Number`". You can read `Number` values out of it, but you can’t add numbers to it, because the compiler doesn’t know the exact element type.',
    },
    {
      kind: 'text',
      text: 'The opposite case is a method that *puts* values into a list. `List<? super Integer>` means "a list of `Integer` or of one of its supertypes", such as a `List<Integer>`, `List<Number>` or `List<Object>`. Any of those can safely hold an `Integer`, so adding is allowed. Reading gives back only `Object`.\n\nThis example is Java only. TypeScript has no wildcards. It lets an array of a subtype be passed where an array of its supertype is expected, and marking such a parameter `readonly` stops the function from adding the wrong kind of element.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Amounts.java',
      caption: 'One method reads from a list, the other writes to one.',
      code: `public final class Amounts {
    private Amounts() {
    }

    /** Reads numbers from the list: the list is a producer, so "extends". */
    public static long total(List<? extends Number> amounts) {
        long sum = 0;
        for (Number amount : amounts) {
            sum += amount.longValue();
        }
        return sum;
    }

    /** Writes integers into the list: the list is a consumer, so "super". */
    public static void addTips(List<? super Integer> target) {
        target.add(2000);
        target.add(3000);
    }
}`,
    },
    {
      kind: 'text',
      text: '`total` only reads from its list. `addTips` only writes to its list. Call both with lists of different element types.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Lists of different element types, accepted where it is safe.',
      code: `import java.util.ArrayList;

List<Integer> tips = List.of(2000, 3000);
List<Long> prices = List.of(18000L, 12000L);

System.out.println(Amounts.total(tips));    // 5000
System.out.println(Amounts.total(prices));  // 30000

List<Number> collected = new ArrayList<>();
Amounts.addTips(collected);
System.out.println(collected);              // [2000, 3000]`,
    },
    {
      kind: 'text',
      text: '**What just happened.** `total` accepted a list of `Integer` and a list of `Long`, and `addTips` filled a list of `Number`. Here’s why each call is allowed.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Producer extends, consumer super',
        width: 800,
        height: 380,
        nodes: [wTips, wPrices, wTotal, wAdd, wCollected],
        edges: [
          { id: 't-tot', from: 'tips', to: 'total' },
          { id: 'p-tot', from: 'prices', to: 'total' },
          { id: 'a-c', from: 'add', to: 'collected' },
        ],
        steps: [
          {
            title: 'Reading from a list of integers',
            caption: '`total(tips)` reads each element as a `Number`. A `List<Integer>` fits `List<? extends Number>`, because every element it can produce is a `Number`.',
            focus: ['tips', 'total'],
            activeEdges: ['t-tot'],
            packets: [{ path: ['tips', 'total'], label: '2000, 3000', tone: 'data' }],
            inspect: [{ label: 'Result', content: 'total(tips) = 5000', language: 'text' }],
          },
          {
            title: 'Reading from a list of longs',
            caption: 'The same method accepts a `List<Long>`. Without the wildcard, a parameter of type `List<Number>` would accept neither list.',
            focus: ['prices', 'total'],
            activeEdges: ['p-tot'],
            packets: [{ path: ['prices', 'total'], label: '18000, 12000', tone: 'data' }],
            inspect: [{ label: 'Result', content: 'total(prices) = 30000', language: 'text' }],
          },
          {
            title: 'But you cannot add to it',
            caption: 'Inside `total`, the list might be a `List<Long>` or a `List<Integer>`. Adding any number could break it, so the compiler refuses to add one.',
            focus: ['total'],
            nodeState: { total: { tone: 'warn', badge: 'read only' } },
            inspect: [{ label: 'Inside total', content: 'amounts.add(5);\n// does not compile: the exact element type\n// is unknown', language: 'java' }],
          },
          {
            title: 'Writing integers into a list',
            caption: '`addTips(collected)` puts two `Integer` values into a `List<Number>`. The parameter `List<? super Integer>` accepts any list that can hold integers.',
            focus: ['add', 'collected'],
            activeEdges: ['a-c'],
            packets: [{ path: ['add', 'collected'], label: '2000, 3000', tone: 'data' }],
            inspect: [{ label: 'collected', content: '[2000, 3000]', language: 'text' }],
          },
          {
            title: 'PECS',
            caption: 'Joshua Bloch’s memory aid for this is PECS: producer `extends`, consumer `super`. If a parameter only gives you values, use `extends`. If it only takes your values, use `super`. If it does both, use no wildcard.',
            focus: ['tips', 'prices', 'total', 'add', 'collected'],
            activeEdges: ['t-tot', 'p-tot', 'a-c'],
            inspect: [
              {
                label: 'The JDK does the same',
                content: 'Collections.copy(\n    List<? super T> dest,     // consumer\n    List<? extends T> src)    // producer',
                language: 'java',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Oracle’s tutorial states the same rule in its own words: an "in" variable, which serves up data, is defined with `extends`, and an "out" variable, which receives data, is defined with `super`. Bloch’s *Effective Java* (third edition) covers it in Item 31, "Use bounded wildcards to increase API flexibility".\n\nWildcards belong mostly in method parameters of library-style code. In your own classes, plain type parameters such as `Repository<T, ID>` are usually all you need.',
    },
    {
      kind: 'think',
      question: 'Why not skip generics and write `Repository<Object, Object>` everywhere? It would accept anything.',
      answer: 'That’s the `Object` box again. Every `findById` would return an `Object` that callers must cast, and nothing would stop code from saving a restaurant into the customer store. The mistake would show up later, as a `ClassCastException` far from the bug. Generics move those checks to compile time, and they cost nothing at run time in Java, because the type arguments are erased after checking.',
    },
  ],
  takeaways: [
    'A **type parameter** such as the `T` in `Box<T>` lets one class or method work with many types while the compiler still checks each use.',
    'Generics remove casts and turn wrong-type mistakes into compile errors instead of run-time crashes.',
    'A class can have several type parameters, as in `Repository<T, ID>`. A **bound** such as `T extends Identifiable<ID>` lets the code call methods on `T`.',
    'In Java, `List<Integer>` is not a `List<Number>`. Use `? extends` for lists you read from and `? super` for lists you write to: PECS.',
    'Java erases type arguments after checking them, so a generic class can’t create a `new T()`. Type arguments must be reference types: `Box<Integer>`, not `Box<int>`. TypeScript erases all types, generics included.',
  ],
  explainIt:
    'Generics let me write one class or method that works with many types while keeping compile-time type checking. A type parameter like the `T` in `Box<T>` is a placeholder that each use fills in, so reading from a `Box<MenuItem>` needs no cast and putting a string in it does not compile. In a food delivery app, one `InMemoryRepository<T extends Identifiable<ID>, ID>` serves customers and restaurants, and the bound lets it call `getId()`. In Java, generic types are invariant, so for flexible method parameters I use wildcards: `? extends` for a list I only read from and `? super` for one I only write to, which is the PECS rule. Java erases type arguments after checking them, so generics cost nothing at run time, but I can’t write `new T()`, and primitives need wrappers such as `Integer`.',
  references: [
    {
      title: 'Why Use Generics?',
      url: 'https://docs.oracle.com/javase/tutorial/java/generics/why.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'The start of Oracle’s generics trail: type checks at compile time and no casts.',
    },
    {
      title: 'Guidelines for Wildcard Use',
      url: 'https://docs.oracle.com/javase/tutorial/java/generics/wildcardGuidelines.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'When to use `extends`, `super` or no wildcard, with the "in" and "out" variable rule.',
    },
    {
      title: 'Type Erasure',
      url: 'https://docs.oracle.com/javase/tutorial/java/generics/erasure.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'What the compiler does with type arguments after checking them.',
    },
    {
      title: 'Generics',
      url: 'https://www.typescriptlang.org/docs/handbook/2/generics.html',
      source: 'TypeScript Handbook',
      note: 'Generic functions, classes and constraints in TypeScript.',
    },
    {
      title: 'Effective Java, Third Edition',
      url: 'https://www.informit.com/store/effective-java-9780134686097',
      source: 'Joshua Bloch (Addison-Wesley, 2018)',
      note: 'Items 26 to 33, the generics chapter, cover the topic in depth, including PECS in Item 31. Intermediate to advanced.',
    },
  ],
});
