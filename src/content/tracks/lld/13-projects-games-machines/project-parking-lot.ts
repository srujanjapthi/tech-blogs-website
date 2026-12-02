import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the domain classes ---------- */

const cLot: DiagramNode = {
  id: 'lot',
  label: 'ParkingLot',
  kind: 'class',
  x: 400,
  y: 72,
  members: [
    '- levels: List<Level>',
    '- activeTickets: Map<String, Ticket>',
    '---',
    '+ enter(vehicle: Vehicle, at: Instant): Optional<Ticket>',
    '+ exit(ticketId: String, at: Instant, payment: PaymentMethod): long',
  ],
  info: '**ParkingLot** is the entry point. The barriers call `enter` and `exit`. It owns the levels and remembers every ticket that hasn’t been paid yet.',
};

const cLevel: DiagramNode = {
  id: 'level',
  label: 'Level',
  kind: 'class',
  x: 135,
  y: 284,
  hidden: true,
  members: ['- number: int', '- spots: List<ParkingSpot>', '---', '+ getSpots(): List<ParkingSpot>', '+ freeCount(size: SpotSize): long'],
  info: '**Level** is one floor. It creates its own spots in its constructor, so a spot never exists without a level.',
};

const cSpot: DiagramNode = {
  id: 'spot',
  label: 'ParkingSpot',
  kind: 'class',
  x: 454,
  y: 284,
  hidden: true,
  members: [
    '- id: String',
    '- size: SpotSize',
    '- vehicle: Vehicle',
    '---',
    '+ isFree(): boolean',
    '+ fits(vehicle: Vehicle): boolean',
    '+ park(vehicle: Vehicle): void',
    '+ free(): void',
  ],
  info: '**ParkingSpot** is one painted space with an ID such as `0-C1`. It knows its size and which vehicle, if any, is in it. It refuses a vehicle that is too big, or a second vehicle.',
};

const cSize: DiagramNode = {
  id: 'size',
  label: 'SpotSize',
  kind: 'class',
  stereotype: 'enum',
  x: 135,
  y: 467,
  hidden: true,
  members: ['SMALL', 'COMPACT', 'LARGE'],
  info: '**SpotSize** lists the spot sizes from smallest to largest. The order matters: a vehicle fits any spot at least as large as the smallest one it needs.',
};

const cVehicle: DiagramNode = {
  id: 'vehicle',
  label: 'Vehicle',
  kind: 'class',
  x: 454,
  y: 481,
  hidden: true,
  members: ['- plate: String', '- type: VehicleType'],
  info: '**Vehicle** is a plain value: a number plate and a type. In Java it’s a record.',
};

const cType: DiagramNode = {
  id: 'vtype',
  label: 'VehicleType',
  kind: 'class',
  stereotype: 'enum',
  x: 690,
  y: 450,
  hidden: true,
  members: ['TWO_WHEELER', 'CAR', 'VAN', '---', '+ getSmallestSpot(): SpotSize'],
  info: '**VehicleType** lists the kinds of vehicle. Each one also knows the smallest spot size it needs: SMALL for a two-wheeler, COMPACT for a car, LARGE for a van.',
};

const cTicket: DiagramNode = {
  id: 'ticket',
  label: 'Ticket',
  kind: 'class',
  x: 710,
  y: 284,
  hidden: true,
  members: ['- id: String', '- vehicle: Vehicle', '- spot: ParkingSpot', '- entryTime: Instant'],
  info: '**Ticket** records who parked where, and when. It never changes after it’s printed, so it’s a record in Java.',
};

/* ---------- Diagram 2: where the strategies plug in ---------- */

const sPayment: DiagramNode = {
  id: 'pay',
  label: 'PaymentMethod',
  kind: 'class',
  stereotype: 'interface',
  x: 135,
  y: 60,
  hidden: true,
  members: ['+ pay(amountPaise: long): boolean'],
  info: '**PaymentMethod**: anything that can take money. `exit` receives one as a parameter, so the lot never knows whether it’s UPI, a card or cash.',
};

const sLot: DiagramNode = {
  id: 'lot2',
  label: 'ParkingLot',
  kind: 'class',
  x: 470,
  y: 60,
  members: ['- levels: List<Level>', '- assignment: SpotAssignmentStrategy', '- pricing: PricingStrategy'],
  info: '**ParkingLot**, showing only the fields that hold its two strategies. Both are interfaces, so the lot never names a concrete rule.',
};

const sAssign: DiagramNode = {
  id: 'assign',
  label: 'SpotAssignmentStrategy',
  kind: 'class',
  stereotype: 'interface',
  x: 205,
  y: 210,
  hidden: true,
  members: ['+ pick(spots: List<ParkingSpot>): Optional<ParkingSpot>'],
  info: '**SpotAssignmentStrategy** is the attendant’s rule. It chooses one spot from a list of free spots that already fit the vehicle, and decides nothing else.',
};

const sSmallest: DiagramNode = {
  id: 'smallest',
  label: 'SmallestFitStrategy',
  kind: 'class',
  x: 205,
  y: 345,
  hidden: true,
  members: ['+ pick(spots: List<ParkingSpot>): Optional<ParkingSpot>'],
  info: '**SmallestFitStrategy** picks the smallest spot that fits, and the nearest one when sizes tie. It keeps large spots free for vans.',
};

const sPricing: DiagramNode = {
  id: 'pricing',
  label: 'PricingStrategy',
  kind: 'class',
  stereotype: 'interface',
  x: 600,
  y: 210,
  hidden: true,
  members: ['+ feePaise(type: VehicleType, parked: Duration): long'],
  info: '**PricingStrategy** is the rate board. It turns a vehicle type and a parked time into a fee in paise.',
};

const sHourly: DiagramNode = {
  id: 'hourly',
  label: 'HourlyPricing',
  kind: 'class',
  x: 600,
  y: 345,
  hidden: true,
  members: ['- paisePerHour: Map<VehicleType, Long>', '---', '+ feePaise(type: VehicleType, parked: Duration): long'],
  info: '**HourlyPricing** charges a rate for every started hour, with a different rate for each vehicle type.',
};

/* ---------- Diagram 3 and 4: entry and exit at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the barrier',
  kind: 'generic',
  x: 90,
  y: 200,
  w: 140,
  info: 'The code behind a barrier. It gets the plate, calls the lot, and prints the ticket or lifts the barrier.',
};

const rLot: DiagramNode = {
  id: 'lot',
  label: 'lot: ParkingLot',
  kind: 'object',
  x: 330,
  y: 200,
  w: 160,
  info: 'The mall’s one `ParkingLot` object. It coordinates: it asks other objects for answers and puts the results together.',
};

const rStrategy: DiagramNode = {
  id: 'strategy',
  label: 'strategy: SmallestFitStrategy',
  kind: 'object',
  x: 630,
  y: 90,
  w: 270,
  info: 'The assignment strategy the lot was built with. The lot sees it only as a `SpotAssignmentStrategy`.',
};

const rSpot: DiagramNode = {
  id: 'spot',
  label: 'c1: ParkingSpot',
  kind: 'object',
  x: 630,
  y: 310,
  w: 170,
  info: 'Spot `0-C1`: level 0, the first compact spot.',
};

const xCode: DiagramNode = { ...rCode, y: 210 };
const xLot: DiagramNode = { ...rLot, y: 210 };

const xPricing: DiagramNode = {
  id: 'pricing',
  label: 'pricing: HourlyPricing',
  kind: 'object',
  x: 640,
  y: 70,
  w: 220,
  info: 'The pricing strategy the lot was built with: for every started hour, ₹20 (2000 paise) for a two-wheeler, ₹40 for a car, ₹80 for a van.',
};

const xUpi: DiagramNode = {
  id: 'upi',
  label: 'upi: PaymentMethod',
  kind: 'object',
  x: 640,
  y: 210,
  w: 200,
  info: 'Priya’s UPI payment, passed in by the exit booth for this one exit. The lot doesn’t keep it.',
};

const xSpot: DiagramNode = { ...rSpot, x: 640, y: 350 };

/* ---------- Diagram: two barriers at the same moment ---------- */

const kGateA: DiagramNode = {
  id: 'gateA',
  label: 'Barrier A',
  sublabel: 'thread 1',
  kind: 'generic',
  x: 95,
  y: 100,
  w: 140,
  info: 'The first entry barrier. Its code runs on its own thread and calls `lot.enter` for car `KA04GH7788`.',
};

const kGateB: DiagramNode = {
  id: 'gateB',
  label: 'Barrier B',
  sublabel: 'thread 2',
  kind: 'generic',
  x: 95,
  y: 300,
  w: 140,
  info: 'The second entry barrier, on a second thread. It calls `lot.enter` for car `KA51JK9900` at the same moment.',
};

const kLot: DiagramNode = { ...rLot, x: 370, y: 200, info: 'The one `ParkingLot` both barriers share. Its `enter` method is `synchronized`, so only one thread at a time can run it.' };

const kCompact: DiagramNode = {
  id: 'compact',
  label: 'compact: ParkingSpot',
  sublabel: 'spot 1-C1',
  kind: 'object',
  x: 640,
  y: 100,
  w: 200,
  info: 'Spot `1-C1`, the last free compact spot at 6:20 pm.',
};

