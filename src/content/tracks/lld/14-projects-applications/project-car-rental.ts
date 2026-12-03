import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: cars, branches and reservations ---------- */

const cCar: DiagramNode = {
  id: 'car',
  label: 'Car',
  kind: 'class',
  x: 135,
  y: 130,
  members: [
    '- plate: String',
    '- category: CarCategory',
    '- status: CarStatus',
    '- branch: Branch',
    '- reservations: List<Reservation>',
    '---',
    '+ tryReserve(r: Reservation): boolean',
    '+ pickUp(r: Reservation): void',
    '+ returnCar(...): void',
    '+ cancel(r: Reservation): void',
    '+ markRepaired(): void',
  ],
  info: '**Car** is one car in the fleet. It knows where it is, what state it’s in, and its upcoming reservations, and every change to those goes through its methods.',
};

const cReservation: DiagramNode = {
  id: 'res',
  label: 'Reservation',
  kind: 'class',
  x: 520,
  y: 130,
  hidden: true,
  members: [
    '- id: String',
    '- customer: String',
    '- car: Car',
    '- pickupBranch: Branch',
    '- returnBranch: Branch',
    '- period: RentalPeriod',
    '- status: ReservationStatus',
    '- invoice: Invoice',
    '---',
    '~ markPickedUp(): void',
    '~ complete(invoice: Invoice): void',
    '~ cancel(): void',
  ],
  info: '**Reservation** is one customer’s booking of one car: where they pick it up, where they return it, and when. Its status moves from RESERVED to PICKED_UP to RETURNED, or to CANCELLED.',
};

const cBranch: DiagramNode = {
  id: 'branch',
  label: 'Branch',
  kind: 'class',
  x: 70,
  y: 340,
  hidden: true,
  members: ['- id: String', '- name: String'],
  info: '**Branch** is a rental counter, such as Bengaluru Airport or Mysuru. In Java it’s a record.',
};

const cCategory: DiagramNode = {
  id: 'category',
  label: 'CarCategory',
  kind: 'class',
  stereotype: 'enum',
  x: 300,
  y: 410,
  hidden: true,
  members: ['HATCHBACK', 'SEDAN', 'SUV'],
  info: '**CarCategory** is what customers book: "an SUV", not a particular car. Prices are set per category.',
};

const cPeriod: DiagramNode = {
  id: 'period',
  label: 'RentalPeriod',
  kind: 'class',
  x: 520,
  y: 440,
  hidden: true,
  members: ['- start: LocalDateTime', '- end: LocalDateTime', '---', '+ overlaps(other: RentalPeriod): boolean', '+ billableDays(): long'],
  info: '**RentalPeriod** is a start and an end time. It includes the start and stops before the end, and owns the overlap rule.',
};

/* ---------- Diagram 2: the service and its rules ---------- */

const sService: DiagramNode = {
  id: 'service',
  label: 'RentalService',
  kind: 'class',
  x: 368,
  y: 100,
  members: [
    '- cars: List<Car>',
    '- reservations: Map<String, Reservation>',
    '---',
    '+ reserve(...): Reservation',
    '+ pickUp(reservationId): void',
    '+ returnCar(...): Invoice',
    '+ cancel(reservationId): void',
    '+ markRepaired(plate): void',
  ],
  info: '**RentalService** is what the counter staff and the app call. It finds cars and reservations, reads the clock, asks for the bill, and lets each car make its own changes.',
};

const sClock: DiagramNode = {
  id: 'clock',
  label: 'Clock',
  kind: 'class',
  stereotype: 'interface',
  x: 90,
  y: 60,
  hidden: true,
  members: ['+ now(): LocalDateTime'],
  info: '**Clock** tells the service the time: to refuse reservations in the past and to measure how late a car comes back.',
};

const sCar: DiagramNode = {
  id: 'car',
  label: 'Car',
  kind: 'class',
  x: 100,
  y: 290,
  hidden: true,
  members: ['- status: CarStatus', '---', '+ tryReserve(r): boolean'],
  info: '**Car**, from the first diagram, with its status and the method that claims it.',
};

const sReservation: DiagramNode = {
  id: 'res',
  label: 'Reservation',
  kind: 'class',
  x: 200,
  y: 465,
  hidden: true,
  members: ['- status: ReservationStatus'],
  info: '**Reservation**, from the first diagram. The service keeps every reservation by ID.',
};

const sPricing: DiagramNode = {
  id: 'pricing',
  label: 'RentalPricing',
  kind: 'class',
  x: 668,
  y: 268,
  hidden: true,
  members: ['- dailyPaise: Map<CarCategory, Long>', '- lateHourlyPaise: Map<...>', '---', '+ invoiceFor(...): Invoice'],
  info: '**RentalPricing** holds the tariff: a daily rate and a late fee per hour for each category, and the one-way fee. It works out the bill when a car comes back.',
};

const sDamage: DiagramNode = {
  id: 'damage',
  label: 'DamageReport',
  kind: 'class',
  x: 380,
  y: 335,
  hidden: true,
  members: ['- description: String', '- chargePaise: long'],
  info: '**DamageReport** is what the branch staff note when they inspect a returned car. `DamageReport.NONE` means nothing was found.',
};

const sInvoice: DiagramNode = {
  id: 'invoice',
  label: 'Invoice',
  kind: 'class',
  x: 680,
  y: 450,
  hidden: true,
  members: ['- rentalPaise: long', '- lateFeePaise: long', '- oneWayFeePaise: long', '- damagePaise: long', '---', '+ total(): long'],
  info: '**Invoice** is the final bill: rental, late fee, one-way fee and damage, each shown separately so the customer can see why.',
};

/* ---------- Diagram 3: the states of a car ---------- */

const state = (id: string, label: string, x: number, y: number, w: number, info: string, hidden = true): DiagramNode => ({
  id,
  label,
  kind: 'generic',
  x,
  y,
  w,
  hidden,
  info,
});

