import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: compartments and parcels ---------- */

const cCompartment: DiagramNode = {
  id: 'compartment',
  label: 'Compartment',
  kind: 'class',
  x: 170,
  y: 110,
  members: [
    '- id: String',
    '- size: Size',
    '- parcel: Parcel',
    '- outOfService: boolean',
    '---',
    '+ isFreeFor(s: Size): boolean',
    '+ store(p: Parcel): void',
    '+ empty(): Parcel',
    '+ markOutOfService(): void',
  ],
  info: '**Compartment**: one box with one door, such as `S1`. It holds at most one parcel and refuses a second one.',
};

const cSize: DiagramNode = {
  id: 'size',
  label: 'Size',
  kind: 'class',
  stereotype: 'enum',
  x: 500,
  y: 85,
  hidden: true,
  members: ['SMALL', 'MEDIUM', 'LARGE', '---', '+ fits(p: Size): boolean'],
  info: '**Size**: small, medium or large, in that order. A compartment fits a parcel of its own size or smaller.',
};

const cParcel: DiagramNode = {
  id: 'parcel',
  label: 'Parcel',
  kind: 'class',
  x: 150,
  y: 420,
  hidden: true,
  members: ['- id: String', '- size: Size', '- phone: String', '- status: ParcelStatus', '---', '+ moveTo(next: ParcelStatus): void', '+ isWaitingForCourier(): boolean'],
  info: '**Parcel**: one delivery or one return, with its size, the customer’s phone number and where it is in its life.',
};

const cStatus: DiagramNode = {
  id: 'status',
  label: 'ParcelStatus',
  kind: 'class',
  stereotype: 'enum',
  x: 390,
  y: 360,
  hidden: true,
  members: ['CREATED', 'IN_LOCKER', 'PICKED_UP', 'EXPIRED', 'RETURN_DROPPED', 'SENT_BACK'],
  info: '**ParcelStatus**: the six places a parcel can be. The state diagram below shows which moves between them are allowed.',
};

const cPicker: DiagramNode = {
  id: 'picker',
  label: 'CompartmentPicker',
  kind: 'class',
  stereotype: 'interface',
  x: 630,
  y: 255,
  hidden: true,
  members: ['+ pick(all, size): Optional<Compartment>'],
  info: '**CompartmentPicker**: the rule for choosing a compartment, behind one method. The station never knows which rule it is using.',
};

const cSmallest: DiagramNode = {
  id: 'smallest',
  label: 'SmallestFitPicker',
  kind: 'class',
  x: 630,
  y: 380,
  hidden: true,
  members: ['+ pick(all, size): Optional<Compartment>'],
  info: '**SmallestFitPicker**: picks the smallest free compartment that fits, so large boxes stay free for large parcels.',
};

/* ---------- Diagram 2: the station and the outside world ---------- */

const sStation: DiagramNode = {
  id: 'station',
  label: 'LockerStation',
  kind: 'class',
  x: 290,
  y: 150,
  members: [
    '- compartments: List<Compartment>',
    '- pickupCodes: Map<String, PickupCode>',
    '- returnCodes: Map<String, Parcel>',
    '---',
    '+ deposit(p: Parcel): String',
    '+ pickUp(code: String): String',
    '+ registerReturn(p: Parcel): String',
    '+ dropReturn(code: String): String',
    '+ expireOverdue(): List<Parcel>',
    '+ collectForCourier(): List<Parcel>',
  ],
  info: '**LockerStation** is one bank of lockers, such as the one at Koramangala Metro. Couriers, customers and the hourly job all call it.',
};

const sCompartment: DiagramNode = {
  id: 'compartment',
  label: 'Compartment',
  kind: 'class',
  x: 80,
  y: 420,
  hidden: true,
  members: ['- id: String', '- size: Size'],
  info: '**Compartment**, drawn small here. The first diagram shows it in full.',
};

const sCode: DiagramNode = {
  id: 'code',
  label: 'PickupCode',
  kind: 'class',
  stereotype: 'record',
  x: 290,
  y: 420,
  hidden: true,
  members: ['- value: String', '- parcel: Parcel', '- compartment: Compartment', '- expiresAt: LocalDateTime', '---', '+ isExpired(now): boolean'],
  info: '**PickupCode**: one active code, the parcel and compartment it opens, and when it stops working.',
};

const iface = (id: string, label: string, y: number, member: string, info: string): DiagramNode => ({
  id,
  label,
  kind: 'class',
  stereotype: 'interface',
  x: 650,
  y,
  hidden: true,
  members: [member],
  info,
});

const sDoors = iface('doors', 'LockerDoors', 50, '+ open(id: String): boolean', '**LockerDoors**: the hardware. `open` asks one door’s lock to release and reports whether the door really opened.');
const sCodes = iface('codes', 'CodeGenerator', 160, '+ next(): String', '**CodeGenerator**: makes a new 6-digit code. In production it uses a secure random number generator; the demo uses a fixed list.');
const sNotifier = iface('notifier', 'Notifier', 270, '+ send(to, text): void', '**Notifier**: sends an SMS to a customer or a message to the maintenance team.');
const sClock = iface('clock', 'Clock', 380, '+ now(): LocalDateTime', '**Clock**: tells the station the current date and time, so expiry can be tested on exact times.');

/* ---------- Diagram 3: the life of a parcel ---------- */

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

const stInit = state('init', '●', 50, 210, 64, 'The **initial pseudostate**: a parcel starts here when the shop or courier creates it.', false);
const stCreated = state('created', 'CREATED', 190, 210, 130, '**CREATED**: the parcel exists, but it isn’t in a locker yet.');
const stInLocker = state('inlocker', 'IN_LOCKER', 420, 60, 140, '**IN_LOCKER**: a courier put it in a compartment, and the customer has a pickup code.');
const stPicked = state('picked', 'PICKED_UP', 670, 60, 140, '**PICKED_UP**: the customer opened the door with the code. The end of a happy delivery.');
const stExpired = state('expired', 'EXPIRED', 420, 210, 130, '**EXPIRED**: nobody came within 72 hours. The code no longer works, and the parcel waits for a courier.');
const stDropped = state('dropped', 'RETURN_DROPPED', 420, 360, 160, '**RETURN_DROPPED**: a customer dropped a return in a compartment. It waits for a courier.');
const stSent = state('sent', 'SENT_BACK', 670, 285, 140, '**SENT_BACK**: a courier took it out to send it back to the shop.');

/* ---------- Diagrams 4 to 6: objects at run time ---------- */

const rStation: DiagramNode = {
  id: 'station',
  label: 'station: LockerStation',
  kind: 'object',
  x: 340,
  y: 230,
  w: 220,
  info: 'The locker station at Koramangala Metro, with compartments S1, S2 (small), M1 (medium) and L1 (large).',
};

const rCourier: DiagramNode = {
  id: 'caller',
  label: 'Your code',
  sublabel: 'courier’s scanner',
  kind: 'generic',
  x: 90,
  y: 230,
  w: 160,
  info: 'The code behind the courier’s screen on the locker. Joseph scans a parcel, and this code calls the station.',
};

const rPicker: DiagramNode = {
  id: 'picker',
  label: 'picker: SmallestFitPicker',
  kind: 'object',
  x: 650,
  y: 50,
  w: 250,
  info: 'The compartment rule this station uses: the smallest free compartment that fits.',
};

const rDoors: DiagramNode = {
  id: 'doors',
  label: 'doors: LockerDoors',
  kind: 'object',
  x: 650,
  y: 160,
  w: 220,
  info: 'The door controller. In the demo it’s a fake that can be told to jam a door, the way a real lock sometimes sticks.',
};

const rCodes: DiagramNode = {
  id: 'codes',
  label: 'codes: CodeGenerator',
  kind: 'object',
  x: 650,
  y: 270,
  w: 220,
  info: 'Makes the 6-digit pickup codes.',
};

const rSms: DiagramNode = {
  id: 'sms',
  label: 'sms: Notifier',
  kind: 'object',
  x: 650,
  y: 380,
  w: 200,
  info: 'Sends text messages: pickup codes to customers, and alerts to the maintenance team.',
};

const kKeypad: DiagramNode = {
  ...rCourier,
  sublabel: 'locker keypad',
  info: 'The code behind the keypad on the locker. A customer types a 6-digit code, and this code calls the station.',
};

const kDoors: DiagramNode = { ...rDoors, x: 650, y: 120 };
const kSms: DiagramNode = { ...rSms, x: 650, y: 340 };

const eCaller: DiagramNode = {
  ...rCourier,
  sublabel: 'keypad, jobs',
  info: 'Everything outside the station that calls it: the keypad, the hourly expiry job and the courier’s screen.',
};

/* ---------- Diagram 7: two couriers at once ---------- */

const dT1: DiagramNode = {
  id: 't1',
  label: 'Joseph: thread',
  kind: 'worker',
  x: 120,
  y: 110,
  w: 170,
  info: 'The thread handling Joseph’s scan of small parcel P-105 at one screen of the station.',
};

const dT2: DiagramNode = {
  id: 't2',
  label: 'Imran: thread',
  kind: 'worker',
  x: 120,
  y: 330,
  w: 170,
  info: 'The thread handling Imran’s scan of small parcel P-106 at a second screen, at the same moment.',
};

const dS2: DiagramNode = {
  id: 's2',
  label: 's2: Compartment',
  kind: 'object',
  x: 580,
  y: 110,
  w: 200,
  info: 'Compartment S2, the last free small one. S1 already holds a parcel.',
};

