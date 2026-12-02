import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: entities and value objects in the food delivery app ---------- */

const customerBox: DiagramNode = {
  id: 'customer',
  label: 'Customer',
  kind: 'class',
  stereotype: 'entity',
  x: 140,
  y: 100,
  members: ['- id: String', '- name: String', '---', '+ rename(name: String): void', '+ equals(o: Object): boolean', '+ hashCode(): int'],
  info: 'An **entity**. A customer is known by its `id`, and its `equals` and `hashCode` use only that id. Asha can change her name and she is still the same customer.',
};

const orderBox: DiagramNode = {
  id: 'order',
  label: 'Order',
  kind: 'class',
  stereotype: 'entity',
  x: 420,
  y: 100,
  hidden: true,
  members: ['- id: String', '- customer: Customer', '- deliverTo: Address', '- status: OrderStatus', '---', '+ total(): Money'],
  info: 'An **entity**. Order `o-1001` moves from PLACED to DELIVERED in about an hour. Its status changes, but it stays order `o-1001` the whole time.',
};

const addressBox: DiagramNode = {
  id: 'address',
  label: 'Address',
  kind: 'class',
  stereotype: 'value object',
  x: 420,
  y: 330,
  hidden: true,
  members: ['- street: String', '- city: String', '- postalCode: String'],
  info: 'A **value object**. Two addresses with the same street, city and postal code are the same place. An address has no id of its own.',
};

const menuItemBox: DiagramNode = {
  id: 'menu',
  label: 'MenuItem',
  kind: 'class',
  x: 660,
  y: 100,
  hidden: true,
  members: ['- name: String', '- price: Money', '---', '+ changePrice(p: Money): void'],
  info: 'A dish on Lakshmi’s menu. Its price can change, so it holds a reference to a `Money` and swaps it for a new one when the price changes.',
};

const moneyBox: DiagramNode = {
  id: 'money',
  label: 'Money',
  kind: 'class',
  stereotype: 'value object',
  x: 660,
  y: 330,
  hidden: true,
  members: ['- amountPaise: long', '- currency: String', '---', '+ plus(other: Money): Money', '+ minus(other: Money): Money'],
  info: 'A **value object**. ₹500 is ₹500, whichever object holds it. `plus` and `minus` return a new `Money` and never change this one.',
};

/* ---------- Diagram 2: a shared price, mutable and then immutable ---------- */

const codeNode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the demo below',
  kind: 'generic',
  x: 110,
  y: 200,
  w: 150,
  info: 'The code that puts the wrap on offer. It holds references to both menu items.',
};

const thaliObj: DiagramNode = {
  id: 'thali',
  label: 'thali: MenuItem',
  kind: 'object',
  x: 370,
  y: 100,
  w: 180,
  info: 'The Veg Thali. Its `price` field holds a reference to a `Money` object, not a copy of it.',
};

const wrapObj: DiagramNode = {
  id: 'wrap',
  label: 'wrap: MenuItem',
  kind: 'object',
  x: 370,
  y: 300,
  w: 170,
  info: 'The Paneer Wrap. It was created with the same `lunchPrice` object as the thali.',
};

const priceObj: DiagramNode = {
  id: 'price',
  label: 'lunchPrice: Money',
  kind: 'object',
  x: 640,
  y: 200,
  w: 190,
  info: 'One `Money` object, referred to by both menu items. Whatever happens to it, both of them see.',
};

const cheaperObj: DiagramNode = {
  id: 'cheaper',
  label: 'cheaper: Money',
  kind: 'object',
  x: 640,
  y: 340,
  w: 170,
  hidden: true,
  info: 'A new `Money` object made by `minus`. The old object was not touched.',
};

/* ---------- Diagram 3: how a hash set finds an equal value ---------- */

const setCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 110,
  y: 110,
  w: 140,
  info: 'Code that asks the set whether it already holds ₹500.',
};

const queryObj: DiagramNode = {
  id: 'b',
  label: 'b: Money',
  kind: 'object',
  x: 110,
  y: 310,
  w: 140,
  info: 'A brand-new `Money` object with 50000 paise and INR. It is not the object in the set, but it has the same values.',
};

const setObj: DiagramNode = {
  id: 'set',
  label: 'set: HashSet<Money>',
  kind: 'object',
  x: 400,
  y: 210,
  w: 210,
  info: 'A Java `HashSet`. It keeps its elements in numbered buckets, picked from each element’s hash code, so a lookup checks one bucket instead of every element.',
};

