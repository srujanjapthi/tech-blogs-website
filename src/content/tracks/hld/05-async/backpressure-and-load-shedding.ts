import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: an unbounded queue ---------- */

const users: DiagramNode = {
  id: 'users',
  label: 'Users',
  sublabel: 'booking apps',
  kind: 'user',
  x: 100,
  y: 150,
  info: 'Thousands of phones running the train-ticket app. Each app waits up to 10 seconds for an answer, then shows an error, and many people tap again.',
};

const unboundedQueue: DiagramNode = {
  id: 'queue',
  label: 'Request queue',
  sublabel: 'in memory, no limit',
  kind: 'queue',
  x: 390,
  y: 150,
  w: 170,
  info: 'Requests the server has accepted but not started yet. It lives in the server’s memory and has no size limit, so it accepts everything.',
};

const workers: DiagramNode = {
  id: 'workers',
  label: 'Workers',
  sublabel: '2,000 requests/s',
  kind: 'worker',
  x: 680,
  y: 150,
  w: 150,
  info: 'The threads that do the real work: check seats, write the booking to the database. Together they finish about 2,000 requests per second, however many are waiting.',
};

/* ---------- Diagram 2: bounded queue, shedding and deadlines ---------- */

const users2: DiagramNode = { ...users, x: 90, w: 124 };

const frontDoor: DiagramNode = {
  id: 'door',
  label: 'Front door',
  sublabel: 'admission check',
  kind: 'gateway',
  x: 290,
  y: 150,
  w: 146,
  info: 'The first code every request meets. It looks at how full the queue is and how important the request is, and decides in about a millisecond: let it in, or answer `503` right away.',
};

const boundedQueue: DiagramNode = {
  id: 'queue',
  label: 'Request queue',
  sublabel: 'limit 4,000',
  kind: 'queue',
  x: 505,
  y: 150,
  w: 150,
  info: 'The same queue, now with a limit of 4,000 requests: about 2 seconds of work at 2,000 per second. Each request is stamped with the time it arrived.',
};

const workers2: DiagramNode = {
  ...workers,
  sublabel: 'book the seats',
  x: 705,
  w: 150,
  info: 'The same worker threads. They check seats and write bookings to the database, about 2,000 requests per second while the database is healthy.',
};

/* ---------- Diagram 3: pull-based demand ---------- */

const stream: DiagramNode = {
  id: 'stream',
  label: 'Booking stream',
  sublabel: 'the publisher',
  kind: 'queue',
  x: 120,
  y: 150,
  w: 160,
  info: 'A stream of booking confirmations waiting to be sent as SMS. In Reactive Streams terms it’s the **publisher**: it may send only as many items as the subscriber has asked for.',
};

const smsSender: DiagramNode = {
  id: 'sender',
  label: 'SMS sender',
  sublabel: 'the subscriber',
  kind: 'worker',
  x: 410,
  y: 150,
  w: 150,
  info: 'Sends one SMS per confirmation. It has room for 2 messages in progress, and it tells the publisher how many more it can take. In Reactive Streams terms it’s the **subscriber**.',
};

