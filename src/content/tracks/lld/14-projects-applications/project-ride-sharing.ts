import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the domain classes ---------- */

const cServiceApi: DiagramNode = {
  id: 'service-api',
  label: 'RideService',
  kind: 'class',
  x: 400,
  y: 100,
  members: [
    '+ requestRide(rider, pickup, dropoff): Trip',
    '+ startTrip(tripId: String): void',
    '+ endTrip(tripId: String): void',
    '+ cancelTrip(tripId: String): void',
  ],
  info: '**RideService** as the rider and driver apps see it: four calls that follow a trip from booking to drop-off.',
};

const cService: DiagramNode = {
  id: 'service',
  label: 'RideService',
  kind: 'class',
  x: 400,
  y: 100,
  hidden: true,
  members: [
    '- drivers: Map<String, Driver>',
    '- trips: Map<String, Trip>',
    '---',
    '+ requestRide(rider, pickup, dropoff): Trip',
    '+ startTrip(tripId: String): void',
    '+ endTrip(tripId: String): void',
    '+ cancelTrip(tripId: String): void',
  ],
  info: '**RideService**: the one entry point, a Facade. It keeps the drivers and trips, and coordinates matching, pricing and notifications without doing any of them itself.',
};

const cRider: DiagramNode = {
  id: 'rider',
  label: 'Rider',
  kind: 'class',
  x: 100,
  y: 100,
  hidden: true,
  members: ['- id: String', '- name: String'],
  info: '**Rider**: the person who books, kept as a small immutable record. The id is what identifies them.',
};

const cTrip: DiagramNode = {
  id: 'trip',
  label: 'Trip',
  kind: 'class',
  x: 250,
  y: 390,
  hidden: true,
  members: [
    '- rider: Rider',
    '- pickup: Location',
    '- dropoff: Location',
    '- driver: Driver',
    '- status: TripStatus',
    '- surgePercent: int',
    '- farePaise: long',
    '---',
    '+ distanceKm(): double',
    '+ assign(driver: Driver): void',
    '+ start(nowMs: long): void',
    '+ complete(nowMs, pricing): void',
    '+ cancel(): void',
  ],
  info: '**Trip**: one ride from pickup to drop-off. It owns its status and refuses any move its lifecycle doesn’t allow. It also works out its own fare, because it holds the distance, the times and the surge.',
};

const cDriver: DiagramNode = {
  id: 'driver',
  label: 'Driver',
  kind: 'class',
  x: 590,
  y: 390,
  hidden: true,
  members: [
    '- name: String',
    '- location: Location',
    '- available: AtomicBoolean',
    '---',
    '+ tryAssign(): boolean',
    '+ release(): void',
    '+ moveTo(location: Location): void',
  ],
  info: '**Driver**: a driver who is logged in, with a position that the phone updates and a flag that says whether they’re free.',
};

const cLocation: DiagramNode = {
  id: 'location',
  label: 'Location',
  kind: 'class',
  stereotype: 'record',
  x: 690,
  y: 100,
  hidden: true,
  members: ['- xKm: double', '- yKm: double', '---', '+ distanceTo(other): double'],
  info: '**Location**: a point on the city map, in kilometers. It never changes and is compared by value, so it’s a record.',
};

/* ---------- Diagram 2: the plug-in points ---------- */

const pService: DiagramNode = {
  id: 'service',
  label: 'RideService',
  kind: 'class',
  x: 400,
  y: 80,
  members: ['- matching: MatchingStrategy', '- pricing: PricingStrategy', '- surge: ToIntFunction<Location>', '- listeners: List<TripListener>'],
  info: '**RideService** holds four things it didn’t create: how to match, how to price, how much surge applies at a pickup point, and who to tell.',
};

const pMatching: DiagramNode = {
  id: 'matching',
  label: 'MatchingStrategy',
  kind: 'class',
  stereotype: 'interface',
  x: 145,
  y: 260,
  hidden: true,
  members: ['+ rank(pickup, drivers): List<Driver>'],
  info: '**MatchingStrategy**: returns the drivers worth asking for a pickup, best first. Nearest, highest rated, or fastest to arrive are all just implementations.',
};

const pNearest: DiagramNode = {
  id: 'nearest',
  label: 'NearestDriverStrategy',
  kind: 'class',
  x: 145,
  y: 430,
  hidden: true,
  members: ['- maxDistanceKm: double'],
  info: '**NearestDriverStrategy**: free drivers within a radius, closest first.',
};

const pPricing: DiagramNode = {
  id: 'pricing',
  label: 'PricingStrategy',
  kind: 'class',
  stereotype: 'interface',
  x: 420,
  y: 260,
  hidden: true,
  members: ['+ farePaise(km, minutes): long'],
  info: '**PricingStrategy**: turns a distance and a duration into a fare in paise.',
};

const pStandard: DiagramNode = {
  id: 'standard',
  label: 'StandardPricing',
  kind: 'class',
  x: 345,
  y: 430,
  hidden: true,
  members: ['- basePaise: long', '- perKmPaise: long', '- perMinutePaise: long', '- minimumPaise: long'],
  info: '**StandardPricing**: the fare chart. A base fare, a rate per kilometer, a rate per minute and a minimum fare.',
};

const pSurge: DiagramNode = {
  id: 'surge',
  label: 'SurgePricing',
  kind: 'class',
  x: 545,
  y: 430,
  hidden: true,
  members: ['- inner: PricingStrategy', '- percent: int'],
  info: '**SurgePricing**: a Decorator. It’s a `PricingStrategy` and it wraps one, asking the inner strategy for the normal fare and scaling it.',
};

const pListener: DiagramNode = {
  id: 'listener',
  label: 'TripListener',
  kind: 'class',
  stereotype: 'interface',
  x: 670,
  y: 260,
  hidden: true,
  members: ['+ onTripUpdated(trip: Trip): void'],
  info: '**TripListener**: anything that wants to hear when a trip changes, such as the rider’s app or the driver earnings report.',
};

const pRiderApp: DiagramNode = {
  id: 'riderapp',
  label: 'RiderApp',
  kind: 'class',
  x: 720,
  y: 430,
  hidden: true,
  members: [],
  info: '**RiderApp**: shows a message on the rider’s phone for each change.',
};

/* ---------- Diagram 3: the trip lifecycle ---------- */

const sReq: DiagramNode = {
  id: 'req',
  label: 'REQUESTED',
  kind: 'generic',
  x: 95,
  y: 110,
  w: 150,
  info: 'The rider has tapped Book. The trip exists, but no driver has been claimed yet.',
};

const sAsg: DiagramNode = {
  id: 'asg',
  label: 'DRIVER_ASSIGNED',
  kind: 'generic',
  x: 370,
  y: 110,
  w: 180,
  info: 'A driver has been claimed and is driving to the pickup point.',
};

const sProg: DiagramNode = {
  id: 'prog',
  label: 'IN_PROGRESS',
  kind: 'generic',
  x: 650,
  y: 110,
  w: 160,
  info: 'The rider is in the cab. The clock for the per-minute fare is running.',
};

const sDone: DiagramNode = {
  id: 'done',
  label: 'COMPLETED',
  kind: 'generic',
  x: 650,
  y: 300,
  w: 150,
  info: 'The rider has been dropped off and the fare is fixed. A final state: nothing can follow it.',
};

const sCan: DiagramNode = {
  id: 'can',
  label: 'CANCELLED',
  kind: 'generic',
  x: 300,
  y: 300,
  w: 150,
  info: 'The trip ended before pickup: the rider cancelled, or no driver was free. Also a final state.',
};

/* ---------- Diagram 4: requestRide at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'rider app API',
  kind: 'generic',
  x: 90,
  y: 210,
  w: 150,
  info: 'The server code that receives Meera’s booking from her phone and calls the ride service.',
};

const rService: DiagramNode = {
  id: 'service',
  label: 'service: RideService',
  kind: 'object',
  x: 330,
  y: 210,
  w: 200,
  info: 'The ride service, wired up with nearest-driver matching, the standard fare chart and the rider app as a listener.',
};

const rMatching: DiagramNode = {
  id: 'matching',
  label: 'matching: NearestDriverStrategy',
  kind: 'object',
  x: 330,
  y: 70,
  w: 280,
  info: 'Nearest-driver matching with a 3 km radius.',
};

const rTrip: DiagramNode = {
  id: 'trip',
  label: 'trip: Trip',
  kind: 'object',
  x: 330,
  y: 360,
  w: 150,
  hidden: true,
  info: 'Meera’s trip, from her home to the railway station.',
};

const rRavi: DiagramNode = {
  id: 'ravi',
  label: 'ravi: Driver',
  kind: 'object',
  x: 640,
  y: 120,
  w: 170,
  info: 'Ravi, free, 0.6 km from Meera’s home.',
};

const rImran: DiagramNode = {
  id: 'imran',
  label: 'imran: Driver',
  kind: 'object',
  x: 640,
  y: 230,
  w: 170,
  info: 'Imran, free, 0.9 km away: the second choice.',
};

const rApp: DiagramNode = {
  id: 'app',
  label: 'riderApp: RiderApp',
  kind: 'object',
  x: 640,
  y: 350,
  w: 190,
  info: 'The listener that puts messages on Meera’s phone.',
};

/* ---------- Diagram 5: endTrip with surge ---------- */

