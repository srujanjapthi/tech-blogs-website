import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: publishing a value safely with volatile ---------- */

const writer: DiagramNode = {
  id: 'w',
  label: 'Writer thread',
  kind: 'object',
  x: 140,
  y: 110,
  w: 160,
  info: 'The control room’s thread. It sets the platform for the 10:15 to Chennai, then announces it by setting the `announced` flag.',
};

const reader: DiagramNode = {
  id: 'r',
  label: 'Reader thread',
  kind: 'object',
  x: 140,
  y: 310,
  w: 160,
  info: 'The thread that drives a display screen on the concourse. It waits for the flag, then reads the platform number.',
};

const board: DiagramNode = {
  id: 'board',
  label: 'board: PlatformBoard',
  kind: 'object',
  x: 580,
  y: 210,
  w: 210,
  info: 'A shared object with two fields: `platform`, a plain `int` (0 means not announced yet), and `announced`, a `volatile boolean`.',
};

/* ---------- Diagram 2: compare-and-set on a seat ---------- */

const casA: DiagramNode = {
  id: 'ta',
  label: 'Thread A',
  kind: 'object',
  x: 140,
  y: 110,
  info: 'Customer A’s thread. It calls `seat.book("A")`.',
};

const casB: DiagramNode = {
  id: 'tb',
  label: 'Thread B',
  kind: 'object',
  x: 140,
  y: 310,
  info: 'Customer B’s thread. It calls `seat.book("B")` on the same seat.',
};

const casSeat: DiagramNode = {
  id: 'seat',
  label: 'seat: Seat',
  kind: 'object',
  x: 580,
  y: 210,
  w: 170,
  info: 'Seat S4-32. Its `bookedBy` field is an `AtomicReference<String>`, so it can be changed with a single compare-and-set.',
};

/* ---------- Diagram 3: a compare-and-set retry loop ---------- */

const stockObj: DiagramNode = {
  id: 'stock',
  label: 'stock: TicketStock',
  kind: 'object',
  x: 580,
  y: 210,
  w: 200,
  info: 'A `TicketStock` whose `left` field is an `AtomicInteger`. `takeOne` reads it, then tries one compare-and-set, and goes round again if the CAS fails.',
};

/* ---------- Diagram 4: optimistic locking with a version number ---------- */

const requestA: DiagramNode = {
  id: 'ra',
  label: 'Request A',
  sublabel: 'booking for Asha',
  kind: 'server',
  x: 140,
  y: 100,
  w: 160,
  info: 'Asha’s booking request, running on one of the booking servers.',
};

const requestB: DiagramNode = {
  id: 'rb',
  label: 'Request B',
  sublabel: 'booking for Ravi',
  kind: 'server',
  x: 140,
  y: 320,
  w: 160,
  info: 'Ravi’s booking request, perhaps on a different server. It shares nothing with Request A except the database.',
};