const smsProvider: DiagramNode = {
  id: 'provider',
  label: 'SMS provider',
  sublabel: 'external API',
  kind: 'service',
  x: 690,
  y: 150,
  w: 150,
  info: 'An outside service that delivers text messages. It takes about a second per message, so it sets the pace for everything behind it.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 9:59 am and Lakshmi is watching the dashboard of a train-ticket app. At 10:00 the morning’s booking window opens. Requests jump from 1,500 a second to 3,000. The servers can finish about 2,000 a second.\n\nNothing fails at first. The servers accept every request and line it up in memory. But answers get slower: 50 ms, then 2 seconds, then 12. The apps give up at 10 seconds, and people tap Book again. At 10:00:50 a server runs out of memory and crashes. Every request it was holding is lost, and the next server takes its share of the flood.\n\nThe servers worked flat out the whole time. Yet after the first half minute, almost every answer they sent arrived too late. This lesson is about why, and what to do instead.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A metro station at rush hour',
      text: 'Picture a metro station at 6 pm. Trains leave every few minutes, and each takes a fixed number of people. That’s the station’s real capacity, and wishing won’t raise it.\n\nWhen crowds arrive faster than trains leave, the platform fills. A well-run station doesn’t let it overflow. Staff close the entry gates for a few minutes, so people wait outside, where there is room. On a really bad evening, a guard at the street entrance tells people early: "Long wait, take a bus or come back in 20 minutes." Those people lose a minute, not an hour on a crushed platform.',
    },
    {
      kind: 'table',
      caption: 'Each part of the station has a partner in the system.',
      columns: ['At the metro station', 'In the system'],
      rows: [
        ['Trains leaving at a fixed rate', 'Workers finishing a fixed number of requests per second'],
        ['The platform, with room for so many people', 'A **bounded queue**'],
        ['Gates that close when the platform is full', '**Backpressure**: the producer is made to wait'],
        ['The guard at the street saying "come back in 20 minutes"', '**Load shedding**: a quick `503` with `Retry-After`'],
        ['Someone who gives up and leaves the platform', 'A request whose **deadline** has passed'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Backpressure', meaning: 'A signal that travels back from a slow consumer to its producer, saying "slow down". The producer then waits, or sends less.' },
        { term: 'Bounded queue', meaning: 'A queue with a maximum size. When it’s full, new work has to wait or be refused.' },
        { term: 'Flow control', meaning: 'A protocol in which the receiver says how much it can take, and the sender never sends more.' },
        { term: 'Load shedding', meaning: 'Refusing some work on purpose when overloaded, so the work you accept still finishes in time.' },
        { term: 'Goodput', meaning: 'The part of throughput that is actually useful: requests answered correctly while the caller is still waiting.' },
        { term: 'Deadline', meaning: 'The moment after which a request’s answer is no longer useful, because the caller has given up.' },
      ],
    },
    { kind: 'heading', text: 'What an unbounded queue really does' },
    {
      kind: 'text',
      text: 'In [Message Queues](lesson:message-queues) you saw a queue absorb a short rush and drain afterwards. That works when the rush ends. Lakshmi’s rush doesn’t end for minutes, and her queue has no limit. Let’s do the arithmetic.\n\nWork arrives at 3,000 requests a second and leaves at 2,000. So the backlog grows by 1,000 every second. After 20 seconds, 20,000 requests are waiting. A new request now waits about 20,000 ÷ 2,000 = 10 seconds before a worker even starts it. That’s exactly when the app gives up.',
    },
    {
      kind: 'text',
      text: 'From here on, every new request gets its answer after the person has stopped waiting. The workers still finish 2,000 requests a second, so the throughput graph looks healthy. But ten seconds later, when those late answers start coming out, the useful work, the **goodput**, falls close to zero. Worse, people tap again, so each lost request comes back as a new one, and the queue grows even faster. Here it is step by step.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'An unbounded queue in a long rush',
        width: 800,
        height: 290,
        nodes: [users, unboundedQueue, workers],
        edges: [
          { id: 'u-q', from: 'users', to: 'queue' },
          { id: 'q-w', from: 'queue', to: 'workers' },
        ],
        steps: [
          {
            title: 'A normal morning',
            caption: 'At 9:59, about 1,500 requests arrive each second, and the workers can finish 2,000. Each request is picked up almost at once, so the queue stays nearly empty. Now watch what happens when arrivals pass the workers’ limit and stay there.',
            focus: ['users', 'queue', 'workers'],
            activeEdges: ['u-q', 'q-w'],
            loop: true,
            nodeState: { queue: { tone: 'ok', badge: 'about 0' }, workers: { badge: '1,500/s' } },
            packets: [
              { path: ['users', 'queue'], label: '1,500/s' },
              { path: ['queue', 'workers'], tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Metrics at 9:59', content: 'arriving:       1,500 / s\nfinishing:      1,500 / s   (can do 2,000)\nwaiting:        about 0\nanswer time:    about 50 ms' }],
          },
          {
            title: 'The window opens',
            caption: 'At 10:00, arrivals jump to 3,000 a second. The workers still finish 2,000. The queue accepts the other 1,000 every second, because nothing tells it to stop.',
            focus: ['users', 'queue', 'workers'],
            activeEdges: ['u-q', 'q-w'],
            loop: true,
            nodeState: { queue: { tone: 'warn', badge: '+1,000/s' }, workers: { tone: 'busy', badge: '2,000/s' } },
            packets: [
              { path: ['users', 'queue'], label: '3,000/s' },
              { path: ['users', 'queue'], delay: 0.4 },
              { path: ['queue', 'workers'], tone: 'data', delay: 1 },
            ],
          },
          {
            title: '20 seconds in: a 10-second wait',
            caption: 'By 10:00:20, 20,000 requests are waiting. A request that joins now waits about 10 seconds before any worker touches it.',
            focus: ['queue'],
            nodeState: { queue: { tone: 'warn', badge: '20,000 waiting' }, workers: { tone: 'busy', badge: '2,000/s' } },
            inspect: [{ label: 'Metrics at 10:00:20', content: 'arriving:       3,000 / s\nfinishing:      2,000 / s\nwaiting:        20,000\nwait in queue:  20,000 ÷ 2,000 = about 10 s' }],
          },
          {
            title: 'An answer nobody is waiting for',
            caption: 'A worker finishes a booking request that sat in the queue for 12 seconds. The app that sent it gave up 2 seconds ago. The work was done, the seat was checked, and the answer goes nowhere.',
            focus: ['users', 'queue', 'workers'],
            activeEdges: ['u-q', 'q-w'],
            nodeState: { workers: { tone: 'busy', badge: '2,000/s' }, users: { tone: 'error', badge: 'gave up at 10 s' }, queue: { tone: 'warn', badge: 'still growing' } },
            packets: [{ path: ['workers', 'queue', 'users'], label: 'reply, too late', tone: 'error' }],
          },
          {
            title: 'People tap again',
            caption: 'About half the people who saw an error tap Book again. Each retry is a brand-new request at the back of the queue. Arrivals climb to about 4,500 a second, and the backlog now grows by 2,500 every second.',
            focus: ['users', 'queue'],
            activeEdges: ['u-q'],
            loop: true,
            nodeState: { users: { tone: 'warn', badge: 'retrying' }, queue: { tone: 'error', badge: '+2,500/s' }, workers: { tone: 'busy', badge: '2,000/s' } },
            packets: [
              { path: ['users', 'queue'], label: 'retries' },
              { path: ['users', 'queue'], delay: 0.3 },
              { path: ['users', 'queue'], delay: 0.6 },
            ],
            inspect: [{ label: 'Metrics at 10:00:40', content: 'arriving:       ~4,500 / s   (3,000 new + ~1,500 retries)\nfinishing:      2,000 / s    (almost all too late)\nwaiting:        ~55,000' }],
          },
          {
            title: 'Out of memory',
            caption: 'Each waiting request holds memory: its body, its connection, its buffers. Around 10:00:50, with about 80,000 waiting, the process passes its memory limit and is killed.',
            focus: ['queue', 'workers'],
            nodeState: { queue: { tone: 'error', badge: '~80,000', note: 'process killed' }, workers: { tone: 'error', badge: 'down' } },
            inspect: [{ label: 'Rough memory estimate', content: 'waiting requests:  ~80,000\nmemory each:       ~40 KB (an estimate)\ntotal:             ~3.2 GB\nprocess limit:     3 GB' }],
          },
          {
            title: 'Everything it held is lost',
            caption: 'All 80,000 waiting requests vanish with the process, and their apps see errors too. The workers ran at full speed for 50 seconds, yet for the last 20 almost every answer came too late. **An unbounded queue doesn’t remove overload. It hides it, then fails all at once.**',
            focus: ['users', 'queue', 'workers'],
            activeEdges: ['u-q'],
            nodeState: { users: { tone: 'error', badge: 'errors' }, queue: { tone: 'error', badge: 'lost' }, workers: { tone: 'error', badge: 'down' } },
            packets: [{ path: ['queue', 'users'], label: 'connection reset', tone: 'error' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Two lessons hide in that diagram. First, past a certain point, accepting more work produces *less* useful output, not more. Second, the queue made things worse by hiding the problem. Without it, the overload would have been visible in the first second, while it was still small.',
    },
    { kind: 'heading', text: 'Bounded queues: decide what happens when it’s full' },
    {
      kind: 'text',
      text: 'The first fix is simple. Give the queue a limit. How big? Work backwards from the longest wait you can accept. If an answer is only useful within about 2 seconds, and workers finish 2,000 a second, then 2,000 × 2 = 4,000 requests is the most worth holding. Anything beyond that would wait too long anyway.\n\nThe limit forces a decision you were avoiding: what happens to request 4,001? There are two honest answers. The producer waits until there’s room, which is **backpressure**. Or the request is refused right away, which is **load shedding**. A buffered channel in Go, which is a queue with a fixed size, shows both.',
    },
    {
      kind: 'code',
      language: 'go',
      caption: 'A bounded queue with both behaviors. `Request` stands for whatever the workers process.',
      code: '// A bounded queue: room for 4,000 requests, no more.\nvar queue = make(chan Request, 4000)\n\n// Backpressure: wait until there is room.\nfunc submitBlocking(req Request) {\n\tqueue <- req\n}\n\n// Load shedding: take it if there is room, refuse at once if not.\nfunc trySubmit(req Request) bool {\n\tselect {\n\tcase queue <- req:\n\t\treturn true\n\tdefault:\n\t\treturn false // the caller answers 503 with Retry-After\n\t}\n}',
    },
    {
      kind: 'text',
      text: 'Notice how small the difference is. In `submitBlocking`, sending into a full channel simply blocks: the caller sits there until a worker takes something out. In `trySubmit`, the `select` with a `default` branch never waits. If the send can’t happen right now, it returns `false`, and the caller turns the request away.\n\nWhich one to use depends on who the producer is. Inside one program, or between stages of a data pipeline, blocking works well. A slow stage makes the stage before it wait, and that one makes the stage before it wait, all the way back to the source. Nothing piles up in the middle.\n\nFor people on the internet, blocking just moves the queue. Their requests now wait in open connections instead, still holding memory, still timing out. So at the edge of a system, shedding is usually the right choice.\n\n**A queue needs a limit, and you need to decide now what happens when it’s reached.**',
    },
    { kind: 'heading', text: 'Pull, don’t push: flow control' },
    {
      kind: 'text',
      text: 'Blocking works, but it’s blunt: the producer finds out the consumer is full only by bumping into the wall. There’s a gentler design. Let the consumer say up front how much it can take, and have the producer never send more. The consumer *pulls* work instead of having it *pushed* at it.\n\nThis is the idea behind **Reactive Streams**, a standard for passing data between parts of a program without blocking. Java 9 adopted the same interfaces as `java.util.concurrent.Flow`. The consumer, called the **subscriber**, calls `request(n)` to ask for n more items. The producer, the **publisher**, sends items through `onNext`. The first rule of the specification says the publisher may never send more items than have been requested.',
    },
    {
      kind: 'text',
      text: 'After a train booking, the app sends a confirmation SMS. The SMS provider takes about a second per message. Here’s an SMS sender that pulls confirmations only as fast as it can send them.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The subscriber sets the pace',
        width: 800,
        height: 290,
        nodes: [stream, smsSender, smsProvider],
        edges: [
          { id: 's-x', from: 'stream', to: 'sender' },
          { id: 'x-p', from: 'sender', to: 'provider' },
        ],
        steps: [
          {
            title: 'Ten confirmations waiting',
            caption: 'Ten booking confirmations are waiting in the stream. The SMS sender has room for 2 messages in progress at a time. Watch who decides how many move.',
            focus: ['stream', 'sender'],
            nodeState: { stream: { badge: '10 waiting' }, sender: { badge: 'room for 2' } },
          },
          {
            title: 'The sender asks for two',
            caption: 'The sender calls `request(2)`. That’s its demand: the publisher may now send up to 2 items, and no more.',
            focus: ['stream', 'sender'],
            activeEdges: ['s-x'],
            nodeState: { stream: { badge: 'demand 2' }, sender: { badge: 'room for 2' } },
            packets: [{ path: ['sender', 'stream'], label: 'request(2)' }],
          },
          {
            title: 'Two items arrive',
            caption: 'The publisher sends two confirmations with `onNext`. Demand drops to 0, and 8 confirmations stay in the stream.',
            focus: ['stream', 'sender'],
            activeEdges: ['s-x'],
            nodeState: { stream: { badge: '8 waiting' }, sender: { tone: 'busy', badge: '2 in progress' } },
            packets: [
              { path: ['stream', 'sender'], label: 'onNext(#1)', tone: 'data' },
              { path: ['stream', 'sender'], label: 'onNext(#2)', tone: 'data', delay: 0.5 },
            ],
          },
          {
            title: 'Both go to the provider',
            caption: 'The sender passes both messages to the SMS provider, which takes about a second for each.',
            focus: ['sender', 'provider'],
            activeEdges: ['x-p'],
            nodeState: { sender: { tone: 'busy', badge: '2 in progress' }, provider: { tone: 'busy', badge: 'sending' }, stream: { badge: '8 waiting' } },
            packets: [
              { path: ['sender', 'provider'], label: 'SMS #1', tone: 'data' },
              { path: ['sender', 'provider'], label: 'SMS #2', tone: 'data', delay: 0.5 },
            ],
          },
          {
            title: 'No demand, nothing sent',
            caption: 'The publisher has 8 more items, but demand is 0. So it sends nothing. The items wait in the stream, where there is room for them, not in the sender’s memory.',
            focus: ['stream'],
            nodeState: { stream: { tone: 'warn', badge: 'demand 0', note: '8 waiting, holding back' }, sender: { tone: 'busy', badge: '2 in progress' } },
          },
          {
            title: 'One SMS is delivered',
            caption: 'The provider confirms SMS #1. One slot in the sender is free again.',
            focus: ['sender', 'provider'],
            activeEdges: ['x-p'],
            nodeState: { sender: { badge: '1 in progress' }, provider: { tone: 'ok', badge: '#1 delivered' } },
            packets: [{ path: ['provider', 'sender'], label: '200 #1 sent', tone: 'response' }],
          },
          {
            title: 'Ask for exactly one more',
            caption: 'The sender calls `request(1)`, and the publisher sends confirmation #3 and nothing else.',
            focus: ['stream', 'sender'],
            activeEdges: ['s-x'],
            nodeState: { stream: { badge: '7 waiting' }, sender: { tone: 'busy', badge: '2 in progress' } },
            packets: [
              { path: ['sender', 'stream'], label: 'request(1)' },
              { path: ['stream', 'sender'], label: 'onNext(#3)', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The slowest part sets the pace',
            caption: 'From here on, one item moves each time one SMS is delivered: about one a second. The sender never holds more than 2, however fast confirmations pile up. The backlog stays at the source, which can keep it on disk, slow down, or drop it.',
            focus: ['stream', 'sender', 'provider'],
            activeEdges: ['s-x', 'x-p'],
            nodeState: { stream: { badge: 'about 1/s out' }, sender: { tone: 'ok', badge: 'never over 2' }, provider: { tone: 'ok', badge: 'about 1/s' } },
            loop: true,
            packets: [
              { path: ['sender', 'stream'], label: 'request(1)' },
              { path: ['stream', 'sender', 'provider'], tone: 'data', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The same idea runs under almost every network connection you use. **TCP**, the protocol under HTTP/1.1 and HTTP/2, has flow control built in. Every acknowledgement the receiver sends also says how much buffer space it has left, called the receive window. The sender keeps its unacknowledged data in flight within that window. If the window drops to zero, the sender pauses and checks back now and then until space opens up.\n\nMany queues pull too. A Kafka consumer, for example, fetches records when it’s ready for them, so a slow consumer simply falls behind. Its unread records wait on the broker’s disk instead of flooding its memory.\n\n**Push lets the fastest part set the pace. Pull lets the slowest part set it, and that’s the one that matters.**',
    },
    {
      kind: 'think',
      question: 'A Kafka consumer group that sends booking SMS has been falling behind since 10 am: it reads 300 messages a second while 500 arrive. Nothing is crashing. Is everything fine, then?',
      answer: 'Pull protected the consumers: none of them is out of memory. But the backlog, called **consumer lag**, grows by 200 messages a second, so by 10:10 it’s 120,000 messages. At 300 a second, a new confirmation now waits more than six minutes, which is too late for a booking SMS.\n\nThere’s a second risk. Kafka keeps records only for a set retention period. If lag ever grew older than that, unread records would be deleted before anyone processed them.\n\nSo pull-based backpressure only moves the waiting to a safe place. You still have to act on it: add consumers, as in [Message Queues](lesson:message-queues), or decide which messages can be dropped. Lag, and the age of the oldest unread message, are the numbers to alert on.',
    },
    { kind: 'heading', text: 'Load shedding: refuse early, refuse the right things' },
    {
      kind: 'text',
      text: 'Back to 10 am. People’s phones can’t be told to "wait for demand". They send requests whenever someone taps. So at the front of the system, the tool is load shedding: turning some requests away on purpose, so the rest still finish in time.\n\nThree habits make shedding work well:',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Refuse early and cheaply.** Decide at the front door, before any real work. A refusal that costs a millisecond leaves the workers free. Answer `503 Service Unavailable` with `Retry-After`, so the app knows when to come back.',
        '**Refuse the least important work first.** A seat-map refresh can wait. A booking that’s half done can’t. Tag requests with a priority, and shed from the bottom up.',
        '**Drop work whose caller has given up.** Stamp each request with when it arrived. If it has waited longer than the caller will wait, skip it. Doing it would only produce an answer nobody reads.',
      ],
    },
    {
      kind: 'text',
      text: 'Here is Lakshmi’s server again, in the same rush, with a bounded queue and a front door that follows those rules.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same rush, with a bounded queue and shedding',
        width: 800,
        height: 290,
        nodes: [users2, frontDoor, boundedQueue, workers2],
        edges: [
          { id: 'u-d', from: 'users', to: 'door' },
          { id: 'd-q', from: 'door', to: 'queue' },
          { id: 'q-w', from: 'queue', to: 'workers' },
        ],
        steps: [
          {
            title: 'A front door and a limit',
            caption: 'It’s 10:00 again, and 3,000 requests arrive each second. This time a front door checks every request before it joins a queue that holds at most 4,000. Its rules are in the panel. Watch who gets in.',
            focus: ['users', 'door', 'queue', 'workers'],
            activeEdges: ['u-d', 'd-q', 'q-w'],
            loop: true,
            nodeState: { queue: { badge: 'filling' }, workers: { tone: 'busy', badge: '2,000/s' } },
            packets: [
              { path: ['users', 'door'], label: '3,000/s' },
              { path: ['door', 'queue'], delay: 1 },
              { path: ['queue', 'workers'], tone: 'data', delay: 2 },
            ],
            inspect: [{ label: 'Front door rules', content: 'queue under 3,000:   let everything in\nqueue 3,000 to 3,999: only bookings and payments\nqueue at 4,000:      refuse everything\nrefusal:             503 + Retry-After' }],
          },
          {
            title: 'Past 3,000: low priority is refused',
            caption: 'Three seconds in, the queue passes 3,000. From now on, the front door lets in only bookings and payments.',
            focus: ['door', 'queue'],
            activeEdges: ['d-q'],
            nodeState: { queue: { tone: 'warn', badge: '3,200 waiting' }, door: { tone: 'warn', badge: 'shedding low' }, workers: { tone: 'busy', badge: '2,000/s' } },
          },
          {
            title: 'Ravi’s seat-map refresh',
            caption: 'Ravi’s app asks for a fresh seat map. That’s low priority, so the front door answers `503` at once, in about a millisecond. No worker spends any time on it, and Ravi’s app knows to try again in 5 seconds.',
            focus: ['users', 'door'],
            activeEdges: ['u-d'],
            nodeState: { door: { tone: 'warn', badge: 'shedding low' }, users: { tone: 'warn', badge: 'Ravi: 503' }, queue: { tone: 'warn', badge: '3,200 waiting' } },
            packets: [
              { path: ['users', 'door'], label: 'GET seat-map' },
              { path: ['door', 'users'], label: '503, 1 ms', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 503 Service Unavailable\nRetry-After: 5\nContent-Type: application/problem+json\n\n{ "title": "Busy, please retry shortly",\n  "status": 503 }' }],
          },
          {
            title: 'Neha’s booking gets in',
            caption: 'Neha taps Book. A booking is high priority and the queue isn’t full, so her request joins the queue, stamped with its arrival time.',
            focus: ['users', 'door', 'queue'],
            activeEdges: ['u-d', 'd-q'],
            nodeState: { queue: { tone: 'warn', badge: '3,201 waiting' }, door: { tone: 'warn', badge: 'shedding low' } },
            packets: [{ path: ['users', 'door', 'queue'], label: 'POST /bookings' }],
            inspect: [{ label: 'Queue entry', content: 'request:   POST /bookings  (Neha)\npriority:  high\narrived:   10:00:03.412' }],
          },
          {
            title: 'Booked in under 2 seconds',
            caption: 'About 1.6 seconds later, a worker reaches Neha’s request, books the seat and replies. Her app was still waiting, so this answer counts.',
            focus: ['users', 'door', 'queue', 'workers'],
            activeEdges: ['u-d', 'd-q', 'q-w'],
            nodeState: { workers: { tone: 'busy', badge: '2,000/s' }, users: { tone: 'ok', badge: 'Neha: booked' } },
            packets: [{ path: ['workers', 'queue', 'door', 'users'], label: '201 booked', tone: 'response' }],
          },
          {
            title: 'The database slows down',
            caption: 'At 10:02, the database gets slow and the workers drop to 400 requests a second. The queue limit hasn’t changed, but 4,000 waiting now means a 10-second wait.',
            focus: ['queue', 'workers'],
            activeEdges: ['q-w'],
            nodeState: { workers: { tone: 'warn', badge: '400/s' }, queue: { tone: 'error', badge: '4,000 full', note: 'about 10 s of waiting' }, door: { tone: 'error', badge: 'refusing all' } },
            inspect: [{ label: 'Queue metrics at 10:02', content: 'waiting:              4,000 (full)\nfinishing:            400 / s\noldest request:       waited 11 s\napps give up after:   10 s' }],
          },
          {
            title: 'Skip what nobody is waiting for',
            caption: 'A worker takes the next request. It arrived 11 seconds ago, past the app’s 10-second timeout. The worker drops it without touching the database and moves on.',
            focus: ['queue', 'workers'],
            activeEdges: ['q-w'],
            nodeState: { workers: { tone: 'warn', badge: 'skipped 1' }, queue: { tone: 'error', badge: '4,000 full' } },
            packets: [{ path: ['queue', 'workers'], label: 'waited 11 s', tone: 'error' }],
            inspect: [{ label: 'Worker log', content: '10:02:07.031 skip req_8f21: waited 11.2 s, caller timeout 10 s' }],
          },
          {
            title: 'Shed by waiting time',
            caption: 'The front door switches to a better signal: how long the oldest request has waited. Above 2 seconds, it refuses new requests. The queue settles near 800, which is 2 seconds of work at 400 a second. Everyone it lets in still gets an answer in time.',
            focus: ['users', 'door', 'queue', 'workers'],
            activeEdges: ['u-d', 'd-q', 'q-w'],
            nodeState: { door: { tone: 'warn', badge: 'max wait 2 s' }, queue: { tone: 'ok', badge: '~800 waiting' }, workers: { tone: 'ok', badge: '400/s, useful' } },
            packets: [
              { path: ['users', 'door'] },
              { path: ['door', 'users'], label: '503', tone: 'error', delay: 1 },
              { path: ['workers', 'queue', 'door', 'users'], label: '201', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Compare the two diagrams. The workers do about the same amount of work in both. In the first, everything after the first half minute was wasted, and then the server crashed. In the second, every finished request reached someone still waiting, and every refused person got an answer in a millisecond instead of an error after ten seconds.\n\nThe second half of the diagram also shows why a limit counted in requests is only a guess. "4,000 requests" meant 2 seconds of waiting when the workers were fast, and 10 when they slowed down. Waiting time is what callers feel, so it makes a better trigger.\n\n**Saying no quickly to some people is how you keep saying yes to the rest.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'In a 2019 article for the Amazon Builders’ Library, David Yanacek explains that an overloaded server can spend its time on requests whose callers have already timed out. In an overload, he writes, wasting work is the last thing a system should do. He recommends putting an upper bound on how long a request can sit in a queue, and discarding requests that are too old.\n\nGoogle’s *Site Reliability Engineering* book describes giving each request a criticality. From most to least important, the values are `CRITICAL_PLUS`, `CRITICAL`, `SHEDDABLE_PLUS` and `SHEDDABLE`. When a backend calls other backends, the calls inherit the criticality of the original request by default, so the whole chain sheds the same unimportant work first.',
    },
    { kind: 'heading', text: 'Which signal to watch' },
    {
      kind: 'text',
      text: 'Shedding needs a number that says "too much". Some numbers are better than others.',
    },
    {
      kind: 'table',
      columns: ['Signal', 'What it tells you', 'Watch out for'],
      rows: [
        ['Queue length', 'How many requests are waiting', 'Means different waits at different speeds, as the diagram showed'],
        ['Time in queue (age of the oldest request)', 'How long callers are waiting right now', 'Needs every request stamped on arrival. Usually the best trigger'],
        ['Requests in progress', 'How much work is happening at once', 'The right limit changes when a dependency gets slower'],
        ['Latency, such as p99', 'What callers actually feel. The p99 is the time 99% of requests finish within', 'Reacts late, and may be caused by a slow dependency rather than overload'],
        ['CPU use', 'How busy the machine is', 'Work that waits on a database or network can pile up while CPU looks low'],
      ],
    },
    {
      kind: 'think',
      question: 'A teammate says: "Shedding throws away paying customers. Let’s just make the queue really big, say 10 million requests, so we never refuse anyone." What would you tell them?',
      answer: 'At 2,000 requests a second, the last of 10 million requests would wait 10,000,000 ÷ 2,000 = 5,000 seconds, more than an hour and twenty minutes. Every app would have given up long before. So the big queue doesn’t serve those customers. It just refuses them slowly, after making them wait, while holding gigabytes of memory, which is the crash from the first diagram.\n\nA quick `503` with `Retry-After` is kinder: the app can tell the person right away, and retry when there’s room. Not refusing anyone needs more capacity, not more queue.',
    },
    { kind: 'heading', text: 'How it fits with rate limits, breakers and autoscaling' },
    {
      kind: 'text',
      text: 'Backpressure and shedding aren’t the only tools against overload. They sit next to a few others that later lessons cover in depth. Each answers a different question.',
    },
    {
      kind: 'table',
      columns: ['Tool', 'Protects', 'Decides by', 'What the caller sees'],
      rows: [
        ['[Rate limiting](lesson:rate-limiting)', 'Fairness between clients', 'How much *this* client has sent', '`429` with `Retry-After`'],
        ['Load shedding', 'The server itself', 'How loaded the server is, whoever is asking', '`503` with `Retry-After`'],
        ['Backpressure', 'A pipeline’s memory', 'The consumer’s demand, or a full buffer', 'The producer waits'],
        ['[Circuit breaker](lesson:circuit-breakers-and-bulkheads)', 'A caller, from a failing dependency', 'How many recent calls failed', 'A fast failure or a fallback, without the call'],
        ['[Autoscaling](lesson:vertical-vs-horizontal-scaling)', 'Capacity', 'Load measured over minutes', 'Nothing directly: more servers, after a delay'],
      ],
    },
    {
      kind: 'text',
      text: 'During Lakshmi’s 10 am rush they work as a team. Rate limits stop one script from grabbing everyone’s share. Shedding protects total capacity. Autoscaling adds servers, but new ones often take minutes to start, and shedding is what keeps things alive until they arrive. On the client side, apps wait as long as `Retry-After` says, adding a little randomness so they don’t all return in the same second ([Timeouts, Retries and Backoff](lesson:timeouts-retries-and-backoff)). And a service that keeps receiving `503`s from a dependency can open a circuit breaker and stop calling it for a while.\n\n**Autoscaling adds capacity. Shedding and backpressure protect the capacity you already have.**',
    },
  ],
  takeaways: [
    'When work arrives faster than it can be done for long, an **unbounded queue** turns overload into long waits, wasted work and finally an out-of-memory crash.',
    'Give every queue a **limit** sized from the longest useful wait, and decide what happens when it’s full: the producer waits (**backpressure**) or the request is refused (**load shedding**).',
    'Inside a program or pipeline, let the consumer **pull**: Reactive Streams `request(n)`, TCP’s receive window and Kafka consumers all let the slowest part set the pace.',
    'At the edge, **shed early and cheaply** with `503` and `Retry-After`, drop low-priority work first, and skip requests whose caller has already given up.',
    'Trigger on **time in queue** rather than queue length, and combine shedding with rate limits, circuit breakers and autoscaling.',
  ],
  explainIt:
    'If producers outrun consumers for long, an unbounded queue just grows. Waits pass the clients’ timeouts, so the servers do work nobody receives, retries add more load, and eventually memory runs out. So I bound every queue, sized from the longest wait that’s still useful. When it’s full there are two choices. Inside a pipeline I use backpressure: the producer blocks, or better, the consumer pulls with explicit demand, as in Reactive Streams. At the edge, where users can’t be made to wait, I shed load. I reject early with a 503 and Retry-After, drop low-priority requests first, and skip requests that have already passed their deadline. I trigger on time in queue rather than queue length. Autoscaling adds capacity, but it takes minutes, so shedding covers the gap.',
  references: [
    {
      title: 'Using load shedding to avoid overload',
      url: 'https://builder.aws.com/content/3Eun1EEyX6p2e3VYNyRLSJzLuMV/using-load-shedding-to-avoid-overload',
      source: 'Amazon Builders’ Library (David Yanacek, 2019)',
      note: 'Goodput, wasted work under overload, bounded queues and dropping requests whose callers have gone. Practical and readable.',
    },
    {
      title: 'Handling Overload',
      url: 'https://sre.google/sre-book/handling-overload/',
      source: 'Google, Site Reliability Engineering',
      note: 'Request criticality, per-customer limits and client-side throttling as Google runs them.',
    },
    {
      title: 'Reactive Streams for the JVM: specification',
      url: 'https://github.com/reactive-streams/reactive-streams-jvm/blob/master/README.md',
      source: 'Reactive Streams',
      note: 'The rules behind request(n) demand. Rule 1.1 is the heart of pull-based backpressure.',
    },
  ],
});
