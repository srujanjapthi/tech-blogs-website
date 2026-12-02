import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the structure, built up ---------- */

const cIcon: DiagramNode = {
  id: 'icon',
  label: 'VehicleIcon',
  kind: 'class',
  x: 560,
  y: 330,
  members: ['- imageFile: String', '- sizePx: int', '- pixels: byte[]', '---', '+ draw(x: int, y: int, heading: int): void'],
  info: '**VehicleIcon** is the flyweight. It holds the intrinsic state: the image file, its size and its decoded pixels. Its fields never change, so one object can be shared by thousands of vehicles.',
};

const cVehicle: DiagramNode = {
  id: 'vehicle',
  label: 'Vehicle',
  kind: 'class',
  x: 150,
  y: 330,
  members: ['- icon: VehicleIcon', '- x: int', '- y: int', '- heading: int', '---', '+ moveTo(x, y, heading): void', '+ draw(): void'],
  hidden: true,
  info: '**Vehicle** is the context: one per car or auto on the map. It is small: a position, a heading and a reference to a shared icon.',
};

const cMap: DiagramNode = {
  id: 'map',
  label: 'CityMap',
  kind: 'class',
  x: 170,
  y: 80,
  members: ['- vehicles: List<Vehicle>', '---', '+ addVehicle(icon, x, y, heading): Vehicle', '+ draw(): void'],
  hidden: true,
  info: '**CityMap** owns the list of vehicles and draws them all. It never creates an icon itself.',
};

const cFactory: DiagramNode = {
  id: 'factory',
  label: 'IconFactory',
  kind: 'class',
  x: 560,
  y: 85,
  members: ['- cache: Map<String, VehicleIcon>', '---', '+ get(imageFile, sizePx): VehicleIcon', '+ getCount(): int'],
  hidden: true,
  info: '**IconFactory** is the flyweight factory. It keeps every icon it has made in a map, and hands out an existing one whenever it can.',
};

/* ---------- Diagram 2: the factory at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 110,
  y: 70,
  w: 130,
  info: 'The app code that puts vehicles on the map as drivers come online. It asks the factory for icons and never creates one itself.',
};

const rFactory: DiagramNode = {
  id: 'factory',
  label: 'icons: IconFactory',
  kind: 'object',
  x: 400,
  y: 70,
  w: 205,
  info: 'The one `IconFactory` the app uses. Its cache maps a key such as `car.png|48` to an icon object.',
};

const rCar: DiagramNode = {
  id: 'car',
  label: 'car: VehicleIcon',
  kind: 'object',
  x: 205,
  y: 205,
  w: 200,
  hidden: true,
  info: 'The car picture, 48 pixels across, decoded once into 9,216 bytes. Every car on the map points here.',
};

const rAuto: DiagramNode = {
  id: 'auto',
  label: 'auto: VehicleIcon',
  kind: 'object',
  x: 595,
  y: 205,
  w: 200,
  hidden: true,
  info: 'The auto picture, 40 pixels across, decoded once into 6,400 bytes. Every auto on the map points here.',
};

function vehicleNode(id: string, label: string, x: number, at: [number, number], heading: number, icon: string): DiagramNode {
  return {
    id,
    label,
    sublabel: `(${at[0]}, ${at[1]})`,
    kind: 'object',
    x,
    y: 345,
    w: 104,
    hidden: true,
    info: `A \`Vehicle\` at (${at[0]}, ${at[1]}) with heading ${heading}°. It holds its own position and heading, and a reference to the shared ${icon} icon, nothing more.`,
  };
}

const rVehicles: DiagramNode[] = [
  vehicleNode('c1', 'Car 1', 80, [12, 40], 90, 'car'),
  vehicleNode('c2', 'Car 2', 205, [30, 8], 0, 'car'),
  vehicleNode('c3', 'Car 3', 330, [44, 21], 270, 'car'),
  vehicleNode('a1', 'Auto 1', 470, [18, 33], 180, 'auto'),
  vehicleNode('a2', 'Auto 2', 595, [52, 12], 90, 'auto'),
  vehicleNode('a3', 'Auto 3', 720, [60, 37], 0, 'auto'),
];

/* ---------- Before Flyweight: one icon object per vehicle ---------- */

const bMap: DiagramNode = {
  id: 'map',
  label: 'map: CityMap',
  kind: 'object',
  x: 400,
  y: 70,
  w: 180,
  info: 'The first `CityMap`. Its `addVehicle` builds a brand-new `VehicleIcon` for every vehicle it adds.',
};

const bCar = (n: number, x: number): DiagramNode => ({
  id: `c${n}`,
  label: `Car ${n}`,
  sublabel: `(${n - 1}, 0)`,
  kind: 'object',
  x,
  y: 190,
  w: 120,
  hidden: true,
  info: `Car ${n} from the rush-hour loop, at (${n - 1}, 0) facing east. It points at an icon object of its own.`,
});

