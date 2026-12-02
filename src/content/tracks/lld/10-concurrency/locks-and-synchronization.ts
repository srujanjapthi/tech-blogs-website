import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: a synchronized seat hands its lock from A to B ---------- */

const threadA: DiagramNode = {
  id: 'ta',
  label: 'Thread A',
  kind: 'object',
  x: 140,
  y: 110,
  info: 'The thread serving customer A, Asha. It calls `seat.book("A")`.',
};

const threadB: DiagramNode = {
  id: 'tb',
  label: 'Thread B',
  kind: 'object',
  x: 140,
  y: 310,
  info: 'The thread serving customer B, Ravi. It calls `seat.book("B")` on the same seat a moment later.',
};

const seatObj: DiagramNode = {
  id: 'seat',
  label: 'seat: Seat',
  kind: 'object',
  x: 580,
  y: 210,
  w: 170,
  info: 'Seat S4-32. Like every Java object, it has a built-in lock, its own washroom key. Its `synchronized` methods take that lock on entry and release it on exit.',
};

/* ---------- Diagram 2: two threads, two locks, opposite order ---------- */

const pairA: DiagramNode = {
  id: 'pa',
  label: 'Thread A',
  kind: 'object',
  x: 130,
  y: 110,
  info: 'Books seats S4-31 and S4-32 for Meera and Kabir. It calls `withBoth("S4-31", "S4-32", ...)`.',
};

const pairB: DiagramNode = {
  id: 'pb',
  label: 'Thread B',
  kind: 'object',
  x: 130,
  y: 310,
  info: 'Books the same two seats for Priya and Rohan, but names them the other way round: `withBoth("S4-32", "S4-31", ...)`.',
};

const lockS31: DiagramNode = {
  id: 'l31',
  label: 'lock S4-31',
  kind: 'object',
  x: 600,
  y: 110,
  info: 'The `ReentrantLock` that guards seat S4-31. Only one thread can hold it.',
};

const lockS32: DiagramNode = {
  id: 'l32',
  label: 'lock S4-32',
  kind: 'object',
  x: 600,
  y: 310,
  info: 'The `ReentrantLock` that guards seat S4-32.',
};

/* ---------- Diagram 2: six calls through a semaphore of three ---------- */

const callers: DiagramNode = {
  id: 'calls',
  label: 'Six calls',
  sublabel: 'one thread each',
  kind: 'object',
  x: 120,
  y: 200,
  w: 160,
  info: 'Six payment calls that arrive at once, each on its own thread, as in the demo above.',
};

const limiterNode: DiagramNode = {
  id: 'limiter',
  label: 'limiter',
  sublabel: 'Semaphore(3)',
  kind: 'object',
  x: 400,
  y: 200,
  w: 150,
  info: 'The `Limiter` from above: the trial-room attendant with three tokens. `run` takes a permit, runs the call and gives the permit back in `finally`.',
};

