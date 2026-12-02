import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class explosion ---------- */

const eBase: DiagramNode = {
  id: 'base',
  label: 'Courier',
  kind: 'class',
  stereotype: 'abstract',
  x: 400,
  y: 82,
  members: ['- name: String', '---', '+ abstract getSpeedKmh(): int', '+ canCarryHotFood(): boolean', '+ minutesFor(distanceKm: int): int'],
  info: '**Courier**, the root of the first design. It holds the name and the travel-time calculation, and leaves the speed to subclasses.',
};

const eBike: DiagramNode = {
  id: 'bike',
  label: 'BicycleCourier',
  kind: 'class',
  x: 210,
  y: 262,
  members: ['+ getSpeedKmh(): int'],
  hidden: true,
  info: '**BicycleCourier**: a courier who rides a bicycle, at about 15 km/h in this example.',
};

const eMoto: DiagramNode = {
  id: 'moto',
  label: 'MotorbikeCourier',
  kind: 'class',
  x: 590,
  y: 262,
  members: ['+ getSpeedKmh(): int'],
  hidden: true,
  info: '**MotorbikeCourier**: a courier who rides a motorbike, at about 30 km/h in this example.',
};

const eIBike: DiagramNode = {
  id: 'ibike',
  label: 'InsulatedBicycleCourier',
  kind: 'class',
  x: 210,
  y: 422,
  members: ['+ canCarryHotFood(): boolean'],
  hidden: true,
  info: '**InsulatedBicycleCourier**: a bicycle courier with an insulated box. It overrides `canCarryHotFood` to return `true`.',
};

const eIMoto: DiagramNode = {
  id: 'imoto',
  label: 'InsulatedMotorbikeCourier',
  kind: 'class',
  x: 590,
  y: 422,
  members: ['+ canCarryHotFood(): boolean'],
  hidden: true,
  info: '**InsulatedMotorbikeCourier**: the same override again, in a second branch of the tree.',
};

/* ---------- Diagram 2: the composed design ---------- */

const cPartner: DiagramNode = {
  id: 'partner',
  label: 'DeliveryPartner',
  kind: 'class',
  x: 200,
  y: 122,
  members: [
    '- name: String',
    '- container: FoodContainer',
    '- vehicle: Vehicle',
    '- deliveriesCompleted: int',
    '---',
    '+ minutesFor(distanceKm: int): int',
    '+ canCarryHotFood(): boolean',
    '+ switchVehicle(newVehicle: Vehicle): void',
    '+ completeDelivery(): void',
    '+ describe(): String',
  ],
  info: '**DeliveryPartner**: one class for every partner. Instead of being a kind of vehicle, it *has* a vehicle and a food container, held in fields.',
};

const cVehicle: DiagramNode = {
  id: 'vehicle',
  label: 'Vehicle',
  kind: 'class',
  stereotype: 'interface',
  x: 590,
  y: 112,
  members: ['+ getName(): String', '+ getSpeedKmh(): int'],
  hidden: true,
  info: '**Vehicle**: what a partner needs from a vehicle. Its name, for display, and its speed, for travel times.',
};

const cContainer: DiagramNode = {
  id: 'container',
  label: 'FoodContainer',
  kind: 'class',
  stereotype: 'enum',
  x: 200,
  y: 352,
  members: ['BAG', 'INSULATED_BOX'],
  hidden: true,
  info: '**FoodContainer**: what the partner carries food in. It has no behavior of its own, so a fixed list of values is enough.',
};

const cBicycle: DiagramNode = {
  id: 'bicycle',
  label: 'Bicycle',
  kind: 'class',
  x: 480,
  y: 342,
  members: ['+ getName(): String', '+ getSpeedKmh(): int'],
  hidden: true,
  info: '**Bicycle** implements `Vehicle`. It knows nothing about partners or food.',
};

const cMotorbike: DiagramNode = {
  id: 'motorbike',
  label: 'Motorbike',
  kind: 'class',
  x: 690,
  y: 342,
  members: ['+ getName(): String', '+ getSpeedKmh(): int'],
  hidden: true,
  info: '**Motorbike** implements `Vehicle` too. A car or an electric scooter would be one more class like this.',
};

/* ---------- Diagram 3: delegation and swapping at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 95,
  y: 165,
  w: 120,
  info: 'The code that asks a delivery partner for travel times and switches the partner’s vehicle.',
};

const rRavi: DiagramNode = {
  id: 'ravi',
  label: 'ravi: DeliveryPartner',
  kind: 'object',
  x: 375,
  y: 165,
  w: 230,
  info: 'One `DeliveryPartner` object for a partner called Ravi. It stays the same object for the whole demo, even when his vehicle changes.',
};

const rBike: DiagramNode = {
  id: 'bike',
  label: 'bike: Bicycle',
  kind: 'object',
  x: 665,
  y: 80,
  w: 180,
  info: 'A `Bicycle` object. Ravi’s `vehicle` field refers to it at the start.',
};

const rMoto: DiagramNode = {
  id: 'moto',
  label: 'moto: Motorbike',
  kind: 'object',
  x: 665,
  y: 250,
  w: 180,
  info: 'A `Motorbike` object. Ravi switches to it halfway through.',
};

/* ---------- Diagram 4: forwarding to a plain OrderHistory ---------- */

const hCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 85,
  y: 175,
  w: 120,
  info: 'The code that creates a `CountingOrderHistory` and calls `addAll` with three order IDs.',
};

const hWrapAddAll: DiagramNode = {
  id: 'w-addall',
  label: 'addAll(ids)',
  sublabel: 'counting wrapper',
  kind: 'generic',
  x: 340,
  y: 95,
  w: 190,
  info: 'The wrapper’s `addAll`. It adds the number of IDs to its counter, then forwards the list to the `OrderHistory` it holds.',
};

const hWrapAdd: DiagramNode = {
  id: 'w-add',
  label: 'add(id)',
  sublabel: 'counting wrapper',
  kind: 'generic',
  x: 340,
  y: 255,
  w: 190,
  info: 'The wrapper’s `add`. It counts 1 and forwards the ID. It runs only when your code calls `add` on the wrapper directly.',
};

const hInnerAddAll: DiagramNode = {
  id: 'i-addall',
  label: 'addAll(ids)',
  sublabel: 'inner OrderHistory',
  kind: 'generic',
  x: 645,
  y: 95,
  w: 190,
  info: 'The inner object’s `addAll`, unchanged from the Inheritance lesson. It loops and calls `add` for each ID.',
};

const hInnerAdd: DiagramNode = {
  id: 'i-add',
  label: 'add(id)',
  sublabel: 'inner OrderHistory',
  kind: 'generic',
  x: 645,
  y: 255,
  w: 190,
  info: 'The inner object’s own `add`. It stores one ID in the private list.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Ravi has delivered food on a bicycle for a year. This morning he bought a second-hand motorbike, and from today the app should promise his customers shorter delivery times. In the first version of the app, that small change is surprisingly hard.\n\nThe app needs to know two things about each delivery partner. How fast can they travel, which depends on their vehicle? And can they carry hot food, which depends on whether they have an insulated box?\n\nA first version used inheritance for both. An abstract `Courier` class has one subclass per vehicle, and each of those has a subclass for couriers with an insulated box. Here’s the whole family at once, because the trouble is its shape, not any single class.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Courier.java',
      caption: 'The problem: one class for every combination of vehicle and box.',
      code: `abstract class Courier {
    private final String name;

    protected Courier(String name) {
        this.name = name;
    }

    public String getName() {
        return name;
    }

    public abstract int getSpeedKmh();

    public boolean canCarryHotFood() {
        return false;
    }

    public int minutesFor(int distanceKm) {
        return distanceKm * 60 / getSpeedKmh();
    }
}

class BicycleCourier extends Courier {
    BicycleCourier(String name) {
        super(name);
    }

    @Override
    public int getSpeedKmh() {
        return 15;
    }
}

class MotorbikeCourier extends Courier {
    MotorbikeCourier(String name) {
        super(name);
    }

    @Override
    public int getSpeedKmh() {
        return 30;
    }
}

class InsulatedBicycleCourier extends BicycleCourier {
    InsulatedBicycleCourier(String name) {
        super(name);
    }

    @Override
    public boolean canCarryHotFood() {
        return true;
    }
}

class InsulatedMotorbikeCourier extends MotorbikeCourier {
    InsulatedMotorbikeCourier(String name) {
        super(name);
    }

    @Override
    public boolean canCarryHotFood() {
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'courier.ts',
          code: `abstract class Courier {
  private readonly name: string;

  protected constructor(name: string) {
    this.name = name;
  }

  getName(): string {
    return this.name;
  }

  abstract getSpeedKmh(): number;

  canCarryHotFood(): boolean {
    return false;
  }

  minutesFor(distanceKm: number): number {
    return Math.floor((distanceKm * 60) / this.getSpeedKmh());
  }
}

class BicycleCourier extends Courier {
  constructor(name: string) {
    super(name);
  }

  override getSpeedKmh(): number {
    return 15;
  }
}

class MotorbikeCourier extends Courier {
  constructor(name: string) {
    super(name);
  }

  override getSpeedKmh(): number {
    return 30;
  }
}

class InsulatedBicycleCourier extends BicycleCourier {
  override canCarryHotFood(): boolean {
    return true;
  }
}

class InsulatedMotorbikeCourier extends MotorbikeCourier {
  override canCarryHotFood(): boolean {
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Courier` does the arithmetic, and each subclass answers one question: how fast, or whether food stays hot. It works, and each class is tiny. The trouble is in how the family grows. Watch it grow.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One subclass per combination',
        width: 800,
        height: 470,
        nodes: [eBase, eBike, eMoto, eIBike, eIMoto],
        edges: [
          { id: 'bike-base', from: 'bike', to: 'base', relation: 'inherits', hidden: true },
          { id: 'moto-base', from: 'moto', to: 'base', relation: 'inherits', hidden: true },
          { id: 'ibike-bike', from: 'ibike', to: 'bike', relation: 'inherits', hidden: true },
          { id: 'imoto-moto', from: 'imoto', to: 'moto', relation: 'inherits', hidden: true },
        ],
        steps: [
          {
            title: 'A root class',
            caption: '`Courier` holds the name and works out travel time from the speed. The speed itself is abstract, so each kind of courier must supply it.',
            focus: ['base'],
          },
          {
            title: 'A subclass for bicycles',
            caption: '`BicycleCourier` supplies a speed of 15 km/h (an example figure).',
            show: ['bike', 'bike-base'],
            focus: ['bike', 'base'],
            activeEdges: ['bike-base'],
          },
          {
            title: 'A subclass for motorbikes',
            caption: '`MotorbikeCourier` supplies 30 km/h. So far, inheritance fits: a motorbike courier is a courier.',
            show: ['moto', 'moto-base'],
            focus: ['moto', 'base'],
            activeEdges: ['moto-base'],
          },
          {
            title: 'A second dimension: the insulated box',
            caption: 'Some bicycle couriers carry an insulated box. That needs a subclass of `BicycleCourier` that overrides `canCarryHotFood`.',
            show: ['ibike', 'ibike-bike'],
            focus: ['ibike', 'bike'],
            activeEdges: ['ibike-bike'],
          },
          {
            title: 'The same override, written again',
            caption: 'Motorbike couriers can have a box too. Another subclass, with exactly the same override. The box feature now lives in two places.',
            show: ['imoto', 'imoto-moto'],
            focus: ['imoto', 'ibike'],
            activeEdges: ['imoto-moto', 'ibike-bike'],
            nodeState: { ibike: { tone: 'warn', badge: 'same code' }, imoto: { tone: 'warn', badge: 'same code' } },
          },
          {
            title: 'The explosion',
            caption: 'A new vehicle needs a class for every kind of container. A new kind of container needs a class for every vehicle. The count multiplies, because one class can’t have a vehicle parent and a container parent at once.',
            focus: ['base', 'bike', 'moto', 'ibike', 'imoto'],
            inspect: [
              {
                label: 'Classes needed (one per mix)',
                content: 'today:        2 vehicles x 2 containers =  4\n+ car:        3 vehicles x 2 containers =  6\n+ e-scooter:  4 vehicles x 2 containers =  8\n+ cool box:   4 vehicles x 3 containers = 12',
                language: 'text',
              },
            ],
          },
          {
            title: 'An object cannot change its class',
            caption: 'Ravi trades his bicycle for a motorbike. His `BicycleCourier` object cannot become a `MotorbikeCourier`. The app must create a new object and copy everything over.',
            focus: ['bike', 'moto'],
            nodeState: { bike: { tone: 'error', badge: 'stuck' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The root cause: inheritance models one way of varying. Speed and box are two independent choices, and a class tree can only follow one of them cleanly.\n\nThe fix is to stop asking "what kind of courier is this?" and ask "what does this partner *have*?" A partner has a vehicle and has a food container. Holding other objects in fields and building behavior from them is called **composition**.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A mixer grinder',
      text: 'Think of the mixer grinder in your kitchen. One motor base, and several jars that click onto it: a big jar for batter, a small one for chutney, a juicer. You don’t buy a new mixer for every jar. You swap the jar, and the same motor does a different job. If mixers were built with inheritance, you would need a separate machine for every jar and every speed.',
    },
    {
      kind: 'table',
      caption: 'How the mixer maps to the composed design.',
      columns: ['In the kitchen', 'In the code'],
      rows: [
        ['The motor base, which stays', 'The `DeliveryPartner` object'],
        ['The jars that click on', 'Vehicle objects: `Bicycle`, `Motorbike`'],
        ['The standard fitting every jar shares', 'The `Vehicle` interface'],
        ['Swapping the jar halfway through cooking', '`switchVehicle`, while the program runs'],
        ['A separate machine for every jar', 'One subclass for every combination'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Composition', meaning: 'Building a class from other objects that it holds in fields, instead of inheriting from a class. Also called object composition.' },
        { term: 'Has-a relationship', meaning: 'The test for composition: a delivery partner *has a* vehicle. Compare is-a, the test for inheritance.' },
        { term: 'Delegation', meaning: 'Handing a job to an object you hold. `minutesFor` delegates to the vehicle by asking it for its speed.' },
        { term: 'Forwarding', meaning: 'A simple kind of delegation: a method that calls the same method on a held object and returns its result.' },
        { term: 'Class explosion', meaning: 'The fast growth in the number of subclasses when several independent options are modeled with inheritance.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'The word composition has a second, narrower meaning in UML: a filled diamond for a part that lives and dies with its whole. Here we mean the general idea: an object built from other objects. [Relationships between classes](lesson:class-relationships) covers the UML one.',
    },
    { kind: 'heading', text: 'Rebuilding it with composition' },
    {
      kind: 'text',
      text: 'Start with what a partner needs from a vehicle: a name to show in the app and a speed. That’s an interface.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Vehicle.java',
      caption: 'The one thing the partner relies on: a vehicle with a name and a speed.',
      code: `public interface Vehicle {
    String getName();

    int getSpeedKmh();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'vehicle.ts',
          code: `interface Vehicle {
  getName(): string;
  getSpeedKmh(): number;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Two methods, and not a word about food or partners. Each vehicle is a small class that implements it. A bicycle first.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Bicycle.java',
      caption: 'One vehicle. It knows nothing about partners or food.',
      code: `public class Bicycle implements Vehicle {
    @Override
    public String getName() {
        return "bicycle";
    }

    @Override
    public int getSpeedKmh() {
        return 15;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'bicycle.ts',
          code: `class Bicycle implements Vehicle {
  getName(): string {
    return 'bicycle';
  }

  getSpeedKmh(): number {
    return 15;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A bicycle reports 15 km/h, an example figure for city traffic. Then a motorbike. Adding a car later means one more class like these two, and nothing else.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Motorbike.java',
      caption: 'A second vehicle.',
      code: `public class Motorbike implements Vehicle {
    @Override
    public String getName() {
        return "motorbike";
    }

    @Override
    public int getSpeedKmh() {
        return 30;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'motorbike.ts',
          code: `class Motorbike implements Vehicle {
  getName(): string {
    return 'motorbike';
  }

  getSpeedKmh(): number {
    return 30;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Bicycle` and `Motorbike` share no parent class and no code. All they share is the promise in `Vehicle`, like two jars with the same fitting.\n\nThe food container has no behavior, only a choice between two values, so a fixed list is enough. In TypeScript, that is a union of two strings.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FoodContainer.java',
      caption: 'The second, independent choice.',
      code: `public enum FoodContainer {
    BAG, INSULATED_BOX
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'foodContainer.ts',
          code: `type FoodContainer = 'BAG' | 'INSULATED_BOX';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Two values and nothing else. Now the partner. It holds a `Vehicle` and a `FoodContainer` in fields. Notice three things:',
    },
    {
      kind: 'list',
      items: [
        '`minutesFor` **delegates**: it asks the vehicle for its speed. It does not know or care which vehicle it is.',
        'The `vehicle` field is not `final`. `switchVehicle` replaces the object it refers to, so the partner can change vehicles while staying the same object.',
        'The parameter types are `Vehicle`, the interface. Any class that implements it can be plugged in.',
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeliveryPartner.java',
      caption: 'One class for every partner, built from the parts it holds.',
      code: `import java.util.Objects;

public class DeliveryPartner {
    private final String name;
    private final FoodContainer container;
    private Vehicle vehicle;
    private int deliveriesCompleted;

    public DeliveryPartner(String name, Vehicle vehicle, FoodContainer container) {
        this.name = Objects.requireNonNull(name, "name");
        this.vehicle = Objects.requireNonNull(vehicle, "vehicle");
        this.container = Objects.requireNonNull(container, "container");
    }

    public int minutesFor(int distanceKm) {
        return distanceKm * 60 / vehicle.getSpeedKmh();
    }

    public boolean canCarryHotFood() {
        return container == FoodContainer.INSULATED_BOX;
    }

    public void switchVehicle(Vehicle newVehicle) {
        this.vehicle = Objects.requireNonNull(newVehicle, "newVehicle");
    }

    public void completeDelivery() {
        deliveriesCompleted++;
    }

    public String describe() {
        return name + " on a " + vehicle.getName() + ", " + deliveriesCompleted + " deliveries";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deliveryPartner.ts',
          code: `class DeliveryPartner {
  private readonly name: string;
  private readonly container: FoodContainer;
  private vehicle: Vehicle;
  private deliveriesCompleted = 0;

  constructor(name: string, vehicle: Vehicle, container: FoodContainer) {
    this.name = name;
    this.vehicle = vehicle;
    this.container = container;
  }

  minutesFor(distanceKm: number): number {
    return Math.floor((distanceKm * 60) / this.vehicle.getSpeedKmh());
  }

  canCarryHotFood(): boolean {
    return this.container === 'INSULATED_BOX';
  }

  switchVehicle(newVehicle: Vehicle): void {
    this.vehicle = newVehicle;
  }

  completeDelivery(): void {
    this.deliveriesCompleted++;
  }

  describe(): string {
    return \`\${this.name} on a \${this.vehicle.getName()}, \${this.deliveriesCompleted} deliveries\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look at what’s missing: no subclasses, and no `if` about the kind of vehicle. When `minutesFor` runs, it asks whatever vehicle the partner holds right now for its speed.\n\nFive classes became one partner class, an interface with one small class per vehicle, and an enum. Here’s the new design as a class diagram. In UML, a solid line with an open arrowhead means "holds a reference to", as in [Reading class diagrams](lesson:reading-class-diagrams).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A partner has a vehicle and a container',
        width: 800,
        height: 420,
        nodes: [cPartner, cVehicle, cContainer, cBicycle, cMotorbike],
        edges: [
          { id: 'p-v', from: 'partner', to: 'vehicle', relation: 'association', toLabel: '1', hidden: true },
          { id: 'p-c', from: 'partner', to: 'container', relation: 'association', toLabel: '1', hidden: true },
          { id: 'b-v', from: 'bicycle', to: 'vehicle', relation: 'implements', hidden: true },
          { id: 'm-v', from: 'motorbike', to: 'vehicle', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'One partner class',
            caption: '`DeliveryPartner` replaces the whole `Courier` tree. Its fields include a `Vehicle` and a `FoodContainer`. No subclasses.',
            focus: ['partner'],
          },
          {
            title: 'It has a vehicle',
            caption: 'The arrow from `DeliveryPartner` to `Vehicle` means the partner holds a reference to exactly `1` vehicle. `Vehicle` is an interface, so the partner never names a concrete vehicle class.',
            show: ['vehicle', 'p-v'],
            focus: ['partner', 'vehicle'],
            activeEdges: ['p-v'],
          },
          {
            title: 'Bicycle is one vehicle',
            caption: '`Bicycle` implements `Vehicle`. It is reusable: anything else in the app that needs a vehicle can use it.',
            show: ['bicycle', 'b-v'],
            focus: ['bicycle', 'vehicle'],
            activeEdges: ['b-v'],
          },
          {
            title: 'Motorbike is another',
            caption: '`Motorbike` implements it too. The vehicle choice is now its own small family, separate from everything else.',
            show: ['motorbike', 'm-v'],
            focus: ['motorbike', 'vehicle'],
            activeEdges: ['m-v'],
          },
          {
            title: 'It has a container',
            caption: 'The second choice, the food container, is a separate field of enum type. The two choices no longer multiply.',
            show: ['container', 'p-c'],
            focus: ['partner', 'container'],
            activeEdges: ['p-c'],
          },
          {
            title: 'Swappable while running',
            caption: '`vehicle` is a field, not a parent class, so it can change. `switchVehicle` points it at a different object. The partner keeps its identity and its history.',
            focus: ['partner', 'vehicle'],
            activeEdges: ['p-v'],
            nodeState: { partner: { tone: 'ok', badge: 'same object' } },
          },
          {
            title: 'Options now add up',
            caption: 'Each new option is one new class or one new enum value, and `DeliveryPartner` never changes. Every combination is made while the program runs, by passing different objects to the constructor.',
            focus: ['partner', 'vehicle', 'container', 'bicycle', 'motorbike'],
            activeEdges: ['p-v', 'p-c', 'b-v', 'm-v'],
            inspect: [
              {
                label: 'Adding options',
                content: '+ car:        1 new class (Car implements Vehicle)\n+ e-scooter:  1 new class (ElectricScooter)\n+ cool box:   1 new FoodContainer value\nDeliveryPartner: unchanged',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now Ravi’s morning in code: two deliveries on the bicycle, then the switch to the motorbike.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Ravi changes vehicles and keeps his history.',
      code: `DeliveryPartner ravi = new DeliveryPartner("Ravi", new Bicycle(), FoodContainer.INSULATED_BOX);
System.out.println(ravi.minutesFor(3));      // 12
System.out.println(ravi.canCarryHotFood());  // true
ravi.completeDelivery();
ravi.completeDelivery();

ravi.switchVehicle(new Motorbike());
System.out.println(ravi.minutesFor(3));      // 6
System.out.println(ravi.describe());         // Ravi on a motorbike, 2 deliveries`,
      alternatives: [
        {
          language: 'ts',
          code: `const ravi = new DeliveryPartner('Ravi', new Bicycle(), 'INSULATED_BOX');
console.log(ravi.minutesFor(3)); // 12
console.log(ravi.canCarryHotFood()); // true
ravi.completeDelivery();
ravi.completeDelivery();

ravi.switchVehicle(new Motorbike());
console.log(ravi.minutesFor(3)); // 6
console.log(ravi.describe()); // Ravi on a motorbike, 2 deliveries`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The same `ravi` object answered 12 minutes on the bicycle and 6 on the motorbike, and kept his two deliveries. No new object was created. Here are the two calls to `minutesFor`, before and after the switch, one hop at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Delegating to whichever vehicle the partner holds',
        width: 800,
        height: 330,
        nodes: [rCode, rRavi, rBike, rMoto],
        edges: [
          { id: 'c-r', from: 'code', to: 'ravi' },
          { id: 'r-b', from: 'ravi', to: 'bike' },
          { id: 'r-m', from: 'ravi', to: 'moto' },
        ],
        steps: [
          {
            title: 'Ravi holds a bicycle',
            caption: 'Ravi’s `vehicle` field refers to a `Bicycle` object. The `Motorbike` object exists, but nothing points to it yet.',
            focus: ['ravi', 'bike'],
            activeEdges: ['r-b'],
            inspect: [{ label: 'ravi', content: 'name                = "Ravi"\ncontainer           = INSULATED_BOX\nvehicle             -> bike\ndeliveriesCompleted = 0', language: 'text' }],
          },
          {
            title: 'How long for 3 km?',
            caption: 'Your code calls `ravi.minutesFor(3)`.',
            focus: ['code', 'ravi'],
            activeEdges: ['c-r'],
            packets: [{ path: ['code', 'ravi'], label: 'minutesFor(3)' }],
          },
          {
            title: 'Ravi delegates to his vehicle',
            caption: 'The partner does not know its speed. It asks the object in its `vehicle` field: `vehicle.getSpeedKmh()`.',
            focus: ['ravi', 'bike'],
            activeEdges: ['r-b'],
            packets: [{ path: ['ravi', 'bike'], label: 'getSpeedKmh()' }],
          },
          {
            title: 'The bicycle answers',
            caption: 'The bicycle returns 15.',
            focus: ['ravi', 'bike'],
            activeEdges: ['r-b'],
            packets: [{ path: ['bike', 'ravi'], label: '15', tone: 'response' }],
          },
          {
            title: 'Ravi finishes the job',
            caption: 'The partner works out 3 × 60 / 15 = 12 minutes and returns it.',
            focus: ['code', 'ravi'],
            activeEdges: ['c-r'],
            packets: [{ path: ['ravi', 'code'], label: '12', tone: 'response' }],
          },
          {
            title: 'Swap the vehicle',
            caption: 'After two deliveries, your code calls `ravi.switchVehicle(moto)`. One field changes. Ravi is still the same object, with the same name and history.',
            focus: ['code', 'ravi', 'moto'],
            activeEdges: ['c-r', 'r-m'],
            packets: [{ path: ['code', 'ravi'], label: 'switchVehicle' }],
            nodeState: { bike: { tone: 'neutral', note: 'no longer used' } },
            inspect: [{ label: 'ravi', content: 'name                = "Ravi"\ncontainer           = INSULATED_BOX\nvehicle             -> moto\ndeliveriesCompleted = 2', language: 'text' }],
          },
          {
            title: 'The same question again',
            caption: 'Your code calls `ravi.minutesFor(3)` exactly as before.',
            focus: ['code', 'ravi'],
            activeEdges: ['c-r'],
            packets: [{ path: ['code', 'ravi'], label: 'minutesFor(3)' }],
          },
          {
            title: 'The same line reaches a new object',
            caption: 'The very same line, `vehicle.getSpeedKmh()`, now goes to the motorbike, because that is what the field refers to.',
            focus: ['ravi', 'moto'],
            activeEdges: ['r-m'],
            packets: [{ path: ['ravi', 'moto'], label: 'getSpeedKmh()' }],
          },
          {
            title: 'The motorbike answers',
            caption: 'The motorbike returns 30.',
            focus: ['ravi', 'moto'],
            activeEdges: ['r-m'],
            packets: [{ path: ['moto', 'ravi'], label: '30', tone: 'response' }],
          },
          {
            title: 'A new answer, no new class',
            caption: '3 × 60 / 30 = 6 minutes. The behavior changed while the program ran, without creating a new partner or a new class.',
            focus: ['code', 'ravi'],
            activeEdges: ['c-r'],
            packets: [{ path: ['ravi', 'code'], label: '6', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Swapping one object that does a job for another, behind a shared interface, is the core of the [Strategy](lesson:strategy) pattern. You’ll meet it properly later, with route planning as the example.\n\n**Inheritance fixes behavior when you write the class. Composition lets you change it while the program runs.**',
    },
    { kind: 'heading', text: 'Fixing the fragile subclass with delegation' },
    {
      kind: 'text',
      text: 'Composition also fixes the counting bug from [Inheritance](lesson:inheritance). There, `CountingOrderHistory` extended `OrderHistory` and counted every ID twice, because the parent’s `addAll` secretly called the overridden `add`. Here’s the same `OrderHistory` again.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderHistory.java',
      caption: 'The class from the Inheritance lesson, unchanged.',
      code: `import java.util.ArrayList;
import java.util.List;

public class OrderHistory {
    private final List<String> orderIds = new ArrayList<>();

    public void add(String orderId) {
        orderIds.add(orderId);
    }

    public void addAll(List<String> ids) {
        for (String id : ids) {
            add(id);
        }
    }

    public int size() {
        return orderIds.size();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderHistory.ts',
          code: `class OrderHistory {
  private readonly orderIds: string[] = [];

  add(orderId: string): void {
    this.orderIds.push(orderId);
  }

  addAll(ids: readonly string[]): void {
    for (const id of ids) {
      this.add(id);
    }
  }

  size(): number {
    return this.orderIds.length;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'This time the counting class doesn’t extend `OrderHistory`. It holds one in a private field and forwards each call to it. When the inner history’s `addAll` calls `add`, it calls its own `add`, because the inner object is a plain `OrderHistory`. The counter never hears about it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CountingOrderHistory.java',
      caption: 'Has an OrderHistory instead of being one.',
      code: `public class CountingOrderHistory {
    private final OrderHistory history = new OrderHistory();
    private int addedCount;

    public void add(String orderId) {
        addedCount++;
        history.add(orderId);
    }

    public void addAll(List<String> ids) {
        addedCount += ids.size();
        history.addAll(ids);
    }

    public int size() {
        return history.size();
    }

    public int getAddedCount() {
        return addedCount;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'countingOrderHistory.ts',
          code: `class CountingOrderHistory {
  private readonly history = new OrderHistory();
  private addedCount = 0;

  add(orderId: string): void {
    this.addedCount++;
    this.history.add(orderId);
  }

  addAll(ids: readonly string[]): void {
    this.addedCount += ids.length;
    this.history.addAll(ids);
  }

  size(): number {
    return this.history.size();
  }

  getAddedCount(): number {
    return this.addedCount;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Every method hands the real work to the inner history. Counting is the only thing this class adds. Run the same test as before: three IDs in one call.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Three IDs in, three counted.',
      code: `CountingOrderHistory history = new CountingOrderHistory();
history.addAll(List.of("A-1001", "A-1002", "A-1003"));

System.out.println(history.size());           // 3
System.out.println(history.getAddedCount());  // 3`,
      alternatives: [
        {
          language: 'ts',
          code: `const history = new CountingOrderHistory();
history.addAll(['A-1001', 'A-1002', 'A-1003']);

console.log(history.size()); // 3
console.log(history.getAddedCount()); // 3`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The count is right, and it stays right whatever `OrderHistory` does inside. The counting class depends only on the public methods it calls. Erich Gamma, one of the *Design Patterns* authors, calls this "black box reuse": an object hands part of its work to another object it holds, and never looks inside it. Here is the same call, one hop at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Forwarding to a plain OrderHistory',
        width: 800,
        height: 330,
        groups: [
          { id: 'g-wrap', label: 'CountingOrderHistory object', x: 235, y: 20, w: 210, h: 290 },
          { id: 'g-inner', label: 'OrderHistory in its field', x: 540, y: 20, w: 210, h: 290 },
        ],
        nodes: [hCode, hWrapAddAll, hWrapAdd, hInnerAddAll, hInnerAdd],
        edges: [
          { id: 'c-w', from: 'code', to: 'w-addall' },
          { id: 'w-i', from: 'w-addall', to: 'i-addall' },
          { id: 'i-i', from: 'i-addall', to: 'i-add' },
        ],
        steps: [
          {
            title: 'Two objects this time',
            caption: 'The counting class no longer extends `OrderHistory`. It is one object, and the plain `OrderHistory` in its field is another. Your code adds three IDs to the counting one.',
            focus: ['code', 'w-addall'],
            activeEdges: ['c-w'],
            packets: [{ path: ['code', 'w-addall'], label: 'addAll(3 IDs)' }],
            inspect: [{ label: 'Both objects', content: 'addedCount = 0     (wrapper)\norderIds   = []    (inner history)', language: 'text' }],
          },
          {
            title: 'The wrapper counts three',
            caption: 'The wrapper’s `addAll` adds the size of the list to its counter.',
            focus: ['w-addall'],
            nodeState: { 'w-addall': { tone: 'ok', badge: '+3' } },
            inspect: [{ label: 'Both objects', content: 'addedCount = 3     (wrapper)\norderIds   = []    (inner history)', language: 'text' }],
          },
          {
            title: 'It forwards the list',
            caption: '`history.addAll(ids)` hands the list to the object in the field. This is a call to another object, not a `super` call to a parent class.',
            focus: ['w-addall', 'i-addall'],
            activeEdges: ['w-i'],
            packets: [{ path: ['w-addall', 'i-addall'], label: 'history.addAll' }],
          },
          {
            title: 'The inner loop calls its own add',
            caption: 'The inner `addAll` loops and calls `add` three times. That object is a plain `OrderHistory`, so its own `add` runs and stores each ID.',
            focus: ['i-addall', 'i-add'],
            activeEdges: ['i-i'],
            packets: [{ path: ['i-addall', 'i-add'], label: 'add(id) x3' }],
            inspect: [{ label: 'Both objects', content: 'addedCount = 3     (wrapper)\norderIds   = [A-1001, A-1002, A-1003]', language: 'text' }],
          },
          {
            title: 'The wrapper’s add never hears of it',
            caption: 'The counting class’s `add` is never reached, because the inner object is not a `CountingOrderHistory`. Nothing is counted twice.',
            focus: ['w-add', 'i-add'],
            nodeState: { 'w-add': { badge: 'not called' } },
          },
          {
            title: 'Three stored, three counted',
            caption: 'The wrapper relies only on the public methods it calls, so no change inside `OrderHistory` can make it count twice.',
            focus: ['code', 'w-addall', 'i-addall'],
            activeEdges: ['c-w', 'w-i'],
            nodeState: { 'w-addall': { tone: 'ok', badge: 'count 3' } },
            inspect: [{ label: 'history', content: 'size()          = 3\ngetAddedCount() = 3', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'There’s a cost. The class had to write `size` just to forward it, and a `CountingOrderHistory` can no longer be passed where an `OrderHistory` is expected. The usual cure is an interface that both classes implement. A wrapper that implements the same interface as the object it wraps, and adds behavior, is the [Decorator](lesson:decorator) pattern.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Where the advice comes from',
      text: 'The 1994 book *Design Patterns* states the principle as "Favor object composition over class inheritance." In a 2005 interview on Artima, Erich Gamma explained why: inheritance is "brittle, because the subclass can easily make assumptions about the context". Joshua Bloch’s *Effective Java* (third edition) gives it a whole item, Item 18, "Favor composition over inheritance", with a wrapper class that holds a `Set` as the fix for the double-counting bug.',
    },
    { kind: 'heading', text: 'When inheritance is still the right tool' },
    {
      kind: 'text',
      text: '"Favor" doesn’t mean "always". Composition is the default, but inheritance is the better fit when all of these hold:',
    },
    {
      kind: 'list',
      items: [
        '**A true is-a relationship that will not change.** An SMS sender is a notification sender, now and forever. A courier is not forever a bicycle courier.',
        '**One dimension of variation.** The subclasses differ in one way, such as how a notification is delivered.',
        '**Shared code in a parent you control,** designed for extension: the methods subclasses may override are few and documented, like `deliver` in `NotificationSender`.',
        '**A library or framework that asks for it.** Extending `AbstractList` in Java to build a list, as in [Interfaces vs abstract classes](lesson:interfaces-vs-abstract-classes), uses a parent built for exactly that purpose.',
      ],
    },
    {
      kind: 'table',
      caption: 'Inheritance and composition compared.',
      columns: ['', 'Inheritance', 'Composition'],
      rows: [
        ['Relationship', 'Is-a', 'Has-a'],
        ['Fixed when', 'The code is written: an object’s class never changes', 'The program runs: a field can point to a new object'],
        ['Several independent options', 'One class per combination', 'One field per option'],
        ['Coupling', 'Subclass depends on how the parent is written', 'Depends only on the public methods it calls'],
        ['Reusing code', 'Free: every inherited method comes along', 'Forwarding methods must be written by hand'],
        ['Substitutable for the parent type', 'Yes, automatically', 'Only through a shared interface'],
      ],
    },
    {
      kind: 'think',
      question: 'Partners on bicycles cannot carry orders over 5 kg. Where should that rule go: in `DeliveryPartner`, in `Bicycle`, or in a new `HeavyLoadPartner` subclass?',
      answer: 'In the vehicle. The weight limit is a property of the vehicle, not of the partner, so add a method such as `getMaxLoadKg()` to `Vehicle` and let each vehicle class return its own limit. `DeliveryPartner` can then delegate a `canCarry(order)` check to it. A subclass would bring back the class explosion, and would break the moment the partner switched vehicles. Placing each rule with the object that owns the data it depends on is a habit [From requirements to classes](lesson:from-requirements-to-classes) returns to.',
    },
  ],
  takeaways: [
    '**Composition** builds a class from objects it holds in fields: a partner *has a* vehicle. **Inheritance** says a class *is a* kind of another.',
    'Modeling several independent options with inheritance needs one subclass per combination: the **class explosion**. Composition needs one field per option.',
    'A held object can be swapped while the program runs. An object’s class can never change.',
    '**Delegation** hands work to a held object. It depends only on that object’s public methods, so internal changes cannot break it.',
    'Prefer composition by default. Use inheritance for a stable is-a relationship with one dimension of variation and a parent designed for extension.',
  ],
  explainIt:
    'Composition means building a class out of other objects it holds, rather than inheriting from a parent class. In a food delivery app, modeling vehicle type and insulated box with subclasses needs one class per combination, and a partner who changes vehicles would need a new object. Instead, I give `DeliveryPartner` a `Vehicle` field and a container field, and its `minutesFor` method delegates to the vehicle. Adding a car is one new class, and switching vehicles is one field assignment at run time. Delegation also avoids the fragile base class problem, because it relies only on the held object’s public methods. I still use inheritance for stable is-a relationships with one axis of variation, such as notification senders, where the parent was designed to be extended.',
  references: [
    {
      title: 'Design Principles from Design Patterns',
      url: 'https://www.artima.com/articles/design-principles-from-design-patterns',
      source: 'Artima (interview with Erich Gamma, 2005)',
      note: 'Gamma on composition versus inheritance and black-box reuse, in plain words.',
    },
    {
      title: 'Effective Java, Third Edition',
      url: 'https://www.informit.com/store/effective-java-9780134686097',
      source: 'Joshua Bloch (Addison-Wesley, 2018)',
      note: 'Item 18, "Favor composition over inheritance", with the wrapper-class fix. Intermediate to advanced.',
    },
    {
      title: 'Replace Subclass with Delegate',
      url: 'https://refactoring.com/catalog/replaceSubclassWithDelegate.html',
      source: 'Martin Fowler, Refactoring catalog',
      note: 'The refactoring that turns a subclass into a held object, with a short code example.',
    },
  ],
});