const dM1: DiagramNode = {
  id: 'm1',
  label: 'm1: Compartment',
  kind: 'object',
  x: 580,
  y: 330,
  w: 200,
  info: 'Compartment M1, a free medium one. A small parcel fits in it too.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Meera works in Bengaluru from 9 to 7. Every parcel she orders arrives at 2 pm, when nobody is home, and the courier goes away again. This time she picks a different address at checkout: the parcel lockers at Koramangala Metro, on her way home.\n\nAt 9 am Joseph, the courier, scans her parcel at the locker. A small door pops open, he puts the parcel in, and he shuts it. Meera’s phone buzzes with a 6-digit code. At 6:45 pm she types it on the keypad, the same door opens, and she walks home with her parcel.\n\nIt looks simple. But which door should open for Joseph? What if a door is stuck? What if Meera never comes? Let’s design it.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The security desk at your apartment gate',
      text: 'Before lockers, the guard at the gate did this job. A courier hands over a box. The guard finds the smallest gap on his shelves that fits it, writes the parcel and the shelf in his register, and the society app sends you a code. When you come down and tell him the code, he hands you the box, and only then strikes out the register line. A box nobody claims for days goes back with the next courier.\n\nA parcel locker is that guard, turned into code. The table shows which part of the desk became which class.',
    },
    {
      kind: 'table',
      caption: 'The security desk, mapped to the design.',
      columns: ['At the security desk', 'In the design'],
      rows: [
        ['The desk at the gate', '`LockerStation`'],
        ['Small shelves, big shelves and the floor', '`Compartment`s with a `Size`'],
        ['"Use the smallest gap that fits"', '`SmallestFitPicker`'],
        ['A register line: parcel, shelf and code', '`PickupCode`'],
        ['Striking out the line once the box is in your hands', 'Using up the code only after the door opens'],
        ['Unclaimed boxes going back with the courier', '`expireOverdue` and `collectForCourier`'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Locker station', meaning: 'One bank of lockers in one place, such as a metro station or an apartment lobby.' },
        { term: 'Compartment', meaning: 'One box in the station, with its own door and a size: small, medium or large.' },
        { term: 'Pickup code', meaning: 'A 6-digit number sent only to the customer. It opens one compartment, once, until it expires.' },
        { term: 'Drop-off code', meaning: 'A code for sending a return: typed at the station, it opens a free compartment for the customer’s parcel.' },
        { term: 'Out of service', meaning: 'A compartment the station won’t use for new parcels, for example because its door didn’t open.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'text',
      text: 'An interviewer usually says "design a parcel locker" and waits. These are the questions that turn it into rules.',
    },
    {
      kind: 'table',
      caption: 'Clarifying questions and the answers this project designs for.',
      columns: ['Question', 'Answer for this project'],
      rows: [
        ['What sizes are there?', 'Small, medium and large compartments. The courier’s scanner gives each parcel a size.'],
        ['Which compartment does a parcel get?', 'The smallest free one that fits. A small parcel may use a medium one if no small one is free.'],
        ['Who sees the code?', 'Only the customer, by SMS. The courier sees only the compartment number.'],
        ['How long does a code work?', '72 hours from when the parcel goes in, and only once.'],
        ['What if nobody collects it?', 'The code expires, the customer gets an SMS, and the next courier takes the parcel back to the sender.'],
        ['Can customers send returns?', 'Yes. The shop registers the return, the customer gets a drop-off code, and any free compartment that fits opens for it.'],
        ['What if a door doesn’t open?', 'Take that compartment out of service and tell maintenance. For a courier, try the next compartment. For a customer, keep the code working.'],
        ['Two couriers at once?', 'Two screens can work at the same time, but two parcels must never get the same compartment.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** compartments by size, choosing the smallest fit, deposit, pickup codes that work once and expire, returns, expiry, the courier’s collection run, doors that fail, two couriers at once.',
        '**Out of scope:** payment for cash-on-delivery, many stations and routing between them, the courier’s route, door sensors that check a parcel is inside, and a database. The extensions section shows where some plug in.',
      ],
    },
    {
      kind: 'text',
      text: 'One rule matters more than the others: **a code is used up only when the door has really opened.**',
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'text',
      text: 'The nouns are station, compartment, size, parcel, code, door, SMS and time. Station, compartment and parcel become classes. Size and the parcel’s status are fixed lists, so they become enums. The door, the SMS service, the code maker and the clock are all things outside our code. Each becomes an interface, so the demo can use fakes and a test can jam a door on purpose.',
    },
    {
      kind: 'table',
      caption: 'Each class and what it is responsible for.',
      columns: ['Class', 'Responsibility'],
      rows: [
        ['`Size` (enum)', 'SMALL, MEDIUM, LARGE, and whether one size fits in another.'],
        ['`Compartment`', 'One box: its size, the parcel inside, whether it’s out of service. Refuses a second parcel.'],
        ['`Parcel`, `ParcelStatus`', 'One delivery or return and where it is in its life. Refuses moves the state diagram doesn’t allow.'],
        ['`CompartmentPicker`', 'The rule for choosing a compartment. `SmallestFitPicker` is the one used here.'],
        ['`PickupCode` (record)', 'An active code, its parcel and compartment, and when it expires.'],
        ['`LockerDoors`, `Notifier`, `CodeGenerator`, `Clock`', 'The hardware, SMS, code making and time, each behind an interface.'],
        ['`LockerStation`', 'The entry point: deposit, pickup, returns, expiry and the courier’s collection.'],
      ],
    },
    { kind: 'heading', text: 'The class diagram' },
    {
      kind: 'text',
      text: 'First, the boxes and what goes in them. A plain arrow means one class keeps a reference to another, a dashed arrow means it only uses it for a moment, and a dashed line with a hollow triangle means "implements this interface", as in [Relationships between classes](lesson:class-relationships).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Compartments and parcels',
        width: 800,
        height: 520,
        nodes: [cCompartment, cSize, cParcel, cStatus, cPicker, cSmallest],
        edges: [
          { id: 'comp-size', from: 'compartment', to: 'size', relation: 'association', hidden: true },
          { id: 'comp-parcel', from: 'compartment', to: 'parcel', relation: 'association', toLabel: '0..1', hidden: true },
          { id: 'parcel-status', from: 'parcel', to: 'status', relation: 'association', hidden: true },
          { id: 'picker-comp', from: 'picker', to: 'compartment', relation: 'dependency', hidden: true },
          { id: 'smallest-picker', from: 'smallest', to: 'picker', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'One box, one door',
            caption: '`Compartment` is one box such as `S1`. `outOfService` is set when its door fails, and from then on the station won’t put new parcels in it.',
            focus: ['compartment'],
          },
          {
            title: 'Every box has a size',
            caption: '`Size` lists SMALL, MEDIUM and LARGE in order. `fits` says whether a parcel of one size fits a compartment of another: a small parcel fits anywhere, a large one only in a large box.',
            show: ['size', 'comp-size'],
            focus: ['compartment', 'size'],
            activeEdges: ['comp-size'],
            inspect: [{ label: 'compartment.fits(parcel)', content: '            SMALL  MEDIUM  LARGE   <- parcel\nSMALL       yes    no      no\nMEDIUM      yes    yes     no\nLARGE       yes    yes     yes', language: 'text' }],
          },
          {
            title: 'At most one parcel inside',
            caption: 'A compartment holds zero or one parcel, which the `0..1` shows. `store` refuses a second one, so two parcels can never end up behind one door.',
            show: ['parcel', 'comp-parcel'],
            focus: ['compartment', 'parcel'],
            activeEdges: ['comp-parcel'],
          },
          {
            title: 'Where the parcel is',
            caption: 'A parcel’s status says where it is in its life. `moveTo` changes it, but only along the moves the state diagram below allows.',
            show: ['status', 'parcel-status'],
            focus: ['parcel', 'status'],
            activeEdges: ['parcel-status'],
          },
          {
            title: 'The rule for choosing',
            caption: '`CompartmentPicker` looks at all the compartments and a size, and returns the one to use, or nothing if none fits. It only reads them, so the arrow is dashed.',
            show: ['picker', 'picker-comp'],
            focus: ['picker', 'compartment'],
            activeEdges: ['picker-comp'],
          },
          {
            title: 'Smallest fit',
            caption: '`SmallestFitPicker` returns the smallest free compartment that fits. A small parcel in a large box would leave the next large parcel with nowhere to go. This is the [Strategy](lesson:strategy) pattern.',
            show: ['smallest', 'smallest-picker'],
            focus: ['smallest', 'picker'],
            activeEdges: ['smallest-picker'],
          },
          {
            title: 'The storage side, whole',
            caption: 'Each compartment guards "one parcel per door", each parcel guards its own life, and the choice of box is a rule you can swap.',
            focus: ['compartment', 'size', 'parcel', 'status', 'picker', 'smallest'],
            activeEdges: ['comp-size', 'comp-parcel', 'parcel-status', 'picker-comp', 'smallest-picker'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the station, the codes, and the four things outside our code that the station talks to.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The station and the outside world',
        width: 800,
        height: 520,
        nodes: [sStation, sCompartment, sCode, sDoors, sCodes, sNotifier, sClock],
        edges: [
          { id: 'st-comp', from: 'station', to: 'compartment', relation: 'composition', fromLabel: '1', toLabel: '1..*', hidden: true },
          { id: 'st-code', from: 'station', to: 'code', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'code-comp', from: 'code', to: 'compartment', relation: 'association', hidden: true },
          { id: 'st-doors', from: 'station', to: 'doors', relation: 'association', hidden: true },
          { id: 'st-codes', from: 'station', to: 'codes', relation: 'association', hidden: true },
          { id: 'st-notifier', from: 'station', to: 'notifier', relation: 'association', hidden: true },
          { id: 'st-clock', from: 'station', to: 'clock', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'The station is the entry point',
            caption: '`LockerStation` has one method for each thing that happens at a locker. It also holds the `CompartmentPicker` from the first diagram.',
            focus: ['station'],
          },
          {
            title: 'It owns its compartments',
            caption: 'A station has at least one compartment, and a compartment belongs to exactly one station, bolted into it. So the diamond is filled.',
            show: ['compartment', 'st-comp'],
            focus: ['station', 'compartment'],
            activeEdges: ['st-comp'],
          },
          {
            title: 'Active codes',
            caption: '`pickupCodes` maps each active code to a `PickupCode`. A code lives only inside its station and dies when it’s used or expires, so this is composition too.',
            show: ['code', 'st-code'],
            focus: ['station', 'code'],
            activeEdges: ['st-code'],
            inspect: [{ label: 'pickupCodes at 9:00 am', content: '"482913" -> P-101 in S1, expires 2026-03-13T09:00', language: 'text' }],
          },
          {
            title: 'A code opens one compartment',
            caption: 'Each code points to the compartment it opens and the parcel inside. Typing the code needs no search.',
            show: ['code-comp'],
            focus: ['code', 'compartment'],
            activeEdges: ['code-comp'],
          },
          {
            title: 'The doors',
            caption: '`LockerDoors` is the hardware. `open` returns whether the door really opened, because sometimes it doesn’t.',
            show: ['doors', 'st-doors'],
            focus: ['station', 'doors'],
            activeEdges: ['st-doors'],
          },
          {
            title: 'Where codes come from',
            caption: '`CodeGenerator` makes a new code. The station asks again if the code is already active, so two parcels never share one.',
            show: ['codes', 'st-codes'],
            focus: ['station', 'codes'],
            activeEdges: ['st-codes'],
          },
          {
            title: 'Telling people',
            caption: '`Notifier` sends the code to the customer and alerts to maintenance. The station never prints a code on the courier’s screen.',
            show: ['notifier', 'st-notifier'],
            focus: ['station', 'notifier'],
            activeEdges: ['st-notifier'],
          },
          {
            title: 'What time is it?',
            caption: 'Expiry depends on the time, so the station asks a `Clock`. The demo can jump three days ahead with one call.',
            show: ['clock', 'st-clock'],
            focus: ['station', 'clock'],
            activeEdges: ['st-clock'],
          },
          {
            title: 'The station, whole',
            caption: 'The station owns its compartments and codes. Everything outside our control (doors, SMS, randomness, time) comes in through an interface, so each one can be faked to test the hard cases.',
            focus: ['station', 'compartment', 'code', 'doors', 'codes', 'notifier', 'clock'],
            activeEdges: ['st-comp', 'st-code', 'code-comp', 'st-doors', 'st-codes', 'st-notifier', 'st-clock'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The life of a parcel' },
    {
      kind: 'text',
      text: 'Deliveries and returns travel different roads, but they share one set of states. Let’s draw them before writing code, as in [State diagrams](lesson:state-diagrams).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The states of a parcel',
        width: 800,
        height: 420,
        nodes: [stInit, stCreated, stInLocker, stPicked, stExpired, stDropped, stSent],
        edges: [
          { id: 'init-created', from: 'init', to: 'created', hidden: true },
          { id: 'created-in', from: 'created', to: 'inlocker', label: 'deposit', hidden: true },
          { id: 'in-picked', from: 'inlocker', to: 'picked', label: 'pickUp', hidden: true },
          { id: 'in-expired', from: 'inlocker', to: 'expired', label: 'expires', hidden: true },
          { id: 'expired-sent', from: 'expired', to: 'sent', label: 'collect', hidden: true },
          { id: 'created-dropped', from: 'created', to: 'dropped', label: 'dropReturn', hidden: true },
          { id: 'dropped-sent', from: 'dropped', to: 'sent', label: 'collect', hidden: true },
        ],
        steps: [
          {
            title: 'A new parcel',
            caption: 'Every parcel starts as CREATED: it exists in the system, but it isn’t in any locker yet.',
            show: ['created', 'init-created'],
            focus: ['init', 'created'],
            activeEdges: ['init-created'],
          },
          {
            title: 'A courier puts it in',
            caption: 'The door opens, the courier puts the parcel in, and it becomes IN_LOCKER. The customer gets a code that works for 72 hours.',
            show: ['inlocker', 'created-in'],
            focus: ['created', 'inlocker'],
            activeEdges: ['created-in'],
          },
          {
            title: 'The customer collects it',
            caption: 'The right code, in time, and a door that opens: PICKED_UP. Nothing can move a parcel out of this state.',
            show: ['picked', 'in-picked'],
            focus: ['inlocker', 'picked'],
            activeEdges: ['in-picked'],
          },
          {
            title: 'Nobody came',
            caption: 'After 72 hours the code stops working and the parcel becomes EXPIRED. It is still behind the same door, waiting for a courier.',
            show: ['expired', 'in-expired'],
            focus: ['inlocker', 'expired'],
            activeEdges: ['in-expired'],
          },
          {
            title: 'Back to the sender',
            caption: 'On the courier’s next visit, the station opens every door with a parcel that is going back. The parcel becomes SENT_BACK.',
            show: ['sent', 'expired-sent'],
            focus: ['expired', 'sent'],
            activeEdges: ['expired-sent'],
          },
          {
            title: 'A return goes in',
            caption: 'A return never gets a pickup code. The customer types a drop-off code, a door opens, and the parcel goes straight to RETURN_DROPPED.',
            show: ['dropped', 'created-dropped'],
            focus: ['created', 'dropped'],
            activeEdges: ['created-dropped'],
          },
          {
            title: 'Returns leave the same way',
            caption: 'The courier’s collection run takes returns too. One trip, one list: everything that is waiting for a courier.',
            show: ['dropped-sent'],
            focus: ['dropped', 'sent'],
            activeEdges: ['dropped-sent'],
          },
          {
            title: 'Only these moves',
            caption: 'Seven arrows, and no others. A picked-up parcel can’t expire, and an expired one can’t be picked up. `Parcel.moveTo` throws for any move that isn’t drawn here.',
            focus: ['init', 'created', 'inlocker', 'picked', 'expired', 'dropped', 'sent'],
            activeEdges: ['init-created', 'created-in', 'in-picked', 'in-expired', 'expired-sent', 'created-dropped', 'dropped-sent'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flow: a courier drops off a parcel' },
    {
      kind: 'text',
      text: 'It’s 9 am on 10 March. Joseph has already put Meera’s parcel `P-101` in `S1`. Next is `P-102`, a small parcel for Kabir. The station picks `S2`, but that door’s lock is stuck. Watch what the station does about it, and who gets to see the code.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Joseph deposits P-102',
        width: 800,
        height: 430,
        nodes: [rCourier, rStation, rPicker, rDoors, rCodes, rSms],
        edges: [
          { id: 'c-s', from: 'caller', to: 'station' },
          { id: 's-picker', from: 'station', to: 'picker' },
          { id: 's-doors', from: 'station', to: 'doors' },
          { id: 's-codes', from: 'station', to: 'codes' },
          { id: 's-sms', from: 'station', to: 'sms' },
        ],
        steps: [
          {
            title: 'Joseph scans P-102',
            caption: 'The courier’s screen calls `station.deposit(p102)`. The parcel is SMALL and still CREATED.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            packets: [{ path: ['caller', 'station'], label: 'deposit(P-102)' }],
          },
          {
            title: 'Which box?',
            caption: 'The station asks its picker for the smallest free compartment that fits a small parcel. `S1` is full, so the answer is `S2`.',
            focus: ['station', 'picker'],
            activeEdges: ['s-picker'],
            packets: [
              { path: ['station', 'picker'], label: 'pick(SMALL)' },
              { path: ['picker', 'station'], label: 'S2', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Compartments', content: 'S1  SMALL   P-101\nS2  SMALL   free\nM1  MEDIUM  free\nL1  LARGE   free', language: 'text' }],
          },
          {
            title: 'S2 won’t open',
            caption: 'The station asks the hardware to open `S2`. The lock is stuck, and `open` returns `false`.',
            focus: ['station', 'doors'],
            activeEdges: ['s-doors'],
            nodeState: { doors: { tone: 'error', badge: 'S2 stuck' } },
            packets: [
              { path: ['station', 'doors'], label: 'open(S2)' },
              { path: ['doors', 'station'], label: 'false', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Out of service, maintenance told',
            caption: 'The station marks `S2` out of service, so nobody is sent to it again, and messages the maintenance team.',
            focus: ['station', 'sms'],
            activeEdges: ['s-sms'],
            nodeState: { station: { tone: 'warn', badge: 'S2 out' } },
            packets: [{ path: ['station', 'sms'], label: 'send(maintenance)', tone: 'event' }],
            inspect: [{ label: 'Message to maintenance', content: 'Door S2 at Koramangala Metro did not open.\nOut of service.', language: 'text' }],
          },
          {
            title: 'Ask again',
            caption: 'Joseph shouldn’t have to start over. The station asks the picker again. With `S2` out of service, the smallest free fit is the medium box `M1`.',
            focus: ['station', 'picker'],
            activeEdges: ['s-picker'],
            nodeState: { station: { tone: 'warn', badge: 'S2 out' } },
            packets: [
              { path: ['station', 'picker'], label: 'pick(SMALL)' },
              { path: ['picker', 'station'], label: 'M1', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'M1 opens',
            caption: 'This time the door opens, and Joseph puts the parcel in.',
            focus: ['station', 'doors'],
            activeEdges: ['s-doors'],
            nodeState: { doors: { tone: 'ok', badge: 'M1 open' } },
            packets: [
              { path: ['station', 'doors'], label: 'open(M1)' },
              { path: ['doors', 'station'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Stored',
            caption: 'Only now, with the door open, does the station record anything. `M1` holds `P-102`, and the parcel moves from CREATED to IN_LOCKER.',
            focus: ['station'],
            nodeState: { station: { tone: 'busy', badge: 'M1: P-102' } },
            inspect: [{ label: 'Compartments', content: 'S1  SMALL   P-101\nS2  SMALL   out of service\nM1  MEDIUM  P-102   (IN_LOCKER)\nL1  LARGE   free', language: 'text' }],
          },
          {
            title: 'A new code',
            caption: 'The station asks for a code. `105377` isn’t active anywhere at this station, so it’s kept. It expires 72 hours from now.',
            focus: ['station', 'codes'],
            activeEdges: ['s-codes'],
            packets: [
              { path: ['station', 'codes'], label: 'next()' },
              { path: ['codes', 'station'], label: '105377', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'pickupCodes', content: '"482913" -> P-101 in S1, expires 2026-03-13T09:00\n"105377" -> P-102 in M1, expires 2026-03-13T09:00', language: 'text' }],
          },
          {
            title: 'Kabir gets the code',
            caption: 'The code goes by SMS to Kabir’s phone, and nowhere else.',
            focus: ['station', 'sms'],
            activeEdges: ['s-sms'],
            packets: [{ path: ['station', 'sms'], label: 'send(Kabir)', tone: 'event' }],
            inspect: [{ label: 'SMS to 91234 56789', content: 'Parcel P-102 is at Koramangala Metro.\nCode 105377, valid until 2026-03-13T09:00.', language: 'text' }],
          },
          {
            title: 'Joseph sees only M1',
            caption: 'The station returns the compartment number. The courier knows where the parcel is, but can’t open the door again later.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            packets: [{ path: ['station', 'caller'], label: 'M1', tone: 'response' }],
          },
          {
            title: 'One small parcel too many',
            caption: 'Later Joseph scans `P-104`, another small parcel. By then `L1` holds a medium parcel for Ravi.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            packets: [{ path: ['caller', 'station'], label: 'deposit(P-104)' }],
          },
          {
            title: 'Nothing fits',
            caption: '`S1`, `M1` and `L1` are full and `S2` is out of service. The picker finds nothing.',
            focus: ['station', 'picker'],
            activeEdges: ['s-picker'],
            packets: [
              { path: ['station', 'picker'], label: 'pick(SMALL)' },
              { path: ['picker', 'station'], label: 'none', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Refused before anything changes',
            caption: 'No door opened, no code was made, no SMS went out. Joseph takes `P-104` back to the hub. A failed door costs one box, never the delivery.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            packets: [{ path: ['station', 'caller'], label: 'no space', tone: 'error' }],
            inspect: [{ label: 'Courier’s screen', content: 'No free compartment fits a SMALL parcel', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Open the door first, then record. A database row that says "P-102 is in S2" while the parcel is still in Joseph’s hand helps nobody.**',
    },
    { kind: 'heading', text: 'Key flow: picking up' },
    {
      kind: 'text',
      text: 'It’s 11 am. Meera has a break and comes down to the station. She mistypes her code first. Later Kabir arrives, and `M1`’s lock sticks once, the way old locks do.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Meera and Kabir pick up',
        width: 800,
        height: 430,
        nodes: [kKeypad, rStation, kDoors, kSms],
        edges: [
          { id: 'c-s', from: 'caller', to: 'station' },
          { id: 's-doors', from: 'station', to: 'doors' },
          { id: 's-sms', from: 'station', to: 'sms' },
        ],
        steps: [
          {
            title: 'A typo',
            caption: 'Meera types `111111`. No active code matches, so the station refuses at once. No door opens.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            packets: [
              { path: ['caller', 'station'], label: 'pickUp(111111)' },
              { path: ['station', 'caller'], label: 'unknown code', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'The right code',
            caption: 'She types `482913`. The station finds it: `P-101` in `S1`, valid until 13 March, 9 am. It’s 10 March, 11 am, so the code still works.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            packets: [{ path: ['caller', 'station'], label: 'pickUp(482913)' }],
            inspect: [{ label: 'pickupCodes["482913"]', content: 'parcel      = P-101\ncompartment = S1\nexpiresAt   = 2026-03-13T09:00\nnow         = 2026-03-10T11:00   -> valid', language: 'text' }],
          },
          {
            title: 'Open S1',
            caption: 'The code is still active while the station asks the door to open. If the door failed now, Meera could try again.',
            focus: ['station', 'doors'],
            activeEdges: ['s-doors'],
            packets: [
              { path: ['station', 'doors'], label: 'open(S1)' },
              { path: ['doors', 'station'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Now the code is used up',
            caption: 'The door is open, so the station removes the code, empties `S1` and marks `P-101` as PICKED_UP.',
            focus: ['station'],
            nodeState: { station: { tone: 'ok', badge: 'S1 free' } },
            inspect: [{ label: 'After the pickup', content: 'pickupCodes: "105377" -> P-102 in M1\n             "660281" -> P-103 in L1\n             (482913 gone)\nS1: free\nP-101: PICKED_UP', language: 'text' }],
          },
          {
            title: 'The keypad shows S1',
            caption: 'The station returns the compartment number, and the screen tells Meera which open door is hers.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            packets: [{ path: ['station', 'caller'], label: 'S1', tone: 'response' }],
          },
          {
            title: 'The same code again',
            caption: 'Meera’s colleague tries the code from her screenshot. It isn’t active any more, so it’s refused, the same as a typo.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            packets: [
              { path: ['caller', 'station'], label: 'pickUp(482913)' },
              { path: ['station', 'caller'], label: 'unknown code', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Kabir types his code',
            caption: 'Kabir types `105377`. It’s active and in time, so the station goes on to the door.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            packets: [{ path: ['caller', 'station'], label: 'pickUp(105377)' }],
          },
          {
            title: 'M1 sticks',
            caption: 'The station asks `M1` to open. The lock sticks and `open` returns `false`.',
            focus: ['station', 'doors'],
            activeEdges: ['s-doors'],
            nodeState: { doors: { tone: 'error', badge: 'M1 stuck' } },
            packets: [
              { path: ['station', 'doors'], label: 'open(M1)' },
              { path: ['doors', 'station'], label: 'false', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Maintenance is told',
            caption: 'The station marks `M1` out of service for new parcels and messages maintenance. Kabir’s parcel is still inside.',
            focus: ['station', 'sms'],
            activeEdges: ['s-sms'],
            nodeState: { station: { tone: 'warn', badge: 'M1 out' } },
            packets: [{ path: ['station', 'sms'], label: 'send(maintenance)', tone: 'event' }],
          },
          {
            title: 'The code still works',
            caption: 'The station throws, but it hasn’t removed the code. Had it used the code up first, Kabir’s parcel would be locked in with no way to open it.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            nodeState: { station: { tone: 'warn', badge: 'M1 out' } },
            packets: [{ path: ['station', 'caller'], label: 'door failed', tone: 'error' }],
            inspect: [{ label: 'Keypad', content: 'Door M1 did not open. Your code still works;\nplease try again', language: 'text' }, { label: 'pickupCodes', content: '"105377" -> P-102 in M1   (still active)\n"660281" -> P-103 in L1', language: 'text' }],
          },
          {
            title: 'Kabir tries again',
            caption: 'He types the same code. It’s still active, so the station asks the door once more.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            packets: [{ path: ['caller', 'station'], label: 'pickUp(105377)' }],
          },
          {
            title: 'M1 opens',
            caption: 'This time the lock releases. Pickup is allowed from a compartment that’s out of service: it only stops new parcels going in.',
            focus: ['station', 'doors'],
            activeEdges: ['s-doors'],
            nodeState: { doors: { tone: 'ok', badge: 'M1 open' } },
            packets: [
              { path: ['station', 'doors'], label: 'open(M1)' },
              { path: ['doors', 'station'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Kabir has his parcel',
            caption: 'The code is removed, `M1` is emptied but stays out of service until a technician checks it, and `P-102` is PICKED_UP. The code was used up only when the door really opened.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            nodeState: { station: { tone: 'warn', badge: 'M1 out' } },
            packets: [{ path: ['station', 'caller'], label: 'M1', tone: 'response' }],
            inspect: [{ label: 'After the pickup', content: 'pickupCodes: "660281" -> P-103 in L1\nM1: empty, out of service\nP-102: PICKED_UP', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'It’s the guard’s habit again: he strikes out the register line only once the box is in your hands. **Check the code, open the door, and only then use up the code. Never the other way round.**',
    },
    { kind: 'heading', text: 'Key flow: expiry and the way back' },
    {
      kind: 'text',
      text: 'At 11 am Asha also dropped off a return, a shirt that didn’t fit, with drop-off code `319004`. It went into `S1`, which Meera had just emptied. Ravi’s medium parcel `P-103` is in `L1`, and Ravi forgets about it. Jump ahead to 13 March, 9:20 am: twenty minutes after his code ran out.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'P-103 expires, and the courier takes two parcels back',
        width: 800,
        height: 430,
        nodes: [eCaller, rStation, kDoors, kSms],
        edges: [
          { id: 'c-s', from: 'caller', to: 'station' },
          { id: 's-doors', from: 'station', to: 'doors' },
          { id: 's-sms', from: 'station', to: 'sms' },
        ],
        steps: [
          {
            title: 'Three days later',
            caption: 'It’s 13 March, 9:20 am. Ravi’s code stopped working at 9:00, and the hourly job next runs at 10:00. Asha’s return waits in `S1`.',
            focus: ['station'],
            inspect: [{ label: 'Compartments', content: 'S1  SMALL   R-201  RETURN_DROPPED\nS2  SMALL   out of service\nM1  MEDIUM  out of service\nL1  LARGE   P-103  IN_LOCKER', language: 'text' }, { label: 'pickupCodes', content: '"660281" -> P-103 in L1, expires 2026-03-13T09:00', language: 'text' }],
          },
          {
            title: 'Ravi remembers, too late',
            caption: 'Ravi types `660281`. The code is still in the map, but the station checks the time on every use, not only in the job. It’s refused.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            packets: [
              { path: ['caller', 'station'], label: 'pickUp(660281)' },
              { path: ['station', 'caller'], label: 'expired', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Keypad', content: 'Code 660281 expired at 2026-03-13T09:00', language: 'text' }],
          },
          {
            title: 'The hourly job runs',
            caption: 'At 10:00 a scheduled job calls `expireOverdue()`.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            packets: [{ path: ['caller', 'station'], label: 'expireOverdue()' }],
          },
          {
            title: 'P-103 expires',
            caption: 'The station removes the expired code and moves `P-103` to EXPIRED. The parcel stays in `L1`; nothing physical happens yet.',
            focus: ['station'],
            nodeState: { station: { tone: 'warn', badge: 'P-103 expired' } },
            inspect: [{ label: 'After expiry', content: 'pickupCodes: (none)\nL1: P-103  EXPIRED', language: 'text' }],
          },
          {
            title: 'Ravi is told',
            caption: 'An SMS tells Ravi his parcel is going back, so he isn’t left wondering.',
            focus: ['station', 'sms'],
            activeEdges: ['s-sms'],
            packets: [{ path: ['station', 'sms'], label: 'send(Ravi)', tone: 'event' }],
            inspect: [{ label: 'SMS to 99887 76655', content: 'Parcel P-103 was not collected and is going back\nto the sender.', language: 'text' }],
          },
          {
            title: 'The job finishes',
            caption: 'The station returns the list of parcels it expired: just `P-103`.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            packets: [{ path: ['station', 'caller'], label: '[P-103]', tone: 'response' }],
          },
          {
            title: 'The courier’s collection run',
            caption: 'Joseph arrives and taps "collect" on the courier screen, which calls `collectForCourier()`.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            packets: [{ path: ['caller', 'station'], label: 'collectForCourier' }],
          },
          {
            title: 'S1: the return',
            caption: 'The station walks through its compartments. `S1` holds a RETURN_DROPPED parcel, so its door opens and Joseph takes the shirt.',
            focus: ['station', 'doors'],
            activeEdges: ['s-doors'],
            packets: [
              { path: ['station', 'doors'], label: 'open(S1)' },
              { path: ['doors', 'station'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'L1: the expired parcel',
            caption: '`L1` holds an EXPIRED parcel, so it opens too. Compartments with nothing going back stay shut.',
            focus: ['station', 'doors'],
            activeEdges: ['s-doors'],
            packets: [
              { path: ['station', 'doors'], label: 'open(L1)' },
              { path: ['doors', 'station'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Two parcels go back',
            caption: 'Both parcels are SENT_BACK and both compartments are free again. A return and an expired delivery leave the same way, on one trip.',
            focus: ['caller', 'station'],
            activeEdges: ['c-s'],
            nodeState: { station: { tone: 'ok', badge: 'S1, L1 free' } },
            packets: [{ path: ['station', 'caller'], label: '[R-201, P-103]', tone: 'response' }],
            inspect: [{ label: 'Compartments', content: 'S1  SMALL   free\nS2  SMALL   out of service\nM1  MEDIUM  out of service\nL1  LARGE   free', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why does `pickUp` check the expiry time itself, when the hourly job already expires old codes?',
      answer: 'Because the job runs only every so often. Between 9:00 and the next run, Ravi’s code would still open the door if `pickUp` trusted the map alone, and the rule says 72 hours, not "72 hours or so". The job does the slow work for everyone at once (status changes, SMS, freeing codes), and the check at the keypad makes the rule exact. A job is for tidying up; the rule itself is checked where it matters.',
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'We start with time, because expiry depends on it. Times are Java `LocalDateTime` values: a date and a time of day, with no time zone, which is all one station needs. JavaScript has no such type. A `Date` is one exact moment, counted in milliseconds from the start of 1970 in UTC. So the TypeScript tab keeps every time in UTC and adds two small helpers.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Clock.java',
      caption: 'Where the station gets the time.',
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
}

/** The time \`hours\` hours after \`time\`. */
function addHours(time: Date, hours: number): Date {
  return new Date(time.getTime() + hours * 3_600_000);
}

/** A time as YYYY-MM-DDTHH:MM, the way Java prints a LocalDateTime. */
function isoMinute(time: Date): string {
  return time.toISOString().slice(0, 16);
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'For the demo, a clock that moves only when we tell it to. Then "three days later" takes no time at all, and the output is the same on every run.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ManualClock.java',
      caption: 'A clock you move by hand.',
      code: `public class ManualClock implements Clock {
    private LocalDateTime now;

    public ManualClock(LocalDateTime start) {
        this.now = start;
    }

    @Override
    public LocalDateTime now() {
        return now;
    }

    public void advanceMinutes(int minutes) {
        if (minutes < 0) {
            throw new IllegalArgumentException("Time cannot go backwards: " + minutes);
        }
        now = now.plusMinutes(minutes);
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
      text: 'Sizes are in order, small to large. A Java enum already knows its order, so `fits` compares positions with `compareTo`: a compartment fits a parcel of its own size or smaller. In TypeScript a function gives each size a number, and `fits(compartmentSize, parcelSize)` compares them.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Size.java',
      caption: 'Small, medium, large, in that order.',
      code: `public enum Size {
    SMALL,
    MEDIUM,
    LARGE;

    /** True if a parcel of the given size fits in a compartment of this size. */
    public boolean fits(Size parcel) {
        return compareTo(parcel) >= 0;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'size.ts',
          code: `type Size = 'SMALL' | 'MEDIUM' | 'LARGE';

/** 0, 1 or 2: a bigger number is a bigger box. */
function sizeRank(size: Size): number {
  switch (size) {
    case 'SMALL':
      return 0;
    case 'MEDIUM':
      return 1;
    case 'LARGE':
      return 2;
  }
}

/** True if a parcel of size \`parcel\` fits in a compartment of size \`compartment\`. */
function fits(compartment: Size, parcel: Size): boolean {
  return sizeRank(compartment) >= sizeRank(parcel);
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Next, the six states from the state diagram.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ParcelStatus.java',
      caption: 'Where a parcel is in its life.',
      code: `public enum ParcelStatus {
    CREATED,
    IN_LOCKER,
    PICKED_UP,
    EXPIRED,
    RETURN_DROPPED,
    SENT_BACK
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'parcelStatus.ts',
          code: `type ParcelStatus = 'CREATED' | 'IN_LOCKER' | 'PICKED_UP' | 'EXPIRED' | 'RETURN_DROPPED' | 'SENT_BACK';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A parcel guards its own life. `canMoveTo` is the state diagram written as a `switch`: one line per state, listing where it may go next. Any other move throws, so a bug elsewhere can’t quietly mark an expired parcel as picked up.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Parcel.java',
      caption: 'One delivery or return, and the moves it allows.',
      code: `public class Parcel {
    private final String id;
    private final Size size;
    private final String phone;
    private ParcelStatus status = ParcelStatus.CREATED;

    public Parcel(String id, Size size, String phone) {
        this.id = id;
        this.size = size;
        this.phone = phone;
    }

    public String getId() {
        return id;
    }

    public Size getSize() {
        return size;
    }

    public String getPhone() {
        return phone;
    }

    public ParcelStatus getStatus() {
        return status;
    }

    public boolean isWaitingForCourier() {
        return status == ParcelStatus.EXPIRED || status == ParcelStatus.RETURN_DROPPED;
    }

    public void moveTo(ParcelStatus next) {
        if (!canMoveTo(next)) {
            throw new IllegalStateException(id + " cannot go from " + status + " to " + next);
        }
        status = next;
    }

    private boolean canMoveTo(ParcelStatus next) {
        return switch (status) {
            case CREATED -> next == ParcelStatus.IN_LOCKER || next == ParcelStatus.RETURN_DROPPED;
            case IN_LOCKER -> next == ParcelStatus.PICKED_UP || next == ParcelStatus.EXPIRED;
            case EXPIRED, RETURN_DROPPED -> next == ParcelStatus.SENT_BACK;
            case PICKED_UP, SENT_BACK -> false;
        };
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'parcel.ts',
          code: `class Parcel {
  private readonly id: string;
  private readonly size: Size;
  private readonly phone: string;
  private status: ParcelStatus = 'CREATED';

  constructor(id: string, size: Size, phone: string) {
    this.id = id;
    this.size = size;
    this.phone = phone;
  }

  getId(): string {
    return this.id;
  }

  getSize(): Size {
    return this.size;
  }

  getPhone(): string {
    return this.phone;
  }

  getStatus(): ParcelStatus {
    return this.status;
  }

  isWaitingForCourier(): boolean {
    return this.status === 'EXPIRED' || this.status === 'RETURN_DROPPED';
  }

  moveTo(next: ParcelStatus): void {
    if (!this.canMoveTo(next)) {
      throw new Error(\`\${this.id} cannot go from \${this.status} to \${next}\`);
    }
    this.status = next;
  }

  private canMoveTo(next: ParcelStatus): boolean {
    switch (this.status) {
      case 'CREATED':
        return next === 'IN_LOCKER' || next === 'RETURN_DROPPED';
      case 'IN_LOCKER':
        return next === 'PICKED_UP' || next === 'EXPIRED';
      case 'EXPIRED':
      case 'RETURN_DROPPED':
        return next === 'SENT_BACK';
      case 'PICKED_UP':
      case 'SENT_BACK':
        return false;
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A compartment guards "one parcel per door". `store` refuses a second parcel and refuses a compartment that is out of service. `empty` works even when the compartment is out of service, because a parcel already inside must still be able to leave.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Compartment.java',
      caption: 'One box, at most one parcel.',
      code: `import java.util.Optional;

public class Compartment {
    private final String id;
    private final Size size;
    private Parcel parcel; // null when empty
    private boolean outOfService;

    public Compartment(String id, Size size) {
        this.id = id;
        this.size = size;
    }

    public String getId() {
        return id;
    }

    public Size getSize() {
        return size;
    }

    public Optional<Parcel> getParcel() {
        return Optional.ofNullable(parcel);
    }

    public boolean isFreeFor(Size parcelSize) {
        return parcel == null && !outOfService && size.fits(parcelSize);
    }

    public void store(Parcel newParcel) {
        if (parcel != null) {
            throw new IllegalStateException(id + " already holds " + parcel.getId());
        }
        if (outOfService) {
            throw new IllegalStateException(id + " is out of service");
        }
        parcel = newParcel;
    }

    public Parcel empty() {
        if (parcel == null) {
            throw new IllegalStateException(id + " is empty");
        }
        Parcel removed = parcel;
        parcel = null;
        return removed;
    }

    public void markOutOfService() {
        outOfService = true;
    }

    public void returnToService() {
        outOfService = false;
    }

    public String describe() {
        String state = parcel != null ? parcel.getId() : outOfService ? "out of service" : "free";
        return id + " " + size + ": " + state;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'compartment.ts',
          code: `class Compartment {
  private readonly id: string;
  private readonly size: Size;
  private parcel: Parcel | null = null;
  private outOfService = false;

  constructor(id: string, size: Size) {
    this.id = id;
    this.size = size;
  }

  getId(): string {
    return this.id;
  }

  getSize(): Size {
    return this.size;
  }

  getParcel(): Parcel | null {
    return this.parcel;
  }

  isFreeFor(parcelSize: Size): boolean {
    return this.parcel === null && !this.outOfService && fits(this.size, parcelSize);
  }

  store(newParcel: Parcel): void {
    if (this.parcel !== null) {
      throw new Error(\`\${this.id} already holds \${this.parcel.getId()}\`);
    }
    if (this.outOfService) {
      throw new Error(\`\${this.id} is out of service\`);
    }
    this.parcel = newParcel;
  }

  empty(): Parcel {
    if (this.parcel === null) {
      throw new Error(\`\${this.id} is empty\`);
    }
    const removed = this.parcel;
    this.parcel = null;
    return removed;
  }

  markOutOfService(): void {
    this.outOfService = true;
  }

  returnToService(): void {
    this.outOfService = false;
  }

  describe(): string {
    const state = this.parcel !== null ? this.parcel.getId() : this.outOfService ? 'out of service' : 'free';
    return \`\${this.id} \${this.size}: \${state}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The rule for choosing a compartment is an interface with one method, so a station could use a different rule tomorrow.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CompartmentPicker.java',
      caption: 'How a compartment is chosen.',
      code: `import java.util.List;

public interface CompartmentPicker {
    Optional<Compartment> pick(List<Compartment> all, Size parcelSize);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'compartmentPicker.ts',
          code: `interface CompartmentPicker {
  pick(all: readonly Compartment[], parcelSize: Size): Compartment | null;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The rule this station uses: among the free compartments that fit, take the smallest. On a tie, the first in the list wins (`S1` before `S2`), so the choice is the same on every run.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmallestFitPicker.java',
      caption: 'The smallest free compartment that fits.',
      code: `public class SmallestFitPicker implements CompartmentPicker {
    @Override
    public Optional<Compartment> pick(List<Compartment> all, Size parcelSize) {
        Compartment best = null;
        for (Compartment c : all) {
            if (c.isFreeFor(parcelSize) && (best == null || c.getSize().compareTo(best.getSize()) < 0)) {
                best = c;
            }
        }
        return Optional.ofNullable(best);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'smallestFitPicker.ts',
          code: `class SmallestFitPicker implements CompartmentPicker {
  pick(all: readonly Compartment[], parcelSize: Size): Compartment | null {
    let best: Compartment | null = null;
    for (const c of all) {
      if (c.isFreeFor(parcelSize) && (best === null || sizeRank(c.getSize()) < sizeRank(best.getSize()))) {
        best = c;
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
      text: 'An active code needs four facts: its digits, the parcel, the compartment and when it stops working. Those never change, so it’s a Java **record**: a class whose fields are fixed at creation, with accessors named after them (`code.expiresAt()`). The TypeScript version uses `readonly` fields.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PickupCode.java',
      caption: 'One active pickup code.',
      code: `public record PickupCode(String value, Parcel parcel, Compartment compartment, LocalDateTime expiresAt) {
    public boolean isExpired(LocalDateTime now) {
        return now.isAfter(expiresAt);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'pickupCode.ts',
          code: `class PickupCode {
  readonly value: string;
  readonly parcel: Parcel;
  readonly compartment: Compartment;
  readonly expiresAt: Date;

  constructor(value: string, parcel: Parcel, compartment: Compartment, expiresAt: Date) {
    this.value = value;
    this.parcel = parcel;
    this.compartment = compartment;
    this.expiresAt = expiresAt;
  }

  isExpired(now: Date): boolean {
    return now.getTime() > this.expiresAt.getTime();
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice `isAfter`: at exactly 9:00 on 13 March the code still works, and a moment later it doesn’t.\n\nNow the three things outside our code. Each is a one-method interface. `Notifier` has a single method, so in Java you can pass a lambda wherever one is needed, and the demo does.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LockerDoors.java',
      caption: 'The door hardware.',
      code: `public interface LockerDoors {
    /** Asks one door to open. Returns true only if it really opened. */
    boolean open(String compartmentId);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'lockerDoors.ts',
          code: `interface LockerDoors {
  /** Asks one door to open. Returns true only if it really opened. */
  open(compartmentId: string): boolean;
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CodeGenerator.java',
      caption: 'Makes pickup and drop-off codes.',
      code: `public interface CodeGenerator {
    String next();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'codeGenerator.ts',
          code: `interface CodeGenerator {
  next(): string;
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Notifier.java',
      caption: 'Sends a message to a phone or a team.',
      code: `public interface Notifier {
    void send(String to, String text);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'notifier.ts',
          code: `interface Notifier {
  send(to: string, text: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A real `CodeGenerator` draws six random digits from Java’s `SecureRandom`, a random number generator meant for secrets, so nobody can work out the next code from earlier ones. In TypeScript the same job falls to the Web Crypto API’s `crypto.getRandomValues`, never `Math.random`. For a demo we want codes we can predict, so this one hands out a fixed list.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SequenceCodes.java',
      caption: 'Codes from a list, for tests and demos.',
      code: `public class SequenceCodes implements CodeGenerator {
    private final List<String> codes;
    private int next;

    public SequenceCodes(String... codes) {
        this.codes = List.of(codes);
    }

    @Override
    public String next() {
        if (next >= codes.size()) {
            throw new IllegalStateException("No codes left");
        }
        return codes.get(next++);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'sequenceCodes.ts',
          code: `class SequenceCodes implements CodeGenerator {
  private readonly codes: readonly string[];
  private index = 0;

  constructor(...codes: string[]) {
    this.codes = codes;
  }

  next(): string {
    if (this.index >= this.codes.length) {
      throw new Error('No codes left');
    }
    return this.codes[this.index++];
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'And fake doors that can be told to stick. `jam("S2", 1)` makes the next attempt on `S2` fail, the way a real lock sometimes does. With it, every door failure in this lesson can be tested without a screwdriver.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FakeDoors.java',
      caption: 'Doors that can be told to fail.',
      code: `import java.util.HashMap;
import java.util.Map;

public class FakeDoors implements LockerDoors {
    private final Map<String, Integer> failuresLeft = new HashMap<>();

    /** The next \`times\` attempts to open this door will fail. */
    public void jam(String compartmentId, int times) {
        failuresLeft.put(compartmentId, times);
    }

    @Override
    public boolean open(String compartmentId) {
        int left = failuresLeft.getOrDefault(compartmentId, 0);
        if (left > 0) {
            failuresLeft.put(compartmentId, left - 1);
            return false;
        }
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'fakeDoors.ts',
          code: `class FakeDoors implements LockerDoors {
  private readonly failuresLeft = new Map<string, number>();

  /** The next \`times\` attempts to open this door will fail. */
  jam(compartmentId: string, times: number): void {
    this.failuresLeft.set(compartmentId, times);
  }

  open(compartmentId: string): boolean {
    const left = this.failuresLeft.get(compartmentId) ?? 0;
    if (left > 0) {
      this.failuresLeft.set(compartmentId, left - 1);
      return false;
    }
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Finally the station. Read `deposit` and `pickUp` next to the two flow diagrams: the calls come in the same order. Four details matter.',
    },
    {
      kind: 'list',
      items: [
        '`openFreeCompartment` loops: pick, try the door, and on failure mark the compartment out of service and pick again. It ends when a door opens or nothing fits.',
        '`pickUp` removes the code only after `doors.open` returns `true`. A failed door throws with the code still active.',
        '`newCode` asks again while the new code is already active at this station, so two parcels never share a code.',
        'The public methods are `synchronized` in Java, so two couriers can never be handed the same compartment. The concurrency section explains why, and why TypeScript needs nothing here.',
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LockerStation.java',
      caption: 'The entry point: deposit, pickup, returns, expiry and collection.',
      code: `import java.util.ArrayList;
import java.util.Iterator;
import java.util.LinkedHashMap;

public class LockerStation {
    private static final int PICKUP_HOURS = 72;

    private final String name;
    private final List<Compartment> compartments;
    private final CompartmentPicker picker;
    private final LockerDoors doors;
    private final CodeGenerator codes;
    private final Notifier notifier;
    private final Clock clock;
    private final Map<String, PickupCode> pickupCodes = new LinkedHashMap<>();
    private final Map<String, Parcel> returnCodes = new LinkedHashMap<>();

    public LockerStation(String name, List<Compartment> compartments, CompartmentPicker picker,
            LockerDoors doors, CodeGenerator codes, Notifier notifier, Clock clock) {
        this.name = name;
        this.compartments = List.copyOf(compartments);
        this.picker = picker;
        this.doors = doors;
        this.codes = codes;
        this.notifier = notifier;
        this.clock = clock;
    }

    /** A courier puts a parcel in. Returns the compartment that opened. */
    public synchronized String deposit(Parcel parcel) {
        requireNew(parcel);
        Compartment compartment = openFreeCompartment(parcel.getSize());
        compartment.store(parcel);
        parcel.moveTo(ParcelStatus.IN_LOCKER);
        LocalDateTime expiresAt = clock.now().plusHours(PICKUP_HOURS);
        String code = newCode();
        pickupCodes.put(code, new PickupCode(code, parcel, compartment, expiresAt));
        notifier.send(parcel.getPhone(), "Parcel " + parcel.getId() + " is at " + name + ". Code " + code
                + ", valid until " + expiresAt + ".");
        return compartment.getId();
    }

    /** A customer types a pickup code. Returns the compartment that opened. */
    public synchronized String pickUp(String code) {
        PickupCode entry = pickupCodes.get(code);
        if (entry == null) {
            throw new IllegalStateException("Unknown code " + code);
        }
        if (entry.isExpired(clock.now())) {
            throw new IllegalStateException("Code " + code + " expired at " + entry.expiresAt());
        }
        Compartment compartment = entry.compartment();
        if (!doors.open(compartment.getId())) {
            reportBrokenDoor(compartment);
            throw new IllegalStateException("Door " + compartment.getId()
                    + " did not open. Your code still works; please try again");
        }
        pickupCodes.remove(code); // used up only now that the door is open
        compartment.empty();
        entry.parcel().moveTo(ParcelStatus.PICKED_UP);
        return compartment.getId();
    }

    /** The shop registers a return. The customer gets a drop-off code by SMS. */
    public synchronized String registerReturn(Parcel parcel) {
        requireNew(parcel);
        String code = newCode();
        returnCodes.put(code, parcel);
        notifier.send(parcel.getPhone(), "Return " + parcel.getId() + ": drop it at " + name + " with code " + code + ".");
        return code;
    }

    /** A customer types a drop-off code. Returns the compartment that opened. */
    public synchronized String dropReturn(String code) {
        Parcel parcel = returnCodes.get(code);
        if (parcel == null) {
            throw new IllegalStateException("Unknown code " + code);
        }
        Compartment compartment = openFreeCompartment(parcel.getSize());
        returnCodes.remove(code);
        compartment.store(parcel);
        parcel.moveTo(ParcelStatus.RETURN_DROPPED);
        return compartment.getId();
    }

    /** Run every hour: parcels nobody collected in time start going back. */
    public synchronized List<Parcel> expireOverdue() {
        LocalDateTime now = clock.now();
        List<Parcel> expired = new ArrayList<>();
        Iterator<PickupCode> it = pickupCodes.values().iterator();
        while (it.hasNext()) {
            PickupCode entry = it.next();
            if (entry.isExpired(now)) {
                it.remove();
                Parcel parcel = entry.parcel();
                parcel.moveTo(ParcelStatus.EXPIRED);
                notifier.send(parcel.getPhone(), "Parcel " + parcel.getId()
                        + " was not collected and is going back to the sender.");
                expired.add(parcel);
            }
        }
        return expired;
    }

    /** A courier takes out every parcel that is going back. */
    public synchronized List<Parcel> collectForCourier() {
        List<Parcel> collected = new ArrayList<>();
        for (Compartment compartment : compartments) {
            Optional<Parcel> inside = compartment.getParcel();
            if (inside.isEmpty() || !inside.get().isWaitingForCourier()) {
                continue;
            }
            if (!doors.open(compartment.getId())) {
                reportBrokenDoor(compartment);
                continue;
            }
            compartment.empty();
            inside.get().moveTo(ParcelStatus.SENT_BACK);
            collected.add(inside.get());
        }
        return collected;
    }

    /** A technician has fixed the door. */
    public synchronized void returnToService(String compartmentId) {
        for (Compartment compartment : compartments) {
            if (compartment.getId().equals(compartmentId)) {
                compartment.returnToService();
                return;
            }
        }
        throw new IllegalArgumentException("No compartment " + compartmentId);
    }

    public synchronized List<String> status() {
        return compartments.stream().map(Compartment::describe).toList();
    }

    private Compartment openFreeCompartment(Size size) {
        while (true) {
            Compartment compartment = picker.pick(compartments, size)
                    .orElseThrow(() -> new IllegalStateException("No free compartment fits a " + size + " parcel"));
            if (doors.open(compartment.getId())) {
                return compartment;
            }
            reportBrokenDoor(compartment); // out of service, so the next pick skips it
        }
    }

    private void reportBrokenDoor(Compartment compartment) {
        compartment.markOutOfService();
        notifier.send("maintenance", "Door " + compartment.getId() + " at " + name + " did not open. Out of service.");
    }

    private String newCode() {
        String code = codes.next();
        while (pickupCodes.containsKey(code) || returnCodes.containsKey(code)) {
            code = codes.next();
        }
        return code;
    }

    private static void requireNew(Parcel parcel) {
        if (parcel.getStatus() != ParcelStatus.CREATED) {
            throw new IllegalStateException(parcel.getId() + " is already " + parcel.getStatus());
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'lockerStation.ts',
          code: `class LockerStation {
  private static readonly PICKUP_HOURS = 72;

  private readonly name: string;
  private readonly compartments: readonly Compartment[];
  private readonly picker: CompartmentPicker;
  private readonly doors: LockerDoors;
  private readonly codes: CodeGenerator;
  private readonly notifier: Notifier;
  private readonly clock: Clock;
  private readonly pickupCodes = new Map<string, PickupCode>();
  private readonly returnCodes = new Map<string, Parcel>();

  constructor(
    name: string,
    compartments: readonly Compartment[],
    picker: CompartmentPicker,
    doors: LockerDoors,
    codes: CodeGenerator,
    notifier: Notifier,
    clock: Clock,
  ) {
    this.name = name;
    this.compartments = [...compartments];
    this.picker = picker;
    this.doors = doors;
    this.codes = codes;
    this.notifier = notifier;
    this.clock = clock;
  }

  /** A courier puts a parcel in. Returns the compartment that opened. */
  deposit(parcel: Parcel): string {
    LockerStation.requireNew(parcel);
    const compartment = this.openFreeCompartment(parcel.getSize());
    compartment.store(parcel);
    parcel.moveTo('IN_LOCKER');
    const expiresAt = addHours(this.clock.now(), LockerStation.PICKUP_HOURS);
    const code = this.newCode();
    this.pickupCodes.set(code, new PickupCode(code, parcel, compartment, expiresAt));
    this.notifier.send(
      parcel.getPhone(),
      \`Parcel \${parcel.getId()} is at \${this.name}. Code \${code}, valid until \${isoMinute(expiresAt)}.\`,
    );
    return compartment.getId();
  }

  /** A customer types a pickup code. Returns the compartment that opened. */
  pickUp(code: string): string {
    const entry = this.pickupCodes.get(code);
    if (entry === undefined) {
      throw new Error(\`Unknown code \${code}\`);
    }
    if (entry.isExpired(this.clock.now())) {
      throw new Error(\`Code \${code} expired at \${isoMinute(entry.expiresAt)}\`);
    }
    const compartment = entry.compartment;
    if (!this.doors.open(compartment.getId())) {
      this.reportBrokenDoor(compartment);
      throw new Error(\`Door \${compartment.getId()} did not open. Your code still works; please try again\`);
    }
    this.pickupCodes.delete(code); // used up only now that the door is open
    compartment.empty();
    entry.parcel.moveTo('PICKED_UP');
    return compartment.getId();
  }

  /** The shop registers a return. The customer gets a drop-off code by SMS. */
  registerReturn(parcel: Parcel): string {
    LockerStation.requireNew(parcel);
    const code = this.newCode();
    this.returnCodes.set(code, parcel);
    this.notifier.send(parcel.getPhone(), \`Return \${parcel.getId()}: drop it at \${this.name} with code \${code}.\`);
    return code;
  }

  /** A customer types a drop-off code. Returns the compartment that opened. */
  dropReturn(code: string): string {
    const parcel = this.returnCodes.get(code);
    if (parcel === undefined) {
      throw new Error(\`Unknown code \${code}\`);
    }
    const compartment = this.openFreeCompartment(parcel.getSize());
    this.returnCodes.delete(code);
    compartment.store(parcel);
    parcel.moveTo('RETURN_DROPPED');
    return compartment.getId();
  }

  /** Run every hour: parcels nobody collected in time start going back. */
  expireOverdue(): Parcel[] {
    const now = this.clock.now();
    const expired: Parcel[] = [];
    for (const [code, entry] of [...this.pickupCodes]) {
      if (entry.isExpired(now)) {
        this.pickupCodes.delete(code);
        entry.parcel.moveTo('EXPIRED');
        this.notifier.send(
          entry.parcel.getPhone(),
          \`Parcel \${entry.parcel.getId()} was not collected and is going back to the sender.\`,
        );
        expired.push(entry.parcel);
      }
    }
    return expired;
  }

  /** A courier takes out every parcel that is going back. */
  collectForCourier(): Parcel[] {
    const collected: Parcel[] = [];
    for (const compartment of this.compartments) {
      const inside = compartment.getParcel();
      if (inside === null || !inside.isWaitingForCourier()) {
        continue;
      }
      if (!this.doors.open(compartment.getId())) {
        this.reportBrokenDoor(compartment);
        continue;
      }
      compartment.empty();
      inside.moveTo('SENT_BACK');
      collected.push(inside);
    }
    return collected;
  }

  /** A technician has fixed the door. */
  returnToService(compartmentId: string): void {
    const compartment = this.compartments.find((c) => c.getId() === compartmentId);
    if (compartment === undefined) {
      throw new RangeError(\`No compartment \${compartmentId}\`);
    }
    compartment.returnToService();
  }

  status(): string[] {
    return this.compartments.map((c) => c.describe());
  }

  private openFreeCompartment(size: Size): Compartment {
    for (;;) {
      const compartment = this.picker.pick(this.compartments, size);
      if (compartment === null) {
        throw new Error(\`No free compartment fits a \${size} parcel\`);
      }
      if (this.doors.open(compartment.getId())) {
        return compartment;
      }
      this.reportBrokenDoor(compartment); // out of service, so the next pick skips it
    }
  }

  private reportBrokenDoor(compartment: Compartment): void {
    compartment.markOutOfService();
    this.notifier.send('maintenance', \`Door \${compartment.getId()} at \${this.name} did not open. Out of service.\`);
  }

  private newCode(): string {
    let code = this.codes.next();
    while (this.pickupCodes.has(code) || this.returnCodes.has(code)) {
      code = this.codes.next();
    }
    return code;
  }

  private static requireNew(parcel: Parcel): void {
    if (parcel.getStatus() !== 'CREATED') {
      throw new Error(\`\${parcel.getId()} is already \${parcel.getStatus()}\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that every method checks first and changes things last, and that a door is opened before anything is recorded. **Each object guards its own rule: the compartment one parcel per door, the parcel its life, and the station the order of steps.**\n\nNow let’s run three days at Koramangala Metro: four compartments, four deliveries and one return. The clock starts at 9 am on 10 March 2026. A small `attempt` helper prints the compartment that opened, or the reason for a refusal. Messages from the `Notifier` are printed indented.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Three days at one locker station.',
      code: `import java.util.function.Supplier;

public class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(LocalDateTime.of(2026, 3, 10, 9, 0));
        FakeDoors doors = new FakeDoors();
        List<Compartment> compartments = List.of(
                new Compartment("S1", Size.SMALL), new Compartment("S2", Size.SMALL),
                new Compartment("M1", Size.MEDIUM), new Compartment("L1", Size.LARGE));
        LockerStation station = new LockerStation("Koramangala Metro", compartments, new SmallestFitPicker(), doors,
                new SequenceCodes("482913", "105377", "660281", "319004"),
                (to, text) -> System.out.println("  Message to " + to + ": " + text), clock);

        Parcel p101 = new Parcel("P-101", Size.SMALL, "98765 43210");  // Meera
        Parcel p102 = new Parcel("P-102", Size.SMALL, "91234 56789");  // Kabir
        Parcel p103 = new Parcel("P-103", Size.MEDIUM, "99887 76655"); // Ravi
        Parcel p104 = new Parcel("P-104", Size.SMALL, "98450 11223");  // Asha
        Parcel r201 = new Parcel("R-201", Size.SMALL, "98450 11223");  // Asha's return

        System.out.println("-- " + clock.now());
        attempt("Deposit P-101", () -> station.deposit(p101));
        doors.jam("S2", 1);
        attempt("Deposit P-102", () -> station.deposit(p102));
        attempt("Deposit P-103", () -> station.deposit(p103));
        attempt("Deposit P-104", () -> station.deposit(p104));

        clock.advanceMinutes(2 * 60);
        System.out.println("-- " + clock.now());
        attempt("Meera types 111111", () -> station.pickUp("111111"));
        attempt("Meera types 482913", () -> station.pickUp("482913"));
        attempt("Meera types 482913 again", () -> station.pickUp("482913"));
        doors.jam("M1", 1);
        attempt("Kabir types 105377", () -> station.pickUp("105377"));
        attempt("Kabir types 105377 again", () -> station.pickUp("105377"));
        String dropCode = station.registerReturn(r201);
        attempt("Asha types " + dropCode, () -> station.dropReturn(dropCode));

        clock.advanceMinutes(70 * 60 + 20);
        System.out.println("-- " + clock.now());
        attempt("Ravi types 660281", () -> station.pickUp("660281"));

        clock.advanceMinutes(40);
        System.out.println("-- " + clock.now());
        System.out.println("Expired: " + ids(station.expireOverdue()));
        System.out.println("Courier collects: " + ids(station.collectForCourier()));
        station.returnToService("S2");
        station.status().forEach(System.out::println);
    }

    private static void attempt(String what, Supplier<String> action) {
        try {
            System.out.println(what + ": opened " + action.get());
        } catch (IllegalStateException e) {
            System.out.println(what + ": refused. " + e.getMessage());
        }
    }

    private static String ids(List<Parcel> parcels) {
        return parcels.stream().map(Parcel::getId).toList().toString();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function attempt(what: string, action: () => string): void {
  try {
    console.log(\`\${what}: opened \${action()}\`);
  } catch (e) {
    if (e instanceof Error) console.log(\`\${what}: refused. \${e.message}\`);
  }
}

function ids(parcels: readonly Parcel[]): string {
  return \`[\${parcels.map((p) => p.getId()).join(', ')}]\`;
}

const clock = new ManualClock(new Date('2026-03-10T09:00:00Z'));
const doors = new FakeDoors();
const compartments = [
  new Compartment('S1', 'SMALL'),
  new Compartment('S2', 'SMALL'),
  new Compartment('M1', 'MEDIUM'),
  new Compartment('L1', 'LARGE'),
];
const station = new LockerStation(
  'Koramangala Metro',
  compartments,
  new SmallestFitPicker(),
  doors,
  new SequenceCodes('482913', '105377', '660281', '319004'),
  { send: (to, text) => console.log(\`  Message to \${to}: \${text}\`) },
  clock,
);

const p101 = new Parcel('P-101', 'SMALL', '98765 43210'); // Meera
const p102 = new Parcel('P-102', 'SMALL', '91234 56789'); // Kabir
const p103 = new Parcel('P-103', 'MEDIUM', '99887 76655'); // Ravi
const p104 = new Parcel('P-104', 'SMALL', '98450 11223'); // Asha
const r201 = new Parcel('R-201', 'SMALL', '98450 11223'); // Asha's return

console.log(\`-- \${isoMinute(clock.now())}\`);
attempt('Deposit P-101', () => station.deposit(p101));
doors.jam('S2', 1);
attempt('Deposit P-102', () => station.deposit(p102));
attempt('Deposit P-103', () => station.deposit(p103));
attempt('Deposit P-104', () => station.deposit(p104));

clock.advanceMinutes(2 * 60);
console.log(\`-- \${isoMinute(clock.now())}\`);
attempt('Meera types 111111', () => station.pickUp('111111'));
attempt('Meera types 482913', () => station.pickUp('482913'));
attempt('Meera types 482913 again', () => station.pickUp('482913'));
doors.jam('M1', 1);
attempt('Kabir types 105377', () => station.pickUp('105377'));
attempt('Kabir types 105377 again', () => station.pickUp('105377'));
const dropCode = station.registerReturn(r201);
attempt(\`Asha types \${dropCode}\`, () => station.dropReturn(dropCode));

clock.advanceMinutes(70 * 60 + 20);
console.log(\`-- \${isoMinute(clock.now())}\`);
attempt('Ravi types 660281', () => station.pickUp('660281'));

clock.advanceMinutes(40);
console.log(\`-- \${isoMinute(clock.now())}\`);
console.log(\`Expired: \${ids(station.expireOverdue())}\`);
console.log(\`Courier collects: \${ids(station.collectForCourier())}\`);
station.returnToService('S2');
station.status().forEach((line) => console.log(line));`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Output (the same from the Java and TypeScript versions).',
      code: `-- 2026-03-10T09:00
  Message to 98765 43210: Parcel P-101 is at Koramangala Metro. Code 482913, valid until 2026-03-13T09:00.
Deposit P-101: opened S1
  Message to maintenance: Door S2 at Koramangala Metro did not open. Out of service.
  Message to 91234 56789: Parcel P-102 is at Koramangala Metro. Code 105377, valid until 2026-03-13T09:00.
Deposit P-102: opened M1
  Message to 99887 76655: Parcel P-103 is at Koramangala Metro. Code 660281, valid until 2026-03-13T09:00.
Deposit P-103: opened L1
Deposit P-104: refused. No free compartment fits a SMALL parcel
-- 2026-03-10T11:00
Meera types 111111: refused. Unknown code 111111
Meera types 482913: opened S1
Meera types 482913 again: refused. Unknown code 482913
  Message to maintenance: Door M1 at Koramangala Metro did not open. Out of service.
Kabir types 105377: refused. Door M1 did not open. Your code still works; please try again
Kabir types 105377 again: opened M1
  Message to 98450 11223: Return R-201: drop it at Koramangala Metro with code 319004.
Asha types 319004: opened S1
-- 2026-03-13T09:20
Ravi types 660281: refused. Code 660281 expired at 2026-03-13T09:00
-- 2026-03-13T10:00
  Message to 99887 76655: Parcel P-103 was not collected and is going back to the sender.
Expired: [P-103]
Courier collects: [R-201, P-103]
S1 SMALL: free
S2 SMALL: free
M1 MEDIUM: out of service
L1 LARGE: free`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Follow the doors first. `S2` stuck during a deposit, so maintenance heard about it and Kabir’s small parcel went into `M1` instead. `M1` then stuck once at pickup. Kabir’s code survived, and his second try worked. By the end a technician had fixed `S2`, while `M1` still waits for a check.\n\nNow follow the codes. Meera’s worked exactly once. Ravi’s stopped at 9 am on 13 March, and the keypad refused it at 9:20, before the 10 o’clock job had run. Asha’s return and Ravi’s expired parcel left together on the courier’s next visit. And `P-104` was refused before any door opened, because nothing free could fit it.',
    },
    {
      kind: 'think',
      question: 'A 6-digit code has a million possible values. Could someone stand at the keypad and guess Meera’s code? What would you add?',
      answer: 'Meera’s code alone is one in a million. But a guesser doesn’t care whose parcel opens. With 40 parcels waiting, each guess hits some code with a chance of 40 in a million, or 1 in 25,000. At one guess every 3 seconds that’s 1,200 guesses an hour: about a 1 in 20 chance of opening someone’s door every hour.\n\nSo count wrong codes per keypad and lock the keypad after, say, five wrong tries in a row, for longer each time. Locked for 30 minutes after every five misses, a guesser gets about 10 tries an hour, and the chance drops to about 1 in 2,500 an hour. That belongs in the station (or a small `KeypadGuard` class it calls before looking up the code), and it needs the clock to know when the lock ends. Codes must also come from `SecureRandom`, not a plain random generator, so the next code can’t be predicted from earlier ones.',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      caption: 'The main decisions, the pattern or principle behind each, and why.',
      columns: ['Decision', 'Pattern or principle', 'Why'],
      rows: [
        ['Choosing a box behind `CompartmentPicker`', '[Strategy](lesson:strategy), [Open/closed](lesson:open-closed)', 'Smallest fit is one rule. "Heavy parcels in the bottom row" would be another class, with no change to the station.'],
        ['Doors, SMS, codes and time behind interfaces', '[Dependency inversion](lesson:dependency-inversion), [Testability](lesson:designing-for-testability)', 'A test can jam a door, fix the codes and jump three days ahead. The demo prints the same output every run.'],
        ['Use up the code only after the door opens', 'Commit after the risky step', 'A stuck lock never traps a parcel behind a code that no longer works.'],
        ['`Parcel.moveTo` checks the state diagram', '[Encapsulation](lesson:encapsulation), [State diagrams](lesson:state-diagrams)', 'An expired parcel can’t be picked up and a picked-up one can’t expire, wherever the bug is.'],
        ['`Compartment.store` refuses a second parcel', 'Guard the invariant where the data lives', 'Even a bug in the station can’t record two parcels behind one door.'],
        ['Expiry checked at the keypad and by an hourly job', 'Exact rule, lazy cleanup', 'The rule is exact to the minute; the job does the SMS and status changes for everyone at once.'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** One option uses the [State](lesson:state) pattern, with a class per parcel state. With six states and almost no behavior per state, a `switch` that lists the allowed moves is shorter and just as safe.\n\nAnother lets the station mark the compartment as taken and send the SMS first, then open the door. It feels faster, but a stuck door would leave a code for an empty box. Opening first costs nothing, because the courier is standing right there.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'Big stations have two courier screens. Joseph and Imran arrive together, each with a small parcel, and `S2` is the last free small compartment. Each screen runs `deposit` on its own thread, and `deposit` checks and then acts: the check-then-act race from [Concurrency basics](lesson:concurrency-basics).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two couriers, one small compartment',
        width: 800,
        height: 440,
        nodes: [dT1, dT2, dS2, dM1],
        edges: [
          { id: 't1-s2', from: 't1', to: 's2' },
          { id: 't2-s2', from: 't2', to: 's2' },
          { id: 't2-m1', from: 't2', to: 'm1' },
        ],
        steps: [
          {
            title: 'Two scans at once',
            caption: 'Joseph scans `P-105` and Imran scans `P-106`, both small, at the same moment. First, with no lock.',
            focus: ['t1', 't2'],
            nodeState: { s2: { badge: 'free' }, m1: { badge: 'free' } },
          },
          {
            title: 'Joseph’s thread checks S2',
            caption: 'The picker on Joseph’s thread asks `S2` whether it’s free for a small parcel. It is.',
            focus: ['t1', 's2'],
            activeEdges: ['t1-s2'],
            packets: [
              { path: ['t1', 's2'], label: 'isFreeFor(SMALL)' },
              { path: ['s2', 't1'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Imran’s thread checks S2 too',
            caption: 'Before Joseph’s thread stores anything, Imran’s thread asks the same question and gets the same answer. Both now plan to use `S2`, and both open its door.',
            focus: ['t2', 's2'],
            activeEdges: ['t2-s2'],
            packets: [
              { path: ['t2', 's2'], label: 'isFreeFor(SMALL)' },
              { path: ['s2', 't2'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Joseph’s parcel is stored',
            caption: '`S2` now holds `P-105`.',
            focus: ['t1', 's2'],
            activeEdges: ['t1-s2'],
            nodeState: { s2: { tone: 'busy', badge: 'P-105' } },
            packets: [{ path: ['t1', 's2'], label: 'store(P-105)', tone: 'data' }],
          },
          {
            title: 'Imran’s store is refused',
            caption: 'This time `store` sees a parcel already inside and throws. With unluckier timing, both could even pass that check. Either way Imran’s deposit failed with `M1` free, and he stood at an open door that wasn’t his.',
            focus: ['t2', 's2'],
            activeEdges: ['t2-s2'],
            nodeState: { s2: { tone: 'error', badge: 'P-105' } },
            packets: [
              { path: ['t2', 's2'], label: 'store(P-106)' },
              { path: ['s2', 't2'], label: 'already holds', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Now with a lock',
            caption: 'Start again with `deposit` marked `synchronized`. Joseph’s thread gets the lock. Imran’s thread waits at the door of the method.',
            focus: ['t1', 't2'],
            nodeState: { t1: { tone: 'busy', badge: 'has lock' }, t2: { tone: 'warn', badge: 'waiting' }, s2: { badge: 'free' }, m1: { badge: 'free' } },
          },
          {
            title: 'Joseph finishes first',
            caption: 'Joseph’s thread picks `S2`, opens the door and stores `P-105`, all before anyone else can look. Then it releases the lock.',
            focus: ['t1', 's2'],
            activeEdges: ['t1-s2'],
            nodeState: { t2: { tone: 'warn', badge: 'waiting' }, s2: { tone: 'busy', badge: 'P-105' } },
            packets: [{ path: ['t1', 's2'], label: 'store(P-105)', tone: 'data' }],
          },
          {
            title: 'S2 is taken',
            caption: 'Imran’s thread gets the lock and asks `S2`. This time the answer is no.',
            focus: ['t2', 's2'],
            activeEdges: ['t2-s2'],
            nodeState: { s2: { tone: 'busy', badge: 'P-105' } },
            packets: [
              { path: ['t2', 's2'], label: 'isFreeFor(SMALL)' },
              { path: ['s2', 't2'], label: 'false', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'M1 fits',
            caption: 'The next smallest free fit is the medium box `M1`.',
            focus: ['t2', 'm1'],
            activeEdges: ['t2-m1'],
            nodeState: { s2: { tone: 'busy', badge: 'P-105' } },
            packets: [
              { path: ['t2', 'm1'], label: 'isFreeFor(SMALL)' },
              { path: ['m1', 't2'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Both parcels placed',
            caption: '`P-106` goes into `M1`. Both couriers succeed, and no door ever opens for two people. Being second costs Imran a bigger box, never a failed delivery.',
            focus: ['t2', 'm1', 's2'],
            activeEdges: ['t2-m1'],
            nodeState: { s2: { tone: 'busy', badge: 'P-105' }, m1: { tone: 'ok', badge: 'P-106' } },
            packets: [{ path: ['t2', 'm1'], label: 'store(P-106)', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The Java code marks every public method of `LockerStation` as `synchronized`. Then only one thread at a time runs any of them, so choosing, opening and storing happen as one step. One lock per station is plenty: only a handful of people use one station at a time, and each call is short. The TypeScript version needs no lock. JavaScript runs your code on one thread, and a function without `await` runs to the end before any other event is handled. These methods contain no `await`, so two deposits can’t interleave. If the door call became `await doors.open(...)`, the race would come back, and the TypeScript code would need an async lock ([Locks and synchronization](lesson:locks-and-synchronization)).\n\nWhen many stations share one central server, the lock moves into the database. A conditional update such as "set the parcel of S2 where it is still empty" succeeds for one courier and changes no rows for the other, who then tries the next compartment.',
    },
    {
      kind: 'list',
      items: [
        '**A door fails during a deposit:** the compartment goes out of service, maintenance is told, and the next compartment is tried.',
        '**A door fails during a pickup:** the compartment goes out of service for new parcels, and the code keeps working.',
        '**A door fails during the courier’s collection:** that compartment is skipped and reported; its parcel waits for the next visit.',
        '**No compartment fits:** refused before any door opens or any code is made. A return keeps its drop-off code for another try.',
        '**A code expires at exactly 9:00:** still valid at 9:00 sharp, refused a second later, because `isAfter` is strict.',
        '**The code generator repeats an active code:** `newCode` asks again.',
        '**Depositing a parcel twice, or picking up an expired one:** refused by `requireNew` and by the expiry check, with `Parcel.moveTo` as a last guard behind both.',
      ],
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'table',
      caption: 'Likely follow-up requirements and where each one plugs in.',
      columns: ['New requirement', 'Change'],
      rows: [
        ['Lock the keypad after wrong guesses', 'A `KeypadGuard` the station asks before looking up a code, counting failures per keypad with the clock.'],
        ['Heavy parcels in the bottom row', 'A new `CompartmentPicker` that also reads a `row` field on `Compartment`. The station doesn’t change.'],
        ['Extend the pickup time once', 'A method that replaces the `PickupCode` with a later `expiresAt`, if the parcel is still IN_LOCKER.'],
        ['A door sensor that checks a parcel is inside', 'Make `LockerDoors` report "closed with something inside", and store the parcel only after that.'],
        ['Many stations', 'A `LockerNetwork` that picks a station near the customer and then calls its `deposit`. Each station keeps its own rules.'],
      ],
    },
    {
      kind: 'text',
      text: 'Every extension lands in one class or one new class. **Pick the smallest box that fits, open the door before recording, and use up a code only when the door has really opened.**',
    },
  ],
  takeaways: [
    'Pick the smallest free compartment that fits, behind a `CompartmentPicker` strategy, so large boxes stay free for large parcels.',
    'Open the door first and record second: a code is used up only after its door really opened.',
    'Put doors, SMS, codes and time behind interfaces, so stuck locks and expiry can be tested exactly.',
    'Write the parcel’s states as a diagram, then let `Parcel.moveTo` refuse every move the diagram doesn’t show.',
    'Make choosing and storing one step with a lock, so two couriers never get the same compartment.',
  ],
  explainIt:
    'I’d first ask about sizes, code lifetime, uncollected parcels and returns. `Compartment` has a size and holds at most one parcel, and `Parcel` follows a state diagram from CREATED through IN_LOCKER to PICKED_UP, or to EXPIRED and SENT_BACK. A `CompartmentPicker` strategy chooses the smallest free fit. `LockerStation` deposits, sends a one-time code by SMS, and on pickup checks the code and its expiry, opens the door, and only then uses the code up. A door that fails takes its compartment out of service; on deposit we try the next one, on pickup the code keeps working. An hourly job expires codes, and the courier’s run collects expired parcels and returns together. Two couriers are handled by synchronizing the station, or a conditional update in a database.',
  references: [
    {
      title: 'Strategy',
      url: 'https://refactoring.guru/design-patterns/strategy',
      source: 'Refactoring.Guru',
      note: 'The pattern behind `CompartmentPicker`, with structure diagrams and examples in many languages.',
    },
    {
      title: 'SecureRandom (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/security/SecureRandom.html',
      source: 'Java SE 21 API documentation',
      note: 'The cryptographically strong random number generator a real `CodeGenerator` should use.',
    },
    {
      title: 'Synchronized Methods',
      url: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/syncmeth.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'Why two threads can’t interleave synchronized methods on the same object. Beginner level.',
    },
  ],
});
