import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: cinemas, screens, seats and shows ---------- */

const cCinema: DiagramNode = {
  id: 'cinema',
  label: 'Cinema',
  kind: 'class',
  x: 120,
  y: 75,
  members: ['- name: String', '- city: String', '- screens: List<Screen>'],
  info: '**Cinema** is one multiplex in one city, with its screens. In Java it’s a record, because the building’s layout doesn’t change while the app runs.',
};

const cScreen: DiagramNode = {
  id: 'screen',
  label: 'Screen',
  kind: 'class',
  x: 400,
  y: 75,
  hidden: true,
  members: ['- name: String', '- seats: List<Seat>', '---', '+ getSeats(): List<Seat>'],
  info: '**Screen** is one auditorium. It creates its seats from a layout (rows and seats per row) in its constructor.',
};

const cSeat: DiagramNode = {
  id: 'seat',
  label: 'Seat',
  kind: 'class',
  x: 680,
  y: 75,
  hidden: true,
  members: ['- id: String', '- type: SeatType'],
  info: '**Seat** is a physical seat, such as `C3`. It belongs to the screen, not to any show, so it never stores whether it is sold.',
};

const cType: DiagramNode = {
  id: 'stype',
  label: 'SeatType',
  kind: 'class',
  stereotype: 'enum',
  x: 680,
  y: 320,
  hidden: true,
  members: ['REGULAR', 'PREMIUM'],
  info: '**SeatType** says which price band a seat is in. Each show sets its own price for each type.',
};

const cMovie: DiagramNode = {
  id: 'movie',
  label: 'Movie',
  kind: 'class',
  x: 120,
  y: 320,
  members: ['- id: String', '- title: String', '- durationMinutes: int'],
  info: '**Movie** is a film that’s showing. The same movie can play in many shows.',
};

const cShow: DiagramNode = {
  id: 'show',
  label: 'Show',
  kind: 'class',
  x: 400,
  y: 320,
  hidden: true,
  members: ['- id: String', '- movie: Movie', '- screen: Screen', '- startsAt: Instant', '- prices: Map<SeatType, Long>'],
  info: '**Show** is one screening: a movie on a screen at a start time. Everything about who has which seat is per show, so it lives here.',
};

/* ---------- Diagram 2: the booking side ---------- */

const bService: DiagramNode = {
  id: 'service',
  label: 'BookingService',
  kind: 'class',
  x: 360,
  y: 100,
  members: [
    '- shows: Map<String, Show>',
    '- holds: Map<String, SeatHold>',
    '---',
    '+ holdSeats(...): SeatHold',
    '+ confirm(holdId, payment): Booking',
    '+ cancelHold(holdId): void',
    '+ freeSeats(showId): List<String>',
  ],
  info: '**BookingService** is the entry point the app calls. It finds the show, creates hold and booking IDs, reads the clock and charges the payment. In `holdSeats(...)`, the dots stand for the customer ID, the show ID and the seat IDs.',
};

const bShow: DiagramNode = {
  id: 'show',
  label: 'Show',
  kind: 'class',
  x: 685,
  y: 100,
  hidden: true,
  members: [
    '- seats: Map<String, ShowSeat>',
    '---',
    '+ hold(...): SeatHold',
    '+ startPayment(...): void',
    '+ paymentFailed(hold): void',
    '+ completeBooking(...): Booking',
    '+ release(hold): void',
  ],
  info: '**Show**, showing only its booking side. Its methods are the only code that changes seat state, and in Java each one is `synchronized`, so one thread at a time runs them for this show.',
};

const bShowSeat: DiagramNode = {
  id: 'showseat',
  label: 'ShowSeat',
  kind: 'class',
  x: 420,
  y: 400,
  hidden: true,
  members: ['- seat: Seat', '- hold: SeatHold', '- booking: Booking', '---', '+ isFree(now): boolean', '+ placeHold(...): void', '+ book(...): void', '+ clearHold(...): void'],
  info: '**ShowSeat** is one seat in one show. It points to the hold or booking that has it, if any, answers whether it is free at a given moment, and refuses a change that would make that answer wrong.',
};

const bHold: DiagramNode = {
  id: 'hold',
  label: 'SeatHold',
  kind: 'class',
  x: 150,
  y: 396,
  hidden: true,
  members: [
    '- id: String',
    '- seatIds: List<String>',
    '- amountPaise: long',
    '- expiresAt: Instant',
    '- status: HoldStatus',
    '---',
    '+ blocks(now): boolean',
    '+ isExpired(now): boolean',
    '+ startPaying(): void',
    '+ paymentFailed(): void',
    '+ confirm(): void',
    '+ release(): void',
  ],
  info: '**SeatHold** reserves some seats for one customer for a few minutes while they pay. Its status is ACTIVE, PAYING, CONFIRMED or RELEASED.',
};

const bBooking: DiagramNode = {
  id: 'booking',
  label: 'Booking',
  kind: 'class',
  x: 690,
  y: 400,
  hidden: true,
  members: ['- id: String', '- showId: String', '- customerId: String', '- seatIds: List<String>', '- amountPaise: long'],
  info: '**Booking** is the paid, final result. It never changes, so in Java it’s a record.',
};

const bClock: DiagramNode = {
  id: 'clock',
  label: 'Clock',
  kind: 'class',
  stereotype: 'interface',
  x: 72,
  y: 60,
  hidden: true,
  members: ['+ now(): Instant'],
  info: '**Clock** tells the service the time. Every hold’s expiry is measured against it, and the demo moves it by hand.',
};

const bPayment: DiagramNode = {
  id: 'payment',
  label: 'PaymentMethod',
  kind: 'class',
  stereotype: 'interface',
  x: 104,
  y: 230,
  hidden: true,
  members: ['+ pay(amountPaise): boolean'],
  info: '**PaymentMethod** takes money: an amount in paise in, `true` or `false` out. The service receives one in each `confirm` call and doesn’t keep it.',
};

/* ---------- Diagram 3: the life of a hold ---------- */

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

const sInit = state('init', '●', 50, 100, 64, 'The **initial pseudostate**: a hold starts when `holdSeats` succeeds.', false);
const sActive = state('active', 'ACTIVE', 220, 100, 130, '**ACTIVE**: the seats are reserved until `expiresAt`. After that moment the hold still says ACTIVE, but it no longer blocks anyone.');
const sPaying = state('paying', 'PAYING', 600, 100, 130, '**PAYING**: the payment call is running. The hold cannot expire in this state, so the seats cannot be lost halfway through a payment.');
const sConfirmed = state('confirmed', 'CONFIRMED', 600, 330, 140, '**CONFIRMED**: payment succeeded and the seats are booked. Final.');
const sReleased = state('released', 'RELEASED', 220, 330, 140, '**RELEASED**: the customer cancelled, or tried to pay after the hold expired. The seats are free again. Final.');

/* ---------- Diagram 4: two customers race for C3 ---------- */

const rAsha: DiagramNode = {
  id: 'asha',
  label: 'Your code',
  sublabel: 'Asha’s request',
  kind: 'generic',
  x: 95,
  y: 90,
  w: 150,
  info: 'The server thread handling Asha’s tap on "Hold seats" for C2 and C3.',
};

const rRavi: DiagramNode = {
  id: 'ravi',
  label: 'Your code',
  sublabel: 'Ravi’s request',
  kind: 'generic',
  x: 95,
  y: 330,
  w: 150,
  info: 'Another server thread, handling Ravi’s request for C3 and C4 at almost the same moment.',
};

const rShow: DiagramNode = {
  id: 'show',
  label: 'show: Show',
  kind: 'object',
  x: 390,
  y: 210,
  w: 170,
  info: 'The `Show` object for the 7:30 pm screening. Its `hold` method is `synchronized`: a thread must take the show’s lock before running it.',
};

const rSeat: DiagramNode = {
  id: 'c3',
  label: 'c3: ShowSeat',
  kind: 'object',
  x: 660,
  y: 210,
  w: 170,
  info: 'Seat C3 for this show. Before the race it is free: no hold, no booking.',
};

/* ---------- Diagram 5: confirming a hold ---------- */

const pCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'checkout page',
  kind: 'generic',
  x: 90,
  y: 200,
  w: 150,
  info: 'The code behind the checkout page. Asha has entered her card and pressed "Pay".',
};

const pService: DiagramNode = {
  id: 'service',
  label: 'service: BookingService',
  kind: 'object',
  x: 345,
  y: 200,
  w: 230,
  info: 'The booking service. It runs the three steps of a confirmation and makes the slow payment call without holding the show’s lock.',
};

const pShow: DiagramNode = {
  id: 'show',
  label: 'show: Show',
  kind: 'object',
  x: 650,
  y: 90,
  w: 170,
  info: 'The show that owns seats C2 and C3. Each of its methods takes the show’s lock briefly.',
};

const pClock: DiagramNode = {
  id: 'clock',
  label: 'clock: ManualClock',
  kind: 'object',
  x: 345,
  y: 70,
  w: 190,
  info: 'The service’s clock. In the demo it’s a `ManualClock`, moved by hand to the minute each part of the story needs.',
};

const pCard: DiagramNode = {
  id: 'card',
  label: 'card: PaymentMethod',
  kind: 'object',
  x: 650,
  y: 310,
  w: 210,
  info: 'Asha’s card, passed in for this one payment. The service doesn’t keep it.',
};

/* ---------- Diagram 6: a late payment and a declined card ---------- */

const fCode: DiagramNode = { ...pCode, info: 'The code behind the checkout page. At 18:12 Ravi presses "Pay" for his hold, and then Meera does for hers.' };
const fService: DiagramNode = { ...pService, info: 'The booking service. It runs the same three steps as before, and undoes the first one when the payment fails.' };
const fClock: DiagramNode = { ...pClock, info: 'The service’s clock. It now says 18:12.' };
const fShow: DiagramNode = { ...pShow, info: 'The 7:30 pm show. Seat C4 is held by Ravi’s hold H-3, which ran out at 18:10.' };
const fCard: DiagramNode = {
  id: 'card',
  label: 'declinedCard: PaymentMethod',
  kind: 'object',
  x: 625,
  y: 310,
  w: 260,
  info: 'Meera’s first card. Her bank declines it, so `pay` returns `false`.',
};

/* ---------- Diagrams 7 and 8: the race at the database ---------- */

const dA: DiagramNode = {
  id: 'a',
  label: 'Server A',
  sublabel: 'Asha’s request',
  kind: 'server',
  x: 120,
  y: 80,
  w: 150,
  info: 'One app server, handling Asha’s request for seat C3. It has its own memory, so a Java lock on this server means nothing to server B.',
};

const dB: DiagramNode = {
  id: 'b',
  label: 'Server B',
  sublabel: 'Ravi’s request',
  kind: 'server',
  x: 120,
  y: 300,
  w: 150,
  info: 'A second app server, handling Ravi’s request for the same seat at the same moment.',
};

