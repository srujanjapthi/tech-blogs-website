import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const cSystem: DiagramNode = {
  id: 'sys',
  label: 'ElevatorSystem',
  kind: 'class',
  x: 150,
  y: 57,
  members: ['+ pressHallButton(floor, dir)', '+ pressCarButton(carId, floor)', '+ runFor(seconds: int): void'],
  info: '**ElevatorSystem** is the one entry point. Buttons call it, it keeps the clock, and it hands each request to the right car.',
};

const cCar: DiagramNode = {
  id: 'car',
  label: 'ElevatorCar',
  kind: 'class',
  x: 150,
  y: 254,
  members: [
    '- floor: int',
    '- heading: Direction',
    '- doorSecondsLeft: int',
    '---',
    '+ addRequest(r, now): boolean',
    '+ tick(now: int): List<Request>',
    '+ setStrategy(s): void',
  ],
  hidden: true,
  info: '**ElevatorCar** is one car. It knows its floor, the way it last moved, its door timer and its waiting requests. Each `tick` it moves one floor, counts down its open doors, or waits.',
};

const cRequest: DiagramNode = {
  id: 'req',
  label: 'Request',
  kind: 'class',
  stereotype: 'interface',
  x: 150,
  y: 441,
  members: ['+ boardsGoing(d: Direction): boolean'],
  hidden: true,
  info: '**Request** is one lit button. `boardsGoing` answers: would this person get on a car that leaves in direction `d`?',
};

const cCarCall: DiagramNode = {
  id: 'carcall',
  label: 'CarCall',
  kind: 'class',
  x: 80,
  y: 542,
  members: [],
  hidden: true,
  info: '**CarCall**: a button pressed inside a car. The person is already on board, so any direction serves it.',
};

const cHallCall: DiagramNode = {
  id: 'hallcall',
  label: 'HallCall',
  kind: 'class',
  x: 230,
  y: 542,
  members: [],
  hidden: true,
  info: '**HallCall**: an up or down button pressed on a landing. The person boards only a car going their way.',
};

const cDispatch: DiagramNode = {
  id: 'disp',
  label: 'DispatchStrategy',
  kind: 'class',
  stereotype: 'interface',
  x: 440,
  y: 50,
  members: ['+ choose(cars, call): ElevatorCar'],
  hidden: true,
  info: '**DispatchStrategy** answers one question: which car should take this hall call?',
};

const cNearest: DiagramNode = {
  id: 'nearest',
  label: 'NearestCarDispatch',
  kind: 'class',
  x: 705,
  y: 57,
  members: ['- floorCount: int', '---', '- cost(car, call): int'],
  hidden: true,
  info: '**NearestCarDispatch** picks the car with the lowest cost: its distance, plus a penalty if it is busy and not coming this way.',
};

const cSched: DiagramNode = {
  id: 'sched',
  label: 'SchedulingStrategy',
  kind: 'class',
  stereotype: 'interface',
  x: 540,
  y: 254,
  members: ['+ getName(): String', '+ nextStop(car: CarView): OptionalInt', '+ boarding(car: CarView): List<Request>'],
  hidden: true,
  info: '**SchedulingStrategy** decides the order of one car’s stops: where to stop next, and who gets on when the doors open.',
};

const cFcfs: DiagramNode = {
  id: 'fcfs',
  label: 'FcfsStrategy',
  kind: 'class',
  x: 410,
  y: 390,
  members: [],
  hidden: true,
  info: '**FcfsStrategy**: first come, first served. Always heads for the oldest request.',
};

const cSstf: DiagramNode = {
  id: 'sstf',
  label: 'SstfStrategy',
  kind: 'class',
  x: 540,
  y: 390,
  members: [],
  hidden: true,
  info: '**SstfStrategy**: shortest seek time first. Always heads for the nearest request.',
};

const cLook: DiagramNode = {
  id: 'look',
  label: 'LookStrategy',
  kind: 'class',
  x: 670,
  y: 390,
  members: [],
  hidden: true,
  info: '**LookStrategy**: keeps going one way while requests remain ahead, then turns around.',
};

/* ---------- Diagram 2: a hall call is dispatched ---------- */

const dCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the demo',
  kind: 'generic',
  x: 90,
  y: 200,
  w: 140,
  info: 'The demo program. Here it stands in for Meera, pressing the down button on floor 5.',
};

const dSys: DiagramNode = {
  id: 'dsys',
  label: 'system: ElevatorSystem',
  kind: 'object',
  x: 310,
  y: 200,
  w: 220,
  info: 'The building’s controller. The clock reads 2 seconds.',
};

const dNearest: DiagramNode = {
  id: 'dd',
  label: 'd: NearestCarDispatch',
  kind: 'object',
  x: 640,
  y: 200,
  w: 210,
  info: 'The dispatch strategy object. It only reads the cars; it never moves them.',
};

const dCarA: DiagramNode = {
  id: 'da',
  label: 'carA: ElevatorCar',
  kind: 'object',
  x: 640,
  y: 70,
  w: 190,
  info: 'Car A started on the ground floor. Ravi, inside, pressed 7, and the car has already taken the up call from floor 3.',
};

const dCarB: DiagramNode = {
  id: 'db',
  label: 'carB: ElevatorCar',
  kind: 'object',
  x: 640,
  y: 330,
  w: 190,
  info: 'Car B waits at floor 9 with nothing to do.',
};

/* ---------- Diagram 4: a lit button pressed again ---------- */

const kCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the demo',
  kind: 'generic',
  x: 90,
  y: 200,
  w: 140,
  info: 'Here the demo stands in for Kabir, pressing the down button on floor 5 that his mother already pressed.',
};

const kCarB: DiagramNode = {
  id: 'db',
  label: 'carB: ElevatorCar',
  kind: 'object',
  x: 640,
  y: 330,
  w: 190,
  info: 'Car B, still at floor 9. Meera’s down call from floor 5 is already in its pending list.',
};

/* ---------- Diagram 3: one tick of car A ---------- */

const tCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the demo',
  kind: 'generic',
  x: 150,
  y: 90,
  w: 140,
  info: 'The demo program. It lets time pass by calling `runFor`.',
};

const tSys: DiagramNode = {
  id: 'tsys',
  label: 'system: ElevatorSystem',
  kind: 'object',
  x: 150,
  y: 290,
  w: 220,
  info: 'Advances the clock one second at a time and ticks every car.',
};

const tCar: DiagramNode = {
  id: 'ta',
  label: 'carA: ElevatorCar',
  kind: 'object',
  x: 430,
  y: 290,
  w: 190,
  info: 'Car A. It owns its floor, heading, doors and waiting requests, and changes them itself.',
};

const tLook: DiagramNode = {
  id: 'tl',
  label: 'look: LookStrategy',
  kind: 'object',
  x: 680,
  y: 290,
  w: 190,
  info: 'Car A’s scheduling strategy. It looks at a read-only `CarView` and answers questions. It cannot move the car.',
};

