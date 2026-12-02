import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: when do two meetings overlap? ---------- */

// Time scale for this diagram: 09:00 is x = 40, and one hour is 300 units.
const bar = (id: string, label: string, x: number, y: number, w: number, info: string, hidden = true): DiagramNode => ({
  id,
  label,
  kind: 'generic',
  x,
  y,
  w,
  hidden,
  info,
});

const oBooked = bar('booked', '10:00–11:00', 490, 80, 300, 'Priya’s client call, already booked in Kaveri from 10:00 to 11:00. Every new request is checked against it.', false);
const oEarly = bar('early', '09:00–09:50', 165, 220, 250, 'A request that ends at 09:50, before the call starts.');
const oStart = bar('start', '09:30–10:15', 302, 220, 225, 'A request that starts before the call and runs into its first 15 minutes.');
const oInside = bar('inside', '10:20–10:50', 515, 220, 150, 'A request that sits completely inside the call.');
const oAround = bar('around', '09:30–11:30', 490, 220, 600, 'A request that starts before the call and ends after it, covering it completely.');
const oPast = bar('pastend', '10:30–11:30', 640, 220, 300, 'A request that starts during the call and runs past its end.');
const oAfter = bar('after', '11:00–11:30', 715, 220, 150, 'A request that starts at 11:00, the exact minute the call ends.');
const oTick9 = bar('t9', '09:00', 60, 340, 90, 'Nine in the morning on the time line.', false);
const oTick10 = bar('t10', '10:00', 340, 340, 90, 'Ten o’clock on the time line.', false);
const oTick11 = bar('t11', '11:00', 640, 340, 90, 'Eleven o’clock on the time line.', false);

/* ---------- Diagram 2: the classes ---------- */

const cScheduler: DiagramNode = {
  id: 'scheduler',
  label: 'MeetingScheduler',
  kind: 'class',
  x: 420,
  y: 104,
  members: [
    '- rooms: Map<String, Room>',
    '- calendars: Map<String, RoomCalendar>',
    '- meetings: Map<String, Meeting>',
    '---',
    '+ book(...): Meeting',
    '+ findFreeRooms(...): List<Room>',
    '+ bookAnyRoom(...): Optional<Meeting>',
    '+ cancel(meetingId): void',
    '+ scheduleFor(roomId, day): List<Meeting>',
  ],
  info: '**MeetingScheduler** is what the booking app talks to. It knows every room, keeps one calendar per room, and checks the rules before anything is booked.',
};

const cRoom: DiagramNode = {
  id: 'room',
  label: 'Room',
  kind: 'class',
  x: 710,
  y: 82,
  hidden: true,
  members: ['- id: String', '- name: String', '- capacity: int'],
  info: '**Room** is one meeting room on the floor, such as Kaveri with 4 seats. It never changes, so in Java it’s a record.',
};

const cClock: DiagramNode = {
  id: 'clock',
  label: 'Clock',
  kind: 'class',
  stereotype: 'interface',
  x: 100,
  y: 82,
  hidden: true,
  members: ['+ now(): LocalDateTime'],
  info: '**Clock** tells the scheduler what time it is now, so it can refuse bookings in the past. A test or demo passes a clock stopped at a chosen moment.',
};

const cCalendar: DiagramNode = {
  id: 'calendar',
  label: 'RoomCalendar',
  kind: 'class',
  x: 300,
  y: 345,
  hidden: true,
  members: [
    '- byStart: TreeMap<LocalDateTime, Meeting>',
    '---',
    '+ isFree(slot: TimeSlot): boolean',
    '+ add(meeting: Meeting): void',
    '+ remove(meeting: Meeting): void',
    '+ meetingsStartingBetween(from, to): List<Meeting>',
  ],
  info: '**RoomCalendar** holds one room’s meetings sorted by start time. It answers "is this slot free?" by looking only at the two neighbors of the slot.',
};

const cMeeting: DiagramNode = {
  id: 'meeting',
  label: 'Meeting',
  kind: 'class',
  x: 650,
  y: 290,
  hidden: true,
  members: ['- id: String', '- title: String', '- organizer: String', '- room: Room', '- slot: TimeSlot', '- attendees: int'],
  info: '**Meeting** is one booking: a title, an organizer, a room, a time slot and the number of people. It also never changes once made.',
};

const cSlot: DiagramNode = {
  id: 'slot',
  label: 'TimeSlot',
  kind: 'class',
  x: 650,
  y: 464,
  hidden: true,
  members: ['- start: LocalDateTime', '- end: LocalDateTime', '---', '+ overlaps(other: TimeSlot): boolean'],
  info: '**TimeSlot** is a start and an end. It refuses a slot that ends before it starts, and it owns the one overlap rule used everywhere.',
};

/* ---------- Diagram 3: is Kaveri free? ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'booking app',
  kind: 'generic',
  x: 90,
  y: 200,
  w: 150,
  info: 'The code behind the booking app. Priya picked Kaveri, 10:00 to 11:00, for three people and pressed Book.',
};

const rScheduler: DiagramNode = {
  id: 'scheduler',
  label: 'scheduler: MeetingScheduler',
  kind: 'object',
  x: 360,
  y: 200,
  w: 250,
  info: 'The one scheduler for the office floor. It knows three rooms: Kaveri (4 seats), Narmada (6) and Ganga (12).',
};

const rKaveri: DiagramNode = {
  id: 'kaveri',
  label: 'kaveri: RoomCalendar',
  kind: 'object',
  x: 660,
  y: 200,
  w: 210,
  info: 'Kaveri’s calendar. It holds one meeting so far: Kabir’s standup, 09:30 to 10:15.',
};

const rClock: DiagramNode = {
  id: 'clock',
  label: 'clock: Clock',
  kind: 'object',
  x: 360,
  y: 70,
  w: 160,
  info: 'The demo’s clock, a one-line lambda that always says Monday 9 March 2026, 8:30.',
};

/* ---------- Diagram 4: book any free room ---------- */

const aCode: DiagramNode = { ...rCode, y: 220, info: 'The booking app again. This time Priya asks for any room for three people, 10:00 to 11:00.' };
const aScheduler: DiagramNode = { ...rScheduler, y: 220 };

const aKaveri: DiagramNode = { ...rKaveri, y: 80 };

const aNarmada: DiagramNode = {
  id: 'narmada',
  label: 'narmada: RoomCalendar',
  kind: 'object',
  x: 660,
  y: 220,
  w: 210,
  info: 'Narmada’s calendar, 6 seats. Nothing is booked in it yet.',
};

const aGanga: DiagramNode = {
  id: 'ganga',
  label: 'ganga: RoomCalendar',
  kind: 'object',
  x: 660,
  y: 360,
  w: 210,
  info: 'Ganga’s calendar, 12 seats, the big room. Nothing is booked in it yet.',
};

/* ---------- Diagram 5: two requests for any room at once ---------- */