const kLarge: DiagramNode = {
  id: 'large',
  label: 'large: ParkingSpot',
  sublabel: 'spot 1-L1',
  kind: 'object',
  x: 640,
  y: 300,
  w: 200,
  info: 'Spot `1-L1`, a large spot on level 1. A car fits here too, but smallest fit prefers `1-C1`.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 6 pm on a Saturday, and the mall is filling up. Priya is driving in for a 7 o’clock movie. Ahead of her, Ravi’s scooter slips under the boom barrier. Behind her, a van full of cousins waits its turn. The machine at the barrier prints her ticket in two seconds: level 0, spot C1.\n\nThose two seconds hide a lot of decisions. Can a scooter use a car spot? Who chose C1 for Priya, and why not the big spot near the lift? How much will she pay when she leaves at 8:40, and can the mall change its rates next month without rewriting the barrier software? And what happens when two barriers try to hand out the last free spot at the same moment?',
    },
    {
      kind: 'text',
      text: 'A parking lot is the most common warm-up in design interviews, exactly because it looks easy. We’ll design this one with the method from [A method for any design problem](lesson:approach-to-lld-problems): requirements, entities, class diagram, key flows, code, decisions, concurrency, extensions. Along the way, one everyday object will tell us how to handle the rules that keep changing.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The rate board at the exit',
      text: 'Look at the rate board at the mall’s exit: "Two-wheeler ₹20 per hour. Car ₹40 per hour. Van ₹80 per hour." It’s screwed onto the wall, not painted on it. When the mall changes its rates for the festival season, someone unscrews the old board and puts up a new one. Nobody rebuilds the barrier, and the person in the exit booth carries on as before.\n\nThe attendant who waves you to a spot works the same way. This month the instruction is "send cars to the smallest spot that fits". Next month it could be "fill level 1 first". The instruction changes; the lot doesn’t.',
    },
    {
      kind: 'table',
      caption: 'The mall and the design, side by side.',
      columns: ['At the mall', 'In the design'],
      rows: [
        ['The entry barrier and the exit booth', '`ParkingLot.enter` and `ParkingLot.exit`'],
        ['Floors with painted spots', '`Level` and `ParkingSpot`'],
        ['The printed ticket', '`Ticket`'],
        ['The attendant’s instruction for picking a spot', '`SpotAssignmentStrategy`'],
        ['The rate board', '`PricingStrategy`'],
        ['The UPI QR code at the exit booth', '`PaymentMethod`'],
      ],
    },
    {
      kind: 'text',
      text: 'Keeping a rule that changes behind an interface, so it can be swapped like that board, is the [Strategy](lesson:strategy) pattern. We’ll use it twice: once for choosing spots and once for pricing. **Swap the board, keep the barrier.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Level', meaning: 'One floor of the lot, with its own numbered spots.' },
        { term: 'Spot size', meaning: 'How big a spot is: small, compact or large. A vehicle fits any spot at least as big as the smallest one it needs.' },
        { term: 'Ticket', meaning: 'The record made at entry: which vehicle, which spot, and the entry time. The fee is worked out from it at exit.' },
        { term: 'Assignment strategy', meaning: 'The rule that picks one spot when several are free.' },
        { term: 'Pricing strategy', meaning: 'The rule that turns a parked time into a fee.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'text',
      text: 'In an interview, the first five minutes go on questions. Each answer removes a guess from the design. These are the questions to ask, with the answers this project uses.',
    },
    {
      kind: 'table',
      caption: 'Clarifying questions and the answers we design for.',
      columns: ['Question', 'Answer for this project'],
      rows: [
        ['How many floors and spots?', 'Several levels, each with its own mix of spot sizes. The numbers are configuration.'],
        ['Which vehicles?', 'Two-wheelers, cars and vans.'],
        ['Which vehicle fits which spot?', 'A two-wheeler fits any spot, a car fits compact or large, a van fits large only.'],
        ['How is a spot chosen?', 'Automatically at the entry barrier. The rule should be easy to replace.'],
        ['How is the fee calculated?', 'For every started hour, at a rate per vehicle type: ₹20 for a two-wheeler, ₹40 for a car, ₹80 for a van. The rule should be easy to replace.'],
        ['How do drivers pay?', 'At the exit, with any payment method. The barrier lifts only after payment.'],
        ['Several barriers?', 'Yes. Two entry barriers can serve vehicles at the same moment.'],
      ],
    },
    {
      kind: 'text',
      text: '"Every started hour" deserves an example. Priya parks for 2 hours 35 minutes. She has started a first, a second and a third hour, so she pays for 3 hours: 3 × ₹40 = ₹120. A car that stays 20 minutes still pays for one hour, ₹40.',
    },
    {
      kind: 'list',
      items: [
        '**In scope:** park a vehicle and get a ticket; refuse it when no fitting spot is free; exit with a ticket, pay, free the spot; count free spots per level and size.',
        '**Out of scope:** reservations, monthly passes, electric charging spots, number plate cameras (the barrier simply passes the plate in), and storing tickets in a database. The last section shows where some of these would plug in.',
      ],
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'text',
      text: 'Read the requirements and underline the nouns: lot, level, spot, vehicle, ticket, fee, payment. Most become classes. Then give each one a job, using the data it owns.',
    },
    {
      kind: 'table',
      caption: 'Each class and what it is responsible for.',
      columns: ['Class', 'Responsibility'],
      rows: [
        ['`ParkingLot`', 'Entry and exit. Finds free spots that fit, issues tickets, charges the fee, frees the spot.'],
        ['`Level`', 'Owns the spots of one floor and counts the free ones.'],
        ['`ParkingSpot`', 'Knows its size and its vehicle. Refuses a vehicle that doesn’t fit, or a second vehicle.'],
        ['`Vehicle`, `VehicleType`', 'A number plate and a type. The type knows the smallest spot size it needs.'],
        ['`SpotSize`', 'The three sizes, in order from small to large.'],
        ['`Ticket`', 'An unchangeable record of vehicle, spot and entry time.'],
        ['`SpotAssignmentStrategy`', 'Picks one spot from the free spots that fit.'],
        ['`PricingStrategy`', 'Turns vehicle type and parked time into a fee.'],
        ['`PaymentMethod`', 'Takes the money. Passed in at exit.'],
      ],
    },
    {
      kind: 'text',
      text: 'Notice that "fee" didn’t become a class. A fee is just a number of paise that `PricingStrategy` works out. **Nouns suggest classes; the jobs decide which ones stay.**',
    },
    { kind: 'heading', text: 'The class diagram' },
    {
      kind: 'text',
      text: 'First the classes that describe the lot itself. A filled diamond means composition: the part is created by the whole and can’t exist without it. An open arrow means association: one class keeps a reference to another. The numbers near each end are multiplicities, as in [Relationships between classes](lesson:class-relationships).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The domain classes of the parking lot',
        width: 800,
        height: 520,
        nodes: [cLot, cLevel, cSpot, cSize, cVehicle, cType, cTicket],
        edges: [
          { id: 'lot-level', from: 'lot', to: 'level', relation: 'composition', fromLabel: '1', toLabel: '1..*', hidden: true },
          { id: 'level-spot', from: 'level', to: 'spot', relation: 'composition', fromLabel: '1', toLabel: '1..*', hidden: true },
          { id: 'spot-size', from: 'spot', to: 'size', relation: 'association', hidden: true },
          { id: 'spot-vehicle', from: 'spot', to: 'vehicle', relation: 'association', toLabel: '0..1', hidden: true },
          { id: 'vehicle-type', from: 'vehicle', to: 'vtype', relation: 'association', hidden: true },
          { id: 'lot-ticket', from: 'lot', to: 'ticket', relation: 'association', toLabel: '*', hidden: true },
          { id: 'ticket-spot', from: 'ticket', to: 'spot', relation: 'association', hidden: true },
          { id: 'ticket-vehicle', from: 'ticket', to: 'vehicle', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'The lot is the entry point',
            caption: '`ParkingLot` has the two operations every barrier needs: `enter` returns a ticket if a spot is free, and `exit` charges the fee and returns it in paise.',
            focus: ['lot'],
          },
          {
            title: 'A lot has levels',
            caption: 'The lot owns one or more levels. A level is created for this lot and is never shared with another one, so the line is a composition.',
            show: ['level', 'lot-level'],
            focus: ['lot', 'level'],
            activeEdges: ['lot-level'],
          },
          {
            title: 'A level has spots',
            caption: '`Level` creates its spots in its own constructor. A spot can’t exist without its level, which is composition again.',
            show: ['spot', 'level-spot'],
            focus: ['level', 'spot'],
            activeEdges: ['level-spot'],
          },
          {
            title: 'Every spot has a size',
            caption: '`SpotSize` is an enum: a fixed list of values. Its order, from SMALL to LARGE, is how a spot decides what fits.',
            show: ['size', 'spot-size'],
            focus: ['spot', 'size'],
            activeEdges: ['spot-size'],
          },
          {
            title: 'A spot holds at most one vehicle',
            caption: 'The multiplicity `0..1` says it: a spot is empty or holds one vehicle. Its `park` method enforces this in code.',
            show: ['vehicle', 'spot-vehicle'],
            focus: ['spot', 'vehicle'],
            activeEdges: ['spot-vehicle'],
          },
          {
            title: 'A vehicle has a type',
            caption: '`VehicleType` is another enum. Each value also stores the smallest spot size it needs, so the fit rule lives in one place.',
            show: ['vtype', 'vehicle-type'],
            focus: ['vehicle', 'vtype'],
            activeEdges: ['vehicle-type'],
          },
          {
            title: 'Tickets tie it together',
            caption: 'A ticket refers to one vehicle and one spot, plus the entry time. The lot keeps every unpaid ticket in a map from ticket ID to ticket, which `*` shows.',
            show: ['ticket', 'lot-ticket', 'ticket-spot', 'ticket-vehicle'],
            focus: ['lot', 'ticket', 'spot', 'vehicle'],
            activeEdges: ['lot-ticket', 'ticket-spot', 'ticket-vehicle'],
          },
          {
            title: 'The whole lot',
            caption: 'Ownership runs down one side: lot, levels, spots. Tickets only point at a vehicle and a spot. The fit rule needs just two facts, the spot’s size and the vehicle type’s smallest size, so it lives in one method: `fits`.',
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the rules that change. The mall will want new rates one day, and maybe a different way to choose spots. If those rules sit inside `ParkingLot`, every change means editing and retesting the class that runs the barriers. So each rule goes behind an interface, like the board screwed onto the wall, and the lot holds one object of each.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two strategies and a payment method plug into the lot',
        width: 800,
        height: 410,
        nodes: [sPayment, sLot, sAssign, sSmallest, sPricing, sHourly],
        edges: [
          { id: 'lot-assign', from: 'lot2', to: 'assign', relation: 'association', hidden: true },
          { id: 'smallest-assign', from: 'smallest', to: 'assign', relation: 'implements', hidden: true },
          { id: 'lot-pricing', from: 'lot2', to: 'pricing', relation: 'association', hidden: true },
          { id: 'hourly-pricing', from: 'hourly', to: 'pricing', relation: 'implements', hidden: true },
          { id: 'lot-pay', from: 'lot2', to: 'pay', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'The lot holds two rules',
            caption: 'Besides its levels, `ParkingLot` has two fields: one for choosing spots and one for pricing. Both are typed as interfaces.',
            focus: ['lot2'],
          },
          {
            title: 'The spot choice contract',
            caption: '`SpotAssignmentStrategy` has one method. The lot passes it the free spots that fit, level by level, and gets back the one to use.',
            show: ['assign', 'lot-assign'],
            focus: ['lot2', 'assign'],
            activeEdges: ['lot-assign'],
          },
          {
            title: 'One way to choose',
            caption: '`SmallestFitStrategy` implements it: the smallest spot that fits wins, and the nearest one wins a tie. A different rule would be one more class.',
            show: ['smallest', 'smallest-assign'],
            focus: ['smallest', 'assign'],
            activeEdges: ['smallest-assign'],
          },
          {
            title: 'The pricing contract',
            caption: '`PricingStrategy` has one method: given a vehicle type and how long it stayed, return the fee in paise.',
            show: ['pricing', 'lot-pricing'],
            focus: ['lot2', 'pricing'],
            activeEdges: ['lot-pricing'],
          },
          {
            title: 'One way to price',
            caption: '`HourlyPricing` charges a rate for every started hour, looked up by vehicle type. Weekend rates or a free first 15 minutes would be other classes: new boards for the same wall.',
            show: ['hourly', 'hourly-pricing'],
            focus: ['hourly', 'pricing'],
            activeEdges: ['hourly-pricing'],
          },
          {
            title: 'Payment is passed in',
            caption: 'The dashed arrow is a dependency: `exit` receives a `PaymentMethod` as a parameter, uses it once and forgets it. The lot never stores a driver’s payment details.',
            show: ['pay', 'lot-pay'],
            focus: ['lot2', 'pay'],
            activeEdges: ['lot-pay'],
          },
          {
            title: 'Three plug points',
            caption: 'Every arrow from the lot ends at an interface. Choosing a spot, pricing and payment can each change without anyone editing `ParkingLot`.',
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The lot knows that a rule exists, never which rule it is. **That one gap is what lets the rules change without touching the barriers.**',
    },
    { kind: 'heading', text: 'Key flow: Priya drives in' },
    {
      kind: 'text',
      text: 'Before writing code, walk the two main flows with objects. It’s 6:05 pm. Ravi’s scooter already sits in spot `0-S1`. Priya’s car, `KA01MX4321`, reaches the entry barrier.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Priya’s car enters and gets a ticket',
        width: 800,
        height: 370,
        nodes: [rCode, rLot, rStrategy, rSpot],
        edges: [
          { id: 'c-l', from: 'code', to: 'lot' },
          { id: 'l-s', from: 'lot', to: 'strategy' },
          { id: 'l-p', from: 'lot', to: 'spot' },
        ],
        steps: [
          {
            title: 'The barrier calls enter',
            caption: 'The barrier gets the plate and calls `lot.enter(car, 18:05)`.',
            focus: ['code', 'lot'],
            activeEdges: ['c-l'],
            packets: [{ path: ['code', 'lot'], label: 'enter(KA01MX4321)' }],
          },
          {
            title: 'Is this car already inside?',
            caption: 'First the lot checks its unpaid tickets for this plate. Only Ravi’s scooter is inside, so the car may go on. A plate that’s already parked would be refused here with an error, which catches a misread plate or a copied ticket.',
            focus: ['lot'],
            nodeState: { lot: { tone: 'busy', badge: 'checking plate' } },
            inspect: [{ label: 'lot.activeTickets', content: 'T1 -> KA05EF1122 in 0-S1', language: 'text' }],
          },
          {
            title: 'The lot lists spots that fit',
            caption: 'The lot walks its levels in order and keeps every spot that is free and fits a car. `0-S1` is taken by Ravi’s scooter, and a small spot wouldn’t fit a car anyway.',
            focus: ['lot'],
            nodeState: { lot: { tone: 'busy', badge: 'filtering' } },
            inspect: [
              {
                label: 'Free spots that fit a car',
                content: '0-C1  COMPACT  level 0\n0-C2  COMPACT  level 0\n0-L1  LARGE    level 0\n1-C1  COMPACT  level 1\n1-L1  LARGE    level 1',
                language: 'text',
              },
            ],
          },
          {
            title: 'The lot asks the strategy',
            caption: 'The lot doesn’t decide which spot is best. It passes the five candidates to its strategy, the way a barrier would ask the attendant.',
            focus: ['lot', 'strategy'],
            activeEdges: ['l-s'],
            packets: [{ path: ['lot', 'strategy'], label: 'pick(5 spots)' }],
          },
          {
            title: 'Smallest fit, nearest first',
            caption: 'COMPACT is the smallest size in the list. Three compact spots tie, so the first one wins: `0-C1`, on the lowest level.',
            focus: ['lot', 'strategy'],
            activeEdges: ['l-s'],
            packets: [{ path: ['strategy', 'lot'], label: '0-C1', tone: 'response' }],
          },
          {
            title: 'The spot takes the car',
            caption: 'The lot calls `park` on the chosen spot. The spot checks again that it’s free and that the car fits, then stores the car.',
            focus: ['lot', 'spot'],
            activeEdges: ['l-p'],
            nodeState: { spot: { tone: 'ok', badge: 'taken' } },
            packets: [{ path: ['lot', 'spot'], label: 'park(KA01MX4321)' }],
            inspect: [{ label: 'c1 (spot 0-C1)', content: 'size    = COMPACT\nvehicle = KA01MX4321', language: 'text' }],
          },
          {
            title: 'A ticket is created',
            caption: 'The lot creates ticket `T2` (Ravi’s scooter got `T1`) and stores it in its map of unpaid tickets.',
            focus: ['lot'],
            inspect: [
              { label: 'Ticket T2', content: 'id        = T2\nvehicle   = KA01MX4321 (CAR)\nspot      = 0-C1\nentryTime = 18:05', language: 'text' },
              { label: 'lot.activeTickets', content: 'T1 -> KA05EF1122 in 0-S1\nT2 -> KA01MX4321 in 0-C1', language: 'text' },
            ],
          },
          {
            title: 'The barrier prints the ticket',
            caption: 'The lot returns the ticket. The barrier prints it and lifts.',
            focus: ['code', 'lot'],
            activeEdges: ['c-l'],
            packets: [{ path: ['lot', 'code'], label: 'Ticket T2', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'T2: KA01MX4321 -> 0-C1', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Three objects, three jobs: the lot filters, the strategy chooses, the spot checks and stores. **Nobody does someone else’s job.**',
    },
    { kind: 'heading', text: 'Key flow: Priya leaves' },
    {
      kind: 'text',
      text: 'At 8:40 pm the movie is over. Priya drives to the exit booth, hands over ticket `T2` and scans the UPI QR code.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Priya pays and leaves',
        width: 800,
        height: 400,
        nodes: [xCode, xLot, xPricing, xUpi, xSpot],
        edges: [
          { id: 'c-l', from: 'code', to: 'lot' },
          { id: 'l-pr', from: 'lot', to: 'pricing' },
          { id: 'l-up', from: 'lot', to: 'upi' },
          { id: 'l-sp', from: 'lot', to: 'spot' },
        ],
        steps: [
          {
            title: 'The booth calls exit',
            caption: 'The exit booth calls `lot.exit("T2", 20:40, upi)`.',
            focus: ['code', 'lot'],
            activeEdges: ['c-l'],
            packets: [{ path: ['code', 'lot'], label: 'exit(T2)' }],
          },
          {
            title: 'The lot finds the ticket',
            caption: 'The lot looks up `T2` in its map. An unknown ticket would stop here with an error. The car stayed from 18:05 to 20:40: 155 minutes.',
            focus: ['lot'],
            inspect: [{ label: 'Ticket T2', content: 'vehicle   = KA01MX4321 (CAR)\nspot      = 0-C1\nentryTime = 18:05\nexit time = 20:40  (155 minutes)', language: 'text' }],
          },
          {
            title: 'The lot asks for the fee',
            caption: 'The lot passes the vehicle type and the parked time to its pricing strategy.',
            focus: ['lot', 'pricing'],
            activeEdges: ['l-pr'],
            packets: [{ path: ['lot', 'pricing'], label: 'feePaise(155 min)' }],
          },
          {
            title: 'Three started hours',
            caption: '155 minutes is 2 hours and 35 minutes, so 3 hours have started. A car pays ₹40, or 4000 paise, for each one: 12000 paise, which is ₹120.',
            focus: ['lot', 'pricing'],
            activeEdges: ['l-pr'],
            packets: [{ path: ['pricing', 'lot'], label: '12000', tone: 'response' }],
            inspect: [{ label: 'HourlyPricing', content: 'started hours = (155 + 59) / 60 = 3\nfee           = 3 x 4000 = 12000 paise (₹120)', language: 'text' }],
          },
          {
            title: 'Priya pays by UPI',
            caption: 'The lot calls `pay(12000)` on the payment method it was given.',
            focus: ['lot', 'upi'],
            activeEdges: ['l-up'],
            packets: [{ path: ['lot', 'upi'], label: 'pay(12000)' }],
            inspect: [{ label: 'Console', content: 'UPI payment of ₹120 received', language: 'text' }],
          },
          {
            title: 'Payment accepted',
            caption: 'The payment returns `true`. Had it returned `false`, the lot would throw an error and keep both the ticket and the spot, so Priya could try again.',
            focus: ['lot', 'upi'],
            activeEdges: ['l-up'],
            packets: [{ path: ['upi', 'lot'], label: 'true', tone: 'response' }],
          },
          {
            title: 'The spot is freed',
            caption: 'Only now does the lot free the spot and delete the ticket. Freeing first and charging second would let a car with a failed payment drive away for nothing.',
            focus: ['lot', 'spot'],
            activeEdges: ['l-sp'],
            nodeState: { spot: { tone: 'ok', badge: 'free' } },
            packets: [{ path: ['lot', 'spot'], label: 'free()' }],
            inspect: [
              { label: 'c1 (spot 0-C1)', content: 'size    = COMPACT\nvehicle = none', language: 'text' },
              { label: 'lot.activeTickets', content: 'T1 -> KA05EF1122 in 0-S1\n(T2 removed)', language: 'text' },
            ],
          },
          {
            title: 'The barrier lifts',
            caption: 'The lot returns the fee to the booth, which prints a receipt and lifts the barrier.',
            focus: ['code', 'lot'],
            activeEdges: ['c-l'],
            packets: [{ path: ['lot', 'code'], label: '12000', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'T2 paid ₹120, barrier opens', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The order of those last steps is the whole point. **Charge first, free the spot second.**\n\nTo see why, replay the same exit on a bad evening. Priya’s bank is down, and her UPI app says no.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same exit, but the payment fails',
        width: 800,
        height: 400,
        nodes: [xCode, xLot, xPricing, xUpi, xSpot],
        edges: [
          { id: 'c-l', from: 'code', to: 'lot' },
          { id: 'l-pr', from: 'lot', to: 'pricing' },
          { id: 'l-up', from: 'lot', to: 'upi' },
        ],
        steps: [
          {
            title: 'The booth calls exit',
            caption: 'It’s 8:40 pm again. The booth calls `lot.exit("T2", 20:40, upi)`, and the lot finds ticket `T2` and works out 155 minutes, exactly as before.',
            focus: ['code', 'lot'],
            activeEdges: ['c-l'],
            packets: [{ path: ['code', 'lot'], label: 'exit(T2)' }],
          },
          {
            title: 'The fee is ₹120',
            caption: 'The pricing strategy turns 155 minutes for a car into 12000 paise, the same ₹120.',
            focus: ['lot', 'pricing'],
            activeEdges: ['l-pr'],
            packets: [
              { path: ['lot', 'pricing'], label: 'feePaise(155 min)' },
              { path: ['pricing', 'lot'], label: '12000', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The lot asks for payment',
            caption: 'The lot calls `pay(12000)` on the payment method. Nothing has been freed or deleted yet.',
            focus: ['lot', 'upi', 'spot'],
            activeEdges: ['l-up'],
            nodeState: { spot: { tone: 'busy', badge: 'taken' } },
            packets: [{ path: ['lot', 'upi'], label: 'pay(12000)' }],
          },
          {
            title: 'The payment is declined',
            caption: 'The bank doesn’t answer, so `pay` returns `false`.',
            focus: ['lot', 'upi'],
            activeEdges: ['l-up'],
            nodeState: { upi: { tone: 'error', badge: 'declined' } },
            packets: [{ path: ['upi', 'lot'], label: 'false', tone: 'error' }],
          },
          {
            title: 'Nothing changes',
            caption: 'The lot throws "Payment failed for T2" before it touches the spot or the ticket. The barrier stays down, `0-C1` still holds Priya’s car and `T2` is still valid, so she can pay another way and the normal exit runs to the end.',
            focus: ['code', 'lot', 'spot'],
            activeEdges: ['c-l'],
            nodeState: { spot: { tone: 'busy', badge: 'still taken' }, lot: { tone: 'error', badge: 'exception' } },
            packets: [{ path: ['lot', 'code'], label: 'Payment failed', tone: 'error' }],
            inspect: [
              { label: 'c1 (spot 0-C1)', content: 'size    = COMPACT\nvehicle = KA01MX4321', language: 'text' },
              { label: 'lot.activeTickets', content: 'T1 -> KA05EF1122 in 0-S1\nT2 -> KA01MX4321 in 0-C1', language: 'text' },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'Each class below lives in its own file, in dependency order: every class uses only classes shown before it. Money is in whole paise, as everywhere in this course, so ₹40 is stored as `4000`.\n\nStart with the spot sizes. In Java, enum values are ordered by how they’re declared, and `compareTo` compares those positions. The TypeScript version is a union of strings, plus a small function that gives each size its position.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SpotSize.java',
      caption: 'Spot sizes, smallest first. The order is the fit rule.',
      code: `public enum SpotSize {
    SMALL,
    COMPACT,
    LARGE
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'spotSize.ts',
          code: `type SpotSize = 'SMALL' | 'COMPACT' | 'LARGE';

/** The position of a size in the order SMALL, COMPACT, LARGE. */
function sizeRank(size: SpotSize): number {
  return ['SMALL', 'COMPACT', 'LARGE'].indexOf(size);
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each vehicle type knows the smallest spot it needs. Keeping that fact on the type means there’s exactly one place to change when a new type, say a minibus, shows up.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'VehicleType.java',
      caption: 'Vehicle types, each with the smallest spot size it needs.',
      code: `public enum VehicleType {
    TWO_WHEELER(SpotSize.SMALL),
    CAR(SpotSize.COMPACT),
    VAN(SpotSize.LARGE);

    private final SpotSize smallestSpot;

    VehicleType(SpotSize smallestSpot) {
        this.smallestSpot = smallestSpot;
    }

    public SpotSize getSmallestSpot() {
        return smallestSpot;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'vehicleType.ts',
          code: `type VehicleType = 'TWO_WHEELER' | 'CAR' | 'VAN';

function getSmallestSpot(type: VehicleType): SpotSize {
  switch (type) {
    case 'TWO_WHEELER':
      return 'SMALL';
    case 'CAR':
      return 'COMPACT';
    case 'VAN':
      return 'LARGE';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A vehicle is just a number plate and a type, and it never changes. In Java that’s a **record**: a class whose fields are fixed at creation, with accessor methods named after the fields (`vehicle.plate()`). The TypeScript version uses public `readonly` fields with the same names (`vehicle.plate`).',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Vehicle.java',
      caption: 'An unchangeable value: plate and type.',
      code: `public record Vehicle(String plate, VehicleType type) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'vehicle.ts',
          code: `class Vehicle {
  readonly plate: string;
  readonly type: VehicleType;

  constructor(plate: string, type: VehicleType) {
    this.plate = plate;
    this.type = type;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A spot protects its own rules. `park` refuses a second vehicle and a vehicle that is too big, even if a caller forgets to check first. The `vehicle` field is `null` while the spot is free.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ParkingSpot.java',
      caption: 'One space. It refuses vehicles that break its rules.',
      code: `public class ParkingSpot {
    private final String id;
    private final SpotSize size;
    private Vehicle vehicle; // null while the spot is free

    public ParkingSpot(String id, SpotSize size) {
        this.id = id;
        this.size = size;
    }

    public String getId() {
        return id;
    }

    public SpotSize getSize() {
        return size;
    }

    public boolean isFree() {
        return vehicle == null;
    }

    public boolean fits(Vehicle vehicle) {
        return size.compareTo(vehicle.type().getSmallestSpot()) >= 0;
    }

    public void park(Vehicle vehicle) {
        if (!isFree()) {
            throw new IllegalStateException(id + " is already taken");
        }
        if (!fits(vehicle)) {
            throw new IllegalArgumentException(vehicle.plate() + " does not fit in " + id);
        }
        this.vehicle = vehicle;
    }

    public void free() {
        vehicle = null;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'parkingSpot.ts',
          code: `class ParkingSpot {
  private readonly id: string;
  private readonly size: SpotSize;
  private vehicle: Vehicle | null = null;

  constructor(id: string, size: SpotSize) {
    this.id = id;
    this.size = size;
  }

  getId(): string {
    return this.id;
  }

  getSize(): SpotSize {
    return this.size;
  }

  isFree(): boolean {
    return this.vehicle === null;
  }

  fits(vehicle: Vehicle): boolean {
    return sizeRank(this.size) >= sizeRank(getSmallestSpot(vehicle.type));
  }

  park(vehicle: Vehicle): void {
    if (!this.isFree()) {
      throw new Error(\`\${this.id} is already taken\`);
    }
    if (!this.fits(vehicle)) {
      throw new RangeError(\`\${vehicle.plate} does not fit in \${this.id}\`);
    }
    this.vehicle = vehicle;
  }

  free(): void {
    this.vehicle = null;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Read `fits` out loud: "my size is at least the smallest size this vehicle needs". A scooter needs SMALL, so it fits everywhere. A van needs LARGE, so it fits only a large spot. That one line is the whole fit rule.\n\nA level creates its own spots, which is what makes the relationship a composition. Spot IDs combine the level number, a size letter and a counter: `0-C2` is the second compact spot on level 0. `getSpots` returns a read-only copy, so no caller can add or remove spots behind the level’s back.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Level.java',
      caption: 'One floor. It creates and owns its spots.',
      code: `import java.util.ArrayList;
import java.util.List;

public class Level {
    private final int number;
    private final List<ParkingSpot> spots = new ArrayList<>();

    public Level(int number, int small, int compact, int large) {
        this.number = number;
        addSpots(SpotSize.SMALL, "S", small);
        addSpots(SpotSize.COMPACT, "C", compact);
        addSpots(SpotSize.LARGE, "L", large);
    }

    private void addSpots(SpotSize size, String letter, int count) {
        for (int i = 1; i <= count; i++) {
            spots.add(new ParkingSpot(number + "-" + letter + i, size));
        }
    }

    public int getNumber() {
        return number;
    }

    public List<ParkingSpot> getSpots() {
        return List.copyOf(spots);
    }

    public long freeCount(SpotSize size) {
        return spots.stream().filter(s -> s.isFree() && s.getSize() == size).count();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'level.ts',
          code: `class Level {
  private readonly number: number;
  private readonly spots: ParkingSpot[] = [];

  constructor(number: number, small: number, compact: number, large: number) {
    this.number = number;
    this.addSpots('SMALL', 'S', small);
    this.addSpots('COMPACT', 'C', compact);
    this.addSpots('LARGE', 'L', large);
  }

  private addSpots(size: SpotSize, letter: string, count: number): void {
    for (let i = 1; i <= count; i++) {
      this.spots.push(new ParkingSpot(\`\${this.number}-\${letter}\${i}\`, size));
    }
  }

  getNumber(): number {
    return this.number;
  }

  getSpots(): readonly ParkingSpot[] {
    return [...this.spots];
  }

  freeCount(size: SpotSize): number {
    return this.spots.filter((s) => s.isFree() && s.getSize() === size).length;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A ticket never changes after the barrier prints it, so it’s a record too. `Instant` is Java’s type for a point in time. TypeScript uses the built-in `Date`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Ticket.java',
      caption: 'Who parked where, and when.',
      code: `import java.time.Instant;

public record Ticket(String id, Vehicle vehicle, ParkingSpot spot, Instant entryTime) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'ticket.ts',
          code: `class Ticket {
  readonly id: string;
  readonly vehicle: Vehicle;
  readonly spot: ParkingSpot;
  readonly entryTime: Date;

  constructor(id: string, vehicle: Vehicle, spot: ParkingSpot, entryTime: Date) {
    this.id = id;
    this.vehicle = vehicle;
    this.spot = spot;
    this.entryTime = entryTime;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the first strategy interface: the attendant’s instruction. Notice how little it asks of an implementation. The lot has already removed taken spots and spots that are too small, so a strategy only expresses a preference. `Optional` is Java’s way to say "maybe no result". TypeScript returns `ParkingSpot | null`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SpotAssignmentStrategy.java',
      caption: 'The contract for choosing a spot.',
      code: `import java.util.List;
import java.util.Optional;

public interface SpotAssignmentStrategy {
    /** Picks one spot from free spots that fit, listed level by level. */
    Optional<ParkingSpot> pick(List<ParkingSpot> spots);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'spotAssignmentStrategy.ts',
          code: `interface SpotAssignmentStrategy {
  /** Picks one spot from free spots that fit, listed level by level. */
  pick(spots: readonly ParkingSpot[]): ParkingSpot | null;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The smallest-fit rule. Only a strictly smaller spot replaces the current best, so on a tie the earlier spot in the list stays. The list is in level order, which makes the earlier spot the nearer one.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmallestFitStrategy.java',
      caption: 'Smallest spot that fits; nearest wins a tie.',
      code: `import java.util.List;
import java.util.Optional;

public class SmallestFitStrategy implements SpotAssignmentStrategy {
    @Override
    public Optional<ParkingSpot> pick(List<ParkingSpot> spots) {
        ParkingSpot best = null;
        for (ParkingSpot spot : spots) {
            if (best == null || spot.getSize().compareTo(best.getSize()) < 0) {
                best = spot;
            }
        }
        return Optional.ofNullable(best);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'smallestFitStrategy.ts',
          code: `class SmallestFitStrategy implements SpotAssignmentStrategy {
  pick(spots: readonly ParkingSpot[]): ParkingSpot | null {
    let best: ParkingSpot | null = null;
    for (const spot of spots) {
      if (best === null || sizeRank(spot.getSize()) < sizeRank(best.getSize())) {
        best = spot;
      }
    }
    return best;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Run Priya’s five candidates through it. `0-C1` becomes the best. `0-C2` is the same size, not smaller, so it loses. The large spots are bigger, so they lose too. Why prefer the smallest spot? Because a car in a large spot might be the reason a van gets turned away an hour later.\n\nThe pricing contract comes next: the rate board. `Duration` is Java’s type for an amount of time. TypeScript has no such type, so its version takes whole minutes.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PricingStrategy.java',
      caption: 'The contract for working out a fee.',
      code: `import java.time.Duration;

public interface PricingStrategy {
    long feePaise(VehicleType type, Duration parked);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'pricingStrategy.ts',
          code: `interface PricingStrategy {
  feePaise(type: VehicleType, parkedMinutes: number): number;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Hourly pricing counts every started hour, with a minimum of one. Adding 59 before dividing by 60 rounds up: 60 minutes is 1 hour, 61 minutes is 2, and Priya’s 155 minutes are 3. The Java constructor checks that every vehicle type has a rate. In TypeScript, the type `Record<VehicleType, number>` already forces all three keys at compile time.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'HourlyPricing.java',
      caption: 'A rate for every started hour, per vehicle type.',
      code: `import java.time.Duration;
import java.util.Map;

public class HourlyPricing implements PricingStrategy {
    private final Map<VehicleType, Long> paisePerHour;

    public HourlyPricing(Map<VehicleType, Long> paisePerHour) {
        for (VehicleType type : VehicleType.values()) {
            if (!paisePerHour.containsKey(type)) {
                throw new IllegalArgumentException("No hourly rate for " + type);
            }
        }
        this.paisePerHour = Map.copyOf(paisePerHour);
    }

    @Override
    public long feePaise(VehicleType type, Duration parked) {
        long startedHours = (parked.toMinutes() + 59) / 60;
        return Math.max(1, startedHours) * paisePerHour.get(type);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'hourlyPricing.ts',
          code: `class HourlyPricing implements PricingStrategy {
  private readonly paisePerHour: Readonly<Record<VehicleType, number>>;

  constructor(paisePerHour: Record<VehicleType, number>) {
    this.paisePerHour = { ...paisePerHour };
  }

  feePaise(type: VehicleType, parkedMinutes: number): number {
    const startedHours = Math.floor((parkedMinutes + 59) / 60);
    return Math.max(1, startedHours) * this.paisePerHour[type];
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that the whole fee is whole-number math on paise: no decimals, so no rounding surprises. `Map.copyOf` takes a private copy of the rates, so whoever built the map can’t change the board after it’s up.\n\nThe payment contract is the one from [Abstraction and interfaces](lesson:abstraction-and-interfaces): take an amount in paise and say whether it worked.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PaymentMethod.java',
      caption: 'Anything that can take money.',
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
      text: 'Finally the lot. Read `enter` and `exit` against the two flow diagrams above. Three details matter.',
    },
    {
      kind: 'list',
      items: [
        '`enter` refuses a plate that is already inside. This catches a misread plate or a copied ticket.',
        '`exit` charges before it frees the spot, so a failed payment changes nothing.',
        'In Java, both methods are `synchronized`: only one thread at a time can run them on this lot. The concurrency section explains why. The TypeScript version needs no lock, because JavaScript runs one function to the end before it starts another.',
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ParkingLot.java',
      caption: 'The entry point: finds spots, issues tickets, charges fees.',
      code: `import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public class ParkingLot {
    private final List<Level> levels;
    private final SpotAssignmentStrategy assignment;
    private final PricingStrategy pricing;
    private final Map<String, Ticket> activeTickets = new HashMap<>();
    private int nextTicketNumber = 1;

    public ParkingLot(List<Level> levels, SpotAssignmentStrategy assignment, PricingStrategy pricing) {
        this.levels = List.copyOf(levels);
        this.assignment = assignment;
        this.pricing = pricing;
    }

    public synchronized Optional<Ticket> enter(Vehicle vehicle, Instant at) {
        for (Ticket ticket : activeTickets.values()) {
            if (ticket.vehicle().plate().equals(vehicle.plate())) {
                throw new IllegalStateException(vehicle.plate() + " is already parked");
            }
        }
        Optional<ParkingSpot> chosen = assignment.pick(freeSpotsFor(vehicle));
        if (chosen.isEmpty()) {
            return Optional.empty();
        }
        ParkingSpot spot = chosen.get();
        spot.park(vehicle);
        Ticket ticket = new Ticket("T" + nextTicketNumber++, vehicle, spot, at);
        activeTickets.put(ticket.id(), ticket);
        return Optional.of(ticket);
    }

    public synchronized long exit(String ticketId, Instant at, PaymentMethod payment) {
        Ticket ticket = activeTickets.get(ticketId);
        if (ticket == null) {
            throw new IllegalArgumentException("Unknown ticket " + ticketId);
        }
        if (at.isBefore(ticket.entryTime())) {
            throw new IllegalArgumentException("Exit time is before entry time");
        }
        Duration parked = Duration.between(ticket.entryTime(), at);
        long fee = pricing.feePaise(ticket.vehicle().type(), parked);
        if (!payment.pay(fee)) {
            throw new IllegalStateException("Payment failed for " + ticketId);
        }
        ticket.spot().free();
        activeTickets.remove(ticketId);
        return fee;
    }

    private List<ParkingSpot> freeSpotsFor(Vehicle vehicle) {
        List<ParkingSpot> result = new ArrayList<>();
        for (Level level : levels) {
            for (ParkingSpot spot : level.getSpots()) {
                if (spot.isFree() && spot.fits(vehicle)) {
                    result.add(spot);
                }
            }
        }
        return result;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'parkingLot.ts',
          code: `class ParkingLot {
  private readonly levels: readonly Level[];
  private readonly assignment: SpotAssignmentStrategy;
  private readonly pricing: PricingStrategy;
  private readonly activeTickets = new Map<string, Ticket>();
  private nextTicketNumber = 1;

  constructor(levels: readonly Level[], assignment: SpotAssignmentStrategy, pricing: PricingStrategy) {
    this.levels = [...levels];
    this.assignment = assignment;
    this.pricing = pricing;
  }

  enter(vehicle: Vehicle, at: Date): Ticket | null {
    for (const ticket of this.activeTickets.values()) {
      if (ticket.vehicle.plate === vehicle.plate) {
        throw new Error(\`\${vehicle.plate} is already parked\`);
      }
    }
    const spot = this.assignment.pick(this.freeSpotsFor(vehicle));
    if (spot === null) {
      return null;
    }
    spot.park(vehicle);
    const ticket = new Ticket(\`T\${this.nextTicketNumber++}\`, vehicle, spot, at);
    this.activeTickets.set(ticket.id, ticket);
    return ticket;
  }

  exit(ticketId: string, at: Date, payment: PaymentMethod): number {
    const ticket = this.activeTickets.get(ticketId);
    if (ticket === undefined) {
      throw new RangeError(\`Unknown ticket \${ticketId}\`);
    }
    if (at.getTime() < ticket.entryTime.getTime()) {
      throw new RangeError('Exit time is before entry time');
    }
    const parkedMinutes = Math.floor((at.getTime() - ticket.entryTime.getTime()) / 60_000);
    const fee = this.pricing.feePaise(ticket.vehicle.type, parkedMinutes);
    if (!payment.pay(fee)) {
      throw new Error(\`Payment failed for \${ticketId}\`);
    }
    ticket.spot.free();
    this.activeTickets.delete(ticketId);
    return fee;
  }

  private freeSpotsFor(vehicle: Vehicle): ParkingSpot[] {
    const result: ParkingSpot[] = [];
    for (const level of this.levels) {
      for (const spot of level.getSpots()) {
        if (spot.isFree() && spot.fits(vehicle)) {
          result.push(spot);
        }
      }
    }
    return result;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice what `ParkingLot` doesn’t contain: no rate, no rule about which spot is best, no size comparison. It asks the strategy, the rate board and the spot. That’s why the class can stay the same while the mall keeps changing its mind.\n\nNow a demo of Saturday evening. Level 0 has one small, two compact and one large spot. Level 1 has one compact and one large. Seven vehicles arrive, Priya leaves after her movie, and one more car arrives. The payment method is written as a lambda: a short function that Java turns into an object implementing the interface, because `PaymentMethod` has a single method.\n\nTwo small helpers keep the demo readable. `time` turns "18:05" into an `Instant` on the mall’s clock, written with its +05:30 offset. `rupees` turns paise into "₹120" for printing.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Saturday evening at the lot, with the printed output.',
      code: `import java.time.Instant;
import java.util.List;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        Level ground = new Level(0, 1, 2, 1); // 0-S1, 0-C1, 0-C2, 0-L1
        Level upper = new Level(1, 0, 1, 1);  // 1-C1, 1-L1
        ParkingLot lot = new ParkingLot(
                List.of(ground, upper),
                new SmallestFitStrategy(),
                new HourlyPricing(Map.of(
                        VehicleType.TWO_WHEELER, 2_000L,
                        VehicleType.CAR, 4_000L,
                        VehicleType.VAN, 8_000L)));

        park(lot, new Vehicle("KA05EF1122", VehicleType.TWO_WHEELER), "18:00");
        park(lot, new Vehicle("KA01MX4321", VehicleType.CAR), "18:05");
        park(lot, new Vehicle("KA02CD3344", VehicleType.CAR), "18:10");
        park(lot, new Vehicle("KA03VN5566", VehicleType.VAN), "18:15");
        park(lot, new Vehicle("KA04GH7788", VehicleType.CAR), "18:20");
        park(lot, new Vehicle("KA51JK9900", VehicleType.CAR), "18:25");
        park(lot, new Vehicle("KA53VN2468", VehicleType.VAN), "18:30");

        PaymentMethod upi = amountPaise -> {
            System.out.println("UPI payment of " + rupees(amountPaise) + " received");
            return true;
        };
        long fee = lot.exit("T2", time("20:40"), upi);
        System.out.println("T2 paid " + rupees(fee) + ", barrier opens");
        System.out.println("Free compact spots on level 0: " + ground.freeCount(SpotSize.COMPACT));

        park(lot, new Vehicle("KA01AB1357", VehicleType.CAR), "20:45");
    }

    private static Instant time(String hhmm) {
        return Instant.parse("2026-03-07T" + hhmm + ":00+05:30");
    }

    private static String rupees(long paise) {
        return paise % 100 == 0 ? "₹" + paise / 100 : String.format("₹%d.%02d", paise / 100, paise % 100);
    }

    private static void park(ParkingLot lot, Vehicle vehicle, String hhmm) {
        lot.enter(vehicle, time(hhmm)).ifPresentOrElse(
                ticket -> System.out.println(ticket.id() + ": " + vehicle.plate() + " -> " + ticket.spot().getId()),
                () -> System.out.println("No free spot for " + vehicle.plate()));
    }
}

// T1: KA05EF1122 -> 0-S1
// T2: KA01MX4321 -> 0-C1
// T3: KA02CD3344 -> 0-C2
// T4: KA03VN5566 -> 0-L1
// T5: KA04GH7788 -> 1-C1
// T6: KA51JK9900 -> 1-L1
// No free spot for KA53VN2468
// UPI payment of ₹120 received
// T2 paid ₹120, barrier opens
// Free compact spots on level 0: 1
// T7: KA01AB1357 -> 0-C1`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function time(hhmm: string): Date {
  return new Date(\`2026-03-07T\${hhmm}:00+05:30\`);
}

function rupees(paise: number): string {
  return paise % 100 === 0 ? \`₹\${paise / 100}\` : \`₹\${(paise / 100).toFixed(2)}\`;
}

function park(lot: ParkingLot, vehicle: Vehicle, hhmm: string): void {
  const ticket = lot.enter(vehicle, time(hhmm));
  if (ticket === null) {
    console.log(\`No free spot for \${vehicle.plate}\`);
  } else {
    console.log(\`\${ticket.id}: \${vehicle.plate} -> \${ticket.spot.getId()}\`);
  }
}

const ground = new Level(0, 1, 2, 1); // 0-S1, 0-C1, 0-C2, 0-L1
const upper = new Level(1, 0, 1, 1); // 1-C1, 1-L1
const lot = new ParkingLot([ground, upper], new SmallestFitStrategy(), new HourlyPricing({ TWO_WHEELER: 2_000, CAR: 4_000, VAN: 8_000 }));

park(lot, new Vehicle('KA05EF1122', 'TWO_WHEELER'), '18:00');
park(lot, new Vehicle('KA01MX4321', 'CAR'), '18:05');
park(lot, new Vehicle('KA02CD3344', 'CAR'), '18:10');
park(lot, new Vehicle('KA03VN5566', 'VAN'), '18:15');
park(lot, new Vehicle('KA04GH7788', 'CAR'), '18:20');
park(lot, new Vehicle('KA51JK9900', 'CAR'), '18:25');
park(lot, new Vehicle('KA53VN2468', 'VAN'), '18:30');

const upi: PaymentMethod = {
  pay(amountPaise: number): boolean {
    console.log(\`UPI payment of \${rupees(amountPaise)} received\`);
    return true;
  },
};
const fee = lot.exit('T2', time('20:40'), upi);
console.log(\`T2 paid \${rupees(fee)}, barrier opens\`);
console.log(\`Free compact spots on level 0: \${ground.freeCount('COMPACT')}\`);

park(lot, new Vehicle('KA01AB1357', 'CAR'), '20:45');

// T1: KA05EF1122 -> 0-S1
// T2: KA01MX4321 -> 0-C1
// T3: KA02CD3344 -> 0-C2
// T4: KA03VN5566 -> 0-L1
// T5: KA04GH7788 -> 1-C1
// T6: KA51JK9900 -> 1-L1
// No free spot for KA53VN2468
// UPI payment of ₹120 received
// T2 paid ₹120, barrier opens
// Free compact spots on level 0: 1
// T7: KA01AB1357 -> 0-C1`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Follow the cars. The 6:20 car (`KA04GH7788`) went to level 1’s compact spot rather than the free large spot on level 0, because smallest fit ranks size above distance. The 6:25 car found no compact spot left, so it took the large spot `1-L1`. That left nothing for the second van at 6:30.\n\nThen Priya left. Her 155 minutes cost ₹120, the lot charged her before freeing anything, and spot `0-C1` became free again. The 8:45 car got that very spot.\n\nHere is the 6:30 van at the barrier, the one the demo turned away.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The second van finds no spot',
        width: 800,
        height: 370,
        nodes: [rCode, rLot, rStrategy],
        edges: [
          { id: 'c-l', from: 'code', to: 'lot' },
          { id: 'l-s', from: 'lot', to: 'strategy' },
        ],
        steps: [
          {
            title: 'The van calls enter',
            caption: 'At 6:30 pm the barrier calls `lot.enter(van, 18:30)` for `KA53VN2468`. The plate isn’t inside yet, so the lot goes on.',
            focus: ['code', 'lot'],
            activeEdges: ['c-l'],
            packets: [{ path: ['code', 'lot'], label: 'enter(KA53VN2468)' }],
          },
          {
            title: 'No spot fits a van',
            caption: 'A van needs a LARGE spot. The first van has `0-L1` and a car took `1-L1` five minutes ago, so the list of free spots that fit is empty.',
            focus: ['lot'],
            nodeState: { lot: { tone: 'warn', badge: '0 spots fit' } },
            inspect: [
              { label: 'Large spots', content: '0-L1  LARGE  KA03VN5566 (VAN)  T4\n1-L1  LARGE  KA51JK9900 (CAR)  T6', language: 'text' },
              { label: 'Free spots that fit a van', content: '(none)', language: 'text' },
            ],
          },
          {
            title: 'Nothing to pick',
            caption: 'The lot still asks its strategy, with an empty list. The strategy has nothing to choose from and returns an empty result.',
            focus: ['lot', 'strategy'],
            activeEdges: ['l-s'],
            packets: [
              { path: ['lot', 'strategy'], label: 'pick(0 spots)' },
              { path: ['strategy', 'lot'], label: 'Optional.empty()', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Full is a normal answer',
            caption: '`enter` returns the empty result, and the barrier shows "No free spot". Nothing was thrown, no spot was touched and no ticket number was used, which is why the 8:45 car still gets `T7`.',
            focus: ['code', 'lot'],
            activeEdges: ['c-l'],
            nodeState: { code: { tone: 'warn', badge: 'no spot' } },
            packets: [{ path: ['lot', 'code'], label: 'Optional.empty()', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'No free spot for KA53VN2468', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'The second van was turned away because a car took the last large spot. How would you stop cars from using large spots while vans may still arrive?',
      answer: 'Write a new strategy. For example, a strategy could refuse a large spot for a car while fewer than two large spots are free, and return no spot instead. That needs to know the vehicle type, so the `pick` method would take the vehicle as a second parameter. `ParkingLot` itself doesn’t change apart from passing the vehicle along.\n\nThe trade-off is real: cars may now be turned away while large spots stand empty. That’s a business decision, which is exactly why it belongs in a replaceable strategy.',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      caption: 'The main decisions, the pattern or principle behind each, and why.',
      columns: ['Decision', 'Pattern or principle', 'Why'],
      rows: [
        ['Spot choice behind `SpotAssignmentStrategy`', '[Strategy](lesson:strategy)', 'The rule changes independently of entry and exit. A new rule is a new class, and `ParkingLot` stays untouched.'],
        ['Pricing behind `PricingStrategy`', 'Strategy, [Open/closed](lesson:open-closed)', 'Rates change more often than anything else. Each scheme can be tested on its own with plain numbers.'],
        ['The lot filters, the strategy only ranks', '[Single responsibility](lesson:single-responsibility)', 'The fit rule lives in one place (`ParkingSpot.fits`). No strategy can put a van in a small spot by mistake.'],
        ['`PaymentMethod` passed to `exit`', '[Dependency inversion](lesson:dependency-inversion)', 'The lot depends on an interface and never stores payment details.'],
        ['`Ticket` and `Vehicle` are unchangeable', '[Value objects](lesson:entities-and-value-objects)', 'A ticket can be shared with a barrier, a receipt printer or a log without anyone changing it.'],
        ['Time passed in as a parameter', '[Testability](lesson:designing-for-testability)', 'The demo and tests control the clock. A real barrier passes the current time.'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** One common design gives `ParkingSpot` subclasses: `CompactSpot`, `LargeSpot` and so on. They would differ only in a size value, so an enum is simpler. Subclasses earn their place only when spot kinds behave differently, such as an electric charging spot that also bills for energy.\n\nAnother option makes `ParkingLot` a [Singleton](lesson:singleton), since there is "one lot". That makes tests share one global object, and it breaks the day the company runs a second mall. Creating one lot in `main` and passing it around gives the same result without those costs.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'Back to Saturday, 6:20 pm. Two cars reach the two entry barriers at the same moment, and only one compact spot, `1-C1`, is left. Each barrier runs on its own thread. Without a lock, both could call `freeSpotsFor` at the same moment, both see `1-C1` free, and both pick it. This is the check-then-act race from [Concurrency basics](lesson:concurrency-basics).\n\nThe spot’s own check in `park` doesn’t save us, because it’s check-then-act too. Both threads can see `isFree()` return `true` before either stores its car. One car would then overwrite the other in the spot’s record, and two drivers would hold tickets for the same spot.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two barriers, one compact spot: without and with the lock',
        width: 800,
        height: 400,
        nodes: [kGateA, kGateB, kLot, kCompact, kLarge],
        edges: [
          { id: 'a-l', from: 'gateA', to: 'lot' },
          { id: 'b-l', from: 'gateB', to: 'lot' },
          { id: 'l-c', from: 'lot', to: 'compact' },
          { id: 'l-g', from: 'lot', to: 'large' },
        ],
        steps: [
          {
            title: 'Two cars, one compact spot',
            caption: 'It’s 6:20 pm. Two cars reach the two entry barriers at the same moment, and each barrier runs on its own thread. The only compact spot left is `1-C1`. First, watch what happens without a lock.',
            nodeState: { compact: { tone: 'ok', badge: 'free' }, large: { tone: 'ok', badge: 'free' } },
            inspect: [{ label: 'Free spots that fit a car', content: '1-C1  COMPACT  level 1\n1-L1  LARGE    level 1', language: 'text' }],
          },
          {
            title: 'No lock: both look at once',
            caption: 'Both barriers call `enter` together. Both threads walk the levels at the same moment, both see `1-C1` free, and the strategy picks it for both, because it’s the smallest spot that fits.',
            focus: ['gateA', 'gateB', 'lot'],
            activeEdges: ['a-l', 'b-l'],
            nodeState: { lot: { tone: 'warn', badge: 'no lock' } },
            packets: [
              { path: ['gateA', 'lot'], label: 'enter(KA04GH7788)' },
              { path: ['gateB', 'lot'], label: 'enter(KA51JK9900)' },
            ],
          },
          {
            title: 'Two cars, one spot',
            caption: 'Both threads call `park` on `1-C1`. Each `isFree()` check passes before the other thread stores its car, so one car overwrites the other in the spot’s record.',
            focus: ['lot', 'compact'],
            activeEdges: ['l-c'],
            nodeState: { lot: { tone: 'warn', badge: 'no lock' }, compact: { tone: 'error', badge: 'two cars' } },
            packets: [
              { path: ['lot', 'compact'], label: 'park(KA04GH7788)' },
              { path: ['lot', 'compact'], label: 'park(KA51JK9900)' },
            ],
          },
          {
            title: 'Two tickets, one spot',
            caption: 'Both calls finish and both barriers print a ticket for `1-C1`. Two drivers now hold tickets for the same spot, and one of them will find another car in it.',
            focus: ['gateA', 'gateB', 'lot', 'compact'],
            activeEdges: ['a-l', 'b-l'],
            nodeState: { compact: { tone: 'error', badge: '2 tickets' } },
            packets: [
              { path: ['lot', 'gateA'], label: 'Ticket: 1-C1', tone: 'error' },
              { path: ['lot', 'gateB'], label: 'Ticket: 1-C1', tone: 'error' },
            ],
            inspect: [{ label: 'Tickets printed', content: 'KA04GH7788 -> 1-C1\nKA51JK9900 -> 1-C1   <- same spot', language: 'text' }],
          },
          {
            title: 'With synchronized: one at a time',
            caption: 'Now the real code, where `enter` is `synchronized`. Both barriers call it at the same moment again. Say barrier A gets the lot’s lock first. Barrier B’s thread must wait until A’s call has finished.',
            focus: ['gateA', 'gateB', 'lot'],
            activeEdges: ['a-l', 'b-l'],
            nodeState: {
              lot: { tone: 'busy', badge: 'locked by A' },
              gateB: { tone: 'warn', badge: 'waiting' },
              compact: { tone: 'ok', badge: 'free' },
              large: { tone: 'ok', badge: 'free' },
            },
            packets: [
              { path: ['gateA', 'lot'], label: 'enter(KA04GH7788)' },
              { path: ['gateB', 'lot'], label: 'enter(KA51JK9900)' },
            ],
          },
          {
            title: 'A parks in 1-C1',
            caption: 'Inside the lock, A’s call lists the free spots that fit, the strategy picks `1-C1` as it did for Priya, and the spot takes the car. No other thread can look at the spots meanwhile.',
            focus: ['lot', 'compact'],
            activeEdges: ['l-c'],
            nodeState: {
              lot: { tone: 'busy', badge: 'locked by A' },
              gateB: { tone: 'warn', badge: 'waiting' },
              compact: { tone: 'ok', badge: 'taken' },
            },
            packets: [{ path: ['lot', 'compact'], label: 'park(KA04GH7788)' }],
          },
          {
            title: 'A gets its ticket',
            caption: 'A’s call returns ticket `T5` and releases the lock. Only now can barrier B’s call start.',
            focus: ['gateA', 'lot'],
            activeEdges: ['a-l'],
            nodeState: {
              gateA: { tone: 'ok', badge: 'T5' },
              gateB: { tone: 'warn', badge: 'waiting' },
              compact: { tone: 'ok', badge: 'taken' },
            },
            packets: [{ path: ['lot', 'gateA'], label: 'Ticket T5', tone: 'response' }],
          },
          {
            title: 'B looks again',
            caption: 'B’s call now holds the lock. It walks the levels and finds `1-C1` taken. The only free spot that fits a car is the large spot `1-L1`, so the strategy returns that.',
            focus: ['lot', 'compact', 'large'],
            nodeState: {
              lot: { tone: 'busy', badge: 'locked by B' },
              compact: { tone: 'ok', badge: 'taken' },
              large: { tone: 'ok', badge: 'free' },
            },
            inspect: [{ label: 'Free spots that fit a car', content: '1-L1  LARGE    level 1', language: 'text' }],
          },
          {
            title: 'B parks in 1-L1',
            caption: 'The large spot checks that it’s free and that the car fits, then stores the car.',
            focus: ['lot', 'large'],
            activeEdges: ['l-g'],
            nodeState: {
              lot: { tone: 'busy', badge: 'locked by B' },
              compact: { tone: 'ok', badge: 'taken' },
              large: { tone: 'ok', badge: 'taken' },
            },
            packets: [{ path: ['lot', 'large'], label: 'park(KA51JK9900)' }],
          },
          {
            title: 'One car per spot',
            caption: 'B gets ticket `T6`. The lock turned two overlapping calls into one after the other, so each car got its own spot, the same result the demo printed.',
            focus: ['gateB', 'lot'],
            activeEdges: ['b-l'],
            nodeState: {
              gateA: { tone: 'ok', badge: 'T5' },
              gateB: { tone: 'ok', badge: 'T6' },
              compact: { tone: 'ok', badge: 'taken' },
              large: { tone: 'ok', badge: 'taken' },
            },
            packets: [{ path: ['lot', 'gateB'], label: 'Ticket T6', tone: 'response' }],
            inspect: [{ label: 'lot.activeTickets', content: 'T1 to T4 (as before)\nT5 -> KA04GH7788 in 1-C1\nT6 -> KA51JK9900 in 1-L1', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Marking `enter` and `exit` as `synchronized` fixes it. Oracle’s Java tutorial puts it plainly: "it is not possible for two invocations of synchronized methods on the same object to interleave." One barrier finishes choosing and parking before the other starts. Choosing a spot takes far less time than lifting a barrier, so one lock costs nothing anyone would notice.\n\nFor a huge garage, one lock per level would let barriers on different levels work in parallel. Another option is for a spot to claim itself atomically, with a compare-and-set, and for the barrier to retry with the next candidate if it loses. [Designing thread-safe classes](lesson:thread-safe-design) covers both. Both are harder to get right, so start with the single lock and measure first.',
    },
    {
      kind: 'text',
      text: 'One subtle point: `Level.freeCount` reads spots without holding the lot’s lock. A display board on another thread could show an out-of-date number. That’s fine for a "Level 1: 4 free" sign. If an exact count matters, add a `synchronized` method on `ParkingLot` that returns it.',
    },
    {
      kind: 'list',
      items: [
        '**Lot full:** `enter` returns an empty result instead of throwing. Being full is a normal answer on a Saturday evening, not a bug.',
        '**Unknown or reused ticket:** `exit` throws, because the ticket was removed after the first payment.',
        '**Failed payment:** `exit` throws before freeing anything. The ticket stays valid for another attempt.',
        '**Same plate twice:** `enter` refuses it.',
        '**Clock goes backward:** `exit` refuses an exit time before the entry time instead of charging a strange fee.',
        '**Under a minute:** rounding up already turns 2 minutes into one hour. `Math.max(1, …)` covers the last gap: `toMinutes()` drops the seconds, so a car that turns around within a minute has 0 minutes parked, and still pays for one hour, ₹40.',
      ],
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'table',
      caption: 'Likely follow-up requirements and where each one plugs in.',
      columns: ['New requirement', 'Change'],
      rows: [
        ['Weekend rates, or the first 15 minutes free', 'A new `PricingStrategy` class: a new board for the same wall. Nothing else changes.'],
        ['Electric charging spots', 'A `chargingSpot` flag or subclass of `ParkingSpot`, a vehicle property for electric cars, and a fit rule that uses both.'],
        ['Display boards at each entrance', 'An observer: the lot notifies boards after each `enter` and `exit`. See [Observer](lesson:observer).'],
        ['Reservations', 'A reserved spot isn’t free for anyone else. A `Reservation` record and a check in `freeSpotsFor`.'],
        ['Tickets that survive a restart', 'Store tickets behind a `TicketRepository` interface. See [Repository](lesson:repository-pattern).'],
      ],
    },
  ],
  takeaways: [
    'Ask clarifying questions first: vehicle and spot types, how spots are chosen, how fees work, and whether barriers run at the same time.',
    'Composition models ownership: the lot owns levels, and levels create and own their spots.',
    'Put rules that change behind interfaces: spot choice and pricing are strategies, so a new rule is a new class. Swap the board, keep the barrier.',
    'Keep invariants in the class that owns the data: a spot refuses a second vehicle or one that doesn’t fit.',
    'Charge before freeing the spot, and make entry and exit atomic with a lock so two barriers never hand out the same spot.',
  ],
  explainIt:
    'I would start by clarifying vehicle types, spot sizes, how spots are chosen and how fees work. The core classes are `ParkingLot`, which owns `Level`s, which own `ParkingSpot`s, plus `Vehicle` and an unchangeable `Ticket`. Spot sizes are an ordered enum, and each vehicle type knows the smallest size it needs, so `ParkingSpot.fits` is the single fit rule. Spot choice and pricing change often, so they sit behind `SpotAssignmentStrategy` and `PricingStrategy`, and payment comes in as a `PaymentMethod` parameter. Fees are whole paise, charged per started hour. On exit, the lot charges first and frees the spot only after payment succeeds. Entry and exit are synchronized so two barriers can’t assign the same spot, and I would only move to finer-grained locking if one lock became a bottleneck.',
  references: [
    {
      title: 'Strategy',
      url: 'https://refactoring.guru/design-patterns/strategy',
      source: 'Refactoring.Guru',
      note: 'The pattern behind spot choice and pricing, with structure diagrams and examples in many languages.',
    },
    {
      title: 'Synchronized Methods',
      url: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/syncmeth.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'What `synchronized` guarantees, in two short paragraphs.',
    },
    {
      title: 'Duration (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/Duration.html',
      source: 'Java SE 21 API documentation',
      note: 'Reference for `Duration.between` and `toMinutes`, used to work out the parked time.',
    },
  ],
});