const CAR_A_BEFORE = 'floor           = 2\nheading         = UP\ndoorSecondsLeft = 0\npending         = [car call 7, hall call 3 UP]';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 8:55 am in a ten-floor apartment tower in Pune, and everyone is leaving at once. On floor 5, Meera presses the down button. Her son Kabir’s school bus leaves at 9:05.\n\nThe tower has two lifts. Lift A is on floor 2, only three floors away, but as usual it’s going the wrong way: Ravi, back from his morning walk, pressed 7. Lift B is on floor 9, four floors away and empty. Which lift should come for Meera? And once a lift has six stops to make, in what order should it make them?\n\nMoving a box up and down is the easy part. **The hard part is deciding who goes where.**',
    },
    {
      kind: 'text',
      text: 'The first design most of us write puts both decisions inside one `Elevator` class, as a long `if` chain mixed into the code that moves the car. Then the residents’ association wants a different rule for the morning rush, and every rule change risks breaking the movement code. So we keep the two decisions apart, each behind its own small interface.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A courier office on one long road',
      text: 'Picture a courier office with two riders on one long road. When a shop calls for a pickup, the office decides which rider goes. Each rider then decides the order of the stops on their own list. A lift shaft is that road, standing on its end: the building picks a car for each call, and each car plans its own stops.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Car', meaning: 'One lift: the box that moves up and down the shaft. Two lifts means two cars.' },
        { term: 'Hall call', meaning: 'A button pressed on a landing, with a direction: "I’m on floor 5 and want to go down."' },
        { term: 'Car call', meaning: 'A button pressed inside a car: "stop at floor 7."' },
        { term: 'Dispatching', meaning: 'Choosing which car answers a hall call: the courier office picking a rider.' },
        { term: 'Scheduling', meaning: 'Choosing the order in which one car visits its stops: the rider planning a route.' },
        { term: 'Tick', meaning: 'One step of simulated time. Here one tick is one second, and a moving car travels one floor per tick.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'text',
      text: 'Before any class, pin down the scope, as [A method for any design problem](lesson:approach-to-lld-problems) recommends. These are the questions an interviewer expects, with the answers this design assumes.',
    },
    {
      kind: 'table',
      columns: ['Question', 'Answer for this design'],
      rows: [
        ['How many floors and cars?', 'Any number. The demo uses floors 0 (the ground floor) to 9 and two cars, like Meera’s tower.'],
        ['Do hall buttons have a direction?', 'Yes: up and down. Floor 9 has no up button, floor 0 no down button.'],
        ['What if someone presses a lit button again?', 'Nothing happens. A lit button stays lit until a car serves it.'],
        ['What should the system optimize?', 'Short waits, without making anyone wait forever. Floors traveled (energy) are tracked too.'],
        ['Real hardware or a simulation?', 'A simulation driven by a clock, so it can be tested and compared exactly.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** hall and car calls, one car per hall call, and a swappable stop-order rule per car (FCFS, SSTF or LOOK). A car moves one floor per second; doors open on arrival and stay open 2 more seconds. Waits and floors traveled are recorded.',
        '**Out of scope:** weight and capacity, emergency and fire modes, acceleration, door sensors and the motors themselves.',
      ],
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'table',
      columns: ['Entity', 'Responsibility'],
      rows: [
        ['`ElevatorSystem`', 'Entry point: accepts button presses, keeps the clock, ticks every car, prints what happens.'],
        ['`ElevatorCar`', 'One car: its floor, heading, doors and waiting requests. Moves itself one tick at a time.'],
        ['`Request`, `CarCall`, `HallCall`', 'A lit button, with the time it was pressed. Knows which direction of travel serves it.'],
        ['`DispatchStrategy`, `NearestCarDispatch`', 'Picks the car for each hall call.'],
        ['`SchedulingStrategy`, `FcfsStrategy`, `SstfStrategy`, `LookStrategy`', 'Picks the next stop of one car, and who boards there.'],
        ['`CarView`', 'A read-only snapshot of a car, the only thing a scheduling strategy sees.'],
        ['`Direction`', '`UP`, `DOWN` or `IDLE`.'],
      ],
    },
    { kind: 'heading', text: 'The two decisions' },
    {
      kind: 'text',
      text: '**Dispatching: which car comes?** This design uses a simple version of a classic rule called *nearest car*. Each car gets a cost. A car that is idle, or that will pass Meera’s floor going her way, costs its distance in floors. Any other car is busy elsewhere, so it costs its distance plus the building’s floor count. The cheapest car wins, and a busy car going the wrong way still gets the call when no other car exists. **Near is not enough. The car must also be coming your way.**',
    },
    {
      kind: 'text',
      text: '**Scheduling: in what order?** Once a car has several stops, it needs a rule for which comes next. The rules’ names come from disk scheduling, where a read head moves back and forth across a disk the way a car moves between floors:',
    },
    {
      kind: 'list',
      items: [
        '**FCFS** (first come, first served): always head for the oldest request. Floors with newer requests are passed without stopping.',
        '**SSTF** (shortest seek time first): always head for the nearest request, whatever its age. On a tie, keep going the current way; an idle car takes the older request. A far request can wait for a long time while nearer ones keep arriving. That is called **starvation**.',
        '**LOOK**: keep moving in the current direction while any request remains ahead. Stop on the way for car calls and for hall calls going the same way. At the last request in that direction, turn around. A hall call going the other way waits for the return trip, unless it is at the turning point.',
        '**SCAN** works like LOOK, except that it always travels to the top or bottom floor before turning. It is also called the *elevator algorithm*. LOOK saves the empty trips to the ends.',
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'How waits are measured',
      text: 'A request’s wait runs from the button press to the doors opening at its floor. For a car call, that includes the ride, because the person is already inside.',
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'text',
      text: 'Here’s the design, one piece at a time. Some methods show only parameter names; the code below has the full types. `CarView` and `Direction` stay out of the picture.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Elevator system: classes and relationships',
        width: 800,
        height: 560,
        nodes: [cSystem, cCar, cRequest, cCarCall, cHallCall, cDispatch, cNearest, cSched, cFcfs, cSstf, cLook],
        edges: [
          { id: 'sys-car', from: 'sys', to: 'car', relation: 'aggregation', fromLabel: '1', toLabel: '1..*', hidden: true },
          { id: 'car-req', from: 'car', to: 'req', relation: 'association', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'carcall-req', from: 'carcall', to: 'req', relation: 'implements', hidden: true },
          { id: 'hallcall-req', from: 'hallcall', to: 'req', relation: 'implements', hidden: true },
          { id: 'sys-disp', from: 'sys', to: 'disp', relation: 'association', hidden: true },
          { id: 'nearest-disp', from: 'nearest', to: 'disp', relation: 'implements', hidden: true },
          { id: 'car-sched', from: 'car', to: 'sched', relation: 'association', hidden: true },
          { id: 'fcfs-sched', from: 'fcfs', to: 'sched', relation: 'implements', hidden: true },
          { id: 'sstf-sched', from: 'sstf', to: 'sched', relation: 'implements', hidden: true },
          { id: 'look-sched', from: 'look', to: 'sched', relation: 'implements', hidden: true },
        ],
        steps: [
          {
            title: 'One entry point',
            caption: '`ElevatorSystem` is what the buttons talk to. Meera’s down button calls `pressHallButton`, Ravi’s button inside the car calls `pressCarButton`, and `runFor` lets simulated seconds pass.',
            focus: ['sys'],
          },
          {
            title: 'The system has cars',
            caption: 'The hollow diamond means aggregation: the system holds one or more cars, but the cars are created outside and handed in. Each car keeps its own floor, heading, door timer and list of waiting requests, and changes them only in `addRequest` and `tick`.',
            show: ['car', 'sys-car'],
            focus: ['sys', 'car'],
            activeEdges: ['sys-car'],
          },
          {
            title: 'A car holds its requests',
            caption: 'Each car refers to zero or more pending requests, oldest first. `Request` is an interface with one important question: would this person board a car leaving in a given direction?',
            show: ['req', 'car-req'],
            focus: ['car', 'req'],
            activeEdges: ['car-req'],
          },
          {
            title: 'Two kinds of button',
            caption: 'A `CarCall` boards a car going either way, since the person is already inside. A `HallCall` boards only a car going its direction. Each answers `boardsGoing` differently, so no code has to check which kind it holds.',
            show: ['carcall', 'hallcall', 'carcall-req', 'hallcall-req'],
            focus: ['req', 'carcall', 'hallcall'],
            activeEdges: ['carcall-req', 'hallcall-req'],
          },
          {
            title: 'Decision 1: which car?',
            caption: 'The system holds exactly one `DispatchStrategy`. When a hall button is pressed, the system asks it which car should go.',
            show: ['disp', 'sys-disp'],
            focus: ['sys', 'disp'],
            activeEdges: ['sys-disp'],
          },
          {
            title: 'Nearest car',
            caption: '`NearestCarDispatch` implements that interface with the cost rule described above. A different building could plug in a different rule without touching `ElevatorSystem`.',
            show: ['nearest', 'nearest-disp'],
            focus: ['disp', 'nearest'],
            activeEdges: ['nearest-disp'],
          },
          {
            title: 'Decision 2: which stop next?',
            caption: 'Each car holds one `SchedulingStrategy`. Before every move, and on arrival at every floor, the car asks it for the next stop. When the doors open, it asks who boards.',
            show: ['sched', 'car-sched'],
            focus: ['car', 'sched'],
            activeEdges: ['car-sched'],
          },
          {
            title: 'Three interchangeable rules',
            caption: 'FCFS, SSTF and LOOK each implement the same interface. The car never knows which one it has, so `setStrategy` can swap the rule at run time, the way the lab below does.',
            show: ['fcfs', 'sstf', 'look', 'fcfs-sched', 'sstf-sched', 'look-sched'],
            focus: ['sched', 'fcfs', 'sstf', 'look'],
            activeEdges: ['fcfs-sched', 'sstf-sched', 'look-sched'],
          },
          {
            title: 'Two decisions, two interfaces',
            caption: 'The whole design. The system picks a car through `DispatchStrategy`, each car picks its stops through `SchedulingStrategy`, and requests answer `boardsGoing` themselves. That’s the [Strategy](lesson:strategy) pattern used twice, and no class switches on a type.',
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flow: a hall call is dispatched' },
    {
      kind: 'text',
      text: 'Here’s Meera’s moment, call by call, taken from the demo further down. Two seconds into the run, she presses the down button on floor 5.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Pressing the down button on floor 5',
        width: 800,
        height: 400,
        nodes: [dCode, dSys, dNearest, dCarA, dCarB],
        edges: [
          { id: 'c-s', from: 'code', to: 'dsys' },
          { id: 's-d', from: 'dsys', to: 'dd' },
          { id: 'd-a', from: 'dd', to: 'da' },
          { id: 'd-b', from: 'dd', to: 'db' },
          { id: 's-b', from: 'dsys', to: 'db' },
        ],
        steps: [
          {
            title: 'Where the cars are',
            caption: 'Two seconds in. Car A is at floor 2 heading up, with two requests: Ravi’s 7, and an up call from floor 3. Car B is idle at floor 9.',
            focus: ['da', 'db'],
            inspect: [
              { label: 'carA', content: 'floor   = 2\nheading = UP\npending = [car call 7, hall call 3 UP]', language: 'text' },
              { label: 'carB', content: 'floor   = 9\nheading = IDLE\npending = []', language: 'text' },
            ],
          },
          {
            title: 'The button is pressed',
            caption: 'Meera presses down. Your code calls `pressHallButton(5, DOWN)` on the system.',
            focus: ['code', 'dsys'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'dsys'], label: 'press(5, DOWN)' }],
          },
          {
            title: 'A request is created',
            caption: 'The system checks that floor 5 exists and has a down button, then creates a `HallCall` stamped with the current time. It asks the cars whether one already has this button lit. Neither does, so the call needs a car.',
            focus: ['dsys'],
            inspect: [{ label: 'New request', content: 'HallCall(floor = 5, direction = DOWN, createdAt = 2)', language: 'text' }],
          },
          {
            title: 'Ask the dispatch strategy',
            caption: 'The system passes the list of cars and the new call to its `DispatchStrategy`.',
            focus: ['dsys', 'dd'],
            activeEdges: ['s-d'],
            packets: [{ path: ['dsys', 'dd'], label: 'choose(cars, call)' }],
          },
          {
            title: 'Cost of car A',
            caption: 'Car A is only 3 floors away, but it’s heading up and Meera wants to go down. It won’t stop for her on this trip, so it gets the busy penalty: 3 + 10 = 13.',
            focus: ['dd', 'da'],
            activeEdges: ['d-a'],
            nodeState: { da: { tone: 'warn', badge: 'cost 13' } },
            packets: [{ path: ['dd', 'da'], label: 'floor, heading', tone: 'data' }],
          },
          {
            title: 'Cost of car B',
            caption: 'Car B is idle, so its cost is just its distance: 4 floors.',
            focus: ['dd', 'db'],
            activeEdges: ['d-b'],
            nodeState: { db: { tone: 'ok', badge: 'cost 4' } },
            packets: [{ path: ['dd', 'db'], label: 'floor, heading', tone: 'data' }],
          },
          {
            title: 'Car B wins',
            caption: 'The lowest cost wins, so the strategy returns car B, and the system prints the choice.',
            focus: ['dsys', 'dd'],
            activeEdges: ['s-d'],
            packets: [{ path: ['dd', 'dsys'], label: 'carB', tone: 'response' }],
            inspect: [{ label: 'Console', content: '  2 s  hall call 5 DOWN -> car B', language: 'text' }],
          },
          {
            title: 'Car B gets the request',
            caption: 'The system calls `addRequest(call, 2)` on car B. Its doors are closed, so the call simply joins its pending list, and the method returns false: nobody boarded on the spot.',
            focus: ['dsys', 'db'],
            activeEdges: ['s-b'],
            packets: [
              { path: ['dsys', 'db'], label: 'addRequest(call)' },
              { path: ['db', 'dsys'], label: 'false', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'carB', content: 'floor   = 9\nheading = IDLE\npending = [hall call 5 DOWN]', language: 'text' }],
          },
          {
            title: 'Meera waits for car B',
            caption: '`pressHallButton` returns, and Meera’s button stays lit. On its next tick car B starts down, and its doors open for her at floor 5 at 6 s. The nearer car lost because it was going the wrong way.',
            focus: ['code', 'dsys'],
            activeEdges: ['c-s'],
            nodeState: { db: { tone: 'busy', badge: 'next stop: 5' } },
            packets: [{ path: ['dsys', 'code'], label: 'returns', tone: 'response' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flow: one tick of a car' },
    {
      kind: 'text',
      text: 'Now follow car A through one second, from 2 s to 3 s. It runs LOOK, and it’s about to pick up Lakshmi, who cooks for two families in the tower and is going from floor 3 to floor 6. The car asks its strategy twice: before moving, and on arrival.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Car A reaches floor 3 and opens its doors',
        width: 800,
        height: 380,
        nodes: [tCode, tSys, tCar, tLook],
        edges: [
          { id: 'c-s', from: 'code', to: 'tsys' },
          { id: 's-a', from: 'tsys', to: 'ta' },
          { id: 'a-l', from: 'ta', to: 'tl' },
        ],
        steps: [
          {
            title: 'Before the tick',
            caption: 'Car A is between stops at floor 2. It’s heading up to answer Lakshmi’s up call on floor 3, and Ravi, inside, wants floor 7.',
            focus: ['ta'],
            inspect: [{ label: 'carA', content: CAR_A_BEFORE, language: 'text' }],
          },
          {
            title: 'Time passes',
            caption: 'Your code calls `runFor(2)`: two simulated seconds, one tick each.',
            focus: ['code', 'tsys'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'tsys'], label: 'runFor(2)' }],
          },
          {
            title: 'The system ticks car A',
            caption: 'The clock moves to 3 seconds, and the system calls `tick(3)` on each car. Car B gets its own tick in the same loop (not shown).',
            focus: ['tsys', 'ta'],
            activeEdges: ['s-a'],
            packets: [{ path: ['tsys', 'ta'], label: 'tick(3)' }],
          },
          {
            title: 'Where to next? LOOK says 3',
            caption: 'The doors are closed, so the car asks its strategy for the next stop, passing a `CarView`: a read-only copy of its floor, heading and pending requests. LOOK scans upward from floor 2. Floor 3 has an up call and the car is going up, so Lakshmi will board. It answers 3.',
            focus: ['ta', 'tl'],
            activeEdges: ['a-l'],
            packets: [
              { path: ['ta', 'tl'], label: 'nextStop(view)' },
              { path: ['tl', 'ta'], label: '3', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'CarView', content: 'floor   = 2\nheading = UP\npending = [car call 7, hall call 3 UP]', language: 'text' }],
          },
          {
            title: 'The car moves one floor',
            caption: 'The target is above, so the car sets its heading to `UP`, moves to floor 3 and counts one more floor traveled.',
            focus: ['ta'],
            nodeState: { ta: { tone: 'busy', badge: 'floor 3' } },
            inspect: [{ label: 'carA', content: 'floor           = 3\nheading         = UP\nfloorsTraveled  = 3', language: 'text' }],
          },
          {
            title: 'Stop here? Yes',
            caption: 'On arrival the car asks again, and LOOK answers 3: the floor it’s on. So the car stops in this same tick. Had the answer been another floor, it would have passed this one without stopping. That’s how FCFS skips floors.',
            focus: ['ta', 'tl'],
            activeEdges: ['a-l'],
            packets: [
              { path: ['ta', 'tl'], label: 'nextStop(view)' },
              { path: ['tl', 'ta'], label: '3', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Who gets on?',
            caption: 'The car asks `boarding(view)`. LOOK returns the requests at this floor that fit the car’s direction: Lakshmi’s up call. A down call here would wait for the trip back, since Ravi’s 7 is still ahead.',
            focus: ['ta', 'tl'],
            activeEdges: ['a-l'],
            packets: [
              { path: ['ta', 'tl'], label: 'boarding(view)' },
              { path: ['tl', 'ta'], label: '[hall call 3 UP]', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Doors open',
            caption: 'The car removes the up call, records its wait (pressed at 1 s, served at 3 s), and sets the door timer to 2. It returns the served request to the system.',
            focus: ['tsys', 'ta'],
            activeEdges: ['s-a'],
            nodeState: { ta: { tone: 'ok', badge: 'doors open' } },
            packets: [{ path: ['ta', 'tsys'], label: '[hall call 3 UP]', tone: 'response' }],
            inspect: [{ label: 'carA', content: 'floor           = 3\ndoorSecondsLeft = 2\npending         = [car call 7]', language: 'text' }],
          },
          {
            title: 'The system logs the stop',
            caption: 'The list isn’t empty, so the system prints the stop. Lakshmi steps in.',
            focus: ['tsys'],
            inspect: [{ label: 'Console', content: '  3 s  car A opens at 3: hall call 3 UP (waited 2 s)', language: 'text' }],
          },
          {
            title: 'The second tick: doors only',
            caption: 'The clock moves to 4 seconds, and the system calls `tick(4)`. The doors are open, so the car only counts its timer down from 2 to 1 and returns an empty list. Nothing to log.',
            focus: ['tsys', 'ta'],
            activeEdges: ['s-a'],
            nodeState: { ta: { tone: 'busy', badge: 'doors: 1 s left' } },
            packets: [
              { path: ['tsys', 'ta'], label: 'tick(4)' },
              { path: ['ta', 'tsys'], label: '[]', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'carA', content: 'floor           = 3\ndoorSecondsLeft = 1\npending         = [car call 7]', language: 'text' }],
          },
          {
            title: 'Two seconds done',
            caption: '`runFor(2)` returns, and Lakshmi presses 6 inside the car. Each tick did exactly one thing, move and stop or count down the doors, and only the car changed its own state. LOOK just answered questions.',
            focus: ['code', 'tsys'],
            activeEdges: ['c-s'],
            packets: [{ path: ['tsys', 'code'], label: 'returns', tone: 'response' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'Now the code, smallest pieces first. `Direction` says which way a car is going; a car with nothing to do is `IDLE`. The helper methods keep direction arithmetic in one place, so no other class compares floors with `>` and `<` by hand.\n\nTypeScript enums can’t have methods, so the TypeScript version is a union type plus four small functions with the same names.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Direction.java',
      caption: 'Which way a car is going, or IDLE.',
      code: `public enum Direction {
    UP, DOWN, IDLE;

    public Direction opposite() {
        return switch (this) {
            case UP -> DOWN;
            case DOWN -> UP;
            case IDLE -> IDLE;
        };
    }

    /** How the floor number changes for one floor of travel. */
    public int step() {
        return switch (this) {
            case UP -> 1;
            case DOWN -> -1;
            case IDLE -> 0;
        };
    }

    /** True if floor lies further along this direction than from. */
    public boolean isBeyond(int floor, int from) {
        return switch (this) {
            case UP -> floor > from;
            case DOWN -> floor < from;
            case IDLE -> false;
        };
    }

    public static Direction toward(int from, int to) {
        return to > from ? UP : DOWN;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'direction.ts',
          code: `type Direction = 'UP' | 'DOWN' | 'IDLE';

function opposite(direction: Direction): Direction {
  if (direction === 'UP') return 'DOWN';
  if (direction === 'DOWN') return 'UP';
  return 'IDLE';
}

/** How the floor number changes for one floor of travel. */
function step(direction: Direction): number {
  if (direction === 'UP') return 1;
  if (direction === 'DOWN') return -1;
  return 0;
}

/** True if floor lies further along this direction than from. */
function isBeyond(direction: Direction, floor: number, from: number): boolean {
  if (direction === 'UP') return floor > from;
  if (direction === 'DOWN') return floor < from;
  return false;
}

function toward(from: number, to: number): Direction {
  return to > from ? 'UP' : 'DOWN';
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Request` is the promise every lit button keeps. `boardsGoing` is the question LOOK needs answered. `isSameButton` lets the system ignore Kabir pressing the lit down button five more times.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Request.java',
      caption: 'A lit button, waiting for a car.',
      code: `public interface Request {
    int floor();

    /** The second the button was pressed. */
    int createdAt();

    /** Would this person board a car that leaves in this direction? */
    boolean boardsGoing(Direction leaving);

    boolean isSameButton(Request other);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'request.ts',
          code: `interface Request {
  readonly floor: number;
  /** The second the button was pressed. */
  readonly createdAt: number;
  /** Would this person board a car that leaves in this direction? */
  boardsGoing(leaving: Direction): boolean;
  isSameButton(other: Request): boolean;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The two kinds of request are value objects, so the Java versions are records (see [Entities, value objects and immutability](lesson:entities-and-value-objects)). A record gets accessor methods named after its fields, such as `floor()`. The TypeScript versions use public read-only fields with the same names.\n\nA car call boards whichever way the car leaves: like Ravi, the person is already inside.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CarCall.java',
      caption: 'A button pressed inside a car.',
      code: `public record CarCall(int floor, int createdAt) implements Request {
    @Override
    public boolean boardsGoing(Direction leaving) {
        return true;
    }

    @Override
    public boolean isSameButton(Request other) {
        return other instanceof CarCall call && call.floor() == floor;
    }

    @Override
    public String toString() {
        return "car call " + floor;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'carCall.ts',
          code: `class CarCall implements Request {
  readonly floor: number;
  readonly createdAt: number;

  constructor(floor: number, createdAt: number) {
    this.floor = floor;
    this.createdAt = createdAt;
  }

  boardsGoing(_leaving: Direction): boolean {
    return true;
  }

  isSameButton(other: Request): boolean {
    return other instanceof CarCall && other.floor === this.floor;
  }

  toString(): string {
    return \`car call \${this.floor}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A hall call carries a direction, and it boards only a car leaving that way. The compact constructor rejects `IDLE`, since no landing has an "idle" button.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'HallCall.java',
      caption: 'An up or down button on a landing.',
      code: `public record HallCall(int floor, Direction direction, int createdAt) implements Request {
    public HallCall {
        if (direction == Direction.IDLE) {
            throw new IllegalArgumentException("a hall call goes UP or DOWN");
        }
    }

    @Override
    public boolean boardsGoing(Direction leaving) {
        return leaving == direction;
    }

    @Override
    public boolean isSameButton(Request other) {
        return other instanceof HallCall call && call.floor() == floor && call.direction() == direction;
    }

    @Override
    public String toString() {
        return "hall call " + floor + " " + direction;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'hallCall.ts',
          code: `class HallCall implements Request {
  readonly floor: number;
  readonly direction: Direction;
  readonly createdAt: number;

  constructor(floor: number, direction: Direction, createdAt: number) {
    if (direction === 'IDLE') {
      throw new RangeError('a hall call goes UP or DOWN');
    }
    this.floor = floor;
    this.direction = direction;
    this.createdAt = createdAt;
  }

  boardsGoing(leaving: Direction): boolean {
    return leaving === this.direction;
  }

  isSameButton(other: Request): boolean {
    return other instanceof HallCall && other.floor === this.floor && other.direction === this.direction;
  }

  toString(): string {
    return \`hall call \${this.floor} \${this.direction}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`CarView` is all a scheduling strategy may see: the car’s floor, its heading and a copy of its pending requests, oldest first. A strategy can’t move the car or change its list, and a test can build a view by hand. `heading` is the direction of the car’s last move, or `IDLE` once it has run out of work; LOOK uses it to decide whether to keep going.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CarView.java',
      caption: 'A read-only snapshot of one car.',
      code: `import java.util.List;

public record CarView(int floor, Direction heading, List<Request> pending) {
    public CarView {
        pending = List.copyOf(pending);
    }

    public List<Request> requestsAt(int atFloor) {
        return pending.stream().filter(r -> r.floor() == atFloor).toList();
    }

    public boolean hasRequestBeyond(int fromFloor, Direction direction) {
        return pending.stream().anyMatch(r -> direction.isBeyond(r.floor(), fromFloor));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'carView.ts',
          code: `class CarView {
  readonly floor: number;
  readonly heading: Direction;
  readonly pending: readonly Request[];

  constructor(floor: number, heading: Direction, pending: readonly Request[]) {
    this.floor = floor;
    this.heading = heading;
    this.pending = [...pending];
  }

  requestsAt(atFloor: number): Request[] {
    return this.pending.filter((r) => r.floor === atFloor);
  }

  hasRequestBeyond(fromFloor: number, direction: Direction): boolean {
    return this.pending.some((r) => isBeyond(direction, r.floor, fromFloor));
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The scheduling contract has two questions. `nextStop` returns the floor to stop at next, or nothing when there is no work. Java says "maybe a number" with `OptionalInt`; TypeScript uses `number | null`. `boarding` returns who gets on when the doors open.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SchedulingStrategy.java',
      caption: 'The rule that orders one car’s stops.',
      code: `import java.util.OptionalInt;

public interface SchedulingStrategy {
    String getName();

    /** The floor where the car should stop next, or empty when there is nothing to do. */
    OptionalInt nextStop(CarView car);

    /** The requests at the car's floor that are served when its doors open there. */
    List<Request> boarding(CarView car);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'schedulingStrategy.ts',
          code: `interface SchedulingStrategy {
  getName(): string;
  /** The floor where the car should stop next, or null when there is nothing to do. */
  nextStop(car: CarView): number | null;
  /** The requests at the car's floor that are served when its doors open there. */
  boarding(car: CarView): Request[];
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'FCFS is the simplest rule: the next stop is always the oldest request. When the doors open, everyone waiting at that floor gets on, whichever way they are going.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FcfsStrategy.java',
      caption: 'First come, first served.',
      code: `public class FcfsStrategy implements SchedulingStrategy {
    @Override
    public String getName() {
        return "FCFS";
    }

    @Override
    public OptionalInt nextStop(CarView car) {
        if (car.pending().isEmpty()) {
            return OptionalInt.empty();
        }
        return OptionalInt.of(car.pending().get(0).floor());
    }

    @Override
    public List<Request> boarding(CarView car) {
        return car.requestsAt(car.floor());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'fcfsStrategy.ts',
          code: `class FcfsStrategy implements SchedulingStrategy {
  getName(): string {
    return 'FCFS';
  }

  nextStop(car: CarView): number | null {
    const oldest = car.pending[0];
    return oldest === undefined ? null : oldest.floor;
  }

  boarding(car: CarView): Request[] {
    return car.requestsAt(car.floor);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'SSTF picks the nearest request. Notice the tie rule in `isBetter`: between two floors at the same distance, prefer the one ahead in the current direction. Otherwise the older request wins, because the loop visits requests oldest first and only replaces `best` with a strictly better one.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SstfStrategy.java',
      caption: 'Shortest seek time first.',
      code: `public class SstfStrategy implements SchedulingStrategy {
    @Override
    public String getName() {
        return "SSTF";
    }

    @Override
    public OptionalInt nextStop(CarView car) {
        Request best = null;
        for (Request r : car.pending()) {
            if (best == null || isBetter(car, r, best)) {
                best = r;
            }
        }
        return best == null ? OptionalInt.empty() : OptionalInt.of(best.floor());
    }

    @Override
    public List<Request> boarding(CarView car) {
        return car.requestsAt(car.floor());
    }

    private boolean isBetter(CarView car, Request r, Request best) {
        int distance = Math.abs(r.floor() - car.floor());
        int bestDistance = Math.abs(best.floor() - car.floor());
        if (distance != bestDistance) {
            return distance < bestDistance;
        }
        return r.floor() != best.floor() && car.heading().isBeyond(r.floor(), car.floor());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'sstfStrategy.ts',
          code: `class SstfStrategy implements SchedulingStrategy {
  getName(): string {
    return 'SSTF';
  }

  nextStop(car: CarView): number | null {
    let best: Request | null = null;
    for (const r of car.pending) {
      if (best === null || this.isBetter(car, r, best)) {
        best = r;
      }
    }
    return best === null ? null : best.floor;
  }

  boarding(car: CarView): Request[] {
    return car.requestsAt(car.floor);
  }

  private isBetter(car: CarView, r: Request, best: Request): boolean {
    const distance = Math.abs(r.floor - car.floor);
    const bestDistance = Math.abs(best.floor - car.floor);
    if (distance !== bestDistance) {
      return distance < bestDistance;
    }
    return r.floor !== best.floor && isBeyond(car.heading, r.floor, car.floor);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'LOOK has the most logic, so read `boards` first. A request boards a car leaving in some direction if it goes that way (a car call always does), or if nothing is waiting beyond this floor in that direction. In the second case the car turns around here anyway.\n\n`firstStop` walks floor by floor from the car in one direction and returns the first floor where someone would board. It gives up once no request lies beyond. An idle car sets off toward the oldest request.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LookStrategy.java',
      caption: 'Sweep one way while work remains ahead, then turn.',
      code: `public class LookStrategy implements SchedulingStrategy {
    @Override
    public String getName() {
        return "LOOK";
    }

    @Override
    public OptionalInt nextStop(CarView car) {
        if (car.pending().isEmpty()) {
            return OptionalInt.empty();
        }
        Direction heading = car.heading();
        if (heading == Direction.IDLE) {
            if (!car.requestsAt(car.floor()).isEmpty()) {
                return OptionalInt.of(car.floor());
            }
            int oldest = car.pending().get(0).floor();
            return firstStop(car, Direction.toward(car.floor(), oldest));
        }
        OptionalInt ahead = firstStop(car, heading);
        return ahead.isPresent() ? ahead : firstStop(car, heading.opposite());
    }

    @Override
    public List<Request> boarding(CarView car) {
        List<Request> here = car.requestsAt(car.floor());
        if (car.heading() == Direction.IDLE) {
            return here;
        }
        return here.stream().filter(r -> boards(car, r, car.floor(), car.heading())).toList();
    }

    private OptionalInt firstStop(CarView car, Direction direction) {
        for (int floor = car.floor(); ; floor += direction.step()) {
            for (Request r : car.requestsAt(floor)) {
                if (boards(car, r, floor, direction)) {
                    return OptionalInt.of(floor);
                }
            }
            if (!car.hasRequestBeyond(floor, direction)) {
                return OptionalInt.empty();
            }
        }
    }

    private boolean boards(CarView car, Request r, int floor, Direction direction) {
        return r.boardsGoing(direction) || !car.hasRequestBeyond(floor, direction);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'lookStrategy.ts',
          code: `class LookStrategy implements SchedulingStrategy {
  getName(): string {
    return 'LOOK';
  }

  nextStop(car: CarView): number | null {
    const oldest = car.pending[0];
    if (oldest === undefined) {
      return null;
    }
    if (car.heading === 'IDLE') {
      if (car.requestsAt(car.floor).length > 0) {
        return car.floor;
      }
      return this.firstStop(car, toward(car.floor, oldest.floor));
    }
    return this.firstStop(car, car.heading) ?? this.firstStop(car, opposite(car.heading));
  }

  boarding(car: CarView): Request[] {
    const here = car.requestsAt(car.floor);
    if (car.heading === 'IDLE') {
      return here;
    }
    return here.filter((r) => this.boards(car, r, car.floor, car.heading));
  }

  private firstStop(car: CarView, direction: Direction): number | null {
    for (let floor = car.floor; ; floor += step(direction)) {
      for (const r of car.requestsAt(floor)) {
        if (this.boards(car, r, floor, direction)) {
          return floor;
        }
      }
      if (!car.hasRequestBeyond(floor, direction)) {
        return null;
      }
    }
  }

  private boards(car: CarView, r: Request, floor: number, direction: Direction): boolean {
    return r.boardsGoing(direction) || !car.hasRequestBeyond(floor, direction);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'SCAN would differ in one place: the car keeps going to the top or bottom floor before turning, so it needs the building’s floor count. LOOK needs only the requests, which makes it the simpler choice here.',
    },
    {
      kind: 'text',
      text: '`ElevatorCar` is where state changes. `tick` does exactly one thing per second: count down open doors, wait, or move one floor. After a move it asks the strategy again, and stops in the same tick if the answer is this floor. `addRequest` handles one more case: a request at the car’s floor while its doors are open boards at once, if the strategy agrees.\n\nNotice what’s missing: no `if` on which strategy is in use.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ElevatorCar.java',
      caption: 'One car: its state, and one second of behavior.',
      code: `import java.util.ArrayList;

public class ElevatorCar {
    public static final int DOOR_SECONDS = 2;

    private final String id;
    private final List<Request> pending = new ArrayList<>();
    private SchedulingStrategy strategy;
    private int floor;
    private Direction heading = Direction.IDLE;
    private int doorSecondsLeft;
    private int floorsTraveled;
    private int servedCount;
    private int totalWait;
    private int longestWait;

    public ElevatorCar(String id, int floor, SchedulingStrategy strategy) {
        this.id = id;
        this.floor = floor;
        this.strategy = strategy;
    }

    public String getId() {
        return id;
    }

    public int getFloor() {
        return floor;
    }

    public Direction getHeading() {
        return heading;
    }

    public boolean isDoorOpen() {
        return doorSecondsLeft > 0;
    }

    public boolean hasRequests() {
        return !pending.isEmpty();
    }

    public boolean hasRequest(Request request) {
        return pending.stream().anyMatch(r -> r.isSameButton(request));
    }

    public void setStrategy(SchedulingStrategy strategy) {
        this.strategy = strategy;
    }

    /** Returns true if the doors were open at that floor and the person boarded at once. */
    public boolean addRequest(Request request, int now) {
        if (hasRequest(request)) {
            return false;
        }
        pending.add(request);
        if (isDoorOpen() && request.floor() == floor && strategy.boarding(view()).contains(request)) {
            complete(List.of(request), now);
            return true;
        }
        return false;
    }

    /** One second passes. Returns the requests served if the doors opened. */
    public List<Request> tick(int now) {
        if (pending.isEmpty()) {
            heading = Direction.IDLE;
        }
        if (doorSecondsLeft > 0) {
            doorSecondsLeft--;
            return List.of();
        }
        OptionalInt target = strategy.nextStop(view());
        if (target.isEmpty()) {
            return List.of();
        }
        if (target.getAsInt() != floor) {
            heading = Direction.toward(floor, target.getAsInt());
            floor += heading.step();
            floorsTraveled++;
            if (strategy.nextStop(view()).orElse(-1) != floor) {
                return List.of();
            }
        }
        List<Request> boarding = strategy.boarding(view());
        complete(boarding, now);
        doorSecondsLeft = DOOR_SECONDS;
        return boarding;
    }

    public int getFloorsTraveled() {
        return floorsTraveled;
    }

    public double getAverageWait() {
        return servedCount == 0 ? 0 : (double) totalWait / servedCount;
    }

    public int getLongestWait() {
        return longestWait;
    }

    private CarView view() {
        return new CarView(floor, heading, pending);
    }

    private void complete(List<Request> served, int now) {
        for (Request r : served) {
            pending.remove(r);
            int wait = now - r.createdAt();
            servedCount++;
            totalWait += wait;
            longestWait = Math.max(longestWait, wait);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'elevatorCar.ts',
          code: `class ElevatorCar {
  static readonly DOOR_SECONDS = 2;

  private readonly id: string;
  private readonly pending: Request[] = [];
  private strategy: SchedulingStrategy;
  private floor: number;
  private heading: Direction = 'IDLE';
  private doorSecondsLeft = 0;
  private floorsTraveled = 0;
  private servedCount = 0;
  private totalWait = 0;
  private longestWait = 0;

  constructor(id: string, floor: number, strategy: SchedulingStrategy) {
    this.id = id;
    this.floor = floor;
    this.strategy = strategy;
  }

  getId(): string {
    return this.id;
  }

  getFloor(): number {
    return this.floor;
  }

  getHeading(): Direction {
    return this.heading;
  }

  isDoorOpen(): boolean {
    return this.doorSecondsLeft > 0;
  }

  hasRequests(): boolean {
    return this.pending.length > 0;
  }

  hasRequest(request: Request): boolean {
    return this.pending.some((r) => r.isSameButton(request));
  }

  setStrategy(strategy: SchedulingStrategy): void {
    this.strategy = strategy;
  }

  /** Returns true if the doors were open at that floor and the person boarded at once. */
  addRequest(request: Request, now: number): boolean {
    if (this.hasRequest(request)) {
      return false;
    }
    this.pending.push(request);
    if (this.isDoorOpen() && request.floor === this.floor && this.strategy.boarding(this.view()).includes(request)) {
      this.complete([request], now);
      return true;
    }
    return false;
  }

  /** One second passes. Returns the requests served if the doors opened. */
  tick(now: number): Request[] {
    if (this.pending.length === 0) {
      this.heading = 'IDLE';
    }
    if (this.doorSecondsLeft > 0) {
      this.doorSecondsLeft--;
      return [];
    }
    const target = this.strategy.nextStop(this.view());
    if (target === null) {
      return [];
    }
    if (target !== this.floor) {
      this.heading = toward(this.floor, target);
      this.floor += step(this.heading);
      this.floorsTraveled++;
      if (this.strategy.nextStop(this.view()) !== this.floor) {
        return [];
      }
    }
    const boarding = this.strategy.boarding(this.view());
    this.complete(boarding, now);
    this.doorSecondsLeft = ElevatorCar.DOOR_SECONDS;
    return boarding;
  }

  getFloorsTraveled(): number {
    return this.floorsTraveled;
  }

  getAverageWait(): number {
    return this.servedCount === 0 ? 0 : this.totalWait / this.servedCount;
  }

  getLongestWait(): number {
    return this.longestWait;
  }

  private view(): CarView {
    return new CarView(this.floor, this.heading, this.pending);
  }

  private complete(served: readonly Request[], now: number): void {
    for (const r of served) {
      this.pending.splice(this.pending.indexOf(r), 1);
      const wait = now - r.createdAt;
      this.servedCount++;
      this.totalWait += wait;
      this.longestWait = Math.max(this.longestWait, wait);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The dispatch contract is a single method: given the cars and a hall call, return a car.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DispatchStrategy.java',
      caption: 'The rule that picks a car for each hall call.',
      code: `public interface DispatchStrategy {
    ElevatorCar choose(List<ElevatorCar> cars, HallCall call);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'dispatchStrategy.ts',
          code: `interface DispatchStrategy {
  choose(cars: readonly ElevatorCar[], call: HallCall): ElevatorCar;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`NearestCarDispatch` turns the nearest-car rule into a cost. "On the way" means the car is busy, already heading the caller’s direction, and has not yet passed the floor. Its estimate assumes LOOK cars, which really do stop for such calls. On a tie, the first car in the list wins.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NearestCarDispatch.java',
      caption: 'Cheapest car wins: distance, plus a penalty for a busy car going elsewhere.',
      code: `public class NearestCarDispatch implements DispatchStrategy {
    private final int floorCount;

    public NearestCarDispatch(int floorCount) {
        this.floorCount = floorCount;
    }

    @Override
    public ElevatorCar choose(List<ElevatorCar> cars, HallCall call) {
        ElevatorCar best = null;
        for (ElevatorCar car : cars) {
            if (best == null || cost(car, call) < cost(best, call)) {
                best = car;
            }
        }
        if (best == null) {
            throw new IllegalStateException("the building has no cars");
        }
        return best;
    }

    private int cost(ElevatorCar car, HallCall call) {
        int distance = Math.abs(car.getFloor() - call.floor());
        if (!car.hasRequests()) {
            return distance;
        }
        Direction heading = car.getHeading();
        boolean ahead = car.getFloor() == call.floor() || heading.isBeyond(call.floor(), car.getFloor());
        boolean onTheWay = ahead && heading == call.direction();
        return onTheWay ? distance : distance + floorCount;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'nearestCarDispatch.ts',
          code: `class NearestCarDispatch implements DispatchStrategy {
  private readonly floorCount: number;

  constructor(floorCount: number) {
    this.floorCount = floorCount;
  }

  choose(cars: readonly ElevatorCar[], call: HallCall): ElevatorCar {
    let best: ElevatorCar | null = null;
    for (const car of cars) {
      if (best === null || this.cost(car, call) < this.cost(best, call)) {
        best = car;
      }
    }
    if (best === null) {
      throw new Error('the building has no cars');
    }
    return best;
  }

  private cost(car: ElevatorCar, call: HallCall): number {
    const distance = Math.abs(car.getFloor() - call.floor);
    if (!car.hasRequests()) {
      return distance;
    }
    const heading = car.getHeading();
    const ahead = car.getFloor() === call.floor || isBeyond(heading, call.floor, car.getFloor());
    const onTheWay = ahead && heading === call.direction;
    return onTheWay ? distance : distance + this.floorCount;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`ElevatorSystem` ties it together and is the only class the outside world calls. It validates every button, ignores a lit button pressed again, routes hall calls through the dispatcher and car calls straight to their car, and prints each event with the time.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ElevatorSystem.java',
      caption: 'The entry point: buttons in, events out.',
      code: `import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

public class ElevatorSystem {
    private final int floorCount;
    private final DispatchStrategy dispatcher;
    private final Map<String, ElevatorCar> cars = new LinkedHashMap<>();
    private int now;

    public ElevatorSystem(int floorCount, DispatchStrategy dispatcher) {
        this.floorCount = floorCount;
        this.dispatcher = dispatcher;
    }

    public void addCar(ElevatorCar car) {
        cars.put(car.getId(), car);
    }

    public void pressHallButton(int floor, Direction direction) {
        checkFloor(floor);
        if ((direction == Direction.UP && floor == floorCount - 1) || (direction == Direction.DOWN && floor == 0)) {
            throw new IllegalArgumentException("floor " + floor + " has no " + direction + " button");
        }
        HallCall call = new HallCall(floor, direction, now);
        if (cars.values().stream().anyMatch(car -> car.hasRequest(call))) {
            return;
        }
        ElevatorCar car = dispatcher.choose(List.copyOf(cars.values()), call);
        log(call + " -> car " + car.getId());
        deliver(car, call);
    }

    public void pressCarButton(String carId, int floor) {
        checkFloor(floor);
        ElevatorCar car = cars.get(carId);
        if (car == null) {
            throw new IllegalArgumentException("no car " + carId);
        }
        CarCall call = new CarCall(floor, now);
        if (car.hasRequest(call)) {
            return;
        }
        log(call + " in car " + carId);
        deliver(car, call);
    }

    public void runFor(int seconds) {
        for (int i = 0; i < seconds; i++) {
            now++;
            for (ElevatorCar car : cars.values()) {
                List<Request> served = car.tick(now);
                if (!served.isEmpty()) {
                    log("car " + car.getId() + " opens at " + car.getFloor() + ": " + describe(served));
                }
            }
        }
    }

    private void deliver(ElevatorCar car, Request request) {
        if (car.addRequest(request, now)) {
            log("car " + car.getId() + " is open here: " + describe(List.of(request)));
        }
    }

    private String describe(List<Request> served) {
        return served.stream()
                .map(r -> r + " (waited " + (now - r.createdAt()) + " s)")
                .collect(Collectors.joining(", "));
    }

    private void checkFloor(int floor) {
        if (floor < 0 || floor >= floorCount) {
            throw new IllegalArgumentException("no floor " + floor);
        }
    }

    private void log(String event) {
        System.out.printf("%3d s  %s%n", now, event);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'elevatorSystem.ts',
          code: `class ElevatorSystem {
  private readonly floorCount: number;
  private readonly dispatcher: DispatchStrategy;
  private readonly cars = new Map<string, ElevatorCar>();
  private now = 0;

  constructor(floorCount: number, dispatcher: DispatchStrategy) {
    this.floorCount = floorCount;
    this.dispatcher = dispatcher;
  }

  addCar(car: ElevatorCar): void {
    this.cars.set(car.getId(), car);
  }

  pressHallButton(floor: number, direction: Direction): void {
    this.checkFloor(floor);
    if ((direction === 'UP' && floor === this.floorCount - 1) || (direction === 'DOWN' && floor === 0)) {
      throw new RangeError(\`floor \${floor} has no \${direction} button\`);
    }
    const call = new HallCall(floor, direction, this.now);
    if ([...this.cars.values()].some((car) => car.hasRequest(call))) {
      return;
    }
    const car = this.dispatcher.choose([...this.cars.values()], call);
    this.log(\`\${call} -> car \${car.getId()}\`);
    this.deliver(car, call);
  }

  pressCarButton(carId: string, floor: number): void {
    this.checkFloor(floor);
    const car = this.cars.get(carId);
    if (car === undefined) {
      throw new RangeError(\`no car \${carId}\`);
    }
    const call = new CarCall(floor, this.now);
    if (car.hasRequest(call)) {
      return;
    }
    this.log(\`\${call} in car \${carId}\`);
    this.deliver(car, call);
  }

  runFor(seconds: number): void {
    for (let i = 0; i < seconds; i++) {
      this.now++;
      for (const car of this.cars.values()) {
        const served = car.tick(this.now);
        if (served.length > 0) {
          this.log(\`car \${car.getId()} opens at \${car.getFloor()}: \${this.describe(served)}\`);
        }
      }
    }
  }

  private deliver(car: ElevatorCar, request: Request): void {
    if (car.addRequest(request, this.now)) {
      this.log(\`car \${car.getId()} is open here: \${this.describe([request])}\`);
    }
  }

  private describe(served: readonly Request[]): string {
    return served.map((r) => \`\${r} (waited \${this.now - r.createdAt} s)\`).join(', ');
  }

  private checkFloor(floor: number): void {
    if (!Number.isInteger(floor) || floor < 0 || floor >= this.floorCount) {
      throw new RangeError(\`no floor \${floor}\`);
    }
  }

  private log(event: string): void {
    console.log(\`\${String(this.now).padStart(3)} s  \${event}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Here’s the whole morning from the start of the lesson. Car A waits on the ground floor and car B on floor 9, both running LOOK. The comments say who presses what.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Two cars, three people, one busy morning.',
      code: `public class Main {
    public static void main(String[] args) {
        ElevatorSystem system = new ElevatorSystem(10, new NearestCarDispatch(10));
        system.addCar(new ElevatorCar("A", 0, new LookStrategy()));
        system.addCar(new ElevatorCar("B", 9, new LookStrategy()));

        system.pressCarButton("A", 7);             // Ravi, back from his walk
        system.runFor(1);
        system.pressHallButton(3, Direction.UP);   // Lakshmi on floor 3
        system.runFor(1);
        system.pressHallButton(5, Direction.DOWN); // Meera and Kabir on floor 5
        system.runFor(2);
        system.pressCarButton("A", 6);             // Lakshmi, now in car A
        system.runFor(3);
        system.pressCarButton("B", 0);             // Meera, now in car B
        system.runFor(20);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const system = new ElevatorSystem(10, new NearestCarDispatch(10));
system.addCar(new ElevatorCar('A', 0, new LookStrategy()));
system.addCar(new ElevatorCar('B', 9, new LookStrategy()));

system.pressCarButton('A', 7); // Ravi, back from his walk
system.runFor(1);
system.pressHallButton(3, 'UP'); // Lakshmi on floor 3
system.runFor(1);
system.pressHallButton(5, 'DOWN'); // Meera and Kabir on floor 5
system.runFor(2);
system.pressCarButton('A', 6); // Lakshmi, now in car A
system.runFor(3);
system.pressCarButton('B', 0); // Meera, now in car B
system.runFor(20);`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Both versions print the same thing:',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Output of the demo above.',
      code: `  0 s  car call 7 in car A
  1 s  hall call 3 UP -> car A
  2 s  hall call 5 DOWN -> car B
  3 s  car A opens at 3: hall call 3 UP (waited 2 s)
  4 s  car call 6 in car A
  6 s  car B opens at 5: hall call 5 DOWN (waited 4 s)
  7 s  car call 0 in car B
  8 s  car A opens at 6: car call 6 (waited 4 s)
 11 s  car A opens at 7: car call 7 (waited 11 s)
 13 s  car B opens at 0: car call 0 (waited 6 s)`,
    },
    {
      kind: 'text',
      text: '**What just happened.** At 1 s, car A is on floor 1 heading up, so Lakshmi’s up call is on its way: cost 2, against car B’s 6. At 2 s, Meera’s call goes to car B, and she reaches the ground floor at 13 s, well before the bus. Car A stops at 6 for Lakshmi on its way to 7, because LOOK stops for car calls ahead. Ravi pressed first but gets home last, after 11 seconds. **Nobody waited for a lift going the wrong way.**',
    },
    {
      kind: 'think',
      question: 'Why does the dispatcher add a penalty to a busy car going the wrong way, instead of simply refusing it?',
      answer: 'Because it may be the only choice. With one car, or when every car is busy, someone still has to answer the call. The penalty sends such a car to the back of the queue without ever leaving a call unassigned. And because any idle or on-the-way car costs at most the floor count minus one, it always beats a busy car going elsewhere.',
    },
    { kind: 'heading', text: 'Comparing the scheduling rules' },
    {
      kind: 'text',
      text: 'Which rule should each car run? Let’s race them on exactly the same requests. This demo replays the lab’s preset on one car that starts at floor 4. Each `Request` already carries the second it was pressed, so the loop adds each one at its time and then ticks the car.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The same eight requests under FCFS, SSTF and LOOK.',
      code: `public class Main {
    public static void main(String[] args) {
        List<Request> requests = List.of(
                new CarCall(9, 0), new CarCall(3, 0), new CarCall(5, 2), new CarCall(2, 4),
                new HallCall(4, Direction.UP, 6), new CarCall(6, 8),
                new HallCall(3, Direction.DOWN, 10), new HallCall(5, Direction.UP, 12));
        List<SchedulingStrategy> strategies = List.of(new FcfsStrategy(), new SstfStrategy(), new LookStrategy());

        for (SchedulingStrategy strategy : strategies) {
            ElevatorCar car = new ElevatorCar("A", 4, strategy);
            int now = 0;
            int next = 0;
            while (next < requests.size() || car.hasRequests()) {
                while (next < requests.size() && requests.get(next).createdAt() == now) {
                    car.addRequest(requests.get(next), now);
                    next++;
                }
                now++;
                car.tick(now);
            }
            double average = Math.round(car.getAverageWait() * 10) / 10.0;
            System.out.println(strategy.getName() + ": " + car.getFloorsTraveled() + " floors, average wait "
                    + average + " s, longest " + car.getLongestWait() + " s");
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const requests: Request[] = [
  new CarCall(9, 0), new CarCall(3, 0), new CarCall(5, 2), new CarCall(2, 4),
  new HallCall(4, 'UP', 6), new CarCall(6, 8),
  new HallCall(3, 'DOWN', 10), new HallCall(5, 'UP', 12),
];
const strategies: SchedulingStrategy[] = [new FcfsStrategy(), new SstfStrategy(), new LookStrategy()];

for (const strategy of strategies) {
  const car = new ElevatorCar('A', 4, strategy);
  let now = 0;
  let next = 0;
  while (next < requests.length || car.hasRequests()) {
    while (next < requests.length && requests[next]!.createdAt === now) {
      car.addRequest(requests[next]!, now);
      next++;
    }
    now++;
    car.tick(now);
  }
  const average = Math.round(car.getAverageWait() * 10) / 10;
  console.log(\`\${strategy.getName()}: \${car.getFloorsTraveled()} floors, average wait \${average} s, longest \${car.getLongestWait()} s\`);
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Output (Java and TypeScript print the same).',
      code: `FCFS: 20 floors, average wait 12.6 s, longest 22 s
SSTF: 13 floors, average wait 8.1 s, longest 27 s
LOOK: 15 floors, average wait 11.4 s, longest 18 s`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Same eight button presses, same car, three very different mornings. Only the strategy object changed between runs; `ElevatorCar` never knew.',
    },
    {
      kind: 'table',
      caption: 'What the numbers say about each rule on this preset.',
      columns: ['Rule', 'Strength', 'Cost'],
      rows: [
        ['FCFS', 'Fair in arrival order, simple to explain', 'Most travel (20 floors): it zigzags past floors with people waiting'],
        ['SSTF', 'Least travel and the lowest average wait', 'The longest single wait: floor 9 was pressed first and served last, after 27 s'],
        ['LOOK', 'The shortest longest-wait (18 s) with modest travel', 'Average wait is higher than SSTF’s; opposite-direction hall calls wait for the return trip'],
      ],
    },
    {
      kind: 'text',
      text: 'There’s no single winner. SSTF looks best on average, but it can starve a far floor: here, the person who pressed 9 rides up and down for 27 seconds while every other request goes first. LOOK bounds every wait, because a waiting floor always lies inside the car’s sweep. It’s also how real lifts behave: keep going one way while anyone ahead needs the car, then turn.\n\n**Average wait makes a rule look good. Longest wait decides whether people trust it.**\n\nTry it yourself below. The lab runs one car with the same three strategies, the same timing and the same preset.',
    },
    {
      kind: 'lab',
      lab: 'elevator',
    },
    { kind: 'heading', text: 'Design decisions and patterns' },
    {
      kind: 'table',
      columns: ['Decision', 'Pattern or principle', 'Why'],
      rows: [
        ['Stop order behind `SchedulingStrategy`', '[Strategy](lesson:strategy)', 'FCFS, SSTF and LOOK can be swapped, even at run time, and each is tested alone.'],
        ['Car choice behind `DispatchStrategy`', 'Strategy', 'Different buildings and times of day need different rules; `ElevatorSystem` stays unchanged.'],
        ['Strategies see a `CarView`', '[Encapsulation](lesson:encapsulation)', 'A rule can read the car but never move it, and a test can build a view by hand.'],
        ['`CarCall` and `HallCall` answer `boardsGoing` themselves', '[Polymorphism](lesson:polymorphism)', 'No `if` on the kind of request anywhere in the strategies.'],
        ['Time passed in as `tick(now)`', '[Designing for testability](lesson:designing-for-testability)', 'No real clocks: a full morning runs in an instant, with the same result every time.'],
        ['One entry point, `ElevatorSystem`', '[Facade](lesson:facade)-like', 'Callers press buttons; they never reach into cars or strategies.'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternative considered: the State pattern for the car.** A car could have `IdleState`, `MovingState` and `DoorsOpenState` classes, as in [State](lesson:state). Here the states are few and their rules short: a heading and a door timer cover them. State starts to pay off when modes with very different behavior arrive, such as maintenance or fire service.\n\n**Each rule that might change sits behind an interface. Everything else stays plain.**',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'In a real controller, buttons are pressed on every floor while a timer moves the cars, and at 8:55 am many at once. This code is not thread-safe: if one thread calls `pressHallButton` while another runs `runFor`, the dispatcher could read a car halfway through a move, and two presses could add to the same pending list at once. Two standard fixes:',
    },
    {
      kind: 'list',
      items: [
        '**One lock.** Mark the public methods of `ElevatorSystem` `synchronized`, so only one runs at a time. Each call is short, so one lock costs little. See [Locks, semaphores and deadlocks](lesson:locks-and-synchronization).',
        '**One controller thread.** Button presses become events on a `BlockingQueue`, and a single controller thread takes them off the queue and runs the ticks. The domain classes need no locks, and events are handled in a clear order. This is producer-consumer from [Concurrency patterns](lesson:concurrency-patterns), and it is usually the better fit.',
      ],
    },
    {
      kind: 'list',
      items: [
        '**A lit button pressed again** (Kabir, five times) adds nothing. For hall calls the system checks every car, not just one.',
        '**Buttons that do not exist** (up on the top floor, down on floor 0, a floor outside the building) are rejected with an exception.',
        '**A press at a car’s floor while its doors are open** boards at once with a wait of 0, if the strategy agrees. Under LOOK, a down call at a car about to go up waits for the return trip.',
        '**A car with no work** drops its heading to `IDLE` at its next tick, so LOOK starts fresh toward the oldest request instead of continuing an old sweep.',
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Kabir presses the lit button again',
        width: 800,
        height: 400,
        nodes: [kCode, dSys, dCarA, kCarB],
        edges: [
          { id: 'c-s', from: 'code', to: 'dsys' },
          { id: 's-a', from: 'dsys', to: 'da' },
          { id: 's-b', from: 'dsys', to: 'db' },
        ],
        steps: [
          {
            title: 'The same button, again',
            caption: 'Still 2 s. Meera’s down call already sits in car B’s list. Kabir, worried about the bus, presses the same down button on floor 5.',
            focus: ['code', 'dsys'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'dsys'], label: 'press(5, DOWN)' }],
            inspect: [
              { label: 'carA', content: 'pending = [car call 7, hall call 3 UP]', language: 'text' },
              { label: 'carB', content: 'pending = [hall call 5 DOWN]', language: 'text' },
            ],
          },
          {
            title: 'Ask car A',
            caption: 'The system builds `HallCall(5, DOWN, 2)` and asks each car in turn whether it already holds that button. Car A has a car call for 7 and an up call at 3: no match.',
            focus: ['dsys', 'da'],
            activeEdges: ['s-a'],
            packets: [
              { path: ['dsys', 'da'], label: 'hasRequest(call)' },
              { path: ['da', 'dsys'], label: 'false', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Ask car B',
            caption: 'Car B holds a hall call at floor 5 going down. `isSameButton` compares the kind of button, the floor and the direction, not the time, so it’s a match.',
            focus: ['dsys', 'db'],
            activeEdges: ['s-b'],
            nodeState: { db: { tone: 'ok', badge: 'already lit' } },
            packets: [
              { path: ['dsys', 'db'], label: 'hasRequest(call)' },
              { path: ['db', 'dsys'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Nothing to do',
            caption: '`pressHallButton` returns early: no new request, no dispatcher call, no log line. His other presses go the same way. A lit button stays lit, with one car on its way.',
            focus: ['code', 'dsys'],
            activeEdges: ['c-s'],
            packets: [{ path: ['dsys', 'code'], label: 'returns', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Suppose car B takes Meera’s down call on floor 5. A second later, car A finishes all its work and sits idle at floor 6, one floor away from her. What does this design do, and what would a better one do?',
      answer: 'Nothing changes: a hall call is assigned once, when the button is pressed, and stays with car B. A better design re-runs dispatching when things change. For example, whenever a car becomes idle, ask the dispatcher again about every unserved hall call, and move a call if another car is now much cheaper. The cost is complexity, and calls can start bouncing between cars, so a sensible rule is to move a call only when the saving is large.',
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**A car out of service.** Add `isInService()` to `ElevatorCar`. The dispatcher skips such cars, and their unserved hall calls go back through it. Once modes multiply (maintenance, fire service, inspection), move car behavior into State classes.',
        '**Rush hours.** In an apartment tower, the 9 am rush mostly goes down to the ground floor and the evening rush mostly comes up; an office tower is the other way round. Add a dispatch rule for each (zoning, say: each car serves a band of floors) and swap the `DispatchStrategy` by time of day.',
        '**Destination dispatch.** Passengers choose their floor before boarding, on a keypad or touch screen, and the system assigns each one to a car. Add a request type that holds both floors, and a dispatch rule that groups people going to the same floors.',
        '**Floor displays.** Screens that show where each car is can subscribe to car events with the [Observer](lesson:observer) pattern, so cars never need to know about screens.',
      ],
    },
  ],
  takeaways: [
    'An elevator system makes two separate decisions: which car answers a hall call (dispatching) and in what order each car stops (scheduling).',
    'Putting each decision behind an interface, `DispatchStrategy` and `SchedulingStrategy`, lets rules change without touching the code that moves cars.',
    'FCFS is fair in arrival order but travels far; SSTF travels least but can starve far floors; LOOK sweeps back and forth and keeps every wait bounded. Judge a rule by its longest wait, not just its average.',
    'A simulation clock passed in as `tick(now)` makes the design deterministic, so strategies can be compared and tested exactly.',
    'Strategies get a read-only `CarView`, and requests answer `boardsGoing` themselves, so no class switches on types.',
  ],
  explainIt:
    'I would separate the two decisions an elevator system makes. Dispatching picks a car for each hall call; a nearest-car rule costs a car its distance, plus a penalty if it is busy and not coming the caller’s way. Scheduling orders one car’s stops, behind a `SchedulingStrategy` interface with FCFS, SSTF and LOOK. I would default to LOOK, which bounds every wait, while SSTF can starve far floors. Each `ElevatorCar` owns its floor, heading, door timer and pending requests, and moves one floor per `tick`. Requests know which direction of travel serves them, so nothing switches on types. For concurrency I would feed button presses through a queue to one controller thread.',
  references: [
    {
      title: 'Elevator algorithm',
      url: 'https://en.wikipedia.org/wiki/Elevator_algorithm',
      source: 'Wikipedia',
      note: 'SCAN and its variations, including LOOK, as disk scheduling algorithms named after elevators.',
    },
    {
      title: 'Shortest seek first',
      url: 'https://en.wikipedia.org/wiki/Shortest_seek_first',
      source: 'Wikipedia',
      note: 'How SSTF works and why far requests can starve.',
    },
    {
      title: 'Strategy',
      url: 'https://refactoring.guru/design-patterns/strategy',
      source: 'Refactoring.Guru',
      note: 'The pattern this design uses twice, with structure diagrams and examples.',
    },
    {
      title: 'Destination dispatch',
      url: 'https://en.wikipedia.org/wiki/Destination_dispatch',
      source: 'Wikipedia',
      note: 'The approach where passengers choose a floor before boarding and are grouped into cars.',
    },
  ],
});