const bIcon = (n: number, x: number): DiagramNode => ({
  id: `i${n}`,
  label: 'VehicleIcon',
  sublabel: 'car.png, 9,216 bytes',
  kind: 'object',
  x,
  y: 320,
  w: 190,
  hidden: true,
  info: `The icon object made for car ${n}: the same picture and the same 9,216 bytes of pixels as every other car icon.`,
});

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is 6 pm on a Friday in Bengaluru, and Priya opens her cab app to get home. The map fills with little cars and autos crawling along the roads around her, each one pointing the way it is driving. Zoom out, and there are thousands of them.\n\nEvery car is drawn with the same picture. Only two things differ from car to car: where it is, and which way it faces. If every car carries its own copy of the picture, the app stores the same image thousands of times. This lesson is about sharing it instead.',
    },
    {
      kind: 'text',
      text: 'Start with the icon. A picture decoded into memory usually takes 4 bytes per pixel: one each for red, green, blue and transparency. A real app would decode `car.png` into `pixels`; we only allocate the array, so its memory is real. The fields are `final`, with no setters, so an icon never changes.\n\nThe constructor has no access modifier, which makes it **package-private**: only classes in the same package can call it. That matters later.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'VehicleIcon.java',
      caption: 'A picture and its size. It never changes.',
      code: `public final class VehicleIcon {
    private final String imageFile;
    private final int sizePx;
    private final byte[] pixels;

    VehicleIcon(String imageFile, int sizePx) {
        if (sizePx <= 0) {
            throw new IllegalArgumentException("size must be positive: " + sizePx);
        }
        this.imageFile = imageFile;
        this.sizePx = sizePx;
        this.pixels = new byte[sizePx * sizePx * 4]; // red, green, blue, transparency
    }

    public String getImageFile() {
        return imageFile;
    }

    public int getSizePx() {
        return sizePx;
    }

    public int getByteCount() {
        return pixels.length;
    }

    public void draw(int x, int y, int heading) {
        System.out.println(imageFile + " (" + sizePx + " px) at (" + x + ", " + y + "), heading " + heading + "°");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'vehicleIcon.ts',
          code: `/** Create icons through IconFactory, not with new. */
class VehicleIcon {
  private readonly imageFile: string;
  private readonly sizePx: number;
  private readonly pixels: Uint8Array;

  constructor(imageFile: string, sizePx: number) {
    if (!Number.isInteger(sizePx) || sizePx <= 0) {
      throw new RangeError(\`size must be a positive integer: \${sizePx}\`);
    }
    this.imageFile = imageFile;
    this.sizePx = sizePx;
    this.pixels = new Uint8Array(sizePx * sizePx * 4); // red, green, blue, transparency
  }

  getImageFile(): string {
    return this.imageFile;
  }

  getSizePx(): number {
    return this.sizePx;
  }

  getByteCount(): number {
    return this.pixels.length;
  }

  draw(x: number, y: number, heading: number): void {
    console.log(\`\${this.imageFile} (\${this.sizePx} px) at (\${x}, \${y}), heading \${heading}°\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look at `draw`. The icon knows *what* to paint; *where* and *which way* arrive as arguments. Heading is in degrees, like a compass: 0 is north and 90 is east. A real `draw` would paint the picture turned to the heading.\n\nNext, one vehicle. It holds its own position and heading, which change every few seconds, and a reference to its icon.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Vehicle.java',
      caption: 'One vehicle: a position, a heading and a reference to an icon.',
      code: `public final class Vehicle {
    private final VehicleIcon icon;
    private int x;
    private int y;
    private int heading;

    public Vehicle(VehicleIcon icon, int x, int y, int heading) {
        this.icon = icon;
        this.x = x;
        this.y = y;
        this.heading = heading;
    }

    public void moveTo(int x, int y, int heading) {
        this.x = x;
        this.y = y;
        this.heading = heading;
    }

    public VehicleIcon getIcon() {
        return icon;
    }

    public void draw() {
        icon.draw(x, y, heading);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'vehicle.ts',
          code: `class Vehicle {
  private readonly icon: VehicleIcon;
  private x: number;
  private y: number;
  private heading: number;

  constructor(icon: VehicleIcon, x: number, y: number, heading: number) {
    this.icon = icon;
    this.x = x;
    this.y = y;
    this.heading = heading;
  }

  moveTo(x: number, y: number, heading: number): void {
    this.x = x;
    this.y = y;
    this.heading = heading;
  }

  getIcon(): VehicleIcon {
    return this.icon;
  }

  draw(): void {
    this.icon.draw(this.x, this.y, this.heading);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice the split. `moveTo` changes the vehicle’s own fields and never touches the icon. `draw` hands the position and heading to the icon at the moment of drawing.\n\nA first `CityMap` creates a new icon for every vehicle. Nothing looks wrong: each vehicle gets exactly the picture it asked for.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CityMap.java',
      caption: 'The first version: a new icon object for every vehicle.',
      code: `import java.util.ArrayList;
import java.util.List;

public class CityMap {
    private final List<Vehicle> vehicles = new ArrayList<>();

    public void addVehicle(String imageFile, int sizePx, int x, int y, int heading) {
        vehicles.add(new Vehicle(new VehicleIcon(imageFile, sizePx), x, y, heading));
    }

    public int getVehicleCount() {
        return vehicles.size();
    }

    public Vehicle getVehicle(int index) {
        return vehicles.get(index);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cityMap.ts',
          code: `class CityMap {
  private readonly vehicles: Vehicle[] = [];

  addVehicle(imageFile: string, sizePx: number, x: number, y: number, heading: number): void {
    this.vehicles.push(new Vehicle(new VehicleIcon(imageFile, sizePx), x, y, heading));
  }

  getVehicleCount(): number {
    return this.vehicles.length;
  }

  getVehicle(index: number): Vehicle {
    const vehicle = this.vehicles[index];
    if (vehicle === undefined) {
      throw new RangeError(\`no vehicle at index \${index}\`);
    }
    return vehicle;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Rush hour: 3,000 cars and 2,000 autos come online, at made-up positions on a grid. Then check whether the first two cars share an icon object. In Java, `==` on two objects asks whether they are the very same object; TypeScript’s `===` does the same.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: '5,000 vehicles, 5,000 icon objects, two pictures.',
      code: `CityMap map = new CityMap();
for (int i = 0; i < 3_000; i++) {
    map.addVehicle("car.png", 48, i % 100, i / 100, 90);
}
for (int i = 0; i < 2_000; i++) {
    map.addVehicle("auto.png", 40, i % 100, i / 100, 180);
}
System.out.println("Vehicles: " + map.getVehicleCount());
System.out.println("Bytes in one car icon: " + map.getVehicle(0).getIcon().getByteCount());
System.out.println("Same icon object? "
        + (map.getVehicle(0).getIcon() == map.getVehicle(1).getIcon()));
// Vehicles: 5000
// Bytes in one car icon: 9216
// Same icon object? false`,
      alternatives: [
        {
          language: 'ts',
          code: `const map = new CityMap();
for (let i = 0; i < 3_000; i++) {
  map.addVehicle('car.png', 48, i % 100, Math.floor(i / 100), 90);
}
for (let i = 0; i < 2_000; i++) {
  map.addVehicle('auto.png', 40, i % 100, Math.floor(i / 100), 180);
}
console.log(\`Vehicles: \${map.getVehicleCount()}\`);
console.log(\`Bytes in one car icon: \${map.getVehicle(0).getIcon().getByteCount()}\`);
console.log(\`Same icon object? \${map.getVehicle(0).getIcon() === map.getVehicle(1).getIcon()}\`);
// Vehicles: 5000
// Bytes in one car icon: 9216
// Same icon object? false`,
        },
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A new icon object for every vehicle',
        width: 800,
        height: 370,
        nodes: [bMap, bCar(1, 160), bCar(2, 400), bCar(3, 640), bIcon(1, 160), bIcon(2, 400), bIcon(3, 640)],
        edges: [
          { id: 'm-c1', from: 'map', to: 'c1', hidden: true },
          { id: 'm-c2', from: 'map', to: 'c2', hidden: true },
          { id: 'm-c3', from: 'map', to: 'c3', hidden: true },
          { id: 'c1-i1', from: 'c1', to: 'i1', hidden: true },
          { id: 'c2-i2', from: 'c2', to: 'i2', hidden: true },
          { id: 'c3-i3', from: 'c3', to: 'i3', hidden: true },
        ],
        steps: [
          {
            title: 'The first car gets its own icon',
            caption: 'A driver comes online. `addVehicle` creates a new `VehicleIcon` for `car.png` at 48 px, with 9,216 bytes of pixels, and a `Vehicle` that points at it.',
            show: ['c1', 'i1', 'm-c1', 'c1-i1'],
            focus: ['map', 'c1', 'i1'],
            activeEdges: ['m-c1', 'c1-i1'],
            nodeState: { i1: { tone: 'busy', badge: 'new: 9,216 B' } },
            inspect: [
              {
                label: 'Inside addVehicle',
                content: 'vehicles.add(new Vehicle(\n        new VehicleIcon(imageFile, sizePx),\n        x, y, heading));',
                language: 'java',
              },
            ],
          },
          {
            title: 'The second car gets another',
            caption: 'The next car asks for the very same picture. `addVehicle` creates a second icon anyway, with its own 9,216 bytes.',
            show: ['c2', 'i2', 'm-c2', 'c2-i2'],
            focus: ['map', 'c2', 'i2'],
            activeEdges: ['m-c2', 'c2-i2'],
            nodeState: { i2: { tone: 'warn', badge: 'copy' } },
          },
          {
            title: 'And the third',
            caption: 'A third car, a third copy. Every icon object holds exactly the same pixels.',
            show: ['c3', 'i3', 'm-c3', 'c3-i3'],
            focus: ['map', 'c3', 'i3'],
            activeEdges: ['m-c3', 'c3-i3'],
            nodeState: { i3: { tone: 'warn', badge: 'copy' } },
          },
          {
            title: 'Same picture, different objects',
            caption: 'Ask whether car 1 and car 2 share an icon object, and `==` says no. They hold two separate copies of one picture.',
            focus: ['c1', 'c2', 'i1', 'i2'],
            activeEdges: ['c1-i1', 'c2-i2'],
            inspect: [{ label: 'Console', content: 'Same icon object? false', language: 'text' }],
          },
          {
            title: 'Rush hour',
            caption: '3,000 cars and 2,000 autos make 5,000 icon objects for just two pictures. That is about 40 MB of pixels, and all but two of the icons are copies.',
            focus: ['map', 'c1', 'c2', 'c3', 'i1', 'i2', 'i3'],
            activeEdges: ['m-c1', 'm-c2', 'm-c3', 'c1-i1', 'c2-i2', 'c3-i3'],
            nodeState: {
              i1: { tone: 'warn', badge: '1 of 3,000' },
              i2: { tone: 'warn', badge: '2 of 3,000' },
              i3: { tone: 'warn', badge: '3 of 3,000' },
            },
            inspect: [
              {
                label: 'Pixels in memory',
                content: 'car icons:  3,000 x 9,216 B = about 27.6 MB\nauto icons: 2,000 x 6,400 B = 12.8 MB\ntotal:      about 40 MB, for 2 pictures',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**What just happened.** 5,000 vehicles, 5,000 icon objects, and only two different pictures. One car icon is 48 × 48 pixels at 4 bytes each: 9,216 bytes. The 3,000 car icons hold about 27.6 million bytes, and the 2,000 auto icons, at 40 × 40 pixels, another 12.8 million. That is about 40 MB of pixels, and all but two icons are exact copies. On a phone, that is memory the app could spend on anything else.',
    },
    {
      kind: 'text',
      text: 'The fix is to notice that a vehicle’s data falls into two kinds. The picture and its size are the same for thousands of vehicles: they can be **shared**. The position and heading belong to each vehicle on its own: they are **not** shared. Share the first kind, keep the second kind outside, and the copies disappear.\n\nThis is the **Flyweight** pattern. The *Design Patterns* book (1994) describes its intent as using sharing to support large numbers of fine-grained objects efficiently. A fine-grained object is a small one, of which a program has a great many. The name comes from boxing, where flyweight is one of the lightest weight classes.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'One stamp, many marks',
      text: 'At the entrance to a college fest, Imran stamps every visitor’s hand with a small blue star. He has one stamp, and by evening it has marked eight hundred hands, each at a different spot and angle.\n\nThe star is carved on the stamp once. Where each mark lands, and which way it points, comes from Imran’s hand at that moment. For a second design, a red circle for performers, he takes one from the box of stamps at the gate, or has one made if none is there.',
    },
    {
      kind: 'table',
      caption: 'Every part of the stamp has a partner in the design.',
      columns: ['At the gate', 'In the pattern', 'On the cab map'],
      rows: [
        ['The one star stamp', 'The **flyweight**: one shared object', 'One `VehicleIcon` for all cars'],
        ['The star carved on it', '**Intrinsic state**: inside, the same for every use', '`imageFile`, `sizePx`, pixels'],
        ['Where each mark lands, at what angle', '**Extrinsic state**: outside, different per use', 'Each vehicle’s `x`, `y`, `heading`'],
        ['Each mark on a hand', 'The **context**: one per use', 'Each `Vehicle`'],
        ['The box of stamps at the gate', 'The **flyweight factory**', '`IconFactory`'],
      ],
    },
    {
      kind: 'text',
      text: 'Eight hundred marks, one stamp. **Share what is the same for everyone; keep what differs outside.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Flyweight', meaning: 'A shared object that holds only data many objects have in common. Here, `VehicleIcon`.' },
        { term: 'Intrinsic state', meaning: 'Data that lives inside the flyweight and is the same wherever it is used: the image, its size and its pixels. It never changes.' },
        { term: 'Extrinsic state', meaning: 'Data that differs for each use, so it stays outside the flyweight and is passed in when needed: each vehicle’s position and heading.' },
        { term: 'Context', meaning: 'The small per-item object that holds extrinsic state plus a reference to a flyweight. Here, `Vehicle`.' },
        { term: 'Flyweight factory', meaning: 'The object that hands out flyweights. It returns an existing one if it can, and creates one only when none matches. Here, `IconFactory`.' },
      ],
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'Here is the whole design. Three methods are written in short form, with parameter names only; the code below has their types.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Many small vehicles, a few shared icons',
        width: 800,
        height: 440,
        nodes: [cIcon, cVehicle, cMap, cFactory],
        edges: [
          { id: 'vehicle-icon', from: 'vehicle', to: 'icon', relation: 'association', fromLabel: '*', toLabel: '1', hidden: true },
          { id: 'map-vehicle', from: 'map', to: 'vehicle', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'factory-icon', from: 'factory', to: 'icon', relation: 'association', toLabel: '*', hidden: true },
        ],
        steps: [
          {
            title: 'The flyweight',
            caption: '`VehicleIcon` holds the intrinsic state: the image file, its size and its pixels. All three fields are final and there are no setters. That is not a detail: an object shared by thousands of vehicles must never change.',
            focus: ['icon'],
          },
          {
            title: 'The context',
            caption: '`Vehicle` holds its own position and heading, and a reference to an icon. Read the multiplicities: many vehicles (`*`) point to one icon (`1`).',
            show: ['vehicle', 'vehicle-icon'],
            focus: ['vehicle', 'icon'],
            activeEdges: ['vehicle-icon'],
          },
          {
            title: 'The map owns the vehicles',
            caption: 'The filled diamond is composition: the map creates its vehicles and owns them. Thousands of these small objects are fine. They are the part that really differs.',
            show: ['map', 'map-vehicle'],
            focus: ['map', 'vehicle'],
            activeEdges: ['map-vehicle'],
          },
          {
            title: 'Extrinsic state is passed in',
            caption: '`draw(x, y, heading)` takes the extrinsic state as arguments. The icon supplies the picture it holds, and the vehicle supplies where it is and which way it faces right now.',
            focus: ['icon', 'vehicle'],
            activeEdges: ['vehicle-icon'],
          },
          {
            title: 'The factory',
            caption: '`IconFactory` keeps a map from a key, such as `car.png|48`, to an icon. `get` returns the icon already in the map, or creates one and stores it. `getCount` reports how many exist.',
            show: ['factory'],
            focus: ['factory'],
          },
          {
            title: 'The factory is the only creator',
            caption: 'The factory holds references to every icon it made. Because the icon’s constructor is package-private, code outside the package cannot call `new VehicleIcon` and must go through the factory.',
            show: ['factory-icon'],
            focus: ['factory', 'icon'],
            activeEdges: ['factory-icon'],
          },
          {
            title: 'The result',
            caption: 'Vehicles stay as numerous as the city requires, but each one is small. The heavy part, the pixels, exists once per distinct icon.',
            focus: ['map', 'vehicle', 'icon', 'factory'],
            activeEdges: ['vehicle-icon', 'map-vehicle', 'factory-icon'],
            inspect: [{ label: 'Rush hour, with sharing', content: 'vehicles:      5,000\nicon objects:  2', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Every vehicle points at an icon; no icon points at a vehicle. **The shared part knows nothing about who is using it.**',
    },
    { kind: 'heading', text: 'Building it, one piece at a time' },
    {
      kind: 'text',
      text: 'The factory needs a key for its map. Java and TypeScript maps both compare string keys by their characters, so the key is the file name and the size joined with a `|`. If the key is missing, the factory creates the icon and stores it. Either way, the caller gets the one stored object.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'IconFactory.java',
      caption: 'The flyweight factory: create each icon once, then reuse it.',
      code: `import java.util.HashMap;
import java.util.Map;

public class IconFactory {
    private final Map<String, VehicleIcon> cache = new HashMap<>();

    public VehicleIcon get(String imageFile, int sizePx) {
        String key = imageFile + "|" + sizePx;
        VehicleIcon icon = cache.get(key);
        if (icon == null) {
            icon = new VehicleIcon(imageFile, sizePx);
            cache.put(key, icon);
        }
        return icon;
    }

    public int getCount() {
        return cache.size();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'iconFactory.ts',
          code: `class IconFactory {
  private readonly cache = new Map<string, VehicleIcon>();

  get(imageFile: string, sizePx: number): VehicleIcon {
    const key = \`\${imageFile}|\${sizePx}\`;
    let icon = this.cache.get(key);
    if (icon === undefined) {
      icon = new VehicleIcon(imageFile, sizePx);
      this.cache.set(key, icon);
    }
    return icon;
  }

  getCount(): number {
    return this.cache.size;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The first request for `car.png` at 48 px is a miss; every later one is a hit and gets the same object back. TypeScript has no package-private constructors, so its `VehicleIcon` relies on the comment above the class, and code review keeps everyone using the factory.\n\nThe map changes in one place: `addVehicle` now receives an icon instead of creating one. It also returns the new vehicle, so the caller can move it, and gains `draw`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CityMap.java',
      caption: 'The map now stores references to shared icons.',
      code: `import java.util.ArrayList;
import java.util.List;

public class CityMap {
    private final List<Vehicle> vehicles = new ArrayList<>();

    public Vehicle addVehicle(VehicleIcon icon, int x, int y, int heading) {
        Vehicle vehicle = new Vehicle(icon, x, y, heading);
        vehicles.add(vehicle);
        return vehicle;
    }

    public int getVehicleCount() {
        return vehicles.size();
    }

    public Vehicle getVehicle(int index) {
        return vehicles.get(index);
    }

    public void draw() {
        for (Vehicle vehicle : vehicles) {
            vehicle.draw();
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cityMap.ts',
          code: `class CityMap {
  private readonly vehicles: Vehicle[] = [];

  addVehicle(icon: VehicleIcon, x: number, y: number, heading: number): Vehicle {
    const vehicle = new Vehicle(icon, x, y, heading);
    this.vehicles.push(vehicle);
    return vehicle;
  }

  getVehicleCount(): number {
    return this.vehicles.length;
  }

  getVehicle(index: number): Vehicle {
    const vehicle = this.vehicles[index];
    if (vehicle === undefined) {
      throw new RangeError(\`no vehicle at index \${index}\`);
    }
    return vehicle;
  }

  draw(): void {
    for (const vehicle of this.vehicles) {
      vehicle.draw();
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Run the same rush hour again, this time through the factory. Then draw one short street with a car, an auto and a bike taxi, move the car, and watch the count change when the bike’s icon first appears.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The same rush hour, two icon objects.',
      code: `IconFactory icons = new IconFactory();
CityMap map = new CityMap();
for (int i = 0; i < 3_000; i++) {
    map.addVehicle(icons.get("car.png", 48), i % 100, i / 100, 90);
}
for (int i = 0; i < 2_000; i++) {
    map.addVehicle(icons.get("auto.png", 40), i % 100, i / 100, 180);
}
System.out.println("Vehicles: " + map.getVehicleCount());
System.out.println("Icon objects: " + icons.getCount());
System.out.println("Same icon object? "
        + (map.getVehicle(0).getIcon() == map.getVehicle(1).getIcon()));

CityMap street = new CityMap();
Vehicle cab = street.addVehicle(icons.get("car.png", 48), 120, 40, 90);
street.addVehicle(icons.get("auto.png", 40), 300, 75, 180);
street.addVehicle(icons.get("bike.png", 32), 210, 160, 0);
cab.moveTo(135, 40, 90); // the cab drives a little further east
street.draw();
System.out.println("Icon objects: " + icons.getCount());
// Vehicles: 5000
// Icon objects: 2
// Same icon object? true
// car.png (48 px) at (135, 40), heading 90°
// auto.png (40 px) at (300, 75), heading 180°
// bike.png (32 px) at (210, 160), heading 0°
// Icon objects: 3`,
      alternatives: [
        {
          language: 'ts',
          code: `const icons = new IconFactory();
const map = new CityMap();
for (let i = 0; i < 3_000; i++) {
  map.addVehicle(icons.get('car.png', 48), i % 100, Math.floor(i / 100), 90);
}
for (let i = 0; i < 2_000; i++) {
  map.addVehicle(icons.get('auto.png', 40), i % 100, Math.floor(i / 100), 180);
}
console.log(\`Vehicles: \${map.getVehicleCount()}\`);
console.log(\`Icon objects: \${icons.getCount()}\`);
console.log(\`Same icon object? \${map.getVehicle(0).getIcon() === map.getVehicle(1).getIcon()}\`);

const street = new CityMap();
const cab = street.addVehicle(icons.get('car.png', 48), 120, 40, 90);
street.addVehicle(icons.get('auto.png', 40), 300, 75, 180);
street.addVehicle(icons.get('bike.png', 32), 210, 160, 0);
cab.moveTo(135, 40, 90); // the cab drives a little further east
street.draw();
console.log(\`Icon objects: \${icons.getCount()}\`);
// Vehicles: 5000
// Icon objects: 2
// Same icon object? true
// car.png (48 px) at (135, 40), heading 90°
// auto.png (40 px) at (300, 75), heading 180°
// bike.png (32 px) at (210, 160), heading 0°
// Icon objects: 3`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The same 5,000 vehicles now share two icons: about 15,600 bytes of pixels instead of 40 million. The street reused them, so only the bike added a third. The cab moved and was drawn at its new spot, yet no icon changed.\n\nEach call to `get` builds a short key string, which is thrown away at once. What matters is what the program keeps: 5,000 small vehicles and two icons.',
    },
    { kind: 'heading', text: 'The factory at run time' },
    {
      kind: 'text',
      text: 'Here is the factory at work as the evening rush starts and drivers come online, a few at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Ask, create once, then share',
        width: 800,
        height: 400,
        nodes: [rCode, rFactory, rCar, rAuto, ...rVehicles],
        edges: [
          { id: 'code-factory', from: 'code', to: 'factory' },
          { id: 'factory-car', from: 'factory', to: 'car', hidden: true },
          { id: 'factory-auto', from: 'factory', to: 'auto', hidden: true },
          { id: 'c1-car', from: 'c1', to: 'car', hidden: true },
          { id: 'c2-car', from: 'c2', to: 'car', hidden: true },
          { id: 'c3-car', from: 'c3', to: 'car', hidden: true },
          { id: 'a1-auto', from: 'a1', to: 'auto', hidden: true },
          { id: 'a2-auto', from: 'a2', to: 'auto', hidden: true },
          { id: 'a3-auto', from: 'a3', to: 'auto', hidden: true },
        ],
        steps: [
          {
            title: 'An empty cache',
            caption: 'The app has just started and the map is empty. The factory exists, but it has created no icons yet.',
            focus: ['code', 'factory'],
            inspect: [{ label: 'icons.cache', content: '(empty)', language: 'text' }],
          },
          {
            title: 'The first car comes online',
            caption: 'A driver logs in, and the map needs the car picture at 48 px. Your code asks the factory, never `new VehicleIcon`.',
            focus: ['code', 'factory'],
            activeEdges: ['code-factory'],
            packets: [{ path: ['code', 'factory'], label: 'get(car)' }],
            inspect: [{ label: 'Arguments', content: 'imageFile = "car.png"\nsizePx    = 48\nkey       = "car.png|48"', language: 'text' }],
          },
          {
            title: 'A miss: create it once',
            caption: 'The key is not in the cache, so the factory creates the icon, with its 9,216 bytes of pixels, and stores it under that key.',
            show: ['car', 'factory-car'],
            focus: ['factory', 'car'],
            activeEdges: ['factory-car'],
            nodeState: { factory: { tone: 'busy', badge: 'miss' }, car: { tone: 'ok', badge: 'new' } },
            inspect: [{ label: 'icons.cache', content: '"car.png|48" -> car', language: 'text' }],
          },
          {
            title: 'The icon comes back',
            caption: 'The factory returns a reference to the stored icon.',
            focus: ['code', 'factory'],
            activeEdges: ['code-factory'],
            packets: [{ path: ['factory', 'code'], label: 'car', tone: 'response' }],
          },
          {
            title: 'Three cars on the map',
            caption: 'Your code places three cars, all with the icon it just got back. Each `Vehicle` holds its own position and heading, and a reference to the same icon object.',
            show: ['c1', 'c2', 'c3', 'c1-car', 'c2-car', 'c3-car'],
            focus: ['c1', 'c2', 'c3', 'car'],
            activeEdges: ['c1-car', 'c2-car', 'c3-car'],
          },
          {
            title: 'An auto comes online',
            caption: 'Now the map needs the auto picture at 40 px. To the factory, that is a different key.',
            focus: ['code', 'factory'],
            activeEdges: ['code-factory'],
            packets: [{ path: ['code', 'factory'], label: 'get(auto)' }],
            inspect: [{ label: 'Arguments', content: 'imageFile = "auto.png"\nsizePx    = 40\nkey       = "auto.png|40"', language: 'text' }],
          },
          {
            title: 'Another miss',
            caption: 'The factory creates a second icon, with 6,400 bytes of pixels, and stores it. The cache now holds two entries.',
            show: ['auto', 'factory-auto'],
            focus: ['factory', 'auto'],
            activeEdges: ['factory-auto'],
            nodeState: { factory: { tone: 'busy', badge: 'miss' }, auto: { tone: 'ok', badge: 'new' } },
            inspect: [{ label: 'icons.cache', content: '"car.png|48"  -> car\n"auto.png|40" -> auto', language: 'text' }],
          },
          {
            title: 'The auto icon comes back',
            caption: 'The factory returns the new icon.',
            focus: ['code', 'factory'],
            activeEdges: ['code-factory'],
            packets: [{ path: ['factory', 'code'], label: 'auto', tone: 'response' }],
          },
          {
            title: 'Three autos on the map',
            caption: 'Three more vehicles, all pointing at the auto icon.',
            show: ['a1', 'a2', 'a3', 'a1-auto', 'a2-auto', 'a3-auto'],
            focus: ['a1', 'a2', 'a3', 'auto'],
            activeEdges: ['a1-auto', 'a2-auto', 'a3-auto'],
          },
          {
            title: 'A hit: nothing new',
            caption: 'A minute later, another car driver logs in. The key is already in the cache, so the factory returns the existing icon and creates nothing.',
            focus: ['code', 'factory', 'car'],
            activeEdges: ['code-factory', 'factory-car'],
            nodeState: { factory: { tone: 'ok', badge: 'hit' } },
            packets: [
              { path: ['code', 'factory'], label: 'get(car)' },
              { path: ['factory', 'code'], label: 'car', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'icons.cache', content: '"car.png|48"  -> car\n"auto.png|40" -> auto', language: 'text' }],
          },
          {
            title: 'Car 2 turns',
            caption: 'Car 2 reaches a junction and turns to face east. Your code calls `moveTo(30, 8, 90)` on that one vehicle. Only its own heading changes. The shared icon is untouched, so no other car turns with it.',
            focus: ['c2', 'car'],
            activeEdges: ['c2-car'],
            nodeState: { c2: { tone: 'busy', badge: 'heading 90°' } },
            inspect: [
              { label: 'Car 2 (Vehicle)', content: 'x = 30, y = 8\nheading = 0  ->  90', language: 'text' },
              { label: 'car (VehicleIcon)', content: 'unchanged', language: 'text' },
            ],
          },
          {
            title: 'Six vehicles, two icons',
            caption: 'However many more cars and autos come online, the number of icon objects stays at two. Only vehicles are added, and each one is small.',
            focus: ['car', 'auto', 'c1', 'c2', 'c3', 'a1', 'a2', 'a3'],
            activeEdges: ['c1-car', 'c2-car', 'c3-car', 'a1-auto', 'a2-auto', 'a3-auto'],
            inspect: [{ label: 'Objects', content: 'Vehicle:      6\nVehicleIcon:  2', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Shared objects must never change' },
    {
      kind: 'text',
      text: 'A flyweight is used in many places at once. If one place could change it, every other place would change too. Suppose `VehicleIcon` had a `setSizePx` method, and the app called it to make Priya’s cab bigger so she can spot it. Every car on the map shares that icon. Every car would grow.\n\nThat is why the flyweight’s fields are final, with no setters. To make one vehicle look different, give it a different flyweight: ask the factory for `car.png` at 64 px and put Priya’s cab on the map with that icon. Every other car keeps the 48 px one.',
    },
    {
      kind: 'think',
      question: 'Kabir’s cab turns left at a signal. Should the app ask the factory for a turned icon?',
      answer: 'No. Heading is extrinsic state. The vehicle stores its new heading, and a real `draw` turns the shared picture as it paints it, without changing the picture. If the icon object turned, every car would turn. A design could also share a few pre-turned pictures, say one per 45 degrees, through the factory. That is still Flyweight: the rounded heading becomes part of the key, and so part of the intrinsic state.',
    },
    { kind: 'heading', text: 'Flyweights in the JDK' },
    {
      kind: 'text',
      text: 'Java’s `Integer` class shares objects for small numbers. Its documentation for `Integer.valueOf(int)` says: "This method will always cache values in the range -128 to 127, inclusive, and may cache other values outside of this range." The Java Language Specification makes a similar promise for autoboxing, where Java turns an `int` into an `Integer` for you: boxing a constant from -128 to 127 always gives the same object. This example has no TypeScript tab, because JavaScript numbers are primitive values: `===` compares them by value, and there is no cache of number objects to share.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Two requests for 127 return one shared object.',
      code: `Integer a = Integer.valueOf(127);
Integer b = Integer.valueOf(127);
System.out.println(a == b);      // true: the same cached object
System.out.println(a.equals(b)); // true: the same value`,
    },
    {
      kind: 'text',
      text: 'For values outside that range, `==` may return true or false, depending on the JVM and its settings. That is why boxed numbers should always be compared with `equals`.\n\nJava strings work the same way. The documentation of `String.intern` says "All literal strings and string-valued constant expressions are interned." Interning means keeping one shared copy of each distinct string in a pool, so the same literal used in a hundred classes is one object. Both are safe to share for the reason this lesson gave: `Integer` and `String` objects never change.',
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'list',
      items: [
        '**Use it when a program creates a very large number of similar objects**, enough that memory is a real problem, and most of their data repeats. Vehicles on a map, characters in a text editor, trees in a game forest.',
        '**Do not use it before you have measured a memory problem.** For a few hundred objects, the saving is too small to matter, and the design is harder to follow.',
        '**Expect some extra work per call.** Extrinsic state must be passed in or recomputed each time, which trades a little CPU time for memory.',
        '**Make the factory thread-safe if several threads use it.** A plain `HashMap` is not safe for that. [Designing Thread-Safe Classes](lesson:thread-safe-design) covers `ConcurrentHashMap`.',
        '**Remember that the cache keeps every flyweight alive.** If the set of distinct values keeps growing, so does the cache.',
      ],
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '[Singleton](lesson:singleton) also shares an object, but there is exactly one, and it may change. A flyweight factory hands out many shared objects, one per distinct value, and none of them ever changes.',
        '[Object Pool](lesson:object-pool) also reuses objects, but a pooled object is used by one client at a time and then given back. A flyweight is used by many clients at the same time.',
        '[Composite](lesson:composite) trees often contain many identical leaves. Those leaves can be flyweights.',
        'The factory here is a simple factory with a cache. [Factory Method](lesson:factory-method) explains the difference between that and the full pattern.',
        '[Entities, Value Objects and Immutability](lesson:entities-and-value-objects) explains why immutable objects are safe to share, in more depth.',
      ],
    },
  ],
  takeaways: [
    '**Flyweight** saves memory by sharing the data that many objects have in common, instead of storing a copy in each one.',
    '**Intrinsic state** is shared and lives in the flyweight. **Extrinsic state** differs per use, stays outside and is passed in when needed.',
    'A **flyweight factory** returns an existing flyweight when one matches, and creates one only when none does.',
    'Flyweights must be immutable. To change how one item looks, point it at a different flyweight.',
    'Use it only for very many similar objects and a measured memory problem. `Integer.valueOf` and string literals are flyweights in the JDK.',
  ],
  explainIt:
    'Flyweight is a memory optimization for programs with huge numbers of similar objects. I split each object’s data into intrinsic state, which many objects share, and extrinsic state, which is unique to each one. On a cab map, the car picture and its size go into an immutable `VehicleIcon`, while each vehicle keeps its own position and heading. An `IconFactory` with a map returns an existing icon for the same key and creates one only on a miss, so 5,000 vehicles need just two icons: one stamp, many marks. Flyweights must be immutable, because changing one would change every place that shares it. I use the pattern only after measuring a memory problem, since it adds complexity and some CPU cost.',
  references: [
    {
      title: 'Flyweight',
      url: 'https://refactoring.guru/design-patterns/flyweight',
      source: 'Refactoring.Guru',
      note: 'Intrinsic and extrinsic state, the factory, and the RAM versus CPU trade-off, with diagrams.',
    },
    {
      title: 'Class Integer (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#valueOf(int)',
      source: 'Oracle JDK 21 API documentation',
      note: 'The valueOf method and its guaranteed cache of values from -128 to 127.',
    },
    {
      title: 'Chapter 5. Conversions and Contexts (5.1.7 Boxing Conversion)',
      url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html#jls-5.1.7',
      source: 'The Java Language Specification, Java SE 21',
      note: 'The rule that boxing small constant values always gives the same object.',
    },
    {
      title: 'Class String (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#intern()',
      source: 'Oracle JDK 21 API documentation',
      note: 'How the string pool works, and that every string literal is interned.',
    },
  ],
});