const stInit = state('init', '●', 50, 110, 64, 'The **initial pseudostate**: a new car joins the fleet at a branch.', false);
const stAvailable = state('available', 'AVAILABLE', 240, 110, 150, '**AVAILABLE**: parked at a branch and ready to hand over. It may still have reservations for later dates.');
const stRented = state('rented', 'RENTED', 610, 110, 130, '**RENTED**: out on the road with a customer.');
const stService = state('inservice', 'IN_SERVICE', 610, 330, 150, '**IN_SERVICE**: back at a branch but not ready: being repaired after damage.');

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Friday, 9 am, at the Bengaluru airport rental counter. Imran booked an SUV on Monday for a weekend drive to Mysuru. The clerk taps her screen twice and frowns. Another customer’s booking for the same SUV, the branch’s only one, was confirmed at the same second as his. The other customer arrived first and drove off with it.\n\nTwo confirmations, one car. Imran gets a hatchback, a refund for the difference and an apology, and the company loses a customer.',
    },
    {
      kind: 'text',
      text: 'A car rental system shares a lot with a hotel: something is booked for a range of time, and two people must never get the same one. But cars move. A customer can pick up at the airport and return in Mysuru, and then the car is in Mysuru for the next customer. Cars come back late, or with a scratch on the bumper. Let’s design all of that, and make "one car, reserved twice" impossible.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The key board behind the counter',
      text: 'Picture the board behind a rental counter: one hook per car, with the key and a card listing the car’s upcoming bookings. To take a booking, the clerk lifts one car’s card, checks the dates and the town, writes the new booking, and hangs it back. While she holds that card, nobody else can write on it. A colleague booking a different car lifts a different card and doesn’t wait.\n\nEach card is a `Car` with its list of reservations. Lifting the card is taking that car’s lock. So two customers can’t both get one car, and bookings for different cars never wait for each other.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Branch', meaning: 'A place where cars are picked up and returned, such as an airport counter.' },
        { term: 'Reservation', meaning: 'A booking of one car by one customer, from a pickup branch and time to a return branch and time.' },
        { term: 'One-way rental', meaning: 'A rental returned at a different branch from where it started. It costs a fixed extra fee.' },
        { term: 'Late fee', meaning: 'A charge for each started hour a car comes back after its planned return time, after a short grace period.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Clarifying questions and the answers this project designs for.',
      columns: ['Question', 'Answer for this project'],
      rows: [
        ['What does a customer book?', 'A category (hatchback, sedan or SUV), a pickup branch and time, and a return branch and time. The system picks the car.'],
        ['Can the car be returned elsewhere?', 'Yes. A one-way rental costs a fixed fee of ₹1,500. The car then starts its next rental from where it was returned.'],
        ['How is a rental priced?', 'Per day, by category: every started 24 hours counts as a day. ₹1,800, ₹2,500 and ₹3,500 a day.'],
        ['What if the car comes back late?', 'Within 30 minutes: free. After that, every started hour from the planned time costs ₹200, ₹300 or ₹400 by category.'],
        ['And damage?', 'Staff inspect the car on return and note a charge. A damaged car can’t be rented until it’s repaired.'],
        ['What if two customers want the same car at once?', 'Exactly one gets it. The other gets another free car, or is told none is free.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** branches, cars, categories, reservations, pickup, return at the same or another branch, late fees, damage charges, repairs, cancellation, and two customers reserving the same car at once.',
        '**Out of scope:** payment and deposits, driver checks, fuel charges, insurance plans, and moving cars between branches with drivers. The extensions section shows where some of these plug in.',
      ],
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'text',
      text: 'Two facts about a car change over time, and it’s worth keeping them apart. Its **state** is what it’s doing right now: parked and ready, out on the road, or in the workshop. Its **reservations** are plans for the future. A car can be parked and ready today and still be booked for next Friday. So "reserved" is not a state of the car; it’s an entry on the car’s list.\n\n**A car’s state is about now. Its reservations are about later.**',
    },
    {
      kind: 'table',
      caption: 'Each class and what it is responsible for.',
      columns: ['Class', 'Responsibility'],
      rows: [
        ['`RentalPeriod`', 'A start and an end time. Counts billable days and owns the overlap rule.'],
        ['`Branch`, `CarCategory`', 'A rental counter, and the kind of car customers book.'],
        ['`Car`, `CarStatus`', 'One car: where it is, its state, its upcoming reservations. The only class that changes them.'],
        ['`Reservation`, `ReservationStatus`', 'One customer’s booking of one car, and where it is in its life.'],
        ['`RentalPricing`, `Invoice`, `DamageReport`', 'The tariff, the final bill, and what staff found on inspection.'],
        ['`RentalService`', 'The entry point: reserve, pick up, return, cancel, repair.'],
        ['`Clock`', 'The current time, from outside, so tests can choose it.'],
      ],
    },
    { kind: 'heading', text: 'The class diagram' },
    {
      kind: 'text',
      text: 'We start with cars, branches and reservations. An open arrow is an association and the numbers are multiplicities, as in [Relationships between classes](lesson:class-relationships). A `~` in front of a method means **package-private** in Java: only classes in the same package can call it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Cars, branches and reservations',
        width: 800,
        height: 520,
        nodes: [cCar, cReservation, cBranch, cCategory, cPeriod],
        edges: [
          { id: 'car-branch', from: 'car', to: 'branch', relation: 'association', hidden: true },
          { id: 'car-category', from: 'car', to: 'category', relation: 'association', hidden: true },
          { id: 'car-res', from: 'car', to: 'res', relation: 'association', toLabel: '0..*', curve: 30, hidden: true },
          { id: 'res-car', from: 'res', to: 'car', relation: 'association', toLabel: '1', curve: 30, hidden: true },
          { id: 'res-branch', from: 'res', to: 'branch', relation: 'association', label: 'pickup, return', hidden: true },
          { id: 'res-period', from: 'res', to: 'period', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'A car',
            caption: '`Car` has a number plate, a category and a status. Its methods are the only way to reserve it, hand it over, take it back, cancel a booking or mark it repaired.',
            focus: ['car'],
          },
          {
            title: 'It is at a branch',
            caption: 'A car always knows where it is now. After a one-way rental, this changes to the branch where it was returned.',
            show: ['branch', 'car-branch'],
            focus: ['car', 'branch'],
            activeEdges: ['car-branch'],
          },
          {
            title: 'It has a category',
            caption: '`CarCategory` is an enum. Customers book a category, and rates are set per category.',
            show: ['category', 'car-category'],
            focus: ['car', 'category'],
            activeEdges: ['car-category'],
          },
          {
            title: 'It keeps its reservations',
            caption: 'Each car keeps its upcoming and current reservations, sorted by start time: the card on its hook. A new reservation is written here only if it fits.',
            show: ['res', 'car-res'],
            focus: ['car', 'res'],
            activeEdges: ['car-res'],
          },
          {
            title: 'A reservation names its car',
            caption: 'The link goes both ways: a reservation points to exactly one car. Its three status methods are package-private (`~`), meant for `Car` to call inside the car’s lock.',
            show: ['res-car'],
            focus: ['res', 'car'],
            activeEdges: ['res-car'],
          },
          {
            title: 'Two branches per reservation',
            caption: 'A reservation holds two branches: where the car is picked up and where it’s returned. When they differ, it’s a one-way rental.',
            show: ['res-branch'],
            focus: ['res', 'branch'],
            activeEdges: ['res-branch'],
          },
          {
            title: 'A reservation has a period',
            caption: '`RentalPeriod` is the planned start and end, a half-open interval like the slots in [Meeting room scheduler](lesson:project-meeting-room-scheduler). It counts billable days and owns the overlap rule.',
            show: ['period', 'res-period'],
            focus: ['res', 'period'],
            activeEdges: ['res-period'],
          },
          {
            title: 'The fleet side',
            caption: 'A car owns its location, its state and its list of plans. Everything that could make two customers share a car is decided inside one object, so one lock per car is enough.',
            focus: ['car', 'res', 'branch', 'category', 'period'],
            activeEdges: ['car-branch', 'car-category', 'car-res', 'res-car', 'res-branch', 'res-period'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the service that the app and the counter staff call, and the money rules. Notice that the bill is worked out by its own class, away from the cars.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The rental service and its rules',
        width: 800,
        height: 520,
        nodes: [sService, sClock, sCar, sReservation, sPricing, sDamage, sInvoice],
        edges: [
          { id: 'service-car', from: 'service', to: 'car', relation: 'association', toLabel: '*', hidden: true },
          { id: 'service-res', from: 'service', to: 'res', relation: 'association', toLabel: '*', hidden: true },
          { id: 'car-res', from: 'car', to: 'res', relation: 'association', toLabel: '0..*', hidden: true },
          { id: 'service-clock', from: 'service', to: 'clock', relation: 'association', hidden: true },
          { id: 'service-pricing', from: 'service', to: 'pricing', relation: 'association', hidden: true },
          { id: 'pricing-damage', from: 'pricing', to: 'damage', relation: 'dependency', hidden: true },
          { id: 'pricing-invoice', from: 'pricing', to: 'invoice', relation: 'dependency', hidden: true },
          { id: 'res-invoice', from: 'res', to: 'invoice', relation: 'association', toLabel: '0..1', hidden: true },
        ],
        steps: [
          {
            title: 'The service is the entry point',
            caption: '`RentalService` has the calls the app and the counter make: reserve, pick up, return, cancel and mark a car repaired. In `reserve(...)` the dots stand for the customer, category, branches and period.',
            focus: ['service'],
          },
          {
            title: 'It knows the fleet',
            caption: 'The service keeps every car, and every reservation by ID. It never changes a car itself: it asks the car.',
            show: ['car', 'res', 'service-car', 'service-res', 'car-res'],
            focus: ['service', 'car', 'res'],
            activeEdges: ['service-car', 'service-res', 'car-res'],
          },
          {
            title: 'Time comes from a clock',
            caption: 'The service asks a `Clock` for the time when a car is reserved and when it comes back, so the demo can set the time by hand.',
            show: ['clock', 'service-clock'],
            focus: ['service', 'clock'],
            activeEdges: ['service-clock'],
          },
          {
            title: 'The tariff',
            caption: '`RentalPricing` holds the daily rates, the hourly late fees and the one-way fee. Changing a price never touches a car.',
            show: ['pricing', 'service-pricing'],
            focus: ['service', 'pricing'],
            activeEdges: ['service-pricing'],
          },
          {
            title: 'What staff found',
            caption: 'A `DamageReport` arrives with the return and is used once to build the bill, so the line is a dashed dependency.',
            show: ['damage', 'pricing-damage'],
            focus: ['pricing', 'damage'],
            activeEdges: ['pricing-damage'],
          },
          {
            title: 'The bill',
            caption: '`RentalPricing` creates an `Invoice` with each charge on its own line and a total.',
            show: ['invoice', 'pricing-invoice'],
            focus: ['pricing', 'invoice'],
            activeEdges: ['pricing-invoice'],
          },
          {
            title: 'A finished rental keeps its bill',
            caption: 'When a car comes back, its reservation stores the invoice. Before that it has none, hence `0..1`.',
            show: ['res-invoice'],
            focus: ['res', 'invoice'],
            activeEdges: ['res-invoice'],
          },
          {
            title: 'The whole design',
            caption: 'The service finds things and reads the clock. The pricing class does the arithmetic. And each car decides every change to its own state and reservations, under its own lock.',
            focus: ['service', 'clock', 'car', 'res', 'pricing', 'damage', 'invoice'],
            activeEdges: ['service-car', 'service-res', 'car-res', 'service-clock', 'service-pricing', 'pricing-damage', 'pricing-invoice', 'res-invoice'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The life of a car' },
    {
      kind: 'text',
      text: 'A car has three states, as in [State diagrams](lesson:state-diagrams). Watch for the move that also changes *where* the car is.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The states of a car',
        width: 800,
        height: 400,
        nodes: [stInit, stAvailable, stRented, stService],
        edges: [
          { id: 'init-available', from: 'init', to: 'available', hidden: true },
          { id: 'available-rented', from: 'available', to: 'rented', label: 'pickUp', curve: -30, hidden: true },
          { id: 'rented-available', from: 'rented', to: 'available', label: 'returnCar [no damage]', curve: -30, hidden: true },
          { id: 'rented-service', from: 'rented', to: 'inservice', label: 'returnCar [damaged]', hidden: true },
          { id: 'service-available', from: 'inservice', to: 'available', label: 'markRepaired', hidden: true },
        ],
        steps: [
          {
            title: 'A new car is ready',
            caption: 'A car joins the fleet AVAILABLE, parked at its branch. Reservations for future dates don’t change this.',
            show: ['available', 'init-available'],
            focus: ['init', 'available'],
            activeEdges: ['init-available'],
          },
          {
            title: 'Handed over',
            caption: '`pickUp` is allowed only if the car is AVAILABLE, at the reservation’s pickup branch, and the reservation is on its list. Then the car is RENTED.',
            show: ['rented', 'available-rented'],
            focus: ['available', 'rented'],
            activeEdges: ['available-rented'],
          },
          {
            title: 'Back in good shape',
            caption: 'Returned with no damage, the car is AVAILABLE again, at the branch where it was returned. After a one-way rental, that’s a different branch.',
            show: ['rented-available'],
            focus: ['rented', 'available'],
            activeEdges: ['rented-available'],
            inspect: [{ label: 'Car after a one-way return', content: 'status = AVAILABLE\nbranch = Mysuru   (was Bengaluru Airport)', language: 'text' }],
          },
          {
            title: 'Back with damage',
            caption: 'If staff note damage, the car goes to IN_SERVICE instead. Nobody can pick it up, even with a reservation, until it’s fixed.',
            show: ['inservice', 'rented-service'],
            focus: ['rented', 'inservice'],
            activeEdges: ['rented-service'],
          },
          {
            title: 'Repaired',
            caption: 'The workshop marks the car repaired, and it’s AVAILABLE again at the same branch.',
            show: ['service-available'],
            focus: ['inservice', 'available'],
            activeEdges: ['service-available'],
          },
          {
            title: 'Three states, four moves',
            caption: 'Every move is one method on `Car`, and each checks the state it starts from. A car can’t be handed over twice or returned when it was never out.',
            focus: ['available', 'rented', 'inservice'],
            activeEdges: ['available-rented', 'rented-available', 'rented-service', 'service-available'],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'A reservation has its own, separate life.',
      columns: ['Reservation status', 'Means', 'Moves to'],
      rows: [
        ['RESERVED', 'Booked for the future; the car isn’t out yet.', 'PICKED_UP, or CANCELLED'],
        ['PICKED_UP', 'The customer has the car.', 'RETURNED'],
        ['RETURNED', 'The car is back and the invoice is stored. Final.', 'Nothing'],
        ['CANCELLED', 'Called off before pickup. Final.', 'Nothing'],
      ],
    },
    { kind: 'heading', text: 'When is a car free?' },
    {
      kind: 'text',
      text: 'For a hotel room, "free" means one thing: no booking shares a night. A car needs two more checks, because it moves. To take a new reservation, the car looks at its list.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**No overlap.** No reservation on the car overlaps the new period. Two periods clash when each starts before the other ends, the rule from [Meeting room scheduler](lesson:project-meeting-room-scheduler). A rental that ends at 09:00 and one that starts at 09:00 don’t clash.',
        '**In the right place at the start.** Where will the car be when the new rental starts? At the return branch of the last reservation before it, or where it is now if there’s none. That must be the new pickup branch.',
        '**In the right place for the next one.** If a reservation comes after the new one, the new rental must end where that one starts.',
      ],
    },
    {
      kind: 'text',
      text: 'Here’s why the second check matters. Imran’s SUV goes from the airport to Mysuru, returning on Sunday at 9 am. On Monday the same SUV has no booking, so a dates-only check would happily rent it from the airport. But on Monday it’s in Mysuru, a long drive from the airport.\n\n**A car is free only if it’s not booked and it will be in the right place.**',
    },
    { kind: 'heading', text: 'Key flow: reserving a car' },
    {
      kind: 'text',
      text: 'It’s Monday, 9 March, 10 am. The airport branch has one SUV, KA05 4321, and one hatchback. Mysuru has one SUV, KA09 5555. Imran reserves an SUV from the airport to Mysuru, Friday 9 am to Sunday 9 am. Then Fatima asks for an SUV at the airport from Monday the 16th.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Imran gets an SUV, and Fatima is refused',
        width: 800,
        height: 400,
        nodes: [
          { id: 'code', label: 'Your code', sublabel: 'booking app', kind: 'generic', x: 90, y: 210, w: 150, info: 'The code behind the booking app, used by Imran and then by Fatima.' },
          { id: 'service', label: 'service: RentalService', kind: 'object', x: 340, y: 210, w: 220, info: 'The rental service. It tries each car of the category in turn and lets each car decide.' },
          { id: 'clock', label: 'clock: Clock', kind: 'object', x: 340, y: 70, w: 160, info: 'The service’s clock. It says Monday, 9 March 2026, 10:00.' },
          { id: 'ka05', label: 'ka05: Car', kind: 'object', x: 650, y: 120, w: 160, info: 'SUV KA05 4321, parked at Bengaluru Airport, with no reservations yet.' },
          { id: 'ka09', label: 'ka09: Car', kind: 'object', x: 650, y: 300, w: 160, info: 'SUV KA09 5555, parked at Mysuru, with no reservations.' },
        ],
        edges: [
          { id: 'c-s', from: 'code', to: 'service' },
          { id: 's-cl', from: 'service', to: 'clock' },
          { id: 's-5', from: 'service', to: 'ka05' },
          { id: 's-9', from: 'service', to: 'ka09' },
        ],
        steps: [
          {
            title: 'Imran asks for an SUV',
            caption: 'The app calls `reserve("Imran", SUV, airport, Mysuru, 13 Mar 09:00 to 15 Mar 09:00)`.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'reserve(SUV)' }],
          },
          {
            title: 'Is it in the future?',
            caption: 'The service asks its clock. It’s Monday 10:00, and Friday 09:00 is ahead, so it gives the request the ID R-1 and looks for a car.',
            focus: ['service', 'clock'],
            activeEdges: ['s-cl'],
            packets: [
              { path: ['service', 'clock'], label: 'now()' },
              { path: ['clock', 'service'], label: '03-09 10:00', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'KA05 checks its card',
            caption: 'The first SUV takes its own lock and checks: no reservations, so no overlap, and it’s at the airport now. It writes R-1 on its list.',
            focus: ['service', 'ka05'],
            activeEdges: ['s-5'],
            nodeState: { ka05: { tone: 'ok', badge: 'R-1' } },
            packets: [
              { path: ['service', 'ka05'], label: 'tryReserve(R-1)' },
              { path: ['ka05', 'service'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'ka05 reservations', content: 'R-1  Imran  airport -> Mysuru\n     2026-03-13 09:00 to 2026-03-15 09:00', language: 'text' }],
          },
          {
            title: 'Imran is booked',
            caption: 'The service stores R-1 by ID and returns it. Two days of SUV at ₹3,500 a day comes to ₹7,000 on return.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            nodeState: { ka05: { tone: 'ok', badge: 'R-1' } },
            packets: [{ path: ['service', 'code'], label: 'R-1, KA05', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'R-1: SUV KA05 4321 for Imran, Bengaluru Airport to Mysuru,\n     2026-03-13 09:00 to 2026-03-15 09:00', language: 'text' }],
          },
          {
            title: 'Fatima asks for an SUV',
            caption: 'Fatima wants an SUV from the airport, Monday the 16th, 10:00, for one day, returned at the airport. Her request gets the ID R-2.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            nodeState: { ka05: { tone: 'ok', badge: 'R-1' } },
            packets: [{ path: ['code', 'service'], label: 'reserve(SUV)' }],
          },
          {
            title: 'KA05 won’t be there',
            caption: 'The dates don’t overlap Imran’s. But R-1 ends in Mysuru, and nothing brings the car back, so on the 16th it’s in Mysuru, not at the airport. KA05 says no.',
            focus: ['service', 'ka05'],
            activeEdges: ['s-5'],
            nodeState: { ka05: { tone: 'error', badge: 'in Mysuru' } },
            packets: [
              { path: ['service', 'ka05'], label: 'tryReserve(R-2)' },
              { path: ['ka05', 'service'], label: 'false', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'ka05 checks R-2', content: 'overlap with R-1?       no\nwhere on 03-16 10:00?   Mysuru (end of R-1)\nR-2 picks up at         Bengaluru Airport\nresult                  false', language: 'text' }],
          },
          {
            title: 'KA09 is in Mysuru too',
            caption: 'The other SUV has no bookings, but it’s parked in Mysuru. It says no as well.',
            focus: ['service', 'ka09'],
            activeEdges: ['s-9'],
            nodeState: { ka05: { tone: 'error', badge: 'in Mysuru' }, ka09: { tone: 'error', badge: 'in Mysuru' } },
            packets: [
              { path: ['service', 'ka09'], label: 'tryReserve(R-2)' },
              { path: ['ka09', 'service'], label: 'false', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Fatima is told why',
            caption: 'No SUV will be at the airport then, so the service refuses. ID R-2 is never used. A dates-only check would have promised her a car parked in another city.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            nodeState: { code: { tone: 'error', badge: 'refused' } },
            packets: [{ path: ['service', 'code'], label: 'no SUV free', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Fatima refused: No SUV free at Bengaluru Airport,\n                2026-03-16 10:00 to 2026-03-17 10:00', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Fatima books a hatchback instead (R-3). Then Joseph reserves an SUV in Mysuru from Sunday 12:00 to Monday 12:00 (R-4). KA05 is tried first, and this time the location check helps: Imran is due to drop it in Mysuru at 09:00 that Sunday, three hours earlier. So the car that left the airport becomes Joseph’s car in Mysuru.',
    },
    {
      kind: 'think',
      question: 'Joseph’s pickup is three hours after Imran’s planned return. What if Imran is three hours late?',
      answer: 'Then Joseph arrives and the car isn’t there. Planned times are promises, not facts. That’s why fleets usually leave a buffer between rentals for cleaning and small delays, and why the late fee exists. When a car is badly late or damaged, the branch moves the next booking to another car of the same category. This design covers the first part: a damaged car refuses pickup, as the next flow shows. Moving the booking is in the extensions.',
    },
    { kind: 'heading', text: 'Key flow: a late, one-way return with damage' },
    {
      kind: 'text',
      text: 'Imran picked up KA05 at the airport on Friday at 09:10. On Sunday he reaches the Mysuru branch at 11:40, two hours and forty minutes late. The staff walk around the car and find a scratch on the rear bumper: ₹2,500 to repair.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Imran returns KA05 in Mysuru',
        width: 800,
        height: 420,
        nodes: [
          { id: 'code', label: 'Your code', sublabel: 'Mysuru counter', kind: 'generic', x: 90, y: 210, w: 150, info: 'The counter app at the Mysuru branch, used by the staff who inspect returned cars.' },
          { id: 'service', label: 'service: RentalService', kind: 'object', x: 340, y: 210, w: 220, info: 'The rental service. It works out the bill, then lets the car record the return.' },
          { id: 'clock', label: 'clock: Clock', kind: 'object', x: 340, y: 70, w: 160, info: 'The service’s clock. Sunday, 15 March 2026, 11:40 at the start of this flow.' },
          { id: 'pricing', label: 'pricing: RentalPricing', kind: 'object', x: 340, y: 350, w: 220, info: 'The tariff: SUV ₹3,500 a day, ₹400 per late hour after 30 minutes, ₹1,500 for a one-way rental.' },
          { id: 'ka05', label: 'ka05: Car', kind: 'object', x: 650, y: 120, w: 160, info: 'SUV KA05 4321. RENTED, still listed at Bengaluru Airport, with R-1 (Imran) and R-4 (Joseph) on its list.' },
          { id: 'r1', label: 'r1: Reservation', kind: 'object', x: 650, y: 300, w: 180, info: 'Imran’s reservation R-1: airport to Mysuru, due back 15 March 09:00. Status PICKED_UP.' },
        ],
        edges: [
          { id: 'c-s', from: 'code', to: 'service' },
          { id: 's-cl', from: 'service', to: 'clock' },
          { id: 's-p', from: 'service', to: 'pricing' },
          { id: 's-k', from: 'service', to: 'ka05' },
          { id: 'k-r', from: 'ka05', to: 'r1' },
        ],
        steps: [
          {
            title: 'The counter records the return',
            caption: 'Staff call `returnCar("R-1", "MYS", damage)`, with a report: scratch on the rear bumper, ₹2,500.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'returnCar(R-1)' }],
          },
          {
            title: 'What time is it?',
            caption: 'How late the car is depends on the time now, so the service asks its clock.',
            focus: ['service', 'clock'],
            activeEdges: ['s-cl'],
            packets: [
              { path: ['service', 'clock'], label: 'now()' },
              { path: ['clock', 'service'], label: '03-15 11:40', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Work out the bill',
            caption: 'The pricing class adds up four lines. 2 h 40 min late is past the 30-minute grace, and three hours have started, so 3 × ₹400. The car came back at a different branch, so the one-way fee applies.',
            focus: ['service', 'pricing'],
            activeEdges: ['s-p'],
            packets: [
              { path: ['service', 'pricing'], label: 'invoiceFor(R-1)' },
              { path: ['pricing', 'service'], label: 'Invoice', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Invoice for R-1', content: 'rental    2 days x ₹3,500    ₹7,000\nlate      3 hours x ₹400     ₹1,200\none-way   airport -> Mysuru  ₹1,500\ndamage    rear bumper        ₹2,500\ntotal                        ₹12,200', language: 'text' }],
          },
          {
            title: 'Hand it to the car',
            caption: 'The service calls `ka05.returnCar(r1, Mysuru, damaged, invoice)`. The car takes its lock and checks that it’s RENTED on R-1.',
            focus: ['service', 'ka05'],
            activeEdges: ['s-k'],
            nodeState: { ka05: { tone: 'busy', badge: 'locked' } },
            packets: [{ path: ['service', 'ka05'], label: 'returnCar(r1)' }],
          },
          {
            title: 'Close the reservation',
            caption: 'Inside its lock, the car tells R-1 it’s complete. R-1 moves from PICKED_UP to RETURNED and keeps the invoice.',
            focus: ['ka05', 'r1'],
            activeEdges: ['k-r'],
            nodeState: { ka05: { tone: 'busy', badge: 'locked' }, r1: { tone: 'ok', badge: 'RETURNED' } },
            packets: [{ path: ['ka05', 'r1'], label: 'complete(invoice)' }],
          },
          {
            title: 'The car moves and goes to the workshop',
            caption: 'The car takes R-1 off its list, sets its branch to Mysuru, and because of the damage, its state to IN_SERVICE.',
            focus: ['ka05'],
            nodeState: { ka05: { tone: 'warn', badge: 'IN_SERVICE' }, r1: { tone: 'ok', badge: 'RETURNED' } },
            inspect: [{ label: 'ka05', content: 'status       = IN_SERVICE\nbranch       = Mysuru\nreservations = R-4 (Joseph, 03-15 12:00)', language: 'text' }],
          },
          {
            title: 'Imran gets his bill',
            caption: 'The invoice goes back to the counter, which shows each line to Imran.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            nodeState: { ka05: { tone: 'warn', badge: 'IN_SERVICE' } },
            packets: [{ path: ['service', 'code'], label: '₹12,200', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'R-1 returned at MYS: rental ₹7,000 + late ₹1,200\n  + one-way ₹1,500 + damage ₹2,500 = ₹12,200', language: 'text' }],
          },
          {
            title: 'Joseph arrives at 12:00',
            caption: 'Joseph comes to collect R-4. The counter calls `pickUp("R-4")`, and the service asks the car.',
            focus: ['code', 'service', 'ka05'],
            activeEdges: ['c-s', 's-k'],
            nodeState: { ka05: { tone: 'warn', badge: 'IN_SERVICE' } },
            packets: [{ path: ['code', 'service', 'ka05'], label: 'pickUp(R-4)' }],
          },
          {
            title: 'The car refuses',
            caption: 'The car is IN_SERVICE, not AVAILABLE, so `pickUp` throws. Nothing changes: R-4 is still RESERVED, and the scratched car stays off the road.',
            focus: ['code', 'service', 'ka05'],
            activeEdges: ['c-s', 's-k'],
            nodeState: { ka05: { tone: 'error', badge: 'IN_SERVICE' }, code: { tone: 'error', badge: 'refused' } },
            packets: [{ path: ['ka05', 'service', 'code'], label: 'IN_SERVICE', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'R-4 not picked up: Car KA05 4321 is IN_SERVICE', language: 'text' }],
          },
          {
            title: 'Repaired at 13:00',
            caption: 'The workshop fixes the bumper. Staff call `markRepaired("KA05 4321")`, and the car moves from IN_SERVICE to AVAILABLE, still in Mysuru.',
            focus: ['code', 'service', 'ka05'],
            activeEdges: ['c-s', 's-k'],
            nodeState: { ka05: { tone: 'ok', badge: 'AVAILABLE' } },
            packets: [{ path: ['code', 'service', 'ka05'], label: 'markRepaired' }],
            inspect: [{ label: 'Console', content: 'KA05 4321 repaired: AVAILABLE at Mysuru', language: 'text' }],
          },
          {
            title: 'Joseph drives off',
            caption: 'Now `pickUp("R-4")` passes every check: AVAILABLE, in Mysuru, and R-4 is on the list. The car is RENTED, an hour later than planned, but safe.',
            focus: ['code', 'service', 'ka05'],
            activeEdges: ['c-s', 's-k'],
            nodeState: { ka05: { tone: 'busy', badge: 'RENTED' } },
            packets: [{ path: ['code', 'service', 'ka05'], label: 'pickUp(R-4)' }],
            inspect: [{ label: 'Console', content: 'R-4 picked up: KA05 4321 is RENTED', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice the order inside `returnCar`. The bill is worked out first, outside the car’s lock, because it only reads. Then the car makes every change in one locked step: close the reservation, move, change state. Nobody can see a car that’s back in Mysuru but still RENTED.\n\n**Compute outside the lock; change state inside it, all at once.**',
    },
    { kind: 'heading', text: 'Key flow: one car, reserved twice' },
    {
      kind: 'text',
      text: 'Now the bug from the opening scene. Neha and Rohan both reserve the airport’s only hatchback, KA01 1234, for 20 March, at the same moment, on two server threads.\n\nWithout a lock, both threads could read KA01’s empty list, both decide "no overlap", and both write a reservation. That’s the check-then-act race from [Concurrency basics](lesson:concurrency-basics). `Car.tryReserve` is `synchronized`, so a thread must take *that car’s* lock to check and write.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Neha and Rohan race for KA01',
        width: 800,
        height: 400,
        nodes: [
          { id: 'neha', label: 'Your code', sublabel: 'Neha’s request', kind: 'generic', x: 95, y: 90, w: 150, info: 'The server thread handling Neha’s request: a hatchback at the airport, 20 March, 10:00, for one day.' },
          { id: 'rohan', label: 'Your code', sublabel: 'Rohan’s request', kind: 'generic', x: 95, y: 330, w: 150, info: 'Another server thread, handling Rohan’s request for the same category, branch and time.' },
          { id: 'service', label: 'service: RentalService', kind: 'object', x: 370, y: 210, w: 220, info: 'The rental service. It holds no lock of its own; it hands both requests to the car.' },
          { id: 'ka01', label: 'ka01: Car', kind: 'object', x: 665, y: 210, w: 160, info: 'Hatchback KA01 1234 at Bengaluru Airport, the only hatchback there. Its list is empty for 20 March.' },
        ],
        edges: [
          { id: 'n-s', from: 'neha', to: 'service' },
          { id: 'r-s', from: 'rohan', to: 'service' },
          { id: 's-k', from: 'service', to: 'ka01' },
        ],
        steps: [
          {
            title: 'Neha’s thread reaches the car first',
            caption: 'Neha’s request reaches the service, which calls `ka01.tryReserve(...)`. Her thread takes KA01’s lock on the way in.',
            focus: ['neha', 'service', 'ka01'],
            activeEdges: ['n-s', 's-k'],
            nodeState: { ka01: { tone: 'busy', badge: 'locked: Neha' } },
            packets: [{ path: ['neha', 'service', 'ka01'], label: 'tryReserve' }],
          },
          {
            title: 'Rohan’s thread waits at the car',
            caption: 'Rohan’s request takes the same path a moment later. KA01’s lock is taken, so his thread waits there. A request for any other car would go straight through.',
            focus: ['rohan', 'service', 'ka01'],
            activeEdges: ['r-s', 's-k'],
            nodeState: { ka01: { tone: 'busy', badge: 'locked: Neha' }, rohan: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['rohan', 'service', 'ka01'], label: 'tryReserve' }],
          },
          {
            title: 'Check and write, in one step',
            caption: 'Inside the lock, KA01 finds no overlap and confirms it will be at the airport. It writes Neha’s reservation on its list before letting go.',
            focus: ['ka01'],
            nodeState: { ka01: { tone: 'ok', badge: 'Neha' }, rohan: { tone: 'warn', badge: 'waiting' } },
            inspect: [{ label: 'ka01 reservations', content: 'Neha  airport -> airport\n      2026-03-20 10:00 to 2026-03-21 10:00', language: 'text' }],
          },
          {
            title: 'Neha has the car',
            caption: '`tryReserve` returns `true`, the lock is released, and the service returns the reservation to Neha.',
            focus: ['neha', 'service', 'ka01'],
            activeEdges: ['n-s', 's-k'],
            nodeState: { ka01: { tone: 'ok', badge: 'Neha' }, rohan: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['ka01', 'service', 'neha'], label: 'reserved', tone: 'response' }],
          },
          {
            title: 'Now Rohan’s check runs',
            caption: 'Rohan’s thread takes the lock. Taking the same lock guarantees it sees Neha’s entry, which overlaps his period, so KA01 answers `false`.',
            focus: ['service', 'ka01'],
            activeEdges: ['s-k'],
            nodeState: { ka01: { tone: 'busy', badge: 'locked: Rohan' } },
            packets: [{ path: ['ka01', 'service'], label: 'false', tone: 'response' }],
            inspect: [{ label: 'ka01 checks Rohan', content: 'overlaps Neha 03-20 10:00 to 03-21 10:00?  yes\nresult  false', language: 'text' }],
          },
          {
            title: 'No other hatchback',
            caption: 'The service would now try the next hatchback at the airport, but there isn’t one. It refuses Rohan. One car, two requests, exactly one reservation.',
            focus: ['rohan', 'service'],
            activeEdges: ['r-s'],
            nodeState: { ka01: { tone: 'ok', badge: 'Neha' }, rohan: { tone: 'error', badge: 'refused' } },
            packets: [{ path: ['service', 'rohan'], label: 'no HATCHBACK free', tone: 'error' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The lock covers one car and is held for microseconds, so customers booking different cars never wait for each other. With a second hatchback at the airport, Rohan’s request would simply have moved on to it.\n\n**Lock the smallest thing that keeps the rule true. Here, that’s one car.**',
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'Money is stored as whole paise: ₹3,500 is 3,50,000 paise. Times are Java `LocalDateTime` values, a date and a time of day with no time zone, which is fine while every branch shares one local time. The TypeScript tab uses `Date` values in UTC, with two small helpers.\n\nWe start with the period. It never changes, so in Java it’s a **record**, and its compact constructor (the short form a record allows, with no parameter list) refuses a period that ends before it starts.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RentalPeriod.java',
      caption: 'A start and an end time, and the overlap rule.',
      code: `import java.time.Duration;
import java.time.LocalDateTime;

public record RentalPeriod(LocalDateTime start, LocalDateTime end) {
    public RentalPeriod {
        if (!start.isBefore(end)) {
            throw new IllegalArgumentException("A rental must end after it starts: " + start + " to " + end);
        }
    }

    /** Half-open: a rental that ends at 09:00 does not overlap one that starts at 09:00. */
    public boolean overlaps(RentalPeriod other) {
        return start.isBefore(other.end()) && other.start().isBefore(end);
    }

    /** Every started 24 hours counts as one rental day. */
    public long billableDays() {
        long minutes = Duration.between(start, end).toMinutes();
        return (minutes + 1439) / 1440;
    }

    public static String stamp(LocalDateTime time) {
        return time.toLocalDate() + " " + time.toLocalTime();
    }

    @Override
    public String toString() {
        return stamp(start) + " to " + stamp(end);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'rentalPeriod.ts',
          code: `/** A time as "YYYY-MM-DD HH:MM", the way the Java version prints it. */
function stamp(time: Date): string {
  return time.toISOString().slice(0, 16).replace('T', ' ');
}

function minutesBetween(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / 60_000);
}

class RentalPeriod {
  readonly start: Date;
  readonly end: Date;

  constructor(start: Date, end: Date) {
    if (start.getTime() >= end.getTime()) {
      throw new RangeError(\`A rental must end after it starts: \${stamp(start)} to \${stamp(end)}\`);
    }
    this.start = start;
    this.end = end;
  }

  /** Half-open: a rental that ends at 09:00 does not overlap one that starts at 09:00. */
  overlaps(other: RentalPeriod): boolean {
    return this.start.getTime() < other.end.getTime() && other.start.getTime() < this.end.getTime();
  }

  /** Every started 24 hours counts as one rental day. */
  billableDays(): number {
    return Math.ceil(minutesBetween(this.start, this.end) / 1440);
  }

  toString(): string {
    return \`\${stamp(this.start)} to \${stamp(this.end)}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`(minutes + 1439) / 1440` is integer division rounded up: 48 hours is 2 days, and 48 hours and one minute is 3.\n\nNext, the small types. A branch never changes, so it’s a record. The two enums are the car’s states and the categories customers book.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Branch.java',
      caption: 'A rental counter.',
      code: `public record Branch(String id, String name) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'branch.ts',
          code: `class Branch {
  readonly id: string;
  readonly name: string;

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CarCategory.java',
      caption: 'What a customer books.',
      code: `public enum CarCategory {
    HATCHBACK,
    SEDAN,
    SUV
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'carCategory.ts',
          code: `type CarCategory = 'HATCHBACK' | 'SEDAN' | 'SUV';`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CarStatus.java',
      caption: 'What a car is doing right now.',
      code: `public enum CarStatus {
    AVAILABLE,
    RENTED,
    IN_SERVICE
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'carStatus.ts',
          code: `type CarStatus = 'AVAILABLE' | 'RENTED' | 'IN_SERVICE';`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ReservationStatus.java',
      caption: 'Where a reservation is in its life.',
      code: `public enum ReservationStatus {
    RESERVED,
    PICKED_UP,
    RETURNED,
    CANCELLED
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'reservationStatus.ts',
          code: `type ReservationStatus = 'RESERVED' | 'PICKED_UP' | 'RETURNED' | 'CANCELLED';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Before reservations, the two records the return needs. A damage report is what staff write down. `DamageReport.NONE` stands for "nothing found", so the code never has to pass or check `null`: the [Null Object](lesson:null-object) idea.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DamageReport.java',
      caption: 'What staff found on inspection.',
      code: `public record DamageReport(String description, long chargePaise) {
    public static final DamageReport NONE = new DamageReport("none", 0);

    public DamageReport {
        if (chargePaise < 0) {
            throw new IllegalArgumentException("A damage charge cannot be negative: " + chargePaise);
        }
    }

    public boolean isDamaged() {
        return chargePaise > 0;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'damageReport.ts',
          code: `class DamageReport {
  static readonly NONE = new DamageReport('none', 0);
  readonly description: string;
  readonly chargePaise: number;

  constructor(description: string, chargePaise: number) {
    if (!Number.isInteger(chargePaise) || chargePaise < 0) {
      throw new RangeError(\`A damage charge cannot be negative: \${chargePaise}\`);
    }
    this.description = description;
    this.chargePaise = chargePaise;
  }

  isDamaged(): boolean {
    return this.chargePaise > 0;
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Invoice.java',
      caption: 'The final bill, line by line.',
      code: `public record Invoice(long rentalPaise, long lateFeePaise, long oneWayFeePaise, long damagePaise) {
    public long total() {
        return rentalPaise + lateFeePaise + oneWayFeePaise + damagePaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'invoice.ts',
          code: `class Invoice {
  readonly rentalPaise: number;
  readonly lateFeePaise: number;
  readonly oneWayFeePaise: number;
  readonly damagePaise: number;

  constructor(rentalPaise: number, lateFeePaise: number, oneWayFeePaise: number, damagePaise: number) {
    this.rentalPaise = rentalPaise;
    this.lateFeePaise = lateFeePaise;
    this.oneWayFeePaise = oneWayFeePaise;
    this.damagePaise = damagePaise;
  }

  total(): number {
    return this.rentalPaise + this.lateFeePaise + this.oneWayFeePaise + this.damagePaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the reservation. Only its status and invoice change after it’s made. Its three moves are package-private in Java, and public in TypeScript, which has no such level. Either way, the rule is that only `Car` calls them, under its lock.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Reservation.java',
      caption: 'One customer’s booking of one car.',
      code: `import java.util.Optional;

public class Reservation {
    private final String id;
    private final String customer;
    private final Car car;
    private final Branch pickupBranch;
    private final Branch returnBranch;
    private final RentalPeriod period;
    private ReservationStatus status = ReservationStatus.RESERVED;
    private Invoice invoice; // set when the car comes back

    public Reservation(String id, String customer, Car car, Branch pickupBranch, Branch returnBranch,
                       RentalPeriod period) {
        this.id = id;
        this.customer = customer;
        this.car = car;
        this.pickupBranch = pickupBranch;
        this.returnBranch = returnBranch;
        this.period = period;
    }

    public String getId() {
        return id;
    }

    public String getCustomer() {
        return customer;
    }

    public Car getCar() {
        return car;
    }

    public Branch getPickupBranch() {
        return pickupBranch;
    }

    public Branch getReturnBranch() {
        return returnBranch;
    }

    public RentalPeriod getPeriod() {
        return period;
    }

    public ReservationStatus getStatus() {
        return status;
    }

    public Optional<Invoice> getInvoice() {
        return Optional.ofNullable(invoice);
    }

    void markPickedUp() {
        moveFrom(ReservationStatus.RESERVED, ReservationStatus.PICKED_UP);
    }

    void complete(Invoice finalInvoice) {
        moveFrom(ReservationStatus.PICKED_UP, ReservationStatus.RETURNED);
        this.invoice = finalInvoice;
    }

    void cancel() {
        moveFrom(ReservationStatus.RESERVED, ReservationStatus.CANCELLED);
    }

    private void moveFrom(ReservationStatus expected, ReservationStatus next) {
        if (status != expected) {
            throw new IllegalStateException("Reservation " + id + " is " + status + ", not " + expected);
        }
        status = next;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'reservation.ts',
          code: `class Reservation {
  private readonly id: string;
  private readonly customer: string;
  private readonly car: Car;
  private readonly pickupBranch: Branch;
  private readonly returnBranch: Branch;
  private readonly period: RentalPeriod;
  private status: ReservationStatus = 'RESERVED';
  private invoice: Invoice | null = null; // set when the car comes back

  constructor(id: string, customer: string, car: Car, pickupBranch: Branch, returnBranch: Branch, period: RentalPeriod) {
    this.id = id;
    this.customer = customer;
    this.car = car;
    this.pickupBranch = pickupBranch;
    this.returnBranch = returnBranch;
    this.period = period;
  }

  getId(): string {
    return this.id;
  }

  getCustomer(): string {
    return this.customer;
  }

  getCar(): Car {
    return this.car;
  }

  getPickupBranch(): Branch {
    return this.pickupBranch;
  }

  getReturnBranch(): Branch {
    return this.returnBranch;
  }

  getPeriod(): RentalPeriod {
    return this.period;
  }

  getStatus(): ReservationStatus {
    return this.status;
  }

  getInvoice(): Invoice | null {
    return this.invoice;
  }

  // Called only by Car.
  markPickedUp(): void {
    this.moveFrom('RESERVED', 'PICKED_UP');
  }

  complete(finalInvoice: Invoice): void {
    this.moveFrom('PICKED_UP', 'RETURNED');
    this.invoice = finalInvoice;
  }

  cancel(): void {
    this.moveFrom('RESERVED', 'CANCELLED');
  }

  private moveFrom(expected: ReservationStatus, next: ReservationStatus): void {
    if (this.status !== expected) {
      throw new Error(\`Reservation \${this.id} is \${this.status}, not \${expected}\`);
    }
    this.status = next;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the class where "one car, reserved twice" is stopped. Every method of `Car` that reads or changes its state or its list is `synchronized`, so it runs under this car’s lock. Notice three things.',
    },
    {
      kind: 'list',
      items: [
        '`tryReserve` makes all three checks from "When is a car free?" and writes the reservation, in one locked method: the fix for check-then-act.',
        'The list is kept sorted by start time. Reservations on one car never overlap, so the last one starting before the new period also ends before it, and its return branch is where the car will be.',
        '`pickUp`, `returnCar` and `cancel` change the car and its reservation together, inside the same lock, so nobody ever sees one changed without the other.',
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Car.java',
      caption: 'One car. It owns its location, state and reservations, and guards them with its lock.',
      code: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class Car {
    private final String plate;
    private final CarCategory category;
    private CarStatus status = CarStatus.AVAILABLE;
    private Branch branch; // where the car is now
    private final List<Reservation> reservations = new ArrayList<>(); // current and upcoming, by start

    public Car(String plate, CarCategory category, Branch branch) {
        this.plate = plate;
        this.category = category;
        this.branch = branch;
    }

    public String getPlate() {
        return plate;
    }

    public CarCategory getCategory() {
        return category;
    }

    public synchronized CarStatus getStatus() {
        return status;
    }

    public synchronized Branch getBranch() {
        return branch;
    }

    public synchronized boolean tryReserve(Reservation request) {
        RentalPeriod wanted = request.getPeriod();
        Branch whereThen = branch; // where the car will be when the new rental starts
        Reservation next = null;   // the first reservation after the new one
        for (Reservation other : reservations) {
            if (other.getPeriod().overlaps(wanted)) {
                return false;
            }
            if (other.getPeriod().start().isBefore(wanted.start())) {
                whereThen = other.getReturnBranch(); // sorted, so the last one before wins
            } else if (next == null) {
                next = other;
            }
        }
        if (!whereThen.equals(request.getPickupBranch())) {
            return false; // the car won't be at this branch then
        }
        if (next != null && !next.getPickupBranch().equals(request.getReturnBranch())) {
            return false; // it would end up away from its next pickup
        }
        reservations.add(request);
        reservations.sort(Comparator.comparing((Reservation r) -> r.getPeriod().start()));
        return true;
    }

    public synchronized void pickUp(Reservation reservation) {
        if (!reservations.contains(reservation)) {
            throw new IllegalStateException("Reservation " + reservation.getId() + " is not on car " + plate);
        }
        if (status != CarStatus.AVAILABLE) {
            throw new IllegalStateException("Car " + plate + " is " + status);
        }
        if (!branch.equals(reservation.getPickupBranch())) {
            throw new IllegalStateException("Car " + plate + " is at " + branch.name());
        }
        reservation.markPickedUp();
        status = CarStatus.RENTED;
    }

    public synchronized void returnCar(Reservation reservation, Branch at, boolean damaged, Invoice invoice) {
        if (status != CarStatus.RENTED || !reservations.contains(reservation)) {
            throw new IllegalStateException("Car " + plate + " is not out on " + reservation.getId());
        }
        reservation.complete(invoice);
        reservations.remove(reservation);
        branch = at;
        status = damaged ? CarStatus.IN_SERVICE : CarStatus.AVAILABLE;
    }

    public synchronized void cancel(Reservation reservation) {
        reservation.cancel(); // throws unless RESERVED
        reservations.remove(reservation);
    }

    public synchronized void markRepaired() {
        if (status != CarStatus.IN_SERVICE) {
            throw new IllegalStateException("Car " + plate + " is " + status + ", not IN_SERVICE");
        }
        status = CarStatus.AVAILABLE;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'car.ts',
          code: `class Car {
  private readonly plate: string;
  private readonly category: CarCategory;
  private status: CarStatus = 'AVAILABLE';
  private branch: Branch; // where the car is now
  private readonly reservations: Reservation[] = []; // current and upcoming, by start

  constructor(plate: string, category: CarCategory, branch: Branch) {
    this.plate = plate;
    this.category = category;
    this.branch = branch;
  }

  getPlate(): string {
    return this.plate;
  }

  getCategory(): CarCategory {
    return this.category;
  }

  getStatus(): CarStatus {
    return this.status;
  }

  getBranch(): Branch {
    return this.branch;
  }

  tryReserve(request: Reservation): boolean {
    const wanted = request.getPeriod();
    let whereThen = this.branch; // where the car will be when the new rental starts
    let next: Reservation | null = null; // the first reservation after the new one
    for (const other of this.reservations) {
      if (other.getPeriod().overlaps(wanted)) {
        return false;
      }
      if (other.getPeriod().start.getTime() < wanted.start.getTime()) {
        whereThen = other.getReturnBranch(); // sorted, so the last one before wins
      } else if (next === null) {
        next = other;
      }
    }
    if (whereThen.id !== request.getPickupBranch().id) {
      return false; // the car won't be at this branch then
    }
    if (next !== null && next.getPickupBranch().id !== request.getReturnBranch().id) {
      return false; // it would end up away from its next pickup
    }
    this.reservations.push(request);
    this.reservations.sort((a, b) => a.getPeriod().start.getTime() - b.getPeriod().start.getTime());
    return true;
  }

  pickUp(reservation: Reservation): void {
    if (!this.reservations.includes(reservation)) {
      throw new Error(\`Reservation \${reservation.getId()} is not on car \${this.plate}\`);
    }
    if (this.status !== 'AVAILABLE') {
      throw new Error(\`Car \${this.plate} is \${this.status}\`);
    }
    if (this.branch.id !== reservation.getPickupBranch().id) {
      throw new Error(\`Car \${this.plate} is at \${this.branch.name}\`);
    }
    reservation.markPickedUp();
    this.status = 'RENTED';
  }

  returnCar(reservation: Reservation, at: Branch, damaged: boolean, invoice: Invoice): void {
    if (this.status !== 'RENTED' || !this.reservations.includes(reservation)) {
      throw new Error(\`Car \${this.plate} is not out on \${reservation.getId()}\`);
    }
    reservation.complete(invoice);
    this.reservations.splice(this.reservations.indexOf(reservation), 1);
    this.branch = at;
    this.status = damaged ? 'IN_SERVICE' : 'AVAILABLE';
  }

  cancel(reservation: Reservation): void {
    reservation.cancel(); // throws unless RESERVED
    const index = this.reservations.indexOf(reservation);
    if (index >= 0) {
      this.reservations.splice(index, 1);
    }
  }

  markRepaired(): void {
    if (this.status !== 'IN_SERVICE') {
      throw new Error(\`Car \${this.plate} is \${this.status}, not IN_SERVICE\`);
    }
    this.status = 'AVAILABLE';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each method checks first and changes second, so a refused call leaves the car exactly as it was. The TypeScript version needs no lock: none of its methods contains an `await`, so JavaScript runs each one to the end before any other code runs.\n\n**One object owns the state, so one lock protects it.**',
    },
    {
      kind: 'text',
      text: 'Now the money. `RentalPricing` holds the tariff and turns a return into an invoice. It only reads, so it needs no lock. Its constructor insists on a rate for every category, so a missing price fails at startup.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RentalPricing.java',
      caption: 'The tariff, and the bill on return.',
      code: `import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;

public class RentalPricing {
    private static final long GRACE_MINUTES = 30;
    private final Map<CarCategory, Long> dailyPaise;
    private final Map<CarCategory, Long> lateHourlyPaise;
    private final long oneWayFeePaise;

    public RentalPricing(Map<CarCategory, Long> dailyPaise, Map<CarCategory, Long> lateHourlyPaise, long oneWayFeePaise) {
        for (CarCategory category : CarCategory.values()) {
            if (!dailyPaise.containsKey(category) || !lateHourlyPaise.containsKey(category)) {
                throw new IllegalArgumentException("No rate for " + category);
            }
        }
        this.dailyPaise = Map.copyOf(dailyPaise);
        this.lateHourlyPaise = Map.copyOf(lateHourlyPaise);
        this.oneWayFeePaise = oneWayFeePaise;
    }

    public Invoice invoiceFor(Reservation reservation, Branch returnedAt, LocalDateTime returnedTime, DamageReport damage) {
        CarCategory category = reservation.getCar().getCategory();
        long rental = reservation.getPeriod().billableDays() * dailyPaise.get(category);
        long minutesLate = Duration.between(reservation.getPeriod().end(), returnedTime).toMinutes();
        long hoursLate = minutesLate <= GRACE_MINUTES ? 0 : (minutesLate + 59) / 60; // every started hour
        long lateFee = hoursLate * lateHourlyPaise.get(category);
        long oneWay = returnedAt.equals(reservation.getPickupBranch()) ? 0 : oneWayFeePaise;
        return new Invoice(rental, lateFee, oneWay, damage.chargePaise());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'rentalPricing.ts',
          code: `class RentalPricing {
  private static readonly GRACE_MINUTES = 30;
  private readonly dailyPaise: Readonly<Record<CarCategory, number>>;
  private readonly lateHourlyPaise: Readonly<Record<CarCategory, number>>;
  private readonly oneWayFeePaise: number;

  constructor(dailyPaise: Record<CarCategory, number>, lateHourlyPaise: Record<CarCategory, number>, oneWayFeePaise: number) {
    this.dailyPaise = { ...dailyPaise };
    this.lateHourlyPaise = { ...lateHourlyPaise };
    this.oneWayFeePaise = oneWayFeePaise;
  }

  invoiceFor(reservation: Reservation, returnedAt: Branch, returnedTime: Date, damage: DamageReport): Invoice {
    const category = reservation.getCar().getCategory();
    const rental = reservation.getPeriod().billableDays() * this.dailyPaise[category];
    const minutesLate = minutesBetween(reservation.getPeriod().end, returnedTime);
    const hoursLate = minutesLate <= RentalPricing.GRACE_MINUTES ? 0 : Math.ceil(minutesLate / 60); // every started hour
    const lateFee = hoursLate * this.lateHourlyPaise[category];
    const oneWay = returnedAt.id === reservation.getPickupBranch().id ? 0 : this.oneWayFeePaise;
    return new Invoice(rental, lateFee, oneWay, damage.chargePaise);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Once the car is 31 minutes late, the fee counts from the planned time, not from the end of the grace period: Imran’s 2 hours 40 minutes is three started hours. An early return is a negative number of minutes, so it costs nothing extra and refunds nothing.\n\nThe time comes from a clock. Java has a built-in `java.time.Clock`; a one-method interface of our own does the same job and keeps both tabs alike.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Clock.java',
      caption: 'Where the service gets the time.',
      code: `import java.time.LocalDateTime;

public interface Clock {
    LocalDateTime now();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'clock.ts',
          code: `interface Clock {
  now(): Date;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Finally the service. Many request threads call it at once, so its maps and lists are concurrent collections and the ID counter is an `AtomicInteger`, as in [Designing thread-safe classes](lesson:thread-safe-design). It has no lock of its own: each change happens inside one car’s lock.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RentalService.java',
      caption: 'The entry point: reserve, pick up, return, cancel, repair.',
      code: `import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;

public class RentalService {
    private final RentalPricing pricing;
    private final Clock clock;
    private final Map<String, Branch> branches = new ConcurrentHashMap<>();
    private final List<Car> cars = new CopyOnWriteArrayList<>();
    private final Map<String, Reservation> reservations = new ConcurrentHashMap<>();
    private final AtomicInteger nextReservationNumber = new AtomicInteger(1);

    public RentalService(RentalPricing pricing, Clock clock) {
        this.pricing = pricing;
        this.clock = clock;
    }

    public void addBranch(Branch branch) {
        branches.put(branch.id(), branch);
    }

    public void addCar(Car car) {
        cars.add(car);
    }

    public Reservation reserve(String customer, CarCategory category, String pickupBranchId,
                               String returnBranchId, RentalPeriod period) {
        if (period.start().isBefore(clock.now())) {
            throw new IllegalStateException("Cannot reserve a time that has passed: " + period);
        }
        Branch pickup = findBranch(pickupBranchId);
        Branch dropOff = findBranch(returnBranchId);
        String id = "R-" + nextReservationNumber.getAndIncrement();
        for (Car car : cars) {
            if (car.getCategory() != category) {
                continue;
            }
            Reservation candidate = new Reservation(id, customer, car, pickup, dropOff, period);
            if (car.tryReserve(candidate)) {
                reservations.put(id, candidate);
                return candidate;
            }
        }
        throw new IllegalStateException("No " + category + " free at " + pickup.name() + ", " + period);
    }

    public void pickUp(String reservationId) {
        Reservation reservation = find(reservationId);
        reservation.getCar().pickUp(reservation);
    }

    public Invoice returnCar(String reservationId, String branchId, DamageReport damage) {
        Reservation reservation = find(reservationId);
        Branch at = findBranch(branchId);
        Invoice invoice = pricing.invoiceFor(reservation, at, clock.now(), damage); // reads only: no lock
        reservation.getCar().returnCar(reservation, at, damage.isDamaged(), invoice);
        return invoice;
    }

    public void cancel(String reservationId) {
        Reservation reservation = find(reservationId);
        reservation.getCar().cancel(reservation);
    }

    public void markRepaired(String plate) {
        for (Car car : cars) {
            if (car.getPlate().equals(plate)) {
                car.markRepaired();
                return;
            }
        }
        throw new IllegalArgumentException("No car " + plate);
    }

    private Reservation find(String reservationId) {
        Reservation reservation = reservations.get(reservationId);
        if (reservation == null) {
            throw new IllegalArgumentException("No reservation " + reservationId);
        }
        return reservation;
    }

    private Branch findBranch(String branchId) {
        Branch branch = branches.get(branchId);
        if (branch == null) {
            throw new IllegalArgumentException("No branch " + branchId);
        }
        return branch;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'rentalService.ts',
          code: `class RentalService {
  private readonly pricing: RentalPricing;
  private readonly clock: Clock;
  private readonly branches = new Map<string, Branch>();
  private readonly cars: Car[] = [];
  private readonly reservations = new Map<string, Reservation>();
  private nextReservationNumber = 1;

  constructor(pricing: RentalPricing, clock: Clock) {
    this.pricing = pricing;
    this.clock = clock;
  }

  addBranch(branch: Branch): void {
    this.branches.set(branch.id, branch);
  }

  addCar(car: Car): void {
    this.cars.push(car);
  }

  reserve(customer: string, category: CarCategory, pickupBranchId: string, returnBranchId: string, period: RentalPeriod): Reservation {
    if (period.start.getTime() < this.clock.now().getTime()) {
      throw new Error(\`Cannot reserve a time that has passed: \${period.toString()}\`);
    }
    const pickup = this.findBranch(pickupBranchId);
    const dropOff = this.findBranch(returnBranchId);
    const id = \`R-\${this.nextReservationNumber++}\`;
    for (const car of this.cars) {
      if (car.getCategory() !== category) {
        continue;
      }
      const candidate = new Reservation(id, customer, car, pickup, dropOff, period);
      if (car.tryReserve(candidate)) {
        this.reservations.set(id, candidate);
        return candidate;
      }
    }
    throw new Error(\`No \${category} free at \${pickup.name}, \${period.toString()}\`);
  }

  pickUp(reservationId: string): void {
    const reservation = this.find(reservationId);
    reservation.getCar().pickUp(reservation);
  }

  returnCar(reservationId: string, branchId: string, damage: DamageReport): Invoice {
    const reservation = this.find(reservationId);
    const at = this.findBranch(branchId);
    const invoice = this.pricing.invoiceFor(reservation, at, this.clock.now(), damage);
    reservation.getCar().returnCar(reservation, at, damage.isDamaged(), invoice);
    return invoice;
  }

  cancel(reservationId: string): void {
    const reservation = this.find(reservationId);
    reservation.getCar().cancel(reservation);
  }

  markRepaired(plate: string): void {
    const car = this.cars.find((c) => c.getPlate() === plate);
    if (car === undefined) {
      throw new RangeError(\`No car \${plate}\`);
    }
    car.markRepaired();
  }

  private find(reservationId: string): Reservation {
    const reservation = this.reservations.get(reservationId);
    if (reservation === undefined) {
      throw new RangeError(\`No reservation \${reservationId}\`);
    }
    return reservation;
  }

  private findBranch(branchId: string): Branch {
    const branch = this.branches.get(branchId);
    if (branch === undefined) {
      throw new RangeError(\`No branch \${branchId}\`);
    }
    return branch;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`reserve` takes one ID per request, before it tries any car, so a refused request leaves a gap in the numbers. It tries each car of the category in turn and stops at the first one that says yes. Every decision about a car is made by the car.',
    },
    {
      kind: 'text',
      text: 'Time to run the week. Three branches, three cars: a hatchback and an SUV at the airport, and an SUV in Mysuru. The clock’s time sits in an `AtomicReference`, a holder that threads can read safely, so the demo can move it by hand.\n\nThe last part is the race from the opening scene. Eight threads wait at a `CountDownLatch`, a gate that opens for all of them at once, and then all eight try to reserve the airport’s only hatchback for the same day. The TypeScript tab runs the eight attempts as async tasks, which take turns on JavaScript’s single thread.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'A week of rentals, with the printed output.',
      code: `import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        AtomicReference<LocalDateTime> now = new AtomicReference<>(LocalDateTime.of(2026, 3, 9, 10, 0));
        Clock clock = now::get;
        RentalPricing pricing = new RentalPricing(
                Map.of(CarCategory.HATCHBACK, 180_000L, CarCategory.SEDAN, 250_000L, CarCategory.SUV, 350_000L),
                Map.of(CarCategory.HATCHBACK, 20_000L, CarCategory.SEDAN, 30_000L, CarCategory.SUV, 40_000L),
                150_000L);
        RentalService rentals = new RentalService(pricing, clock);
        Branch airport = new Branch("BLR-AIR", "Bengaluru Airport");
        Branch mysuru = new Branch("MYS", "Mysuru");
        rentals.addBranch(airport);
        rentals.addBranch(new Branch("BLR-KOR", "Koramangala"));
        rentals.addBranch(mysuru);
        Car ka01 = new Car("KA01 1234", CarCategory.HATCHBACK, airport);
        Car ka05 = new Car("KA05 4321", CarCategory.SUV, airport);
        rentals.addCar(ka01);
        rentals.addCar(ka05);
        rentals.addCar(new Car("KA09 5555", CarCategory.SUV, mysuru));

        System.out.println("-- " + RentalPeriod.stamp(now.get()));
        reserve(rentals, "Imran", CarCategory.SUV, "BLR-AIR", "MYS", period(13, 9, 15, 9));
        reserve(rentals, "Fatima", CarCategory.SUV, "BLR-AIR", "BLR-AIR", period(16, 10, 17, 10));
        reserve(rentals, "Fatima", CarCategory.HATCHBACK, "BLR-AIR", "BLR-AIR", period(16, 10, 17, 10));
        reserve(rentals, "Joseph", CarCategory.SUV, "MYS", "MYS", period(15, 12, 16, 12));

        now.set(LocalDateTime.of(2026, 3, 13, 9, 10));
        System.out.println("-- " + RentalPeriod.stamp(now.get()));
        pickUp(rentals, "R-1", ka05);

        now.set(LocalDateTime.of(2026, 3, 15, 11, 40));
        System.out.println("-- " + RentalPeriod.stamp(now.get()));
        returnCar(rentals, "R-1", "MYS", new DamageReport("scratch on rear bumper", 250_000));
        System.out.println(ka05.getPlate() + " is " + ka05.getStatus() + " at " + ka05.getBranch().name());

        now.set(LocalDateTime.of(2026, 3, 15, 12, 0));
        System.out.println("-- " + RentalPeriod.stamp(now.get()));
        pickUp(rentals, "R-4", ka05);

        now.set(LocalDateTime.of(2026, 3, 15, 13, 0));
        System.out.println("-- " + RentalPeriod.stamp(now.get()));
        rentals.markRepaired("KA05 4321");
        System.out.println(ka05.getPlate() + " repaired: " + ka05.getStatus() + " at " + ka05.getBranch().name());
        pickUp(rentals, "R-4", ka05);
        rentals.cancel("R-3");
        System.out.println("R-3 cancelled");

        now.set(LocalDateTime.of(2026, 3, 16, 12, 20));
        System.out.println("-- " + RentalPeriod.stamp(now.get()));
        returnCar(rentals, "R-4", "MYS", DamageReport.NONE);

        // Eight customers try to reserve the airport's only hatchback at the same moment.
        AtomicInteger winners = new AtomicInteger();
        CountDownLatch gate = new CountDownLatch(1);
        List<Thread> threads = new ArrayList<>();
        for (int i = 1; i <= 8; i++) {
            String customer = "customer-" + i;
            Thread thread = new Thread(() -> {
                try {
                    gate.await();
                    rentals.reserve(customer, CarCategory.HATCHBACK, "BLR-AIR", "BLR-AIR", period(20, 10, 21, 10));
                    winners.incrementAndGet();
                } catch (IllegalStateException e) {
                    // No hatchback left: expected for all but one thread.
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            });
            threads.add(thread);
            thread.start();
        }
        gate.countDown();
        for (Thread thread : threads) {
            thread.join();
        }
        System.out.println("KA01 1234 on 20 March: reserved by " + winners.get() + " of 8 customers");
    }

    private static RentalPeriod period(int fromDay, int fromHour, int toDay, int toHour) {
        return new RentalPeriod(LocalDateTime.of(2026, 3, fromDay, fromHour, 0), LocalDateTime.of(2026, 3, toDay, toHour, 0));
    }

    private static String rupees(long paise) {
        String whole = String.format(Locale.ROOT, "₹%,d", paise / 100);
        return paise % 100 == 0 ? whole : whole + String.format(".%02d", paise % 100);
    }

    private static void reserve(RentalService rentals, String customer, CarCategory category,
                                String fromBranch, String toBranch, RentalPeriod period) {
        try {
            Reservation r = rentals.reserve(customer, category, fromBranch, toBranch, period);
            System.out.println(r.getId() + ": " + category + " " + r.getCar().getPlate() + " for " + customer + ", "
                    + r.getPickupBranch().name() + " to " + r.getReturnBranch().name() + ", " + period);
        } catch (IllegalStateException e) {
            System.out.println(customer + " refused: " + e.getMessage());
        }
    }

    private static void pickUp(RentalService rentals, String reservationId, Car car) {
        try {
            rentals.pickUp(reservationId);
            System.out.println(reservationId + " picked up: " + car.getPlate() + " is " + car.getStatus());
        } catch (IllegalStateException e) {
            System.out.println(reservationId + " not picked up: " + e.getMessage());
        }
    }

    private static void returnCar(RentalService rentals, String reservationId, String branchId, DamageReport damage) {
        Invoice bill = rentals.returnCar(reservationId, branchId, damage);
        System.out.println(reservationId + " returned at " + branchId + ": rental " + rupees(bill.rentalPaise())
                + " + late " + rupees(bill.lateFeePaise()) + " + one-way " + rupees(bill.oneWayFeePaise())
                + " + damage " + rupees(bill.damagePaise()) + " = " + rupees(bill.total()));
    }
}

// -- 2026-03-09 10:00
// R-1: SUV KA05 4321 for Imran, Bengaluru Airport to Mysuru, 2026-03-13 09:00 to 2026-03-15 09:00
// Fatima refused: No SUV free at Bengaluru Airport, 2026-03-16 10:00 to 2026-03-17 10:00
// R-3: HATCHBACK KA01 1234 for Fatima, Bengaluru Airport to Bengaluru Airport, 2026-03-16 10:00 to 2026-03-17 10:00
// R-4: SUV KA05 4321 for Joseph, Mysuru to Mysuru, 2026-03-15 12:00 to 2026-03-16 12:00
// -- 2026-03-13 09:10
// R-1 picked up: KA05 4321 is RENTED
// -- 2026-03-15 11:40
// R-1 returned at MYS: rental ₹7,000 + late ₹1,200 + one-way ₹1,500 + damage ₹2,500 = ₹12,200
// KA05 4321 is IN_SERVICE at Mysuru
// -- 2026-03-15 12:00
// R-4 not picked up: Car KA05 4321 is IN_SERVICE
// -- 2026-03-15 13:00
// KA05 4321 repaired: AVAILABLE at Mysuru
// R-4 picked up: KA05 4321 is RENTED
// R-3 cancelled
// -- 2026-03-16 12:20
// R-4 returned at MYS: rental ₹3,500 + late ₹0 + one-way ₹0 + damage ₹0 = ₹3,500
// KA01 1234 on 20 March: reserved by 1 of 8 customers`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function at(day: number, hour: number, minute = 0): Date {
  return new Date(Date.UTC(2026, 2, day, hour, minute));
}

function period(fromDay: number, fromHour: number, toDay: number, toHour: number): RentalPeriod {
  return new RentalPeriod(at(fromDay, fromHour), at(toDay, toHour));
}

function rupees(paise: number): string {
  const whole = \`₹\${Math.floor(paise / 100).toLocaleString('en-IN')}\`;
  return paise % 100 === 0 ? whole : \`\${whole}.\${String(paise % 100).padStart(2, '0')}\`;
}

function reserve(rentals: RentalService, customer: string, category: CarCategory, fromBranch: string, toBranch: string, p: RentalPeriod): void {
  try {
    const r = rentals.reserve(customer, category, fromBranch, toBranch, p);
    console.log(\`\${r.getId()}: \${category} \${r.getCar().getPlate()} for \${customer}, \${r.getPickupBranch().name} to \${r.getReturnBranch().name}, \${p.toString()}\`);
  } catch (e) {
    if (e instanceof Error) console.log(\`\${customer} refused: \${e.message}\`);
  }
}

function pickUp(rentals: RentalService, reservationId: string, car: Car): void {
  try {
    rentals.pickUp(reservationId);
    console.log(\`\${reservationId} picked up: \${car.getPlate()} is \${car.getStatus()}\`);
  } catch (e) {
    if (e instanceof Error) console.log(\`\${reservationId} not picked up: \${e.message}\`);
  }
}

function returnCar(rentals: RentalService, reservationId: string, branchId: string, damage: DamageReport): void {
  const bill = rentals.returnCar(reservationId, branchId, damage);
  console.log(
    \`\${reservationId} returned at \${branchId}: rental \${rupees(bill.rentalPaise)} + late \${rupees(bill.lateFeePaise)}\` +
      \` + one-way \${rupees(bill.oneWayFeePaise)} + damage \${rupees(bill.damagePaise)} = \${rupees(bill.total())}\`,
  );
}

let now = at(9, 10);
const clock: Clock = { now: () => now };
const pricing = new RentalPricing(
  { HATCHBACK: 180_000, SEDAN: 250_000, SUV: 350_000 },
  { HATCHBACK: 20_000, SEDAN: 30_000, SUV: 40_000 },
  150_000,
);
const rentals = new RentalService(pricing, clock);
const airport = new Branch('BLR-AIR', 'Bengaluru Airport');
const mysuru = new Branch('MYS', 'Mysuru');
rentals.addBranch(airport);
rentals.addBranch(new Branch('BLR-KOR', 'Koramangala'));
rentals.addBranch(mysuru);
const ka01 = new Car('KA01 1234', 'HATCHBACK', airport);
const ka05 = new Car('KA05 4321', 'SUV', airport);
rentals.addCar(ka01);
rentals.addCar(ka05);
rentals.addCar(new Car('KA09 5555', 'SUV', mysuru));

console.log(\`-- \${stamp(now)}\`);
reserve(rentals, 'Imran', 'SUV', 'BLR-AIR', 'MYS', period(13, 9, 15, 9));
reserve(rentals, 'Fatima', 'SUV', 'BLR-AIR', 'BLR-AIR', period(16, 10, 17, 10));
reserve(rentals, 'Fatima', 'HATCHBACK', 'BLR-AIR', 'BLR-AIR', period(16, 10, 17, 10));
reserve(rentals, 'Joseph', 'SUV', 'MYS', 'MYS', period(15, 12, 16, 12));

now = at(13, 9, 10);
console.log(\`-- \${stamp(now)}\`);
pickUp(rentals, 'R-1', ka05);

now = at(15, 11, 40);
console.log(\`-- \${stamp(now)}\`);
returnCar(rentals, 'R-1', 'MYS', new DamageReport('scratch on rear bumper', 250_000));
console.log(\`\${ka05.getPlate()} is \${ka05.getStatus()} at \${ka05.getBranch().name}\`);

now = at(15, 12);
console.log(\`-- \${stamp(now)}\`);
pickUp(rentals, 'R-4', ka05);

now = at(15, 13);
console.log(\`-- \${stamp(now)}\`);
rentals.markRepaired('KA05 4321');
console.log(\`\${ka05.getPlate()} repaired: \${ka05.getStatus()} at \${ka05.getBranch().name}\`);
pickUp(rentals, 'R-4', ka05);
rentals.cancel('R-3');
console.log('R-3 cancelled');

now = at(16, 12, 20);
console.log(\`-- \${stamp(now)}\`);
returnCar(rentals, 'R-4', 'MYS', DamageReport.NONE);

// Eight customers try to reserve the airport's only hatchback at once, as async tasks.
const attempts = Array.from({ length: 8 }, async (_, i) => {
  await Promise.resolve();
  try {
    rentals.reserve(\`customer-\${i + 1}\`, 'HATCHBACK', 'BLR-AIR', 'BLR-AIR', period(20, 10, 21, 10));
    return true;
  } catch {
    return false;
  }
});
void Promise.all(attempts).then((results) => {
  console.log(\`KA01 1234 on 20 March: reserved by \${results.filter((won) => won).length} of 8 customers\`);
});

// -- 2026-03-09 10:00
// R-1: SUV KA05 4321 for Imran, Bengaluru Airport to Mysuru, 2026-03-13 09:00 to 2026-03-15 09:00
// Fatima refused: No SUV free at Bengaluru Airport, 2026-03-16 10:00 to 2026-03-17 10:00
// R-3: HATCHBACK KA01 1234 for Fatima, Bengaluru Airport to Bengaluru Airport, 2026-03-16 10:00 to 2026-03-17 10:00
// R-4: SUV KA05 4321 for Joseph, Mysuru to Mysuru, 2026-03-15 12:00 to 2026-03-16 12:00
// -- 2026-03-13 09:10
// R-1 picked up: KA05 4321 is RENTED
// -- 2026-03-15 11:40
// R-1 returned at MYS: rental ₹7,000 + late ₹1,200 + one-way ₹1,500 + damage ₹2,500 = ₹12,200
// KA05 4321 is IN_SERVICE at Mysuru
// -- 2026-03-15 12:00
// R-4 not picked up: Car KA05 4321 is IN_SERVICE
// -- 2026-03-15 13:00
// KA05 4321 repaired: AVAILABLE at Mysuru
// R-4 picked up: KA05 4321 is RENTED
// R-3 cancelled
// -- 2026-03-16 12:20
// R-4 returned at MYS: rental ₹3,500 + late ₹0 + one-way ₹0 + damage ₹0 = ₹3,500
// KA01 1234 on 20 March: reserved by 1 of 8 customers`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Follow KA05. It left the airport with Imran and came back in Mysuru, late and scratched: ₹12,200 in four clear lines. The scratch sent it to IN_SERVICE, so Joseph’s noon pickup was refused until the 13:00 repair. Then the same car served Joseph in Mysuru, as the location check had planned days earlier.\n\nFatima’s first request was refused because no SUV would be at the airport, which left the gap at R-2. Joseph came back 20 minutes late, inside the grace period, so he paid only his day. And of eight threads that grabbed the hatchback at once, exactly one got it, every run.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Try it yourself',
      text: 'Delete the word `synchronized` from `Car.tryReserve` and run the race many times. Now two threads can both see an empty list and both write to it: one car, reserved twice, exactly like the opening scene. It happens only on some runs, which is why this bug slips through testing.',
    },
    { kind: 'heading', text: 'With several servers: lock the car’s row' },
    {
      kind: 'text',
      text: 'The `synchronized` lock lives inside one Java process. With several app servers, the database must do what the car’s lock does. The idea carries over directly: one row per car in a `car` table, and every reservation for that car first locks that row.\n\nInside a transaction, `SELECT ... FOR UPDATE` reads a row and locks it until the transaction ends. A second transaction asking for the same row lock waits. So the server that locks car KA01’s row can check KA01’s reservations and insert a new one, knowing no other server is doing the same for KA01. Servers booking other cars lock other rows and never wait. The examples use PostgreSQL.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Reserving car 1, the way Car.tryReserve does it.',
      code: `BEGIN;

-- Take this car's lock: another transaction asking for it waits here.
SELECT branch_id FROM car WHERE id = 1 FOR UPDATE;

-- Check: does any active reservation overlap 20 March 10:00 to 21 March 10:00?
-- (each starts before the other ends)
SELECT count(*) FROM reservation
WHERE car_id = 1
  AND status IN ('RESERVED', 'PICKED_UP')
  AND starts_at < '2026-03-21 10:00'
  AND ends_at   > '2026-03-20 10:00';
-- count = 0: nothing overlaps. The location checks read the reservations
-- just before and just after in the same transaction.

-- Write, then release the lock by committing.
INSERT INTO reservation (id, car_id, customer, starts_at, ends_at, status)
VALUES ('R-5', 1, 'Neha', '2026-03-20 10:00', '2026-03-21 10:00', 'RESERVED');
COMMIT;`,
    },
    {
      kind: 'text',
      text: 'Locking the car’s row is the database version of `synchronized` on the car. Keep the transaction short: lock, check, insert, commit. This relies on PostgreSQL’s default isolation level, Read Committed, where each statement sees rows committed before it began. So the second server, once it gets the lock, counts the reservation the first server just committed.\n\nAs a final guard, add an exclusion constraint on the car and the rental period, like the one in [Hotel booking](lesson:project-hotel-booking). It needs the `btree_gist` extension too. Then the database itself refuses two overlapping active reservations for one car, even if some code path forgets the lock.',
    },
    {
      kind: 'think',
      question: 'Why lock the car’s row instead of the reservation rows?',
      answer: 'Because the danger is a reservation that doesn’t exist yet. `SELECT ... FOR UPDATE` can lock only rows that are already there. Two servers checking KA01 for 20 March both find *no* overlapping reservation rows, so there is nothing to lock, and both insert. Locking the car’s row gives them something that always exists to queue on. It’s the same reason the Java design locks the `Car` object, not a reservation.',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      caption: 'The main decisions, the pattern or principle behind each, and why.',
      columns: ['Decision', 'Pattern or principle', 'Why'],
      rows: [
        ['Car state separate from reservations', 'State machine ([State diagrams](lesson:state-diagrams))', 'What the car is doing now and what it’s booked for later are different facts that change at different times.'],
        ['All car changes go through `Car`, which is `synchronized`', '[Encapsulation](lesson:encapsulation), [Concurrency basics](lesson:concurrency-basics)', 'One object owns the state, so one lock per car stops double reservations, and different cars never wait.'],
        ['Availability checks location as well as dates', '[Information expert](lesson:from-requirements-to-classes)', 'The car has its list and its branch, so the car is the class that can answer "free then, and there?"'],
        ['Bill worked out by `RentalPricing`, outside the lock', '[Single responsibility](lesson:single-responsibility)', 'Prices change often; car logic doesn’t. Reading-only work keeps locks short.'],
        ['`DamageReport.NONE` instead of `null`', '[Null Object](lesson:null-object)', 'The return path has one shape, damaged or not, with no null checks.'],
        ['Time from an injected `Clock`', '[Dependency inversion](lesson:dependency-inversion), [Testability](lesson:designing-for-testability)', 'The demo sets the exact minute of each return, so late fees are tested exactly.'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** Many rental systems book a *category* at a branch, keep a count of free cars per category per day, and pick the actual car at the counter. That absorbs late returns, because any free car will do. The cost is that "free" becomes a forecast, and one-way rentals need cars moved between branches to keep the counts true. Assigning a car at booking time, as here, keeps every rule exact and easy to show.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'list',
      items: [
        '**End before start:** `RentalPeriod` refuses to exist.',
        '**Pickup by the wrong branch, a cancelled reservation or a damaged car:** `Car.pickUp` refuses and changes nothing.',
        '**Returning twice, or a car that was never picked up:** `returnCar` refuses, because the car isn’t RENTED on that reservation.',
        '**Returned at an unplanned branch:** accepted, with the one-way fee. If the car’s next reservation starts elsewhere, that booking must move to another car (see extensions).',
        '**Cancel racing pickup:** both run inside the car’s lock, so one finishes first. If pickup wins, the cancel fails because the reservation is no longer RESERVED.',
      ],
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'table',
      caption: 'Likely follow-up requirements and where each one plugs in.',
      columns: ['New requirement', 'Change'],
      rows: [
        ['Move a booking when its car is late or damaged', 'A `reassign(reservationId)` that cancels the booking on the old car and calls `tryReserve` on other cars of the category, keeping the same customer and period.'],
        ['Deposits and payment', 'Take a deposit at pickup and settle the invoice at return through a `PaymentMethod`, as in [Digital wallet](lesson:project-digital-wallet).'],
        ['Weekend or seasonal tariffs', 'Put the rate lookup behind a `PricingStrategy`, the way [Hotel booking](lesson:project-hotel-booking) prices nights.'],
        ['Cancellation fees', 'A `CancellationPolicy` that charges by how close to pickup the customer cancels, again as in [Hotel booking](lesson:project-hotel-booking).'],
        ['Notify the customer', 'Publish "reserved", "picked up" and "returned" events. See [Observer](lesson:observer) and [Notification system](lesson:project-notification-system).'],
      ],
    },
  ],
  takeaways: [
    'Keep a car’s state (now) apart from its reservations (later): a car can be available today and booked for Friday.',
    'A car is free only if no reservation overlaps and it will be at the pickup branch, and back where its next rental starts.',
    'Put every change to a car and its reservations inside the car, and lock per car: double reservations become impossible, and different cars never wait.',
    'Work out the bill outside the lock, line by line: rental days, started late hours after a grace period, one-way fee, damage.',
    'With several servers, lock the car’s row with SELECT ... FOR UPDATE before checking and inserting, and add an exclusion constraint as the final guard.',
  ],
  explainIt:
    'I’d separate a car’s state, AVAILABLE, RENTED or IN_SERVICE, from its reservations, which are plans for later. Each `Car` keeps its reservations sorted by start time and decides whether a new one fits: no overlap with the half-open `RentalPeriod`, and the car will be at the pickup branch then, given where earlier one-way rentals leave it. All changes to a car and its reservations go through synchronized methods on `Car`, so check-and-claim is atomic per car and different cars don’t contend. On return, `RentalPricing` builds an `Invoice` with rental days, late hours after a 30-minute grace, a one-way fee and any damage, and a damaged car goes to IN_SERVICE until repaired. Across servers, I’d lock the car’s row with SELECT ... FOR UPDATE before checking and inserting.',
  references: [
    {
      title: 'Explicit Locking',
      url: 'https://www.postgresql.org/docs/current/explicit-locking.html',
      source: 'PostgreSQL documentation',
      note: 'Row-level locks such as FOR UPDATE: what they block and how long they last.',
    },
    {
      title: 'Range Types',
      url: 'https://www.postgresql.org/docs/current/rangetypes.html',
      source: 'PostgreSQL documentation',
      note: 'Time ranges and exclusion constraints that refuse overlapping bookings of the same thing.',
    },
    {
      title: 'Transaction Isolation',
      url: 'https://www.postgresql.org/docs/current/transaction-iso.html',
      source: 'PostgreSQL documentation',
      note: 'Read Committed, the default level, and what each statement in a transaction can see.',
    },
    {
      title: 'Null Object',
      url: 'https://refactoring.guru/introduce-null-object',
      source: 'Refactoring.Guru',
      note: 'Replacing null checks with an object that stands for "nothing", as DamageReport.NONE does.',
    },
  ],
});