const eCode: DiagramNode = { ...rCode, sublabel: 'driver app API', y: 220, info: 'The server code that receives Fatima’s tap on End and calls the ride service.' };
const eService: DiagramNode = { ...rService, x: 320, y: 220, info: 'The ride service. It holds the plain fare chart and wraps it in surge only for trips booked with surge.' };
const eTrip: DiagramNode = {
  id: 'trip',
  label: 'trip: Trip',
  kind: 'object',
  x: 320,
  y: 380,
  w: 150,
  info: 'Joseph’s trip-2, from the stadium to his home: 5 km, booked at 150% surge, started 18 minutes ago.',
};
const eSurge: DiagramNode = {
  id: 'surge',
  label: 'surge: SurgePricing',
  kind: 'object',
  x: 600,
  y: 270,
  w: 210,
  hidden: true,
  info: 'A `SurgePricing` made for this one trip. It wraps the fare chart and scales whatever the chart says by 150%.',
};
const eChart: DiagramNode = {
  id: 'chart',
  label: 'chart: StandardPricing',
  kind: 'object',
  x: 600,
  y: 390,
  w: 230,
  info: 'The fare chart: ₹50 base, ₹14 per km, ₹2 per minute, at least ₹80. Every trip uses it.',
};
const eFatima: DiagramNode = {
  id: 'fatima',
  label: 'fatima: Driver',
  kind: 'object',
  x: 600,
  y: 150,
  w: 170,
  info: 'Fatima, Joseph’s driver. She is busy until the trip ends.',
};
const eApp: DiagramNode = { ...rApp, x: 600, y: 50, info: 'The listener that puts messages on Joseph’s phone.' };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Meera’s train leaves at 7:30. At 6:45 she stands at her gate and taps Book on a cab app. Two drivers are close: Ravi, 600 meters away, and Imran, 900 meters away. In the same second, her neighbor Kabir books a cab to the same station.\n\nBoth requests look for the nearest driver, and both find Ravi. If the app sends Ravi to both, one person waits at the gate for a cab that never comes, and misses a train.',
    },
    {
      kind: 'text',
      text: 'A ride-sharing service needs almost every idea you’ve met: strategies, a decorator, observers, a state machine, a facade, dependency injection and compare-and-set. The point isn’t to use many patterns. Each one here fixes a specific pain, and we’ll feel each pain first, in the version that grows when nobody stops to design.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CabApp.java',
      caption: 'The problem: matching, pricing, status and messages, all in one class.',
      code: `import java.util.HashMap;
import java.util.Map;

public class CabApp {
    private final Map<String, double[]> driverPositions = new HashMap<>();
    private final Map<String, Boolean> driverFree = new HashMap<>();
    private final Map<String, String> tripStatus = new HashMap<>();

    public String book(String rider, double x, double y) {
        String best = null;
        double bestDistance = Double.MAX_VALUE;
        for (Map.Entry<String, double[]> e : driverPositions.entrySet()) {
            double d = Math.hypot(e.getValue()[0] - x, e.getValue()[1] - y);
            if (driverFree.get(e.getKey()) && d < bestDistance) {
                best = e.getKey();
                bestDistance = d;
            }
        }
        if (best == null) {
            return null;
        }
        driverFree.put(best, false);
        tripStatus.put(rider, "ASSIGNED");
        System.out.println("SMS to " + rider + ": " + best + " is on the way");
        return best;
    }

    public long finish(String rider, double km, long minutes, boolean nearStadium) {
        tripStatus.put(rider, "DONE");
        long farePaise = 5000 + Math.round(km * 1400) + minutes * 200;
        if (nearStadium) {
            farePaise = farePaise * 3 / 2;
        }
        return farePaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cabApp.ts',
          code: `class CabApp {
  private readonly driverPositions = new Map<string, [number, number]>();
  private readonly driverFree = new Map<string, boolean>();
  private readonly tripStatus = new Map<string, string>();

  book(rider: string, x: number, y: number): string | null {
    let best: string | null = null;
    let bestDistance = Number.MAX_VALUE;
    for (const [name, [dx, dy]] of this.driverPositions) {
      const d = Math.hypot(dx - x, dy - y);
      if (this.driverFree.get(name) && d < bestDistance) {
        best = name;
        bestDistance = d;
      }
    }
    if (best === null) {
      return null;
    }
    this.driverFree.set(best, false);
    this.tripStatus.set(rider, 'ASSIGNED');
    console.log(\`SMS to \${rider}: \${best} is on the way\`);
    return best;
  }

  finish(rider: string, km: number, minutes: number, nearStadium: boolean): number {
    this.tripStatus.set(rider, 'DONE');
    let farePaise = 5000 + Math.round(km * 1400) + minutes * 200;
    if (nearStadium) {
      farePaise = Math.floor((farePaise * 3) / 2);
    }
    return farePaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'It works for a demo. Then the requests start, and every one lands in this class.',
    },
    {
      kind: 'table',
      columns: ['What happens next', 'Why it hurts here'],
      rows: [
        ['"Prefer the driver who arrives soonest."', 'The matching rule is welded into `book`; changing it means retesting the booking code.'],
        ['"Add night charges, airport fees and a minimum fare."', 'Each rule becomes another `if` in `finish`, next to the surge `if`.'],
        ['"A trip was marked DONE but never started."', 'Status is a free string. Nothing stops `finish` before pickup, and a typo like `"ASIGNED"` compiles.'],
        ['"Send a push notification too, and update earnings."', 'The SMS is hard-coded inside `book`.'],
        ['Meera and Kabir book at the same second.', 'Both loops read `driverFree` as true for Ravi before either writes `false`.'],
      ],
    },
    {
      kind: 'text',
      text: 'Five pains, five well-known cures: [Strategy](lesson:strategy) for swappable rules, [Decorator](lesson:decorator) for fare add-ons, a state machine ([State diagrams](lesson:state-diagrams)) for the status, [Observer](lesson:observer) for screens, and compare-and-set ([Designing thread-safe classes](lesson:thread-safe-design)) for claiming a driver.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The prepaid taxi counter',
      text: 'Picture the prepaid taxi counter outside a busy railway station. You tell the clerk where you’re going. The clerk follows a rule for which car goes next, reads the fare off a chart, and hands you a slip. At night a sign says fares are one and a half times the chart. Your slip moves from issued, to on the way, to done. And the clerk never gives one car to two passengers.',
    },
    {
      kind: 'table',
      columns: ['At the counter', 'In our design'],
      rows: [
        ['The clerk you talk to', '`RideService`, the one entry point (Facade)'],
        ['The rule for which car goes next', '`MatchingStrategy` (Strategy)'],
        ['The fare chart on the wall', '`StandardPricing`, a `PricingStrategy`'],
        ['The night-charges sign on top of the chart', '`SurgePricing` wrapping the chart (Decorator)'],
        ['The slip and its stages', '`Trip` and its `TripStatus` (state machine)'],
        ['The clerk calling out your car number', '`TripListener` (Observer)'],
        ['One car, one passenger', '`Driver.tryAssign()` (compare-and-set)'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Matching', meaning: 'Choosing which driver to send to a rider. Also called dispatch.' },
        { term: 'Surge pricing', meaning: 'Charging more than the normal fare where demand is high and few drivers are free.' },
        { term: 'Trip lifecycle', meaning: 'The states a trip moves through, and the moves allowed between them.' },
        { term: 'Claiming a driver', meaning: 'Marking a driver busy in one atomic step, so two trips can never get the same driver.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'list',
      items: [
        '**Book and match.** A rider asks for a cab between two points; the service sends a free driver near the pickup, or says clearly that nobody is free.',
        '**Follow the trip.** Requested, driver assigned, in progress, completed. It can be cancelled before pickup, and illegal moves are refused.',
        '**Price the trip.** A base fare plus a rate per kilometer and per minute, with a minimum, in whole rupees. Surge at busy pickup points is fixed at booking.',
        '**Keep people informed.** The rider’s app hears about every change; other parts, such as an earnings report, can listen too.',
        '**Never double-book a driver**, even when requests arrive at the same moment.',
      ],
    },
    {
      kind: 'list',
      items: [
        '**Out of scope** for the core: payments, real road distances, drivers accepting or declining, ratings, shared and scheduled rides (section 8 shows where some plug in).',
        '**Clarifying questions** worth asking: How far away may a driver be? Nearest by distance or by time to arrive? Upfront or metered fare? When is surge locked in? Can a rider cancel after pickup? No driver free: wait, or fail at once?',
      ],
    },
    {
      kind: 'text',
      text: 'Answers for this lesson: drivers within 3 km, nearest first. The fare is metered, with surge locked in at booking. Riders cancel only before pickup, and if no driver is free, the trip is cancelled at once.\n\nOne simplification: positions are points on a flat city map in kilometers, and distance is a straight line. Road distance would change how distance is computed, not the design.',
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'table',
      columns: ['Entity', 'Responsibility'],
      rows: [
        ['`Location`, `Rider`', 'A point on the map (a value object); who is booking.'],
        ['`Driver`', 'Position and whether they’re free. Claims itself atomically.'],
        ['`Trip`, `TripStatus`', 'One ride and its five states. Refuses illegal moves; works out its own fare.'],
        ['`MatchingStrategy`', 'Ranks drivers for a pickup point, best first.'],
        ['`PricingStrategy`, `StandardPricing`, `SurgePricing`', 'The fare chart, and surge wrapped around it.'],
        ['`TripListener`, `RiderApp`', 'Hear about each change to a trip.'],
        ['`RideService`', 'The entry point. Coordinates the others and does none of their jobs.'],
      ],
    },
    {
      kind: 'text',
      text: '`RideService` never measures distance, computes a fare or prints a message. Each job lives with the class that has its data, the idea called information expert in [From requirements to classes](lesson:from-requirements-to-classes).',
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'text',
      text: 'Two diagrams: first the things a trip is made of, then the four places where behavior plugs in.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Riders, drivers and trips',
        width: 800,
        height: 520,
        nodes: [cServiceApi, cService, cRider, cTrip, cDriver, cLocation],
        edges: [
          { id: 't-l', from: 'trip', to: 'location', relation: 'association', hidden: true },
          { id: 'd-l', from: 'driver', to: 'location', relation: 'association', hidden: true },
          { id: 's-t', from: 'service', to: 'trip', relation: 'composition', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 't-r', from: 'trip', to: 'rider', relation: 'association', toLabel: '1', hidden: true },
          { id: 's-d', from: 'service', to: 'driver', relation: 'aggregation', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 't-d', from: 'trip', to: 'driver', relation: 'association', toLabel: '0..1', hidden: true },
        ],
        steps: [
          {
            title: 'What the apps call',
            caption: 'The rider app books and cancels. The driver app starts and ends trips. All four calls go to one class, `RideService`, the clerk at the counter.',
            focus: ['service-api'],
          },
          {
            title: 'Trips belong to the service',
            caption: 'The service creates every trip and keeps it in a map. The filled diamond is composition: a trip exists only inside the service that created it.',
            hide: ['service-api'],
            show: ['service', 'trip', 's-t'],
            focus: ['service', 'trip'],
            activeEdges: ['s-t'],
          },
          {
            title: 'A trip has one rider',
            caption: 'Each trip knows exactly one rider. The arrow points from the trip, which holds the reference, to the rider.',
            show: ['rider', 't-r'],
            focus: ['trip', 'rider'],
            activeEdges: ['t-r'],
          },
          {
            title: 'Drivers live on their own',
            caption: 'Drivers log in and out; they existed before this service knew them and outlive any trip. The hollow diamond is aggregation: the service holds drivers but doesn’t own their lives.',
            show: ['driver', 's-d'],
            focus: ['service', 'driver'],
            activeEdges: ['s-d'],
          },
          {
            title: 'At most one driver per trip',
            caption: 'A trip has no driver while the service is searching, and exactly one after. That’s the `0..1` at the driver end.',
            show: ['t-d'],
            focus: ['trip', 'driver'],
            activeEdges: ['t-d'],
          },
          {
            title: 'One car, one passenger',
            caption: '`tryAssign` flips `available` from true to false in one atomic step. Of two trips that try at the same moment, exactly one sees `true`.',
            focus: ['driver'],
            inspect: [{ label: 'tryAssign()', content: 'available.compareAndSet(true, false)\n\nfirst caller  -> true   (driver claimed)\nsecond caller -> false  (try the next driver)', language: 'text' }],
          },
          {
            title: 'The trip guards its lifecycle',
            caption: 'Each method on `Trip` is one move in its lifecycle. Its `status` is a `TripStatus`, the enum drawn as a state machine below. A move the lifecycle doesn’t allow, such as starting a cancelled trip, throws instead of corrupting the trip.',
            focus: ['trip'],
          },
          {
            title: 'Places are values',
            caption: 'A `Location` is a point on the map in kilometers, a small immutable record. A driver has one, and a trip has two: pickup and drop-off. `distanceTo` is the straight-line distance, which is how the trip works out its own kilometers.',
            show: ['location', 't-l', 'd-l'],
            focus: ['location', 'trip', 'driver'],
            activeEdges: ['t-l', 'd-l'],
          },
          {
            title: 'The whole domain',
            caption: 'The service holds trips and drivers, and each object keeps its own rule: the driver its atomic claim, the trip its lifecycle and fare. Nothing here knows how matching, pricing or notifications work.',
            focus: ['service', 'rider', 'trip', 'driver', 'location'],
            activeEdges: ['s-t', 't-r', 's-d', 't-d', 't-l', 'd-l'],
          },
        ],
      },
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Four plug-in points',
        width: 800,
        height: 520,
        nodes: [pService, pMatching, pNearest, pPricing, pStandard, pSurge, pListener, pRiderApp],
        edges: [
          { id: 's-m', from: 'service', to: 'matching', relation: 'association', hidden: true },
          { id: 'n-m', from: 'nearest', to: 'matching', relation: 'implements', hidden: true },
          { id: 's-p', from: 'service', to: 'pricing', relation: 'association', hidden: true },
          { id: 'st-p', from: 'standard', to: 'pricing', relation: 'implements', hidden: true },
          { id: 'su-p', from: 'surge', to: 'pricing', relation: 'implements', hidden: true },
          { id: 'su-in', from: 'surge', to: 'pricing', relation: 'association', toLabel: '1', curve: 50, hidden: true },
          { id: 's-l', from: 'service', to: 'listener', relation: 'association', toLabel: '0..*', hidden: true },
          { id: 'r-l', from: 'riderapp', to: 'listener', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'Four things the service is given',
            caption: 'The service holds a matching rule, a fare chart, a surge function and a list of listeners. It created none of them. Whoever builds the service passes them in, as in [Dependency inversion](lesson:dependency-inversion).',
            focus: ['service'],
          },
          {
            title: 'Who gets the ride',
            caption: '`MatchingStrategy` has one method: rank the drivers for a pickup point, best first. The service only knows this interface.',
            show: ['matching', 's-m'],
            focus: ['service', 'matching'],
            activeEdges: ['s-m'],
          },
          {
            title: 'Nearest first',
            caption: '`NearestDriverStrategy` keeps free drivers within its radius and sorts them by distance. "Soonest to arrive" would be another class beside it, and the service wouldn’t change.',
            show: ['nearest', 'n-m'],
            focus: ['nearest', 'matching'],
            activeEdges: ['n-m'],
          },
          {
            title: 'The fare chart',
            caption: '`PricingStrategy` turns kilometers and minutes into paise. `StandardPricing` is the chart: base fare, per-kilometer and per-minute rates, and a minimum.',
            show: ['pricing', 'standard', 's-p', 'st-p'],
            focus: ['service', 'pricing', 'standard'],
            activeEdges: ['s-p', 'st-p'],
          },
          {
            title: 'Surge wraps the chart',
            caption: '`SurgePricing` is a `PricingStrategy`, and it also holds one. It asks the inner strategy for the normal fare and scales it. That double link, "is one and has one", is the shape of the Decorator.',
            show: ['surge', 'su-p', 'su-in'],
            focus: ['surge', 'pricing'],
            activeEdges: ['su-p', 'su-in'],
          },
          {
            title: 'Who hears about it',
            caption: 'Every change to a trip goes to each `TripListener`. `RiderApp` is one. An earnings report or a support dashboard would be more, added without touching the service.',
            show: ['listener', 'riderapp', 's-l', 'r-l'],
            focus: ['service', 'listener', 'riderapp'],
            activeEdges: ['s-l', 'r-l'],
          },
          {
            title: 'Chosen in one place',
            caption: 'Which rule, which chart, which listeners: all of it is decided in `main`, the composition root. Changing the business means changing that wiring, not the service.',
            focus: ['service', 'nearest', 'standard', 'surge', 'riderapp'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flows' },
    {
      kind: 'text',
      text: 'First, the life of a trip. The status is an `enum`, and the enum itself knows which moves are allowed. This is the transition-table approach from [State diagrams](lesson:state-diagrams).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The trip lifecycle',
        width: 800,
        height: 380,
        nodes: [sReq, sAsg, sProg, sDone, sCan],
        edges: [
          { id: 'req-asg', from: 'req', to: 'asg', label: 'driver found' },
          { id: 'asg-prog', from: 'asg', to: 'prog', label: 'start' },
          { id: 'prog-done', from: 'prog', to: 'done', label: 'end' },
          { id: 'asg-can', from: 'asg', to: 'can', label: 'cancel' },
          { id: 'req-can', from: 'req', to: 'can', label: 'no driver' },
        ],
        steps: [
          {
            title: 'Meera taps Book',
            caption: 'Every trip starts as `REQUESTED`. The service creates it before it looks for a driver, so the rider app can show "Finding you a cab" straight away.',
            focus: ['req'],
            nodeState: { req: { tone: 'busy', badge: 'trip-1' } },
          },
          {
            title: 'A driver is claimed',
            caption: 'Ravi is claimed, and the trip moves to `DRIVER_ASSIGNED`. He starts driving to Meera’s gate.',
            focus: ['req', 'asg'],
            activeEdges: ['req-asg'],
            nodeState: { asg: { tone: 'busy', badge: 'trip-1' } },
          },
          {
            title: 'Pickup',
            caption: 'Meera gets in and Ravi taps Start. The trip records the time, because the per-minute fare counts from here.',
            focus: ['asg', 'prog'],
            activeEdges: ['asg-prog'],
            nodeState: { prog: { tone: 'busy', badge: 'trip-1' } },
          },
          {
            title: 'Drop-off',
            caption: 'At the station Ravi taps End. The trip computes its fare from 10 km and 25 minutes and moves to `COMPLETED`, a final state.',
            focus: ['prog', 'done'],
            activeEdges: ['prog-done'],
            nodeState: { done: { tone: 'ok', badge: '₹240' } },
            inspect: [{ label: 'Fare for trip-1', content: 'base          ₹50\n10.0 km x ₹14 ₹140\n25 min  x ₹2  ₹50\n              ----\n              ₹240', language: 'text' }],
          },
          {
            title: 'A cancel before pickup',
            caption: 'Priya books, Imran is assigned, and then her plans change. From `DRIVER_ASSIGNED` she may cancel. The service frees Imran for the next rider.',
            focus: ['asg', 'can'],
            activeEdges: ['asg-can'],
            nodeState: { can: { tone: 'warn', badge: 'trip-4' } },
          },
          {
            title: 'Nobody nearby',
            caption: 'Arjun books from the edge of the city, and no free driver is within 3 km. His trip goes straight from `REQUESTED` to `CANCELLED`, and his app says so.',
            focus: ['req', 'can'],
            activeEdges: ['req-can'],
            nodeState: { can: { tone: 'warn', badge: 'trip-3' } },
          },
          {
            title: 'Moves that don’t exist',
            caption: 'There’s no arrow out of `CANCELLED` or `COMPLETED`, and none from `IN_PROGRESS` back to `CANCELLED`. A buggy client that tries to start Priya’s cancelled trip gets an exception, and the trip stays as it was.',
            focus: ['can', 'prog'],
            nodeState: { can: { tone: 'error', badge: 'refused' } },
            inspect: [{ label: 'startTrip("trip-4")', content: 'IllegalStateException:\ntrip-4 cannot go from CANCELLED to IN_PROGRESS', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the most important call, `requestRide`, step by step. Meera is at home; Ravi is 0.6 km away and Imran 0.9 km.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'requestRide(meera, home, station)',
        width: 800,
        height: 420,
        nodes: [rCode, rService, rMatching, rTrip, rRavi, rImran, rApp],
        edges: [
          { id: 'c-s', from: 'code', to: 'service' },
          { id: 's-m', from: 'service', to: 'matching' },
          { id: 's-t', from: 'service', to: 'trip', hidden: true },
          { id: 's-r', from: 'service', to: 'ravi' },
          { id: 's-i', from: 'service', to: 'imran' },
          { id: 's-a', from: 'service', to: 'app' },
        ],
        steps: [
          {
            title: 'Meera taps Book',
            caption: 'Her phone sends the booking, and the server calls `requestRide` with her pickup and drop-off points.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'requestRide(…)' }],
            inspect: [{ label: 'Request', content: 'rider   = Meera\npickup  = (2.0, 3.0)   home\ndropoff = (8.0, 11.0)  railway station', language: 'text' }],
          },
          {
            title: 'A new trip',
            caption: 'The service asks the surge function about her pickup point, gets 100% (no surge), and creates `trip-1` in state `REQUESTED`. The surge is now locked into the trip.',
            show: ['trip', 's-t'],
            focus: ['service', 'trip'],
            activeEdges: ['s-t'],
            packets: [{ path: ['service', 'trip'], label: 'new Trip(…)', tone: 'data' }],
            inspect: [{ label: 'trip-1', content: 'status       = REQUESTED\nsurgePercent = 100\ndriver       = (none)', language: 'text' }],
          },
          {
            title: 'Tell the rider',
            caption: 'The service tells every listener that the trip changed. The rider app reads the status and shows a message.',
            focus: ['service', 'app'],
            activeEdges: ['s-a'],
            packets: [{ path: ['service', 'app'], label: 'onTripUpdated', tone: 'event' }],
            inspect: [{ label: 'Meera’s phone', content: 'Finding you a cab...', language: 'text' }],
          },
          {
            title: 'Rank the drivers',
            caption: 'The matching strategy keeps free drivers within 3 km and sorts them by distance.',
            focus: ['service', 'matching'],
            activeEdges: ['s-m'],
            packets: [
              { path: ['service', 'matching'], label: 'rank(home, …)' },
              { path: ['matching', 'service'], label: '[ravi, imran]', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Ranked', content: '1. Ravi   0.6 km\n2. Imran  0.9 km\n   Fatima 10.2 km   (outside 3 km)', language: 'text' }],
          },
          {
            title: 'Claim Ravi',
            caption: 'The ranking is only a list of candidates. Someone else may claim Ravi at any moment, so the service asks Ravi to claim himself, atomically.',
            focus: ['service', 'ravi'],
            activeEdges: ['s-r'],
            packets: [
              { path: ['service', 'ravi'], label: 'tryAssign()' },
              { path: ['ravi', 'service'], label: 'true', tone: 'response', delay: 1 },
            ],
            nodeState: { ravi: { tone: 'busy', badge: 'claimed' } },
          },
          {
            title: 'Assign him to the trip',
            caption: '`trip.assign(ravi)` checks that `REQUESTED` may move to `DRIVER_ASSIGNED`, stores Ravi and moves the trip on.',
            focus: ['service', 'trip'],
            activeEdges: ['s-t'],
            packets: [{ path: ['service', 'trip'], label: 'assign(ravi)' }],
            nodeState: { ravi: { tone: 'busy', badge: 'claimed' } },
            inspect: [{ label: 'trip-1', content: 'status       = DRIVER_ASSIGNED\nsurgePercent = 100\ndriver       = Ravi', language: 'text' }],
          },
          {
            title: 'Tell the rider again',
            caption: 'Another change, another notification. The app now reads the driver from the trip.',
            focus: ['service', 'app'],
            activeEdges: ['s-a'],
            packets: [{ path: ['service', 'app'], label: 'onTripUpdated', tone: 'event' }],
            inspect: [{ label: 'Meera’s phone', content: 'Ravi is on the way, 0.6 km away', language: 'text' }],
          },
          {
            title: 'Booked',
            caption: 'The service returns the trip, and Meera’s phone shows Ravi’s cab moving toward her gate.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['service', 'code'], label: 'trip-1', tone: 'response' }],
          },
          {
            title: 'Meanwhile, Kabir',
            caption: 'Back to the race. Kabir’s request ranked the same two drivers, but Meera’s claim won. His `tryAssign()` on Ravi returns `false`: Ravi is already taken.',
            focus: ['service', 'ravi'],
            activeEdges: ['s-r'],
            packets: [
              { path: ['service', 'ravi'], label: 'tryAssign()' },
              { path: ['ravi', 'service'], label: 'false', tone: 'error', delay: 1 },
            ],
            nodeState: { ravi: { tone: 'busy', badge: 'Meera’s cab' } },
          },
          {
            title: 'Next driver in the list',
            caption: 'So Kabir’s request moves to the next candidate. Imran is free, his claim succeeds, and Kabir gets Imran. Nobody is left waiting for a cab that was never coming.',
            focus: ['service', 'imran'],
            activeEdges: ['s-i'],
            packets: [
              { path: ['service', 'imran'], label: 'tryAssign()' },
              { path: ['imran', 'service'], label: 'true', tone: 'response', delay: 1 },
            ],
            nodeState: { ravi: { tone: 'busy', badge: 'Meera’s cab' }, imran: { tone: 'busy', badge: 'Kabir’s cab' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The other half of a ride is the end. Joseph booked at the stadium right after a match, so his trip locked in 150% surge. When Fatima taps End, watch the decorator wrap the fare chart for this one trip.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'endTrip("trip-2"): a fare with surge',
        width: 800,
        height: 440,
        nodes: [eCode, eService, eTrip, eSurge, eChart, eFatima, eApp],
        edges: [
          { id: 'c-s', from: 'code', to: 'service' },
          { id: 's-t', from: 'service', to: 'trip' },
          { id: 's-su', from: 'service', to: 'surge', hidden: true },
          { id: 't-su', from: 'trip', to: 'surge', hidden: true },
          { id: 'su-ch', from: 'surge', to: 'chart', hidden: true },
          { id: 's-f', from: 'service', to: 'fatima' },
          { id: 's-a', from: 'service', to: 'app' },
        ],
        steps: [
          {
            title: 'Fatima taps End',
            caption: 'Fatima drops Joseph near his home, 5 km from the stadium, and taps End. The driver app calls `endTrip("trip-2")`.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'endTrip(trip-2)' }],
            inspect: [{ label: 'trip-2', content: 'status       = IN_PROGRESS\nsurgePercent = 150\ndistance     = 5.0 km\ndriver       = Fatima', language: 'text' }],
          },
          {
            title: 'Wrap the chart for this trip',
            caption: 'The trip was booked at 150%, so the service wraps its fare chart: `new SurgePricing(pricing, 150)`. A trip booked without surge would get the chart itself.',
            show: ['surge', 's-su', 'su-ch'],
            focus: ['service', 'surge', 'chart'],
            activeEdges: ['s-su', 'su-ch'],
            packets: [{ path: ['service', 'surge'], label: 'new SurgePricing', tone: 'data' }],
          },
          {
            title: 'The trip completes itself',
            caption: 'The service passes the time and the pricing to use. The trip checks that `IN_PROGRESS` may move to `COMPLETED`, and counts 18 minutes since the start.',
            focus: ['service', 'trip'],
            activeEdges: ['s-t'],
            packets: [{ path: ['service', 'trip'], label: 'complete(...)' }],
          },
          {
            title: 'The trip asks for its fare',
            caption: 'The trip only knows it was handed a `PricingStrategy`. It asks for the fare for 5 km and 18 minutes.',
            show: ['t-su'],
            focus: ['trip', 'surge'],
            activeEdges: ['t-su'],
            packets: [{ path: ['trip', 'surge'], label: 'farePaise(5.0, 18)' }],
          },
          {
            title: 'Surge asks the chart',
            caption: '`SurgePricing` knows nothing about kilometers or minutes, so it asks the strategy inside it. The chart says ₹156.',
            focus: ['surge', 'chart'],
            activeEdges: ['su-ch'],
            packets: [
              { path: ['surge', 'chart'], label: 'farePaise(5.0, 18)' },
              { path: ['chart', 'surge'], label: '15600', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'StandardPricing', content: '5,000 + 5.0 x 1,400 + 18 x 200 = 15,600 paise\nrounded to whole rupees: ₹156', language: 'text' }],
          },
          {
            title: 'Scaled to ₹234',
            caption: 'Surge multiplies by 150% and rounds to whole rupees again. The trip stores ₹234 and moves to `COMPLETED`.',
            focus: ['trip', 'surge'],
            activeEdges: ['t-su'],
            nodeState: { trip: { tone: 'ok', badge: 'COMPLETED' } },
            packets: [{ path: ['surge', 'trip'], label: '23400', tone: 'response' }],
            inspect: [{ label: 'SurgePricing', content: 'round(15,600 x 150 / 10,000) x 100 = 23,400 paise\nfare = ₹234', language: 'text' }],
          },
          {
            title: 'Fatima is at the drop-off',
            caption: 'The service moves Fatima’s position to Joseph’s drop-off point, so the next matching starts from where she really is.',
            focus: ['service', 'fatima'],
            activeEdges: ['s-f'],
            nodeState: { trip: { tone: 'ok', badge: 'COMPLETED' } },
            packets: [{ path: ['service', 'fatima'], label: 'moveTo(dropoff)' }],
          },
          {
            title: 'Fatima is free again',
            caption: '`release` sets her back to available, so the next booking’s `tryAssign` can claim her.',
            focus: ['service', 'fatima'],
            activeEdges: ['s-f'],
            nodeState: { trip: { tone: 'ok', badge: 'COMPLETED' }, fatima: { tone: 'ok', badge: 'free' } },
            packets: [{ path: ['service', 'fatima'], label: 'release()' }],
          },
          {
            title: 'Joseph sees the fare',
            caption: 'The service tells every listener. The rider app shows the fare with the surge, and the earnings listener adds ₹234 to Fatima’s day. The chart never changed; surge was added around it for one trip.',
            focus: ['service', 'app'],
            activeEdges: ['s-a'],
            nodeState: { trip: { tone: 'ok', badge: 'COMPLETED' }, fatima: { tone: 'ok', badge: 'free' } },
            packets: [{ path: ['service', 'app'], label: 'onTripUpdated', tone: 'event' }],
            inspect: [{ label: 'Console', content: '[Joseph\'s phone] You have arrived. Fare ₹234, at 150%\n  of the usual fare\n[earnings] Fatima +₹234 for trip-2', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Code' },
    {
      kind: 'text',
      text: 'We build from the small pieces up. A `Location` is a point on the city map. Two locations with the same coordinates are the same place, so it’s a value object, and a Java record fits.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Location.java',
      caption: 'A point on the map, in kilometers.',
      code: `public record Location(double xKm, double yKm) {

    public double distanceTo(Location other) {
        return Math.hypot(xKm - other.xKm, yKm - other.yKm);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'location.ts',
          code: `class Location {
  readonly xKm: number;
  readonly yKm: number;

  constructor(xKm: number, yKm: number) {
    this.xKm = xKm;
    this.yKm = yKm;
  }

  distanceTo(other: Location): number {
    return Math.hypot(this.xKm - other.xKm, this.yKm - other.yKm);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Math.hypot` is the straight-line distance: from Meera’s home at (2, 3) to the station at (8, 11) it’s 10 km. Road distance would change this one method.\n\nA `Rider` is just who is booking.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Rider.java',
      caption: 'The person who books.',
      code: `public record Rider(String id, String name) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'rider.ts',
          code: `type Rider = {
  readonly id: string;
  readonly name: string;
};`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A `Driver` changes all the time: the phone sends a new position every few seconds, and the driver goes from free to busy and back. Two details matter.\n\n`tryAssign` uses `AtomicBoolean.compareAndSet(true, false)`, which sets the flag to `false` only if it’s still `true` and tells you whether it did, in one atomic step. That single line is the fix for Meera and Kabir. And the position is `volatile`, so a matching thread always sees the latest one the phone sent.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Driver.java',
      caption: 'A driver who can be claimed by exactly one trip at a time.',
      code: `import java.util.concurrent.atomic.AtomicBoolean;

public class Driver {
    private final String id;
    private final String name;
    private final AtomicBoolean available = new AtomicBoolean(true);
    private volatile Location location;

    public Driver(String id, String name, Location location) {
        this.id = id;
        this.name = name;
        this.location = location;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public Location getLocation() {
        return location;
    }

    public boolean isAvailable() {
        return available.get();
    }

    /** A position update from the driver's phone. */
    public void moveTo(Location location) {
        this.location = location;
    }

    /** Claims this driver. Of two trips that try at once, exactly one gets true. */
    public boolean tryAssign() {
        return available.compareAndSet(true, false);
    }

    public void release() {
        available.set(true);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'driver.ts',
          code: `class Driver {
  private readonly id: string;
  private readonly name: string;
  private available = true;
  private location: Location;

  constructor(id: string, name: string, location: Location) {
    this.id = id;
    this.name = name;
    this.location = location;
  }

  getId(): string {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  getLocation(): Location {
    return this.location;
  }

  isAvailable(): boolean {
    return this.available;
  }

  /** A position update from the driver's phone. */
  moveTo(location: Location): void {
    this.location = location;
  }

  /** Claims this driver. Of two trips that try, exactly one gets true. */
  tryAssign(): boolean {
    if (!this.available) {
      return false;
    }
    this.available = false;
    return true;
  }

  release(): void {
    this.available = true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`CabApp` read `driverFree` in one step and wrote it in another, leaving a gap for a second booking; `tryAssign` closes the gap. The TypeScript version can check and set in two lines, because JavaScript runs one piece of code at a time and nothing here `await`s.\n\nNext, the trip’s five states, with the allowed moves right next to them.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'TripStatus.java',
      caption: 'The lifecycle as an enum that knows its own transitions.',
      code: `public enum TripStatus {
    REQUESTED,
    DRIVER_ASSIGNED,
    IN_PROGRESS,
    COMPLETED,
    CANCELLED;

    public boolean canMoveTo(TripStatus next) {
        return switch (this) {
            case REQUESTED -> next == DRIVER_ASSIGNED || next == CANCELLED;
            case DRIVER_ASSIGNED -> next == IN_PROGRESS || next == CANCELLED;
            case IN_PROGRESS -> next == COMPLETED;
            case COMPLETED, CANCELLED -> false;
        };
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'tripStatus.ts',
          code: `type TripStatus = 'REQUESTED' | 'DRIVER_ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

function canMoveTo(from: TripStatus, next: TripStatus): boolean {
  switch (from) {
    case 'REQUESTED':
      return next === 'DRIVER_ASSIGNED' || next === 'CANCELLED';
    case 'DRIVER_ASSIGNED':
      return next === 'IN_PROGRESS' || next === 'CANCELLED';
    case 'IN_PROGRESS':
      return next === 'COMPLETED';
    case 'COMPLETED':
    case 'CANCELLED':
      return false;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The whole lifecycle diagram fits in one `switch`. The Java compiler checks that every state has a case, so a sixth state without decided moves won’t compile.\n\nWhy not the [State](lesson:state) pattern, with a class per status? Because a trip behaves almost the same in every state; only the next allowed move changes, and a table says that more clearly than five classes.\n\nBefore the trip itself, the fare. A `PricingStrategy` answers one question.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PricingStrategy.java',
      caption: 'Distance and duration in, fare out.',
      code: `public interface PricingStrategy {
    /** The fare in paise for a trip of this distance and duration. */
    long farePaise(double distanceKm, long minutes);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'pricingStrategy.ts',
          code: `interface PricingStrategy {
  /** The fare in paise for a trip of this distance and duration. */
  farePaise(distanceKm: number, minutes: number): number;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`StandardPricing` is the fare chart. The distance is a measurement with decimals, so the sum is worked out once as a decimal and then rounded to whole rupees, which is what riders pay. The result is stored as whole paise.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'StandardPricing.java',
      caption: 'Base fare, per kilometer, per minute, and a minimum.',
      code: `public class StandardPricing implements PricingStrategy {
    private final long basePaise;
    private final long perKmPaise;
    private final long perMinutePaise;
    private final long minimumPaise;

    public StandardPricing(long basePaise, long perKmPaise, long perMinutePaise, long minimumPaise) {
        this.basePaise = basePaise;
        this.perKmPaise = perKmPaise;
        this.perMinutePaise = perMinutePaise;
        this.minimumPaise = minimumPaise;
    }

    @Override
    public long farePaise(double distanceKm, long minutes) {
        double paise = basePaise + distanceKm * perKmPaise + minutes * perMinutePaise;
        long rupees = Math.round(paise / 100); // riders pay whole rupees
        return Math.max(minimumPaise, rupees * 100);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'standardPricing.ts',
          code: `class StandardPricing implements PricingStrategy {
  private readonly basePaise: number;
  private readonly perKmPaise: number;
  private readonly perMinutePaise: number;
  private readonly minimumPaise: number;

  constructor(basePaise: number, perKmPaise: number, perMinutePaise: number, minimumPaise: number) {
    this.basePaise = basePaise;
    this.perKmPaise = perKmPaise;
    this.perMinutePaise = perMinutePaise;
    this.minimumPaise = minimumPaise;
  }

  farePaise(distanceKm: number, minutes: number): number {
    const paise = this.basePaise + distanceKm * this.perKmPaise + minutes * this.perMinutePaise;
    const rupees = Math.round(paise / 100); // riders pay whole rupees
    return Math.max(this.minimumPaise, rupees * 100);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'With ₹50 base, ₹14 per km, ₹2 per minute and an ₹80 minimum, Meera’s 10 km, 25-minute ride costs 5,000 + 14,000 + 5,000 paise: ₹240. A 1 km hop of 4 minutes comes to ₹72, so the minimum lifts it to ₹80.\n\nNow surge. We could add an `if` to `StandardPricing`, but surge isn’t part of the chart. It’s a rule *on top of* whatever the chart says, like the night-charges sign at the taxi counter, so it wraps another `PricingStrategy`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SurgePricing.java',
      caption: 'A decorator: is a PricingStrategy, and holds one.',
      code: `public class SurgePricing implements PricingStrategy {
    private final PricingStrategy inner;
    private final int percent; // 150 means one and a half times the normal fare

    public SurgePricing(PricingStrategy inner, int percent) {
        if (percent < 100) {
            throw new IllegalArgumentException("surge cannot lower a fare: " + percent + "%");
        }
        this.inner = inner;
        this.percent = percent;
    }

    @Override
    public long farePaise(double distanceKm, long minutes) {
        long normal = inner.farePaise(distanceKm, minutes);
        return Math.round(normal * percent / 10_000.0) * 100; // whole rupees again
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'surgePricing.ts',
          code: `class SurgePricing implements PricingStrategy {
  private readonly inner: PricingStrategy;
  private readonly percent: number; // 150 means one and a half times the normal fare

  constructor(inner: PricingStrategy, percent: number) {
    if (percent < 100) {
      throw new RangeError(\`surge cannot lower a fare: \${percent}%\`);
    }
    this.inner = inner;
    this.percent = percent;
  }

  farePaise(distanceKm: number, minutes: number): number {
    const normal = this.inner.farePaise(distanceKm, minutes);
    return Math.round((normal * this.percent) / 10_000) * 100; // whole rupees again
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`SurgePricing` knows nothing about kilometers or minutes. It asks the strategy inside it for the normal fare, then multiplies: at 150%, ₹156 becomes ₹234. Because it wraps *any* `PricingStrategy`, an airport fee could be another wrapper, and `new AirportFee(new SurgePricing(chart, 150))` would apply both.\n\nNow the `Trip`. Every public method is one move in the lifecycle, and each starts by asking the status whether that move is allowed.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Trip.java',
      caption: 'One ride. It refuses illegal moves and works out its own fare.',
      code: `import java.util.Optional;

public class Trip {
    private final String id;
    private final Rider rider;
    private final Location pickup;
    private final Location dropoff;
    private final int surgePercent;
    private TripStatus status = TripStatus.REQUESTED;
    private Driver driver; // null until a driver is claimed
    private long startedAtMs;
    private long minutes;
    private long farePaise;

    public Trip(String id, Rider rider, Location pickup, Location dropoff, int surgePercent) {
        this.id = id;
        this.rider = rider;
        this.pickup = pickup;
        this.dropoff = dropoff;
        this.surgePercent = surgePercent;
    }

    public String getId() {
        return id;
    }

    public Rider getRider() {
        return rider;
    }

    public Location getPickup() {
        return pickup;
    }

    public Location getDropoff() {
        return dropoff;
    }

    public int getSurgePercent() {
        return surgePercent;
    }

    public double distanceKm() {
        return pickup.distanceTo(dropoff);
    }

    public synchronized TripStatus getStatus() {
        return status;
    }

    public synchronized Optional<Driver> getDriver() {
        return Optional.ofNullable(driver);
    }

    public synchronized long getMinutes() {
        return minutes;
    }

    public synchronized long getFarePaise() {
        return farePaise;
    }

    public synchronized void assign(Driver driver) {
        requireCanMoveTo(TripStatus.DRIVER_ASSIGNED);
        this.driver = driver;
        status = TripStatus.DRIVER_ASSIGNED;
    }

    public synchronized void start(long nowMs) {
        requireCanMoveTo(TripStatus.IN_PROGRESS);
        startedAtMs = nowMs;
        status = TripStatus.IN_PROGRESS;
    }

    public synchronized void complete(long nowMs, PricingStrategy pricing) {
        requireCanMoveTo(TripStatus.COMPLETED);
        minutes = (nowMs - startedAtMs) / 60_000;
        farePaise = pricing.farePaise(distanceKm(), minutes);
        status = TripStatus.COMPLETED;
    }

    public synchronized void cancel() {
        requireCanMoveTo(TripStatus.CANCELLED);
        status = TripStatus.CANCELLED;
    }

    private void requireCanMoveTo(TripStatus next) {
        if (!status.canMoveTo(next)) {
            throw new IllegalStateException(id + " cannot go from " + status + " to " + next);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'trip.ts',
          code: `class Trip {
  private readonly id: string;
  private readonly rider: Rider;
  private readonly pickup: Location;
  private readonly dropoff: Location;
  private readonly surgePercent: number;
  private status: TripStatus = 'REQUESTED';
  private driver: Driver | null = null;
  private startedAtMs = 0;
  private minutes = 0;
  private farePaise = 0;

  constructor(id: string, rider: Rider, pickup: Location, dropoff: Location, surgePercent: number) {
    this.id = id;
    this.rider = rider;
    this.pickup = pickup;
    this.dropoff = dropoff;
    this.surgePercent = surgePercent;
  }

  getId(): string {
    return this.id;
  }

  getRider(): Rider {
    return this.rider;
  }

  getPickup(): Location {
    return this.pickup;
  }

  getDropoff(): Location {
    return this.dropoff;
  }

  getSurgePercent(): number {
    return this.surgePercent;
  }

  distanceKm(): number {
    return this.pickup.distanceTo(this.dropoff);
  }

  getStatus(): TripStatus {
    return this.status;
  }

  getDriver(): Driver | null {
    return this.driver;
  }

  getMinutes(): number {
    return this.minutes;
  }

  getFarePaise(): number {
    return this.farePaise;
  }

  assign(driver: Driver): void {
    this.requireCanMoveTo('DRIVER_ASSIGNED');
    this.driver = driver;
    this.status = 'DRIVER_ASSIGNED';
  }

  start(nowMs: number): void {
    this.requireCanMoveTo('IN_PROGRESS');
    this.startedAtMs = nowMs;
    this.status = 'IN_PROGRESS';
  }

  complete(nowMs: number, pricing: PricingStrategy): void {
    this.requireCanMoveTo('COMPLETED');
    this.minutes = Math.floor((nowMs - this.startedAtMs) / 60_000);
    this.farePaise = pricing.farePaise(this.distanceKm(), this.minutes);
    this.status = 'COMPLETED';
  }

  cancel(): void {
    this.requireCanMoveTo('CANCELLED');
    this.status = 'CANCELLED';
  }

  private requireCanMoveTo(next: TripStatus): void {
    if (!canMoveTo(this.status, next)) {
      throw new Error(\`\${this.id} cannot go from \${this.status} to \${next}\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'There’s no `setStatus`, only moves, and each checks the lifecycle first. The moves are `synchronized` in Java: if Priya taps Cancel as Imran taps Start, one call finishes before the other begins, and the loser gets a clear exception.\n\nThe trip also computes its own fare, because it holds the distance and the start time. The caller only says *which* pricing to use.\n\nNext, the listeners. A `TripListener` is told "this trip changed" and reads what it needs from the trip: the *pull* style from [Observer](lesson:observer). With one method, it’s a functional interface, so a lambda can implement it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'TripListener.java',
      caption: 'Anything that wants to hear about trip changes.',
      code: `@FunctionalInterface
public interface TripListener {
    void onTripUpdated(Trip trip);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'tripListener.ts',
          code: `interface TripListener {
  onTripUpdated(trip: Trip): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`RiderApp` turns each status into the message a rider sees. In a real app it would send a push notification; here it prints.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RiderApp.java',
      caption: 'One listener: the rider’s phone.',
      code: `import java.util.Locale;

public class RiderApp implements TripListener {

    @Override
    public void onTripUpdated(Trip trip) {
        System.out.println("[" + trip.getRider().name() + "'s phone] " + messageFor(trip));
    }

    private String messageFor(Trip trip) {
        return switch (trip.getStatus()) {
            case REQUESTED -> "Finding you a cab...";
            case DRIVER_ASSIGNED -> {
                Driver driver = trip.getDriver().orElseThrow();
                double away = driver.getLocation().distanceTo(trip.getPickup());
                yield driver.getName() + " is on the way, " + String.format(Locale.ROOT, "%.1f", away) + " km away";
            }
            case IN_PROGRESS -> "Trip started. Have a safe ride";
            case COMPLETED -> "You have arrived. Fare ₹" + trip.getFarePaise() / 100 + surgeNote(trip);
            case CANCELLED -> trip.getDriver().isPresent() ? "Trip cancelled" : "No cabs nearby right now";
        };
    }

    private String surgeNote(Trip trip) {
        return trip.getSurgePercent() > 100 ? ", at " + trip.getSurgePercent() + "% of the usual fare" : "";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'riderApp.ts',
          code: `class RiderApp implements TripListener {
  onTripUpdated(trip: Trip): void {
    console.log(\`[\${trip.getRider().name}'s phone] \${this.messageFor(trip)}\`);
  }

  private messageFor(trip: Trip): string {
    const driver = trip.getDriver();
    switch (trip.getStatus()) {
      case 'REQUESTED':
        return 'Finding you a cab...';
      case 'DRIVER_ASSIGNED': {
        if (driver === null) throw new Error('an assigned trip has a driver');
        const away = driver.getLocation().distanceTo(trip.getPickup());
        return \`\${driver.getName()} is on the way, \${away.toFixed(1)} km away\`;
      }
      case 'IN_PROGRESS':
        return 'Trip started. Have a safe ride';
      case 'COMPLETED':
        return \`You have arrived. Fare ₹\${trip.getFarePaise() / 100}\${this.surgeNote(trip)}\`;
      case 'CANCELLED':
        return driver !== null ? 'Trip cancelled' : 'No cabs nearby right now';
    }
  }

  private surgeNote(trip: Trip): string {
    return trip.getSurgePercent() > 100 ? \`, at \${trip.getSurgePercent()}% of the usual fare\` : '';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`RiderApp` decides what to say; the service has no idea what any screen shows. A cancelled trip with no driver means nobody was free; with a driver, the rider cancelled.\n\nNow matching. The strategy takes the pickup point and all drivers, and returns the ones worth asking, best first.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MatchingStrategy.java',
      caption: 'Which drivers to try, in order.',
      code: `import java.util.Collection;
import java.util.List;

public interface MatchingStrategy {
    /** Drivers worth asking for this pickup, best first. */
    List<Driver> rank(Location pickup, Collection<Driver> drivers);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'matchingStrategy.ts',
          code: `interface MatchingStrategy {
  /** Drivers worth asking for this pickup, best first. */
  rank(pickup: Location, drivers: readonly Driver[]): Driver[];
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Why a ranked list and not just "the best driver"? Because the best driver may be claimed by someone else a microsecond later. A list lets the service fall back to the next one, as Kabir’s request did.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NearestDriverStrategy.java',
      caption: 'Free drivers within a radius, nearest first.',
      code: `import java.util.Comparator;

public class NearestDriverStrategy implements MatchingStrategy {
    private final double maxDistanceKm;

    public NearestDriverStrategy(double maxDistanceKm) {
        this.maxDistanceKm = maxDistanceKm;
    }

    @Override
    public List<Driver> rank(Location pickup, Collection<Driver> drivers) {
        return drivers.stream()
                .filter(Driver::isAvailable)
                .filter(d -> d.getLocation().distanceTo(pickup) <= maxDistanceKm)
                .sorted(Comparator.comparingDouble((Driver d) -> d.getLocation().distanceTo(pickup))
                        .thenComparing(Driver::getId))
                .toList();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'nearestDriverStrategy.ts',
          code: `class NearestDriverStrategy implements MatchingStrategy {
  private readonly maxDistanceKm: number;

  constructor(maxDistanceKm: number) {
    this.maxDistanceKm = maxDistanceKm;
  }

  rank(pickup: Location, drivers: readonly Driver[]): Driver[] {
    return drivers
      .filter((d) => d.isAvailable())
      .filter((d) => d.getLocation().distanceTo(pickup) <= this.maxDistanceKm)
      .sort((a, b) => a.getLocation().distanceTo(pickup) - b.getLocation().distanceTo(pickup) || a.getId().localeCompare(b.getId()));
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The strategy filters and sorts; it claims nobody. The `isAvailable` filter is a hint, not a promise, because a driver can be claimed right after the check; the promise comes from `tryAssign`. Ties in distance go to the smaller driver id, so the order is the same on every run.\n\nLooking at every driver is fine for a few hundred. With tens of thousands, another `MatchingStrategy` would ask a spatial index for nearby drivers ([Geospatial indexing](lesson:system-design/geospatial-indexing)).\n\nFor the demo, a clock we control, as in [Project: Rate limiter](lesson:project-rate-limiter).',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FakeClock.java',
      caption: 'Time moves only when the demo says so.',
      code: `public class FakeClock {
    private long nowMs;

    public FakeClock(long startMs) {
        this.nowMs = startMs;
    }

    public long millis() {
        return nowMs;
    }

    public void advanceMinutes(long minutes) {
        nowMs += minutes * 60_000;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'fakeClock.ts',
          code: `class FakeClock {
  private nowMs: number;

  constructor(startMs: number) {
    this.nowMs = startMs;
  }

  millis(): number {
    return this.nowMs;
  }

  advanceMinutes(minutes: number): void {
    this.nowMs += minutes * 60_000;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Finally, `RideService`, the clerk at the counter. Everything it needs comes in through the constructor: the matching strategy, the fare chart, a clock, and a surge function, a JDK `ToIntFunction<Location>` that turns a pickup point into a percentage.\n\nRead `requestRide` slowly. It creates the trip, tells the listeners, then walks the ranked drivers and tries to claim each in turn; the first successful claim wins. If the rider cancels mid-search, `assign` throws, and the service releases the driver it just claimed so that driver isn’t stuck as busy. `endTrip` puts the decorator together: a trip booked with surge gets the chart wrapped in `SurgePricing`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RideService.java',
      caption: 'The facade: coordinates matching, trips, pricing and listeners.',
      code: `import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicLong;
import java.util.function.LongSupplier;
import java.util.function.ToIntFunction;

public class RideService {
    private final Map<String, Driver> drivers = new ConcurrentHashMap<>();
    private final Map<String, Trip> trips = new ConcurrentHashMap<>();
    private final List<TripListener> listeners = new CopyOnWriteArrayList<>();
    private final MatchingStrategy matching;
    private final PricingStrategy pricing;
    private final ToIntFunction<Location> surge; // percent of the usual fare at a pickup point
    private final LongSupplier clock;            // current time in milliseconds
    private final AtomicLong nextTripId = new AtomicLong(1);

    public RideService(MatchingStrategy matching, PricingStrategy pricing, ToIntFunction<Location> surge, LongSupplier clock) {
        this.matching = matching;
        this.pricing = pricing;
        this.surge = surge;
        this.clock = clock;
    }

    public void addDriver(Driver driver) {
        drivers.put(driver.getId(), driver);
    }

    public void addListener(TripListener listener) {
        listeners.add(listener);
    }

    public Trip requestRide(Rider rider, Location pickup, Location dropoff) {
        Trip trip = new Trip("trip-" + nextTripId.getAndIncrement(), rider, pickup, dropoff, surge.applyAsInt(pickup));
        trips.put(trip.getId(), trip);
        publish(trip);
        for (Driver candidate : matching.rank(pickup, drivers.values())) {
            if (candidate.tryAssign()) {
                try {
                    trip.assign(candidate);
                } catch (IllegalStateException e) {
                    candidate.release(); // the rider cancelled while we searched
                    throw e;
                }
                publish(trip);
                return trip;
            }
        }
        trip.cancel(); // nobody nearby is free
        publish(trip);
        return trip;
    }

    public void startTrip(String tripId) {
        Trip trip = find(tripId);
        trip.start(clock.getAsLong());
        publish(trip);
    }

    public void endTrip(String tripId) {
        Trip trip = find(tripId);
        PricingStrategy forThisTrip = trip.getSurgePercent() > 100
                ? new SurgePricing(pricing, trip.getSurgePercent())
                : pricing;
        trip.complete(clock.getAsLong(), forThisTrip);
        Driver driver = trip.getDriver().orElseThrow();
        driver.moveTo(trip.getDropoff());
        driver.release();
        publish(trip);
    }

    public void cancelTrip(String tripId) {
        Trip trip = find(tripId);
        trip.cancel();
        trip.getDriver().ifPresent(Driver::release);
        publish(trip);
    }

    private Trip find(String tripId) {
        Trip trip = trips.get(tripId);
        if (trip == null) {
            throw new IllegalArgumentException("unknown trip: " + tripId);
        }
        return trip;
    }

    private void publish(Trip trip) {
        for (TripListener listener : listeners) {
            listener.onTripUpdated(trip);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'rideService.ts',
          code: `class RideService {
  private readonly drivers = new Map<string, Driver>();
  private readonly trips = new Map<string, Trip>();
  private readonly listeners: TripListener[] = [];
  private readonly matching: MatchingStrategy;
  private readonly pricing: PricingStrategy;
  private readonly surge: (pickup: Location) => number; // percent of the usual fare at a pickup point
  private readonly clock: () => number; // current time in milliseconds
  private nextTripId = 1;

  constructor(matching: MatchingStrategy, pricing: PricingStrategy, surge: (pickup: Location) => number, clock: () => number) {
    this.matching = matching;
    this.pricing = pricing;
    this.surge = surge;
    this.clock = clock;
  }

  addDriver(driver: Driver): void {
    this.drivers.set(driver.getId(), driver);
  }

  addListener(listener: TripListener): void {
    this.listeners.push(listener);
  }

  requestRide(rider: Rider, pickup: Location, dropoff: Location): Trip {
    const trip = new Trip(\`trip-\${this.nextTripId++}\`, rider, pickup, dropoff, this.surge(pickup));
    this.trips.set(trip.getId(), trip);
    this.publish(trip);
    for (const candidate of this.matching.rank(pickup, [...this.drivers.values()])) {
      if (candidate.tryAssign()) {
        try {
          trip.assign(candidate);
        } catch (e) {
          candidate.release(); // the rider cancelled while we searched
          throw e;
        }
        this.publish(trip);
        return trip;
      }
    }
    trip.cancel(); // nobody nearby is free
    this.publish(trip);
    return trip;
  }

  startTrip(tripId: string): void {
    const trip = this.find(tripId);
    trip.start(this.clock());
    this.publish(trip);
  }

  endTrip(tripId: string): void {
    const trip = this.find(tripId);
    const forThisTrip = trip.getSurgePercent() > 100 ? new SurgePricing(this.pricing, trip.getSurgePercent()) : this.pricing;
    trip.complete(this.clock(), forThisTrip);
    const driver = trip.getDriver();
    if (driver === null) throw new Error(\`\${tripId} has no driver\`);
    driver.moveTo(trip.getDropoff());
    driver.release();
    this.publish(trip);
  }

  cancelTrip(tripId: string): void {
    const trip = this.find(tripId);
    trip.cancel();
    trip.getDriver()?.release();
    this.publish(trip);
  }

  private find(tripId: string): Trip {
    const trip = this.trips.get(tripId);
    if (trip === undefined) {
      throw new RangeError(\`unknown trip: \${tripId}\`);
    }
    return trip;
  }

  private publish(trip: Trip): void {
    for (const listener of this.listeners) {
      listener.onTripUpdated(trip);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`RideService` is short because every hard decision lives elsewhere. Which driver? Ask the strategy. Is this move allowed? Ask the trip. How much? Ask the pricing. Who cares? Tell the listeners. The service only decides the *order* of things.\n\nIt notifies listeners outside the trip’s lock, so a slow listener never holds up a thread waiting on that trip. `CopyOnWriteArrayList` lets a listener be added while a notification loop runs, without an error.',
    },
    {
      kind: 'text',
      text: 'Now the whole day as a demo. `main` is the composition root: it chooses nearest-driver matching within 3 km, the fare chart, a fixed surge rule for the stadium after a match (a real pricing system would use live demand), and two listeners. The second is a lambda that reacts only to completed trips, the start of an earnings report.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'A ride to the station, a surge ride after a match, nobody nearby, and a cancellation.',
      code: `public class Main {
    public static void main(String[] args) {
        FakeClock clock = new FakeClock(0);
        Location stadium = new Location(12.0, 4.0);
        ToIntFunction<Location> surge = pickup -> pickup.distanceTo(stadium) <= 1.5 ? 150 : 100;
        RideService service = new RideService(
                new NearestDriverStrategy(3.0),
                new StandardPricing(5000, 1400, 200, 8000), // ₹50 + ₹14/km + ₹2/min, minimum ₹80
                surge,
                clock::millis);

        service.addListener(new RiderApp());
        service.addListener(trip -> {
            if (trip.getStatus() == TripStatus.COMPLETED) {
                String driver = trip.getDriver().orElseThrow().getName();
                System.out.println("[earnings] " + driver + " +₹" + trip.getFarePaise() / 100 + " for " + trip.getId());
            }
        });

        service.addDriver(new Driver("d1", "Ravi", new Location(2.0, 3.6)));
        service.addDriver(new Driver("d2", "Imran", new Location(2.9, 3.0)));
        service.addDriver(new Driver("d3", "Fatima", new Location(12.0, 5.0)));

        // Meera: home to the railway station, 10 km, 25 minutes.
        Trip toStation = service.requestRide(new Rider("r1", "Meera"), new Location(2.0, 3.0), new Location(8.0, 11.0));
        clock.advanceMinutes(7);
        service.startTrip(toStation.getId());
        clock.advanceMinutes(25);
        service.endTrip(toStation.getId());

        // Joseph: from the stadium after a match, 5 km, 18 minutes.
        Trip afterMatch = service.requestRide(new Rider("r2", "Joseph"), stadium, new Location(9.0, 8.0));
        clock.advanceMinutes(4);
        service.startTrip(afterMatch.getId());
        clock.advanceMinutes(18);
        service.endTrip(afterMatch.getId());

        // Arjun: far from every driver.
        service.requestRide(new Rider("r3", "Arjun"), new Location(30.0, 30.0), new Location(31.0, 30.0));

        // Priya: books, cancels, and then her app tries to start the trip anyway.
        Trip cancelled = service.requestRide(new Rider("r4", "Priya"), new Location(3.0, 3.0), new Location(5.0, 3.0));
        service.cancelTrip(cancelled.getId());
        try {
            service.startTrip(cancelled.getId());
        } catch (IllegalStateException e) {
            System.out.println("refused: " + e.getMessage());
        }
    }
}
// [Meera's phone] Finding you a cab...
// [Meera's phone] Ravi is on the way, 0.6 km away
// [Meera's phone] Trip started. Have a safe ride
// [Meera's phone] You have arrived. Fare ₹240
// [earnings] Ravi +₹240 for trip-1
// [Joseph's phone] Finding you a cab...
// [Joseph's phone] Fatima is on the way, 1.0 km away
// [Joseph's phone] Trip started. Have a safe ride
// [Joseph's phone] You have arrived. Fare ₹234, at 150% of the usual fare
// [earnings] Fatima +₹234 for trip-2
// [Arjun's phone] Finding you a cab...
// [Arjun's phone] No cabs nearby right now
// [Priya's phone] Finding you a cab...
// [Priya's phone] Imran is on the way, 0.1 km away
// [Priya's phone] Trip cancelled
// refused: trip-4 cannot go from CANCELLED to IN_PROGRESS`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const clock = new FakeClock(0);
const stadium = new Location(12.0, 4.0);
const surge = (pickup: Location): number => (pickup.distanceTo(stadium) <= 1.5 ? 150 : 100);
const service = new RideService(
  new NearestDriverStrategy(3.0),
  new StandardPricing(5000, 1400, 200, 8000), // ₹50 + ₹14/km + ₹2/min, minimum ₹80
  surge,
  () => clock.millis(),
);

service.addListener(new RiderApp());
service.addListener({
  onTripUpdated: (trip) => {
    if (trip.getStatus() === 'COMPLETED') {
      console.log(\`[earnings] \${trip.getDriver()?.getName()} +₹\${trip.getFarePaise() / 100} for \${trip.getId()}\`);
    }
  },
});

service.addDriver(new Driver('d1', 'Ravi', new Location(2.0, 3.6)));
service.addDriver(new Driver('d2', 'Imran', new Location(2.9, 3.0)));
service.addDriver(new Driver('d3', 'Fatima', new Location(12.0, 5.0)));

// Meera: home to the railway station, 10 km, 25 minutes.
const toStation = service.requestRide({ id: 'r1', name: 'Meera' }, new Location(2.0, 3.0), new Location(8.0, 11.0));
clock.advanceMinutes(7);
service.startTrip(toStation.getId());
clock.advanceMinutes(25);
service.endTrip(toStation.getId());

// Joseph: from the stadium after a match, 5 km, 18 minutes.
const afterMatch = service.requestRide({ id: 'r2', name: 'Joseph' }, stadium, new Location(9.0, 8.0));
clock.advanceMinutes(4);
service.startTrip(afterMatch.getId());
clock.advanceMinutes(18);
service.endTrip(afterMatch.getId());

// Arjun: far from every driver.
service.requestRide({ id: 'r3', name: 'Arjun' }, new Location(30.0, 30.0), new Location(31.0, 30.0));

// Priya: books, cancels, and then her app tries to start the trip anyway.
const cancelled = service.requestRide({ id: 'r4', name: 'Priya' }, new Location(3.0, 3.0), new Location(5.0, 3.0));
service.cancelTrip(cancelled.getId());
try {
  service.startTrip(cancelled.getId());
} catch (e) {
  if (e instanceof Error) console.log(\`refused: \${e.message}\`);
}
// [Meera's phone] Finding you a cab...
// [Meera's phone] Ravi is on the way, 0.6 km away
// [Meera's phone] Trip started. Have a safe ride
// [Meera's phone] You have arrived. Fare ₹240
// [earnings] Ravi +₹240 for trip-1
// [Joseph's phone] Finding you a cab...
// [Joseph's phone] Fatima is on the way, 1.0 km away
// [Joseph's phone] Trip started. Have a safe ride
// [Joseph's phone] You have arrived. Fare ₹234, at 150% of the usual fare
// [earnings] Fatima +₹234 for trip-2
// [Arjun's phone] Finding you a cab...
// [Arjun's phone] No cabs nearby right now
// [Priya's phone] Finding you a cab...
// [Priya's phone] Imran is on the way, 0.1 km away
// [Priya's phone] Trip cancelled
// refused: trip-4 cannot go from CANCELLED to IN_PROGRESS`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Meera got Ravi, the nearest free driver, and her 10 km, 25-minute ride cost ₹240; Ravi ended up free again at the station. Joseph booked inside the stadium’s surge zone, so his trip had 150% locked in: the chart said ₹156, and the decorator made it ₹234. Arjun was more than 3 km from every free driver, so his trip went straight to cancelled.\n\nPriya got Imran, 100 meters away, then cancelled, and Imran was released. When her app tried to start the cancelled trip, the trip refused. Through it all, the earnings lambda ignored everything except completed trips.',
    },
    {
      kind: 'text',
      text: 'Now the race from the opening scene, on real threads: Meera and Kabir, same building, same station, same moment. This part is Java only, because the TypeScript service never runs two bookings at once.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RaceDemo.java',
      caption: 'Java only: two bookings at the same moment, two nearby drivers.',
      code: `import java.util.ArrayList;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class RaceDemo {
    public static void main(String[] args) throws Exception {
        RideService service = new RideService(
                new NearestDriverStrategy(3.0),
                new StandardPricing(5000, 1400, 200, 8000),
                pickup -> 100,
                System::currentTimeMillis);
        service.addDriver(new Driver("d1", "Ravi", new Location(2.0, 3.6)));
        service.addDriver(new Driver("d2", "Imran", new Location(2.9, 3.0)));
        Location home = new Location(2.0, 3.0);
        Location station = new Location(8.0, 11.0);

        List<Future<Trip>> bookings = new ArrayList<>();
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            bookings.add(pool.submit(() -> service.requestRide(new Rider("r1", "Meera"), home, station)));
            bookings.add(pool.submit(() -> service.requestRide(new Rider("r2", "Kabir"), home, station)));
        } // close() waits for both bookings
        for (Future<Trip> booking : bookings) {
            Trip trip = booking.get();
            String driver = trip.getDriver().map(Driver::getName).orElse("no cab");
            System.out.println(trip.getRider().name() + " got " + driver);
        }
    }
}
// One run printed:
// Meera got Imran
// Kabir got Ravi`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Both threads ranked the same two drivers, Ravi first, and both called `tryAssign()` on him. The atomic compare-and-set let exactly one win, and the loser moved on to Imran. Who gets Ravi changes from run to run. What never changes: two riders, two different cabs.\n\nSwap `tryAssign` for a separate `isAvailable()` check and a write, and both threads can pass the check before either writes. Then both riders are told Ravi is coming, as in the opening scene.',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'text',
      text: 'Each pattern earned its place by fixing one of the five pains from the first version.',
    },
    {
      kind: 'table',
      columns: ['Pain in the first version', 'Pattern or principle', 'Where', 'Why it fits'],
      rows: [
        ['Matching rule welded into `book`', '[Strategy](lesson:strategy)', '`MatchingStrategy`', 'New matching rules are new classes'],
        ['Every fare rule another `if`', 'Strategy, then [Decorator](lesson:decorator)', '`PricingStrategy`, `SurgePricing`', 'Surge and future fees wrap the chart, one rule per class'],
        ['Status as a free string', 'State machine ([State diagrams](lesson:state-diagrams))', '`TripStatus.canMoveTo`, `Trip`', 'Illegal moves throw'],
        ['SMS hard-coded in `book`', '[Observer](lesson:observer)', '`TripListener`, `RiderApp`', 'New screens subscribe; the service doesn’t know who listens'],
        ['Ravi sent to two riders', 'Compare-and-set ([thread-safe design](lesson:thread-safe-design))', '`Driver.tryAssign`', 'One atomic claim; the loser tries the next driver'],
        ['One class doing everything', '[Facade](lesson:facade), information expert', '`RideService`, `Trip`', 'Four calls for the apps; each job lives with its data'],
        ['Rules and time fixed in code', '[Dependency injection](lesson:dependency-inversion)', '`RideService` constructor', 'Tests pass a fake clock and fixed surge'],
        ['Places as pairs of numbers', '[Value object](lesson:entities-and-value-objects)', '`Location`', 'Immutable, compared by value, safe to share'],
      ],
    },
    {
      kind: 'text',
      text: 'Knowing when *not* to use a pattern matters just as much.',
    },
    {
      kind: 'table',
      columns: ['Pattern left out', 'Why'],
      rows: [
        ['[Singleton](lesson:singleton) for `RideService`', 'Tests need a fresh service with their own clock and drivers. One instance passed in from `main` shares it without a global.'],
        ['[State](lesson:state) classes per trip status', 'Only the next move differs between states; a transition table says that in a few lines.'],
        ['[Factory method](lesson:factory-method) for strategies', 'Each strategy is built once, in `main`, in one line.'],
        ['[Repository](lesson:repository-pattern) for trips and drivers', 'Two in-memory maps are enough; with a database, a `TripRepository` comes first.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Surge and maps at scale',
      text: 'Uber wrote in 2018 that it built H3, a grid of hexagons covering the map, to optimize ride pricing and dispatch. It explained that it calculates surge pricing by measuring supply and demand in hexagons in each city it serves. In our design, that system would sit behind the surge function: `RideService` asks for a percentage at a pickup point and doesn’t care how it was worked out.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'list',
      items: [
        '**Two trips, one driver.** `tryAssign` is the only way to claim a driver, and it’s atomic. The ranked list may be stale by the time it’s used; a failed claim simply moves on.',
        '**Cancel and start at the same moment.** `Trip` moves are `synchronized`, so the second call sees a status that no longer allows its move, and throws.',
        '**Cancel during matching.** `assign` throws, and the service releases the driver it just claimed. Without that `catch`, the driver would stay busy forever.',
        '**A listener that throws or crawls.** A throw skips later listeners and reaches the caller after the trip has changed; a slow push notification makes the booking call wait. A real service catches and logs each listener’s errors, or hands events to a queue ([Project: Pub-sub message queue](lesson:project-pub-sub-system)).',
        '**Many servers.** `AtomicBoolean` protects a driver inside one process. Across servers, the claim becomes a conditional update in a shared store: "set busy where id = d1 and busy = false". Only one server’s update changes the row, the optimistic write from [Designing thread-safe classes](lesson:thread-safe-design).',
      ],
    },
    {
      kind: 'think',
      question: 'Why is the surge percentage stored in the trip at booking time, instead of being looked up again when the trip ends?',
      answer: 'Because the rider agreed to it when they booked. If Joseph books at 150% and the crowd thins out during his ride, a lookup at drop-off would give a different fare from the one he was shown, and it could even go up after he agreed. Locked in, the fare depends only on facts fixed at booking plus the ride itself.',
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**Drivers accept or decline.** Add an `OFFERED` state with a timeout between `REQUESTED` and `DRIVER_ASSIGNED`. On decline or timeout, release the driver and offer the trip to the next one in the ranked list.',
        '**Cab types.** Give `Driver` a vehicle type (auto, bike, sedan), filter by it in matching, and keep one `StandardPricing` per type.',
        '**Upfront fares.** Call the same `PricingStrategy` with the estimated distance and minutes before booking, and store the quote in the trip.',
        '**Paying for the ride.** At drop-off, move the fare between wallets with [Project: Digital wallet](lesson:project-digital-wallet), using `trip-1-fare` as the idempotency key, so a retried payment charges once.',
        '**Scheduled rides.** "Pick me up at 5 am" is a task that calls `requestRide` at the right time ([Project: Task scheduler](lesson:project-task-scheduler)).',
      ],
    },
    {
      kind: 'think',
      question: 'A new rule arrives: at the airport, only drivers with an airport permit may pick up riders. Which classes change, and which don’t?',
      answer: 'The rule is about *which drivers are worth asking*, so it belongs in matching. Give `Driver` a permit flag, and write a matching decorator that wraps any strategy and drops drivers without a permit when the pickup is at the airport. `RideService`, `Trip`, pricing and the listeners don’t change. That’s a design that absorbs change: a new requirement lands in one place, behind an interface that already exists.',
    },
  ],
  takeaways: [
    'Start from the pains, not the patterns. Each pattern in a good design fixes one problem you can point to.',
    'Put rules that change behind interfaces: Strategy for matching and pricing, a Decorator for surge and fees on top of the chart.',
    'Give the trip a lifecycle with explicit allowed moves, so an illegal move throws.',
    'Let screens and reports subscribe as observers, so the core never knows who is listening.',
    'Claim shared resources in one atomic step and let the loser move on: `tryAssign()` stops one driver going to two riders.',
    'Keep the facade thin: it decides the order of steps, and each step lives with the class that owns its data.',
  ],
  explainIt:
    'A thin facade, `RideService`, books, starts, ends and cancels trips. Matching is a strategy that ranks free drivers near the pickup point; the service walks that list and claims each driver with an atomic compare-and-set, so two simultaneous bookings never get the same driver. A trip owns its lifecycle as an enum with a transition table, so illegal moves throw. Pricing is a strategy for the fare chart, and surge is a decorator around it, with the percentage locked in at booking. Every change is published to listeners, so the rider app and an earnings report subscribe without touching the core. Strategies, surge and the clock are injected, so tests get exact output.',
  references: [
    {
      title: 'Strategy',
      url: 'https://refactoring.guru/design-patterns/strategy',
      source: 'Refactoring.Guru',
      note: 'The pattern behind matching and pricing, with a structure diagram and examples. Beginner-friendly.',
    },
    {
      title: 'Decorator',
      url: 'https://refactoring.guru/design-patterns/decorator',
      source: 'Refactoring.Guru',
      note: 'Wrapping an object that has the same interface, as surge pricing wraps the fare chart.',
    },
    {
      title: 'Observer',
      url: 'https://refactoring.guru/design-patterns/observer',
      source: 'Refactoring.Guru',
      note: 'Subscribers that react to changes, as the rider app and earnings report do here.',
    },
    {
      title: 'H3: Uber’s Hexagonal Hierarchical Spatial Index',
      url: 'https://www.uber.com/blog/h3/',
      source: 'Uber Engineering blog',
      note: 'How a ride-sharing company divides a city into hexagons for pricing and dispatch. Advanced.',
    },
    {
      title: 'AtomicBoolean (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicBoolean.html',
      source: 'Oracle Java API documentation',
      note: '`compareAndSet`, the one-step check-and-set behind claiming a driver.',
    },
  ],
});