const providerNode: DiagramNode = {
  id: 'provider',
  label: 'Payment provider',
  sublabel: 'at most 3 at once',
  kind: 'service',
  x: 660,
  y: 200,
  w: 180,
  info: 'The payment provider. It allows at most three calls in progress from your server, and each call takes about 100 ms.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'A small chai shop on the highway has one washroom and one key. The key hangs on a nail behind the counter. You take it, go in, lock the door, and hang the key back on your way out. Anyone who arrives while the nail is empty waits by the counter. Nobody walks in on anybody, and the owner never has to explain the rule.\n\nThat key is the whole idea of a lock. [Concurrency basics](lesson:concurrency-basics) ended with one: hold it while you check seat S4-32 and book it, so no other thread can slip in between. This lesson looks at locks properly: the two kinds Java gives you, one for TypeScript, a cousin that lets three threads in instead of one, and the way two locks can freeze a program for good.',
    },
    {
      kind: 'table',
      caption: 'The washroom key, mapped to code.',
      columns: ['At the chai shop', 'In code'],
      rows: [
        ['The washroom', 'The **critical section**: code that only one thread may run at a time'],
        ['The key on the nail', 'The **lock**'],
        ['Taking the key, hanging it back', '`lock()` and `unlock()`'],
        ['Waiting by the counter', 'A **blocked** thread: it runs nothing until the lock is free'],
        ['Forgetting to hang the key back', 'Skipping `unlock()` after an exception: everyone waits forever'],
        ['An inner door that opens with the same key', '**Reentrancy**: a thread taking a lock it already holds'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Critical section', meaning: 'A piece of code that touches shared state and must not run in two threads at once. In the seat example: check `bookedBy`, then write it.' },
        { term: 'Mutual exclusion', meaning: 'The guarantee that at most one thread is inside a critical section at a time.' },
        { term: 'Lock (mutex)', meaning: 'An object that gives mutual exclusion. A thread acquires it before the critical section and releases it after. “Mutex” is short for mutual exclusion.' },
        { term: 'Intrinsic lock', meaning: 'The lock built into every Java object, used by `synchronized`. It is also called a monitor.' },
        { term: 'Semaphore', meaning: 'A counter of permits. A thread takes a permit to go in and gives it back on the way out, so at most N threads are inside at once.' },
        { term: 'Deadlock', meaning: 'Two or more threads each waiting for a lock that another of them holds. None can ever continue.' },
      ],
    },
    { kind: 'heading', text: 'synchronized: the lock built into every object' },
    {
      kind: 'text',
      text: 'In Java, every object comes with its own key. The Java Tutorials put it simply: "Every object has an intrinsic lock associated with it." Mark a method `synchronized`, and a thread that calls it takes the lock of the object it was called on. When the method returns, the lock is released, even if the method threw an exception.\n\nHere is the seat again, with every method that touches `bookedBy` marked `synchronized`. Notice that `book` calls `isFree()`, which is also synchronized. The thread already holds the seat’s key, so it simply walks in.\n\nThis block has no TypeScript tab. `synchronized` is a Java keyword, and JavaScript has no threads that could run `book` at the same time. The TypeScript version of a lock comes later in this lesson.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Seat.java',
      caption: 'The seat with synchronized methods. One lock, the seat’s own, guards every access to bookedBy.',
      code: `public class Seat {
    private final String id;
    private String bookedBy;

    public Seat(String id) {
        this.id = id;
    }

    public String getId() {
        return id;
    }

    public synchronized String getBookedBy() {
        return bookedBy;
    }

    public synchronized boolean isFree() {
        return bookedBy == null;
    }

    public synchronized boolean book(String customer) {
        boolean free = isFree();  // fine: this thread already holds the lock
        if (free) {
            bookedBy = customer;
        }
        return free;
    }
}`,
    },
    {
      kind: 'text',
      text: 'Three details matter here.\n\n**Locks are reentrant.** A thread that holds a lock can take it again, which is why `book` can call `isFree()` without waiting for itself. That is the inner door that opens with the key already in your hand. The Java Language Specification says a thread "may lock a particular monitor multiple times; each unlock reverses the effect of one lock operation."\n\n**Readers lock too.** A lock does a second job: it makes writes visible. Releasing a lock happens-before the next time any thread takes the same lock. **Happens-before** is Java’s rule for when one action’s effects are guaranteed to be visible to another. So a thread that reads `bookedBy` under the lock sees the last value written under it. [Designing thread-safe classes](lesson:thread-safe-design) explains the rule in full.',
    },
    {
      kind: 'text',
      text: '**You can lock a private object instead.** A `synchronized` method locks `this`, and any outside code that holds a reference to the seat could lock it too, by accident or on purpose. That is a stranger walking off with the shop’s key. Many classes lock a private field instead: `private final Object lock = new Object();`, then `synchronized (lock) { ... }` around the critical section. Only the class itself can reach that key.\n\nHere is the synchronized seat at 10 am, with Asha and Ravi asking for it a moment apart.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A synchronized seat lets one thread in at a time',
        width: 800,
        height: 400,
        nodes: [threadA, threadB, seatObj],
        edges: [
          { id: 'a-s', from: 'ta', to: 'seat' },
          { id: 'b-s', from: 'tb', to: 'seat' },
        ],
        steps: [
          {
            title: 'A free seat with a free lock',
            caption: 'Seat S4-32 is free, and nobody holds its lock: the key is on the nail. Both threads are about to call `book`.',
            focus: ['ta', 'tb', 'seat'],
            nodeState: { seat: { tone: 'ok', badge: 'lock: free' } },
            inspect: [{ label: 'seat', content: 'bookedBy    = null\nlock holder = none', language: 'text' }],
          },
          {
            title: 'Thread A takes the lock',
            caption: 'Thread A calls `book("A")` for Asha. Because `book` is `synchronized`, Thread A takes the seat’s lock before running the first line.',
            focus: ['ta', 'seat'],
            activeEdges: ['a-s'],
            nodeState: { seat: { tone: 'busy', badge: 'lock: A' }, ta: { tone: 'busy', badge: 'holds lock' } },
            packets: [{ path: ['ta', 'seat'], label: 'book("A")' }],
            inspect: [{ label: 'seat', content: 'bookedBy    = null\nlock holder = Thread A', language: 'text' }],
          },
          {
            title: 'Thread B has to wait',
            caption: 'Thread B calls `book("B")` for Ravi. The lock is taken, so Thread B is blocked at the door of the method. It does not run a single line of `book` yet.',
            focus: ['tb', 'seat'],
            activeEdges: ['b-s'],
            nodeState: { seat: { tone: 'busy', badge: 'lock: A' }, ta: { tone: 'busy', badge: 'holds lock' }, tb: { tone: 'warn', badge: 'blocked' } },
            packets: [{ path: ['tb', 'seat'], label: 'book("B")' }],
            inspect: [{ label: 'seat', content: 'bookedBy    = null\nlock holder = Thread A\nwaiting     = Thread B', language: 'text' }],
          },
          {
            title: 'Thread A checks, inside the lock',
            caption: 'Thread A calls `isFree()`, which is synchronized too. It already holds the lock, so it goes straight in: the lock is reentrant. The seat is free.',
            focus: ['ta', 'seat'],
            activeEdges: ['a-s'],
            nodeState: { seat: { tone: 'busy', badge: 'lock: A' }, ta: { tone: 'busy', badge: 'holds lock' }, tb: { tone: 'warn', badge: 'blocked' } },
            inspect: [
              { label: 'Thread A locals', content: 'free = true', language: 'text' },
              { label: 'seat', content: 'lock holder = Thread A (taken twice)', language: 'text' },
            ],
          },
          {
            title: 'Thread A books',
            caption: 'Thread A writes `bookedBy = "A"`. Thread B is still waiting, so there was no gap for it to slip into.',
            focus: ['ta', 'seat'],
            activeEdges: ['a-s'],
            nodeState: { seat: { tone: 'busy', badge: 'lock: A' }, ta: { tone: 'busy', badge: 'holds lock' }, tb: { tone: 'warn', badge: 'blocked' } },
            packets: [{ path: ['ta', 'seat'], label: 'bookedBy = "A"', tone: 'data' }],
            inspect: [{ label: 'seat', content: 'bookedBy    = "A"\nlock holder = Thread A', language: 'text' }],
          },
          {
            title: 'Thread A leaves and releases',
            caption: '`book` returns `true` to Thread A. Leaving the method releases the lock, and the waiting thread is woken up. The key is back on the nail.',
            focus: ['ta', 'seat', 'tb'],
            activeEdges: ['a-s'],
            nodeState: { ta: { tone: 'ok', badge: 'booked' }, tb: { tone: 'warn', badge: 'waking up' }, seat: { tone: 'ok', badge: 'lock: free' } },
            packets: [{ path: ['seat', 'ta'], label: 'true', tone: 'response' }],
            inspect: [{ label: 'seat', content: 'bookedBy    = "A"\nlock holder = none', language: 'text' }],
          },
          {
            title: 'Thread B takes the lock',
            caption: 'Thread B takes the lock and starts `book`. Everything Thread A wrote before releasing the lock is now visible to Thread B.',
            focus: ['tb', 'seat'],
            activeEdges: ['b-s'],
            nodeState: { seat: { tone: 'busy', badge: 'lock: B' }, ta: { tone: 'ok', badge: 'booked' }, tb: { tone: 'busy', badge: 'holds lock' } },
            inspect: [{ label: 'seat', content: 'bookedBy    = "A"\nlock holder = Thread B', language: 'text' }],
          },
          {
            title: 'Thread B sees the truth',
            caption: 'Thread B’s `isFree()` check finds `bookedBy = "A"`, so `free` is false and it skips the write. It still holds the lock while it decides.',
            focus: ['tb', 'seat'],
            activeEdges: ['b-s'],
            nodeState: { seat: { tone: 'busy', badge: 'lock: B' }, ta: { tone: 'ok', badge: 'booked' }, tb: { tone: 'busy', badge: 'holds lock' } },
            inspect: [
              { label: 'Thread B locals', content: 'free = false', language: 'text' },
              { label: 'seat', content: 'bookedBy    = "A"\nlock holder = Thread B', language: 'text' },
            ],
          },
          {
            title: 'Thread B leaves: sold out',
            caption: 'Leaving `book` releases the lock, and `book` returns `false`. Ravi is told the seat is sold out now, before he pays, not on Saturday. One seat, one confirmation.',
            focus: ['tb', 'seat'],
            activeEdges: ['b-s'],
            nodeState: { tb: { tone: 'warn', badge: 'sold out' }, ta: { tone: 'ok', badge: 'booked' }, seat: { tone: 'ok', badge: 'lock: free' } },
            packets: [{ path: ['seat', 'tb'], label: 'false', tone: 'response' }],
            inspect: [{ label: 'seat', content: 'bookedBy    = "A"\nlock holder = none', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A lock turns “both look at once” into “one looks and writes, and only then the other looks”.**',
    },
    { kind: 'heading', text: 'ReentrantLock: a key you hold in your hand' },
    {
      kind: 'text',
      text: '`java.util.concurrent.locks.ReentrantLock` does the same job as `synchronized`, but as an ordinary object. You call `lock()` and `unlock()` yourself. Its documentation says: "It is recommended practice to always immediately follow a call to lock with a try block". The `unlock()` goes in the matching `finally`. Skip the `finally`, let the code in between throw, and the key never goes back on the nail. Every other thread waits forever.\n\nWhy carry the key yourself, then? Because a key in your hand can do things the built-in one cannot.',
    },
    {
      kind: 'table',
      columns: ['', '`synchronized`', '`ReentrantLock`'],
      rows: [
        ['Release', 'Automatic when the method or block ends', 'You call `unlock()`, always in `finally`'],
        ['Try without waiting', 'No', '`tryLock()` returns `false` at once if the lock is taken'],
        ['Wait with a time limit', 'No', '`tryLock(100, TimeUnit.MILLISECONDS)`'],
        ['Stop waiting when interrupted', 'No', '`lockInterruptibly()`'],
        ['Fair order (longest waiter favored)', 'No', 'Optional: `new ReentrantLock(true)`'],
        ['Reentrant', 'Yes', 'Yes'],
        ['Makes writes visible to the next holder', 'Yes', 'Yes'],
      ],
    },
    {
      kind: 'text',
      text: 'When you need none of the extras, `synchronized` is shorter, and it cannot be left locked by mistake. When you need a timeout or interruption, use `ReentrantLock`.\n\nNext comes a small `Mutex` class that writes the lock-try-finally shape once, in one method, `runExclusive`. You pass it the critical section as a lambda. It takes the lock, runs your code and always releases the lock. Most Java code writes lock-try-finally inline in each method instead, as `Seat` did in the last lesson. The wrapper lets Java and TypeScript share one shape.',
    },
    {
      kind: 'text',
      text: 'TypeScript has no lock class, but an async mutex takes a few lines of promise code. It keeps a promise called `tail` that settles when the current holder is done. Each new caller puts its own promise in as the new tail, waits for the previous tail, runs its code, and then settles its own promise to let the next caller in. Picture a queue outside the washroom where each person taps the next one on the shoulder on the way out. Callers get the lock in the order they asked.\n\nIn TypeScript you need this only when the critical section contains an `await`. Without one, nothing else can run in the middle anyway.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Mutex.java',
      caption: 'One lock, one method. The finally block makes it impossible to forget the unlock.',
      code: `import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Supplier;

public class Mutex {
    private final ReentrantLock lock = new ReentrantLock();

    public <T> T runExclusive(Supplier<T> action) {
        lock.lock();
        try {
            return action.get();
        } finally {
            lock.unlock();
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'mutex.ts',
          code: `class Mutex {
  private tail: Promise<void> = Promise.resolve();

  async runExclusive<T>(action: () => Promise<T> | T): Promise<T> {
    const previous = this.tail;
    let release: () => void = () => {};
    this.tail = new Promise<void>((resolve) => {
      release = resolve;
    });
    await previous; // wait for the caller before us
    try {
      return await action();
    } finally {
      release(); // let the next caller in
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice the shape of both versions: take, `try`, run, `finally`, release. That `finally` is the reason to write the shape once. Nobody who calls `runExclusive` can forget to hang the key back.\n\nNow the seat uses the mutex. The slow card payment is back inside `book`, so you can see the waiting in the demo. In the TypeScript version, that `await` is exactly why the mutex is needed.\n\nOne difference between the tabs is real. The Java getters lock too, because Java needs the lock for visibility. The TypeScript getters do not: on one thread, a read always sees the latest write. `pause` and `sleep` stand in for the card payment, as before.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Seat.java',
      caption: 'The seat guarded by a Mutex. Check, slow work and write all happen while one thread holds it.',
      code: `public class Seat {
    private final String id;
    private final Mutex mutex = new Mutex();
    private String bookedBy;

    public Seat(String id) {
        this.id = id;
    }

    public String getId() {
        return id;
    }

    public String getBookedBy() {
        return mutex.runExclusive(() -> bookedBy);
    }

    public boolean isFree() {
        return mutex.runExclusive(() -> bookedBy == null);
    }

    public boolean book(String customer) {
        return mutex.runExclusive(() -> {
            boolean free = bookedBy == null;
            if (free) {
                pause(50);             // charge the card, say
                bookedBy = customer;
            }
            return free;
        });
    }

    private static void pause(long millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'seat.ts',
          code: `function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class Seat {
  private readonly id: string;
  private readonly mutex = new Mutex();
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

  book(customer: string): Promise<boolean> {
    return this.mutex.runExclusive(async () => {
      const free = this.isFree();
      if (free) {
        await sleep(50); // charge the card, say
        this.bookedBy = customer;
      }
      return free;
    });
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The same two customers try again.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Two customers, one seat, one lock. Exactly one booking, whichever thread wins.',
      code: `public class Main {
    public static void main(String[] args) throws InterruptedException {
        Seat seat = new Seat("S4-32");
        Thread threadA = new Thread(() -> attempt(seat, "A"), "Thread A");
        Thread threadB = new Thread(() -> attempt(seat, "B"), "Thread B");
        threadA.start();
        threadB.start();
        threadA.join();
        threadB.join();
        System.out.println("Seat " + seat.getId() + " belongs to " + seat.getBookedBy());
    }

    private static void attempt(Seat seat, String customer) {
        boolean booked = seat.book(customer);
        String result = booked ? "booked seat " + seat.getId() : "was told it is sold out";
        System.out.println(Thread.currentThread().getName() + ": customer " + customer + " " + result);
    }
}

// For example:
// Thread A: customer A booked seat S4-32
// Thread B: customer B was told it is sold out
// Seat S4-32 belongs to A`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `async function attempt(seat: Seat, customer: string): Promise<void> {
  const booked = await seat.book(customer);
  const result = booked ? \`booked seat \${seat.getId()}\` : 'was told it is sold out';
  console.log(\`Customer \${customer} \${result}\`);
}

const seat = new Seat('S4-32');
await Promise.all([attempt(seat, 'A'), attempt(seat, 'B')]);
console.log(\`Seat \${seat.getId()} belongs to \${seat.getBookedBy()}\`);

// Customer A booked seat S4-32
// Customer B was told it is sold out
// Seat S4-32 belongs to A`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Exactly one booking. In Java, either thread can win: whichever takes the lock first gets the seat, so on some runs Ravi gets it and Asha is told it is sold out. What never changes is the part that matters: one seat, one confirmation. The TypeScript output is the same on every run, because A’s call reaches the mutex first.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Keep critical sections short',
      text: 'While one thread holds a lock, every other thread that needs it waits. The demo held the lock through a 50 ms card payment, so customer B stood at the door the whole time, like a queue outside a washroom while someone inside takes a phone call. In a real system, claim the seat under the lock, release it, and charge the card afterward, releasing the seat if the payment fails. Never call a slow network service while holding a lock unless you must. **Take the key, do the one thing, hang it back.**',
    },
    { kind: 'heading', text: 'Semaphore: N at a time' },
    {
      kind: 'text',
      text: 'Sometimes one at a time is too strict. Say the payment provider allows at most three calls in progress from your server. A lock would allow only one. You need something that lets three in and makes the fourth wait.\n\nThink of the trial rooms in a clothes shop. There are three rooms, and the attendant at the entrance holds three plastic tokens. You take a token to go in and hand it back on the way out. When all three tokens are out, the next shopper waits. The attendant never checks whose token it was. They just count.\n\nThat is a **semaphore**. Java’s `Semaphore` documentation says: "Conceptually, a semaphore maintains a set of permits." `acquire()` waits until a permit is free and takes it. `release()` hands one back, which can wake a waiting thread. The documentation adds that no actual permit objects exist: the semaphore only keeps a count.',
    },
    {
      kind: 'text',
      text: 'Like the attendant, a semaphore has no idea who holds which permit, so any thread may call `release()`. That makes it easy to release twice by mistake and quietly let four calls in. So pair `acquire` and `release` with `try` and `finally`, exactly like a lock.\n\nThe next class, `Limiter`, follows the same shape as `Mutex`: `run` takes a permit, runs the action and always gives the permit back. `getInUse()` reports how many permits are taken, for the demo. In Java, `acquire()` throws `InterruptedException` if the waiting thread is interrupted, so `run` declares it. The TypeScript version keeps a count of free permits and a queue of waiting callers. When a caller finishes, it hands its permit straight to the first waiter, if there is one.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Limiter.java',
      caption: 'At most maxConcurrent actions run at once; the rest wait for a permit.',
      code: `import java.util.concurrent.Semaphore;

public class Limiter {
    private final int maxConcurrent;
    private final Semaphore permits;

    public Limiter(int maxConcurrent) {
        if (maxConcurrent < 1) {
            throw new IllegalArgumentException("maxConcurrent must be at least 1, got " + maxConcurrent);
        }
        this.maxConcurrent = maxConcurrent;
        this.permits = new Semaphore(maxConcurrent);
    }

    public int getInUse() {
        return maxConcurrent - permits.availablePermits();
    }

    public <T> T run(Supplier<T> action) throws InterruptedException {
        permits.acquire();  // waits while every permit is taken
        try {
            return action.get();
        } finally {
            permits.release();
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'limiter.ts',
          code: `class Limiter {
  private readonly maxConcurrent: number;
  private available: number;
  private readonly waiting: Array<() => void> = [];

  constructor(maxConcurrent: number) {
    if (!Number.isInteger(maxConcurrent) || maxConcurrent < 1) {
      throw new RangeError(\`maxConcurrent must be at least 1, got \${maxConcurrent}\`);
    }
    this.maxConcurrent = maxConcurrent;
    this.available = maxConcurrent;
  }

  getInUse(): number {
    return this.maxConcurrent - this.available;
  }

  async run<T>(action: () => Promise<T> | T): Promise<T> {
    await this.acquire(); // waits while every permit is taken
    try {
      return await action();
    } finally {
      this.release();
    }
  }

  private acquire(): Promise<void> {
    if (this.available > 0) {
      this.available--;
      return Promise.resolve();
    }
    return new Promise((resolve) => this.waiting.push(resolve));
  }

  private release(): void {
    const next = this.waiting.shift();
    if (next) {
      next(); // hand this permit straight to the first waiter
    } else {
      this.available++;
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice where `acquire()` sits: before the `try`, not inside it. If the wait is interrupted, no permit was taken, so there is nothing to give back.\n\nSix payment calls arrive at once, and the limiter allows three. Each call prints how many permits are in use when it starts.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Six calls through a Limiter of three. Never more than three run at once.',
      code: `import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) throws InterruptedException {
        Limiter limiter = new Limiter(3);
        List<Thread> threads = new ArrayList<>();
        for (int call = 1; call <= 6; call++) {
            int number = call;
            Thread thread = new Thread(() -> charge(limiter, number));
            threads.add(thread);
            thread.start();
        }
        for (Thread thread : threads) {
            thread.join();
        }
        System.out.println("All 6 calls done");
    }

    private static void charge(Limiter limiter, int call) {
        try {
            limiter.run(() -> {
                System.out.println("call " + call + " starts, permits in use: " + limiter.getInUse());
                pause(100);  // the payment provider takes 100 ms
                return null;
            });
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private static void pause(long millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

// For example:
// call 3 starts, permits in use: 2
// call 2 starts, permits in use: 3
// call 6 starts, permits in use: 2
// call 1 starts, permits in use: 1
// call 5 starts, permits in use: 2
// call 4 starts, permits in use: 3
// All 6 calls done`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `async function charge(limiter: Limiter, call: number): Promise<void> {
  await limiter.run(async () => {
    console.log(\`call \${call} starts, permits in use: \${limiter.getInUse()}\`);
    await sleep(100); // the payment provider takes 100 ms
  });
}

const limiter = new Limiter(3);
await Promise.all([1, 2, 3, 4, 5, 6].map((call) => charge(limiter, call)));
console.log('All 6 calls done');

// call 1 starts, permits in use: 3
// call 2 starts, permits in use: 3
// call 3 starts, permits in use: 3
// call 4 starts, permits in use: 3
// call 5 starts, permits in use: 3
// call 6 starts, permits in use: 3
// All 6 calls done`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Three calls started at once, and the other three each waited about 100 ms for a token. In Java, the order of the calls changes from run to run, and so do the counts. The printed count is a snapshot: other threads may take or return permits around it, so a call can print 1 or 2. It never prints more than 3.\n\nIn TypeScript, the calls start in order and each prints 3. All six calls ask for a permit before any action runs, so by the time call 1 prints, the first three permits are already taken.\n\nHere are the six calls again, slowed down, with the permit count at each step.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Six payment calls, three permits',
        width: 800,
        height: 340,
        nodes: [callers, limiterNode, providerNode],
        edges: [
          { id: 'c-l', from: 'calls', to: 'limiter' },
          { id: 'l-p', from: 'limiter', to: 'provider' },
        ],
        steps: [
          {
            title: 'Three permits, six calls',
            caption: 'The limiter starts with three permits, like the attendant’s three plastic tokens. Six payment calls are about to arrive at once.',
            focus: ['calls', 'limiter', 'provider'],
            nodeState: { limiter: { tone: 'ok', badge: '3 permits free' } },
            inspect: [{ label: 'limiter', content: 'permits free = 3\nin use       = none\nwaiting      = none', language: 'text' }],
          },
          {
            title: 'Calls 1, 2 and 3 go in',
            caption: 'The first three calls each `acquire()` a permit and go straight on to the provider. Every permit is now out.',
            focus: ['calls', 'limiter', 'provider'],
            activeEdges: ['c-l', 'l-p'],
            nodeState: { limiter: { tone: 'warn', badge: '0 permits free' }, provider: { tone: 'busy', badge: '3 calls' } },
            packets: [
              { path: ['calls', 'limiter', 'provider'], label: 'call 1' },
              { path: ['calls', 'limiter', 'provider'], label: 'call 2', delay: 0.4 },
              { path: ['calls', 'limiter', 'provider'], label: 'call 3', delay: 0.8 },
            ],
            inspect: [{ label: 'limiter', content: 'permits free = 0\nin use       = calls 1, 2, 3\nwaiting      = none', language: 'text' }],
          },
          {
            title: 'Calls 4, 5 and 6 wait',
            caption: 'The other three calls also call `acquire()`. No permit is free, so each of their threads blocks, like shoppers waiting outside full trial rooms. The provider never sees a fourth call.',
            focus: ['calls', 'limiter'],
            activeEdges: ['c-l'],
            nodeState: { calls: { tone: 'warn', badge: '3 waiting' }, limiter: { tone: 'warn', badge: '0 permits free' }, provider: { tone: 'busy', badge: '3 calls' } },
            packets: [
              { path: ['calls', 'limiter'], label: 'call 4' },
              { path: ['calls', 'limiter'], label: 'call 5', delay: 0.4 },
              { path: ['calls', 'limiter'], label: 'call 6', delay: 0.8 },
            ],
            inspect: [{ label: 'limiter', content: 'permits free = 0\nin use       = calls 1, 2, 3\nwaiting      = calls 4, 5, 6', language: 'text' }],
          },
          {
            title: 'Call 1 finishes and gives its permit back',
            caption: 'About 100 ms later, the provider answers call 1. On the way out, the `finally` block in `run` calls `release()`, and the permit goes back.',
            focus: ['calls', 'limiter', 'provider'],
            activeEdges: ['c-l', 'l-p'],
            nodeState: { calls: { tone: 'warn', badge: '3 waiting' }, limiter: { tone: 'ok', badge: '1 permit free' }, provider: { tone: 'busy', badge: '2 calls' } },
            packets: [{ path: ['provider', 'limiter', 'calls'], label: 'call 1 done', tone: 'response' }],
            inspect: [{ label: 'limiter', content: 'permits free = 1\nin use       = calls 2, 3\nwaiting      = calls 4, 5, 6', language: 'text' }],
          },
          {
            title: 'Call 4 takes it',
            caption: 'A waiting thread wakes up and takes the free permit. Here it is call 4, but `Semaphore` does not promise which waiter goes first unless it is created as fair.',
            focus: ['limiter', 'provider'],
            activeEdges: ['l-p'],
            nodeState: { calls: { tone: 'warn', badge: '2 waiting' }, limiter: { tone: 'warn', badge: '0 permits free' }, provider: { tone: 'busy', badge: '3 calls' } },
            packets: [{ path: ['limiter', 'provider'], label: 'call 4' }],
            inspect: [{ label: 'limiter', content: 'permits free = 0\nin use       = calls 2, 3, 4\nwaiting      = calls 5, 6', language: 'text' }],
          },
          {
            title: 'The same for calls 5 and 6',
            caption: 'Calls 2 and 3 finish the same way, and their two permits go to calls 5 and 6. At no moment are more than three calls with the provider.',
            focus: ['calls', 'limiter', 'provider'],
            activeEdges: ['c-l', 'l-p'],
            nodeState: { limiter: { tone: 'warn', badge: '0 permits free' }, provider: { tone: 'busy', badge: '3 calls' } },
            packets: [
              { path: ['provider', 'limiter', 'calls'], label: 'calls 2, 3 done', tone: 'response' },
              { path: ['limiter', 'provider'], label: 'calls 5, 6', delay: 2 },
            ],
            inspect: [{ label: 'limiter', content: 'permits free = 0\nin use       = calls 4, 5, 6\nwaiting      = none', language: 'text' }],
          },
          {
            title: 'All six done, all permits back',
            caption: 'The last three calls finish and return their permits. Six calls took about 200 ms, never more than three at once. The semaphore only counted: it never knew which call held which permit.',
            focus: ['calls', 'limiter', 'provider'],
            activeEdges: ['c-l', 'l-p'],
            nodeState: { calls: { tone: 'ok', badge: 'all 6 done' }, limiter: { tone: 'ok', badge: '3 permits free' } },
            packets: [{ path: ['provider', 'limiter', 'calls'], label: 'calls 4-6 done', tone: 'response' }],
            inspect: [{ label: 'limiter', content: 'permits free = 3\nin use       = none\nwaiting      = none', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'A semaphore with one permit works like a lock with no owner. The `Semaphore` documentation calls it a binary semaphore. Prefer a real lock for mutual exclusion: `ReentrantLock.unlock()` throws an exception if the calling thread does not hold the lock, so a mistake shows up at once instead of silently letting two threads in.\n\n**A lock says “one at a time”. A semaphore says “at most N at a time”.**',
    },
    { kind: 'heading', text: 'Deadlock: two locks, opposite order' },
    {
      kind: 'text',
      text: 'One lock is simple. Trouble starts when a thread needs two. Meera and Kabir want seats S4-31 and S4-32, side by side. The booking must hold both seats’ locks, so the couple never ends up with only one seat. The next class keeps one `ReentrantLock` per seat. `withBoth` takes the lock of the first seat, then the second, and runs an action while holding both.\n\nThe map of locks is filled once in the constructor and never changed afterward, so threads only ever read it. Look at the order in which `withBoth` takes the locks.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SeatLocks.java',
      caption: 'The problem: locks taken in whatever order the caller names the seats.',
      code: `import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class SeatLocks {
    private final Map<String, ReentrantLock> locks = new HashMap<>();

    public SeatLocks(List<String> seatIds) {
        for (String id : seatIds) {
            locks.put(id, new ReentrantLock());
        }
    }

    public void withBoth(String first, String second, Runnable action) {
        ReentrantLock firstLock = lockFor(first);
        ReentrantLock secondLock = lockFor(second);
        firstLock.lock();
        try {
            secondLock.lock();  // may wait forever: see below
            try {
                action.run();
            } finally {
                secondLock.unlock();
            }
        } finally {
            firstLock.unlock();
        }
    }

    private ReentrantLock lockFor(String seatId) {
        ReentrantLock lock = locks.get(seatId);
        if (lock == null) {
            throw new IllegalArgumentException("unknown seat: " + seatId);
        }
        return lock;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'seatLocks.ts',
          code: `class SeatLocks {
  private readonly locks = new Map<string, Mutex>();

  constructor(seatIds: readonly string[]) {
    for (const id of seatIds) {
      this.locks.set(id, new Mutex());
    }
  }

  async withBoth(first: string, second: string, action: () => Promise<void> | void): Promise<void> {
    const firstLock = this.lockFor(first);
    const secondLock = this.lockFor(second);
    // may wait forever: see below
    await firstLock.runExclusive(() => secondLock.runExclusive(action));
  }

  private lockFor(seatId: string): Mutex {
    const lock = this.locks.get(seatId);
    if (lock === undefined) {
      throw new RangeError(\`unknown seat: \${seatId}\`);
    }
    return lock;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Thread A books for Meera and Kabir: `withBoth("S4-31", "S4-32", ...)`. At the same moment, Thread B books the same two seats for Priya and Rohan, but their app lists the seats the other way round: `withBoth("S4-32", "S4-31", ...)`. Picture two single-key rooms and two people. Each grabs one key, then stands at the other nail, waiting.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A deadlock: two locks, opposite order',
        width: 800,
        height: 400,
        nodes: [pairA, pairB, lockS31, lockS32],
        edges: [
          { id: 'a-31', from: 'pa', to: 'l31' },
          { id: 'a-32', from: 'pa', to: 'l32' },
          { id: 'b-32', from: 'pb', to: 'l32' },
          { id: 'b-31', from: 'pb', to: 'l31' },
        ],
        steps: [
          {
            title: 'Two bookings, opposite order',
            caption: 'Thread A will lock S4-31, then S4-32. Thread B will lock S4-32, then S4-31. Both locks are free.',
            focus: ['pa', 'pb', 'l31', 'l32'],
            inspect: [{ label: 'Locks', content: 'lock S4-31: free\nlock S4-32: free', language: 'text' }],
          },
          {
            title: 'Thread A takes lock S4-31',
            caption: 'Thread A takes its first lock, S4-31.',
            focus: ['pa', 'l31'],
            activeEdges: ['a-31'],
            nodeState: { l31: { tone: 'busy', badge: 'held by A' } },
            packets: [
              { path: ['pa', 'l31'], label: 'lock()' },
              { path: ['l31', 'pa'], label: 'acquired', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Thread B takes lock S4-32',
            caption: 'Before Thread A goes on, Thread B runs and takes its first lock, S4-32. Each thread now holds one key.',
            focus: ['pb', 'l32'],
            activeEdges: ['b-32'],
            nodeState: { l31: { tone: 'busy', badge: 'held by A' }, l32: { tone: 'busy', badge: 'held by B' } },
            packets: [
              { path: ['pb', 'l32'], label: 'lock()' },
              { path: ['l32', 'pb'], label: 'acquired', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Thread A waits for S4-32',
            caption: 'Thread A asks for S4-32. Thread B holds it, so Thread A waits, still holding S4-31.',
            focus: ['pa', 'l32'],
            activeEdges: ['a-32'],
            nodeState: { l31: { tone: 'busy', badge: 'held by A' }, l32: { tone: 'busy', badge: 'held by B' }, pa: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['pa', 'l32'], label: 'lock()', tone: 'error' }],
          },
          {
            title: 'Thread B waits for S4-31',
            caption: 'Thread B asks for S4-31. Thread A holds it, so Thread B waits, still holding S4-32.',
            focus: ['pb', 'l31'],
            activeEdges: ['b-31'],
            nodeState: {
              l31: { tone: 'busy', badge: 'held by A' },
              l32: { tone: 'busy', badge: 'held by B' },
              pa: { tone: 'warn', badge: 'waiting' },
              pb: { tone: 'warn', badge: 'waiting' },
            },
            packets: [{ path: ['pb', 'l31'], label: 'lock()', tone: 'error' }],
          },
          {
            title: 'Stuck forever',
            caption: 'A waits for B, and B waits for A. Neither will ever release what it holds, because each is waiting to finish. No exception, no error message: two threads simply stop. This is a deadlock.',
            focus: ['pa', 'pb', 'l31', 'l32'],
            activeEdges: ['a-32', 'b-31'],
            nodeState: {
              pa: { tone: 'error', badge: 'deadlocked' },
              pb: { tone: 'error', badge: 'deadlocked' },
              l31: { tone: 'error', badge: 'held by A' },
              l32: { tone: 'error', badge: 'held by B' },
            },
            inspect: [{ label: 'Who waits for whom', content: 'Thread A holds S4-31, waits for S4-32 (held by B)\nThread B holds S4-32, waits for S4-31 (held by A)\n=> a cycle: A -> B -> A', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The TypeScript version freezes the same way. Both async calls take their first mutex, then each waits on a promise that only the other can settle. Both promises stay pending forever, and in a server both requests simply hang.\n\nIn 1971, Coffman, Elphick and Shoshani described four conditions that must all hold for a deadlock. They are called the **Coffman conditions**. Break any one of them, and deadlock cannot happen.',
    },
    {
      kind: 'table',
      columns: ['Condition', 'Meaning', 'In the seat example', 'How to break it'],
      rows: [
        ['Mutual exclusion', 'A resource can be held by only one thread at a time.', 'Each seat lock has one holder.', 'Hard to avoid: it is the point of a lock. Sometimes a design needs no lock at all (next lesson).'],
        ['Hold and wait', 'A thread holds one resource while waiting for another.', 'A holds S4-31 while waiting for S4-32.', 'Take all the locks you need at once, or give up what you hold if you cannot get the rest.'],
        ['No preemption', 'A resource cannot be taken away; only its holder releases it.', 'Nobody can force A to release S4-31.', 'Use `tryLock` with a timeout, and release everything if it fails.'],
        ['Circular wait', 'A cycle of threads, each waiting for the next.', 'A waits for B, B waits for A.', 'Lock ordering: everyone takes locks in the same global order.'],
      ],
    },
    {
      kind: 'text',
      text: '**Deadlock needs all four conditions. You only have to break one.**',
    },
    { kind: 'heading', text: 'Fix 1: always lock in the same order' },
    {
      kind: 'text',
      text: 'Lock ordering is the most common fix. Pick any total order for the locks, such as seat id or account number, and make every thread follow it. Here `withBoth` sorts the two ids before locking, whatever order the caller used. Both couples now reach for S4-31 first, so one gets it and the other waits holding nothing.\n\nThe method also refuses the same seat twice. Java’s reentrant lock would allow it, but the TypeScript mutex would wait for itself forever.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SeatLocks.java',
      caption: 'The fix: locks always taken in seat-id order.',
      code: `public class SeatLocks {
    private final Map<String, ReentrantLock> locks = new HashMap<>();

    public SeatLocks(List<String> seatIds) {
        for (String id : seatIds) {
            locks.put(id, new ReentrantLock());
        }
    }

    public void withBoth(String first, String second, Runnable action) {
        if (first.equals(second)) {
            throw new IllegalArgumentException("two different seats needed, got " + first + " twice");
        }
        // Always lock the smaller id first, whatever order the caller used.
        String low = first.compareTo(second) < 0 ? first : second;
        String high = low.equals(first) ? second : first;
        ReentrantLock lowLock = lockFor(low);
        ReentrantLock highLock = lockFor(high);
        lowLock.lock();
        try {
            highLock.lock();
            try {
                action.run();
            } finally {
                highLock.unlock();
            }
        } finally {
            lowLock.unlock();
        }
    }

    private ReentrantLock lockFor(String seatId) {
        ReentrantLock lock = locks.get(seatId);
        if (lock == null) {
            throw new IllegalArgumentException("unknown seat: " + seatId);
        }
        return lock;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'seatLocks.ts',
          code: `class SeatLocks {
  private readonly locks = new Map<string, Mutex>();

  constructor(seatIds: readonly string[]) {
    for (const id of seatIds) {
      this.locks.set(id, new Mutex());
    }
  }

  async withBoth(first: string, second: string, action: () => Promise<void> | void): Promise<void> {
    if (first === second) {
      throw new RangeError(\`two different seats needed, got \${first} twice\`);
    }
    // Always lock the smaller id first, whatever order the caller used.
    const [low, high] = first < second ? [first, second] : [second, first];
    const lowLock = this.lockFor(low);
    const highLock = this.lockFor(high);
    await lowLock.runExclusive(() => highLock.runExclusive(action));
  }

  private lockFor(seatId: string): Mutex {
    const lock = this.locks.get(seatId);
    if (lock === undefined) {
      throw new RangeError(\`unknown seat: \${seatId}\`);
    }
    return lock;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Only two things changed: the guard against the same seat, and the two lines that pick `low` and `high`. Now run the same two opposite calls together.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Opposite orders, no deadlock. Which thread goes first varies.',
      code: `SeatLocks locks = new SeatLocks(List.of("S4-31", "S4-32"));
Thread threadA = new Thread(
        () -> locks.withBoth("S4-31", "S4-32", () -> System.out.println("Thread A holds S4-31 and S4-32")));
Thread threadB = new Thread(
        () -> locks.withBoth("S4-32", "S4-31", () -> System.out.println("Thread B holds S4-32 and S4-31")));
threadA.start();
threadB.start();
threadA.join();
threadB.join();
System.out.println("Both finished: no deadlock");

// For example:
// Thread B holds S4-32 and S4-31
// Thread A holds S4-31 and S4-32
// Both finished: no deadlock`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const locks = new SeatLocks(['S4-31', 'S4-32']);
await Promise.all([
  locks.withBoth('S4-31', 'S4-32', () => console.log('A holds S4-31 and S4-32')),
  locks.withBoth('S4-32', 'S4-31', () => console.log('B holds S4-32 and S4-31')),
]);
console.log('Both finished: no deadlock');

// A holds S4-31 and S4-32
// B holds S4-32 and S4-31
// Both finished: no deadlock`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Both threads finished. In Java, which one goes first varies from run to run, but neither can ever hold S4-32 while waiting for S4-31, so the cycle has nowhere to start. Here is one run, step by step.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same two bookings, one lock order',
        width: 800,
        height: 400,
        nodes: [pairA, pairB, lockS31, lockS32],
        edges: [
          { id: 'a-31', from: 'pa', to: 'l31' },
          { id: 'a-32', from: 'pa', to: 'l32' },
          { id: 'b-32', from: 'pb', to: 'l32' },
          { id: 'b-31', from: 'pb', to: 'l31' },
        ],
        steps: [
          {
            title: 'Both threads sort the seats first',
            caption: 'The same two calls, with the fixed `withBoth`. Thread A’s seats are already in order. Thread B named S4-32 first, but sorting puts S4-31 first for it too. Both locks are free.',
            focus: ['pa', 'pb', 'l31', 'l32'],
            nodeState: { l31: { tone: 'ok', badge: 'free' }, l32: { tone: 'ok', badge: 'free' } },
            inspect: [{ label: 'After sorting', content: 'Thread A  low = S4-31, high = S4-32\nThread B  low = S4-31, high = S4-32', language: 'text' }],
          },
          {
            title: 'Thread A takes S4-31',
            caption: 'Thread A takes its low lock, S4-31.',
            focus: ['pa', 'l31'],
            activeEdges: ['a-31'],
            nodeState: { l31: { tone: 'busy', badge: 'held by A' }, l32: { tone: 'ok', badge: 'free' } },
            packets: [
              { path: ['pa', 'l31'], label: 'lock()' },
              { path: ['l31', 'pa'], label: 'acquired', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Thread B waits, holding nothing',
            caption: 'Thread B also reaches for S4-31 first. Thread A holds it, so Thread B waits. This time it waits with empty hands: S4-32 stays free.',
            focus: ['pb', 'l31'],
            activeEdges: ['b-31'],
            nodeState: { l31: { tone: 'busy', badge: 'held by A' }, l32: { tone: 'ok', badge: 'free' }, pb: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['pb', 'l31'], label: 'lock()' }],
          },
          {
            title: 'Thread A takes S4-32',
            caption: 'Nobody holds S4-32, so Thread A takes it straight away. No thread can hold S4-32 while it waits for S4-31, so there is nothing to form a cycle with.',
            focus: ['pa', 'l32'],
            activeEdges: ['a-32'],
            nodeState: { l31: { tone: 'busy', badge: 'held by A' }, l32: { tone: 'busy', badge: 'held by A' }, pb: { tone: 'warn', badge: 'waiting' } },
            packets: [
              { path: ['pa', 'l32'], label: 'lock()' },
              { path: ['l32', 'pa'], label: 'acquired', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Thread A books both seats',
            caption: 'Holding both locks, Thread A runs its action: S4-31 and S4-32 go to Meera and Kabir, side by side.',
            focus: ['pa', 'l31', 'l32'],
            nodeState: { pa: { tone: 'busy', badge: 'booking' }, l31: { tone: 'busy', badge: 'held by A' }, l32: { tone: 'busy', badge: 'held by A' }, pb: { tone: 'warn', badge: 'waiting' } },
          },
          {
            title: 'Thread A releases both locks',
            caption: 'The inner `finally` unlocks S4-32, then the outer one unlocks S4-31. Thread B was waiting for S4-31, so it wakes up.',
            focus: ['pa', 'l31', 'l32', 'pb'],
            activeEdges: ['a-31', 'a-32'],
            nodeState: { pa: { tone: 'ok', badge: 'done' }, l31: { tone: 'ok', badge: 'free' }, l32: { tone: 'ok', badge: 'free' }, pb: { tone: 'warn', badge: 'waking up' } },
            packets: [
              { path: ['pa', 'l32'], label: 'unlock()', tone: 'data' },
              { path: ['pa', 'l31'], label: 'unlock()', tone: 'data', delay: 0.6 },
            ],
          },
          {
            title: 'Thread B takes S4-31',
            caption: 'Thread B’s `lock()` on S4-31 returns at last.',
            focus: ['pb', 'l31'],
            activeEdges: ['b-31'],
            nodeState: { pa: { tone: 'ok', badge: 'done' }, l31: { tone: 'busy', badge: 'held by B' }, l32: { tone: 'ok', badge: 'free' } },
            packets: [{ path: ['l31', 'pb'], label: 'acquired', tone: 'response' }],
          },
          {
            title: 'Thread B takes S4-32',
            caption: 'Then it takes S4-32. Holding both, it finds the two seats already booked, so Priya and Rohan are told to pick others.',
            focus: ['pb', 'l32'],
            activeEdges: ['b-32'],
            nodeState: { pa: { tone: 'ok', badge: 'done' }, l31: { tone: 'busy', badge: 'held by B' }, l32: { tone: 'busy', badge: 'held by B' } },
            packets: [
              { path: ['pb', 'l32'], label: 'lock()' },
              { path: ['l32', 'pb'], label: 'acquired', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Both finished: no deadlock',
            caption: 'Thread B releases both locks and finishes. Every thread climbed the same ladder in the same direction, so nobody could hold a higher rung while waiting for a lower one.',
            focus: ['pa', 'pb', 'l31', 'l32'],
            activeEdges: ['b-31', 'b-32'],
            nodeState: { pa: { tone: 'ok', badge: 'done' }, pb: { tone: 'ok', badge: 'done' }, l31: { tone: 'ok', badge: 'free' }, l32: { tone: 'ok', badge: 'free' } },
            packets: [
              { path: ['pb', 'l32'], label: 'unlock()', tone: 'data' },
              { path: ['pb', 'l31'], label: 'unlock()', tone: 'data', delay: 0.6 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Same order for everyone, and deadlock cannot form.**',
    },
    { kind: 'heading', text: 'Fix 2: give up after a timeout' },
    {
      kind: 'text',
      text: 'Sometimes you cannot control the order, for example when the second lock is only known after taking the first. Then break “no preemption” yourself: wait for each lock only for a limited time, and if you cannot get it, release what you hold and report failure. `ReentrantLock.tryLock(timeout, unit)` waits up to the given time and returns `false` if the lock is still taken.\n\nThis block is Java only. The TypeScript `Mutex` above has no timeout, and adding one would take more code than it teaches. The class below shows only the constructor and the new method.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SeatLocks.java',
      caption: 'Wait for each lock at most timeoutMillis. On failure, release everything and return false.',
      code: `import java.util.concurrent.TimeUnit;

public class SeatLocks {
    private final Map<String, ReentrantLock> locks = new HashMap<>();

    public SeatLocks(List<String> seatIds) {
        for (String id : seatIds) {
            locks.put(id, new ReentrantLock());
        }
    }

    public boolean tryWithBoth(String first, String second, long timeoutMillis, Runnable action)
            throws InterruptedException {
        ReentrantLock firstLock = locks.get(first);
        ReentrantLock secondLock = locks.get(second);
        if (!firstLock.tryLock(timeoutMillis, TimeUnit.MILLISECONDS)) {
            return false;                 // holds nothing, nothing to release
        }
        try {
            if (!secondLock.tryLock(timeoutMillis, TimeUnit.MILLISECONDS)) {
                return false;             // the finally below releases firstLock
            }
            try {
                action.run();
                return true;
            } finally {
                secondLock.unlock();
            }
        } finally {
            firstLock.unlock();
        }
    }
}`,
    },
    {
      kind: 'text',
      text: 'Read the two `return false` lines. The first runs while holding nothing. The second runs while holding the first lock, and the outer `finally` releases it on the way out, so a failed attempt never keeps a key.\n\nThe caller then waits a little and tries again. That wait should be random. If both threads give up and retry on the same schedule, they can collide again and again forever. Here is the opposite-order booking once more, this time with a 100 ms limit on every wait.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Giving up after a timeout',
        width: 800,
        height: 400,
        nodes: [pairA, pairB, lockS31, lockS32],
        edges: [
          { id: 'a-31', from: 'pa', to: 'l31' },
          { id: 'a-32', from: 'pa', to: 'l32' },
          { id: 'b-32', from: 'pb', to: 'l32' },
          { id: 'b-31', from: 'pb', to: 'l31' },
        ],
        steps: [
          {
            title: 'Opposite order, with a time limit',
            caption: 'Both threads call `tryWithBoth` and still name the seats in opposite order. The difference: each wait for a lock lasts at most 100 ms.',
            focus: ['pa', 'pb', 'l31', 'l32'],
            nodeState: { l31: { tone: 'ok', badge: 'free' }, l32: { tone: 'ok', badge: 'free' } },
            inspect: [{ label: 'The two calls', content: 'Thread A  tryWithBoth("S4-31", "S4-32", 100, ...)\nThread B  tryWithBoth("S4-32", "S4-31", 100, ...)', language: 'text' }],
          },
          {
            title: 'Each takes its first lock',
            caption: 'At the same moment, Thread A gets S4-31 and Thread B gets S4-32. Both locks were free, so both `tryLock` calls return `true` at once.',
            focus: ['pa', 'pb', 'l31', 'l32'],
            activeEdges: ['a-31', 'b-32'],
            nodeState: { l31: { tone: 'busy', badge: 'held by A' }, l32: { tone: 'busy', badge: 'held by B' } },
            packets: [
              { path: ['pa', 'l31'], label: 'tryLock()' },
              { path: ['pb', 'l32'], label: 'tryLock()' },
              { path: ['l31', 'pa'], label: 'true', tone: 'response', delay: 1 },
              { path: ['l32', 'pb'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Both wait, but only for 100 ms',
            caption: 'Each thread asks for its second lock and finds it taken. Without a limit, this is the deadlock again. Now each wait has a deadline, and Thread A started waiting a moment earlier.',
            focus: ['pa', 'pb', 'l31', 'l32'],
            activeEdges: ['a-32', 'b-31'],
            nodeState: { pa: { tone: 'warn', badge: 'waits 100 ms' }, pb: { tone: 'warn', badge: 'waits 100 ms' }, l31: { tone: 'busy', badge: 'held by A' }, l32: { tone: 'busy', badge: 'held by B' } },
            packets: [
              { path: ['pa', 'l32'], label: 'tryLock(100 ms)' },
              { path: ['pb', 'l31'], label: 'tryLock(100 ms)', delay: 0.3 },
            ],
          },
          {
            title: 'Thread A gives up',
            caption: 'Thread A’s 100 ms run out first, and its `tryLock` on S4-32 returns `false`. Its second `return false` runs while it still holds S4-31.',
            focus: ['pa', 'l32'],
            activeEdges: ['a-32'],
            nodeState: { pa: { tone: 'error', badge: 'timed out' }, pb: { tone: 'warn', badge: 'waits 100 ms' }, l31: { tone: 'busy', badge: 'held by A' }, l32: { tone: 'busy', badge: 'held by B' } },
            packets: [{ path: ['l32', 'pa'], label: 'false', tone: 'error' }],
          },
          {
            title: 'The finally lets go of S4-31',
            caption: 'On the way out, the outer `finally` unlocks S4-31. Thread A now holds nothing, and `tryWithBoth` returns `false` to its caller. Breaking “no preemption” by hand has broken the cycle.',
            focus: ['pa', 'l31'],
            activeEdges: ['a-31'],
            nodeState: { pa: { tone: 'warn', badge: 'gave up' }, pb: { tone: 'warn', badge: 'waits 100 ms' }, l31: { tone: 'ok', badge: 'free' }, l32: { tone: 'busy', badge: 'held by B' } },
            packets: [{ path: ['pa', 'l31'], label: 'unlock()', tone: 'data' }],
          },
          {
            title: 'Thread B gets S4-31 in time',
            caption: 'Thread B was still inside its 100 ms, so its `tryLock` on S4-31 now returns `true`. Holding both locks, Thread B books the two seats for Priya and Rohan.',
            focus: ['pb', 'l31'],
            activeEdges: ['b-31'],
            nodeState: { pa: { tone: 'warn', badge: 'gave up' }, pb: { tone: 'busy', badge: 'booking' }, l31: { tone: 'busy', badge: 'held by B' }, l32: { tone: 'busy', badge: 'held by B' } },
            packets: [{ path: ['l31', 'pb'], label: 'true', tone: 'response' }],
          },
          {
            title: 'Thread B releases both',
            caption: 'Thread B’s two `finally` blocks unlock S4-31, then S4-32, and its `tryWithBoth` returns `true`.',
            focus: ['pb', 'l31', 'l32'],
            activeEdges: ['b-31', 'b-32'],
            nodeState: { pa: { tone: 'warn', badge: 'gave up' }, pb: { tone: 'ok', badge: 'done' }, l31: { tone: 'ok', badge: 'free' }, l32: { tone: 'ok', badge: 'free' } },
            packets: [
              { path: ['pb', 'l31'], label: 'unlock()', tone: 'data' },
              { path: ['pb', 'l32'], label: 'unlock()', tone: 'data', delay: 0.6 },
            ],
          },
          {
            title: 'Thread A tries again, later',
            caption: 'Thread A’s caller waits a random few milliseconds and calls `tryWithBoth` again. Both locks are free, so it gets them, finds the seats taken and tells Meera and Kabir. Nobody waited forever.',
            focus: ['pa', 'l31', 'l32'],
            activeEdges: ['a-31', 'a-32'],
            nodeState: { pa: { tone: 'ok', badge: 'retry worked' }, pb: { tone: 'ok', badge: 'done' }, l31: { tone: 'busy', badge: 'held by A' }, l32: { tone: 'busy', badge: 'held by A' } },
            packets: [
              { path: ['pa', 'l31'], label: 'tryLock()' },
              { path: ['l31', 'pa'], label: 'true', tone: 'response', delay: 1 },
              { path: ['pa', 'l32'], label: 'tryLock()', delay: 2 },
              { path: ['l32', 'pa'], label: 'true', tone: 'response', delay: 3 },
            ],
          },
        ],
      },
    },
    {
      kind: 'list',
      items: [
        '**Livelock**: threads are not blocked, but they keep reacting to each other and none makes progress, like two people in a corridor who keep stepping aside the same way. Random retry delays fix it.',
        '**Starvation**: one thread waits for a very long time, or forever, because others keep getting the lock first. A fair lock, `new ReentrantLock(true)`, favors the thread that has waited longest. Its documentation warns that fair locks can be much slower under heavy use.',
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Finding a deadlock in a running Java program',
      text: 'A deadlocked program does not crash, so it can be hard to spot. Run `jstack <pid>` (a tool that comes with the JDK) against the process. It prints every thread’s stack, and it also looks for deadlocks. When it finds one, it prints “Found one Java-level deadlock”, then names each thread, the lock it is waiting for, and the thread that holds that lock. It finds `ReentrantLock` deadlocks as well as `synchronized` ones.',
    },
    {
      kind: 'think',
      question: 'Thread A locks S4-31 then S4-32. Thread B does the same. Thread C locks S4-32 then S4-33, and Thread D locks S4-33 then S4-31. Can these four deadlock?',
      answer: 'Yes, through C and D. A and B use the same order, so they cannot deadlock with each other. But C takes S4-32 before S4-33, D takes S4-33 before S4-31, and A takes S4-31 before S4-32. That makes a possible cycle: A holds S4-31 and wants S4-32, C holds S4-32 and wants S4-33, D holds S4-33 and wants S4-31. One rule must apply to every thread. With the smaller-id-first rule, D would take S4-31 before S4-33, and the cycle disappears.',
    },
    {
      kind: 'think',
      question: 'Why not avoid deadlock with one big lock for the whole train, instead of one per seat?',
      answer: 'It does prevent deadlock: with a single lock there can be no cycle. The cost is that every booking on the train now waits for every other booking, even for seats in different coaches. At 10 am, thousands of people would queue for one key. For a small system that is fine, and it is a real option to consider first. Finer-grained locks let more bookings run at once, at the price of the ordering discipline shown here.',
    },
  ],
  takeaways: [
    'A **critical section** must run in one thread at a time. A lock gives that mutual exclusion, and taking the same lock also makes the previous holder’s writes visible.',
    '`synchronized` takes an object’s built-in lock and releases it automatically. Java locks are reentrant, so a thread can take a lock it already holds.',
    'With `ReentrantLock`, always call `unlock()` in a `finally` block. Use it when you need `tryLock`, timeouts, interruption or fairness.',
    'A **semaphore** allows up to N threads at once, for example three calls to a payment provider. It has no owner, so pair `acquire` and `release` carefully.',
    'Deadlock needs all four Coffman conditions: mutual exclusion, hold and wait, no preemption, circular wait. Taking locks in one global order breaks the cycle.',
    'TypeScript code needs a lock only around critical sections that contain an `await`; an async mutex built from promises does the job.',
  ],
  explainIt:
    'A lock gives mutual exclusion: only one thread at a time runs the critical section, such as checking that a seat is free and booking it. In Java I use `synchronized` for simple cases and `ReentrantLock` when I need `tryLock` or a timeout, always with `unlock()` in a `finally` block. Both make writes visible to the next holder, so readers lock too. To allow N users of something at once, such as three calls to a payment provider, I use a `Semaphore`. Holding two locks risks deadlock, which needs all four Coffman conditions. I prevent it with a global lock order, such as by seat id, or with `tryLock`, a timeout and a random retry delay. In TypeScript I need a lock only when a critical section contains an `await`.',
  references: [
    {
      title: 'Intrinsic Locks and Synchronization',
      url: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/locksync.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'How `synchronized` methods and blocks use an object’s built-in lock, and what reentrant synchronization means.',
    },
    {
      title: 'ReentrantLock (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html',
      source: 'Java SE 21 API documentation',
      note: 'The recommended lock-try-finally shape, `tryLock` with and without a timeout, and fairness.',
    },
    {
      title: 'Semaphore (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Semaphore.html',
      source: 'Java SE 21 API documentation',
      note: 'Permits, fairness, and how a binary semaphore differs from a lock.',
    },
    {
      title: 'Deadlock',
      url: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/deadlock.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'A tiny program in which two synchronized objects deadlock. Run it, then find the deadlock with `jstack`.',
    },
    {
      title: 'Diagnostic Tools',
      url: 'https://docs.oracle.com/en/java/javase/21/troubleshoot/diagnostic-tools.html',
      source: 'Java Platform, Standard Edition Troubleshooting Guide (Oracle)',
      note: 'The JDK’s troubleshooting tools, including `jstack`, which prints thread stacks and also performs deadlock detection.',
    },
  ],
});