const storedObj: DiagramNode = {
  id: 'a',
  label: 'a: Money',
  kind: 'object',
  x: 680,
  y: 210,
  w: 140,
  info: 'The `Money` object added to the set earlier: 50000 paise and INR. It sits in the bucket its hash code picked.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Lakshmi runs a small lunch kitchen in Kochi and sells through a food delivery app. Her veg thali and her paneer wrap both cost ₹150. On Friday morning she puts only the wrap on offer: ₹20 off. By 1 pm, the app is selling the thali for ₹130 as well. Nobody touched the thali.\n\nThe cause is a class the team added last week. Until then, prices were plain numbers such as `long pricePaise`. A bare number is easy to misread: is 15000 in paise (₹150) or in rupees (₹15,000)? And which currency is it? So the team wrapped the amount and its currency in a small `Money` class. Here it is. See if you can spot the bug before we run it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Money.java',
      caption: 'A first, mutable Money class. The amount is in paise.',
      code: `import java.util.Objects;

public class Money {
    private long amountPaise;
    private final String currency;

    public Money(long amountPaise, String currency) {
        this.amountPaise = amountPaise;
        this.currency = Objects.requireNonNull(currency, "currency");
    }

    public long getAmountPaise() {
        return amountPaise;
    }

    public void subtract(long paise) {
        amountPaise -= paise;  // changes this object in place
    }

    @Override
    public String toString() {
        return amountPaise + " " + currency;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'money.ts',
          code: `class Money {
  private amountPaise: number;
  private readonly currency: string;

  constructor(amountPaise: number, currency: string) {
    this.amountPaise = amountPaise;
    this.currency = currency;
  }

  getAmountPaise(): number {
    return this.amountPaise;
  }

  subtract(paise: number): void {
    this.amountPaise -= paise; // changes this object in place
  }

  toString(): string {
    return \`\${this.amountPaise} \${this.currency}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'It looks harmless. Notice one method, though: `subtract` changes the object it is called on. Keep that in mind.\n\nA menu item now holds a `Money` instead of a number. Prices change, so it has a `changePrice` method.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MenuItem.java',
      caption: 'A menu item that refers to a Money object.',
      code: `public class MenuItem {
    private final String name;
    private Money price;

    public MenuItem(String name, Money price) {
        this.name = Objects.requireNonNull(name, "name");
        this.price = Objects.requireNonNull(price, "price");
    }

    public String getName() {
        return name;
    }

    public Money getPrice() {
        return price;
    }

    public void changePrice(Money newPrice) {
        this.price = Objects.requireNonNull(newPrice, "newPrice");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'menuItem.ts',
          code: `class MenuItem {
  private readonly name: string;
  private price: Money;

  constructor(name: string, price: Money) {
    this.name = name;
    this.price = price;
  }

  getName(): string {
    return this.name;
  }

  getPrice(): Money {
    return this.price;
  }

  changePrice(newPrice: Money): void {
    this.price = newPrice;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now Friday morning, in code. Both dishes cost the same, so the code builds one price and passes it to both. Then it takes ₹20 (2000 paise) off the wrap.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The bug: one discount changes two prices.',
      code: `Money lunchPrice = new Money(15000, "INR");  // ₹150
MenuItem thali = new MenuItem("Veg Thali", lunchPrice);
MenuItem wrap = new MenuItem("Paneer Wrap", lunchPrice);

// The wrap goes on offer: ₹20 (2000 paise) off.
wrap.getPrice().subtract(2000);

System.out.println(wrap.getPrice());   // 13000 INR
System.out.println(thali.getPrice());  // 13000 INR, but nobody discounted the thali`,
      alternatives: [
        {
          language: 'ts',
          code: `const lunchPrice = new Money(15000, 'INR'); // ₹150
const thali = new MenuItem('Veg Thali', lunchPrice);
const wrap = new MenuItem('Paneer Wrap', lunchPrice);

// The wrap goes on offer: ₹20 (2000 paise) off.
wrap.getPrice().subtract(2000);

console.log(wrap.getPrice().toString()); // 13000 INR
console.log(thali.getPrice().toString()); // 13000 INR, but nobody discounted the thali`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Both menu items hold a reference to the *same* `Money` object. You met this in [Classes and objects](lesson:classes-and-objects): two variables, one object. `wrap.getPrice()` handed back that shared object, and `subtract` changed it. The thali reads its price from the same object, so it dropped to ₹130 too.\n\nMartin Fowler calls this an **aliasing bug**: "I change a date in one place and it has consequences beyond what I expected." Notice where the bug really lives. Not in the discount code, but in the design of `Money`. A price is a *value*, like the number 150. Nobody expects 150 to turn into 130 because someone else used it.\n\n**A price should behave like a number: you can replace it, but you cannot bend it.**',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A ₹500 note and a customer named Asha',
      text: 'Lend a friend a ₹500 note, and they may hand back a different ₹500 note next week. You do not mind: all that matters is what it is worth.\n\nNow picture two customers called Asha Rao, both in Pune. If the app sends one Asha’s biryani to the other, that is a real problem, even though their names match. What matters is *which* Asha. And if one of them changes her phone number, she is still the same Asha.',
    },
    {
      kind: 'table',
      caption: 'Two ₹500 notes are interchangeable. Two customers named Asha are not.',
      columns: ['In everyday life', 'In code', 'In the food app'],
      rows: [
        ['A ₹500 note', 'A **value object**: defined only by its values', '`Money`, `Address`'],
        ['Swapping one note for another', 'Two values with the same fields are equal', '`Money.of(50000, "INR")` equals any other ₹500'],
        ['A customer named Asha', 'An **entity**: it has an identity', '`Customer`, `Order`'],
        ['Telling the two Ashas apart', 'Compare by id, not by data', '`c-42` is not `c-77`'],
        ['Asha changes her name or her number', 'The data changes, the identity stays', 'After `rename(...)`, she is still `c-42`'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Entity', meaning: 'An object with an identity that stays the same while its data changes. A customer, an order. Usually known by an id.' },
        { term: 'Value object', meaning: 'An object defined only by its values, such as an amount of money or an address. Two value objects with the same values are interchangeable.' },
        { term: 'Immutable', meaning: 'Describes an object that cannot change after it is created. Operations return new objects instead.' },
        { term: 'Aliasing bug', meaning: 'A bug where two references point to one object, and a change through one surprises the code using the other.' },
        { term: 'Record', meaning: 'A Java class declared with `record` that holds a fixed set of values. Java writes its constructor, accessors, `equals`, `hashCode` and `toString` for you.' },
        { term: 'Defensive copy', meaning: 'A private copy of a mutable object, made so that outside code cannot change your object’s data through a shared reference.' },
      ],
    },
    { kind: 'heading', text: 'Two kinds of objects' },
    {
      kind: 'text',
      text: 'This split has a well-known source. Eric Evans’s book *Domain-Driven Design* (2003) sorts domain objects into kinds, and Martin Fowler summarizes two of them in [Evans Classification](https://martinfowler.com/bliki/EvansClassification.html).\n\nAn **entity** is one of the "objects that have a distinct identity that runs through time and different representations." Order `o-1001` changes from PLACED to DELIVERED, but it stays the same order. The two Ashas share a name and are still two customers.\n\nA **value object** is one of the "objects that matter only as the combination of their attributes." Two `Money` objects that both say ₹500 are equal in every way that matters. You never ask "which ₹500 is this?"',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Entities and value objects in the food delivery app',
        width: 800,
        height: 420,
        nodes: [customerBox, orderBox, addressBox, menuItemBox, moneyBox],
        edges: [
          { id: 'o-c', from: 'order', to: 'customer', relation: 'association', fromLabel: '*', toLabel: '1', hidden: true },
          { id: 'o-a', from: 'order', to: 'address', relation: 'association', toLabel: '1', hidden: true },
          { id: 'm-m', from: 'menu', to: 'money', relation: 'association', toLabel: '1', hidden: true },
          { id: 'o-m', from: 'order', to: 'money', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'Customer is an entity',
            caption: 'The `«entity»` label above the name is a UML stereotype, used here to mark the kind of object. Asha is customer `c-42`, and that id never changes.',
            focus: ['customer'],
            inspect: [{ label: 'customer (fields)', content: 'id   = "c-42"\nname = "Asha Rao"', language: 'text' }],
          },
          {
            title: 'Its data changes, its identity does not',
            caption: 'Asha updates her name in the app. Every field except the id could change like this. She is still customer `c-42`, with the same orders and the same saved addresses.',
            focus: ['customer'],
            nodeState: { customer: { tone: 'ok', badge: 'still c-42' } },
            inspect: [{ label: 'customer (fields)', content: 'id   = "c-42"          unchanged\nname = "Asha Kumar"    changed', language: 'text' }],
          },
          {
            title: 'Order is an entity too',
            caption: 'An order lives for an hour or so, and its status changes several times. The app follows *this* order through all of it, by its id. Each order belongs to one customer, and a customer has many orders.',
            show: ['order', 'o-c'],
            focus: ['order', 'customer'],
            activeEdges: ['o-c'],
            inspect: [{ label: 'order (fields)', content: 'id       = "o-1001"\ncustomer = c-42\nstatus   = PLACED -> PREPARING -> DELIVERED', language: 'text' }],
          },
          {
            title: 'Address is a value object',
            caption: 'An address has no id. If two orders go to 12 MG Road, Pune 411001, they go to the same place. The stereotype `«value object»` marks it.',
            show: ['address', 'o-a'],
            focus: ['order', 'address'],
            activeEdges: ['o-a'],
            inspect: [{ label: 'Two address objects, one place', content: 'Address("12 MG Road", "Pune", "411001")\nAddress("12 MG Road", "Pune", "411001")\n-> equal', language: 'text' }],
          },
          {
            title: 'Money is a value object',
            caption: 'An amount of money is just a number and a currency. Any two `Money` objects with 50000 paise and INR can stand in for each other, like two ₹500 notes.',
            show: ['money'],
            focus: ['money'],
            inspect: [{ label: 'Two money objects, one value', content: 'Money(50000, "INR")\nMoney(50000, "INR")\n-> equal', language: 'text' }],
          },
          {
            title: 'A menu item holds its price',
            caption: 'A menu item refers to a `Money` for its price. When the price changes, the menu item swaps its reference for a different `Money`. The old value is never edited.',
            show: ['menu', 'm-m'],
            focus: ['menu', 'money'],
            activeEdges: ['m-m'],
          },
          {
            title: 'An order’s total is a Money',
            caption: 'An order works out its total as a `Money`. The dashed arrow is a dependency: `Order` creates and returns `Money` values without keeping one as a field.',
            show: ['o-m'],
            focus: ['order', 'money'],
            activeEdges: ['o-m'],
          },
          {
            title: 'The rule of thumb',
            caption: 'Ask: if two of these have the same data, are they the same thing? For `Money` and `Address`, yes, so they are values. For `Customer` and `Order`, no, so they are entities with ids.',
            focus: ['customer', 'order', 'address', 'money', 'menu'],
            nodeState: {
              customer: { tone: 'busy', badge: 'compare by id' },
              order: { tone: 'busy', badge: 'compare by id' },
              address: { tone: 'ok', badge: 'compare by value' },
              money: { tone: 'ok', badge: 'compare by value' },
            },
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Entities and value objects side by side.',
      columns: ['Question', 'Entity', 'Value object'],
      rows: [
        ['What makes two of them equal?', 'The same id', 'The same values in every field'],
        ['Does it change over time?', 'Yes: status, name, phone number', 'No: make a new one instead'],
        ['Does it need an id?', 'Yes', 'No'],
        ['Can two parts of the code share one object?', 'Yes, on purpose: both should see changes', 'Yes, safely, because it never changes'],
        ['Examples in the food app', '`Customer`, `Order`, `Restaurant`, `DeliveryPartner`', '`Money`, `Address`, a delivery time slot'],
      ],
    },
    {
      kind: 'text',
      text: 'The same idea can land on either side in different systems. In the food app, an address is a value. In the postal department’s own system, an address may be an entity with an id and a history. Decide by asking what the business cares about.\n\n**An entity is *who*. A value object is *what*.**',
    },
    { kind: 'heading', text: 'Entities: equal when the id is equal' },
    {
      kind: 'text',
      text: 'In Java, `==` compares references: it is true only for the very same object. The `equals` method is the one meant to say "these two are the same thing". Its default version, inherited from `Object`, also compares references.\n\nThat default is wrong for an entity in one common case. A program often loads the same customer twice, say once for each web request, and gets two objects. Both describe customer `c-42`, so `equals` should say true. The fix is to override `equals` to compare ids. The rules for `equals` then say you must override `hashCode` as well. We will see why in a moment.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Customer.java',
      caption: 'An entity: equals and hashCode use only the id.',
      code: `public final class Customer {
    private final String id;
    private String name;

    public Customer(String id, String name) {
        this.id = Objects.requireNonNull(id, "id");
        this.name = Objects.requireNonNull(name, "name");
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void rename(String newName) {
        this.name = Objects.requireNonNull(newName, "newName");
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof Customer other)) {
            return false;
        }
        return id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return id.hashCode();
    }

    @Override
    public String toString() {
        return "Customer[id=" + id + ", name=" + name + "]";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'customer.ts',
          code: `class Customer {
  private readonly id: string;
  private name: string;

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

  rename(newName: string): void {
    this.name = newName;
  }

  equals(other: Customer): boolean {
    return this.id === other.id;
  }

  toString(): string {
    return \`Customer[id=\${this.id}, name=\${this.name}]\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice four things. The `id` field is `final`, because an identity that changes is no identity. The `name` field is not final, because entities do change. `o instanceof Customer other` checks the type and names the result in one step: Java’s pattern matching for `instanceof`. And the class itself is `final`, so nobody can subclass it. A subclass that compared differently could make `a.equals(b)` and `b.equals(a)` disagree.\n\nTypeScript has no built-in `equals` that the language calls for you. Its `===` operator compares references, like Java’s `==`. So the TypeScript version offers an ordinary `equals` method that callers use on purpose.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Same id, same customer. Same name, different customers.',
      code: `Customer loaded = new Customer("c-42", "Asha Rao");
Customer loadedAgain = new Customer("c-42", "Asha Rao");
System.out.println(loaded == loadedAgain);       // false: two objects
System.out.println(loaded.equals(loadedAgain));  // true: one customer

loaded.rename("Asha Kumar");
System.out.println(loaded.equals(loadedAgain));  // true: still customer c-42

Customer namesake = new Customer("c-77", "Asha Rao");
System.out.println(loadedAgain.equals(namesake)); // false: another person`,
      alternatives: [
        {
          language: 'ts',
          code: `const loaded = new Customer('c-42', 'Asha Rao');
const loadedAgain = new Customer('c-42', 'Asha Rao');
console.log(loaded === loadedAgain); // false: two objects
console.log(loaded.equals(loadedAgain)); // true: one customer

loaded.rename('Asha Kumar');
console.log(loaded.equals(loadedAgain)); // true: still customer c-42

const namesake = new Customer('c-77', 'Asha Rao');
console.log(loadedAgain.equals(namesake)); // false: another person`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Two loads of customer `c-42` gave two objects, so `==` said false, but `equals` said true: one customer. A new name changed nothing about who she is. Then the other Asha, `c-77`, arrived with the very same name, and `equals` said false. Same data, different people.\n\n**Compare entities by id, never by their data.**',
    },
    { kind: 'heading', text: 'Value objects: equal values, and no changes' },
    {
      kind: 'text',
      text: 'A value object needs two things that the first `Money` lacked. Equality must compare values. And the object must be **immutable**: once created, it never changes. Fowler’s page on [value objects](https://martinfowler.com/bliki/ValueObject.html) puts the rule plainly: "value objects should be immutable." An operation like "take ₹20 off" returns a *new* `Money`, and the old one stays as it was.\n\nJava has a feature built for this: the **record**. You declare the fields in the header, and Java writes the rest. The JDK documentation describes a record class as "a shallowly immutable, transparent carrier for a fixed set of values". Each field is called a component. For each one, Java generates a `private final` field and an accessor method with the same name, so `amountPaise()` returns the amount. It also writes `equals`, `hashCode` and `toString` from all the components.',
    },
    {
      kind: 'text',
      text: 'Here is the `Money` that later projects in this course use. Read it in four parts.\n\n**Validation.** The block `public Money { … }` is a **compact constructor**. It runs checks before Java assigns the fields. The currency must have the shape of an ISO 4217 code: three capital letters, such as `INR`. (`Currency.getInstance` would also check that the code really exists.)\n\n**Arithmetic returns new objects.** `plus`, `minus` and `times` never change `this`. If a `long` would overflow, `Math.addExact` and its siblings throw an `ArithmeticException` instead of silently wrapping around to a wrong number.\n\n**A currency check.** Adding rupees to dollars is a bug, so `plus`, `minus` and `isGreaterThan` refuse it.\n\n**A rounding rule.** Money cannot hold a fraction of a paisa, so `split` must decide where the leftover paise go.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Money.java',
      caption: 'Money as an immutable value object, written as a record.',
      code: `import java.util.ArrayList;
import java.util.List;

public record Money(long amountPaise, String currency) {

    public Money {
        Objects.requireNonNull(currency, "currency");
        if (!currency.matches("[A-Z]{3}")) {
            throw new IllegalArgumentException("currency must be a 3-letter ISO 4217 code, got " + currency);
        }
    }

    public static Money of(long amountPaise, String currency) {
        return new Money(amountPaise, currency);
    }

    public static Money zero(String currency) {
        return new Money(0, currency);
    }

    public Money plus(Money other) {
        requireSameCurrency(other);
        return new Money(Math.addExact(amountPaise, other.amountPaise), currency);
    }

    public Money minus(Money other) {
        requireSameCurrency(other);
        return new Money(Math.subtractExact(amountPaise, other.amountPaise), currency);
    }

    public Money times(long factor) {
        return new Money(Math.multiplyExact(amountPaise, factor), currency);
    }

    /** Splits into equal parts. Leftover paise go to the first parts, one each. */
    public List<Money> split(int parts) {
        if (parts < 1) {
            throw new IllegalArgumentException("parts must be at least 1, got " + parts);
        }
        long base = Math.floorDiv(amountPaise, parts);
        long leftover = Math.floorMod(amountPaise, parts);
        List<Money> result = new ArrayList<>();
        for (int i = 0; i < parts; i++) {
            result.add(new Money(i < leftover ? base + 1 : base, currency));
        }
        return List.copyOf(result);
    }

    public boolean isNegative() {
        return amountPaise < 0;
    }

    public boolean isGreaterThan(Money other) {
        requireSameCurrency(other);
        return amountPaise > other.amountPaise;
    }

    private void requireSameCurrency(Money other) {
        if (!currency.equals(other.currency)) {
            throw new IllegalArgumentException("currency mismatch: " + currency + " vs " + other.currency);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'money.ts',
          code: `class Money {
  // # fields: private at run time too, and free to share a name with the accessor methods.
  readonly #amountPaise: number;
  readonly #currency: string;

  constructor(amountPaise: number, currency: string) {
    if (!Number.isSafeInteger(amountPaise)) {
      throw new RangeError(\`amountPaise must be a safe whole number, got \${amountPaise}\`);
    }
    if (!/^[A-Z]{3}$/.test(currency)) {
      throw new RangeError(\`currency must be a 3-letter ISO 4217 code, got \${currency}\`);
    }
    this.#amountPaise = amountPaise;
    this.#currency = currency;
  }

  amountPaise(): number {
    return this.#amountPaise;
  }

  currency(): string {
    return this.#currency;
  }

  static of(amountPaise: number, currency: string): Money {
    return new Money(amountPaise, currency);
  }

  static zero(currency: string): Money {
    return new Money(0, currency);
  }

  plus(other: Money): Money {
    this.requireSameCurrency(other);
    return new Money(this.#amountPaise + other.#amountPaise, this.#currency);
  }

  minus(other: Money): Money {
    this.requireSameCurrency(other);
    return new Money(this.#amountPaise - other.#amountPaise, this.#currency);
  }

  times(factor: number): Money {
    return new Money(this.#amountPaise * factor, this.#currency);
  }

  /** Splits into equal parts. Leftover paise go to the first parts, one each. */
  split(parts: number): readonly Money[] {
    if (!Number.isInteger(parts) || parts < 1) {
      throw new RangeError(\`parts must be a whole number of at least 1, got \${parts}\`);
    }
    const base = Math.floor(this.#amountPaise / parts);
    const leftover = this.#amountPaise - base * parts;
    const result: Money[] = [];
    for (let i = 0; i < parts; i++) {
      result.push(new Money(i < leftover ? base + 1 : base, this.#currency));
    }
    return Object.freeze(result);
  }

  isNegative(): boolean {
    return this.#amountPaise < 0;
  }

  isGreaterThan(other: Money): boolean {
    this.requireSameCurrency(other);
    return this.#amountPaise > other.#amountPaise;
  }

  equals(other: Money): boolean {
    return this.#amountPaise === other.#amountPaise && this.#currency === other.#currency;
  }

  toString(): string {
    return \`Money[amountPaise=\${this.#amountPaise}, currency=\${this.#currency}]\`;
  }

  private requireSameCurrency(other: Money): void {
    if (this.#currency !== other.#currency) {
      throw new RangeError(\`currency mismatch: \${this.#currency} vs \${other.#currency}\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A few choices in this class deserve a reason.\n\n**Why whole paise?** As [Classes and objects](lesson:classes-and-objects) showed, a `double` cannot store 0.1 exactly, so sums of prices drift. A whole number of paise is exact. We call the field `amountPaise` because every price in this app is in rupees. A library built for many currencies would call it something like `amountMinor`, the smallest unit of whatever currency it holds, and look up how many decimal places each one has. Java’s `java.util.Currency` documentation notes that "the default number of fraction digits for the Euro is 2, while for the Japanese Yen it’s 0."\n\n**Why can the amount be negative?** Refunds and account balances can go below zero. A rule such as "a price is never negative" belongs to the class that uses `Money`, such as `MenuItem`.',
    },
    {
      kind: 'text',
      text: '**Why `split` instead of division?** Picture the last dinner of a Goa trip: ₹1,000 for three friends. Dividing gives ₹333.333…, which nobody can pay. `split(3)` returns ₹333.34, ₹333.33 and ₹333.33: the one leftover paisa goes to the first share. The parts always add up to the original, so no paisa is lost or invented. Fowler’s [Money](https://martinfowler.com/eaaCatalog/money.html) pattern warns that with careless rounding, "it’s easy to lose pennies".\n\nThe TypeScript version needs more by hand. It has no records, so it writes `equals` and `toString` itself. Its `number` type can hold fractions and loses precision above `Number.MAX_SAFE_INTEGER` (about 9 quadrillion), so the constructor checks `Number.isSafeInteger`. That check also catches overflow from `plus` or `times`.\n\nThe fields use JavaScript’s `#` private fields from [Encapsulation](lesson:encapsulation), for two reasons. A `#` field can share its name with a method, so the accessors are `amountPaise()` and `currency()`, exactly as in the Java record. And no code outside the class can write a `#` field at run time. With no method that changes them, a `Money` cannot change at all.',
    },
    {
      kind: 'text',
      text: 'Now replay Friday morning with the new `Money`. The `MenuItem` class does not change.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One shared price: mutable, then immutable',
        width: 800,
        height: 400,
        nodes: [codeNode, thaliObj, wrapObj, priceObj, cheaperObj],
        edges: [
          { id: 'c-w', from: 'code', to: 'wrap' },
          { id: 'c-p', from: 'code', to: 'price' },
          { id: 't-p', from: 'thali', to: 'price', label: 'price' },
          { id: 'w-p', from: 'wrap', to: 'price', label: 'price' },
          { id: 'w-c', from: 'wrap', to: 'cheaper', label: 'price', hidden: true },
        ],
        steps: [
          {
            title: 'Two menu items, one Money object',
            caption: 'Both menu items were built with `lunchPrice`, so both `price` fields point at the same object. This first part uses the mutable `Money` from the start of the lesson.',
            focus: ['thali', 'wrap', 'price'],
            activeEdges: ['t-p', 'w-p'],
            inspect: [{ label: 'lunchPrice (mutable Money)', content: 'amountPaise = 15000   (₹150)\ncurrency    = "INR"', language: 'text' }],
          },
          {
            title: 'Asking the wrap for its price',
            caption: '`wrap.getPrice()` returns a reference to the shared object, not a copy.',
            focus: ['code', 'wrap'],
            activeEdges: ['c-w'],
            packets: [
              { path: ['code', 'wrap'], label: 'getPrice()' },
              { path: ['wrap', 'code'], label: 'lunchPrice', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Subtracting in place',
            caption: '`subtract(2000)` changes the object’s own field. There is only one object, so this is the thali’s price too.',
            focus: ['code', 'price'],
            activeEdges: ['c-p'],
            nodeState: { price: { tone: 'warn', badge: 'changed' } },
            packets: [{ path: ['code', 'price'], label: 'subtract(2000)' }],
            inspect: [{ label: 'lunchPrice (mutable Money)', content: 'amountPaise = 13000   was 15000\ncurrency    = "INR"', language: 'text' }],
          },
          {
            title: 'The thali got cheaper by accident',
            caption: 'Nobody touched the thali, yet its price now reads ₹130. The cause is far from the symptom, which is what makes this kind of bug slow to find.',
            focus: ['thali', 'price'],
            activeEdges: ['t-p'],
            nodeState: { thali: { tone: 'error', badge: '₹130' }, wrap: { tone: 'ok', badge: '₹130' } },
          },
          {
            title: 'Again, with the immutable record',
            caption: 'Start over with `Money` as a record. The two menu items still share one `Money` object. Sharing is now safe, because nothing can change that object.',
            focus: ['thali', 'wrap', 'price'],
            activeEdges: ['t-p', 'w-p'],
            nodeState: { price: { tone: 'ok', badge: 'immutable' } },
            inspect: [{ label: 'lunchPrice (record Money)', content: 'amountPaise = 15000   final\ncurrency    = "INR"   final', language: 'text' }],
          },
          {
            title: 'minus returns a new object',
            caption: 'The code calls `lunchPrice.minus(Money.of(2000, "INR"))`. The method creates a new `Money` holding 13000 paise and returns it. `lunchPrice` still says 15000.',
            show: ['cheaper'],
            focus: ['code', 'price', 'cheaper'],
            activeEdges: ['c-p'],
            packets: [
              { path: ['code', 'price'], label: 'minus(₹20)' },
              { path: ['price', 'code'], label: 'new Money(13000)', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'lunchPrice', content: 'amountPaise = 15000   unchanged', language: 'text' },
              { label: 'cheaper (new object)', content: 'amountPaise = 13000\ncurrency    = "INR"', language: 'text' },
            ],
          },
          {
            title: 'Only the wrap points to the new price',
            caption: '`wrap.changePrice(cheaper)` makes the wrap’s `price` field point at the new object. The entity changed its reference; no value was edited.',
            hide: ['w-p'],
            show: ['w-c'],
            focus: ['code', 'wrap', 'cheaper'],
            activeEdges: ['c-w', 'w-c'],
            packets: [{ path: ['code', 'wrap'], label: 'changePrice(…)' }],
          },
          {
            title: 'The thali keeps its price',
            caption: 'The thali still points at `lunchPrice`, which still says ₹150. The aliasing bug cannot happen, because there is nothing to change in place.',
            focus: ['thali', 'price', 'wrap', 'cheaper'],
            activeEdges: ['t-p', 'w-c'],
            nodeState: { thali: { tone: 'ok', badge: '₹150' }, wrap: { tone: 'ok', badge: '₹130' } },
          },
        ],
      },
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Friday’s offer again, with the immutable Money.',
      code: `Money lunchPrice = Money.of(15000, "INR");
MenuItem thali = new MenuItem("Veg Thali", lunchPrice);
MenuItem wrap = new MenuItem("Paneer Wrap", lunchPrice);

Money cheaper = wrap.getPrice().minus(Money.of(2000, "INR"));
wrap.changePrice(cheaper);

System.out.println(wrap.getPrice());   // Money[amountPaise=13000, currency=INR]
System.out.println(thali.getPrice());  // Money[amountPaise=15000, currency=INR]`,
      alternatives: [
        {
          language: 'ts',
          code: `const lunchPrice = Money.of(15000, 'INR');
const thali = new MenuItem('Veg Thali', lunchPrice);
const wrap = new MenuItem('Paneer Wrap', lunchPrice);

const cheaper = wrap.getPrice().minus(Money.of(2000, 'INR'));
wrap.changePrice(cheaper);

console.log(wrap.getPrice().toString()); // Money[amountPaise=13000, currency=INR]
console.log(thali.getPrice().toString()); // Money[amountPaise=15000, currency=INR]`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** `minus` could not change `lunchPrice`, so it handed back a new `Money` worth ₹130, and only the wrap was pointed at it. The thali still reads ₹150. The printed text comes from the record’s generated `toString`.\n\nNow the rest of the `Money` API: adding a delivery fee, comparing, splitting the Goa dinner bill, and the currency check.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Money in use, with the printed output.',
      code: `Money subtotal = Money.of(36000, "INR");    // ₹360
Money deliveryFee = Money.of(4500, "INR");  // ₹45
Money total = subtotal.plus(deliveryFee);
System.out.println(total);     // Money[amountPaise=40500, currency=INR]
System.out.println(subtotal);  // Money[amountPaise=36000, currency=INR] (unchanged)

System.out.println(subtotal.equals(Money.of(36000, "INR")));  // true
System.out.println(subtotal == Money.of(36000, "INR"));       // false: two objects
System.out.println(total.isGreaterThan(Money.of(49900, "INR")));  // false: below ₹499

for (Money share : Money.of(100000, "INR").split(3)) {
    System.out.println(share.amountPaise());  // 33334, then 33333, then 33333
}

try {
    subtotal.plus(Money.of(500, "USD"));
} catch (IllegalArgumentException e) {
    System.out.println("Rejected: " + e.getMessage());  // Rejected: currency mismatch: INR vs USD
}`,
      alternatives: [
        {
          language: 'ts',
          code: `const subtotal = Money.of(36000, 'INR'); // ₹360
const deliveryFee = Money.of(4500, 'INR'); // ₹45
const total = subtotal.plus(deliveryFee);
console.log(total.toString()); // Money[amountPaise=40500, currency=INR]
console.log(subtotal.toString()); // Money[amountPaise=36000, currency=INR] (unchanged)

console.log(subtotal.equals(Money.of(36000, 'INR'))); // true
console.log(subtotal === Money.of(36000, 'INR')); // false: two objects
console.log(total.isGreaterThan(Money.of(49900, 'INR'))); // false: below ₹499

for (const share of Money.of(100000, 'INR').split(3)) {
  console.log(share.amountPaise()); // 33334, then 33333, then 33333
}

try {
  subtotal.plus(Money.of(500, 'USD'));
} catch (e) {
  if (e instanceof Error) console.log(\`Rejected: \${e.message}\`); // Rejected: currency mismatch: INR vs USD
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** `plus` gave a new total of ₹405 and left the subtotal at ₹360. Two `Money` objects holding ₹360 are `equals` but not `==`, like two ₹500 notes. `isGreaterThan` confirmed that ₹405 is not above ₹499. The ₹1,000 bill split into ₹333.34, ₹333.33 and ₹333.33, which add back up to ₹1,000. And adding 500 US cents to rupees was refused.\n\n**A value never changes. To get a different amount, you make a new one.**',
    },
    {
      kind: 'think',
      question: 'Why does `plus` throw on mixed currencies instead of converting dollars to rupees for you?',
      answer: 'Conversion needs an exchange rate, and rates change every minute. To convert, `Money` would need to know which rate source to use, at what time, and who pays the conversion fee. Those are business decisions. A value object that quietly picked a rate would hide them. Keep `Money` simple and strict, and put conversion in a separate class, such as a `CurrencyConverter` that is given a rate table and returns a new `Money`.',
    },
    { kind: 'heading', text: 'The equals and hashCode contract' },
    {
      kind: 'text',
      text: 'Java’s `HashSet` and `HashMap` find objects with two methods. Think of a pigeonhole rack in a housing society’s office, where each letter goes into a numbered box. First, `hashCode()` returns an `int` that picks a numbered box, called a **bucket**. Then `equals` compares the object only with the few objects in that bucket. That is why lookups stay fast even with millions of entries.\n\nThe JDK documentation for `Object` spells out the contract. `equals` must be **reflexive** (`x.equals(x)`), **symmetric** (`x.equals(y)` exactly when `y.equals(x)`), **transitive**, **consistent** over time, and false for `null`. And: "If two objects are equal according to the equals method, then calling the hashCode method on each of the two objects must produce the same integer result." Unequal objects may share a hash code; that only makes lookups a little slower.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'How a HashSet finds an equal Money',
        width: 800,
        height: 380,
        nodes: [setCode, queryObj, setObj, storedObj],
        edges: [
          { id: 'c-s', from: 'code', to: 'set' },
          { id: 's-b', from: 'set', to: 'b' },
          { id: 's-a', from: 'set', to: 'a', label: 'in a bucket' },
        ],
        steps: [
          {
            title: 'The set holds one Money',
            caption: 'Earlier, the code added `a`, a `Money` worth ₹500. The set called `a.hashCode()` and put `a` in the bucket that number picked.',
            focus: ['set', 'a'],
            activeEdges: ['s-a'],
            inspect: [{ label: 'set', content: 'bucket picked by a.hashCode():  [ a ]\nall other buckets:              empty', language: 'text' }],
          },
          {
            title: 'A lookup with a different object',
            caption: 'The code creates `b`, a new `Money` with the same values, and asks `set.contains(b)`. The set has never seen `b` itself.',
            focus: ['code', 'set', 'b'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'set'], label: 'contains(b)' }],
            inspect: [{ label: 'b', content: 'amountPaise = 50000\ncurrency    = "INR"\n(a different object from a)', language: 'text' }],
          },
          {
            title: 'Step 1: hash code picks the bucket',
            caption: 'The set calls `b.hashCode()`. The record’s `hashCode` is computed from the fields, so `b` gets the same number as `a` and lands on `a`’s bucket.',
            focus: ['set', 'b'],
            activeEdges: ['s-b'],
            packets: [
              { path: ['set', 'b'], label: 'hashCode()' },
              { path: ['b', 'set'], label: 'same as a', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Step 2: equals confirms the match',
            caption: 'Different objects can share a hash code, so the set checks each object in that bucket with `b.equals(a)`. Same amount, same currency: true.',
            focus: ['set', 'b', 'a'],
            activeEdges: ['s-b', 's-a'],
            packets: [
              { path: ['set', 'b'], label: 'equals(a)' },
              { path: ['b', 'set'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Found',
            caption: '`contains(b)` returns true. Both methods agreed that `a` and `b` are the same value.',
            focus: ['code', 'set'],
            activeEdges: ['c-s'],
            nodeState: { set: { tone: 'ok', badge: 'true' } },
            packets: [{ path: ['set', 'code'], label: 'true', tone: 'response' }],
          },
          {
            title: 'If only equals were overridden',
            caption: 'Suppose a class overrides `equals` but keeps `Object`’s `hashCode`, which is usually different for each object. Then `b` almost always picks another bucket, `equals` is never even called, and `contains` returns false.',
            focus: ['set', 'b'],
            activeEdges: ['s-b'],
            nodeState: { set: { tone: 'error', badge: 'false' } },
            inspect: [{ label: 'With a broken hashCode', content: 'a.hashCode() -> 1265094477   (bucket 10 of 16)\nb.hashCode() -> 2125039532   (bucket 5 of 16)\n\nbucket 5 is empty -> contains(b) = false', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The numbers in the last step are only an illustration. Real identity hash codes vary from run to run. The lesson holds, though: override `equals` and `hashCode` together, using the same fields. The JDK documentation for `equals` puts it this way: "It is generally necessary to override the hashCode method whenever this method is overridden".\n\nRecords do this for you, from all components. For an entity, write both by hand from the id, as `Customer` does. TypeScript has no hash-based equality hook at all. A JavaScript `Set` or `Map` compares object keys by reference, so two equal `Money` objects count as two keys. Use a primitive key instead, such as the customer’s id or a string like `"INR:36000"`.\n\n**Equal objects must have equal hash codes, or the set will never find them.**',
    },
    {
      kind: 'think',
      question: 'You put a mutable object in a `HashSet`, then change a field that its `hashCode` uses. What happens when you call `contains` with that same object?',
      answer: 'It usually returns false, even though the object is in the set. The set filed the object under the bucket from its old hash code. After the change, `contains` computes the new hash code, looks in a different bucket and finds nothing. It is like a letter that was sorted into box 10 and then had its flat number rewritten: everyone now looks for it in box 5. The object is lost inside the set, hard to find and hard to remove. Immutable values cannot fall into this trap, which is one reason they make the best keys.',
    },
    { kind: 'heading', text: 'What immutability buys you' },
    {
      kind: 'list',
      items: [
        '**Safe sharing.** Many objects can refer to one `Money` without any risk of aliasing bugs. No copies are needed.',
        '**Valid once, valid forever.** The constructor checks the rules once. No later method can break them.',
        '**Safe hash keys.** The hash code never changes, so values work correctly in sets and maps.',
        '**Safe across threads.** A thread is a separate path of execution that runs at the same time as others, covered in [Concurrency basics](lesson:concurrency-basics). Threads can read an immutable object together without locks, because nobody writes to it.',
        '**Easy to reason about.** A `Money` you were handed yesterday still says what it said yesterday.',
      ],
    },
    {
      kind: 'text',
      text: 'The cost is a new object for every change. For small values like `Money`, that cost is tiny in practice. For large structures that change often, such as a list with a million entries, copying on every change can be too slow. That is one reason entities stay mutable.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Value objects in the JDK',
      text: 'The `java.time` classes are value objects. The documentation of `LocalDate` states: "This class is immutable and thread-safe." Its `plusDays` method "returns a copy of this LocalDate with the specified number of days added", and the original "is immutable and unaffected by this method call". The documentation also calls `LocalDate` a value-based class and adds: "The equals method should be used for comparisons." In other words, not `==`. `String` and `BigDecimal` follow the same design.',
    },
    { kind: 'heading', text: 'Defensive copies: shallow versus deep immutability' },
    {
      kind: 'text',
      text: 'A record is only *shallowly* immutable. Its fields are final, so they always point at the same objects. But if a field points at a mutable object, such as an `ArrayList`, that list can still change. And the caller who passed the list in still holds a reference to it.\n\nThe fix is a **defensive copy**. Oracle’s guide [A Strategy for Defining Immutable Objects](https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html) says: "Never store references to external, mutable objects passed to the constructor; if necessary, create copies, and store references to the copies." Here is a receipt that lists the price of each line of an order.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Receipt.java',
      caption: 'A record that copies its list, so it stays immutable all the way down.',
      code: `public record Receipt(String orderId, String currency, List<Money> lines) {

    public Receipt {
        Objects.requireNonNull(orderId, "orderId");
        Objects.requireNonNull(currency, "currency");
        lines = List.copyOf(lines);  // our own unmodifiable copy
    }

    public Money total() {
        Money sum = Money.zero(currency);
        for (Money line : lines) {
            sum = sum.plus(line);  // throws if a line has another currency
        }
        return sum;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'receipt.ts',
          code: `class Receipt {
  readonly #orderId: string;
  readonly #currency: string;
  readonly #lines: readonly Money[];

  constructor(orderId: string, currency: string, lines: readonly Money[]) {
    this.#orderId = orderId;
    this.#currency = currency;
    this.#lines = Object.freeze([...lines]); // our own frozen copy
  }

  orderId(): string {
    return this.#orderId;
  }

  currency(): string {
    return this.#currency;
  }

  lines(): readonly Money[] {
    return this.#lines;
  }

  total(): Money {
    let sum = Money.zero(this.#currency);
    for (const line of this.#lines) {
      sum = sum.plus(line); // throws if a line has another currency
    }
    return sum;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'In the compact constructor, `lines = List.copyOf(lines)` replaces the parameter before Java assigns the field. `List.copyOf` returns an **unmodifiable** list: any attempt to add or remove throws `UnsupportedOperationException`. The record copies the list once, so its accessor `lines()` can return the field directly.\n\nThe `Money` objects inside the list are not copied, and they do not need to be. They are immutable, so sharing them is safe. A defensive copy is only needed for the parts that can change.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The caller’s list changes; the receipt does not.',
      code: `import java.util.ArrayList;

List<Money> lines = new ArrayList<>();
lines.add(Money.of(18000, "INR"));  // paneer roll, ₹180
lines.add(Money.of(9000, "INR"));   // masala dosa, ₹90
Receipt receipt = new Receipt("o-1001", "INR", lines);

lines.add(Money.of(99900, "INR"));     // the caller changes its own list later
System.out.println(receipt.total());   // Money[amountPaise=27000, currency=INR]

try {
    receipt.lines().add(Money.of(100, "INR"));
} catch (UnsupportedOperationException e) {
    System.out.println("A receipt cannot be changed");
}`,
      alternatives: [
        {
          language: 'ts',
          code: `const lines: Money[] = [];
lines.push(Money.of(18000, 'INR')); // paneer roll, ₹180
lines.push(Money.of(9000, 'INR')); // masala dosa, ₹90
const receipt = new Receipt('o-1001', 'INR', lines);

lines.push(Money.of(99900, 'INR')); // the caller changes its own array later
console.log(receipt.total().toString()); // Money[amountPaise=27000, currency=INR]

try {
  // @ts-expect-error: the compiler refuses push on a readonly array
  receipt.lines().push(Money.of(100, 'INR'));
} catch (e) {
  // At run time the frozen array throws a TypeError.
  console.log('A receipt cannot be changed');
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The receipt took its own copy of the two lines. When the caller later added a ₹999 line to *its* list, the receipt did not see it: the total stayed ₹270. Then the code tried to add a line through `receipt.lines()`, and the unmodifiable list refused with an exception.\n\n**Copy what can change. Share what cannot.**',
    },
    { kind: 'heading', text: 'readonly and Object.freeze in TypeScript' },
    {
      kind: 'text',
      text: 'TypeScript gives you two tools, and each has a limit.\n\n`readonly` on a field, and `readonly T[]` for arrays, are checked by the compiler only. They disappear when TypeScript becomes JavaScript. Code that skips the type check, such as plain JavaScript or a cast, can still change the value.\n\n`Object.freeze` works at run time. MDN’s page on [Object.freeze](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze) says that freezing "prevents extensions and makes existing properties non-writable and non-configurable." A write to a frozen object throws a `TypeError` in strict mode, and modules and classes always run in strict mode. Outside strict mode, the write fails silently. And freezing is shallow: MDN notes that "values that are objects can still be modified, unless they are also frozen."\n\nThat is why `Receipt` freezes its copy of the array. Its own fields are `#` fields with no method that writes them, so they need no freezing. Use `readonly` everywhere for the compiler, and `Object.freeze` where run-time safety matters.',
    },
    {
      kind: 'table',
      caption: 'Tools for immutability in each language.',
      columns: ['Goal', 'Java', 'TypeScript'],
      rows: [
        ['A field that cannot be reassigned', '`private final` (records do this for you)', '`readonly` (compile time only), or a `#` field that no method writes'],
        ['Value equality', 'Records generate `equals` and `hashCode`', 'Write an `equals` method; `===` compares references'],
        ['A collection nobody can change', '`List.copyOf`, `Map.copyOf`', '`readonly T[]` for the compiler, plus `Object.freeze` at run time'],
        ['Deep immutability', 'Immutable components, or defensive copies of mutable ones', 'Freeze nested objects too, or use only immutable parts'],
        ['A "change"', 'A method that returns a new record', 'A method that returns a new object'],
      ],
    },
    {
      kind: 'think',
      question: 'Is `OrderItem` (a menu item and a quantity) an entity or a value object?',
      answer: 'It depends on what the business needs, and both answers can be right. If an order line only ever means "2 x Masala Dosa", two lines with the same dish and quantity are interchangeable, so it is a value object. Changing the quantity means replacing the line. If the kitchen tracks each line separately, marking one as cooked while another waits, each line needs an identity, so it becomes an entity with a line id. Start with a value object, the simpler choice, and add an identity only when a real requirement asks for it.',
    },
  ],
  takeaways: [
    'An **entity** is *who*: it has an identity that stays the same while its data changes. Compare entities by id, and override `equals` and `hashCode` from the id alone.',
    'A **value object** is *what*: two ₹500 notes are interchangeable. Make it immutable, compare it by all its fields, and let operations return new objects.',
    '`Money` is the classic value object: a `long` amount in paise plus a currency code, arithmetic that returns new objects, a currency check, and a `split` that never loses a paisa.',
    'Java records give you final fields, `equals`, `hashCode` and `toString` from the components. Validate in the compact constructor.',
    'Override `equals` and `hashCode` together, from the same fields, or hash sets and maps stop finding your objects.',
    'Immutability is shallow unless you make it deep: copy mutable inputs (`List.copyOf`), and in TypeScript combine `readonly` with `Object.freeze`.',
  ],
  explainIt:
    'I split domain objects into entities and value objects. Two ₹500 notes are interchangeable, but two customers named Asha are not. An entity, like an order, has an identity that runs through time, so I base `equals` and `hashCode` on its id alone. A value object, like money, is defined only by its fields, and I make it immutable: `Money` holds a `long` amount in paise and a currency code, and its arithmetic returns new objects and refuses mixed currencies. In Java, a record gives me final fields and value-based `equals` and `hashCode`, and I validate in its compact constructor. Immutable values are safe to share, to use as hash keys and to read from many threads, as long as I copy mutable parts such as lists.',
  references: [
    {
      title: 'Value Object',
      url: 'https://martinfowler.com/bliki/ValueObject.html',
      source: 'Martin Fowler',
      note: 'A clear explanation of value objects, value equality and the aliasing bug, with examples in JavaScript.',
    },
    {
      title: 'Evans Classification',
      url: 'https://martinfowler.com/bliki/EvansClassification.html',
      source: 'Martin Fowler',
      note: 'A one-page summary of entities, value objects and services as Eric Evans defined them.',
    },
    {
      title: 'Record (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html',
      source: 'Oracle JDK documentation',
      note: 'What a record generates, how its `equals` and `hashCode` work, and why you would write a compact constructor.',
    },
    {
      title: 'Object (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html',
      source: 'Oracle JDK documentation',
      note: 'The authoritative `equals` and `hashCode` contracts.',
    },
    {
      title: 'A Strategy for Defining Immutable Objects',
      url: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'Short rules for immutable classes, including defensive copies of mutable fields.',
    },
    {
      title: 'Object.freeze()',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze',
      source: 'MDN Web Docs',
      note: 'What freezing does at run time in JavaScript and TypeScript, and why it is shallow.',
    },
  ],
});