const qRohan: DiagramNode = {
  id: 'rohan',
  label: 'Your code',
  sublabel: 'Rohan’s request',
  kind: 'generic',
  x: 95,
  y: 90,
  w: 150,
  info: 'The server thread handling Rohan’s request: any room for six people, 14:00 to 15:00.',
};
const qNeha: DiagramNode = {
  id: 'neha',
  label: 'Your code',
  sublabel: 'Neha’s request',
  kind: 'generic',
  x: 95,
  y: 310,
  w: 150,
  info: 'Another server thread, handling Neha’s request for the same slot and group size a moment later.',
};
const qScheduler: DiagramNode = {
  ...rScheduler,
  x: 370,
  y: 200,
  info: 'The scheduler. Every public method is `synchronized`, so a thread must take the scheduler’s lock to run any of them.',
};
const qNarmada: DiagramNode = {
  id: 'narmada',
  label: 'narmada: RoomCalendar',
  kind: 'object',
  x: 665,
  y: 110,
  w: 210,
  info: 'Narmada’s calendar, 6 seats. Nothing is booked from 14:00 yet.',
};
const qGanga: DiagramNode = {
  id: 'ganga',
  label: 'ganga: RoomCalendar',
  kind: 'object',
  x: 665,
  y: 290,
  w: 210,
  info: 'Ganga’s calendar, 12 seats. Nothing is booked from 14:00 yet.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Monday, 9:58 am. Priya walks to the Kaveri room for a 10:00 client call she booked last week. Through the glass she sees Kabir’s team in the middle of their standup, which they booked for 9:30 to 10:15. The booking app accepted both. Now five people stand in the corridor, the client is already dialing in, and nobody knows whose room it is.\n\nThe app’s check looked reasonable: it refused a new meeting only if another one *started* at the same time. 9:30 isn’t 10:00, so it said yes.',
    },
    {
      kind: 'text',
      text: 'A meeting room scheduler sounds like a list of bookings. The interesting part is two questions it must answer correctly and fast. *Does this new meeting clash with a booked one?* And *which room is free right now for six people?* Let’s answer both. On the way we’ll meet a sorted map that turns the first question into two quick lookups.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The sheet on the door',
      text: 'Picture a booking sheet taped to each room’s door, one line per meeting, sorted by start time. To check whether 10:00 to 11:00 is free, you don’t read the whole sheet. You find where 10:00 would go and look at two lines: the one just above (does it end after 10:00?) and the one just below (does it start before 11:00?). If both are clear, the slot is free.\n\nThe code does exactly this. Each room gets its own sorted calendar, and the two lines you glance at are two lookups in a sorted map.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Time slot', meaning: 'A start time and an end time, such as 10:00 to 11:00 on Monday.' },
        { term: 'Overlap', meaning: 'Two slots overlap when some minute belongs to both. Two meetings in one room must never overlap.' },
        { term: 'Half-open interval', meaning: 'A range that includes its start but not its end. A meeting from 9:30 to 10:15 is over at 10:15, so another can start at 10:15.' },
        { term: 'Sorted map', meaning: 'A map that keeps its keys in order, so it can find the nearest key before or after any value. Java’s `TreeMap` is one.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Clarifying questions and the answers this project designs for.',
      columns: ['Question', 'Answer for this project'],
      rows: [
        ['What is a room?', 'A meeting room on one office floor, with a name and a number of seats.'],
        ['How precise are times?', 'To the minute. A meeting has a start and an end on a given day.'],
        ['Can meetings touch?', 'Yes. One meeting may start at the exact minute the previous one ends.'],
        ['Can a booking exceed the room’s seats?', 'No. Six people don’t fit in a four-seat room.'],
        ['Can people book a time that has passed?', 'No.'],
        ['How is a free room chosen?', 'The smallest free room that fits the group, so the big room stays free for big groups.'],
        ['Time zones?', 'One office, one local time. Several offices is an extension.'],
        ['Recurring meetings?', 'Not in the first version. The extensions section shows where they plug in.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** add rooms; book a given room for a slot; refuse overlaps, oversized groups and past times; find free rooms for a slot and a group size; book any suitable room; cancel a meeting; show one room’s schedule for a day.',
        '**Out of scope:** recurring meetings, invitations and calendar sync, equipment such as projectors, several offices in different time zones, and storing bookings in a database.',
      ],
    },
    { kind: 'heading', text: 'The overlap rule' },
    {
      kind: 'text',
      text: 'Everything rests on one question: do two slots overlap? Priya’s app compared start times only. Let’s find the right rule by trying six requests against a meeting booked from 10:00 to 11:00.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Six requests against a 10:00–11:00 meeting',
        width: 800,
        height: 380,
        nodes: [oBooked, oEarly, oStart, oInside, oAround, oPast, oAfter, oTick9, oTick10, oTick11],
        edges: [],
        steps: [
          {
            title: 'The booked meeting',
            caption: 'Kaveri is booked from 10:00 to 11:00. Each request below is drawn to scale on the time line at the bottom, and checked against this meeting one at a time.',
            focus: ['booked', 't9', 't10', 't11'],
          },
          {
            title: 'Ends before it starts',
            caption: 'A request for 9:00 to 9:50 finishes before the meeting begins. No minute is shared, so it’s fine.',
            show: ['early'],
            focus: ['booked', 'early', 't9', 't10'],
            nodeState: { early: { tone: 'ok', badge: 'free' } },
            inspect: [{ label: 'Check', content: 'request.start < booked.end   09:00 < 11:00  yes\nbooked.start  < request.end  10:00 < 09:50  no\noverlap = no', language: 'text' }],
          },
          {
            title: 'Runs into the start',
            caption: 'A request for 9:30 to 10:15 starts earlier, so a start-time check passes it. But 10:00 to 10:15 belongs to both. This is the standup that ruined Priya’s Monday.',
            show: ['start'],
            hide: ['early'],
            focus: ['booked', 'start', 't10'],
            nodeState: { start: { tone: 'error', badge: 'clash' } },
            inspect: [{ label: 'Check', content: 'request.start < booked.end   09:30 < 11:00  yes\nbooked.start  < request.end  10:00 < 10:15  yes\noverlap = yes', language: 'text' }],
          },
          {
            title: 'Sits inside it',
            caption: 'A request for 10:20 to 10:50 lies completely inside the meeting. It clashes for its whole length.',
            show: ['inside'],
            hide: ['start'],
            focus: ['booked', 'inside', 't10', 't11'],
            nodeState: { inside: { tone: 'error', badge: 'clash' } },
            inspect: [{ label: 'Check', content: 'request.start < booked.end   10:20 < 11:00  yes\nbooked.start  < request.end  10:00 < 10:50  yes\noverlap = yes', language: 'text' }],
          },
          {
            title: 'Covers it completely',
            caption: 'A request for 9:30 to 11:30 starts before the meeting and ends after it. Neither its start nor its end falls inside the meeting, yet every minute of the meeting is shared.',
            show: ['around'],
            hide: ['inside'],
            focus: ['booked', 'around', 't10', 't11'],
            nodeState: { around: { tone: 'error', badge: 'clash' } },
            inspect: [{ label: 'Check', content: 'request.start < booked.end   09:30 < 11:00  yes\nbooked.start  < request.end  10:00 < 11:30  yes\noverlap = yes', language: 'text' }],
          },
          {
            title: 'Runs past the end',
            caption: 'A request for 10:30 to 11:30 starts while the meeting is still running. 10:30 to 11:00 belongs to both.',
            show: ['pastend'],
            hide: ['around'],
            focus: ['booked', 'pastend', 't11'],
            nodeState: { pastend: { tone: 'error', badge: 'clash' } },
            inspect: [{ label: 'Check', content: 'request.start < booked.end   10:30 < 11:00  yes\nbooked.start  < request.end  10:00 < 11:30  yes\noverlap = yes', language: 'text' }],
          },
          {
            title: 'Starts as it ends',
            caption: 'A request for 11:00 to 11:30 starts the minute the meeting ends. The meeting is over at 11:00, so nothing is shared: this is why the end is not part of the slot. The same two comparisons gave the right answer all six times.',
            show: ['after'],
            hide: ['pastend'],
            focus: ['booked', 'after', 't11'],
            nodeState: { after: { tone: 'ok', badge: 'free' } },
            inspect: [{ label: 'Check', content: 'request.start < booked.end   11:00 < 11:00  no\noverlap = no', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The pattern is simple once you see it. Two slots overlap exactly when each one starts before the other ends: `a.start < b.end && b.start < a.end`. Two comparisons cover every case: before, after, inside, around and partly over.\n\nThe strict `<` is what makes back-to-back meetings legal. A slot includes its start minute but not its end minute. That kind of range is called a **half-open interval**, written `[10:00, 11:00)`.\n\n**Two slots clash when each starts before the other ends.** Remember that line and you’ll never write Priya’s bug.',
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'table',
      caption: 'Each class and what it is responsible for.',
      columns: ['Class', 'Responsibility'],
      rows: [
        ['`TimeSlot`', 'A start and an end. Refuses an end before the start. Owns the overlap rule.'],
        ['`Room`', 'A room’s ID, name and number of seats.'],
        ['`Meeting`', 'One booking: who, what, which room, which slot, how many people.'],
        ['`RoomCalendar`', 'One room’s meetings, sorted by start. Answers "is this slot free?" quickly and lists a day in order.'],
        ['`MeetingScheduler`', 'The entry point: book, find free rooms, book any room, cancel, show a day.'],
        ['`Clock`', 'Tells the scheduler the current time, so past slots can be refused.'],
      ],
    },
    { kind: 'heading', text: 'The class diagram' },
    {
      kind: 'text',
      text: 'One decision shapes the whole design: each room gets its own calendar. Meetings in different rooms never clash, so there’s no reason to compare them. A filled diamond is composition, an open arrow is an association, and the numbers are multiplicities, as in [Relationships between classes](lesson:class-relationships).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The meeting room scheduler',
        width: 800,
        height: 520,
        nodes: [cScheduler, cRoom, cClock, cCalendar, cMeeting, cSlot],
        edges: [
          { id: 'sch-room', from: 'scheduler', to: 'room', relation: 'association', toLabel: '*', hidden: true },
          { id: 'sch-cal', from: 'scheduler', to: 'calendar', relation: 'composition', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 'cal-meeting', from: 'calendar', to: 'meeting', relation: 'association', toLabel: '*', hidden: true },
          { id: 'meeting-room', from: 'meeting', to: 'room', relation: 'association', toLabel: '1', hidden: true },
          { id: 'meeting-slot', from: 'meeting', to: 'slot', relation: 'association', hidden: true },
          { id: 'sch-clock', from: 'scheduler', to: 'clock', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'The scheduler',
            caption: 'The booking app talks to one `MeetingScheduler`: book, find free rooms, book any room, cancel, and show a room’s day. In `book(...)` and the next two methods, the dots stand for the room, title, organizer, slot and number of people. Every meeting is also kept by ID, so `cancel` can find it.',
            focus: ['scheduler'],
          },
          {
            title: 'It knows the rooms',
            caption: 'Rooms are kept by ID, in the order they were added. A room is plain data: a name and a number of seats.',
            show: ['room', 'sch-room'],
            focus: ['scheduler', 'room'],
            activeEdges: ['sch-room'],
          },
          {
            title: 'One calendar per room',
            caption: 'When a room is added, the scheduler creates a calendar for it. The calendar belongs to the scheduler and lives exactly as long as the room is known, so the line is a composition.',
            show: ['calendar', 'sch-cal'],
            focus: ['scheduler', 'calendar'],
            activeEdges: ['sch-cal'],
          },
          {
            title: 'A calendar holds meetings in order',
            caption: 'The calendar keeps its meetings in a `TreeMap` keyed by start time, so they are always sorted. Meetings in one room never overlap, so no two share a start time. One day’s meetings come out in order with `meetingsStartingBetween`.',
            show: ['meeting', 'cal-meeting', 'meeting-room'],
            focus: ['calendar', 'meeting', 'room'],
            activeEdges: ['cal-meeting', 'meeting-room'],
          },
          {
            title: 'Every meeting has a slot',
            caption: '`TimeSlot` holds the start and end and the overlap rule. Every overlap check in the system goes through its one `overlaps` method.',
            show: ['slot', 'meeting-slot'],
            focus: ['meeting', 'slot'],
            activeEdges: ['meeting-slot'],
          },
          {
            title: 'The time comes from a clock',
            caption: 'To refuse a booking in the past, the scheduler must know the time. It asks a `Clock` instead of reading the system time, so the demo can fix the time at 8:30 on Monday.',
            show: ['clock', 'sch-clock'],
            focus: ['scheduler', 'clock'],
            activeEdges: ['sch-clock'],
          },
          {
            title: 'The whole scheduler',
            caption: 'The scheduler checks the cheap rules and picks a room. Each calendar answers for one room only, and the overlap rule itself lives in `TimeSlot`, written once.',
            focus: ['scheduler', 'room', 'clock', 'calendar', 'meeting', 'slot'],
            activeEdges: ['sch-room', 'sch-cal', 'cal-meeting', 'meeting-room', 'meeting-slot', 'sch-clock'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flow: is Kaveri free?' },
    {
      kind: 'text',
      text: 'Back to Monday, with the new design. It’s 8:30. Kabir has booked Kaveri from 9:30 to 10:15. Priya now asks for Kaveri from 10:00 to 11:00, for three people. Watch the calendar look at only one neighbor to say no.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Priya asks for Kaveri, 10:00–11:00',
        width: 800,
        height: 380,
        nodes: [rCode, rScheduler, rClock, rKaveri],
        edges: [
          { id: 'c-s', from: 'code', to: 'scheduler' },
          { id: 's-cl', from: 'scheduler', to: 'clock' },
          { id: 's-k', from: 'scheduler', to: 'kaveri' },
        ],
        steps: [
          {
            title: 'The app asks to book',
            caption: 'Priya presses Book. The app calls `scheduler.book("R1", "Client call", "Priya", 10:00–11:00, 3)`.',
            focus: ['code', 'scheduler'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'scheduler'], label: 'book(Kaveri)' }],
          },
          {
            title: 'What time is it?',
            caption: 'To refuse a slot in the past, the scheduler asks its clock for the time. It’s 8:30 on Monday.',
            focus: ['scheduler', 'clock'],
            activeEdges: ['s-cl'],
            packets: [
              { path: ['scheduler', 'clock'], label: 'now()' },
              { path: ['clock', 'scheduler'], label: '08:30', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The easy rules first',
            caption: 'The scheduler checks the cheap rules: at least one person, the slot doesn’t start before 8:30, and three people fit in four seats. All pass.',
            focus: ['scheduler'],
            inspect: [{ label: 'Checks', content: 'attendees 3 >= 1                 ok\nstart 10:00 not before now 08:30  ok\nattendees 3 <= capacity 4         ok', language: 'text' }],
          },
          {
            title: 'Ask the room’s calendar',
            caption: 'Only Kaveri’s calendar can clash, so the scheduler asks it alone.',
            focus: ['scheduler', 'kaveri'],
            activeEdges: ['s-k'],
            packets: [{ path: ['scheduler', 'kaveri'], label: 'isFree(slot)' }],
          },
          {
            title: 'Look at the meeting just before',
            caption: '`floorEntry(10:00)` returns the meeting with the latest start at or before 10:00. That’s Kabir’s standup at 9:30.',
            focus: ['kaveri'],
            nodeState: { kaveri: { tone: 'busy', badge: 'lookup' } },
            inspect: [{ label: 'kaveri.byStart', content: '09:30 -> Standup (09:30-10:15)\n\nfloorEntry(10:00) = 09:30 Standup', language: 'text' }],
          },
          {
            title: 'Does it run past 10:00?',
            caption: 'The standup ends at 10:15, after the request starts. So the two slots share 10:00 to 10:15. One clash is enough; there’s no need to look further.',
            focus: ['kaveri'],
            nodeState: { kaveri: { tone: 'error', badge: 'clash' } },
            inspect: [{ label: 'overlaps?', content: '10:00 < 10:15  yes\n09:30 < 11:00  yes\noverlap = yes', language: 'text' }],
          },
          {
            title: 'Not free',
            caption: 'The calendar answers `false`.',
            focus: ['scheduler', 'kaveri'],
            activeEdges: ['s-k'],
            packets: [{ path: ['kaveri', 'scheduler'], label: 'false', tone: 'response' }],
          },
          {
            title: 'Priya is told why',
            caption: 'The scheduler refuses with a message the app can show. Nothing was booked, so there’s nothing to undo.',
            focus: ['code', 'scheduler'],
            activeEdges: ['c-s'],
            packets: [{ path: ['scheduler', 'code'], label: 'not free', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Priya refused: Kaveri is not free 10:00-11:00', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A calendar with 3 meetings or 3,000 does the same two lookups. `TreeMap` keeps its keys in a balanced tree (a red-black tree), and the Java documentation promises "guaranteed log(n) time cost" for `containsKey`, `get`, `put` and `remove`. The neighbor lookups walk the same tree from the top down, so for 3,000 meetings they take a couple of dozen steps at most, instead of 3,000 comparisons.',
    },
    {
      kind: 'think',
      question: 'The calendar checks two neighbors: the meeting starting at or before 10:00, and the one starting at or after 10:00. Why is that enough? Could a meeting further away still clash?',
      answer: 'No. Meetings in one room never overlap each other, so sorting by start also sorts them by end. Every meeting before the floor neighbor ended no later than that neighbor started, which is at or before 10:00, so none of them reaches into the request. Every meeting after the ceiling neighbor starts even later, so if the ceiling neighbor starts at or after 11:00, they all do. You can even use one lookup: `lowerEntry(end)` finds the last meeting starting before 11:00, and the slot is free exactly when that meeting (if any) ends at or before 10:00. Two lookups read more clearly, so the code uses two.',
    },
    { kind: 'heading', text: 'Key flow: any room for three' },
    {
      kind: 'text',
      text: 'Priya doesn’t care which room she gets. She asks for any free room for three people, 10:00 to 11:00. The scheduler checks every room big enough and offers the smallest free one. Why the smallest? Because a team of ten will need the 12-seat Ganga room later, and a three-person call shouldn’t take it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Priya asks for any room for three',
        width: 800,
        height: 430,
        nodes: [aCode, aScheduler, aKaveri, aNarmada, aGanga],
        edges: [
          { id: 'c-s', from: 'code', to: 'scheduler' },
          { id: 's-k', from: 'scheduler', to: 'kaveri' },
          { id: 's-n', from: 'scheduler', to: 'narmada' },
          { id: 's-g', from: 'scheduler', to: 'ganga' },
        ],
        steps: [
          {
            title: 'Any room will do',
            caption: 'The app calls `bookAnyRoom("Client call", "Priya", 10:00–11:00, 3)`. The scheduler runs the same cheap checks as before, then looks at every room big enough for three.',
            focus: ['code', 'scheduler'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'scheduler'], label: 'bookAnyRoom(3)' }],
          },
          {
            title: 'Kaveri is busy',
            caption: 'Kaveri seats four, enough for three. But its calendar has the standup until 10:15, so it says no.',
            focus: ['scheduler', 'kaveri'],
            activeEdges: ['s-k'],
            nodeState: { kaveri: { tone: 'error', badge: 'busy' } },
            packets: [
              { path: ['scheduler', 'kaveri'], label: 'isFree?' },
              { path: ['kaveri', 'scheduler'], label: 'false', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Narmada is free',
            caption: 'Narmada seats six and has nothing booked. Its calendar finds no neighbor at all.',
            focus: ['scheduler', 'narmada'],
            activeEdges: ['s-n'],
            nodeState: { kaveri: { tone: 'error', badge: 'busy' }, narmada: { tone: 'ok', badge: 'free' } },
            packets: [
              { path: ['scheduler', 'narmada'], label: 'isFree?' },
              { path: ['narmada', 'scheduler'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Ganga is free too',
            caption: 'Ganga seats twelve and is also empty. The scheduler now has two candidates.',
            focus: ['scheduler', 'ganga'],
            activeEdges: ['s-g'],
            nodeState: { kaveri: { tone: 'error', badge: 'busy' }, narmada: { tone: 'ok', badge: 'free' }, ganga: { tone: 'ok', badge: 'free' } },
            packets: [
              { path: ['scheduler', 'ganga'], label: 'isFree?' },
              { path: ['ganga', 'scheduler'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Smallest first',
            caption: 'The free rooms are sorted by seats, smallest first. Narmada wins with six seats; Ganga stays free for a bigger group.',
            focus: ['scheduler'],
            nodeState: { narmada: { tone: 'ok', badge: 'chosen' }, ganga: { tone: 'ok', badge: 'free' } },
            inspect: [{ label: 'findFreeRooms(10:00-11:00, 3)', content: 'Narmada   6 seats\nGanga    12 seats', language: 'text' }],
          },
          {
            title: 'Book Narmada',
            caption: 'The scheduler calls `book` for Narmada, which runs its checks again under the same lock, creates meeting M-2 and adds it to Narmada’s calendar.',
            focus: ['scheduler', 'narmada'],
            activeEdges: ['s-n'],
            nodeState: { narmada: { tone: 'ok', badge: 'M-2' } },
            packets: [{ path: ['scheduler', 'narmada'], label: 'add(M-2)' }],
            inspect: [{ label: 'narmada.byStart', content: '10:00 -> Client call (10:00-11:00)', language: 'text' }],
          },
          {
            title: 'Priya has a room',
            caption: 'The meeting goes back to the app, which shows Narmada on Priya’s screen.',
            focus: ['code', 'scheduler'],
            activeEdges: ['c-s'],
            packets: [{ path: ['scheduler', 'code'], label: 'M-2 in Narmada', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'M-2: Client call in Narmada, 10:00-11:00', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'Times are Java `LocalDateTime` values: a date and a time of day, with no time zone, which is right for one office. The TypeScript tab uses `Date` values in UTC.\n\nWe start with the clock. Java has a built-in `java.time.Clock`; a one-method interface of our own does the same job and keeps both tabs alike. With a single method, the demo can create one with a one-line lambda that always says "Monday, 8:30". The TypeScript file also holds a small helper that prints a time as `HH:MM`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Clock.java',
      caption: 'Where the scheduler gets the current time.',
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

/** A time as HH:MM, the way Java prints a LocalTime. */
function hhmm(date: Date): string {
  return date.toISOString().slice(11, 16);
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the most important small class in the project. A slot never changes once made, so in Java it’s a **record**: a class whose fields are fixed at creation, with accessors named after the fields (`slot.start()`). Its compact constructor (the short constructor form a record allows, with no parameter list) refuses a slot that ends before it starts.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'TimeSlot.java',
      caption: 'A start and an end, and the one overlap rule.',
      code: `import java.time.LocalDateTime;

public record TimeSlot(LocalDateTime start, LocalDateTime end) {
    public TimeSlot {
        if (!start.isBefore(end)) {
            throw new IllegalArgumentException("A slot must end after it starts: " + start + " to " + end);
        }
    }

    /** Half-open: a slot that ends at 10:15 does not overlap one that starts at 10:15. */
    public boolean overlaps(TimeSlot other) {
        return start.isBefore(other.end()) && other.start().isBefore(end);
    }

    public String describe() {
        return start.toLocalTime() + "-" + end.toLocalTime();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'timeSlot.ts',
          code: `class TimeSlot {
  readonly start: Date;
  readonly end: Date;

  constructor(start: Date, end: Date) {
    if (start.getTime() >= end.getTime()) {
      throw new RangeError(\`A slot must end after it starts: \${start.toISOString()} to \${end.toISOString()}\`);
    }
    this.start = start;
    this.end = end;
  }

  /** Half-open: a slot that ends at 10:15 does not overlap one that starts at 10:15. */
  overlaps(other: TimeSlot): boolean {
    return this.start.getTime() < other.end.getTime() && other.start.getTime() < this.end.getTime();
  }

  describe(): string {
    return \`\${hhmm(this.start)}-\${hhmm(this.end)}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that `overlaps` is the rule from the diagram, word for word, and that a slot from 11:00 to 10:00 can’t even be created. Every other class trusts `TimeSlot`, so the rule lives in exactly one place.',
    },
    {
      kind: 'text',
      text: 'A room is three facts that never change. The record refuses a room with no seats.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Room.java',
      caption: 'A meeting room and its seats.',
      code: `public record Room(String id, String name, int capacity) {
    public Room {
        if (capacity < 1) {
            throw new IllegalArgumentException("A room needs at least one seat: " + capacity);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'room.ts',
          code: `class Room {
  readonly id: string;
  readonly name: string;
  readonly capacity: number;

  constructor(id: string, name: string, capacity: number) {
    if (!Number.isInteger(capacity) || capacity < 1) {
      throw new RangeError(\`A room needs at least one seat: \${capacity}\`);
    }
    this.id = id;
    this.name = name;
    this.capacity = capacity;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A meeting is a booking that has been accepted. It points to its room and its slot.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Meeting.java',
      caption: 'One booking.',
      code: `public record Meeting(String id, Room room, String title, String organizer, TimeSlot slot, int attendees) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'meeting.ts',
          code: `class Meeting {
  readonly id: string;
  readonly room: Room;
  readonly title: string;
  readonly organizer: string;
  readonly slot: TimeSlot;
  readonly attendees: number;

  constructor(id: string, room: Room, title: string, organizer: string, slot: TimeSlot, attendees: number) {
    this.id = id;
    this.room = room;
    this.title = title;
    this.organizer = organizer;
    this.slot = slot;
    this.attendees = attendees;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Neither a `Room` nor a `Meeting` checks for clashes: one meeting can’t know about the others. That needs a view of the whole room’s day, which is the calendar, the sheet on the door. In Java it’s a `TreeMap` from start time to meeting. `floorEntry(key)` returns the entry with the greatest key at or before `key`, and `ceilingEntry(key)` the entry with the smallest key at or after it. `subMap(from, true, to, false)` is a live view of the keys from `from` up to, but not including, `to`: one day’s meetings, already in order.\n\nTypeScript has no built-in sorted map, so its version keeps a sorted array and finds positions with **binary search**: look at the middle, throw away the half that can’t hold the answer, and repeat. Finding a position takes about log n steps. Inserting into the array still shifts the later elements, which is fine for one room’s bookings.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RoomCalendar.java',
      caption: 'One room’s meetings, sorted by start time.',
      code: `import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class RoomCalendar {
    // Meetings in this room never overlap, so no two share a start time,
    // and the start time works as the key.
    private final TreeMap<LocalDateTime, Meeting> byStart = new TreeMap<>();

    public boolean isFree(TimeSlot slot) {
        Map.Entry<LocalDateTime, Meeting> before = byStart.floorEntry(slot.start());
        if (before != null && before.getValue().slot().overlaps(slot)) {
            return false;
        }
        Map.Entry<LocalDateTime, Meeting> after = byStart.ceilingEntry(slot.start());
        return after == null || !after.getValue().slot().overlaps(slot);
    }

    public void add(Meeting meeting) {
        if (!isFree(meeting.slot())) {
            throw new IllegalStateException(meeting.slot().describe() + " is already taken");
        }
        byStart.put(meeting.slot().start(), meeting);
    }

    public void remove(Meeting meeting) {
        byStart.remove(meeting.slot().start(), meeting);
    }

    /** Meetings that start at or after from and before to, in time order. */
    public List<Meeting> meetingsStartingBetween(LocalDateTime from, LocalDateTime to) {
        return new ArrayList<>(byStart.subMap(from, true, to, false).values());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'roomCalendar.ts',
          code: `class RoomCalendar {
  // Meetings in this room, sorted by start time. They never overlap.
  private readonly meetings: Meeting[] = [];

  isFree(slot: TimeSlot): boolean {
    const i = this.firstIndexAtOrAfter(slot.start);
    // meetings[i - 1] starts before the slot; meetings[i] starts at or after it.
    if (i > 0 && this.meetings[i - 1].slot.overlaps(slot)) {
      return false;
    }
    return i === this.meetings.length || !this.meetings[i].slot.overlaps(slot);
  }

  add(meeting: Meeting): void {
    if (!this.isFree(meeting.slot)) {
      throw new Error(\`\${meeting.slot.describe()} is already taken\`);
    }
    this.meetings.splice(this.firstIndexAtOrAfter(meeting.slot.start), 0, meeting);
  }

  remove(meeting: Meeting): void {
    const index = this.meetings.indexOf(meeting);
    if (index >= 0) {
      this.meetings.splice(index, 1);
    }
  }

  /** Meetings that start at or after from and before to, in time order. */
  meetingsStartingBetween(from: Date, to: Date): Meeting[] {
    return this.meetings.slice(this.firstIndexAtOrAfter(from), this.firstIndexAtOrAfter(to));
  }

  /** Binary search: the index of the first meeting that starts at or after time. */
  private firstIndexAtOrAfter(time: Date): number {
    let low = 0;
    let high = this.meetings.length;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (this.meetings[mid].slot.start.getTime() < time.getTime()) {
        low = mid + 1;
      } else {
        high = mid;
      }
    }
    return low;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that `isFree` checks the meeting just before the slot and the meeting just after, and nothing else. `add` checks again before it stores anything, so even a caller that forgets to ask first can’t create a clash. `remove(key, value)` removes the entry only if that key still maps to this meeting.\n\n**A sorted calendar per room turns "does anything clash?" into two quick lookups.**',
    },
    {
      kind: 'text',
      text: 'Finally the scheduler. It holds the rooms, one calendar per room, and every meeting by ID so `cancel` can find it. Three details matter.',
    },
    {
      kind: 'list',
      items: [
        'Cheap rules come first: at least one person, not in the past, enough seats. Only then does the scheduler ask the calendar.',
        '`findFreeRooms` sorts by seats, smallest first, and by name when two rooms have the same number of seats, so the result is always in the same order.',
        'In Java, every public method is `synchronized`, so one booking finishes before the next starts. `bookAnyRoom` calls `findFreeRooms` and `book`, which are synchronized too. That is allowed: Java’s built-in locks are **reentrant**, meaning a thread that already holds a lock can take it again. The TypeScript version needs no lock, because these methods contain no `await`.',
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MeetingScheduler.java',
      caption: 'The entry point for the booking app.',
      code: `import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public class MeetingScheduler {
    private final Clock clock;
    private final Map<String, Room> rooms = new LinkedHashMap<>();
    private final Map<String, RoomCalendar> calendars = new HashMap<>();
    private final Map<String, Meeting> meetings = new HashMap<>();
    private int nextMeetingNumber = 1;

    public MeetingScheduler(Clock clock) {
        this.clock = clock;
    }

    public synchronized void addRoom(Room room) {
        if (rooms.putIfAbsent(room.id(), room) != null) {
            throw new IllegalArgumentException("Room " + room.id() + " already exists");
        }
        calendars.put(room.id(), new RoomCalendar());
    }

    public synchronized Meeting book(String roomId, String title, String organizer, TimeSlot slot, int attendees) {
        Room room = findRoom(roomId);
        checkBookable(slot, attendees);
        if (attendees > room.capacity()) {
            throw new IllegalStateException(room.name() + " seats " + room.capacity() + ", not " + attendees);
        }
        RoomCalendar calendar = calendars.get(roomId);
        if (!calendar.isFree(slot)) {
            throw new IllegalStateException(room.name() + " is not free " + slot.describe());
        }
        Meeting meeting = new Meeting("M-" + nextMeetingNumber++, room, title, organizer, slot, attendees);
        calendar.add(meeting);
        meetings.put(meeting.id(), meeting);
        return meeting;
    }

    /** Free rooms big enough for the group, smallest first. */
    public synchronized List<Room> findFreeRooms(TimeSlot slot, int attendees) {
        List<Room> free = new ArrayList<>();
        for (Room room : rooms.values()) {
            if (room.capacity() >= attendees && calendars.get(room.id()).isFree(slot)) {
                free.add(room);
            }
        }
        free.sort(Comparator.comparingInt(Room::capacity).thenComparing(Room::name));
        return free;
    }

    public synchronized Optional<Meeting> bookAnyRoom(String title, String organizer, TimeSlot slot, int attendees) {
        checkBookable(slot, attendees);
        List<Room> free = findFreeRooms(slot, attendees);
        if (free.isEmpty()) {
            return Optional.empty();
        }
        return Optional.of(book(free.get(0).id(), title, organizer, slot, attendees));
    }

    public synchronized void cancel(String meetingId) {
        Meeting meeting = meetings.remove(meetingId);
        if (meeting == null) {
            throw new IllegalArgumentException("No meeting " + meetingId);
        }
        calendars.get(meeting.room().id()).remove(meeting);
    }

    public synchronized List<Meeting> scheduleFor(String roomId, LocalDate day) {
        findRoom(roomId);
        return calendars.get(roomId).meetingsStartingBetween(day.atStartOfDay(), day.plusDays(1).atStartOfDay());
    }

    private void checkBookable(TimeSlot slot, int attendees) {
        if (attendees < 1) {
            throw new IllegalArgumentException("A meeting needs at least one person");
        }
        if (slot.start().isBefore(clock.now())) {
            throw new IllegalStateException("Cannot book in the past: " + slot.describe());
        }
    }

    private Room findRoom(String roomId) {
        Room room = rooms.get(roomId);
        if (room == null) {
            throw new IllegalArgumentException("No room " + roomId);
        }
        return room;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'meetingScheduler.ts',
          code: `class MeetingScheduler {
  private readonly clock: Clock;
  private readonly rooms = new Map<string, Room>();
  private readonly calendars = new Map<string, RoomCalendar>();
  private readonly meetings = new Map<string, Meeting>();
  private nextMeetingNumber = 1;

  constructor(clock: Clock) {
    this.clock = clock;
  }

  addRoom(room: Room): void {
    if (this.rooms.has(room.id)) {
      throw new RangeError(\`Room \${room.id} already exists\`);
    }
    this.rooms.set(room.id, room);
    this.calendars.set(room.id, new RoomCalendar());
  }

  book(roomId: string, title: string, organizer: string, slot: TimeSlot, attendees: number): Meeting {
    const room = this.findRoom(roomId);
    this.checkBookable(slot, attendees);
    if (attendees > room.capacity) {
      throw new Error(\`\${room.name} seats \${room.capacity}, not \${attendees}\`);
    }
    const calendar = this.calendarOf(roomId);
    if (!calendar.isFree(slot)) {
      throw new Error(\`\${room.name} is not free \${slot.describe()}\`);
    }
    const meeting = new Meeting(\`M-\${this.nextMeetingNumber++}\`, room, title, organizer, slot, attendees);
    calendar.add(meeting);
    this.meetings.set(meeting.id, meeting);
    return meeting;
  }

  /** Free rooms big enough for the group, smallest first. */
  findFreeRooms(slot: TimeSlot, attendees: number): Room[] {
    return [...this.rooms.values()]
      .filter((room) => room.capacity >= attendees && this.calendarOf(room.id).isFree(slot))
      .sort((a, b) => a.capacity - b.capacity || a.name.localeCompare(b.name));
  }

  bookAnyRoom(title: string, organizer: string, slot: TimeSlot, attendees: number): Meeting | null {
    this.checkBookable(slot, attendees);
    const free = this.findFreeRooms(slot, attendees);
    if (free.length === 0) {
      return null;
    }
    return this.book(free[0].id, title, organizer, slot, attendees);
  }

  cancel(meetingId: string): void {
    const meeting = this.meetings.get(meetingId);
    if (meeting === undefined) {
      throw new RangeError(\`No meeting \${meetingId}\`);
    }
    this.meetings.delete(meetingId);
    this.calendarOf(meeting.room.id).remove(meeting);
  }

  scheduleFor(roomId: string, day: Date): Meeting[] {
    this.findRoom(roomId);
    const nextDay = new Date(day.getTime() + 86_400_000);
    return this.calendarOf(roomId).meetingsStartingBetween(day, nextDay);
  }

  private checkBookable(slot: TimeSlot, attendees: number): void {
    if (!Number.isInteger(attendees) || attendees < 1) {
      throw new RangeError('A meeting needs at least one person');
    }
    if (slot.start.getTime() < this.clock.now().getTime()) {
      throw new Error(\`Cannot book in the past: \${slot.describe()}\`);
    }
  }

  private findRoom(roomId: string): Room {
    const room = this.rooms.get(roomId);
    if (room === undefined) {
      throw new RangeError(\`No room \${roomId}\`);
    }
    return room;
  }

  private calendarOf(roomId: string): RoomCalendar {
    const calendar = this.calendars.get(roomId);
    if (calendar === undefined) {
      throw new RangeError(\`No room \${roomId}\`);
    }
    return calendar;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'So `book` checks the cheap rules, asks one calendar, and stores the meeting in two places: the room’s calendar for clash checks, and a map by ID for cancelling. `bookAnyRoom` finds the free rooms and books the smallest, all under one lock, so no other booking can take that room in between.',
    },
    {
      kind: 'text',
      text: 'Time to replay Monday morning. The office floor has three rooms: Kaveri (4 seats), Narmada (6) and Ganga (12). The clock is stopped at 8:30 on Monday, 9 March 2026. Small helpers in the demo build slots on that day and print what happened.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Monday morning on the office floor, with the printed output.',
      code: `import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        Clock clock = () -> LocalDateTime.of(2026, 3, 9, 8, 30); // Monday, 8:30 am
        MeetingScheduler scheduler = new MeetingScheduler(clock);
        scheduler.addRoom(new Room("R1", "Kaveri", 4));
        scheduler.addRoom(new Room("R2", "Narmada", 6));
        scheduler.addRoom(new Room("R3", "Ganga", 12));

        book(scheduler, "R1", "Standup", "Kabir", slot("09:30", "10:15"), 4);
        book(scheduler, "R1", "Client call", "Priya", slot("10:00", "11:00"), 3);
        bookAny(scheduler, "Client call", "Priya", slot("10:00", "11:00"), 3);
        book(scheduler, "R1", "One-on-one", "Neha", slot("10:15", "11:00"), 2);
        bookAny(scheduler, "All hands", "Rohan", slot("15:00", "16:00"), 14);
        book(scheduler, "R3", "Interview", "Imran", slot("08:00", "08:30"), 3);

        System.out.println("Free for 4 at 10:30-11:00: " + names(scheduler.findFreeRooms(slot("10:30", "11:00"), 4)));
        scheduler.cancel("M-2");
        System.out.println("M-2 cancelled");
        System.out.println("Free for 4 at 10:30-11:00: " + names(scheduler.findFreeRooms(slot("10:30", "11:00"), 4)));

        System.out.println("Kaveri on 2026-03-09:");
        for (Meeting meeting : scheduler.scheduleFor("R1", LocalDate.of(2026, 3, 9))) {
            System.out.println("  " + meeting.slot().describe() + " " + meeting.title() + " (" + meeting.organizer() + ")");
        }
    }

    private static TimeSlot slot(String from, String to) {
        return new TimeSlot(LocalDateTime.parse("2026-03-09T" + from), LocalDateTime.parse("2026-03-09T" + to));
    }

    private static void book(MeetingScheduler scheduler, String roomId, String title, String organizer,
                             TimeSlot slot, int attendees) {
        try {
            print(scheduler.book(roomId, title, organizer, slot, attendees));
        } catch (IllegalStateException e) {
            System.out.println(organizer + " refused: " + e.getMessage());
        }
    }

    private static void bookAny(MeetingScheduler scheduler, String title, String organizer, TimeSlot slot, int attendees) {
        scheduler.bookAnyRoom(title, organizer, slot, attendees).ifPresentOrElse(
                Main::print,
                () -> System.out.println(organizer + ": no free room for " + attendees + " people at " + slot.describe()));
    }

    private static void print(Meeting meeting) {
        System.out.println(meeting.id() + ": " + meeting.title() + " in " + meeting.room().name() + ", " + meeting.slot().describe());
    }

    private static List<String> names(List<Room> rooms) {
        return rooms.stream().map(Room::name).toList();
    }
}

// M-1: Standup in Kaveri, 09:30-10:15
// Priya refused: Kaveri is not free 10:00-11:00
// M-2: Client call in Narmada, 10:00-11:00
// M-3: One-on-one in Kaveri, 10:15-11:00
// Rohan: no free room for 14 people at 15:00-16:00
// Imran refused: Cannot book in the past: 08:00-08:30
// Free for 4 at 10:30-11:00: [Ganga]
// M-2 cancelled
// Free for 4 at 10:30-11:00: [Narmada, Ganga]
// Kaveri on 2026-03-09:
//   09:30-10:15 Standup (Kabir)
//   10:15-11:00 One-on-one (Neha)`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function slot(from: string, to: string): TimeSlot {
  return new TimeSlot(new Date(\`2026-03-09T\${from}:00Z\`), new Date(\`2026-03-09T\${to}:00Z\`));
}

function print(meeting: Meeting): void {
  console.log(\`\${meeting.id}: \${meeting.title} in \${meeting.room.name}, \${meeting.slot.describe()}\`);
}

function book(scheduler: MeetingScheduler, roomId: string, title: string, organizer: string, s: TimeSlot, attendees: number): void {
  try {
    print(scheduler.book(roomId, title, organizer, s, attendees));
  } catch (e) {
    if (e instanceof Error) console.log(\`\${organizer} refused: \${e.message}\`);
  }
}

function bookAny(scheduler: MeetingScheduler, title: string, organizer: string, s: TimeSlot, attendees: number): void {
  const meeting = scheduler.bookAnyRoom(title, organizer, s, attendees);
  if (meeting === null) {
    console.log(\`\${organizer}: no free room for \${attendees} people at \${s.describe()}\`);
  } else {
    print(meeting);
  }
}

function names(rooms: Room[]): string {
  return \`[\${rooms.map((room) => room.name).join(', ')}]\`;
}

const clock: Clock = { now: () => new Date('2026-03-09T08:30:00Z') }; // Monday, 8:30 am
const scheduler = new MeetingScheduler(clock);
scheduler.addRoom(new Room('R1', 'Kaveri', 4));
scheduler.addRoom(new Room('R2', 'Narmada', 6));
scheduler.addRoom(new Room('R3', 'Ganga', 12));

book(scheduler, 'R1', 'Standup', 'Kabir', slot('09:30', '10:15'), 4);
book(scheduler, 'R1', 'Client call', 'Priya', slot('10:00', '11:00'), 3);
bookAny(scheduler, 'Client call', 'Priya', slot('10:00', '11:00'), 3);
book(scheduler, 'R1', 'One-on-one', 'Neha', slot('10:15', '11:00'), 2);
bookAny(scheduler, 'All hands', 'Rohan', slot('15:00', '16:00'), 14);
book(scheduler, 'R3', 'Interview', 'Imran', slot('08:00', '08:30'), 3);

console.log(\`Free for 4 at 10:30-11:00: \${names(scheduler.findFreeRooms(slot('10:30', '11:00'), 4))}\`);
scheduler.cancel('M-2');
console.log('M-2 cancelled');
console.log(\`Free for 4 at 10:30-11:00: \${names(scheduler.findFreeRooms(slot('10:30', '11:00'), 4))}\`);

console.log('Kaveri on 2026-03-09:');
for (const meeting of scheduler.scheduleFor('R1', new Date('2026-03-09'))) {
  console.log(\`  \${meeting.slot.describe()} \${meeting.title} (\${meeting.organizer})\`);
}

// M-1: Standup in Kaveri, 09:30-10:15
// Priya refused: Kaveri is not free 10:00-11:00
// M-2: Client call in Narmada, 10:00-11:00
// M-3: One-on-one in Kaveri, 10:15-11:00
// Rohan: no free room for 14 people at 15:00-16:00
// Imran refused: Cannot book in the past: 08:00-08:30
// Free for 4 at 10:30-11:00: [Ganga]
// M-2 cancelled
// Free for 4 at 10:30-11:00: [Narmada, Ganga]
// Kaveri on 2026-03-09:
//   09:30-10:15 Standup (Kabir)
//   10:15-11:00 One-on-one (Neha)`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Priya’s request for Kaveri clashed with the standup, exactly as in the first flow, so she got Narmada instead. Neha booked Kaveri from 10:15, the minute the standup ends, and the half-open rule let her. No room seats 14 people, and Imran couldn’t book a time that had already passed.\n\nWhen Priya’s call was cancelled, Narmada came back into the free list, ahead of Ganga because it’s smaller. And Kaveri’s day came out in time order with no sorting step, because the calendar was sorted all along.',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      caption: 'The main decisions, the pattern or principle behind each, and why.',
      columns: ['Decision', 'Pattern or principle', 'Why'],
      rows: [
        ['The overlap rule lives in `TimeSlot`', '[Value objects](lesson:entities-and-value-objects), [DRY](lesson:dry-kiss-yagni)', 'One rule, written once. The bug in Priya’s old app came from an overlap check written by hand in the wrong place.'],
        ['One calendar per room', '[Single responsibility](lesson:single-responsibility)', 'Meetings in different rooms never clash, so each check looks at one room only.'],
        ['A sorted map keyed by start time', 'Choose the data structure for the question', 'Clash checks become two lookups, and a day’s schedule comes out already in order.'],
        ['Smallest free room first', 'A simple rule, easy to swap', 'Keeps big rooms for big groups. If the rule grows (nearest floor, has a screen), it becomes a [Strategy](lesson:strategy).'],
        ['Time from an injected `Clock`', '[Dependency inversion](lesson:dependency-inversion), [Testability](lesson:designing-for-testability)', 'The demo fixes the time at 8:30, so "in the past" is tested exactly.'],
        ['`add` checks for clashes again', 'Defense in depth', 'Even a caller that skips `isFree` cannot store a clash.'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** The simplest calendar is a plain list and a loop: a booking clashes if any meeting in the list overlaps it. That’s correct, and for a room with eight meetings a day it’s fast enough. The sorted map earns its place when calendars run months ahead with recurring meetings, and when you want a day’s schedule in order without sorting.\n\nAn **interval tree** is a tree built for a harder question: finding every stored interval that overlaps a given one, even when the stored intervals overlap each other. A person’s calendar across all rooms is like that, because people double-book themselves. For a single room the intervals never overlap, so the sorted map is enough.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'Two people press Book for Narmada, 10:00 to 11:00, at the same moment. Without a lock, both threads could ask `isFree`, both get `true`, and both store a meeting. That’s the check-then-act race from [Concurrency basics](lesson:concurrency-basics). Making the scheduler’s methods `synchronized` puts the check and the store inside one lock. An office floor makes a few bookings a minute, so one lock costs nothing you’d notice.\n\n`bookAnyRoom` needs the lock around *both* steps, finding and booking. If it released the lock in between, two requests could both pick Narmada. The second `book` would then fail even though Ganga was free.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Rohan and Neha ask for any room at once',
        width: 800,
        height: 400,
        nodes: [qRohan, qNeha, qScheduler, qNarmada, qGanga],
        edges: [
          { id: 'r-s', from: 'rohan', to: 'scheduler' },
          { id: 'n-s', from: 'neha', to: 'scheduler' },
          { id: 's-n', from: 'scheduler', to: 'narmada' },
          { id: 's-g', from: 'scheduler', to: 'ganga' },
        ],
        steps: [
          {
            title: 'Rohan’s thread gets the lock',
            caption: 'At the same moment, Rohan and Neha each ask for any room for six people, 14:00 to 15:00. Rohan’s thread calls `bookAnyRoom` first and takes the scheduler’s lock.',
            focus: ['rohan', 'scheduler'],
            activeEdges: ['r-s'],
            nodeState: { scheduler: { tone: 'busy', badge: 'locked: Rohan' } },
            packets: [{ path: ['rohan', 'scheduler'], label: 'bookAnyRoom(6)' }],
          },
          {
            title: 'Neha’s thread waits',
            caption: 'Neha’s thread calls the same method. The lock is taken, so it waits at the door without looking at any calendar.',
            focus: ['neha', 'scheduler'],
            activeEdges: ['n-s'],
            nodeState: { scheduler: { tone: 'busy', badge: 'locked: Rohan' }, neha: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['neha', 'scheduler'], label: 'bookAnyRoom(6)' }],
          },
          {
            title: 'Is Narmada free?',
            caption: 'Kaveri seats four, so it’s skipped. Rohan’s request asks Narmada’s calendar, which has nothing at 14:00.',
            focus: ['scheduler', 'narmada'],
            activeEdges: ['s-n'],
            nodeState: { scheduler: { tone: 'busy', badge: 'locked: Rohan' }, neha: { tone: 'warn', badge: 'waiting' } },
            packets: [
              { path: ['scheduler', 'narmada'], label: 'isFree?' },
              { path: ['narmada', 'scheduler'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Is Ganga free?',
            caption: 'Ganga is free too. Sorted by seats, Narmada comes first.',
            focus: ['scheduler', 'ganga'],
            activeEdges: ['s-g'],
            nodeState: { scheduler: { tone: 'busy', badge: 'locked: Rohan' }, neha: { tone: 'warn', badge: 'waiting' } },
            packets: [
              { path: ['scheduler', 'ganga'], label: 'isFree?' },
              { path: ['ganga', 'scheduler'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'findFreeRooms(14:00-15:00, 6)', content: 'Narmada   6 seats\nGanga    12 seats', language: 'text' }],
          },
          {
            title: 'Book Narmada, still locked',
            caption: '`book` runs under the same lock, because Java’s locks are reentrant. It checks Narmada once more and adds Rohan’s meeting.',
            focus: ['scheduler', 'narmada'],
            activeEdges: ['s-n'],
            nodeState: { scheduler: { tone: 'busy', badge: 'locked: Rohan' }, neha: { tone: 'warn', badge: 'waiting' }, narmada: { tone: 'ok', badge: 'Rohan' } },
            packets: [{ path: ['scheduler', 'narmada'], label: 'add(meeting)' }],
          },
          {
            title: 'Rohan has Narmada',
            caption: 'The meeting goes back to Rohan’s app, and the lock is released on the way out.',
            focus: ['rohan', 'scheduler'],
            activeEdges: ['r-s'],
            nodeState: { neha: { tone: 'warn', badge: 'waiting' }, narmada: { tone: 'ok', badge: 'Rohan' } },
            packets: [{ path: ['scheduler', 'rohan'], label: 'Narmada', tone: 'response' }],
          },
          {
            title: 'Now Neha’s thread runs',
            caption: 'Neha’s thread takes the lock and asks Narmada. Taking the same lock guarantees it sees Rohan’s meeting, so the answer is `false`.',
            focus: ['scheduler', 'narmada'],
            activeEdges: ['s-n'],
            nodeState: { scheduler: { tone: 'busy', badge: 'locked: Neha' }, narmada: { tone: 'error', badge: 'Rohan' } },
            packets: [
              { path: ['scheduler', 'narmada'], label: 'isFree?' },
              { path: ['narmada', 'scheduler'], label: 'false', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Ganga is still free',
            caption: 'Ganga is the only free room that fits six, so it’s the one Neha’s request picks.',
            focus: ['scheduler', 'ganga'],
            activeEdges: ['s-g'],
            nodeState: { scheduler: { tone: 'busy', badge: 'locked: Neha' }, narmada: { tone: 'ok', badge: 'Rohan' } },
            packets: [
              { path: ['scheduler', 'ganga'], label: 'isFree?' },
              { path: ['ganga', 'scheduler'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'findFreeRooms(14:00-15:00, 6)', content: 'Ganga    12 seats', language: 'text' }],
          },
          {
            title: 'Book Ganga',
            caption: '`book` checks Ganga again and adds Neha’s meeting.',
            focus: ['scheduler', 'ganga'],
            activeEdges: ['s-g'],
            nodeState: { scheduler: { tone: 'busy', badge: 'locked: Neha' }, narmada: { tone: 'ok', badge: 'Rohan' }, ganga: { tone: 'ok', badge: 'Neha' } },
            packets: [{ path: ['scheduler', 'ganga'], label: 'add(meeting)' }],
          },
          {
            title: 'Both have a room',
            caption: 'Neha gets Ganga. Finding and booking ran under one lock, so her request saw Rohan’s booking and moved on. Had the lock been let go in between, both would have picked Narmada, and Neha would have been refused while Ganga sat empty.',
            focus: ['neha', 'scheduler'],
            activeEdges: ['n-s'],
            nodeState: { narmada: { tone: 'ok', badge: 'Rohan' }, ganga: { tone: 'ok', badge: 'Neha' } },
            packets: [{ path: ['scheduler', 'neha'], label: 'Ganga', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'With several app servers, the lock in one process isn’t enough, so the database must refuse clashes itself. PostgreSQL can do exactly that with an **exclusion constraint**: a rule that no two rows may have values that conflict under a given operator. Its manual shows a room booking table with `EXCLUDE USING GIST (room WITH =, during WITH &&)`, where `during` is a time range and `&&` means "overlaps" (the `room WITH =` part needs the `btree_gist` extension). A clashing insert then fails with the error "conflicting key value violates exclusion constraint". The manual’s ranges use `[` for an included start and `)` for an excluded end, the same half-open rule as `TimeSlot`.',
    },
    {
      kind: 'list',
      items: [
        '**End before start, or a zero-length slot:** `TimeSlot` refuses to exist.',
        '**Back-to-back meetings:** allowed, because a slot does not include its end minute.',
        '**Group too big for the room:** refused with the room’s seat count in the message.',
        '**Booking in the past:** refused. A meeting that has already started also counts as in the past.',
        '**Cancelling twice, or an unknown meeting:** an `IllegalArgumentException`.',
        '**A meeting past midnight:** `scheduleFor` lists meetings by start time, so a late-night session that started the day before does not appear on the next day’s list. Office meetings rarely cross midnight, but say so if the interviewer asks.',
      ],
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'table',
      caption: 'Likely follow-up requirements and where each one plugs in.',
      columns: ['New requirement', 'Change'],
      rows: [
        ['Recurring meetings ("every Monday at 10 for 8 weeks")', 'A `Recurrence` that expands into a list of slots. The scheduler checks every slot first and books all of them or none, just like a seat hold in [Movie ticket booking](lesson:project-movie-ticket-booking).'],
        ['Rooms with a screen or a whiteboard', 'Add a set of features to `Room`, and filter on it in `findFreeRooms`.'],
        ['A better room choice', 'Move the sort in `findFreeRooms` behind a `RoomSelectionStrategy`: smallest first, nearest to the team, or has a screen.'],
        ['Several offices in different cities', 'Store times as `Instant` values (points on the timeline) and keep each office’s time zone, so 10:00 in Pune and 10:00 in another zone are different moments.'],
        ['Reminders before a meeting', 'Publish "meeting booked" and "meeting cancelled" events, and let a notifier schedule reminders. See [Observer](lesson:observer) and [Notification system](lesson:project-notification-system).'],
      ],
    },
  ],
  takeaways: [
    'Two time slots clash when each starts before the other ends: `a.start < b.end && b.start < a.end`.',
    'Use half-open slots, `[start, end)`, so back-to-back meetings are allowed.',
    'Give each room its own calendar, sorted by start time; a clash check then looks at only two neighbors.',
    'Offer the smallest free room that fits, so big rooms stay free for big groups.',
    'Check and book under one lock in a single process, and let the database refuse overlaps (an exclusion constraint) when there are many servers.',
  ],
  explainIt:
    'I’d start by asking whether meetings may touch, how a room is chosen, and whether times span time zones. The core value object is `TimeSlot`, a half-open interval that owns the overlap rule: each slot starts before the other ends. Each `Room` gets its own `RoomCalendar`, a `TreeMap` from start time to `Meeting`, because meetings in different rooms never clash. To check a slot, the calendar looks at the meeting just before it with `floorEntry` and just after with `ceilingEntry`, which takes logarithmic time. `MeetingScheduler` checks capacity and past times, finds free rooms smallest first, and books under one lock so check and store are atomic. With several servers, I’d let the database enforce it, for example with a PostgreSQL exclusion constraint on room and time range.',
  references: [
    {
      title: 'TreeMap (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html',
      source: 'Java SE 21 API documentation',
      note: 'The sorted map behind each room calendar: floorEntry, ceilingEntry, lowerEntry and subMap.',
    },
    {
      title: 'Range Types',
      url: 'https://www.postgresql.org/docs/current/rangetypes.html',
      source: 'PostgreSQL documentation',
      note: 'Time ranges, half-open bounds, and an exclusion constraint that stops overlapping room bookings.',
    },
    {
      title: 'Clock (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/Clock.html',
      source: 'Java SE 21 API documentation',
      note: 'Java’s built-in clock abstraction, and why passing a clock in makes time-based rules testable.',
    },
  ],
});
