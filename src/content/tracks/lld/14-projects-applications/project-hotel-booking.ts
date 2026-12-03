import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: rooms, stays and bookings ---------- */

const cSchedule: DiagramNode = {
  id: 'schedule',
  label: 'RoomSchedule',
  kind: 'class',
  x: 150,
  y: 100,
  members: [
    '- room: Room',
    '- bookings: List<Booking>',
    '---',
    '+ isFree(stay: DateRange): boolean',
    '+ add(booking: Booking): void',
    '+ remove(booking: Booking): void',
  ],
  info: '**RoomSchedule** is the booking register for one room: the confirmed stays in it. It answers one question, "is this room free for these nights?"',
};

const cRoom: DiagramNode = {
  id: 'room',
  label: 'Room',
  kind: 'class',
  x: 150,
  y: 310,
  hidden: true,
  members: ['- number: String', '- type: RoomType'],
  info: '**Room** is one physical room, such as 201. It never changes, so in Java it’s a record.',
};

const cType: DiagramNode = {
  id: 'rtype',
  label: 'RoomType',
  kind: 'class',
  stereotype: 'enum',
  x: 150,
  y: 460,
  hidden: true,
  members: ['STANDARD', 'DELUXE', 'SUITE'],
  info: '**RoomType** is what a guest actually books. Guests ask for "a Deluxe room", not for room 201.',
};

const cBooking: DiagramNode = {
  id: 'booking',
  label: 'Booking',
  kind: 'class',
  x: 580,
  y: 120,
  hidden: true,
  members: [
    '- id: String',
    '- guest: String',
    '- room: Room',
    '- stay: DateRange',
    '- amountPaise: long',
    '- status: BookingStatus',
    '- refundPaise: long',
    '---',
    '+ cancel(refundPaise: long): void',
  ],
  info: '**Booking** is one guest’s stay in one room, with the price they paid. Its only change is cancellation, which records the refund.',
};

const cRange: DiagramNode = {
  id: 'range',
  label: 'DateRange',
  kind: 'class',
  x: 470,
  y: 420,
  hidden: true,
  members: ['- checkIn: LocalDate', '- checkOut: LocalDate', '---', '+ nights(): long', '+ overlaps(other: DateRange): boolean', '+ eachNight(): List<LocalDate>'],
  info: '**DateRange** is a stay: a check-in date and a check-out date. It includes the check-in night and stops before the check-out day, and it owns the overlap rule.',
};

const cStatus: DiagramNode = {
  id: 'bstatus',
  label: 'BookingStatus',
  kind: 'class',
  stereotype: 'enum',
  x: 700,
  y: 400,
  hidden: true,
  members: ['CONFIRMED', 'CANCELLED'],
  info: '**BookingStatus**: a booking starts CONFIRMED and may become CANCELLED. Nothing else.',
};

/* ---------- Diagram 2: the hotel and its rules ---------- */

const hHotel: DiagramNode = {
  id: 'hotel',
  label: 'Hotel',
  kind: 'class',
  x: 465,
  y: 100,
  members: [
    '- schedules: Map<String, RoomSchedule>',
    '- bookings: Map<String, Booking>',
    '---',
    '+ quote(type, stay): long',
    '+ availableRooms(type, stay): List<Room>',
    '+ book(guest, type, stay): Booking',
    '+ cancel(bookingId): Booking',
  ],
  info: '**Hotel** is the entry point the booking app calls. It keeps one schedule per room and every booking by ID, and its booking methods run one at a time.',
};

const hPolicy: DiagramNode = {
  id: 'policy',
  label: 'CancellationPolicy',
  kind: 'class',
  x: 135,
  y: 100,
  hidden: true,
  members: ['+ refundPaise(booking, today): long'],
  info: '**CancellationPolicy** turns "how many days before check-in" into a refund: all of it, half of it, or nothing.',
};

const hPricing: DiagramNode = {
  id: 'pricing',
  label: 'PricingStrategy',
  kind: 'class',
  stereotype: 'interface',
  x: 140,
  y: 270,
  hidden: true,
  members: ['+ nightlyRatePaise(type, night): long'],
  info: '**PricingStrategy** answers one question: what does one night in this room type cost on this date? The hotel adds up the nights.',
};

const hStandard: DiagramNode = {
  id: 'standard',
  label: 'StandardRates',
  kind: 'class',
  x: 110,
  y: 440,
  hidden: true,
  members: ['- rates: Map<RoomType, Long>'],
  info: '**StandardRates** is the rate card: one price per night for each room type, every day of the week.',
};

const hWeekend: DiagramNode = {
  id: 'weekend',
  label: 'WeekendRates',
  kind: 'class',
  x: 330,
  y: 440,
  hidden: true,
  members: ['- inner: PricingStrategy', '- percent: int'],
  info: '**WeekendRates** asks another strategy for the normal rate and adds a percentage on Friday and Saturday nights.',
};

const hClock: DiagramNode = {
  id: 'clock',
  label: 'Clock',
  kind: 'class',
  stereotype: 'interface',
  x: 700,
  y: 260,
  hidden: true,
  members: ['+ today(): LocalDate'],
  info: '**Clock** tells the hotel today’s date, so it can refuse stays that have started and work out refunds. The demo moves it by hand.',
};

const hSchedule: DiagramNode = {
  id: 'schedule',
  label: 'RoomSchedule',
  kind: 'class',
  x: 430,
  y: 330,
  hidden: true,
  members: ['+ isFree(stay): boolean'],
  info: '**RoomSchedule**, from the first diagram, with only the method the hotel calls most.',
};

const hBooking: DiagramNode = {
  id: 'booking',
  label: 'Booking',
  kind: 'class',
  x: 650,
  y: 450,
  hidden: true,
  members: ['- status: BookingStatus'],
  info: '**Booking**, from the first diagram. The hotel keeps every booking by ID so `cancel` can find it.',
};

/* ---------- Diagram 3: who gets which room ---------- */

// Time scale: the night of 22 October is the column centred on x = 235, and each night is 160 units wide.
// A stay is drawn across the columns of its nights, so a two-night block is 300 wide.
const block = (id: string, label: string, x: number, y: number, w: number, info: string, hidden = true): DiagramNode => ({
  id,
  label,
  kind: 'generic',
  x,
  y,
  w,
  hidden,
  info,
});