const seatsTable: DiagramNode = {
  id: 'db',
  label: 'seats table',
  sublabel: 'one row per seat',
  kind: 'database',
  x: 600,
  y: 210,
  w: 170,
  info: 'The database table of seats. Each row has `id`, `booked_by` and a `version` number that goes up by one on every successful write.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'The 10 am rush is over. Asha got her seat, the booking server survived, and the team sits down to review the code. There are locks everywhere now: around every seat, every counter, every map. Each one was added after a bug. Each one is also a new chance to forget a reader, hold a key too long, or take two keys in the wrong order.\n\nSo the most senior engineer in the room asks a different question: does this object need a lock at all? A class is **thread-safe** when it behaves correctly while several threads call it at once, without the callers adding any locking of their own. This lesson walks through the ways to get there, from the cheapest to the most involved.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'How a busy station avoids fights',
      text: 'A big railway station handles thousands of people at once, and most of it needs no queue at all. Nobody fights over a printed ticket: anyone can read it, and nobody can change it. Nobody fights over your own notebook: only you write in it. The departure board shows a platform only after the control room has set it. And where people truly compete, such as for one seat, the rule is “write your name only if the box is still empty”, done in one motion. Each of these is a strategy for code too.',
    },
    {
      kind: 'table',
      columns: ['Strategy', 'At the station', 'In code', 'In this lesson'],
      rows: [
        ['Don’t change it', 'A printed ticket', 'Immutable objects can be shared freely.', '`Booking`'],
        ['Don’t share it', 'Your own notebook', 'Data only one thread can reach needs no protection.', 'Local variables, one owner thread'],
        ['Announce it properly', 'The departure board', 'Publish data so other threads are sure to see it.', '`volatile`, happens-before'],
        ['Use safe building blocks', '“Write only if still empty”', 'Atomic variables and concurrent collections do the hard part.', '`AtomicReference`, `ConcurrentHashMap`'],
        ['Coordinate', 'The single washroom key', 'Locks, as in the previous lesson.', '`synchronized`, `ReentrantLock`'],
        ['Detect conflicts', '“Change the chart only if it is still version 1”', 'Write only if the data is unchanged; otherwise retry.', 'Version numbers'],
      ],
      caption: 'Ways to make a class safe, roughly from simplest to most involved.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Thread-safe', meaning: 'Correct when used from many threads at once, with no extra coordination by the callers.' },
        { term: 'Visibility', meaning: 'Whether a value written by one thread can be seen by another thread. Without synchronization, Java does not guarantee it.' },
        { term: 'Happens-before', meaning: 'The Java rule that orders two actions: if A happens-before B, then everything A did is visible to B.' },
        { term: 'Atomic operation', meaning: 'An operation that other threads see as either not started or fully done, never half done.' },
        { term: 'Compare-and-set (CAS)', meaning: 'An atomic operation: “if the value is still X, change it to Y, and tell me whether it worked.”' },
        { term: 'Optimistic locking', meaning: 'Changing data without a lock, but only if nobody else changed it since you read it, usually checked with a version number.' },
      ],
    },
    { kind: 'heading', text: 'Don’t change it: immutable objects' },
    {
      kind: 'text',
      text: 'Every race in this course needed shared state that changes. Take away the “changes”, and the race has nothing to work with. An **immutable** object never changes after its constructor finishes, so any number of threads can read it at once with no locks, like a printed ticket passed from hand to hand. [Entities and value objects](lesson:entities-and-value-objects) introduced immutability. Here is why it matters so much for threads.\n\nA confirmed booking is a good candidate. Once made, its seat, customer and fare are fixed. The fare is stored in whole paise, as everywhere in this course: ₹480 is 48000 paise. To change the customer, you create a new `Booking` instead of editing the old one.',
    },
    {
      kind: 'text',
      text: 'The class follows the Java Tutorials’ strategy for immutable objects. Every field is `private final`, there are no setters, and the class is `final`, so no subclass can override its methods and sneak in changing behavior. `withCustomer` returns a new object and leaves the old one alone.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Booking.java',
      caption: 'An immutable booking: safe to share between threads with no locking.',
      code: `import java.util.Objects;

public final class Booking {
    private final String seatId;
    private final String customer;
    private final long farePaise;

    public Booking(String seatId, String customer, long farePaise) {
        if (farePaise < 0) {
            throw new IllegalArgumentException("fare cannot be negative: " + farePaise);
        }
        this.seatId = Objects.requireNonNull(seatId, "seatId");
        this.customer = Objects.requireNonNull(customer, "customer");
        this.farePaise = farePaise;
    }

    public String getSeatId() {
        return seatId;
    }

    public String getCustomer() {
        return customer;
    }

    public long getFarePaise() {
        return farePaise;
    }

    public Booking withCustomer(String newCustomer) {
        return new Booking(seatId, newCustomer, farePaise);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'booking.ts',
          code: `class Booking {
  private readonly seatId: string;
  private readonly customer: string;
  private readonly farePaise: number;

  constructor(seatId: string, customer: string, farePaise: number) {
    if (!Number.isInteger(farePaise) || farePaise < 0) {
      throw new RangeError(\`fare must be a whole number of paise, 0 or more: \${farePaise}\`);
    }
    this.seatId = seatId;
    this.customer = customer;
    this.farePaise = farePaise;
  }

  getSeatId(): string {
    return this.seatId;
  }

  getCustomer(): string {
    return this.customer;
  }

  getFarePaise(): number {
    return this.farePaise;
  }

  withCustomer(newCustomer: string): Booking {
    return new Booking(this.seatId, newCustomer, this.farePaise);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'In Java, `final` fields come with a special promise from the Java Language Specification: "A thread that can only see a reference to an object after that object has been completely initialized is guaranteed to see the correctly initialized values for that object’s final fields." So another thread can never see a `Booking` with a missing customer.\n\nThe promise has one condition. The constructor must not hand out `this` before it finishes, for example by registering the half-built object as a listener or starting a thread that uses it. And `final` protects only the field itself. A `final List` can still have items added, so an immutable class must also copy any mutable objects it receives or returns.\n\n**Nobody can fight over something that cannot change.**',
    },
    { kind: 'heading', text: 'Don’t share it: confinement' },
    {
      kind: 'text',
      text: 'Data that only one thread can reach needs no protection, like a notebook nobody else ever touches. This is called **confinement**, and it is the most common kind of thread safety, often without anyone noticing.\n\nLocal variables are confined to the thread running the method, because each thread has its own stack. A `StringBuilder` created inside a method and never stored anywhere else is safe, even though `StringBuilder` itself is not thread-safe. Larger objects can be confined too. A web server usually builds a fresh booking request object for each request and lets only that request’s thread touch it.\n\nThe safety lasts only until someone stores the object in a shared field or a static variable. So confinement is a design decision, and it deserves a comment in the code saying so.',
    },
    {
      kind: 'text',
      text: 'JavaScript takes confinement to the extreme. All your code runs on one thread, so every object is confined to it. When you use worker threads, messages between workers are normally copied, so each worker gets its own copy and nothing is shared. Only a `SharedArrayBuffer` is truly shared.',
    },
    { kind: 'heading', text: 'Visibility: when does another thread see a write?' },
    {
      kind: 'text',
      text: 'Here is a surprise that has nothing to do with interleaving. A background thread keeps the “seats left” numbers on the home page fresh. It loops until a `running` flag becomes false, and when booking closes, the main thread sets the flag to false. Without anything extra, the background thread may never stop.\n\nThe Java Language Specification gives a similar example and says the compiler "is free to read the field this.done just once, and reuse the cached value in each execution of the loop. This would mean that the loop would never terminate, even if another thread changed the value of this.done." This is allowed, not just theory. On one machine we tried, the version without `volatile` was still running three seconds after `stop()`, on all five tries.',
    },
    {
      kind: 'text',
      text: 'The fix is the `volatile` keyword. Every read of a `volatile` field sees the latest write to it, from any thread. The compiler and the processor also may not move ordinary reads and writes across it in ways that would break the rules below.\n\nThis block has no TypeScript tab. JavaScript code on one thread always sees its own latest writes. A busy loop like this one would also block the event loop, so the code that clears the flag could never run. Cancelling work in JavaScript uses other tools, such as an `AbortController`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Worker.java',
      caption: 'A stop flag that works because it is volatile.',
      code: `public class Worker implements Runnable {
    private volatile boolean running = true;  // try removing volatile
    private long loops;                       // used only by the worker thread

    @Override
    public void run() {
        while (running) {
            loops++;
        }
    }

    public void stop() {
        running = false;
    }

    public long getLoops() {
        return loops;
    }
}`,
    },
    {
      kind: 'text',
      text: 'The worker’s loop just counts, standing in for refreshing the numbers. Only the worker thread writes `loops`, and `running` is the one field that two threads share while the loop runs.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Start the worker, let it run for 100 ms, stop it. The loop count changes on every run.',
      code: `Worker worker = new Worker();
Thread thread = new Thread(worker, "worker");
thread.start();
Thread.sleep(100);
worker.stop();
thread.join();
System.out.println("Worker stopped after " + worker.getLoops() + " loops");

// For example:
// Worker stopped after 137144051 loops`,
    },
    {
      kind: 'text',
      text: '**What just happened.** The worker spun for about 100 ms, saw `running` turn false, and finished, so `join()` returned. The loop count depends on the machine and on how quickly the JVM compiles the loop. Reading `loops` from the main thread is safe here for a reason you will meet in a moment: `join()` makes everything the worker did visible.\n\nJava’s rule for visibility is the **happens-before** relation, defined in chapter 17 of the Java Language Specification. If action X happens-before action Y, then Y sees everything X did, and everything that came before X in its thread. The `java.util.concurrent` documentation lists the rules you will use most.',
    },
    {
      kind: 'list',
      items: [
        '**Program order**: within one thread, each action happens-before the actions that come after it.',
        '**Locks**: releasing a lock happens-before every later acquire of the same lock (`synchronized`, `ReentrantLock`).',
        '**volatile**: a write to a `volatile` field happens-before every later read of that field.',
        '**Thread start**: a call to `start()` happens-before any action in the started thread.',
        '**Thread join**: everything a thread does happens-before another thread returns from `join()` on it.',
        '**Concurrency utilities**: what a thread does before putting an object into a concurrent collection happens-before what another thread does after taking it out. The same holds for submitting a task to an executor, and for a `Future`’s work and a later `get()`.',
        '**Transitivity**: if X happens-before Y and Y happens-before Z, then X happens-before Z.',
      ],
    },
    {
      kind: 'text',
      text: 'Transitivity is what makes `volatile` useful for more than one field. Think of the departure board at the station. The control room first sets the platform for the 10:15 to Chennai, then flips the board to “announced”. A display screen that sees “announced” must also see the right platform. Step through how Java guarantees that.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Publishing a platform number with a volatile flag',
        width: 800,
        height: 400,
        nodes: [writer, reader, board],
        edges: [
          { id: 'w-b', from: 'w', to: 'board' },
          { id: 'r-b', from: 'r', to: 'board' },
        ],
        steps: [
          {
            title: 'Two fields, one of them volatile',
            caption: 'The board starts with no platform for the 10:15 to Chennai. `platform` is a plain `int`, and 0 means “not announced yet”. `announced` is `volatile`.',
            focus: ['w', 'r', 'board'],
            inspect: [{ label: 'board', content: 'int              platform  = 0\nvolatile boolean announced = false', language: 'text' }],
          },
          {
            title: 'The reader is waiting',
            caption: 'The display thread reads `announced` in a loop. It is still `false`, so the screen shows nothing for the 10:15 yet, and the thread reads again.',
            focus: ['r', 'board'],
            activeEdges: ['r-b'],
            nodeState: { r: { tone: 'warn', badge: 'waiting' } },
            packets: [
              { path: ['r', 'board'], label: 'read announced' },
              { path: ['board', 'r'], label: 'false', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The writer sets the platform',
            caption: 'The writer thread stores 4 in `platform`. This is an ordinary write. On its own, nothing promises that another thread will ever see it.',
            focus: ['w', 'board'],
            activeEdges: ['w-b'],
            packets: [{ path: ['w', 'board'], label: 'platform = 4', tone: 'data' }],
            inspect: [{ label: 'board', content: 'platform  = 4\nannounced = false', language: 'text' }],
          },
          {
            title: 'The writer raises the flag',
            caption: 'Next, the writer sets `announced = true`. Because the field is volatile, this write carries everything the writer did before it, including the platform number.',
            focus: ['w', 'board'],
            activeEdges: ['w-b'],
            packets: [{ path: ['w', 'board'], label: 'announced = true', tone: 'data' }],
            inspect: [{ label: 'board', content: 'platform  = 4\nannounced = true   (volatile write)', language: 'text' }],
          },
          {
            title: 'The reader sees the flag',
            caption: 'The display thread reads `announced` and gets `true`. A volatile read sees the latest volatile write to that field.',
            focus: ['r', 'board'],
            activeEdges: ['r-b'],
            packets: [
              { path: ['r', 'board'], label: 'read announced' },
              { path: ['board', 'r'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'A chain of happens-before',
            caption: 'Three rules join up. Program order links the platform write to the flag write. The volatile rule links the flag write to the flag read. Program order links the flag read to what the reader does next.',
            focus: ['w', 'r', 'board'],
            activeEdges: ['w-b', 'r-b'],
            inspect: [
              {
                label: 'Why the reader must see 4',
                content: 'writer: platform = 4\n   | program order\nwriter: announced = true   (volatile write)\n   | volatile rule\nreader: reads announced -> true\n   | program order\nreader: reads platform',
                language: 'text',
              },
            ],
          },
          {
            title: 'The reader reads the platform',
            caption: 'So the display is guaranteed to show platform 4, even though `platform` is not volatile. This is called **safe publication**: set the data first, then announce it with a volatile write.',
            focus: ['r', 'board'],
            activeEdges: ['r-b'],
            nodeState: { r: { tone: 'ok', badge: 'sees 4' } },
            packets: [
              { path: ['r', 'board'], label: 'read platform' },
              { path: ['board', 'r'], label: '4', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Without volatile',
            caption: 'Remove `volatile`, and the chain is gone. The display may never see the flag change, or it may see `announced = true` and still read the old platform, 0. Both are allowed by the rules.',
            focus: ['r', 'board'],
            nodeState: { r: { tone: 'error', badge: 'may see 0' }, board: { tone: 'warn', badge: 'no volatile' } },
          },
          {
            title: 'Visible is not the same as atomic',
            caption: '`volatile` fixes visibility only. Two threads doing `count++` on a volatile field still read, add and write as three steps, and still lose updates. For that you need a lock or an atomic variable.',
            focus: ['w', 'r', 'board'],
            nodeState: { board: { tone: 'warn', badge: 'not a lock' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Set the data, then raise the flag. **A volatile write announces everything written before it.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'One more detail from the specification. Java may treat a write to a plain `long` or `double` as two separate 32-bit writes, so another thread could read half of an old value and half of a new one. "Writes and reads of volatile long and double values are always atomic." Locks and atomic classes also avoid the problem.',
    },
    { kind: 'heading', text: 'Atomic variables and compare-and-set' },
    {
      kind: 'text',
      text: 'For one shared value, a lock is often more than you need. The `java.util.concurrent.atomic` package has classes such as `AtomicInteger`, `AtomicLong` and `AtomicReference`. Each holds one value and offers atomic operations on it. The ticket counter from the first lesson becomes `private final AtomicInteger count = new AtomicInteger();` with `count.incrementAndGet()` in place of `count++`, and it never loses an update.\n\nThe key operation is **compare-and-set**. `compareAndSet(expected, newValue)` changes the value only if it still equals `expected`, and returns whether it did. The check and the change happen as one indivisible step, which processors support with special instructions. That is exactly what check-then-act was missing: the station rule “write your name only if the box is still empty”, done in one motion.',
    },
    {
      kind: 'text',
      text: 'Here is the seat once more, with no lock at all. `bookedBy` is an `AtomicReference<String>`, and `book` is one compare-and-set: “if nobody has booked it, book it for me”.\n\nThe TypeScript tab is the plain check and write from the first lesson. On one thread, with no `await` between them, those two lines already behave as one step. (Shared memory between JavaScript workers uses `Atomics.compareExchange`, the same idea for a `SharedArrayBuffer`.)',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Seat.java',
      caption: 'A lock-free seat. One compare-and-set replaces check, decide and write.',
      code: `import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;

public class Seat {
    private final String id;
    private final AtomicReference<String> bookedBy = new AtomicReference<>(null);

    public Seat(String id) {
        this.id = id;
    }

    public String getId() {
        return id;
    }

    public Optional<String> getBookedBy() {
        return Optional.ofNullable(bookedBy.get());
    }

    public boolean isFree() {
        return bookedBy.get() == null;
    }

    public boolean book(String customer) {
        return bookedBy.compareAndSet(null, customer);  // only if still free
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'seat.ts',
          code: `class Seat {
  private readonly id: string;
  private bookedBy: string | null = null;

  constructor(id: string) {
    this.id = id;
  }

  getId(): string {
    return this.id;
  }

  getBookedBy(): string | null {
    return this.bookedBy;
  }

  isFree(): boolean {
    return this.bookedBy === null;
  }

  book(customer: string): boolean {
    if (this.bookedBy !== null) {
      return false;
    }
    this.bookedBy = customer; // no await in between: nothing else can run
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The whole of `book` is now one line. There is no local copy that can go stale, because there is no separate check: the processor compares and writes in a single step. Here is what happens when Asha’s and Ravi’s threads both try.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two threads, one compare-and-set each',
        width: 800,
        height: 400,
        nodes: [casA, casB, casSeat],
        edges: [
          { id: 'a-s', from: 'ta', to: 'seat' },
          { id: 'b-s', from: 'tb', to: 'seat' },
        ],
        steps: [
          {
            title: 'A free seat, no lock',
            caption: 'Seat S4-32 is free. There is no lock anywhere. Both threads will call `book`, which is a single compare-and-set.',
            focus: ['ta', 'tb', 'seat'],
            inspect: [{ label: 'seat', content: 'bookedBy = null', language: 'text' }],
          },
          {
            title: 'Thread A: compare and set',
            caption: 'Thread A asks: “if `bookedBy` is still `null`, set it to `"A"`”. It is `null`, so the value changes in the same indivisible step.',
            focus: ['ta', 'seat'],
            activeEdges: ['a-s'],
            packets: [{ path: ['ta', 'seat'], label: 'CAS(null, "A")' }],
            inspect: [{ label: 'seat', content: 'bookedBy = "A"', language: 'text' }],
          },
          {
            title: 'Thread A wins',
            caption: '`compareAndSet` returns `true`. Customer A has the seat.',
            focus: ['ta', 'seat'],
            activeEdges: ['a-s'],
            nodeState: { ta: { tone: 'ok', badge: 'booked' } },
            packets: [{ path: ['seat', 'ta'], label: 'true', tone: 'response' }],
          },
          {
            title: 'Thread B: compare and set',
            caption: 'Thread B asks the same question: “if `bookedBy` is still `null`, set it to `"B"`”. It is now `"A"`, so nothing changes.',
            focus: ['tb', 'seat'],
            activeEdges: ['b-s'],
            nodeState: { ta: { tone: 'ok', badge: 'booked' } },
            packets: [{ path: ['tb', 'seat'], label: 'CAS(null, "B")' }],
            inspect: [{ label: 'seat', content: 'bookedBy = "A"   (expected null: no change)', language: 'text' }],
          },
          {
            title: 'Thread B is told, at once',
            caption: '`compareAndSet` returns `false`, and customer B is told the seat is sold out. Thread B never waited for a lock.',
            focus: ['tb', 'seat'],
            activeEdges: ['b-s'],
            nodeState: { ta: { tone: 'ok', badge: 'booked' }, tb: { tone: 'warn', badge: 'sold out' } },
            packets: [{ path: ['seat', 'tb'], label: 'false', tone: 'response' }],
          },
          {
            title: 'Even at the same instant',
            caption: 'If both calls reach the processor at the very same moment, the hardware still runs them one after the other on that memory location. Exactly one returns `true`; here it is Thread A’s. There is no gap between check and set for the other to slip into.',
            focus: ['ta', 'tb', 'seat'],
            activeEdges: ['a-s', 'b-s'],
            nodeState: { ta: { tone: 'ok', badge: 'booked' }, tb: { tone: 'warn', badge: 'sold out' } },
            packets: [
              { path: ['ta', 'seat'], label: 'CAS(null, "A")' },
              { path: ['tb', 'seat'], label: 'CAS(null, "B")' },
              { path: ['seat', 'ta'], label: 'true', tone: 'response', delay: 1 },
              { path: ['seat', 'tb'], label: 'false', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Possible results', content: 'A true,  B false   -> bookedBy = "A"\nA false, B true    -> bookedBy = "B"\nnever both true', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The seat needed one attempt: if the CAS fails, the seat is taken and the answer is no. Many updates depend on the current value instead, such as “take one ticket if any are left”. For those, the usual shape is a **CAS loop**. Read the value, work out the new one, and try to swap it in. If another thread changed the value in the meantime, the CAS fails, so read again and retry. Notice the `while (true)` in `takeOne`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'TicketStock.java',
      caption: 'Take a ticket only if one is left, with a compare-and-set retry loop.',
      code: `import java.util.concurrent.atomic.AtomicInteger;

public class TicketStock {
    private final AtomicInteger left;

    public TicketStock(int tickets) {
        if (tickets < 0) {
            throw new IllegalArgumentException("tickets cannot be negative: " + tickets);
        }
        this.left = new AtomicInteger(tickets);
    }

    public int getLeft() {
        return left.get();
    }

    public boolean takeOne() {
        while (true) {
            int current = left.get();
            if (current == 0) {
                return false;                                 // sold out
            }
            if (left.compareAndSet(current, current - 1)) {
                return true;                                  // nobody changed it in between
            }
            // another thread changed it first: read again and retry
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'ticketStock.ts',
          code: `class TicketStock {
  private left: number;

  constructor(tickets: number) {
    if (!Number.isInteger(tickets) || tickets < 0) {
      throw new RangeError(\`tickets must be a whole number, 0 or more: \${tickets}\`);
    }
    this.left = tickets;
  }

  getLeft(): number {
    return this.left;
  }

  takeOne(): boolean {
    if (this.left === 0) {
      return false; // sold out
    }
    this.left--; // one thread: no other code can run between the check and this line
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Here is the retry in slow motion: two threads, and two tickets left.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two threads, one CAS loop',
        width: 800,
        height: 400,
        nodes: [casA, casB, stockObj],
        edges: [
          { id: 'a-s', from: 'ta', to: 'stock' },
          { id: 'b-s', from: 'tb', to: 'stock' },
        ],
        steps: [
          {
            title: 'Two tickets left',
            caption: 'The stock has 2 tickets left. Thread A and Thread B each call `takeOne()` at the same moment. Neither holds a lock.',
            focus: ['ta', 'tb', 'stock'],
            nodeState: { stock: { tone: 'ok', badge: 'left = 2' } },
            inspect: [{ label: 'stock', content: 'left = 2   (AtomicInteger)', language: 'text' }],
          },
          {
            title: 'Both read 2',
            caption: 'Each thread runs `int current = left.get();` and gets 2. Each keeps its own copy in a local variable.',
            focus: ['ta', 'tb', 'stock'],
            activeEdges: ['a-s', 'b-s'],
            nodeState: { stock: { tone: 'ok', badge: 'left = 2' } },
            packets: [
              { path: ['ta', 'stock'], label: 'get()' },
              { path: ['tb', 'stock'], label: 'get()' },
              { path: ['stock', 'ta'], label: '2', tone: 'response', delay: 1 },
              { path: ['stock', 'tb'], label: '2', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Thread A locals', content: 'current = 2', language: 'text' },
              { label: 'Thread B locals', content: 'current = 2', language: 'text' },
            ],
          },
          {
            title: 'Thread A: CAS(2, 1) succeeds',
            caption: 'Thread A asks: “if `left` is still 2, make it 1”. It is, so the value changes in one indivisible step, and `takeOne` returns `true`.',
            focus: ['ta', 'stock'],
            activeEdges: ['a-s'],
            nodeState: { ta: { tone: 'ok', badge: 'got a ticket' }, stock: { tone: 'ok', badge: 'left = 1' } },
            packets: [
              { path: ['ta', 'stock'], label: 'CAS(2, 1)' },
              { path: ['stock', 'ta'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'stock', content: 'left = 1   (was 2)', language: 'text' }],
          },
          {
            title: 'Thread B: CAS(2, 1) fails',
            caption: 'Thread B asks the same: “if `left` is still 2, make it 1”. It is 1 now, so nothing changes and the CAS returns `false`. No ticket was lost and none was sold twice. Thread B just has a stale copy.',
            focus: ['tb', 'stock'],
            activeEdges: ['b-s'],
            nodeState: { ta: { tone: 'ok', badge: 'got a ticket' }, tb: { tone: 'warn', badge: 'stale: retry' }, stock: { tone: 'ok', badge: 'left = 1' } },
            packets: [
              { path: ['tb', 'stock'], label: 'CAS(2, 1)' },
              { path: ['stock', 'tb'], label: 'false', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'stock', content: 'left = 1   (expected 2: no change)', language: 'text' }],
          },
          {
            title: 'Thread B goes round the loop',
            caption: 'The `while (true)` sends Thread B back to the top. It reads `left` again and gets the fresh value, 1.',
            focus: ['tb', 'stock'],
            activeEdges: ['b-s'],
            nodeState: { ta: { tone: 'ok', badge: 'got a ticket' }, tb: { tone: 'busy', badge: 'retrying' }, stock: { tone: 'ok', badge: 'left = 1' } },
            packets: [
              { path: ['tb', 'stock'], label: 'get()' },
              { path: ['stock', 'tb'], label: '1', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Thread B locals', content: 'current = 1', language: 'text' }],
          },
          {
            title: 'Thread B: CAS(1, 0) succeeds',
            caption: 'This time nobody changed `left` in between, so “if it is still 1, make it 0” works. Thread B gets the last ticket.',
            focus: ['tb', 'stock'],
            activeEdges: ['b-s'],
            nodeState: { ta: { tone: 'ok', badge: 'got a ticket' }, tb: { tone: 'ok', badge: 'got a ticket' }, stock: { tone: 'warn', badge: 'left = 0' } },
            packets: [
              { path: ['tb', 'stock'], label: 'CAS(1, 0)' },
              { path: ['stock', 'tb'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'stock', content: 'left = 0   (was 1)', language: 'text' }],
          },
          {
            title: 'One more try: sold out',
            caption: 'Thread A calls `takeOne()` again. It reads 0, so it returns `false` without even trying a CAS. The count never goes below zero.',
            focus: ['ta', 'stock'],
            activeEdges: ['a-s'],
            nodeState: { ta: { tone: 'warn', badge: 'sold out' }, tb: { tone: 'ok', badge: 'got a ticket' }, stock: { tone: 'warn', badge: 'left = 0' } },
            packets: [
              { path: ['ta', 'stock'], label: 'get()' },
              { path: ['stock', 'ta'], label: '0', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Two tickets, two sales',
            caption: 'Every CAS either changed the value it expected or changed nothing at all. The loser of each race simply read again. That is why the demo below always sells exactly 100.',
            focus: ['ta', 'tb', 'stock'],
            nodeState: { stock: { tone: 'warn', badge: 'left = 0' } },
            inspect: [
              {
                label: 'The order that ran',
                content: 'A  get()      -> 2\nB  get()      -> 2\nA  CAS(2, 1)  -> true    left = 1\nB  CAS(2, 1)  -> false   (stale)\nB  get()      -> 1\nB  CAS(1, 0)  -> true    left = 0\nA  get()      -> 0       sold out',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'It is 10 am again, in miniature. One train has 100 seats left. Four threads each try to take 50, so 200 attempts compete for 100 seats. An `AtomicInteger` counts the successes.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Exactly 100 sold, however the threads interleave.',
      code: `TicketStock stock = new TicketStock(100);
AtomicInteger sold = new AtomicInteger();
Runnable buyer = () -> {
    for (int i = 0; i < 50; i++) {
        if (stock.takeOne()) {
            sold.incrementAndGet();
        }
    }
};

Thread[] threads = new Thread[4];
for (int i = 0; i < threads.length; i++) {
    threads[i] = new Thread(buyer);
    threads[i].start();
}
for (Thread thread : threads) {
    thread.join();
}
System.out.println("Sold " + sold.get() + ", left " + stock.getLeft());

// Sold 100, left 0`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const stock = new TicketStock(100);
let sold = 0;
for (let buyer = 0; buyer < 4; buyer++) {
  for (let i = 0; i < 50; i++) {
    if (stock.takeOne()) {
      sold++;
    }
  }
}
console.log(\`Sold \${sold}, left \${stock.getLeft()}\`);

// Sold 100, left 0`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Exactly 100 tickets were sold and none went below zero. The Java result is the same on every run, even though the order of the attempts is not. Whenever two threads read the same count, only one CAS succeeds, and the other goes round the loop again with the fresh value.\n\n`AtomicInteger` also has `updateAndGet(fn)`, which runs this kind of loop for you. Its documentation warns that the function "should be side-effect-free, since it may be re-applied when attempted updates fail due to contention among threads." The same is true of any code inside your own CAS loop.\n\nAtomic variables are fast for one value under light contention. They do not compose. Two `AtomicInteger`s updated one after the other are two separate atomic steps, and another thread can see the state in between. When several values must change together, use a lock, or put them in one immutable object and swap it with an `AtomicReference`.',
    },
    { kind: 'heading', text: 'Concurrent collections' },
    {
      kind: 'text',
      text: '`HashMap` and `ArrayList` are not thread-safe. If several threads use a `HashMap` and at least one adds or removes entries, its documentation says the map must be synchronized externally. Without that, the map can lose entries or end up in a broken internal state. One fix is a single lock around the whole map, which is what `Collections.synchronizedMap` gives you, but then only one thread can use the map at a time.\n\n`ConcurrentHashMap` is built for sharing. Every operation is thread-safe, and its documentation says reads "generally do not block, so may overlap with update operations". There are a few rules to know.',
    },
    {
      kind: 'list',
      items: [
        'It does not allow `null` keys or values. A `null` from `get` therefore always means “absent”.',
        '`size()` and `isEmpty()` are only snapshots while other threads are changing the map. The documentation says they suit monitoring, "but not for program control".',
        'Iterators show the map as it was at some point at or since the iterator was created. They never throw `ConcurrentModificationException`, and they may or may not show later changes.',
        '**Each method call is atomic, but two calls are not.** “Check, then put” across two calls is the seat race again, even on a concurrent map.',
      ],
    },
    {
      kind: 'table',
      columns: ['Goal', 'Wrong: two calls with a gap', 'Right: one atomic call'],
      rows: [
        ['Book a seat if free', '`if (!map.containsKey(seat)) map.put(seat, customer)`', '`map.putIfAbsent(seat, customer) == null`'],
        ['Count an event', '`map.put(train, map.getOrDefault(train, 0) + 1)`', '`map.merge(train, 1, Integer::sum)`'],
        ['Create a value once', '`if (map.get(k) == null) map.put(k, create())`', '`map.computeIfAbsent(k, key -> create())`'],
        ['Update from the old value', '`map.put(k, f(map.get(k)))`', '`map.compute(k, (key, old) -> f(old))`'],
      ],
    },
    {
      kind: 'text',
      text: 'For `compute`, `computeIfAbsent` and `merge`, the documentation says "The entire method invocation is performed atomically." It also warns that other updates may be blocked while your function runs, "so the computation should be short and simple". Never call a slow service from inside one of them.\n\nHere is a booking registry that tracks who owns each seat and how many times each train was searched for. The TypeScript tab uses a plain `Map`: on one thread, a check and a write with no `await` between them cannot be interrupted.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'BookingRegistry.java',
      caption: 'Every compound action is a single atomic ConcurrentHashMap call.',
      code: `import java.util.concurrent.ConcurrentHashMap;

public class BookingRegistry {
    private final ConcurrentHashMap<String, String> ownerBySeat = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Integer> searchesByTrain = new ConcurrentHashMap<>();

    public boolean book(String seatId, String customer) {
        return ownerBySeat.putIfAbsent(seatId, customer) == null;
    }

    public Optional<String> getOwner(String seatId) {
        return Optional.ofNullable(ownerBySeat.get(seatId));
    }

    public void recordSearch(String trainId) {
        searchesByTrain.merge(trainId, 1, Integer::sum);
    }

    public int getSearches(String trainId) {
        return searchesByTrain.getOrDefault(trainId, 0);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'bookingRegistry.ts',
          code: `class BookingRegistry {
  private readonly ownerBySeat = new Map<string, string>();
  private readonly searchesByTrain = new Map<string, number>();

  book(seatId: string, customer: string): boolean {
    if (this.ownerBySeat.has(seatId)) {
      return false;
    }
    this.ownerBySeat.set(seatId, customer);
    return true;
  }

  getOwner(seatId: string): string | null {
    return this.ownerBySeat.get(seatId) ?? null;
  }

  recordSearch(trainId: string): void {
    this.searchesByTrain.set(trainId, (this.searchesByTrain.get(trainId) ?? 0) + 1);
  }

  getSearches(trainId: string): number {
    return this.searchesByTrain.get(trainId) ?? 0;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that no method has a lock, and no method makes two map calls in a row. `book` is one `putIfAbsent`, which returns `null` only for the caller that actually put the value in. `recordSearch` is one `merge`. Now two customers search for Saturday’s train 1,000 times each and then both try to book S4-32.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Two threads search 1,000 times each and both try to book S4-32.',
      code: `BookingRegistry registry = new BookingRegistry();
Thread threadA = new Thread(() -> {
    for (int i = 0; i < 1000; i++) {
        registry.recordSearch("chennai-sat");
    }
    registry.book("S4-32", "A");
});
Thread threadB = new Thread(() -> {
    for (int i = 0; i < 1000; i++) {
        registry.recordSearch("chennai-sat");
    }
    registry.book("S4-32", "B");
});
threadA.start();
threadB.start();
threadA.join();
threadB.join();
System.out.println("Searches: " + registry.getSearches("chennai-sat"));
System.out.println("S4-32 belongs to " + registry.getOwner("S4-32").orElse("nobody"));

// For example:
// Searches: 2000
// S4-32 belongs to A`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const registry = new BookingRegistry();
for (const customer of ['A', 'B']) {
  for (let i = 0; i < 1000; i++) {
    registry.recordSearch('chennai-sat');
  }
  registry.book('S4-32', customer);
}
console.log(\`Searches: \${registry.getSearches('chennai-sat')}\`);
console.log(\`S4-32 belongs to \${registry.getOwner('S4-32') ?? 'nobody'}\`);

// Searches: 2000
// S4-32 belongs to A`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The search count is always 2000: no `merge` was lost. The owner of S4-32 is whichever thread called `book` first, so in Java it can be A or B. It is never both.\n\n**On a concurrent map, one call is safe. Two calls in a row are a race.**',
    },
    { kind: 'heading', text: 'Optimistic and pessimistic locking' },
    {
      kind: 'text',
      text: 'So far the shared state lived in memory. In a real booking system, seats live in a database, and many servers read and write them. The same two strategies exist there, with their own names.\n\n**Pessimistic locking** assumes conflicts are likely, so it locks first. In SQL, `SELECT ... FOR UPDATE` locks the row until the transaction ends, and other transactions that want it wait. That is the database version of `synchronized`.\n\n**Optimistic locking** assumes conflicts are rare, so it does not lock. Each row carries a **version number**. You read the row and remember its version. When you write, you change the row only if the version is still the one you read, and you add 1 to it. If someone else got there first, your write changes nothing, and you know there was a conflict.',
    },
    {
      kind: 'text',
      text: 'In SQL, the optimistic write looks like `UPDATE seats SET booked_by = \'A\', version = 2 WHERE id = \'S4-32\' AND version = 1`. The database reports how many rows it changed: 1 means success, 0 means someone else changed the row first. That is compare-and-set again, applied to a row. [Transactions and ACID](lesson:system-design/transactions-and-acid) covers the database side.\n\nThe next two blocks model this in memory. `SeatRow` is one row of the seats table. It is a Java record, so it is immutable, and two rows with the same values are equal. The TypeScript version is a type with `readonly` fields.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SeatRow.java',
      caption: 'One row of the seats table, with its version number.',
      code: `public record SeatRow(String seatId, String bookedBy, long version) {
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'seatRow.ts',
          code: `type SeatRow = {
  readonly seatId: string;
  readonly bookedBy: string | null;
  readonly version: number;
};`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`SeatTable` stands in for the database table. Its `update` method is the optimistic write. In Java it uses `ConcurrentHashMap.replace(key, oldValue, newValue)`, which swaps in the new row only if the current row still equals the one you read. Because `SeatRow` is a record, “equals” compares every field, including the version.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SeatTable.java',
      caption: 'An in-memory table with an optimistic, version-checked update.',
      code: `public class SeatTable {
    private final ConcurrentHashMap<String, SeatRow> rows = new ConcurrentHashMap<>();

    public void insert(String seatId) {
        rows.put(seatId, new SeatRow(seatId, null, 1));
    }

    public SeatRow read(String seatId) {
        SeatRow row = rows.get(seatId);
        if (row == null) {
            throw new IllegalArgumentException("unknown seat: " + seatId);
        }
        return row;
    }

    // Like: UPDATE seats SET booked_by = ?, version = version + 1
    //       WHERE id = ? AND version = ?
    public boolean update(SeatRow seen, String bookedBy) {
        SeatRow next = new SeatRow(seen.seatId(), bookedBy, seen.version() + 1);
        return rows.replace(seen.seatId(), seen, next);  // false if the row changed since it was read
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'seatTable.ts',
          code: `class SeatTable {
  private readonly rows = new Map<string, SeatRow>();

  insert(seatId: string): void {
    this.rows.set(seatId, { seatId, bookedBy: null, version: 1 });
  }

  read(seatId: string): SeatRow {
    const row = this.rows.get(seatId);
    if (row === undefined) {
      throw new RangeError(\`unknown seat: \${seatId}\`);
    }
    return row;
  }

  // Like: UPDATE seats SET booked_by = ?, version = version + 1
  //       WHERE id = ? AND version = ?
  update(seen: SeatRow, bookedBy: string): boolean {
    const current = this.read(seen.seatId);
    if (current.version !== seen.version) {
      return false; // the row changed since it was read
    }
    this.rows.set(seen.seatId, { seatId: seen.seatId, bookedBy, version: seen.version + 1 });
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now replay the 10 am race by hand: both customers read the row before either writes.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Both read version 1. The first write wins; the second finds the version changed.',
      code: `SeatTable table = new SeatTable();
table.insert("S4-32");

SeatRow seenByA = table.read("S4-32");
SeatRow seenByB = table.read("S4-32");

System.out.println("A's update: " + table.update(seenByA, "A"));
System.out.println("B's update: " + table.update(seenByB, "B"));

SeatRow now = table.read("S4-32");
System.out.println("S4-32 booked by " + now.bookedBy() + ", version " + now.version());

// A's update: true
// B's update: false
// S4-32 booked by A, version 2`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const table = new SeatTable();
table.insert('S4-32');

const seenByA = table.read('S4-32');
const seenByB = table.read('S4-32');

console.log(\`A's update: \${table.update(seenByA, 'A')}\`);
console.log(\`B's update: \${table.update(seenByB, 'B')}\`);

const now = table.read('S4-32');
console.log(\`S4-32 booked by \${now.bookedBy}, version \${now.version}\`);

// A's update: true
// B's update: false
// S4-32 booked by A, version 2`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Both customers saw version 1 with no owner. A wrote first, so the row moved to version 2. B’s write still expected version 1, found version 2, and changed nothing. When an optimistic write fails, the caller reads the row again and decides. For a seat, the fresh row says “booked by A”, so B is told it is sold out. For a counter, the caller would retry with the new value.\n\nHere is the same race against a real table, with the SQL each request sends.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two bookings, one version number',
        width: 800,
        height: 400,
        nodes: [requestA, requestB, seatsTable],
        edges: [
          { id: 'a-db', from: 'ra', to: 'db' },
          { id: 'b-db', from: 'rb', to: 'db' },
        ],
        steps: [
          {
            title: 'One free seat, version 1',
            caption: 'Seat S4-32 is a row in the seats table. Nobody has booked it, and its version is 1. Two booking requests are about to arrive, possibly on two different servers.',
            focus: ['ra', 'rb', 'db'],
            nodeState: { db: { tone: 'ok', badge: 'version 1' } },
            inspect: [{ label: 'Row S4-32', content: 'id        = S4-32\nbooked_by = NULL\nversion   = 1', language: 'text' }],
          },
          {
            title: 'Both read the row',
            caption: 'Each request reads the seat and remembers its version. Both see a free seat at version 1. No lock is taken.',
            focus: ['ra', 'rb', 'db'],
            activeEdges: ['a-db', 'b-db'],
            nodeState: { db: { tone: 'ok', badge: 'version 1' } },
            packets: [
              { path: ['ra', 'db'], label: 'SELECT' },
              { path: ['rb', 'db'], label: 'SELECT' },
              { path: ['db', 'ra'], label: 'free, v1', tone: 'response', delay: 1 },
              { path: ['db', 'rb'], label: 'free, v1', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'SQL (both requests)', content: "SELECT booked_by, version FROM seats\nWHERE id = 'S4-32';\n-- booked_by = NULL, version = 1", language: 'sql' }],
          },
          {
            title: 'A writes, expecting version 1',
            caption: 'Request A updates the row only if the version is still 1, and moves it to 2. It is, so the database reports one row changed. Asha has the seat.',
            focus: ['ra', 'db'],
            activeEdges: ['a-db'],
            nodeState: { ra: { tone: 'ok', badge: 'booked' }, db: { tone: 'ok', badge: 'version 2' } },
            packets: [
              { path: ['ra', 'db'], label: 'UPDATE (v = 1)' },
              { path: ['db', 'ra'], label: '1 row changed', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'SQL (Request A)', content: "UPDATE seats SET booked_by = 'A', version = 2\nWHERE id = 'S4-32' AND version = 1;\n-- 1 row changed", language: 'sql' }],
          },
          {
            title: 'B writes, expecting version 1',
            caption: 'Request B sends the same kind of update, still expecting version 1. The row is at version 2 now, so the `WHERE` matches nothing and zero rows change. Nothing was overwritten.',
            focus: ['rb', 'db'],
            activeEdges: ['b-db'],
            nodeState: { ra: { tone: 'ok', badge: 'booked' }, rb: { tone: 'warn', badge: 'conflict' }, db: { tone: 'ok', badge: 'version 2' } },
            packets: [
              { path: ['rb', 'db'], label: 'UPDATE (v = 1)' },
              { path: ['db', 'rb'], label: '0 rows changed', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'SQL (Request B)', content: "UPDATE seats SET booked_by = 'B', version = 2\nWHERE id = 'S4-32' AND version = 1;\n-- 0 rows changed", language: 'sql' }],
          },
          {
            title: 'B reads the row again',
            caption: 'Zero rows means someone else got there first. Request B reads the row again to see what changed: booked by A, version 2.',
            focus: ['rb', 'db'],
            activeEdges: ['b-db'],
            nodeState: { ra: { tone: 'ok', badge: 'booked' }, rb: { tone: 'warn', badge: 'conflict' }, db: { tone: 'ok', badge: 'version 2' } },
            packets: [
              { path: ['rb', 'db'], label: 'SELECT' },
              { path: ['db', 'rb'], label: 'booked by A, v2', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Row S4-32', content: 'id        = S4-32\nbooked_by = A\nversion   = 2', language: 'text' }],
          },
          {
            title: 'B decides: sold out',
            caption: 'For a seat there is nothing to retry, so Ravi is told it is sold out. No request ever waited for a lock. The version number caught the conflict at the moment of writing.',
            focus: ['ra', 'rb', 'db'],
            nodeState: { ra: { tone: 'ok', badge: 'booked' }, rb: { tone: 'warn', badge: 'sold out' }, db: { tone: 'ok', badge: 'version 2' } },
          },
        ],
      },
    },
    {
      kind: 'table',
      columns: ['', 'Pessimistic locking', 'Optimistic locking'],
      rows: [
        ['Assumes', 'Conflicts are likely', 'Conflicts are rare'],
        ['How', 'Lock, then read and write', 'Read with a version; write only if the version is unchanged'],
        ['On conflict', 'The second one waits', 'The second write fails; read again, then retry or give up'],
        ['Cost', 'Waiting, and possible deadlocks', 'Wasted work and retries when conflicts are frequent'],
        ['Good for', 'Hot rows that many users change at once', 'Mostly-read data, long user think time between read and write'],
        ['In memory', '`synchronized`, `ReentrantLock`', '`compareAndSet`, CAS loops'],
      ],
    },
    {
      kind: 'text',
      text: '**Pessimistic locking waits its turn. Optimistic locking goes ahead and checks at the moment it writes.**',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Repeated requests: idempotency keys',
      text: 'A different kind of duplicate comes from retries, not races. Asha’s phone loses its signal in a lift right after sending “book S4-32”, and the app sends the request again. An **idempotency key** fixes this: the client sends a unique id with the request, and the server stores the result under that key. A repeat with the same key gets the stored result instead of a second booking. `putIfAbsent` on a map of keys is the in-memory version. See [Delivery guarantees and idempotency](lesson:system-design/delivery-guarantees-and-idempotency).',
    },
    {
      kind: 'think',
      question: 'A teammate makes the `bookedBy` field of the original `Seat` volatile and says the double booking is fixed. Is it?',
      answer: 'No. `volatile` makes each write visible to later reads, but `book` is still three separate steps: read, decide, write. Two threads can both read `null` before either writes, exactly as before. Visibility and atomicity are different problems. The fix needs the check and the write to be one step: a lock, or `compareAndSet(null, customer)` on an `AtomicReference`.',
    },
    {
      kind: 'think',
      question: 'Why is it safe for the main thread to read `worker.getLoops()` after `join()`, even though `loops` is neither volatile nor locked?',
      answer: 'Because of the join rule: everything a thread does happens-before another thread returns from `join()` on it. The worker’s last write to `loops` comes before it finishes, and the main thread reads `loops` after `join()` returns, so the read must see that write. Reading `loops` while the worker is still running would have no such guarantee.',
    },
  ],
  takeaways: [
    'A thread-safe class stays correct when many threads call it, without callers adding locks. Prefer designs that need no locking: immutable objects and confinement.',
    'Java guarantees visibility only through happens-before: locks, `volatile`, thread start and join, and the `java.util.concurrent` utilities. `final` fields are safe once the constructor finishes.',
    '`volatile` makes writes visible but does not make `count++` atomic. Use it for flags and for publishing data set beforehand.',
    'Atomic classes offer compare-and-set: change a value only if it is still what you read. A CAS loop retries on conflict.',
    '`ConcurrentHashMap` makes each call atomic, not sequences of calls. Use `putIfAbsent`, `merge`, `compute` and `computeIfAbsent` for compound actions.',
    'Pessimistic locking locks first; optimistic locking writes only if a version number is unchanged, and retries or gives up on conflict.',
  ],
  explainIt:
    'To make a class thread-safe, I first try not to need locks: immutable objects with final fields can be shared freely, and objects confined to one thread need no protection. For shared, changing state, Java guarantees visibility only through happens-before: locks, volatile, thread start and join, and the concurrency utilities. Volatile fixes visibility but not atomicity, so `count++` on a volatile field still loses updates. For a single value I use atomic classes and compare-and-set; a seat can be booked with `compareAndSet(null, customer)`. For shared maps I use `ConcurrentHashMap` and its atomic methods, such as `putIfAbsent` and `merge`, instead of a check followed by a put. In the database, the same choice appears as pessimistic locking with `SELECT FOR UPDATE` or optimistic locking with a version number.',
  references: [
    {
      title: 'Chapter 17. Threads and Locks',
      url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html',
      source: 'The Java Language Specification, Java SE 21',
      note: 'Section 17.4.5 defines happens-before; section 17.5 explains the guarantee for final fields.',
    },
    {
      title: 'java.util.concurrent (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html',
      source: 'Java SE 21 API documentation',
      note: 'The "Memory Consistency Properties" section lists every happens-before rule in one place.',
    },
    {
      title: 'ConcurrentHashMap (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html',
      source: 'Java SE 21 API documentation',
      note: 'Which operations are atomic, why reads do not block, and the rules for `size` and iterators.',
    },
    {
      title: 'AtomicInteger (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html',
      source: 'Java SE 21 API documentation',
      note: '`compareAndSet`, `incrementAndGet` and `updateAndGet`, with the note on side-effect-free update functions.',
    },
    {
      title: 'A Strategy for Defining Immutable Objects',
      url: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'Four rules for writing an immutable class, applied to a small example.',
    },
  ],
});