const dDb: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'show_seat table',
  kind: 'database',
  x: 600,
  y: 190,
  w: 160,
  info: 'The shared database. Table `show_seat` has one row per seat per show, keyed by `(show_id, seat_id)`, with the columns `status`, `hold_id`, `held_until` and `version`.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Friday, a little after 6 pm. A new thriller opens tonight, and the 7:30 show is filling fast. Asha wants C2 and C3, the two premium seats in the middle. Across the city, Ravi taps C3 at the same moment.\n\nBoth now spend a minute on card details and an OTP. During that minute, nobody else should take their seats. If one of them gives up, the seats must come back. And one rule sits under everything: **a seat is never sold twice**.\n\n[Concurrency basics](lesson:concurrency-basics) showed how two threads can both book the last seat with code that looks correct. Let’s design a booking system where that can’t happen: first inside one program, then in the database that many servers share.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Show', meaning: 'One screening: one movie on one screen at one start time. Seats are sold per show.' },
        { term: 'Seat hold', meaning: 'A short reservation of seats for one customer, with an expiry time, while they pay.' },
        { term: 'Booking', meaning: 'The final, paid record that a customer has certain seats for a show.' },
        { term: 'Double booking', meaning: 'Two customers both told they have the same seat for the same show.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Kept behind the counter',
      text: 'You ask a shopkeeper for the last pressure cooker on the shelf. He keeps it behind the counter: "I’ll keep it for ten minutes. Go and get the money." Anyone else who asks is told it’s kept aside. Come back in time and pay, and it’s yours. Don’t come back, and it goes back on the shelf.\n\nThe cooker is a seat. Keeping it behind the counter is a hold, and the ten minutes is the hold’s expiry. Paying is confirming. And because he serves one customer at a time, two people are never both handed the last one: that’s the lock.',
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Clarifying questions and the answers this project designs for.',
      columns: ['Question', 'Answer for this project'],
      rows: [
        ['How are seats priced?', 'Each seat is REGULAR or PREMIUM. Each show sets a price for each type, for example ₹250 and ₹400.'],
        ['Can a customer pick several seats?', 'Yes. Either all of them are reserved, or none.'],
        ['How long are seats held during payment?', '10 minutes. After that, other customers can take them.'],
        ['What if payment is declined?', 'The hold stays until it expires, so the customer can try another card.'],
        ['Can a seat be sold twice?', 'Never, even with many requests at once and several app servers.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** cinemas, screens, seats, movies and shows; listing free seats; holding, confirming, cancelling and expiring holds; no double booking, in memory or in the database.',
        '**Out of scope:** search by city and date, refunds, discounts, a seat map, and email tickets. The extensions section shows where these plug in.',
      ],
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'text',
      text: 'Get one idea right first. A **seat** is a physical chair in a screen, and it exists for years. Whether it’s sold is a fact about one **show**: C3 can be sold for the 7:30 show and empty for the 10:30. So the seat stores nothing about sales, and a separate `ShowSeat` holds the state of one seat in one show.\n\n**A seat belongs to the screen. Whether it’s sold belongs to the show.**',
    },
    {
      kind: 'table',
      caption: 'Each class and what it is responsible for.',
      columns: ['Class', 'Responsibility'],
      rows: [
        ['`Cinema`, `Screen`, `Seat`, `SeatType`', 'The physical layout. A screen creates its seats.'],
        ['`Movie`', 'A film: ID, title and running time.'],
        ['`Show`', 'A movie on a screen at a time, with prices. The only class that changes seat state for that show.'],
        ['`ShowSeat`', 'One seat in one show: which hold or booking has it, and whether it’s free now.'],
        ['`SeatHold`, `HoldStatus`', 'Seats reserved for one customer until an expiry time, and where the hold is in its life.'],
        ['`Booking`', 'The final record of a paid purchase. Never changes.'],
        ['`BookingService`', 'The entry point: finds shows, makes IDs, reads the clock, takes payment.'],
        ['`Clock`, `PaymentMethod`', 'Interfaces for the time and for taking money, so tests can swap both.'],
      ],
    },
    { kind: 'heading', text: 'The class diagram' },
    {
      kind: 'text',
      text: 'We start with what’s playing where. A filled diamond is composition, an open arrow is an association, and the numbers are multiplicities, as in [Relationships between classes](lesson:class-relationships).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Cinemas, screens, seats and shows',
        width: 800,
        height: 400,
        nodes: [cCinema, cScreen, cSeat, cType, cMovie, cShow],
        edges: [
          { id: 'cinema-screen', from: 'cinema', to: 'screen', relation: 'composition', fromLabel: '1', toLabel: '1..*', hidden: true },
          { id: 'screen-seat', from: 'screen', to: 'seat', relation: 'composition', fromLabel: '1', toLabel: '1..*', hidden: true },
          { id: 'seat-type', from: 'seat', to: 'stype', relation: 'association', hidden: true },
          { id: 'show-movie', from: 'show', to: 'movie', relation: 'association', fromLabel: '*', toLabel: '1', hidden: true },
          { id: 'show-screen', from: 'show', to: 'screen', relation: 'association', fromLabel: '*', toLabel: '1', hidden: true },
        ],
        steps: [
          {
            title: 'A cinema and a movie',
            caption: '`Cinema` has a name, a city and its screens. `Movie` is a plain record of the film. Both exist long before any show is scheduled.',
            focus: ['cinema', 'movie'],
          },
          {
            title: 'A cinema has screens',
            caption: 'Each screen belongs to exactly one cinema and makes no sense without it, so the line is a composition.',
            show: ['screen', 'cinema-screen'],
            focus: ['cinema', 'screen'],
            activeEdges: ['cinema-screen'],
          },
          {
            title: 'A screen has seats',
            caption: '`Screen` creates its seats in its constructor: rows A, B, C and so on, numbered from 1. Composition again.',
            show: ['seat', 'screen-seat'],
            focus: ['screen', 'seat'],
            activeEdges: ['screen-seat'],
          },
          {
            title: 'Every seat has a type',
            caption: '`SeatType` is an enum with two price bands. The seat stores the band, not a price, because prices change from show to show.',
            show: ['stype', 'seat-type'],
            focus: ['seat', 'stype'],
            activeEdges: ['seat-type'],
          },
          {
            title: 'A show ties them together',
            caption: 'A show is one movie on one screen at one time, with its own price for each seat type. Many shows can use the same movie and the same screen.',
            show: ['show', 'show-movie', 'show-screen'],
            focus: ['show', 'movie', 'screen'],
            activeEdges: ['show-movie', 'show-screen'],
          },
          {
            title: 'The building and the film',
            caption: 'Everything here describes the building and the film, and none of it changes while tickets sell. Who has which seat is a different question, asked once per show.',
            focus: ['cinema', 'screen', 'seat', 'stype', 'movie', 'show'],
            activeEdges: ['cinema-screen', 'screen-seat', 'seat-type', 'show-movie', 'show-screen'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the booking side, where the concurrency rules live. Watch for one thing as the diagram grows: every change to seat state goes through `Show`. That gives us exactly one place to put a lock.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Holds, bookings and the state of each seat',
        width: 800,
        height: 520,
        nodes: [bService, bShow, bShowSeat, bHold, bBooking, bClock, bPayment],
        edges: [
          { id: 'service-clock', from: 'service', to: 'clock', relation: 'association', hidden: true },
          { id: 'service-payment', from: 'service', to: 'payment', relation: 'dependency', hidden: true },
          { id: 'service-show', from: 'service', to: 'show', relation: 'association', toLabel: '*', hidden: true },
          { id: 'show-showseat', from: 'show', to: 'showseat', relation: 'composition', fromLabel: '1', toLabel: '1..*', hidden: true },
          { id: 'service-hold', from: 'service', to: 'hold', relation: 'association', toLabel: '*', hidden: true },
          { id: 'showseat-hold', from: 'showseat', to: 'hold', relation: 'association', toLabel: '0..1', hidden: true },
          { id: 'showseat-booking', from: 'showseat', to: 'booking', relation: 'association', toLabel: '0..1', hidden: true },
        ],
        steps: [
          {
            title: 'The service is the entry point',
            caption: '`BookingService` has the calls the app makes: hold some seats, confirm the hold with a payment, cancel it, and list the free seats.',
            focus: ['service'],
          },
          {
            title: 'Time and money come from outside',
            caption: 'The service keeps a `Clock` and asks it for the time on every call. A `PaymentMethod` arrives as a parameter of `confirm` and is used once, so that line is a dashed dependency.',
            show: ['clock', 'payment', 'service-clock', 'service-payment'],
            focus: ['service', 'clock', 'payment'],
            activeEdges: ['service-clock', 'service-payment'],
          },
          {
            title: 'It knows every show',
            caption: 'Shows are kept by ID. The service doesn’t change seats itself: it asks the show.',
            show: ['show', 'service-show'],
            focus: ['service', 'show'],
            activeEdges: ['service-show'],
          },
          {
            title: 'A show owns the state of its seats',
            caption: 'When a show is created, it makes one `ShowSeat` for every seat of its screen. They are its parts, so the line is a composition. Each method of `Show` is one short, locked step: hold, start paying, undo a failed payment, book, or release.',
            show: ['showseat', 'show-showseat'],
            focus: ['show', 'showseat'],
            activeEdges: ['show-showseat'],
          },
          {
            title: 'Holds',
            caption: 'A `SeatHold` lists the seats it reserves, the price, when it expires, and its status. Its four transition methods are the arrows of the state diagram below. The service keeps open holds by ID so `confirm` can find them.',
            show: ['hold', 'service-hold'],
            focus: ['service', 'hold'],
            activeEdges: ['service-hold'],
          },
          {
            title: 'A seat may be held',
            caption: 'A `ShowSeat` points to the hold that has it, if any. The seat is free if that hold no longer `blocks` at this moment. A hold stops blocking when it expires or is released.',
            show: ['showseat-hold'],
            focus: ['showseat', 'hold'],
            activeEdges: ['showseat-hold'],
          },
          {
            title: 'Or booked',
            caption: 'Once paid, the seat points to its `Booking` and is never free again for this show. `0..1` on both lines: a seat in a show has at most one of each.',
            show: ['booking', 'showseat-booking'],
            focus: ['showseat', 'booking'],
            activeEdges: ['showseat-booking'],
          },
          {
            title: 'The whole booking side',
            caption: 'The service finds things and talks to the outside world. Every change to a seat goes through `Show`, so one lock per show is enough to stop double booking.',
            focus: ['service', 'show', 'showseat', 'hold', 'booking', 'clock', 'payment'],
            activeEdges: ['service-show', 'show-showseat', 'service-hold', 'showseat-hold', 'showseat-booking', 'service-clock', 'service-payment'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The life of a hold' },
    {
      kind: 'text',
      text: 'A hold has a short, busy life, and most of the tricky rules are about it, so let’s draw its states first, as in [State diagrams](lesson:state-diagrams). Watch for one state you might not expect: PAYING.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The states of a seat hold',
        width: 800,
        height: 390,
        nodes: [sInit, sActive, sPaying, sConfirmed, sReleased],
        edges: [
          { id: 'init-active', from: 'init', to: 'active', hidden: true },
          { id: 'active-paying', from: 'active', to: 'paying', label: 'startPayment [not expired]', curve: -30, hidden: true },
          { id: 'paying-active', from: 'paying', to: 'active', label: 'payment declined', curve: -30, hidden: true },
          { id: 'paying-confirmed', from: 'paying', to: 'confirmed', label: 'payment ok', hidden: true },
          { id: 'active-released', from: 'active', to: 'released', label: 'cancel or expired', hidden: true },
        ],
        steps: [
          {
            title: 'Seats are held',
            caption: 'A successful `holdSeats` creates the hold as ACTIVE, with `expiresAt` 10 minutes from now. Its seats now point to it.',
            show: ['active', 'init-active'],
            focus: ['init', 'active'],
            activeEdges: ['init-active'],
          },
          {
            title: 'Payment starts',
            caption: 'The guard in square brackets must be true: the hold has not expired. The hold moves to PAYING, and from now on it cannot expire. A payment that is halfway through can never lose its seats.',
            show: ['paying', 'active-paying'],
            focus: ['active', 'paying'],
            activeEdges: ['active-paying'],
          },
          {
            title: 'Payment succeeds',
            caption: 'The seats are booked and the hold is CONFIRMED. Nothing can change it after this.',
            show: ['confirmed', 'paying-confirmed'],
            focus: ['paying', 'confirmed'],
            activeEdges: ['paying-confirmed'],
          },
          {
            title: 'Payment is declined',
            caption: 'The hold goes back to ACTIVE with its original expiry time. The customer can try another card, as long as time remains.',
            show: ['paying-active'],
            focus: ['paying', 'active'],
            activeEdges: ['paying-active'],
          },
          {
            title: 'Cancelled or too late',
            caption: 'The customer can cancel an ACTIVE hold. Expiry needs no timer: an expired hold simply stops blocking its seats. If its owner tries to pay late, `startPayment` releases it and refuses.',
            show: ['released', 'active-released'],
            focus: ['active', 'released'],
            activeEdges: ['active-released'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Why not keep the hold ACTIVE during payment? Picture a hold that expires at 18:10:00. Asha presses Pay at 18:09:59, and her bank takes three seconds to approve. At 18:10:01 someone else could take her seat. Her payment then succeeds for a seat that’s gone, and the money has to be refunded.\n\nThe PAYING state closes that gap without holding any lock while the bank thinks. **Never hold a lock while you wait for money; use a state instead.**',
    },
    { kind: 'heading', text: 'Key flow: two customers want the same seat' },
    {
      kind: 'text',
      text: 'It’s 18:00. Asha asks for C2 and C3. A moment later, on another thread, Ravi asks for C3 and C4. Two requests, one seat, a few microseconds apart.\n\n`Show.hold` is a `synchronized` method, so a thread must take the show’s lock to run it. Only one thread at a time runs the check-and-claim for this show.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Asha and Ravi race for C3',
        width: 800,
        height: 400,
        nodes: [rAsha, rRavi, rShow, rSeat],
        edges: [
          { id: 'a-s', from: 'asha', to: 'show' },
          { id: 'r-s', from: 'ravi', to: 'show' },
          { id: 's-c', from: 'show', to: 'c3' },
        ],
        steps: [
          {
            title: 'Asha’s thread gets in first',
            caption: 'Asha’s thread calls `show.hold(...)` and takes the show’s lock on the way in.',
            focus: ['asha', 'show'],
            activeEdges: ['a-s'],
            nodeState: { show: { tone: 'busy', badge: 'locked: Asha' } },
            packets: [{ path: ['asha', 'show'], label: 'hold(C2, C3)' }],
          },
          {
            title: 'Ravi’s thread must wait',
            caption: 'Ravi’s thread calls the same method on the same show. The lock is taken, so his thread blocks at the door. It doesn’t see any seat yet.',
            focus: ['ravi', 'show'],
            activeEdges: ['r-s'],
            nodeState: { show: { tone: 'busy', badge: 'locked: Asha' }, ravi: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['ravi', 'show'], label: 'hold(C3, C4)' }],
          },
          {
            title: 'Check every seat first',
            caption: 'Inside the lock, the show checks that C2 and C3 are both free. Nothing has changed yet. If either were taken, it would stop here and change nothing: all or none.',
            focus: ['show'],
            nodeState: { show: { tone: 'busy', badge: 'locked: Asha' }, ravi: { tone: 'warn', badge: 'waiting' } },
            inspect: [{ label: 'Check', content: 'C2: no hold, no booking -> free\nC3: no hold, no booking -> free', language: 'text' }],
          },
          {
            title: 'Then claim them',
            caption: 'The show creates hold `H-1` and points each seat at it. The diagram shows C3; C2 gets the same call.',
            focus: ['show', 'c3'],
            activeEdges: ['s-c'],
            nodeState: { show: { tone: 'busy', badge: 'locked: Asha' }, c3: { tone: 'ok', badge: 'held H-1' }, ravi: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['show', 'c3'], label: 'placeHold(H-1)' }],
            inspect: [{ label: 'c3 (ShowSeat)', content: 'hold    = H-1 (ACTIVE, until 18:10)\nbooking = none', language: 'text' }],
          },
          {
            title: 'Asha gets her hold',
            caption: 'The method returns, and the lock is released on the way out.',
            focus: ['asha', 'show'],
            activeEdges: ['a-s'],
            nodeState: { ravi: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['show', 'asha'], label: 'H-1', tone: 'response' }],
          },
          {
            title: 'Now Ravi’s thread runs',
            caption: 'Ravi’s thread takes the lock and checks C3. It sees the hold Asha’s thread just made, because taking the same lock guarantees it sees every change made under that lock.',
            focus: ['show', 'c3'],
            activeEdges: ['s-c'],
            nodeState: { show: { tone: 'busy', badge: 'locked: Ravi' }, c3: { tone: 'ok', badge: 'held H-1' } },
            inspect: [{ label: 'Check', content: 'C3: held by H-1 until 18:10 -> not free\nstop: change nothing', language: 'text' }],
          },
          {
            title: 'Ravi is refused',
            caption: 'The show throws, the lock is released, and Ravi is told C3 is not available. He didn’t get C4 either, because a hold is all or none.',
            focus: ['ravi', 'show'],
            activeEdges: ['r-s'],
            nodeState: { ravi: { tone: 'error', badge: 'refused' } },
            packets: [{ path: ['show', 'ravi'], label: 'C3 not available', tone: 'error' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice what the lock covers: one show. A request for the 10:30 show takes a different object’s lock and never waits for this one. And the lock is held only for the check and the claim, a few microseconds; payment happens outside it.\n\n**Lock the smallest thing that keeps the rule true. Here, that’s one show.**',
    },
    { kind: 'heading', text: 'Key flow: paying for a hold' },
    {
      kind: 'text',
      text: 'At 18:04, Asha pays. Confirming takes three steps: a short locked step on the show, the payment call outside any lock, and another short locked step.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Asha confirms hold H-1',
        width: 800,
        height: 390,
        nodes: [pCode, pService, pClock, pShow, pCard],
        edges: [
          { id: 'c-s', from: 'code', to: 'service' },
          { id: 's-cl', from: 'service', to: 'clock' },
          { id: 's-sh', from: 'service', to: 'show' },
          { id: 's-ca', from: 'service', to: 'card' },
        ],
        steps: [
          {
            title: 'The page calls confirm',
            caption: 'The checkout page calls `service.confirm("H-1", card)`. The service looks up the hold and its show.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'confirm(H-1)' }],
          },
          {
            title: 'What time is it?',
            caption: 'Whether H-1 has expired depends on the time, so the service asks its clock. It’s 18:04, and the hold runs until 18:10.',
            focus: ['service', 'clock'],
            activeEdges: ['s-cl'],
            packets: [
              { path: ['service', 'clock'], label: 'now()' },
              { path: ['clock', 'service'], label: '18:04', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Start the payment',
            caption: 'Under the show’s lock, the hold is checked: still ACTIVE, and 18:04 is before 18:10. It moves to PAYING and can no longer expire.',
            focus: ['service', 'show'],
            activeEdges: ['s-sh'],
            packets: [{ path: ['service', 'show'], label: 'startPayment(H-1)' }],
            inspect: [{ label: 'H-1', content: 'status    = PAYING\nseats     = C2, C3\nexpiresAt = 18:10 (ignored while PAYING)', language: 'text' }],
          },
          {
            title: 'Charge the card',
            caption: 'The service calls the payment method with no lock held, so other customers can hold other seats of this show meanwhile. The card returns `true`. The next flow shows what happens when it returns `false`.',
            focus: ['service', 'card'],
            activeEdges: ['s-ca'],
            packets: [
              { path: ['service', 'card'], label: 'pay(80000)' },
              { path: ['card', 'service'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'Card charged ₹800', language: 'text' }],
          },
          {
            title: 'Book the seats',
            caption: 'Under the lock again, the show marks the hold CONFIRMED, creates booking `BK-1`, points C2 and C3 at it, and returns the booking.',
            focus: ['service', 'show'],
            activeEdges: ['s-sh'],
            packets: [
              { path: ['service', 'show'], label: 'completeBooking' },
              { path: ['show', 'service'], label: 'BK-1', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'C2 and C3 (ShowSeat)', content: 'hold    = none\nbooking = BK-1', language: 'text' },
              { label: 'Booking BK-1', content: 'customer = Asha\nseats    = C2, C3\namount   = ₹800 (80,000 paise)', language: 'text' },
            ],
          },
          {
            title: 'Asha sees her tickets',
            caption: 'The service forgets the open hold and returns the booking to the page. Two short locked steps and one unlocked payment, and C2 and C3 can never be sold to anyone else.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['service', 'code'], label: 'Booking BK-1', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'BK-1: C2, C3 booked for Asha', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flow: a late payment and a declined card' },
    {
      kind: 'text',
      text: 'Payments go wrong in two everyday ways. At 18:12 Ravi finally pays for his hold H-3 on seat C4, two minutes after it ran out. Then Meera holds C4 and pays with a card her bank declines. Watch where each one stops, and what gets undone.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Ravi pays too late, and Meera’s card is declined',
        width: 800,
        height: 390,
        nodes: [fCode, fService, fClock, fShow, fCard],
        edges: [
          { id: 'c-s', from: 'code', to: 'service' },
          { id: 's-cl', from: 'service', to: 'clock' },
          { id: 's-sh', from: 'service', to: 'show' },
          { id: 's-ca', from: 'service', to: 'card' },
        ],
        steps: [
          {
            title: 'Ravi presses Pay',
            caption: 'The checkout page calls `service.confirm("H-3", card)`. Ravi’s hold on C4 ran until 18:10.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'confirm(H-3)' }],
          },
          {
            title: 'It’s 18:12',
            caption: 'The service asks its clock for the time, as it does on every call.',
            focus: ['service', 'clock'],
            activeEdges: ['s-cl'],
            packets: [
              { path: ['service', 'clock'], label: 'now()' },
              { path: ['clock', 'service'], label: '18:12', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The hold has run out',
            caption: 'Under the show’s lock, `startPayment` finds H-3 still ACTIVE but past its expiry. It releases the hold, clears C4 because nobody else has taken it, and throws.',
            focus: ['service', 'show'],
            activeEdges: ['s-sh'],
            nodeState: { show: { tone: 'warn', badge: 'H-3 released' } },
            packets: [
              { path: ['service', 'show'], label: 'startPayment(H-3)' },
              { path: ['show', 'service'], label: 'expired', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'After startPayment', content: 'H-3 status = RELEASED\nC4 hold    = none (free again)', language: 'text' }],
          },
          {
            title: 'Ravi is refused before paying',
            caption: 'The exception reaches the page. The card was never called, so no money moved and there is nothing to refund.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            nodeState: { code: { tone: 'error', badge: 'refused' } },
            packets: [{ path: ['service', 'code'], label: 'H-3 has expired', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Ravi refused: Hold H-3 has expired', language: 'text' }],
          },
          {
            title: 'Meera holds C4',
            caption: 'C4 is free again, so Meera’s request to hold it succeeds: hold H-4, until 18:22, for ₹400.',
            focus: ['code', 'service', 'show'],
            activeEdges: ['c-s', 's-sh'],
            nodeState: { show: { tone: 'ok', badge: 'C4 held: H-4' } },
            packets: [
              { path: ['code', 'service', 'show'], label: 'hold C4' },
              { path: ['show', 'service', 'code'], label: 'H-4', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'Meera pays',
            caption: 'She enters her card and presses Pay. The page calls `confirm("H-4", declinedCard)`.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'confirm(H-4)' }],
          },
          {
            title: 'Payment starts',
            caption: 'It’s still 18:12, well before 18:22, so the show moves H-4 to PAYING. From here it can’t expire while the bank thinks.',
            focus: ['service', 'show'],
            activeEdges: ['s-sh'],
            nodeState: { show: { tone: 'busy', badge: 'H-4 PAYING' } },
            packets: [{ path: ['service', 'show'], label: 'startPayment(H-4)' }],
          },
          {
            title: 'The bank says no',
            caption: 'The service charges ₹400 with no lock held. The card returns `false`.',
            focus: ['service', 'card'],
            activeEdges: ['s-ca'],
            nodeState: { show: { tone: 'busy', badge: 'H-4 PAYING' }, card: { tone: 'error', badge: 'declined' } },
            packets: [
              { path: ['service', 'card'], label: 'pay(40000)' },
              { path: ['card', 'service'], label: 'false', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Back to ACTIVE',
            caption: 'Under the lock, `paymentFailed` moves H-4 back to ACTIVE with its original expiry. C4 still points at H-4, so nobody else can take it.',
            focus: ['service', 'show'],
            activeEdges: ['s-sh'],
            nodeState: { show: { tone: 'ok', badge: 'H-4 ACTIVE' } },
            packets: [{ path: ['service', 'show'], label: 'paymentFailed(H-4)' }],
            inspect: [{ label: 'H-4', content: 'status    = ACTIVE\nseats     = C4\nexpiresAt = 18:22 (unchanged)', language: 'text' }],
          },
          {
            title: 'Meera can try another card',
            caption: 'The page shows the decline. Meera pays with her other card, and the same three steps as Asha’s payment book C4 as BK-2. No money moved for either failure, and C4 stayed Meera’s while she paid.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            nodeState: { show: { tone: 'ok', badge: 'H-4 ACTIVE' } },
            packets: [{ path: ['service', 'code'], label: 'declined', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Meera refused: Payment declined for H-4\nCard charged ₹400\nBK-2: C4 booked for Meera', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'Money is stored as whole paise: a ₹250 ticket is 25,000 paise. Time is a Java `Instant`, a point on the timeline; the TypeScript tab uses `Date`. Only Java has `synchronized`. The TypeScript methods need no lock: none contains an `await`, so JavaScript runs each one to the end before any other code runs.\n\nWe start with time, because time decides when a hold runs out. Java has a built-in `java.time.Clock`; a one-method interface of our own does the same job and keeps both tabs alike.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Clock.java',
      caption: 'Where the service gets the current time.',
      code: `import java.time.Instant;

public interface Clock {
    Instant now();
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
      text: 'For the demo we want a clock that moves only when we say so. Then a hold can expire exactly when the story needs it to, and the output is the same on every run.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ManualClock.java',
      caption: 'A clock you move by hand.',
      code: `import java.time.Duration;
import java.time.Instant;

public class ManualClock implements Clock {
    private Instant now;

    public ManualClock(Instant start) {
        this.now = start;
    }

    @Override
    public Instant now() {
        return now;
    }

    public void advanceMinutes(long minutes) {
        if (minutes < 0) {
            throw new IllegalArgumentException("Time cannot go backwards: " + minutes);
        }
        now = now.plus(Duration.ofMinutes(minutes));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'manualClock.ts',
          code: `class ManualClock implements Clock {
  private current: Date;

  constructor(start: Date) {
    this.current = start;
  }

  now(): Date {
    return this.current;
  }

  advanceMinutes(minutes: number): void {
    if (minutes < 0) {
      throw new RangeError(\`Time cannot go backwards: \${minutes}\`);
    }
    this.current = new Date(this.current.getTime() + minutes * 60_000);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the catalog. A film’s details never change, so in Java it’s a **record**, with accessors like `movie.title()`. The TypeScript version uses `readonly` fields with the same names.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Movie.java',
      caption: 'A film that’s showing.',
      code: `public record Movie(String id, String title, int durationMinutes) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'movie.ts',
          code: `class Movie {
  readonly id: string;
  readonly title: string;
  readonly durationMinutes: number;

  constructor(id: string, title: string, durationMinutes: number) {
    this.id = id;
    this.title = title;
    this.durationMinutes = durationMinutes;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Seats come in two price bands.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SeatType.java',
      caption: 'The price band of a seat.',
      code: `public enum SeatType {
    REGULAR,
    PREMIUM
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'seatType.ts',
          code: `type SeatType = 'REGULAR' | 'PREMIUM';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A seat is a chair with an ID and a band, so it’s a record too. Notice that neither a `Movie` nor a `Seat` knows anything about tickets sold.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Seat.java',
      caption: 'A physical seat, such as C3.',
      code: `public record Seat(String id, SeatType type) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'seat.ts',
          code: `class Seat {
  readonly id: string;
  readonly type: SeatType;

  constructor(id: string, type: SeatType) {
    this.id = id;
    this.type = type;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A screen builds its own seats from a simple layout: how many rows, how many seats in each row, and how many rows at the back are premium. Rows are lettered from A, so a screen has at most 26.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Screen.java',
      caption: 'One auditorium, which creates its seats.',
      code: `import java.util.ArrayList;
import java.util.List;

public class Screen {
    private final String name;
    private final List<Seat> seats = new ArrayList<>();

    public Screen(String name, int rows, int seatsPerRow, int premiumRows) {
        if (rows < 1 || rows > 26 || seatsPerRow < 1 || premiumRows < 0 || premiumRows > rows) {
            throw new IllegalArgumentException("Invalid seat layout");
        }
        this.name = name;
        for (int r = 0; r < rows; r++) {
            char row = (char) ('A' + r);
            SeatType type = r >= rows - premiumRows ? SeatType.PREMIUM : SeatType.REGULAR;
            for (int n = 1; n <= seatsPerRow; n++) {
                seats.add(new Seat("" + row + n, type));
            }
        }
    }

    public String getName() {
        return name;
    }

    public List<Seat> getSeats() {
        return List.copyOf(seats);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'screen.ts',
          code: `class Screen {
  private readonly name: string;
  private readonly seats: Seat[] = [];

  constructor(name: string, rows: number, seatsPerRow: number, premiumRows: number) {
    if (rows < 1 || rows > 26 || seatsPerRow < 1 || premiumRows < 0 || premiumRows > rows) {
      throw new RangeError('Invalid seat layout');
    }
    this.name = name;
    for (let r = 0; r < rows; r++) {
      const row = String.fromCharCode(65 + r); // 65 is "A"
      const type: SeatType = r >= rows - premiumRows ? 'PREMIUM' : 'REGULAR';
      for (let n = 1; n <= seatsPerRow; n++) {
        this.seats.push(new Seat(\`\${row}\${n}\`, type));
      }
    }
  }

  getName(): string {
    return this.name;
  }

  getSeats(): readonly Seat[] {
    return [...this.seats];
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'So `new Screen("Screen 1", 3, 4, 1)` creates A1 to B4 as REGULAR and C1 to C4 as PREMIUM.\n\nA multiplex is a name, a city and its screens. Its Java record copies the list in its compact constructor (the short form a record allows, with no parameter list), so nobody can add a screen behind its back.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Cinema.java',
      caption: 'A building with screens.',
      code: `import java.util.List;

public record Cinema(String name, String city, List<Screen> screens) {
    public Cinema {
        screens = List.copyOf(screens);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cinema.ts',
          code: `class Cinema {
  readonly name: string;
  readonly city: string;
  readonly screens: readonly Screen[];

  constructor(name: string, city: string, screens: readonly Screen[]) {
    this.name = name;
    this.city = city;
    this.screens = [...screens];
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the booking side. First the four states from the state diagram.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'HoldStatus.java',
      caption: 'Where a hold is in its life.',
      code: `public enum HoldStatus {
    ACTIVE,
    PAYING,
    CONFIRMED,
    RELEASED
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'holdStatus.ts',
          code: `type HoldStatus = 'ACTIVE' | 'PAYING' | 'CONFIRMED' | 'RELEASED';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A hold remembers who holds which seats, the price, and when it runs out. Its four transition methods are the arrows of the state diagram. Each checks the state it starts from, so an impossible move, such as confirming a released hold, throws.\n\n`blocks(now)` is the heart of expiry: always true while PAYING, and while ACTIVE only before `expiresAt`. Nothing has to run at 18:10 to free the seats; every check simply asks the hold at that moment. This is called **lazy expiry**.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SeatHold.java',
      caption: 'Seats reserved for one customer for a few minutes.',
      code: `import java.time.Instant;
import java.util.List;

public class SeatHold {
    private final String id;
    private final String showId;
    private final String customerId;
    private final List<String> seatIds;
    private final long amountPaise;
    private final Instant expiresAt;
    private HoldStatus status = HoldStatus.ACTIVE;

    public SeatHold(String id, String showId, String customerId, List<String> seatIds,
                    long amountPaise, Instant expiresAt) {
        this.id = id;
        this.showId = showId;
        this.customerId = customerId;
        this.seatIds = List.copyOf(seatIds);
        this.amountPaise = amountPaise;
        this.expiresAt = expiresAt;
    }

    public String getId() {
        return id;
    }

    public String getShowId() {
        return showId;
    }

    public String getCustomerId() {
        return customerId;
    }

    public List<String> getSeatIds() {
        return seatIds;
    }

    public long getAmountPaise() {
        return amountPaise;
    }

    public Instant getExpiresAt() {
        return expiresAt;
    }

    /** True while this hold keeps its seats away from other customers. */
    public boolean blocks(Instant now) {
        return status == HoldStatus.PAYING
                || (status == HoldStatus.ACTIVE && now.isBefore(expiresAt));
    }

    public boolean isExpired(Instant now) {
        return status == HoldStatus.ACTIVE && !now.isBefore(expiresAt);
    }

    public void startPaying() {
        moveFrom(HoldStatus.ACTIVE, HoldStatus.PAYING);
    }

    public void paymentFailed() {
        moveFrom(HoldStatus.PAYING, HoldStatus.ACTIVE);
    }

    public void confirm() {
        moveFrom(HoldStatus.PAYING, HoldStatus.CONFIRMED);
    }

    public void release() {
        moveFrom(HoldStatus.ACTIVE, HoldStatus.RELEASED);
    }

    private void moveFrom(HoldStatus expected, HoldStatus next) {
        if (status != expected) {
            throw new IllegalStateException("Hold " + id + " is " + status + ", not " + expected);
        }
        status = next;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'seatHold.ts',
          code: `class SeatHold {
  private readonly id: string;
  private readonly showId: string;
  private readonly customerId: string;
  private readonly seatIds: readonly string[];
  private readonly amountPaise: number;
  private readonly expiresAt: Date;
  private status: HoldStatus = 'ACTIVE';

  constructor(id: string, showId: string, customerId: string, seatIds: readonly string[], amountPaise: number, expiresAt: Date) {
    this.id = id;
    this.showId = showId;
    this.customerId = customerId;
    this.seatIds = [...seatIds];
    this.amountPaise = amountPaise;
    this.expiresAt = expiresAt;
  }

  getId(): string {
    return this.id;
  }

  getShowId(): string {
    return this.showId;
  }

  getCustomerId(): string {
    return this.customerId;
  }

  getSeatIds(): readonly string[] {
    return this.seatIds;
  }

  getAmountPaise(): number {
    return this.amountPaise;
  }

  getExpiresAt(): Date {
    return this.expiresAt;
  }

  /** True while this hold keeps its seats away from other customers. */
  blocks(now: Date): boolean {
    return this.status === 'PAYING' || (this.status === 'ACTIVE' && now.getTime() < this.expiresAt.getTime());
  }

  isExpired(now: Date): boolean {
    return this.status === 'ACTIVE' && now.getTime() >= this.expiresAt.getTime();
  }

  startPaying(): void {
    this.moveFrom('ACTIVE', 'PAYING');
  }

  paymentFailed(): void {
    this.moveFrom('PAYING', 'ACTIVE');
  }

  confirm(): void {
    this.moveFrom('PAYING', 'CONFIRMED');
  }

  release(): void {
    this.moveFrom('ACTIVE', 'RELEASED');
  }

  private moveFrom(expected: HoldStatus, next: HoldStatus): void {
    if (this.status !== expected) {
      throw new Error(\`Hold \${this.id} is \${this.status}, not \${expected}\`);
    }
    this.status = next;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'When payment succeeds, the hold turns into a booking: the receipt. It never changes, so it’s a record in Java too, and it copies the seat list so later changes to a hold can’t change what was sold.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Booking.java',
      caption: 'A paid purchase. It never changes.',
      code: `import java.util.List;

public record Booking(String id, String showId, String customerId, List<String> seatIds, long amountPaise) {
    public Booking {
        seatIds = List.copyOf(seatIds);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'booking.ts',
          code: `class Booking {
  readonly id: string;
  readonly showId: string;
  readonly customerId: string;
  readonly seatIds: readonly string[];
  readonly amountPaise: number;

  constructor(id: string, showId: string, customerId: string, seatIds: readonly string[], amountPaise: number) {
    this.id = id;
    this.showId = showId;
    this.customerId = customerId;
    this.seatIds = [...seatIds];
    this.amountPaise = amountPaise;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Next, one seat in one show. A `ShowSeat` answers one question, "am I free at this moment?", and refuses any change that would make the answer wrong.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ShowSeat.java',
      caption: 'One seat in one show.',
      code: `import java.time.Instant;

public class ShowSeat {
    private final Seat seat;
    private SeatHold hold;   // the latest hold on this seat, or null
    private Booking booking; // set once the seat is sold, otherwise null

    public ShowSeat(Seat seat) {
        this.seat = seat;
    }

    public Seat getSeat() {
        return seat;
    }

    public boolean isFree(Instant now) {
        return booking == null && (hold == null || !hold.blocks(now));
    }

    public void placeHold(SeatHold newHold, Instant now) {
        if (!isFree(now)) {
            throw new IllegalStateException("Seat " + seat.id() + " is not available");
        }
        hold = newHold;
    }

    public void book(Booking newBooking, SeatHold byHold) {
        if (booking != null || hold != byHold) {
            throw new IllegalStateException("Seat " + seat.id() + " is not held by " + byHold.getId());
        }
        booking = newBooking;
        hold = null;
    }

    public void clearHold(SeatHold oldHold) {
        if (hold == oldHold) {
            hold = null;
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'showSeat.ts',
          code: `class ShowSeat {
  private readonly seat: Seat;
  private hold: SeatHold | null = null; // the latest hold on this seat
  private booking: Booking | null = null; // set once the seat is sold

  constructor(seat: Seat) {
    this.seat = seat;
  }

  getSeat(): Seat {
    return this.seat;
  }

  isFree(now: Date): boolean {
    return this.booking === null && (this.hold === null || !this.hold.blocks(now));
  }

  placeHold(newHold: SeatHold, now: Date): void {
    if (!this.isFree(now)) {
      throw new Error(\`Seat \${this.seat.id} is not available\`);
    }
    this.hold = newHold;
  }

  book(newBooking: Booking, byHold: SeatHold): void {
    if (this.booking !== null || this.hold !== byHold) {
      throw new Error(\`Seat \${this.seat.id} is not held by \${byHold.getId()}\`);
    }
    this.booking = newBooking;
    this.hold = null;
  }

  clearHold(oldHold: SeatHold): void {
    if (this.hold === oldHold) {
      this.hold = null;
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A seat in a show is free when it has no booking and no hold that still blocks. `book` refuses unless the seat is still held by the very hold that’s paying for it. `clearHold` clears the seat only if it still points at the old hold, because after an expiry the seat may already belong to someone else.',
    },
    {
      kind: 'text',
      text: 'Now the class where double booking is stopped. Every method of `Show` that reads or changes seat state is `synchronized`, so it runs under this show’s lock. `ShowSeat` and `SeatHold` objects change only inside these methods, so they need no locks of their own. Notice three things.',
    },
    {
      kind: 'list',
      items: [
        '`hold` checks every requested seat before it claims any, so a hold is all or none.',
        'The check and the claim happen inside one locked method: the fix for check-then-act from [Concurrency basics](lesson:concurrency-basics).',
        '`startPayment` is where a late customer finds out. It releases an expired hold, clears its seats if nobody has taken them, and fails before any money moves.',
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Show.java',
      caption: 'One screening. It owns the state of every seat and guards it with its lock.',
      code: `import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class Show {
    private final String id;
    private final Movie movie;
    private final Screen screen;
    private final Instant startsAt;
    private final Map<SeatType, Long> prices;
    private final Map<String, ShowSeat> seats = new LinkedHashMap<>();

    public Show(String id, Movie movie, Screen screen, Instant startsAt, Map<SeatType, Long> prices) {
        for (SeatType type : SeatType.values()) {
            if (!prices.containsKey(type)) {
                throw new IllegalArgumentException("No price for " + type);
            }
        }
        this.id = id;
        this.movie = movie;
        this.screen = screen;
        this.startsAt = startsAt;
        this.prices = Map.copyOf(prices);
        for (Seat seat : screen.getSeats()) {
            seats.put(seat.id(), new ShowSeat(seat));
        }
    }

    public String getId() {
        return id;
    }

    public Movie getMovie() {
        return movie;
    }

    public Screen getScreen() {
        return screen;
    }

    public synchronized SeatHold hold(String holdId, String customerId, List<String> seatIds,
                                      Instant now, Instant expiresAt) {
        if (seatIds.isEmpty() || new HashSet<>(seatIds).size() != seatIds.size()) {
            throw new IllegalArgumentException("Choose one or more different seats");
        }
        if (!now.isBefore(startsAt)) {
            throw new IllegalStateException("The show has already started");
        }
        // Check every seat before claiming any: all or none.
        List<ShowSeat> chosen = new ArrayList<>();
        long amountPaise = 0;
        for (String seatId : seatIds) {
            ShowSeat showSeat = seats.get(seatId);
            if (showSeat == null) {
                throw new IllegalArgumentException("No seat " + seatId);
            }
            if (!showSeat.isFree(now)) {
                throw new IllegalStateException("Seat " + seatId + " is not available");
            }
            chosen.add(showSeat);
            amountPaise += prices.get(showSeat.getSeat().type());
        }
        SeatHold hold = new SeatHold(holdId, id, customerId, seatIds, amountPaise, expiresAt);
        for (ShowSeat showSeat : chosen) {
            showSeat.placeHold(hold, now);
        }
        return hold;
    }

    public synchronized void startPayment(SeatHold hold, Instant now) {
        if (hold.isExpired(now)) {
            hold.release();
            clearSeats(hold);
            throw new IllegalStateException("Hold " + hold.getId() + " has expired");
        }
        hold.startPaying();
    }

    public synchronized void paymentFailed(SeatHold hold) {
        hold.paymentFailed();
    }

    public synchronized Booking completeBooking(SeatHold hold, String bookingId) {
        // A PAYING hold never expires, so every one of its seats still points at it.
        hold.confirm();
        Booking booking = new Booking(bookingId, id, hold.getCustomerId(), hold.getSeatIds(), hold.getAmountPaise());
        for (String seatId : hold.getSeatIds()) {
            seats.get(seatId).book(booking, hold);
        }
        return booking;
    }

    public synchronized void release(SeatHold hold) {
        hold.release();
        clearSeats(hold);
    }

    public synchronized List<String> freeSeatIds(Instant now) {
        List<String> free = new ArrayList<>();
        for (ShowSeat showSeat : seats.values()) {
            if (showSeat.isFree(now)) {
                free.add(showSeat.getSeat().id());
            }
        }
        return free;
    }

    private void clearSeats(SeatHold hold) {
        for (String seatId : hold.getSeatIds()) {
            seats.get(seatId).clearHold(hold);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'show.ts',
          code: `class Show {
  private readonly id: string;
  private readonly movie: Movie;
  private readonly screen: Screen;
  private readonly startsAt: Date;
  private readonly prices: Readonly<Record<SeatType, number>>;
  private readonly seats = new Map<string, ShowSeat>();

  constructor(id: string, movie: Movie, screen: Screen, startsAt: Date, prices: Record<SeatType, number>) {
    this.id = id;
    this.movie = movie;
    this.screen = screen;
    this.startsAt = startsAt;
    this.prices = { ...prices };
    for (const seat of screen.getSeats()) {
      this.seats.set(seat.id, new ShowSeat(seat));
    }
  }

  getId(): string {
    return this.id;
  }

  getMovie(): Movie {
    return this.movie;
  }

  getScreen(): Screen {
    return this.screen;
  }

  hold(holdId: string, customerId: string, seatIds: readonly string[], now: Date, expiresAt: Date): SeatHold {
    if (seatIds.length === 0 || new Set(seatIds).size !== seatIds.length) {
      throw new RangeError('Choose one or more different seats');
    }
    if (now.getTime() >= this.startsAt.getTime()) {
      throw new Error('The show has already started');
    }
    // Check every seat before claiming any: all or none.
    const chosen: ShowSeat[] = [];
    let amountPaise = 0;
    for (const seatId of seatIds) {
      const showSeat = this.seats.get(seatId);
      if (showSeat === undefined) {
        throw new RangeError(\`No seat \${seatId}\`);
      }
      if (!showSeat.isFree(now)) {
        throw new Error(\`Seat \${seatId} is not available\`);
      }
      chosen.push(showSeat);
      amountPaise += this.prices[showSeat.getSeat().type];
    }
    const hold = new SeatHold(holdId, this.id, customerId, seatIds, amountPaise, expiresAt);
    for (const showSeat of chosen) {
      showSeat.placeHold(hold, now);
    }
    return hold;
  }

  startPayment(hold: SeatHold, now: Date): void {
    if (hold.isExpired(now)) {
      hold.release();
      this.clearSeats(hold);
      throw new Error(\`Hold \${hold.getId()} has expired\`);
    }
    hold.startPaying();
  }

  paymentFailed(hold: SeatHold): void {
    hold.paymentFailed();
  }

  completeBooking(hold: SeatHold, bookingId: string): Booking {
    // A PAYING hold never expires, so every one of its seats still points at it.
    hold.confirm();
    const booking = new Booking(bookingId, this.id, hold.getCustomerId(), hold.getSeatIds(), hold.getAmountPaise());
    for (const seatId of hold.getSeatIds()) {
      this.seats.get(seatId)?.book(booking, hold);
    }
    return booking;
  }

  release(hold: SeatHold): void {
    hold.release();
    this.clearSeats(hold);
  }

  freeSeatIds(now: Date): string[] {
    return [...this.seats.values()].filter((s) => s.isFree(now)).map((s) => s.getSeat().id);
  }

  private clearSeats(hold: SeatHold): void {
    for (const seatId of hold.getSeatIds()) {
      this.seats.get(seatId)?.clearHold(hold);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'No other thread can slip in between the check and the claim, and every other change to a hold happens under the same lock. **One lock per show, held for microseconds, is all it takes to make double booking impossible inside one program.**',
    },
    {
      kind: 'text',
      text: 'The payment contract from [Abstraction and interfaces](lesson:abstraction-and-interfaces): take an amount in paise and say whether it worked. In the demo it’s a fake card that prints the amount; in production it would wrap a payment gateway.',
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
      text: 'Finally the service that the app calls. Many request threads call it at once, so its maps are `ConcurrentHashMap`s and its ID counters are `AtomicInteger`s, both from [Designing thread-safe classes](lesson:thread-safe-design). Two threads can never corrupt a map or get the same ID.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'BookingService.java',
      caption: 'The entry point: hold, confirm, cancel.',
      code: `import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

public class BookingService {
    private final Clock clock;
    private final Duration holdDuration;
    private final Map<String, Show> shows = new ConcurrentHashMap<>();
    private final Map<String, SeatHold> holds = new ConcurrentHashMap<>();
    private final AtomicInteger nextHoldNumber = new AtomicInteger(1);
    private final AtomicInteger nextBookingNumber = new AtomicInteger(1);

    public BookingService(Clock clock, Duration holdDuration) {
        this.clock = clock;
        this.holdDuration = holdDuration;
    }

    public void addShow(Show show) {
        shows.put(show.getId(), show);
    }

    public SeatHold holdSeats(String customerId, String showId, List<String> seatIds) {
        Show show = findShow(showId);
        Instant now = clock.now();
        String holdId = "H-" + nextHoldNumber.getAndIncrement();
        SeatHold hold = show.hold(holdId, customerId, seatIds, now, now.plus(holdDuration));
        holds.put(holdId, hold);
        return hold;
    }

    public Booking confirm(String holdId, PaymentMethod payment) {
        SeatHold hold = findHold(holdId);
        Show show = findShow(hold.getShowId());
        show.startPayment(hold, clock.now());
        boolean paid;
        try {
            paid = payment.pay(hold.getAmountPaise()); // slow: no lock held here
        } catch (RuntimeException e) {
            show.paymentFailed(hold);
            throw e;
        }
        if (!paid) {
            show.paymentFailed(hold);
            throw new IllegalStateException("Payment declined for " + holdId);
        }
        Booking booking = show.completeBooking(hold, "BK-" + nextBookingNumber.getAndIncrement());
        holds.remove(holdId);
        return booking;
    }

    public void cancelHold(String holdId) {
        SeatHold hold = findHold(holdId);
        findShow(hold.getShowId()).release(hold);
        holds.remove(holdId);
    }

    public List<String> freeSeats(String showId) {
        return findShow(showId).freeSeatIds(clock.now());
    }

    private Show findShow(String showId) {
        Show show = shows.get(showId);
        if (show == null) {
            throw new IllegalArgumentException("No show " + showId);
        }
        return show;
    }

    private SeatHold findHold(String holdId) {
        SeatHold hold = holds.get(holdId);
        if (hold == null) {
            throw new IllegalArgumentException("No open hold " + holdId);
        }
        return hold;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'bookingService.ts',
          code: `class BookingService {
  private readonly clock: Clock;
  private readonly holdMinutes: number;
  private readonly shows = new Map<string, Show>();
  private readonly holds = new Map<string, SeatHold>();
  private nextHoldNumber = 1;
  private nextBookingNumber = 1;

  constructor(clock: Clock, holdMinutes: number) {
    this.clock = clock;
    this.holdMinutes = holdMinutes;
  }

  addShow(show: Show): void {
    this.shows.set(show.getId(), show);
  }

  holdSeats(customerId: string, showId: string, seatIds: readonly string[]): SeatHold {
    const show = this.findShow(showId);
    const now = this.clock.now();
    const holdId = \`H-\${this.nextHoldNumber++}\`;
    const expiresAt = new Date(now.getTime() + this.holdMinutes * 60_000);
    const hold = show.hold(holdId, customerId, seatIds, now, expiresAt);
    this.holds.set(holdId, hold);
    return hold;
  }

  confirm(holdId: string, payment: PaymentMethod): Booking {
    const hold = this.findHold(holdId);
    const show = this.findShow(hold.getShowId());
    show.startPayment(hold, this.clock.now());
    let paid: boolean;
    try {
      paid = payment.pay(hold.getAmountPaise());
    } catch (e) {
      show.paymentFailed(hold);
      throw e;
    }
    if (!paid) {
      show.paymentFailed(hold);
      throw new Error(\`Payment declined for \${holdId}\`);
    }
    const booking = show.completeBooking(hold, \`BK-\${this.nextBookingNumber++}\`);
    this.holds.delete(holdId);
    return booking;
  }

  cancelHold(holdId: string): void {
    const hold = this.findHold(holdId);
    this.findShow(hold.getShowId()).release(hold);
    this.holds.delete(holdId);
  }

  freeSeats(showId: string): string[] {
    return this.findShow(showId).freeSeatIds(this.clock.now());
  }

  private findShow(showId: string): Show {
    const show = this.shows.get(showId);
    if (show === undefined) {
      throw new RangeError(\`No show \${showId}\`);
    }
    return show;
  }

  private findHold(holdId: string): SeatHold {
    const hold = this.holds.get(holdId);
    if (hold === undefined) {
      throw new RangeError(\`No open hold \${holdId}\`);
    }
    return hold;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice how `confirm` follows the payment flow: lock, pay with no lock, lock again. If the payment call throws or returns `false`, the hold goes back to ACTIVE, so a declined card never leaves seats stuck in PAYING.',
    },
    {
      kind: 'text',
      text: 'Time to run one Friday evening. Screen 1 has three rows of four seats, and row C is premium: ₹400 a seat, against ₹250 for the rest. Hold IDs are never reused, so a refused attempt leaves a gap in the numbers.\n\nThe last part is a real race. Eight threads wait at a `CountDownLatch`, a gate that opens for all of them at once when `countDown` is called. Then all eight try to hold seat A3. The TypeScript tab runs the eight attempts as async tasks, which take turns on JavaScript’s single thread.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'One evening of ticket sales, with the printed output.',
      code: `import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-06T18:00:00Z"));
        Screen screen = new Screen("Screen 1", 3, 4, 1); // rows A and B regular, row C premium
        Cinema cinema = new Cinema("Galaxy Multiplex", "Pune", List.of(screen));
        Movie movie = new Movie("MOV-1", "The Long Night", 125);
        Show show = new Show("S-1", movie, cinema.screens().get(0), Instant.parse("2026-03-06T19:30:00Z"),
                Map.of(SeatType.REGULAR, 25000L, SeatType.PREMIUM, 40000L));
        BookingService service = new BookingService(clock, Duration.ofMinutes(10));
        service.addShow(show);

        PaymentMethod card = amountPaise -> {
            System.out.println("Card charged " + rupees(amountPaise));
            return true;
        };
        PaymentMethod declinedCard = amountPaise -> false;

        System.out.println("-- " + time(clock.now()));
        SeatHold asha = hold(service, "Asha", List.of("C2", "C3"));
        hold(service, "Ravi", List.of("C3", "C4"));
        SeatHold ravi = hold(service, "Ravi", List.of("C4"));

        clock.advanceMinutes(4);
        System.out.println("-- " + time(clock.now()));
        confirm(service, "Asha", asha, card);

        clock.advanceMinutes(8);
        System.out.println("-- " + time(clock.now()));
        confirm(service, "Ravi", ravi, card);
        SeatHold meera = hold(service, "Meera", List.of("C4"));
        confirm(service, "Meera", meera, declinedCard);
        confirm(service, "Meera", meera, card);

        // Eight customers try to hold seat A3 at the same moment, on eight threads.
        AtomicInteger winners = new AtomicInteger();
        CountDownLatch gate = new CountDownLatch(1);
        List<Thread> threads = new ArrayList<>();
        for (int i = 1; i <= 8; i++) {
            String customer = "fan-" + i;
            Thread thread = new Thread(() -> {
                try {
                    gate.await();
                    service.holdSeats(customer, "S-1", List.of("A3"));
                    winners.incrementAndGet();
                } catch (IllegalStateException e) {
                    // Seat taken: expected for all but one thread.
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
        System.out.println("Seat A3 held by " + winners.get() + " of 8 customers");
        System.out.println("Free seats: " + String.join(" ", service.freeSeats("S-1")));
    }

    private static String time(Instant instant) {
        return LocalTime.ofInstant(instant, ZoneOffset.UTC).toString();
    }

    private static String rupees(long paise) {
        return paise % 100 == 0 ? "₹" + paise / 100 : String.format("₹%d.%02d", paise / 100, paise % 100);
    }

    private static SeatHold hold(BookingService service, String customer, List<String> seatIds) {
        try {
            SeatHold hold = service.holdSeats(customer, "S-1", seatIds);
            System.out.println(hold.getId() + ": " + String.join(", ", seatIds) + " held for " + customer
                    + " until " + time(hold.getExpiresAt()) + ", " + rupees(hold.getAmountPaise()));
            return hold;
        } catch (IllegalStateException e) {
            System.out.println(customer + " refused: " + e.getMessage());
            return null;
        }
    }

    private static void confirm(BookingService service, String customer, SeatHold hold, PaymentMethod payment) {
        try {
            Booking booking = service.confirm(hold.getId(), payment);
            System.out.println(booking.id() + ": " + String.join(", ", booking.seatIds()) + " booked for " + customer);
        } catch (IllegalStateException e) {
            System.out.println(customer + " refused: " + e.getMessage());
        }
    }
}

// -- 18:00
// H-1: C2, C3 held for Asha until 18:10, ₹800
// Ravi refused: Seat C3 is not available
// H-3: C4 held for Ravi until 18:10, ₹400
// -- 18:04
// Card charged ₹800
// BK-1: C2, C3 booked for Asha
// -- 18:12
// Ravi refused: Hold H-3 has expired
// H-4: C4 held for Meera until 18:22, ₹400
// Meera refused: Payment declined for H-4
// Card charged ₹400
// BK-2: C4 booked for Meera
// Seat A3 held by 1 of 8 customers
// Free seats: A1 A2 A4 B1 B2 B3 B4 C1`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function time(date: Date): string {
  return date.toISOString().slice(11, 16);
}

function rupees(paise: number): string {
  return paise % 100 === 0 ? \`₹\${paise / 100}\` : \`₹\${(paise / 100).toFixed(2)}\`;
}

function hold(service: BookingService, customer: string, seatIds: string[]): SeatHold | null {
  try {
    const h = service.holdSeats(customer, 'S-1', seatIds);
    console.log(\`\${h.getId()}: \${seatIds.join(', ')} held for \${customer} until \${time(h.getExpiresAt())}, \${rupees(h.getAmountPaise())}\`);
    return h;
  } catch (e) {
    if (e instanceof Error) console.log(\`\${customer} refused: \${e.message}\`);
    return null;
  }
}

function confirm(service: BookingService, customer: string, h: SeatHold | null, payment: PaymentMethod): void {
  if (h === null) return;
  try {
    const booking = service.confirm(h.getId(), payment);
    console.log(\`\${booking.id}: \${booking.seatIds.join(', ')} booked for \${customer}\`);
  } catch (e) {
    if (e instanceof Error) console.log(\`\${customer} refused: \${e.message}\`);
  }
}

const clock = new ManualClock(new Date('2026-03-06T18:00:00Z'));
const screen = new Screen('Screen 1', 3, 4, 1); // rows A and B regular, row C premium
const cinema = new Cinema('Galaxy Multiplex', 'Pune', [screen]);
const movie = new Movie('MOV-1', 'The Long Night', 125);
const show = new Show('S-1', movie, cinema.screens[0], new Date('2026-03-06T19:30:00Z'), { REGULAR: 25000, PREMIUM: 40000 });
const service = new BookingService(clock, 10);
service.addShow(show);

const card: PaymentMethod = {
  pay(amountPaise: number): boolean {
    console.log(\`Card charged \${rupees(amountPaise)}\`);
    return true;
  },
};
const declinedCard: PaymentMethod = { pay: () => false };

console.log(\`-- \${time(clock.now())}\`);
const asha = hold(service, 'Asha', ['C2', 'C3']);
hold(service, 'Ravi', ['C3', 'C4']);
const ravi = hold(service, 'Ravi', ['C4']);

clock.advanceMinutes(4);
console.log(\`-- \${time(clock.now())}\`);
confirm(service, 'Asha', asha, card);

clock.advanceMinutes(8);
console.log(\`-- \${time(clock.now())}\`);
confirm(service, 'Ravi', ravi, card);
const meera = hold(service, 'Meera', ['C4']);
confirm(service, 'Meera', meera, declinedCard);
confirm(service, 'Meera', meera, card);

// Eight customers try to hold seat A3 at once, as async tasks.
const attempts = Array.from({ length: 8 }, async (_, i) => {
  await Promise.resolve();
  try {
    service.holdSeats(\`fan-\${i + 1}\`, 'S-1', ['A3']);
    return true;
  } catch {
    return false;
  }
});
void Promise.all(attempts).then((results) => {
  const winners = results.filter((won) => won).length;
  console.log(\`Seat A3 held by \${winners} of 8 customers\`);
  console.log(\`Free seats: \${service.freeSeats('S-1').join(' ')}\`);
});

// -- 18:00
// H-1: C2, C3 held for Asha until 18:10, ₹800
// Ravi refused: Seat C3 is not available
// H-3: C4 held for Ravi until 18:10, ₹400
// -- 18:04
// Card charged ₹800
// BK-1: C2, C3 booked for Asha
// -- 18:12
// Ravi refused: Hold H-3 has expired
// H-4: C4 held for Meera until 18:22, ₹400
// Meera refused: Payment declined for H-4
// Card charged ₹400
// BK-2: C4 booked for Meera
// Seat A3 held by 1 of 8 customers
// Free seats: A1 A2 A4 B1 B2 B3 B4 C1`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Follow seat C4. Ravi held it at 18:00 but tried to pay at 18:12, two minutes late, so his hold was released before any money moved. Meera then held the same seat. Her first card was declined, the hold went back to ACTIVE, and her second card worked.\n\nOf the eight threads that grabbed A3 at once, exactly one got it. Run the Java version as often as you like: the winner changes, but the count is always 1.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Try it yourself',
      text: 'Delete the word `synchronized` from `Show.hold` and run the race again. When we ran it 40 times on one machine, 37 runs printed 1 and the other 3 printed 2 or 3: one seat, held by several customers. Most runs look fine, which is exactly why this bug escapes testing. The race-condition lab in [Concurrency basics](lesson:concurrency-basics) lets you step through the same bug one operation at a time.',
    },
    { kind: 'heading', text: 'With several servers: stop it in the database' },
    {
      kind: 'text',
      text: 'The `synchronized` lock lives inside one Java process. A big multiplex chain runs its booking service on many servers, so Asha’s and Ravi’s requests may land on different machines, each with its own `Show` objects. A lock on server A means nothing to server B.\n\nWhat every server shares is the database, so the database must make double booking impossible. Picture a table `show_seat` with one row per seat per show, keyed by `show_id` and `seat_id`, with columns `status`, `hold_id`, `held_until` and `version`. There are three standard tools, and real systems often combine them. The examples use PostgreSQL at its default isolation level, read committed; [Transactions and ACID](lesson:system-design/transactions-and-acid) explains isolation levels.',
    },
    {
      kind: 'text',
      text: '**1. Pessimistic: lock the row while you decide.** Inside a transaction, `SELECT ... FOR UPDATE` reads the rows and locks them. In the PostgreSQL manual’s words, this "prevents them from being locked, modified or deleted by other transactions until the current transaction ends." A second transaction that asks for the same lock waits.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two servers, one seat: SELECT ... FOR UPDATE',
        width: 800,
        height: 380,
        nodes: [dA, dB, dDb],
        edges: [
          { id: 'a-db', from: 'a', to: 'db' },
          { id: 'b-db', from: 'b', to: 'db' },
        ],
        steps: [
          {
            title: 'Server A locks the row',
            caption: 'Server A starts a transaction and reads seat C3 with `FOR UPDATE`. The seat is free, and the row is now locked for A.',
            focus: ['a', 'db'],
            activeEdges: ['a-db'],
            nodeState: { db: { tone: 'busy', badge: 'C3 locked by A' } },
            packets: [
              { path: ['a', 'db'], label: 'FOR UPDATE' },
              { path: ['db', 'a'], label: 'AVAILABLE', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Server A', content: "BEGIN;\nSELECT status, held_until FROM show_seat\nWHERE show_id = 7 AND seat_id = 'C3'\nFOR UPDATE;\n-- AVAILABLE (row now locked by A)" }],
          },
          {
            title: 'Server B has to wait',
            caption: 'Server B runs the same query for Ravi. The row is locked, so the query doesn’t return. B waits.',
            focus: ['b', 'db'],
            activeEdges: ['b-db'],
            nodeState: { db: { tone: 'busy', badge: 'C3 locked by A' }, b: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['b', 'db'], label: 'FOR UPDATE' }],
            inspect: [{ label: 'Server B', content: "BEGIN;\nSELECT status, held_until FROM show_seat\nWHERE show_id = 7 AND seat_id = 'C3'\nFOR UPDATE;\n-- (blocked: A holds the row lock)" }],
          },
          {
            title: 'Server A claims the seat and commits',
            caption: 'A writes the hold and commits. Committing ends the transaction, which releases the lock.',
            focus: ['a', 'db'],
            activeEdges: ['a-db'],
            nodeState: { b: { tone: 'warn', badge: 'waiting' } },
            packets: [
              { path: ['a', 'db'], label: 'UPDATE, COMMIT' },
              { path: ['db', 'a'], label: 'COMMIT', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Server A', content: "UPDATE show_seat\nSET status = 'HELD', hold_id = 'H-1',\n    held_until = '2026-03-06 18:10:00+00'\nWHERE show_id = 7 AND seat_id = 'C3';\nCOMMIT; -- lock released" }],
          },
          {
            title: 'Server B gets the new row',
            caption: 'B’s query now finishes and returns the row as A left it: held until 18:10.',
            focus: ['b', 'db'],
            activeEdges: ['b-db'],
            nodeState: { db: { tone: 'busy', badge: 'C3 locked by B' } },
            packets: [{ path: ['db', 'b'], label: 'HELD until 18:10', tone: 'response' }],
          },
          {
            title: 'Server B gives up',
            caption: 'In its own code, B sees a hold that has not expired. It rolls back, which releases its lock, and tells Ravi the seat is taken.',
            focus: ['b', 'db'],
            activeEdges: ['b-db'],
            nodeState: { b: { tone: 'error', badge: 'seat taken' } },
            packets: [{ path: ['b', 'db'], label: 'ROLLBACK', tone: 'error' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'This is the database version of `synchronized`, with the same rule: keep the transaction short, and never hold row locks while waiting for a payment. Locking several seats hides one more trap, in the question at the end of this section.',
    },
    {
      kind: 'text',
      text: '**2. Optimistic: write only if nothing changed.** Read the row without a lock and remember its `version`. Then update it only if the version is still the one you read, adding one to it. If someone changed the row in between, the condition no longer matches, and the database reports that zero rows changed. Here’s the same race, statement by statement.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Servers A and B race for C3 with a version check.',
      code: `-- Servers A and B both read seat C3. Neither takes a lock.
SELECT status, version FROM show_seat
WHERE show_id = 7 AND seat_id = 'C3';
-- both see: AVAILABLE, version 4

-- Server A writes first, only if the version is still 4.
UPDATE show_seat
SET status = 'HELD', hold_id = 'H-1',
    held_until = '2026-03-06 18:10:00+00', version = 5
WHERE show_id = 7 AND seat_id = 'C3' AND version = 4;
-- UPDATE 1: one row changed, so A won

-- Server B sends the same update a moment later.
UPDATE show_seat
SET status = 'HELD', hold_id = 'H-2',
    held_until = '2026-03-06 18:10:00+00', version = 5
WHERE show_id = 7 AND seat_id = 'C3' AND version = 4;
-- UPDATE 0: the version is 5 now, so B lost`,
    },
    {
      kind: 'text',
      text: 'Zero rows means someone got there first, so B tells Ravi the seat is taken. What if A hadn’t committed yet when B’s update arrived? At read committed, B waits for A to commit or roll back. Then, in the PostgreSQL manual’s words: "The search condition of the command (the `WHERE` clause) is re-evaluated to see if the updated version of the row still matches the search condition."\n\nA close cousin skips the version number and puts the rule itself in the condition, `WHERE status = \'AVAILABLE\' OR (status = \'HELD\' AND held_until < now())`. Either way, the check and the write are one statement, so nothing can slip in between.',
    },
    {
      kind: 'text',
      text: '**3. A unique constraint: the last line of defense.** A unique constraint makes the database refuse a second row with the same values in some columns. In the PostgreSQL manual’s words, unique constraints ensure "that the data contained in a column, or a group of columns, is unique among all the rows in the table." Store each sold seat as a row in a table `booking_seat`, unique on `(show_id, seat_id)`.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Sold seats, one row each. The database refuses a second sale.',
      code: `CREATE TABLE booking_seat (
    booking_id text    NOT NULL,
    show_id    integer NOT NULL,
    seat_id    text    NOT NULL,
    CONSTRAINT one_sale_per_seat UNIQUE (show_id, seat_id)
);

INSERT INTO booking_seat VALUES ('BK-1', 7, 'C3');
-- INSERT 0 1
INSERT INTO booking_seat VALUES ('BK-2', 7, 'C3');
-- ERROR:  duplicate key value violates unique constraint "one_sale_per_seat"
-- DETAIL:  Key (show_id, seat_id)=(7, C3) already exists.`,
    },
    {
      kind: 'text',
      text: 'The second insert fails however the application code behaved. If two transactions insert the same seat at once, the second waits to see whether the first commits, and fails if it does. The constraint can’t express "unless the hold has expired", so it guards final bookings, not holds. That makes it the ideal safety net: **even a bug in the locking code can’t sell one seat twice.**',
    },
    {
      kind: 'table',
      caption: 'Three ways to prevent double booking in the database.',
      columns: ['Technique', 'How it works', 'Good when', 'Cost'],
      rows: [
        ['`SELECT ... FOR UPDATE` (pessimistic)', 'Lock the rows, check in code, write, commit', 'Conflicts are common, as for the best seats at a premiere', 'Others wait; lock rows in a fixed order; never hold locks across slow work'],
        ['Version check (optimistic)', 'Update only if the version is unchanged; 0 rows means you lost', 'Conflicts are rare, or the read and the write are far apart', 'The losing request must re-read and retry or give up'],
        ['Unique constraint', 'The database refuses a duplicate `(show_id, seat_id)`', 'Always, as a final guard on sold seats', 'Can’t express expiry; the app must turn the error into a friendly message'],
      ],
    },
    {
      kind: 'think',
      question: 'Two customers each try to hold seats C3 and C4 with `SELECT ... FOR UPDATE`. One locks C3 first, then C4. The other locks C4 first, then C3. What can happen, and what’s the fix?',
      answer: 'A deadlock. The first holds C3 and waits for C4; the second holds C4 and waits for C3. PostgreSQL detects the cycle and aborts one of them, so that request fails and must be retried. The manual’s advice: "The best defense against deadlocks is generally to avoid them by being certain that all applications using a database acquire locks on multiple objects in a consistent order." Sort the seat IDs and lock in that order in every code path, and no cycle can form. The same rule applies to Java locks ([Locks, semaphores and deadlocks](lesson:locks-and-synchronization)).',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      caption: 'The main decisions, the pattern or principle behind each, and why.',
      columns: ['Decision', 'Pattern or principle', 'Why'],
      rows: [
        ['`Seat` separate from `ShowSeat`', '[Entities and value objects](lesson:entities-and-value-objects)', 'A chair exists for years; whether it’s sold is a fact about one show.'],
        ['All seat changes go through `Show`', '[Encapsulation](lesson:encapsulation)', 'One object owns the state, so one lock per show protects it, and different shows never wait for each other.'],
        ['Holds as objects with states', 'State machine ([State diagrams](lesson:state-diagrams))', 'Expiry, payment and cancellation rules live in four small transition methods, not scattered `if` checks.'],
        ['Lazy expiry with `blocks(now)`', 'Compute instead of schedule', 'No timer thread, and the answer is correct at the moment it’s asked.'],
        ['Payment outside the lock, protected by PAYING', '[Concurrency basics](lesson:concurrency-basics)', 'Locks last microseconds, yet a payment in progress can’t lose its seats.'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** One `synchronized` method on `BookingService` is correct, but every show would then wait for every other show. A timer that frees seats at each `expiresAt` also works, but it adds a thread, and the seats are free only once it has run. Lazy expiry is simpler and exact; a cleanup job is still useful, but only to remove old hold objects from memory.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'list',
      items: [
        '**Same seat twice in one request:** refused; a hold must name different seats.',
        '**Pressing "Pay" twice:** the second `startPayment` finds the hold in PAYING, not ACTIVE, and throws, so nobody is charged twice for one hold.',
        '**A payment call that never returns:** the hold would stay PAYING forever. Real payment calls have a timeout, so the call throws and the hold goes back to ACTIVE; see [Timeouts, retries and backoff](lesson:system-design/timeouts-retries-and-backoff).',
        '**Old holds pile up in memory:** expired ACTIVE holds stay in the service’s map until someone touches them. A cleanup job every few minutes can remove them.',
        '**Memory visibility:** `freeSeatIds` is `synchronized` even though it only reads, because taking the same lock is what guarantees a reader sees the latest writes ([Concurrency basics](lesson:concurrency-basics)).',
      ],
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'table',
      caption: 'Likely follow-up requirements and where each one plugs in.',
      columns: ['New requirement', 'Change'],
      rows: [
        ['Cancel a paid booking and refund', 'A `cancelBooking` on `Show` that clears the seats’ booking, plus a refund call. The booking gets a status, or a separate `Cancellation` record is stored.'],
        ['Discounts and dynamic pricing', 'Move the price lookup in `Show.hold` behind a `PricingStrategy`. See [Strategy](lesson:strategy).'],
        ['Find shows by city, movie and date', 'A search service over cinemas and shows. Shows on one screen must not overlap: the interval check from [Meeting room scheduler](lesson:project-meeting-room-scheduler).'],
        ['Email tickets after payment', 'Publish a "booking confirmed" event and let a notifier react. See [Observer](lesson:observer) and [Notification system](lesson:project-notification-system).'],
      ],
    },
  ],
  takeaways: [
    'A seat is a physical chair; whether it’s sold belongs to a show. Keep per-show seat state in its own object.',
    'Hold seats for a few minutes while the customer pays, and let holds expire lazily by checking the time on every read.',
    'Make check-and-claim one atomic step: a lock per show in one process, the database across servers.',
    'Never hold a lock during payment. A PAYING state protects the seats while the slow call runs.',
    'In the database, use `SELECT ... FOR UPDATE` or a version check to claim seats, and a unique constraint on `(show_id, seat_id)` as the final guard.',
  ],
  explainIt:
    'I’d separate the physical layout (cinema, screen, seat) from shows, and keep per-show seat state in a `ShowSeat`. A customer first gets a `SeatHold` on some seats, all or none, that expires after ten minutes; expiry is lazy, checked against the clock on every read. Every change to seat state goes through `Show`, whose methods are synchronized, so check-and-claim is atomic per show. Confirming moves the hold to PAYING, charges the card outside the lock, then books the seats. With several servers, the database decides, with `SELECT ... FOR UPDATE` in a fixed lock order or an optimistic version check. A unique constraint on show and seat for sold seats is the final guard.',
  references: [
    {
      title: 'Explicit Locking',
      url: 'https://www.postgresql.org/docs/current/explicit-locking.html',
      source: 'PostgreSQL documentation',
      note: 'Row-level locks such as FOR UPDATE, and how PostgreSQL detects and avoids deadlocks.',
    },
    {
      title: 'Transaction Isolation',
      url: 'https://www.postgresql.org/docs/current/transaction-iso.html',
      source: 'PostgreSQL documentation',
      note: 'What read committed guarantees, including how a waiting UPDATE re-checks its WHERE clause.',
    },
    {
      title: 'Constraints',
      url: 'https://www.postgresql.org/docs/current/ddl-constraints.html',
      source: 'PostgreSQL documentation',
      note: 'Unique constraints on one column or a group of columns, with examples.',
    },
    {
      title: 'Index Uniqueness Checks',
      url: 'https://www.postgresql.org/docs/current/index-unique-checks.html',
      source: 'PostgreSQL documentation',
      note: 'Why a second insert of the same key waits for the first transaction to commit or roll back. Internals-level.',
    },
    {
      title: 'Optimistic Offline Lock',
      url: 'https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html',
      source: 'Martin Fowler, Patterns of Enterprise Application Architecture',
      note: 'The catalog entry for detecting conflicts at write time instead of locking up front.',
    },
    {
      title: 'Pessimistic Offline Lock',
      url: 'https://martinfowler.com/eaaCatalog/pessimisticOfflineLock.html',
      source: 'Martin Fowler, Patterns of Enterprise Application Architecture',
      note: 'The opposite approach: let only one business transaction at a time work on the data.',
    },
  ],
});