const tLane201 = block('lane201', 'Room 201', 70, 90, 110, 'Deluxe room 201. Its schedule is the row to the right.', false);
const tLane202 = block('lane202', 'Room 202', 70, 200, 110, 'Deluxe room 202, the hotel’s other Deluxe room.', false);
const tLaneReq = block('lanereq', 'Request', 70, 310, 110, 'The stay a guest is asking for, before the hotel decides where it goes.', false);
const tAsha = block('asha', 'Asha 23–25', 475, 90, 300, 'Asha’s stay: check in on Friday 23 October, check out on Sunday 25. Two nights, Friday and Saturday.');
const tReqRavi = block('reqravi', 'Ravi 22–24', 315, 310, 300, 'Ravi asks for Thursday 22 to Saturday 24: the nights of the 22nd and the 23rd.');
const tRavi = block('ravi', 'Ravi 22–24', 315, 200, 300, 'Ravi’s stay, placed in room 202.');
const tReqMeera = block('reqmeera', 'Meera 24–26', 635, 310, 300, 'Meera asks for Saturday 24 to Monday 26: the nights of the 24th and the 25th.');
const tMeera = block('meera', 'Meera 24–26', 635, 200, 300, 'Meera’s stay, placed in room 202 right after Ravi’s.');
const tReqKabir = block('reqkabir', 'Kabir 23–24', 395, 310, 140, 'Kabir asks for one night, Friday 23 October.');
const tN22 = block('n22', 'Thu 22', 235, 410, 110, 'The night of Thursday 22 October.', false);
const tN23 = block('n23', 'Fri 23', 395, 410, 110, 'The night of Friday 23 October, a weekend night.', false);
const tN24 = block('n24', 'Sat 24', 555, 410, 110, 'The night of Saturday 24 October, a weekend night.', false);
const tN25 = block('n25', 'Sun 25', 715, 410, 110, 'The night of Sunday 25 October.', false);

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s the first of October. Asha books a Deluxe room at a small hotel in Kochi for the long weekend, Friday the 23rd to Sunday the 25th. The app says ₹10,800 and sends a confirmation.\n\nOn the 23rd she arrives with her bags. The front desk looks embarrassed. Ravi booked the same room for the 22nd to the 24th, and he’s already in it. The old system only checked whether two bookings started on the same date. 22 isn’t 23, so it said yes to both.',
    },
    {
      kind: 'text',
      text: 'A hotel booking system looks like a list of reservations. The hard part is a few questions it must answer exactly right. *Is this room free for these nights?* *What do these nights cost?* *How much comes back if the guest cancels?* And *what happens when two guests grab the last room at the same second?* Let’s design it so each answer lives in exactly one place.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The register at the front desk',
      text: 'Old hotels kept a big register: one page per room, one line per stay, written as "check in 23rd, check out 25th". To take a new booking, the clerk opens each page of the right room type and looks for a line that shares a night with the new stay. Checking out on the 24th and checking in on the 24th don’t clash: one guest leaves at 11 am and the next arrives at 2 pm.\n\nEach page is a `RoomSchedule`. The lines are `Booking`s. "Shares a night" is the overlap rule. And the clerk serves one caller at a time, so two callers never get the last room: that’s the lock.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Stay', meaning: 'A check-in date and a check-out date. A stay from the 23rd to the 25th is two nights: the 23rd and the 24th.' },
        { term: 'Room type', meaning: 'What guests book: Standard, Deluxe or Suite. The hotel picks the actual room.' },
        { term: 'Rate', meaning: 'The price of one night in a room type. It can differ by date, for example on weekends.' },
        { term: 'Refund', meaning: 'The part of the price returned when a guest cancels. It depends on how early they cancel.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Clarifying questions and the answers this project designs for.',
      columns: ['Question', 'Answer for this project'],
      rows: [
        ['What does a guest book?', 'A room type for a stay. The hotel assigns a free room of that type.'],
        ['How are dates counted?', 'By nights. Check-out day is not a night, so one guest can check out the same day another checks in.'],
        ['How is a stay priced?', 'Night by night. Friday and Saturday nights cost 20% more than the weekday rate.'],
        ['What are the refund rules?', 'Cancel 7 or more days before check-in: full refund. 2 to 6 days: half. Less than 2 days: nothing.'],
        ['Can a stay be booked or cancelled after it has started?', 'No. Check-in day itself is still allowed.'],
        ['What if two guests want the last room at once?', 'Exactly one gets it. The other is told no room is free.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** rooms and room types, availability over date ranges, a price quote, booking, cancellation with refunds, and two guests booking at once, in memory and in the database.',
        '**Out of scope:** payment itself, check-in and check-out at the desk, several hotels, overbooking on purpose, and loyalty discounts. The extensions section shows where some of these plug in.',
      ],
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'text',
      text: 'One idea shapes the whole design. A room is a physical thing that exists for years. Whether it’s taken is a fact about *nights*: room 201 can be taken on the 23rd and free on the 26th. So the room stores nothing about bookings, and each room gets a schedule of its stays, like the meeting rooms in [Meeting room scheduler](lesson:project-meeting-room-scheduler).\n\n**A room is a thing. Being booked is a fact about nights.**',
    },
    {
      kind: 'table',
      caption: 'Each class and what it is responsible for.',
      columns: ['Class', 'Responsibility'],
      rows: [
        ['`DateRange`', 'A stay: check-in and check-out. Counts nights and owns the overlap rule.'],
        ['`Room`, `RoomType`', 'A physical room and the type guests book.'],
        ['`Booking`, `BookingStatus`', 'One guest’s stay in one room, its price, and whether it was cancelled with what refund.'],
        ['`RoomSchedule`', 'One room’s confirmed stays. Says whether a stay fits.'],
        ['`PricingStrategy`, `StandardRates`, `WeekendRates`', 'The price of one night, swappable.'],
        ['`CancellationPolicy`', 'How much of the price comes back, given the date of cancelling.'],
        ['`Hotel`', 'The entry point: quote, find free rooms, book, cancel.'],
        ['`Clock`', 'Today’s date, from outside, so tests can choose it.'],
      ],
    },
    { kind: 'heading', text: 'The class diagram' },
    {
      kind: 'text',
      text: 'We start with rooms, stays and bookings. A filled diamond is composition, an open arrow is an association, and the numbers are multiplicities, as in [Relationships between classes](lesson:class-relationships).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Rooms, stays and bookings',
        width: 800,
        height: 520,
        nodes: [cSchedule, cRoom, cType, cBooking, cRange, cStatus],
        edges: [
          { id: 'schedule-room', from: 'schedule', to: 'room', relation: 'association', toLabel: '1', hidden: true },
          { id: 'room-type', from: 'room', to: 'rtype', relation: 'association', hidden: true },
          { id: 'schedule-booking', from: 'schedule', to: 'booking', relation: 'association', toLabel: '*', hidden: true },
          { id: 'booking-room', from: 'booking', to: 'room', relation: 'association', toLabel: '1', hidden: true },
          { id: 'booking-range', from: 'booking', to: 'range', relation: 'association', hidden: true },
          { id: 'booking-status', from: 'booking', to: 'bstatus', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'One schedule per room',
            caption: '`RoomSchedule` is one page of the register. It answers whether a stay fits in its room, and adds or removes stays.',
            focus: ['schedule'],
          },
          {
            title: 'It belongs to a room',
            caption: 'Each schedule is for exactly one `Room`. The room itself is just a number and a type, and never changes.',
            show: ['room', 'schedule-room'],
            focus: ['schedule', 'room'],
            activeEdges: ['schedule-room'],
          },
          {
            title: 'Every room has a type',
            caption: '`RoomType` is an enum. Guests book a type, and the hotel picks a free room of that type.',
            show: ['rtype', 'room-type'],
            focus: ['room', 'rtype'],
            activeEdges: ['room-type'],
          },
          {
            title: 'A schedule holds bookings',
            caption: 'The schedule keeps the confirmed bookings for its room, any number of them. A cancelled booking is taken off the page.',
            show: ['booking', 'schedule-booking'],
            focus: ['schedule', 'booking'],
            activeEdges: ['schedule-booking'],
          },
          {
            title: 'A booking names its room',
            caption: 'Each booking points to the one room it was given, so the hotel can find the right schedule when the guest cancels.',
            show: ['booking-room'],
            focus: ['booking', 'room'],
            activeEdges: ['booking-room'],
          },
          {
            title: 'A booking has a stay',
            caption: '`DateRange` is the stay, check-in to check-out. It counts the nights, lists them one by one for pricing, and owns the one overlap rule.',
            show: ['range', 'booking-range'],
            focus: ['booking', 'range'],
            activeEdges: ['booking-range'],
          },
          {
            title: 'And a status',
            caption: 'A booking is CONFIRMED until it’s cancelled. Cancelling records the refund, and can happen only once.',
            show: ['bstatus', 'booking-status'],
            focus: ['booking', 'bstatus'],
            activeEdges: ['booking-status'],
          },
          {
            title: 'Rooms, stays and bookings',
            caption: 'Rooms never change. Bookings live on the schedule of their room, and every clash check goes through `DateRange.overlaps`, written once.',
            focus: ['schedule', 'room', 'rtype', 'booking', 'range', 'bstatus'],
            activeEdges: ['schedule-room', 'room-type', 'schedule-booking', 'booking-room', 'booking-range', 'booking-status'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the hotel itself, and the rules that change most often: prices and refunds. Watch how each rule gets its own small class, so changing a rule never means editing `Hotel`.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The hotel and its rules',
        width: 800,
        height: 520,
        nodes: [hHotel, hPolicy, hPricing, hStandard, hWeekend, hClock, hSchedule, hBooking],
        edges: [
          { id: 'hotel-schedule', from: 'hotel', to: 'schedule', relation: 'composition', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 'schedule-booking', from: 'schedule', to: 'booking', relation: 'association', toLabel: '*', hidden: true },
          { id: 'hotel-booking', from: 'hotel', to: 'booking', relation: 'association', toLabel: '*', hidden: true },
          { id: 'hotel-pricing', from: 'hotel', to: 'pricing', relation: 'association', hidden: true },
          { id: 'standard-pricing', from: 'standard', to: 'pricing', relation: 'implements', hidden: true },
          { id: 'weekend-pricing', from: 'weekend', to: 'pricing', relation: 'implements', hidden: true },
          { id: 'weekend-inner', from: 'weekend', to: 'pricing', relation: 'association', curve: 40, hidden: true },
          { id: 'hotel-policy', from: 'hotel', to: 'policy', relation: 'association', hidden: true },
          { id: 'hotel-clock', from: 'hotel', to: 'clock', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'The hotel is the entry point',
            caption: '`Hotel` has the calls the booking app makes: quote a price, list free rooms, book, and cancel.',
            focus: ['hotel'],
          },
          {
            title: 'It owns the schedules',
            caption: 'When a room is added, the hotel creates its schedule. The schedules are its parts, so the line is a composition.',
            show: ['schedule', 'hotel-schedule'],
            focus: ['hotel', 'schedule'],
            activeEdges: ['hotel-schedule'],
          },
          {
            title: 'And finds bookings by ID',
            caption: 'Each confirmed booking sits on its room’s schedule. The hotel also keeps every booking by ID, so a cancel request can find it in one lookup.',
            show: ['booking', 'schedule-booking', 'hotel-booking'],
            focus: ['hotel', 'schedule', 'booking'],
            activeEdges: ['schedule-booking', 'hotel-booking'],
          },
          {
            title: 'Prices come from a strategy',
            caption: 'The hotel doesn’t know any rates. It asks a `PricingStrategy` for each night of the stay and adds them up.',
            show: ['pricing', 'hotel-pricing'],
            focus: ['hotel', 'pricing'],
            activeEdges: ['hotel-pricing'],
          },
          {
            title: 'The rate card',
            caption: '`StandardRates` is the simplest strategy: one price per room type, every night of the week.',
            show: ['standard', 'standard-pricing'],
            focus: ['pricing', 'standard'],
            activeEdges: ['standard-pricing'],
          },
          {
            title: 'Weekend nights cost more',
            caption: '`WeekendRates` is a strategy that also holds one. It asks the inner strategy for the normal rate and adds 20% on Friday and Saturday nights. This is the [Strategy](lesson:strategy) pattern, with a wrapper in the style of [Decorator](lesson:decorator).',
            show: ['weekend', 'weekend-pricing', 'weekend-inner'],
            focus: ['pricing', 'weekend'],
            activeEdges: ['weekend-pricing', 'weekend-inner'],
          },
          {
            title: 'Refunds have their own rule',
            caption: '`CancellationPolicy` turns "days before check-in" into an amount. When the rules change, only this class changes.',
            show: ['policy', 'hotel-policy'],
            focus: ['hotel', 'policy'],
            activeEdges: ['hotel-policy'],
          },
          {
            title: 'Today comes from a clock',
            caption: 'Refunds and "has this stay started?" both depend on today’s date. The hotel asks a `Clock`, so the demo can pick the date.',
            show: ['clock', 'hotel-clock'],
            focus: ['hotel', 'clock'],
            activeEdges: ['hotel-clock'],
          },
          {
            title: 'The whole hotel',
            caption: 'The hotel coordinates. Each rule lives in its own class: overlap in `DateRange`, prices in a strategy, refunds in the policy. A new rate plan or refund rule is a new class, not an edit to `Hotel`.',
            focus: ['hotel', 'schedule', 'booking', 'pricing', 'standard', 'weekend', 'policy', 'clock'],
            activeEdges: ['hotel-schedule', 'schedule-booking', 'hotel-booking', 'hotel-pricing', 'standard-pricing', 'weekend-pricing', 'weekend-inner', 'hotel-policy', 'hotel-clock'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Availability: counting nights' },
    {
      kind: 'text',
      text: 'Back to Asha and Ravi. The old system compared start dates. The right rule is the one from [Meeting room scheduler](lesson:project-meeting-room-scheduler): two stays clash when each starts before the other ends, `a.checkIn < b.checkOut && b.checkIn < a.checkOut`.\n\nA stay is a **half-open interval**: it includes its check-in night and stops before its check-out day. That’s exactly how hotels think. Checking out on the 24th means you don’t sleep there on the 24th. The hotel has two Deluxe rooms, 201 and 202. Watch four requests arrive.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Who gets which Deluxe room, 22–26 October',
        width: 800,
        height: 460,
        nodes: [tLane201, tLane202, tLaneReq, tAsha, tReqRavi, tRavi, tReqMeera, tMeera, tReqKabir, tN22, tN23, tN24, tN25],
        edges: [],
        steps: [
          {
            title: 'Asha takes room 201',
            caption: 'Each column is one night. Asha books 23 to 25 October: the nights of Friday the 23rd and Saturday the 24th. Both rooms are empty, so she gets the first one, 201.',
            show: ['asha'],
            focus: ['asha', 'lane201', 'n23', 'n24'],
            nodeState: { asha: { tone: 'ok', badge: 'B-1' } },
          },
          {
            title: 'Ravi asks for 22 to 24',
            caption: 'Ravi wants the nights of the 22nd and the 23rd. Room 201 is tried first. Asha is there on the night of the 23rd, so 201 clashes.',
            show: ['reqravi'],
            focus: ['reqravi', 'lanereq', 'asha', 'n22', 'n23'],
            nodeState: { reqravi: { tone: 'warn', badge: 'trying 201' }, asha: { tone: 'error', badge: 'clash' } },
            inspect: [{ label: 'Room 201', content: 'Ravi 22-24 vs Asha 23-25\n22 < 25  yes\n23 < 24  yes\noverlap = yes (the night of the 23rd)', language: 'text' }],
          },
          {
            title: 'Ravi gets room 202',
            caption: 'Room 202 is empty, so Ravi’s stay goes there.',
            show: ['ravi'],
            hide: ['reqravi'],
            focus: ['ravi', 'lane202'],
            nodeState: { ravi: { tone: 'ok', badge: 'B-2' } },
          },
          {
            title: 'Meera asks for 24 to 26',
            caption: 'Meera wants the nights of the 24th and the 25th. Asha is in 201 on the night of the 24th, so 201 clashes again.',
            show: ['reqmeera'],
            focus: ['reqmeera', 'lanereq', 'asha', 'n24', 'n25'],
            nodeState: { reqmeera: { tone: 'warn', badge: 'trying 201' }, asha: { tone: 'error', badge: 'clash' } },
            inspect: [{ label: 'Room 201', content: 'Meera 24-26 vs Asha 23-25\n24 < 25  yes\n23 < 26  yes\noverlap = yes (the night of the 24th)', language: 'text' }],
          },
          {
            title: 'Meera follows Ravi in 202',
            caption: 'Ravi checks out on the morning of the 24th and Meera checks in that afternoon. They share a day but no night, so 202 is free for her.',
            show: ['meera'],
            hide: ['reqmeera'],
            focus: ['ravi', 'meera', 'lane202', 'n24'],
            nodeState: { meera: { tone: 'ok', badge: 'B-3' } },
            inspect: [{ label: 'Room 202', content: 'Meera 24-26 vs Ravi 22-24\n24 < 24  no\noverlap = no (Ravi has left)', language: 'text' }],
          },
          {
            title: 'Kabir finds nothing',
            caption: 'Kabir wants one night, Friday the 23rd. Asha has 201 that night and Ravi has 202, so the hotel says no Deluxe room is free.',
            show: ['reqkabir'],
            focus: ['reqkabir', 'asha', 'ravi', 'n23'],
            nodeState: { reqkabir: { tone: 'error', badge: 'refused' }, asha: { tone: 'error', badge: 'clash' }, ravi: { tone: 'error', badge: 'clash' } },
          },
          {
            title: 'Two comparisons, every time',
            caption: 'Every decision came from the same two comparisons, and the check-out day was never counted as a night. That one rule gives a room a busy weekend with no double booking.',
            hide: ['reqkabir'],
            focus: ['asha', 'ravi', 'meera', 'lane201', 'lane202'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Rooms are tried in order, 201 first. A smarter choice of room is a rule that can be swapped in later (see the extensions).\n\n**Two stays clash when each starts before the other ends. The check-out day is never a night.**',
    },
    { kind: 'heading', text: 'Pricing: one night at a time' },
    {
      kind: 'text',
      text: 'The hotel’s Deluxe rate is ₹4,500 a night, and Friday and Saturday nights cost 20% more: ₹5,400. Ravi’s stay runs Thursday to Saturday. What should he pay?\n\nThe hotel asks the pricing strategy about *each night* and adds the answers. Thursday the 22nd is a weekday, ₹4,500. Friday the 23rd is a weekend night, ₹5,400. Total ₹9,900. Asha’s Friday and Saturday come to ₹10,800, and Meera’s Saturday and Sunday to ₹9,900.',
    },
    {
      kind: 'think',
      question: 'Why ask for a price per night? Wouldn’t `rate × nights` be simpler?',
      answer: 'It’s simpler, and it’s wrong as soon as two nights of one stay have different prices. Ravi’s Thursday and Friday cost different amounts, so no single rate times two gives his total. Asking night by night handles weekends, festivals and seasons with the same loop, and each new rate plan stays a tiny class.',
    },
    { kind: 'heading', text: 'Key flow: booking a room' },
    {
      kind: 'text',
      text: 'Let’s watch Meera’s booking from the availability diagram again, this time as objects calling each other. It’s still the first of October.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Meera books a Deluxe room, 24–26 October',
        width: 800,
        height: 420,
        nodes: [
          { id: 'code', label: 'Your code', sublabel: 'booking app', kind: 'generic', x: 90, y: 210, w: 150, info: 'The code behind the booking app. Meera picked Deluxe, 24 to 26 October, and pressed Book.' },
          { id: 'hotel', label: 'hotel: Hotel', kind: 'object', x: 330, y: 210, w: 170, info: 'The hotel object. Its `book` method is `synchronized`, so one booking runs at a time.' },
          { id: 'clock', label: 'clock: Clock', kind: 'object', x: 330, y: 70, w: 160, info: 'The hotel’s clock. In the demo it says 1 October 2026.' },
          { id: 'pricing', label: 'pricing: WeekendRates', kind: 'object', x: 330, y: 350, w: 220, info: 'The pricing strategy: ₹4,500 a night for Deluxe, plus 20% on Friday and Saturday nights.' },
          { id: 's201', label: 'room201: RoomSchedule', kind: 'object', x: 650, y: 130, w: 220, info: 'Room 201’s schedule. Asha is booked from 23 to 25 October.' },
          { id: 's202', label: 'room202: RoomSchedule', kind: 'object', x: 650, y: 290, w: 220, info: 'Room 202’s schedule. Ravi is booked from 22 to 24 October.' },
        ],
        edges: [
          { id: 'c-h', from: 'code', to: 'hotel' },
          { id: 'h-cl', from: 'hotel', to: 'clock' },
          { id: 'h-p', from: 'hotel', to: 'pricing' },
          { id: 'h-1', from: 'hotel', to: 's201' },
          { id: 'h-2', from: 'hotel', to: 's202' },
        ],
        steps: [
          {
            title: 'The app asks to book',
            caption: 'The app calls `hotel.book("Meera", DELUXE, 24–26 Oct)`. The hotel takes its lock on the way in, so no other booking can change a schedule until this one finishes.',
            focus: ['code', 'hotel'],
            activeEdges: ['c-h'],
            nodeState: { hotel: { tone: 'busy', badge: 'locked' } },
            packets: [{ path: ['code', 'hotel'], label: 'book(DELUXE)' }],
          },
          {
            title: 'What’s the date today?',
            caption: 'A stay that has already started can’t be booked, so the hotel asks its clock. It’s the 1st, and check-in on the 24th is still ahead, so the request goes on.',
            focus: ['hotel', 'clock'],
            activeEdges: ['h-cl'],
            nodeState: { hotel: { tone: 'busy', badge: 'locked' } },
            packets: [
              { path: ['hotel', 'clock'], label: 'today()' },
              { path: ['clock', 'hotel'], label: '2026-10-01', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Is room 201 free?',
            caption: 'Only Deluxe rooms are asked. Room 201 compares the stay with Asha’s 23 to 25 and finds the shared night of the 24th.',
            focus: ['hotel', 's201'],
            activeEdges: ['h-1'],
            nodeState: { hotel: { tone: 'busy', badge: 'locked' }, s201: { tone: 'error', badge: 'busy' } },
            packets: [
              { path: ['hotel', 's201'], label: 'isFree(24-26)' },
              { path: ['s201', 'hotel'], label: 'false', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Is room 202 free?',
            caption: 'Room 202 compares it with Ravi’s 22 to 24. Ravi leaves on the 24th, so no night is shared.',
            focus: ['hotel', 's202'],
            activeEdges: ['h-2'],
            nodeState: { hotel: { tone: 'busy', badge: 'locked' }, s201: { tone: 'error', badge: 'busy' }, s202: { tone: 'ok', badge: 'free' } },
            packets: [
              { path: ['hotel', 's202'], label: 'isFree(24-26)' },
              { path: ['s202', 'hotel'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'availableRooms(DELUXE, 24-26)', content: '[202]', language: 'text' }],
          },
          {
            title: 'Price the first night',
            caption: 'The hotel asks the strategy about the night of Saturday the 24th. It’s a weekend night: ₹4,500 plus 20%.',
            focus: ['hotel', 'pricing'],
            activeEdges: ['h-p'],
            nodeState: { hotel: { tone: 'busy', badge: 'locked' }, s202: { tone: 'ok', badge: 'free' } },
            packets: [
              { path: ['hotel', 'pricing'], label: 'rate(Sat 24)' },
              { path: ['pricing', 'hotel'], label: '540000', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Price the second night',
            caption: 'Sunday the 25th is a weekday rate. The check-out day, the 26th, is not a night, so it isn’t priced.',
            focus: ['hotel', 'pricing'],
            activeEdges: ['h-p'],
            nodeState: { hotel: { tone: 'busy', badge: 'locked' }, s202: { tone: 'ok', badge: 'free' } },
            packets: [
              { path: ['hotel', 'pricing'], label: 'rate(Sun 25)' },
              { path: ['pricing', 'hotel'], label: '450000', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'quote(DELUXE, 24-26)', content: 'Sat 24  540000 paise  (weekend)\nSun 25  450000 paise\ntotal   990000 paise = ₹9,900', language: 'text' }],
          },
          {
            title: 'Write it on room 202’s page',
            caption: 'The hotel creates booking B-3 and adds it to room 202’s schedule, which checks once more that it fits.',
            focus: ['hotel', 's202'],
            activeEdges: ['h-2'],
            nodeState: { hotel: { tone: 'busy', badge: 'locked' }, s202: { tone: 'ok', badge: 'B-3' } },
            packets: [{ path: ['hotel', 's202'], label: 'add(B-3)' }],
            inspect: [{ label: 'room202 bookings', content: 'B-2  Ravi   2026-10-22 to 2026-10-24\nB-3  Meera  2026-10-24 to 2026-10-26', language: 'text' }],
          },
          {
            title: 'Meera has her room',
            caption: 'The booking goes back to the app, and the lock is released on the way out. Two schedules asked, two nights priced, one booking written.',
            focus: ['code', 'hotel'],
            activeEdges: ['c-h'],
            nodeState: { s202: { tone: 'ok', badge: 'B-3' } },
            packets: [{ path: ['hotel', 'code'], label: 'B-3, room 202', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'B-3: room 202 for Meera, 2026-10-24 to 2026-10-26, ₹9,900', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flow: two guests want the last suite' },
    {
      kind: 'text',
      text: 'The hotel has one suite. On the evening of the 23rd, Neha and Imran both ask for it for 30 October to 1 November, a fraction of a second apart, on two server threads.\n\nWithout a lock, both threads could ask room 301 "are you free?", both hear yes, and both add a booking. That’s the check-then-act race from [Concurrency basics](lesson:concurrency-basics). `Hotel.book` is `synchronized`, so finding a room and writing the booking happen as one step.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Neha and Imran race for the last suite',
        width: 800,
        height: 400,
        nodes: [
          { id: 'neha', label: 'Your code', sublabel: 'Neha’s request', kind: 'generic', x: 95, y: 90, w: 150, info: 'The server thread handling Neha’s request for the suite, 30 October to 1 November.' },
          { id: 'imran', label: 'Your code', sublabel: 'Imran’s request', kind: 'generic', x: 95, y: 330, w: 150, info: 'Another server thread, handling Imran’s request for the same suite and the same nights.' },
          { id: 'hotel', label: 'hotel: Hotel', kind: 'object', x: 390, y: 210, w: 170, info: 'The hotel. A thread must take its lock to run `book`.' },
          { id: 's301', label: 'room301: RoomSchedule', kind: 'object', x: 660, y: 210, w: 220, info: 'The suite’s schedule. Nothing is booked from 30 October yet.' },
        ],
        edges: [
          { id: 'n-h', from: 'neha', to: 'hotel' },
          { id: 'i-h', from: 'imran', to: 'hotel' },
          { id: 'h-s', from: 'hotel', to: 's301' },
        ],
        steps: [
          {
            title: 'Neha’s thread gets in first',
            caption: 'Neha’s thread calls `hotel.book(..., SUITE, 30 Oct–1 Nov)` and takes the hotel’s lock on the way in.',
            focus: ['neha', 'hotel'],
            activeEdges: ['n-h'],
            nodeState: { hotel: { tone: 'busy', badge: 'locked: Neha' } },
            packets: [{ path: ['neha', 'hotel'], label: 'book(SUITE)' }],
          },
          {
            title: 'Imran’s thread must wait',
            caption: 'Imran’s thread calls the same method. The lock is taken, so it waits at the door without looking at any schedule.',
            focus: ['imran', 'hotel'],
            activeEdges: ['i-h'],
            nodeState: { hotel: { tone: 'busy', badge: 'locked: Neha' }, imran: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['imran', 'hotel'], label: 'book(SUITE)' }],
          },
          {
            title: 'The suite is free',
            caption: 'Inside the lock, the hotel asks the suite’s schedule. Nothing is booked on the nights of the 30th and the 31st.',
            focus: ['hotel', 's301'],
            activeEdges: ['h-s'],
            nodeState: { hotel: { tone: 'busy', badge: 'locked: Neha' }, imran: { tone: 'warn', badge: 'waiting' } },
            packets: [
              { path: ['hotel', 's301'], label: 'isFree(30-1)' },
              { path: ['s301', 'hotel'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Claim it before letting go',
            caption: 'Still holding the lock, the hotel prices two weekend nights at ₹9,600 each and adds booking B-5 to the suite’s schedule.',
            focus: ['hotel', 's301'],
            activeEdges: ['h-s'],
            nodeState: { hotel: { tone: 'busy', badge: 'locked: Neha' }, imran: { tone: 'warn', badge: 'waiting' }, s301: { tone: 'ok', badge: 'B-5' } },
            packets: [{ path: ['hotel', 's301'], label: 'add(B-5)' }],
            inspect: [{ label: 'room301 bookings', content: 'B-5  Neha  2026-10-30 to 2026-11-01  ₹19,200', language: 'text' }],
          },
          {
            title: 'Neha has the suite',
            caption: 'The method returns B-5, and the lock is released on the way out.',
            focus: ['neha', 'hotel'],
            activeEdges: ['n-h'],
            nodeState: { imran: { tone: 'warn', badge: 'waiting' }, s301: { tone: 'ok', badge: 'B-5' } },
            packets: [{ path: ['hotel', 'neha'], label: 'B-5', tone: 'response' }],
          },
          {
            title: 'Now Imran’s thread runs',
            caption: 'Imran’s thread takes the lock and asks the same schedule. Taking the same lock guarantees it sees B-5, so the answer is no.',
            focus: ['hotel', 's301'],
            activeEdges: ['h-s'],
            nodeState: { hotel: { tone: 'busy', badge: 'locked: Imran' }, s301: { tone: 'ok', badge: 'B-5' } },
            packets: [
              { path: ['hotel', 's301'], label: 'isFree(30-1)' },
              { path: ['s301', 'hotel'], label: 'false', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Imran is refused',
            caption: 'There’s no other suite, so the hotel throws and releases the lock. One suite, two requests, exactly one booking.',
            focus: ['imran', 'hotel'],
            activeEdges: ['i-h'],
            nodeState: { imran: { tone: 'error', badge: 'refused' }, s301: { tone: 'ok', badge: 'B-5' } },
            packets: [{ path: ['hotel', 'imran'], label: 'no SUITE free', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Imran refused: No SUITE room free 2026-10-30 to 2026-11-01', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'One lock for the whole hotel sounds coarse, but each booking holds it for only microseconds, far less than the time between two bookings at one hotel. If it ever mattered, the lock could be split per room type: a Deluxe booking never needs to wait for a Suite booking.\n\n**Find the room and claim it inside one lock, or two guests will both be told yes.**',
    },
    { kind: 'heading', text: 'Key flow: cancelling with a refund' },
    {
      kind: 'text',
      text: 'Plans change. The refund depends on how many days before check-in the guest cancels, counted from today’s date to the check-in date.',
    },
    {
      kind: 'table',
      caption: 'The hotel’s refund rules, for a ₹9,900 booking.',
      columns: ['Cancelled', 'Refund', 'Example: check-in 22 October'],
      rows: [
        ['7 or more days before check-in', 'All of it', 'Cancel on the 15th or earlier: ₹9,900'],
        ['2 to 6 days before', 'Half', 'Cancel on the 19th: ₹4,950'],
        ['Less than 2 days before', 'Nothing', 'Cancel on the 21st or 22nd: ₹0'],
        ['After check-in day', 'Not allowed', 'The stay has started'],
      ],
    },
    {
      kind: 'text',
      text: 'On 19 October, Ravi cancels his stay. Then, because the app was slow, he taps Cancel again. Watch the second tap fail without refunding him twice.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Ravi cancels on 19 October, then taps again',
        width: 800,
        height: 420,
        nodes: [
          { id: 'code', label: 'Your code', sublabel: 'booking app', kind: 'generic', x: 90, y: 210, w: 150, info: 'The code behind the booking app. Ravi pressed Cancel on booking B-2.' },
          { id: 'hotel', label: 'hotel: Hotel', kind: 'object', x: 330, y: 210, w: 170, info: 'The hotel. `cancel` is `synchronized`, like `book`.' },
          { id: 'clock', label: 'clock: Clock', kind: 'object', x: 330, y: 70, w: 160, info: 'The hotel’s clock. It now says 19 October 2026.' },
          { id: 'policy', label: 'policy: CancellationPolicy', kind: 'object', x: 330, y: 350, w: 240, info: 'The refund rules: all of it from 7 days before check-in, half from 2 days, nothing after that.' },
          { id: 'b2', label: 'b2: Booking', kind: 'object', x: 650, y: 130, w: 160, info: 'Ravi’s booking B-2: room 202, 22 to 24 October, ₹9,900, CONFIRMED.' },
          { id: 's202', label: 'room202: RoomSchedule', kind: 'object', x: 650, y: 300, w: 220, info: 'Room 202’s schedule, holding Ravi’s B-2 and Meera’s B-3.' },
        ],
        edges: [
          { id: 'c-h', from: 'code', to: 'hotel' },
          { id: 'h-cl', from: 'hotel', to: 'clock' },
          { id: 'h-p', from: 'hotel', to: 'policy' },
          { id: 'h-b', from: 'hotel', to: 'b2' },
          { id: 'h-s', from: 'hotel', to: 's202' },
        ],
        steps: [
          {
            title: 'Ravi taps Cancel',
            caption: 'The app calls `hotel.cancel("B-2")`. The hotel takes its lock and looks up the booking by ID.',
            focus: ['code', 'hotel'],
            activeEdges: ['c-h'],
            packets: [{ path: ['code', 'hotel'], label: 'cancel(B-2)' }],
          },
          {
            title: 'What’s the date today?',
            caption: 'The refund depends on today’s date, so the hotel asks its clock. It’s 19 October.',
            focus: ['hotel', 'clock'],
            activeEdges: ['h-cl'],
            packets: [
              { path: ['hotel', 'clock'], label: 'today()' },
              { path: ['clock', 'hotel'], label: '2026-10-19', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'How much comes back?',
            caption: 'The policy counts the days from the 19th to check-in on the 22nd: three. That’s in the 2-to-6-day band, so half the price comes back.',
            focus: ['hotel', 'policy'],
            activeEdges: ['h-p'],
            packets: [
              { path: ['hotel', 'policy'], label: 'refundPaise(B-2)' },
              { path: ['policy', 'hotel'], label: '495000', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'refundPaise(B-2, 2026-10-19)', content: 'check-in     2026-10-22\ndays before  3\nrule         2 to 6 days: half\nrefund       990000 / 2 = 495000 paise', language: 'text' }],
          },
          {
            title: 'Mark the booking cancelled',
            caption: 'The booking checks it’s still CONFIRMED, then records the cancellation and the refund.',
            focus: ['hotel', 'b2'],
            activeEdges: ['h-b'],
            nodeState: { b2: { tone: 'warn', badge: 'CANCELLED' } },
            packets: [{ path: ['hotel', 'b2'], label: 'cancel(495000)' }],
            inspect: [{ label: 'B-2', content: 'status      = CANCELLED\namountPaise = 990000\nrefundPaise = 495000', language: 'text' }],
          },
          {
            title: 'Free the nights',
            caption: 'The hotel takes B-2 off room 202’s page. The nights of the 22nd and the 23rd can be sold again.',
            focus: ['hotel', 's202'],
            activeEdges: ['h-s'],
            nodeState: { b2: { tone: 'warn', badge: 'CANCELLED' }, s202: { tone: 'ok', badge: '22-24 free' } },
            packets: [{ path: ['hotel', 's202'], label: 'remove(B-2)' }],
            inspect: [{ label: 'room202 bookings', content: 'B-3  Meera  2026-10-24 to 2026-10-26', language: 'text' }],
          },
          {
            title: 'Ravi sees his refund',
            caption: 'The cancelled booking goes back to the app, which shows the refund. The lock is released.',
            focus: ['code', 'hotel'],
            activeEdges: ['c-h'],
            nodeState: { b2: { tone: 'warn', badge: 'CANCELLED' } },
            packets: [{ path: ['hotel', 'code'], label: 'refund ₹4,950', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'B-2 cancelled: refund ₹4,950 of ₹9,900', language: 'text' }],
          },
          {
            title: 'The second tap arrives',
            caption: 'The slow app sends `cancel("B-2")` again. The hotel finds the same booking and works out the same refund.',
            focus: ['code', 'hotel'],
            activeEdges: ['c-h'],
            nodeState: { b2: { tone: 'warn', badge: 'CANCELLED' } },
            packets: [{ path: ['code', 'hotel'], label: 'cancel(B-2)' }],
          },
          {
            title: 'The booking says no',
            caption: 'The booking is already CANCELLED, not CONFIRMED, so its `cancel` throws before changing anything.',
            focus: ['hotel', 'b2'],
            activeEdges: ['h-b'],
            nodeState: { b2: { tone: 'error', badge: 'CANCELLED' } },
            packets: [
              { path: ['hotel', 'b2'], label: 'cancel(495000)' },
              { path: ['b2', 'hotel'], label: 'already CANCELLED', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Refunded once, not twice',
            caption: 'The error reaches the app. The refund recorded on B-2 is still ₹4,950, and room 202 is untouched. The booking guarded its own state, so a repeated request did no harm.',
            focus: ['code', 'hotel'],
            activeEdges: ['c-h'],
            nodeState: { code: { tone: 'error', badge: 'refused' } },
            packets: [{ path: ['hotel', 'code'], label: 'already CANCELLED', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'B-2 not cancelled: Booking B-2 is already CANCELLED', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The refund *rule* lives in the policy, and the refund *fact* lives in the booking. The policy can change next month without touching any booking, and a booking can never be cancelled twice, whoever calls it.\n\n**Let each object refuse a change that would break it. Then repeated or careless calls are harmless.**',
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'Money is stored as whole paise: a ₹4,500 night is 4,50,000 paise. Dates are Java `LocalDate` values: a day on the calendar, with no time and no time zone, which is exactly what a night is. The TypeScript tab uses `Date` values at midnight UTC, with three small helpers for printing dates and counting days.\n\nWe start with the stay, because every other class leans on it. It never changes, so in Java it’s a **record**, and its compact constructor (the short form a record allows, with no parameter list) refuses a stay unless check-out comes after check-in.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DateRange.java',
      caption: 'A stay: check-in and check-out, and the one overlap rule.',
      code: `import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

public record DateRange(LocalDate checkIn, LocalDate checkOut) {
    public DateRange {
        if (!checkIn.isBefore(checkOut)) {
            throw new IllegalArgumentException("Check-out must be after check-in: " + checkIn + " to " + checkOut);
        }
    }

    /** Half-open: a stay that checks out on the 24th does not overlap one that checks in on the 24th. */
    public boolean overlaps(DateRange other) {
        return checkIn.isBefore(other.checkOut()) && other.checkIn().isBefore(checkOut);
    }

    public long nights() {
        return ChronoUnit.DAYS.between(checkIn, checkOut);
    }

    /** Each night of the stay, named by its date: check-in day up to, not including, check-out day. */
    public List<LocalDate> eachNight() {
        return checkIn.datesUntil(checkOut).toList();
    }

    @Override
    public String toString() {
        return checkIn + " to " + checkOut;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'dateRange.ts',
          code: `/** A date as YYYY-MM-DD, the way Java prints a LocalDate. */
function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000);
}

function daysBetween(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / 86_400_000);
}

class DateRange {
  readonly checkIn: Date;
  readonly checkOut: Date;

  constructor(checkIn: Date, checkOut: Date) {
    if (checkIn.getTime() >= checkOut.getTime()) {
      throw new RangeError(\`Check-out must be after check-in: \${isoDate(checkIn)} to \${isoDate(checkOut)}\`);
    }
    this.checkIn = checkIn;
    this.checkOut = checkOut;
  }

  /** Half-open: a stay that checks out on the 24th does not overlap one that checks in on the 24th. */
  overlaps(other: DateRange): boolean {
    return this.checkIn.getTime() < other.checkOut.getTime() && other.checkIn.getTime() < this.checkOut.getTime();
  }

  nights(): number {
    return daysBetween(this.checkIn, this.checkOut);
  }

  /** Each night of the stay, named by its date: check-in day up to, not including, check-out day. */
  eachNight(): Date[] {
    const nights: Date[] = [];
    for (let night = this.checkIn; night.getTime() < this.checkOut.getTime(); night = addDays(night, 1)) {
      nights.push(night);
    }
    return nights;
  }

  toString(): string {
    return \`\${isoDate(this.checkIn)} to \${isoDate(this.checkOut)}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice how the half-open rule shows up twice. `overlaps` uses strict `<`, so touching stays don’t clash. And `eachNight` uses `LocalDate.datesUntil`, which the Java documentation describes as going from this date (inclusive) to the end date (exclusive), so the check-out day is never priced.\n\nNext, rooms. A room type is an enum, and a room is a number and a type that never change.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RoomType.java',
      caption: 'What a guest books.',
      code: `public enum RoomType {
    STANDARD,
    DELUXE,
    SUITE
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'roomType.ts',
          code: `type RoomType = 'STANDARD' | 'DELUXE' | 'SUITE';`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Room.java',
      caption: 'One physical room.',
      code: `public record Room(String number, RoomType type) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'room.ts',
          code: `class Room {
  readonly number: string;
  readonly type: RoomType;

  constructor(number: string, type: RoomType) {
    this.number = number;
    this.type = type;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A booking starts CONFIRMED and can be CANCELLED once.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'BookingStatus.java',
      caption: 'Where a booking is in its life.',
      code: `public enum BookingStatus {
    CONFIRMED,
    CANCELLED
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'bookingStatus.ts',
          code: `type BookingStatus = 'CONFIRMED' | 'CANCELLED';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The booking is a class, not a record, because one thing about it changes: its status. Everything else is fixed when it’s made. `cancel` is the only way to change it, and it refuses to run twice or to refund more than was paid.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Booking.java',
      caption: 'One guest’s stay in one room.',
      code: `public class Booking {
    private final String id;
    private final String guest;
    private final Room room;
    private final DateRange stay;
    private final long amountPaise;
    private BookingStatus status = BookingStatus.CONFIRMED;
    private long refundPaise;

    public Booking(String id, String guest, Room room, DateRange stay, long amountPaise) {
        this.id = id;
        this.guest = guest;
        this.room = room;
        this.stay = stay;
        this.amountPaise = amountPaise;
    }

    public String getId() {
        return id;
    }

    public String getGuest() {
        return guest;
    }

    public Room getRoom() {
        return room;
    }

    public DateRange getStay() {
        return stay;
    }

    public long getAmountPaise() {
        return amountPaise;
    }

    public BookingStatus getStatus() {
        return status;
    }

    public long getRefundPaise() {
        return refundPaise;
    }

    public void cancel(long refundPaise) {
        if (status != BookingStatus.CONFIRMED) {
            throw new IllegalStateException("Booking " + id + " is already " + status);
        }
        if (refundPaise < 0 || refundPaise > amountPaise) {
            throw new IllegalArgumentException("Refund must be between 0 and " + amountPaise + ": " + refundPaise);
        }
        this.status = BookingStatus.CANCELLED;
        this.refundPaise = refundPaise;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'booking.ts',
          code: `class Booking {
  private readonly id: string;
  private readonly guest: string;
  private readonly room: Room;
  private readonly stay: DateRange;
  private readonly amountPaise: number;
  private status: BookingStatus = 'CONFIRMED';
  private refundPaise = 0;

  constructor(id: string, guest: string, room: Room, stay: DateRange, amountPaise: number) {
    this.id = id;
    this.guest = guest;
    this.room = room;
    this.stay = stay;
    this.amountPaise = amountPaise;
  }

  getId(): string {
    return this.id;
  }

  getGuest(): string {
    return this.guest;
  }

  getRoom(): Room {
    return this.room;
  }

  getStay(): DateRange {
    return this.stay;
  }

  getAmountPaise(): number {
    return this.amountPaise;
  }

  getStatus(): BookingStatus {
    return this.status;
  }

  getRefundPaise(): number {
    return this.refundPaise;
  }

  cancel(refundPaise: number): void {
    if (this.status !== 'CONFIRMED') {
      throw new Error(\`Booking \${this.id} is already \${this.status}\`);
    }
    if (!Number.isInteger(refundPaise) || refundPaise < 0 || refundPaise > this.amountPaise) {
      throw new RangeError(\`Refund must be between 0 and \${this.amountPaise}: \${refundPaise}\`);
    }
    this.status = 'CANCELLED';
    this.refundPaise = refundPaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now one page of the register. A `RoomSchedule` keeps the confirmed bookings of its room in a plain list and checks a new stay against each one. A hotel room has a few dozen bookings a season, so a loop is fast enough. If schedules ran years ahead, the sorted `TreeMap` from [Meeting room scheduler](lesson:project-meeting-room-scheduler) would cut each check to two lookups.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RoomSchedule.java',
      caption: 'One room’s confirmed stays.',
      code: `import java.util.ArrayList;
import java.util.List;

public class RoomSchedule {
    private final Room room;
    private final List<Booking> bookings = new ArrayList<>(); // confirmed only

    public RoomSchedule(Room room) {
        this.room = room;
    }

    public Room getRoom() {
        return room;
    }

    public boolean isFree(DateRange stay) {
        for (Booking booking : bookings) {
            if (booking.getStay().overlaps(stay)) {
                return false;
            }
        }
        return true;
    }

    public void add(Booking booking) {
        if (!isFree(booking.getStay())) {
            throw new IllegalStateException("Room " + room.number() + " is taken " + booking.getStay());
        }
        bookings.add(booking);
    }

    public void remove(Booking booking) {
        bookings.remove(booking);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'roomSchedule.ts',
          code: `class RoomSchedule {
  private readonly room: Room;
  private readonly bookings: Booking[] = []; // confirmed only

  constructor(room: Room) {
    this.room = room;
  }

  getRoom(): Room {
    return this.room;
  }

  isFree(stay: DateRange): boolean {
    return this.bookings.every((booking) => !booking.getStay().overlaps(stay));
  }

  add(booking: Booking): void {
    if (!this.isFree(booking.getStay())) {
      throw new Error(\`Room \${this.room.number} is taken \${booking.getStay().toString()}\`);
    }
    this.bookings.push(booking);
  }

  remove(booking: Booking): void {
    const index = this.bookings.indexOf(booking);
    if (index >= 0) {
      this.bookings.splice(index, 1);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`add` checks again before it stores anything, so even a caller that forgets to ask `isFree` first can’t write a clash on the page.\n\nNow prices. The strategy interface has one method: the price of one night of one room type on one date.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PricingStrategy.java',
      caption: 'The price of one night.',
      code: `import java.time.LocalDate;

public interface PricingStrategy {
    long nightlyRatePaise(RoomType type, LocalDate night);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'pricingStrategy.ts',
          code: `interface PricingStrategy {
  nightlyRatePaise(type: RoomType, night: Date): number;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The rate card is the simplest answer: the same price every night. Its constructor insists on a rate for every room type, so a missing price fails when the hotel starts, not when a guest books.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'StandardRates.java',
      caption: 'One price per room type.',
      code: `import java.time.LocalDate;
import java.util.Map;

public class StandardRates implements PricingStrategy {
    private final Map<RoomType, Long> ratesPaise;

    public StandardRates(Map<RoomType, Long> ratesPaise) {
        for (RoomType type : RoomType.values()) {
            if (!ratesPaise.containsKey(type)) {
                throw new IllegalArgumentException("No rate for " + type);
            }
        }
        this.ratesPaise = Map.copyOf(ratesPaise);
    }

    @Override
    public long nightlyRatePaise(RoomType type, LocalDate night) {
        return ratesPaise.get(type);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'standardRates.ts',
          code: `class StandardRates implements PricingStrategy {
  private readonly ratesPaise: Readonly<Record<RoomType, number>>;

  constructor(ratesPaise: Record<RoomType, number>) {
    this.ratesPaise = { ...ratesPaise };
  }

  nightlyRatePaise(type: RoomType, night: Date): number {
    return this.ratesPaise[type];
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The TypeScript version needs no check: the type `Record<RoomType, number>` already refuses an object without all three keys.\n\nWeekend pricing doesn’t repeat the rate card. It wraps another strategy, asks it for the normal rate, and adds a percentage on Friday and Saturday nights. Integer arithmetic keeps it exact in paise: 4,50,000 × 120 / 100 is exactly 5,40,000.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'WeekendRates.java',
      caption: 'Friday and Saturday nights cost more.',
      code: `import java.time.DayOfWeek;
import java.time.LocalDate;

public class WeekendRates implements PricingStrategy {
    private final PricingStrategy inner;
    private final int percent;

    public WeekendRates(PricingStrategy inner, int percent) {
        if (percent < 0) {
            throw new IllegalArgumentException("Uplift cannot be negative: " + percent);
        }
        this.inner = inner;
        this.percent = percent;
    }

    @Override
    public long nightlyRatePaise(RoomType type, LocalDate night) {
        long normal = inner.nightlyRatePaise(type, night);
        DayOfWeek day = night.getDayOfWeek();
        boolean weekendNight = day == DayOfWeek.FRIDAY || day == DayOfWeek.SATURDAY;
        return weekendNight ? normal * (100 + percent) / 100 : normal;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'weekendRates.ts',
          code: `class WeekendRates implements PricingStrategy {
  private readonly inner: PricingStrategy;
  private readonly percent: number;

  constructor(inner: PricingStrategy, percent: number) {
    if (percent < 0) {
      throw new RangeError(\`Uplift cannot be negative: \${percent}\`);
    }
    this.inner = inner;
    this.percent = percent;
  }

  nightlyRatePaise(type: RoomType, night: Date): number {
    const normal = this.inner.nightlyRatePaise(type, night);
    const day = night.getUTCDay(); // 0 is Sunday, 5 Friday, 6 Saturday
    const weekendNight = day === 5 || day === 6;
    return weekendNight ? Math.floor((normal * (100 + this.percent)) / 100) : normal;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A "night" is named by the date you check in that evening, so the night of Friday the 23rd is the weekend one, and Sunday night is a weekday. A festival rate would be one more small class wrapping this one.\n\nNext, refunds. The rule counts whole days from today to check-in and picks a band. Half of an odd number of paise is rounded down to the paisa.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CancellationPolicy.java',
      caption: 'How much comes back.',
      code: `import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

public class CancellationPolicy {
    private static final int FULL_REFUND_DAYS = 7;
    private static final int HALF_REFUND_DAYS = 2;

    public long refundPaise(Booking booking, LocalDate today) {
        long daysBefore = ChronoUnit.DAYS.between(today, booking.getStay().checkIn());
        if (daysBefore < 0) {
            throw new IllegalStateException("Stay " + booking.getId() + " has already started");
        }
        if (daysBefore >= FULL_REFUND_DAYS) {
            return booking.getAmountPaise();
        }
        if (daysBefore >= HALF_REFUND_DAYS) {
            return booking.getAmountPaise() / 2;
        }
        return 0;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cancellationPolicy.ts',
          code: `class CancellationPolicy {
  private static readonly FULL_REFUND_DAYS = 7;
  private static readonly HALF_REFUND_DAYS = 2;

  refundPaise(booking: Booking, today: Date): number {
    const daysBefore = daysBetween(today, booking.getStay().checkIn);
    if (daysBefore < 0) {
      throw new Error(\`Stay \${booking.getId()} has already started\`);
    }
    if (daysBefore >= CancellationPolicy.FULL_REFUND_DAYS) {
      return booking.getAmountPaise();
    }
    if (daysBefore >= CancellationPolicy.HALF_REFUND_DAYS) {
      return Math.floor(booking.getAmountPaise() / 2);
    }
    return 0;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The policy never changes a booking. It only answers a question, which makes it easy to test with any date. The date itself comes from a clock. Java has a built-in `java.time.Clock`; a one-method interface of our own does the same job and keeps both tabs alike.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Clock.java',
      caption: 'Where the hotel gets today’s date.',
      code: `import java.time.LocalDate;

public interface Clock {
    LocalDate today();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'clock.ts',
          code: `interface Clock {
  today(): Date;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Finally the hotel. Three details matter.',
    },
    {
      kind: 'list',
      items: [
        '`book` checks the date, finds a free room, prices the stay and writes the booking inside one `synchronized` method: the fix for the suite race.',
        '`cancel` lets the booking record the refund before taking it off the schedule. If the booking refuses, the schedule is never touched.',
        '`quote` isn’t synchronized: it only reads the pricing strategy, which never changes. The TypeScript methods need no lock, because none of them contains an `await`.',
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Hotel.java',
      caption: 'The entry point: quote, search, book, cancel.',
      code: `import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class Hotel {
    private final PricingStrategy pricing;
    private final CancellationPolicy cancellationPolicy;
    private final Clock clock;
    private final Map<String, RoomSchedule> schedules = new LinkedHashMap<>(); // by room number
    private final Map<String, Booking> bookings = new HashMap<>();             // by booking ID
    private int nextBookingNumber = 1;

    public Hotel(PricingStrategy pricing, CancellationPolicy cancellationPolicy, Clock clock) {
        this.pricing = pricing;
        this.cancellationPolicy = cancellationPolicy;
        this.clock = clock;
    }

    public synchronized void addRoom(Room room) {
        if (schedules.putIfAbsent(room.number(), new RoomSchedule(room)) != null) {
            throw new IllegalArgumentException("Room " + room.number() + " already exists");
        }
    }

    public long quote(RoomType type, DateRange stay) {
        long totalPaise = 0;
        for (LocalDate night : stay.eachNight()) {
            totalPaise += pricing.nightlyRatePaise(type, night);
        }
        return totalPaise;
    }

    public synchronized List<Room> availableRooms(RoomType type, DateRange stay) {
        List<Room> free = new ArrayList<>();
        for (RoomSchedule schedule : schedules.values()) {
            if (schedule.getRoom().type() == type && schedule.isFree(stay)) {
                free.add(schedule.getRoom());
            }
        }
        return free;
    }

    public synchronized Booking book(String guest, RoomType type, DateRange stay) {
        if (stay.checkIn().isBefore(clock.today())) {
            throw new IllegalStateException("Cannot book a stay that has started: " + stay.checkIn());
        }
        List<Room> free = availableRooms(type, stay);
        if (free.isEmpty()) {
            throw new IllegalStateException("No " + type + " room free " + stay);
        }
        Room room = free.get(0);
        Booking booking = new Booking("B-" + nextBookingNumber++, guest, room, stay, quote(type, stay));
        schedules.get(room.number()).add(booking);
        bookings.put(booking.getId(), booking);
        return booking;
    }

    public synchronized Booking cancel(String bookingId) {
        Booking booking = bookings.get(bookingId);
        if (booking == null) {
            throw new IllegalArgumentException("No booking " + bookingId);
        }
        long refundPaise = cancellationPolicy.refundPaise(booking, clock.today());
        booking.cancel(refundPaise);
        schedules.get(booking.getRoom().number()).remove(booking);
        return booking;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'hotel.ts',
          code: `class Hotel {
  private readonly pricing: PricingStrategy;
  private readonly cancellationPolicy: CancellationPolicy;
  private readonly clock: Clock;
  private readonly schedules = new Map<string, RoomSchedule>(); // by room number
  private readonly bookings = new Map<string, Booking>(); // by booking ID
  private nextBookingNumber = 1;

  constructor(pricing: PricingStrategy, cancellationPolicy: CancellationPolicy, clock: Clock) {
    this.pricing = pricing;
    this.cancellationPolicy = cancellationPolicy;
    this.clock = clock;
  }

  addRoom(room: Room): void {
    if (this.schedules.has(room.number)) {
      throw new RangeError(\`Room \${room.number} already exists\`);
    }
    this.schedules.set(room.number, new RoomSchedule(room));
  }

  quote(type: RoomType, stay: DateRange): number {
    let totalPaise = 0;
    for (const night of stay.eachNight()) {
      totalPaise += this.pricing.nightlyRatePaise(type, night);
    }
    return totalPaise;
  }

  availableRooms(type: RoomType, stay: DateRange): Room[] {
    return [...this.schedules.values()]
      .filter((schedule) => schedule.getRoom().type === type && schedule.isFree(stay))
      .map((schedule) => schedule.getRoom());
  }

  book(guest: string, type: RoomType, stay: DateRange): Booking {
    if (stay.checkIn.getTime() < this.clock.today().getTime()) {
      throw new Error(\`Cannot book a stay that has started: \${isoDate(stay.checkIn)}\`);
    }
    const free = this.availableRooms(type, stay);
    if (free.length === 0) {
      throw new Error(\`No \${type} room free \${stay.toString()}\`);
    }
    const room = free[0];
    const booking = new Booking(\`B-\${this.nextBookingNumber++}\`, guest, room, stay, this.quote(type, stay));
    this.scheduleOf(room).add(booking);
    this.bookings.set(booking.getId(), booking);
    return booking;
  }

  cancel(bookingId: string): Booking {
    const booking = this.bookings.get(bookingId);
    if (booking === undefined) {
      throw new RangeError(\`No booking \${bookingId}\`);
    }
    const refundPaise = this.cancellationPolicy.refundPaise(booking, this.clock.today());
    booking.cancel(refundPaise);
    this.scheduleOf(booking.getRoom()).remove(booking);
    return booking;
  }

  private scheduleOf(room: Room): RoomSchedule {
    const schedule = this.schedules.get(room.number);
    if (schedule === undefined) {
      throw new RangeError(\`No room \${room.number}\`);
    }
    return schedule;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Booking IDs are handed out only when a booking succeeds, so a refused request leaves no gap. And `book` calls `availableRooms` while already holding the lock. That’s allowed: Java’s built-in locks are **reentrant**, meaning a thread that holds a lock can take it again.',
    },
    {
      kind: 'text',
      text: 'Time to run October at the hotel in Kochi. It has one Standard room (101), two Deluxe rooms (201 and 202) and one suite (301). The rate card is ₹3,000, ₹4,500 and ₹8,000 a night, plus 20% on Friday and Saturday nights. The clock’s date sits in an `AtomicReference`, a holder that threads can read safely, so the demo can move the date by hand.\n\nThe last part is a real race. Eight threads wait at a `CountDownLatch`, a gate that opens for all of them at once. Then all eight try to book the suite for the same weekend. The TypeScript tab runs the eight attempts as async tasks, which take turns on JavaScript’s single thread.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'October at the hotel, with the printed output.',
      code: `import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        AtomicReference<LocalDate> today = new AtomicReference<>(LocalDate.of(2026, 10, 1));
        Clock clock = today::get;
        PricingStrategy rateCard = new StandardRates(Map.of(
                RoomType.STANDARD, 300_000L, RoomType.DELUXE, 450_000L, RoomType.SUITE, 800_000L));
        Hotel hotel = new Hotel(new WeekendRates(rateCard, 20), new CancellationPolicy(), clock);
        hotel.addRoom(new Room("101", RoomType.STANDARD));
        hotel.addRoom(new Room("201", RoomType.DELUXE));
        hotel.addRoom(new Room("202", RoomType.DELUXE));
        hotel.addRoom(new Room("301", RoomType.SUITE));

        System.out.println("-- " + today.get());
        book(hotel, "Asha", RoomType.DELUXE, october(23, 25));
        book(hotel, "Ravi", RoomType.DELUXE, october(22, 24));
        book(hotel, "Meera", RoomType.DELUXE, october(24, 26));
        book(hotel, "Kabir", RoomType.DELUXE, october(23, 24));

        today.set(LocalDate.of(2026, 10, 10));
        System.out.println("-- " + today.get());
        cancel(hotel, "B-1");
        book(hotel, "Kabir", RoomType.DELUXE, october(23, 24));

        today.set(LocalDate.of(2026, 10, 19));
        System.out.println("-- " + today.get());
        cancel(hotel, "B-2");
        cancel(hotel, "B-2");

        today.set(LocalDate.of(2026, 10, 23));
        System.out.println("-- " + today.get());
        cancel(hotel, "B-3");
        book(hotel, "Imran", RoomType.STANDARD, october(20, 21));

        // Eight guests try to book the only suite at the same moment, on eight threads.
        DateRange weekend = new DateRange(LocalDate.of(2026, 10, 30), LocalDate.of(2026, 11, 1));
        AtomicInteger winners = new AtomicInteger();
        CountDownLatch gate = new CountDownLatch(1);
        List<Thread> threads = new ArrayList<>();
        for (int i = 1; i <= 8; i++) {
            String guest = "guest-" + i;
            Thread thread = new Thread(() -> {
                try {
                    gate.await();
                    hotel.book(guest, RoomType.SUITE, weekend);
                    winners.incrementAndGet();
                } catch (IllegalStateException e) {
                    // No suite left: expected for all but one thread.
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
        System.out.println("Suite booked by " + winners.get() + " of 8 guests");
        System.out.println("Free suites " + weekend + ": " + hotel.availableRooms(RoomType.SUITE, weekend).size());
    }

    private static DateRange october(int checkInDay, int checkOutDay) {
        return new DateRange(LocalDate.of(2026, 10, checkInDay), LocalDate.of(2026, 10, checkOutDay));
    }

    private static String rupees(long paise) {
        String whole = String.format(Locale.ROOT, "₹%,d", paise / 100);
        return paise % 100 == 0 ? whole : whole + String.format(".%02d", paise % 100);
    }

    private static void book(Hotel hotel, String guest, RoomType type, DateRange stay) {
        try {
            Booking b = hotel.book(guest, type, stay);
            System.out.println(b.getId() + ": room " + b.getRoom().number() + " for " + guest + ", "
                    + b.getStay() + ", " + rupees(b.getAmountPaise()));
        } catch (IllegalStateException e) {
            System.out.println(guest + " refused: " + e.getMessage());
        }
    }

    private static void cancel(Hotel hotel, String bookingId) {
        try {
            Booking b = hotel.cancel(bookingId);
            System.out.println(b.getId() + " cancelled: refund " + rupees(b.getRefundPaise())
                    + " of " + rupees(b.getAmountPaise()));
        } catch (IllegalStateException e) {
            System.out.println(bookingId + " not cancelled: " + e.getMessage());
        }
    }
}

// -- 2026-10-01
// B-1: room 201 for Asha, 2026-10-23 to 2026-10-25, ₹10,800
// B-2: room 202 for Ravi, 2026-10-22 to 2026-10-24, ₹9,900
// B-3: room 202 for Meera, 2026-10-24 to 2026-10-26, ₹9,900
// Kabir refused: No DELUXE room free 2026-10-23 to 2026-10-24
// -- 2026-10-10
// B-1 cancelled: refund ₹10,800 of ₹10,800
// B-4: room 201 for Kabir, 2026-10-23 to 2026-10-24, ₹5,400
// -- 2026-10-19
// B-2 cancelled: refund ₹4,950 of ₹9,900
// B-2 not cancelled: Booking B-2 is already CANCELLED
// -- 2026-10-23
// B-3 cancelled: refund ₹0 of ₹9,900
// Imran refused: Cannot book a stay that has started: 2026-10-20
// Suite booked by 1 of 8 guests
// Free suites 2026-10-30 to 2026-11-01: 0`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function october(checkInDay: number, checkOutDay: number): DateRange {
  return new DateRange(new Date(Date.UTC(2026, 9, checkInDay)), new Date(Date.UTC(2026, 9, checkOutDay)));
}

function rupees(paise: number): string {
  const whole = \`₹\${Math.floor(paise / 100).toLocaleString('en-IN')}\`;
  return paise % 100 === 0 ? whole : \`\${whole}.\${String(paise % 100).padStart(2, '0')}\`;
}

function book(hotel: Hotel, guest: string, type: RoomType, stay: DateRange): void {
  try {
    const b = hotel.book(guest, type, stay);
    console.log(\`\${b.getId()}: room \${b.getRoom().number} for \${guest}, \${b.getStay().toString()}, \${rupees(b.getAmountPaise())}\`);
  } catch (e) {
    if (e instanceof Error) console.log(\`\${guest} refused: \${e.message}\`);
  }
}

function cancel(hotel: Hotel, bookingId: string): void {
  try {
    const b = hotel.cancel(bookingId);
    console.log(\`\${b.getId()} cancelled: refund \${rupees(b.getRefundPaise())} of \${rupees(b.getAmountPaise())}\`);
  } catch (e) {
    if (e instanceof Error) console.log(\`\${bookingId} not cancelled: \${e.message}\`);
  }
}

let today = new Date(Date.UTC(2026, 9, 1));
const clock: Clock = { today: () => today };
const rateCard = new StandardRates({ STANDARD: 300_000, DELUXE: 450_000, SUITE: 800_000 });
const hotel = new Hotel(new WeekendRates(rateCard, 20), new CancellationPolicy(), clock);
hotel.addRoom(new Room('101', 'STANDARD'));
hotel.addRoom(new Room('201', 'DELUXE'));
hotel.addRoom(new Room('202', 'DELUXE'));
hotel.addRoom(new Room('301', 'SUITE'));

console.log(\`-- \${isoDate(today)}\`);
book(hotel, 'Asha', 'DELUXE', october(23, 25));
book(hotel, 'Ravi', 'DELUXE', october(22, 24));
book(hotel, 'Meera', 'DELUXE', october(24, 26));
book(hotel, 'Kabir', 'DELUXE', october(23, 24));

today = new Date(Date.UTC(2026, 9, 10));
console.log(\`-- \${isoDate(today)}\`);
cancel(hotel, 'B-1');
book(hotel, 'Kabir', 'DELUXE', october(23, 24));

today = new Date(Date.UTC(2026, 9, 19));
console.log(\`-- \${isoDate(today)}\`);
cancel(hotel, 'B-2');
cancel(hotel, 'B-2');

today = new Date(Date.UTC(2026, 9, 23));
console.log(\`-- \${isoDate(today)}\`);
cancel(hotel, 'B-3');
book(hotel, 'Imran', 'STANDARD', october(20, 21));

// Eight guests try to book the only suite at once, as async tasks.
const weekend = new DateRange(new Date(Date.UTC(2026, 9, 30)), new Date(Date.UTC(2026, 10, 1)));
const attempts = Array.from({ length: 8 }, async (_, i) => {
  await Promise.resolve();
  try {
    hotel.book(\`guest-\${i + 1}\`, 'SUITE', weekend);
    return true;
  } catch {
    return false;
  }
});
void Promise.all(attempts).then((results) => {
  console.log(\`Suite booked by \${results.filter((won) => won).length} of 8 guests\`);
  console.log(\`Free suites \${weekend.toString()}: \${hotel.availableRooms('SUITE', weekend).length}\`);
});

// -- 2026-10-01
// B-1: room 201 for Asha, 2026-10-23 to 2026-10-25, ₹10,800
// B-2: room 202 for Ravi, 2026-10-22 to 2026-10-24, ₹9,900
// B-3: room 202 for Meera, 2026-10-24 to 2026-10-26, ₹9,900
// Kabir refused: No DELUXE room free 2026-10-23 to 2026-10-24
// -- 2026-10-10
// B-1 cancelled: refund ₹10,800 of ₹10,800
// B-4: room 201 for Kabir, 2026-10-23 to 2026-10-24, ₹5,400
// -- 2026-10-19
// B-2 cancelled: refund ₹4,950 of ₹9,900
// B-2 not cancelled: Booking B-2 is already CANCELLED
// -- 2026-10-23
// B-3 cancelled: refund ₹0 of ₹9,900
// Imran refused: Cannot book a stay that has started: 2026-10-20
// Suite booked by 1 of 8 guests
// Free suites 2026-10-30 to 2026-11-01: 0`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The first four requests replayed the availability diagram. Asha cancelled 13 days ahead and got everything back, which freed room 201 for Kabir’s Friday night at the weekend rate, ₹5,400.\n\nRavi cancelled 3 days ahead and got half, and his second tap changed nothing. Meera cancelled the day before her stay and got nothing, and Imran couldn’t book dates already behind us. Of eight threads that grabbed the suite at once, exactly one got it. Run the Java version as often as you like: the winner changes, but the count is always 1.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Try it yourself',
      text: 'Delete the word `synchronized` from `Hotel.book` and run the race many times. The count can come out as 2 or more, and two "confirmed" guests then share one suite. The `add` check on the schedule catches some of these, but not all: a plain `ArrayList` written by two threads at once can lose writes, so neither thread sees the other’s booking.',
    },
    { kind: 'heading', text: 'With several servers: let the database refuse' },
    {
      kind: 'text',
      text: 'The `synchronized` lock lives inside one Java process. A hotel chain runs its booking service on several servers, so Neha’s and Imran’s requests can land on different machines. What they share is the database, so the database must refuse two confirmed stays that share a night in one room.\n\nPostgreSQL can do that with an **exclusion constraint**: a rule that no two rows may have values that conflict under a given operator. A `daterange` column holds the stay, and PostgreSQL’s date ranges include the lower bound and exclude the upper one, written `[)`: the same half-open rule as `DateRange`. The operator `&&` means "overlaps". Comparing the room with `=` inside the same constraint needs the `btree_gist` extension.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Confirmed stays in one room may not share a night.',
      code: `CREATE EXTENSION btree_gist;

CREATE TABLE booking (
    id     text      PRIMARY KEY,
    room   text      NOT NULL,
    stay   daterange NOT NULL,
    status text      NOT NULL,
    CONSTRAINT one_guest_per_night
        EXCLUDE USING GIST (room WITH =, stay WITH &&)
        WHERE (status = 'CONFIRMED')
);

INSERT INTO booking VALUES ('B-1', '201', '[2026-10-23,2026-10-25)', 'CONFIRMED');
-- INSERT 0 1
INSERT INTO booking VALUES ('B-2', '202', '[2026-10-22,2026-10-24)', 'CONFIRMED');
-- INSERT 0 1
INSERT INTO booking VALUES ('B-3', '202', '[2026-10-24,2026-10-26)', 'CONFIRMED');
-- INSERT 0 1   (touches B-2 but shares no night)
INSERT INTO booking VALUES ('B-9', '201', '[2026-10-22,2026-10-24)', 'CONFIRMED');
-- ERROR:  conflicting key value violates exclusion constraint "one_guest_per_night"`,
    },
    {
      kind: 'text',
      text: 'The `WHERE (status = \'CONFIRMED\')` part makes the constraint apply only to confirmed rows; the PostgreSQL manual says such a predicate creates a partial index. A cancelled booking stays in the table for the records but no longer blocks its nights. However the application code behaves, two confirmed stays in one room can’t share a night.',
    },
    {
      kind: 'think',
      question: 'Guests book a room *type*, but the constraint is per room. With two servers, how would "give me any free Deluxe room" work?',
      answer: 'Each server lists the Deluxe rooms that look free and tries to insert the booking for the first one. If the insert fails with the exclusion error, another server just took that room, so it tries the next. If every room fails, the hotel is full for those nights. Another common design keeps a count of free rooms per type per night and books with a conditional update that refuses to go below zero. It suits hotels that pick the actual room at check-in.',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      caption: 'The main decisions, the pattern or principle behind each, and why.',
      columns: ['Decision', 'Pattern or principle', 'Why'],
      rows: [
        ['Overlap rule in `DateRange`, half-open', '[Value objects](lesson:entities-and-value-objects), [DRY](lesson:dry-kiss-yagni)', 'One rule, written once. Check-out day is never a night, so back-to-back stays work.'],
        ['One schedule per room', '[Single responsibility](lesson:single-responsibility)', 'Stays in different rooms never clash, so each check reads one room.'],
        ['Price night by night behind `PricingStrategy`', '[Strategy](lesson:strategy), [Open/closed](lesson:open-closed)', 'Weekends, seasons and festivals become new small classes. `Hotel` never changes.'],
        ['`WeekendRates` wraps another strategy', '[Decorator](lesson:decorator)', 'The uplift is a rule on top of any rate card, so the card isn’t copied.'],
        ['Refund rule in `CancellationPolicy`, refund fact in `Booking`', '[Encapsulation](lesson:encapsulation)', 'The rule can change; a booking records what was refunded and refuses a second cancel.'],
        ['Today from an injected `Clock`', '[Dependency inversion](lesson:dependency-inversion), [Testability](lesson:designing-for-testability)', 'The demo moves the date by hand to test every refund band exactly.'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** One row per room per night ("room 201, 23 October: Asha") makes availability a simple lookup, but a booking becomes many writes and a change of dates many updates. A date range per booking keeps a stay as one fact.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'list',
      items: [
        '**Check-out before check-in, or a zero-night stay:** `DateRange` refuses to exist.',
        '**Booking or cancelling after the stay has started:** refused. Cancelling on check-in day is allowed and refunds nothing.',
        '**Cancelling twice:** the booking throws, so nobody is refunded twice. A slow app that retries is harmless.',
        '**Memory visibility:** `availableRooms` is `synchronized` even though it only reads, because taking the same lock is what guarantees a reader sees the latest bookings ([Concurrency basics](lesson:concurrency-basics)).',
      ],
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'table',
      caption: 'Likely follow-up requirements and where each one plugs in.',
      columns: ['New requirement', 'Change'],
      rows: [
        ['Hold the room while the guest pays', 'A `RoomHold` with an expiry and a PAYING state, as in [Movie ticket booking](lesson:project-movie-ticket-booking). The schedule treats an unexpired hold like a booking.'],
        ['Festival or seasonal rates', 'One more `PricingStrategy` that wraps the current one and checks a set of dates.'],
        ['A non-refundable cheaper rate', 'Turn `CancellationPolicy` into an interface and give each rate plan its own, chosen when the booking is made.'],
        ['A smarter room choice', 'Move `free.get(0)` behind a `RoomAssignmentStrategy`: fill gaps between stays, or keep a room near the lift for guests who ask.'],
        ['Several hotels', 'A `HotelChain` that finds hotels by city and delegates to each `Hotel`. Search by city and dates sits in front of it.'],
        ['Confirmation messages', 'Publish "booking confirmed" and "booking cancelled" events. See [Observer](lesson:observer) and [Notification system](lesson:project-notification-system).'],
      ],
    },
  ],
  takeaways: [
    'A room is a physical thing; being booked is a fact about nights. Keep each room’s stays in its own schedule.',
    'Treat a stay as a half-open range: two stays clash when each starts before the other ends, and check-out day is never a night.',
    'Price a stay night by night behind a strategy, so weekend and seasonal rates are new classes, not edits.',
    'Put the refund rule in a policy and the refund fact in the booking, and let the booking refuse a second cancel.',
    'Find a free room and claim it inside one lock in one process, and let a database exclusion constraint refuse overlaps across servers.',
  ],
  explainIt:
    'I’d model a stay as a `DateRange`, a half-open interval from check-in to check-out, which owns the overlap rule: each stay starts before the other ends. Guests book a room type, and each `Room` has a `RoomSchedule` of confirmed bookings, so availability is a check on that room’s page only. Prices come from a `PricingStrategy` asked night by night, with `WeekendRates` wrapping a plain rate card. A `CancellationPolicy` turns days before check-in into a refund, and the `Booking` records it and refuses a second cancel. `Hotel.book` finds a free room and writes the booking inside one synchronized method, so two guests can’t both get the last room. Across several servers, I’d let PostgreSQL refuse overlaps with an exclusion constraint on room and date range, limited to confirmed bookings.',
  references: [
    {
      title: 'Range Types',
      url: 'https://www.postgresql.org/docs/current/rangetypes.html',
      source: 'PostgreSQL documentation',
      note: 'Date ranges, the half-open [) form, and exclusion constraints that stop overlapping reservations.',
    },
    {
      title: 'CREATE TABLE',
      url: 'https://www.postgresql.org/docs/current/sql-createtable.html',
      source: 'PostgreSQL documentation',
      note: 'The EXCLUDE constraint syntax, including the WHERE predicate for a partial constraint.',
    },
    {
      title: 'LocalDate (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDate.html',
      source: 'Java SE 21 API documentation',
      note: 'Calendar dates without a time zone, with datesUntil and getDayOfWeek used in this design.',
    },
    {
      title: 'Strategy',
      url: 'https://refactoring.guru/design-patterns/strategy',
      source: 'Refactoring.Guru',
      note: 'The pattern behind swappable pricing rules, with diagrams and examples. Beginner friendly.',
    },
  ],
});
