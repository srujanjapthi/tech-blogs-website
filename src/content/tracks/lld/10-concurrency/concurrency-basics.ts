import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: threads inside one process ---------- */

const mainThread: DiagramNode = {
  id: 'main',
  label: 'main thread',
  kind: 'object',
  x: 120,
  y: 220,
  w: 150,
  info: 'The thread your program starts with. It runs the `main` method and can start more threads, the way a manager opens more booking windows.',
};

const threadA1: DiagramNode = {
  id: 'ta',
  label: 'Thread A',
  kind: 'object',
  x: 330,
  y: 120,
  hidden: true,
  info: 'A second thread, started by `main` to serve customer A. It has its own stack for local variables, but it shares the heap (all objects) with every other thread.',
};

const threadB1: DiagramNode = {
  id: 'tb',
  label: 'Thread B',
  kind: 'object',
  x: 330,
  y: 320,
  hidden: true,
  info: 'A third thread, serving customer B. It runs at the same time as Thread A, or takes turns with it, as the scheduler decides.',
};

const seatObj1: DiagramNode = {
  id: 'seat',
  label: 'seat: Seat',
  kind: 'object',
  x: 545,
  y: 220,
  w: 150,
  hidden: true,
  info: 'One `Seat` object on the heap: seat 32 in coach S4. Any thread that has a reference to it can read it and change it. That is shared mutable state.',
};

const scheduler: DiagramNode = {
  id: 'sched',
  label: 'Scheduler',
  kind: 'clock',
  x: 728,
  y: 120,
  w: 124,
  hidden: true,
  info: 'The operating system’s thread scheduler. It decides which thread runs on which processor core, and for how long. Your code does not control it.',
};

/* ---------- Diagram 2: the last seat, booked twice ---------- */

const threadA2: DiagramNode = {
  id: 'ta',
  label: 'Thread A',
  kind: 'object',
  x: 140,
  y: 110,
  info: 'The thread serving customer A, Asha. It runs `seat.book("A")`.',
};

const threadB2: DiagramNode = {
  id: 'tb',
  label: 'Thread B',
  kind: 'object',
  x: 140,
  y: 310,
  info: 'The thread serving customer B, Ravi. It runs `seat.book("B")` on the same `Seat` object.',
};

const seatObj2: DiagramNode = {
  id: 'seat',
  label: 'seat: Seat',
  kind: 'object',
  x: 600,
  y: 210,
  w: 160,
  info: 'Seat S4-32, the last free seat on the train. Its field `bookedBy` is `null` while the seat is free.',
};

/* ---------- Diagram 3: the same race, with a lock ---------- */

const threadA3: DiagramNode = {
  id: 'ta',
  label: 'Thread A',
  kind: 'object',
  x: 140,
  y: 90,
  info: 'The thread serving Asha. It runs the fixed `seat.book("A")`, which takes the seat’s lock first.',
};

const threadB3: DiagramNode = {
  id: 'tb',
  label: 'Thread B',
  kind: 'object',
  x: 140,
  y: 330,
  info: 'The thread serving Ravi. It runs the same fixed `seat.book("B")` a moment later.',
};

const seatLock: DiagramNode = {
  id: 'lock',
  label: 'seat.lock',
  sublabel: 'ReentrantLock',
  kind: 'object',
  x: 140,
  y: 210,
  w: 150,
  info: 'The seat’s private `ReentrantLock`: the one pen at the reservation office. Only one thread can hold it. A thread that calls `lock()` while another holds it waits until the holder calls `unlock()`.',
};

const seatObj3: DiagramNode = {
  id: 'seat',
  label: 'seat: Seat',
  kind: 'object',
  x: 600,
  y: 210,
  w: 160,
  info: 'Seat S4-32 with the fixed `book` method: take the lock, check `bookedBy`, write it if the seat is free, and unlock in `finally`.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is 9:59 on a Tuesday morning. Asha has the train booking page open in Pune, her thumb over the Book button. Her sister’s wedding is in Chennai on Saturday, and booking for that train opens at 10:00. In Kochi, Ravi is doing exactly the same thing. So are thousands of other people.\n\nAt 10:00 the booking opens. Seconds later, one seat is left: seat 32 in coach S4. Asha and Ravi tap Book within the same few milliseconds. Both phones buzz with the same message: “Booking confirmed, S4-32.” On Saturday morning, two people will walk up to one seat.\n\nNothing crashed. No test failed. The booking code is short and looks correct, and on most days it is. This lesson slows that one moment down until you can see exactly where it breaks, and why bugs like this are so hard to catch.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Two counters, one seat chart',
      text: 'Picture a railway reservation office from before computers. Two clerks sit at windows 1 and 2. On the table between them lies one paper chart, with a box for every seat. Asha is at window 1, Ravi at window 2, and both ask for the last seat.\n\nBoth clerks glance at the chart. The box for seat 32 is empty. Both say “Yes, it’s yours” and start taking money and counting change. Clerk 2 finishes first and writes “Ravi” in the box. Clerk 1 comes back and writes “Asha” right over it. Two receipts, one seat. Each clerk followed a sensible rule. The chart simply changed between the glance and the pen.',
    },
    {
      kind: 'table',
      caption: 'Every part of the reservation office has a partner in code.',
      columns: ['At the reservation office', 'In a program'],
      rows: [
        ['A clerk', 'A **thread**: one sequence of steps being carried out'],
        ['The paper seat chart on the table', 'A shared object on the heap, such as `seat`'],
        ['Glancing at the box for seat 32', 'The **check**: `seat.isFree()`'],
        ['Taking money and counting change', 'Slow work between the check and the write'],
        ['Writing a name in the box', 'The **act**: `bookedBy = customer`'],
        ['Two clerks working at the same moment', '**Parallelism**: two processor cores'],
        ['One clerk hurrying between both windows', '**Concurrency** on one core: threads take turns'],
        ['One pen that a clerk must hold to touch the chart', 'A **lock**, the fix at the end of this lesson'],
      ],
    },
    {
      kind: 'text',
      text: 'Neither clerk did anything wrong. **The bug lives in the gap between looking and writing.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Thread', meaning: 'One sequence of steps running inside a program, like one clerk. A program can run many threads, and they all share its objects.' },
        { term: 'Concurrency', meaning: 'Several tasks in progress during the same stretch of time. They may take turns on one processor core.' },
        { term: 'Parallelism', meaning: 'Several tasks running at the very same instant, on different processor cores.' },
        { term: 'Shared mutable state', meaning: 'Data that more than one thread can reach and that can change, like the seat chart. Every race condition needs it.' },
        { term: 'Interleaving', meaning: 'The order in which the steps of different threads happen to run, mixed together.' },
        { term: 'Race condition', meaning: 'A bug where the result depends on the interleaving. Some orders give the right answer and some do not.' },
      ],
    },
    { kind: 'heading', text: 'Concurrency and parallelism' },
    {
      kind: 'text',
      text: 'A processor core runs one stream of instructions at a time. A laptop has a handful of cores, and a big server may have dozens. Yet a program with more threads than cores still makes progress on all of them. The operating system switches each core from thread to thread many times a second, like one clerk hurrying between two windows.\n\nSo there are two different ideas here. **Concurrency** is about structure: several tasks are in progress at once, and their steps can mix. **Parallelism** is about running: steps happen at the very same instant on different cores. Two clerks at two windows is parallelism. One clerk serving both windows in turns is concurrency without parallelism.\n\nEvery bug in this lesson needs only concurrency, so taking cores away does not cure it. **One core is enough to sell one seat twice.**',
    },
    {
      kind: 'text',
      text: 'Before the bug, one more picture. Threads inside one program share memory, but not all of it. Each thread has its own **stack**: the local variables and parameters of the methods it is running, like a clerk’s private scratch pad. Objects live on the **heap**, which every thread can reach, like the chart on the table. Here is how a program goes from one thread to three.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Threads inside one Java program',
        width: 800,
        height: 400,
        groups: [{ id: 'proc', label: 'One Java program (one process)', x: 30, y: 40, w: 630, h: 340 }],
        nodes: [mainThread, threadA1, threadB1, seatObj1, scheduler],
        edges: [
          { id: 'm-s', from: 'main', to: 'seat', hidden: true },
          { id: 'm-a', from: 'main', to: 'ta', hidden: true },
          { id: 'm-b', from: 'main', to: 'tb', hidden: true },
          { id: 'a-s', from: 'ta', to: 'seat', hidden: true },
          { id: 'b-s', from: 'tb', to: 'seat', hidden: true },
        ],
        steps: [
          {
            title: 'One thread to start with',
            caption: 'From your code’s point of view, a Java program starts with one thread, `main`, which runs the `main` method from top to bottom. The JVM also runs a few helper threads of its own, for jobs like garbage collection.',
            focus: ['main'],
            nodeState: { main: { tone: 'busy', badge: 'running' } },
          },
          {
            title: 'main creates the seat',
            caption: '`main` creates a `Seat` object for seat 32 in coach S4. The object lives on the heap. The variable `seat` that points to it lives on `main`’s stack.',
            show: ['seat', 'm-s'],
            focus: ['main', 'seat'],
            activeEdges: ['m-s'],
            packets: [{ path: ['main', 'seat'], label: 'new Seat("S4-32")', tone: 'data' }],
            inspect: [{ label: 'Heap', content: 'seat S4-32\n  bookedBy = null', language: 'text' }],
          },
          {
            title: 'main starts Thread A',
            caption: '`main` creates a `Thread` for customer A and calls `start()`. A new thread begins running, and `start()` returns at once, so `main` carries on too. A second clerk has sat down at a new window.',
            show: ['ta', 'm-a'],
            focus: ['main', 'ta'],
            activeEdges: ['m-a'],
            packets: [{ path: ['main', 'ta'], label: 'start()' }],
          },
          {
            title: 'main starts Thread B',
            caption: 'A thread for customer B starts the same way. There are now three threads in one program.',
            show: ['tb', 'm-b'],
            focus: ['main', 'tb'],
            activeEdges: ['m-b'],
            packets: [{ path: ['main', 'tb'], label: 'start()' }],
          },
          {
            title: 'Own stacks, shared heap',
            caption: 'Each thread has its own stack, so its local variables are private to it. But both threads were given a reference to the same `Seat` object on the heap: one chart, two clerks.',
            show: ['a-s', 'b-s'],
            focus: ['ta', 'tb', 'seat'],
            activeEdges: ['a-s', 'b-s'],
            inspect: [
              { label: 'Thread A stack', content: 'customer = "A"\nseat     -> seat S4-32', language: 'text' },
              { label: 'Thread B stack', content: 'customer = "B"\nseat     -> seat S4-32', language: 'text' },
              { label: 'Heap (shared)', content: 'seat S4-32\n  bookedBy = null', language: 'text' },
            ],
          },
          {
            title: 'Parallel: two cores, same instant',
            caption: 'On a machine with two free cores, both threads can call `isFree()` on the seat at the very same instant. That is parallelism: two clerks glancing at the chart together.',
            focus: ['ta', 'tb', 'seat'],
            activeEdges: ['a-s', 'b-s'],
            nodeState: { ta: { tone: 'busy', badge: 'core 1' }, tb: { tone: 'busy', badge: 'core 2' } },
            packets: [
              { path: ['ta', 'seat'], label: 'isFree()' },
              { path: ['tb', 'seat'], label: 'isFree()' },
              { path: ['seat', 'ta'], label: 'true', tone: 'response', delay: 1 },
              { path: ['seat', 'tb'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Concurrent: taking turns on one core',
            caption: 'With one core, the scheduler runs a thread for a short slice, pauses it, and runs the other. Here Thread A gets the core first, and Thread B waits its turn.',
            show: ['sched'],
            focus: ['sched', 'ta', 'tb'],
            nodeState: { ta: { tone: 'busy', badge: 'running' }, tb: { tone: 'warn', badge: 'paused' } },
          },
          {
            title: 'The scheduler switches',
            caption: 'A few milliseconds later the scheduler pauses Thread A, perhaps between two lines of the same method, and runs Thread B. Thread A gets no warning. The steps of the two threads still mix, so the same bugs can happen on one core.',
            focus: ['sched', 'ta', 'tb'],
            nodeState: { ta: { tone: 'warn', badge: 'paused' }, tb: { tone: 'busy', badge: 'running' } },
          },
          {
            title: 'main waits with join()',
            caption: '`main` calls `join()` on each thread. `join()` waits until that thread has finished, so `main` can safely print the result afterward.',
            focus: ['main', 'ta', 'tb'],
            activeEdges: ['m-a', 'm-b'],
            nodeState: { main: { tone: 'warn', badge: 'waiting' }, ta: { tone: 'busy', badge: 'running' }, tb: { tone: 'busy', badge: 'running' } },
          },
          {
            title: 'Both threads finish',
            caption: 'Each thread ends when its task returns, and each `join()` returns with it. `main` prints “Both threads have finished”. All three threads shared one `Seat` the whole time, and that sharing is where the next bug lives.',
            focus: ['main', 'ta', 'tb', 'seat'],
            activeEdges: ['m-a', 'm-b'],
            nodeState: { main: { tone: 'busy', badge: 'running' }, ta: { tone: 'ok', badge: 'finished' }, tb: { tone: 'ok', badge: 'finished' } },
            packets: [
              { path: ['ta', 'main'], label: 'finished', tone: 'response' },
              { path: ['tb', 'main'], label: 'finished', tone: 'response', delay: 0.6 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Private scratch pads, one shared chart. **Local variables are safe; shared objects are where the trouble starts.**\n\nHere is the code for starting threads. `Runnable` is a Java interface with one method, `run()`, and the lambda below is its body. A `Thread` runs a `Runnable` on a brand-new thread once you call `start()`.\n\nThis block has no TypeScript tab. JavaScript runs your code on a single thread, so there is no direct equivalent of `new Thread(...)`. The JavaScript section near the end shows what it has instead.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Starting two threads and waiting for them. The order of the first three lines varies from run to run.',
      code: `Runnable task = () -> System.out.println("Hello from " + Thread.currentThread().getName());

Thread threadA = new Thread(task, "Thread A");
Thread threadB = new Thread(task, "Thread B");
threadA.start();  // runs task on a new thread and returns at once
threadB.start();
System.out.println("Hello from " + Thread.currentThread().getName());

threadA.join();   // waits until Thread A has finished
threadB.join();
System.out.println("Both threads have finished");

// For example:
// Hello from main
// Hello from Thread B
// Hello from Thread A
// Both threads have finished`,
    },
    {
      kind: 'text',
      text: '**What just happened.** `main` started two threads and then printed its own hello. The output is labelled “For example” on purpose. The scheduler decides when each thread runs, so the three “Hello” lines can come out in any order, and the order changes from run to run. Only the last line is fixed, because `join()` makes `main` wait until both threads have finished.\n\nReal programs rarely create threads one at a time like this. They hand tasks to an `ExecutorService`, a pool of threads that get reused, which you will meet in [Concurrency patterns](lesson:concurrency-patterns). The rules in this lesson apply to every thread, however it was started.',
    },
    { kind: 'heading', text: 'Race 1: check, then act' },
    {
      kind: 'text',
      text: 'Back to seat 32. Here is the `Seat` class on the booking server. Its `book` method does what clerk 1 did: it looks first, then writes. This shape has a name, **check-then-act**: check a condition (is the seat free?), then act on the answer (book it). Between the check and the write sits some slow work, such as charging Asha’s card.\n\nTo make the race show up every time you run the demo, that slow work is a short pause. Without the pause the race is still there. It just shows up rarely, which in a real system is worse, because nobody can reproduce it.\n\nOne Java detail: `Thread.sleep` can throw `InterruptedException`. That happens when another thread asks this one to stop waiting. The usual response is to set the thread’s “interrupted” flag again and return. The TypeScript tab adds a small `sleep` helper next to the class.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Seat.java',
      caption: 'A seat that books itself with check-then-act. Correct on one thread, wrong on two.',
      code: `public class Seat {
    private final String id;
    private String bookedBy;  // null while the seat is free

    public Seat(String id) {
        this.id = id;
    }

    public String getId() {
        return id;
    }

    public String getBookedBy() {
        return bookedBy;
    }

    public boolean isFree() {
        return bookedBy == null;
    }

    public boolean book(String customer) {
        boolean free = isFree();      // 1. check (read)
        if (free) {                   // 2. decide
            slowWork();               //    charge the card, say
            bookedBy = customer;      // 3. act (write)
        }
        return free;
    }

    private static void slowWork() {
        try {
            Thread.sleep(50);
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
  private bookedBy: string | null = null; // null while the seat is free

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

  async book(customer: string): Promise<boolean> {
    const free = this.isFree(); // 1. check (read)
    if (free) {                 // 2. decide
      await sleep(50);          //    charge the card, say
      this.bookedBy = customer; // 3. act (write)
    }
    return free;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Read `book` slowly. Step 1 copies the answer into a local variable, `free`: the clerk’s glance. Step 2 decides using that copy. Step 3 writes the name. Nothing stops another thread from running between step 1 and step 3. On one thread this class is perfectly correct. On two, it is not.\n\nNow two threads book the same seat. Each prints what its customer was told, and `main` prints who the seat finally belongs to.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Two customers, one seat. Run it a few times: the order of the lines and the final owner change.',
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
// Thread B: customer B booked seat S4-32
// Thread A: customer A booked seat S4-32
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
// Customer B booked seat S4-32
// Seat S4-32 belongs to B`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Both customers were told “booked”. We ran the Java version ten times on one machine, and all ten runs double-booked the seat. It ended up with A four times and with B six times. Which line prints first, and who keeps the seat, depends on how the scheduler happened to run the threads. The double booking itself shows up almost every time, because the pause leaves a wide gap between the check and the write.\n\nThe TypeScript tab gives the same wrong answer with no threads at all, and the same output on every run. The JavaScript section explains why. First, let’s slow the Java version right down.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two threads book the last seat',
        width: 800,
        height: 400,
        nodes: [threadA2, threadB2, seatObj2],
        edges: [
          { id: 'a-s', from: 'ta', to: 'seat' },
          { id: 'b-s', from: 'tb', to: 'seat' },
        ],
        steps: [
          {
            title: 'One free seat, two threads',
            caption: 'It is 10:00 am. Seat S4-32 is free, and this first `Seat` has no lock at all. Thread A is about to run `seat.book("A")` for Asha, and Thread B is about to run `seat.book("B")` for Ravi.',
            focus: ['ta', 'tb', 'seat'],
            nodeState: { seat: { tone: 'ok', badge: 'free' } },
            inspect: [{ label: 'seat (shared)', content: 'bookedBy = null', language: 'text' }],
          },
          {
            title: 'Thread A checks',
            caption: 'Thread A runs step 1, `boolean free = isFree();`. The seat is free, so Thread A’s own local variable `free` is now `true`. Clerk 1 has glanced at the chart.',
            focus: ['ta', 'seat'],
            activeEdges: ['a-s'],
            nodeState: { seat: { tone: 'ok', badge: 'free' } },
            packets: [
              { path: ['ta', 'seat'], label: 'isFree()' },
              { path: ['seat', 'ta'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Thread A locals', content: 'free = true', language: 'text' },
              { label: 'seat (shared)', content: 'bookedBy = null', language: 'text' },
            ],
          },
          {
            title: 'Thread A decides, then slows down',
            caption: 'Thread A runs step 2, `if (free)`. Its copy says true, so it goes inside the `if` and starts charging the card. It has not written anything yet.',
            focus: ['ta'],
            nodeState: { ta: { tone: 'busy', badge: 'charging card' }, seat: { tone: 'ok', badge: 'free' } },
            inspect: [{ label: 'Thread A locals', content: 'free = true   (inside the if)', language: 'text' }],
          },
          {
            title: 'Thread B checks',
            caption: 'Meanwhile Thread B runs step 1. Nobody has written `bookedBy` yet, so Thread B also reads `true`. Two threads now hold a copy that says “free”.',
            focus: ['tb', 'seat'],
            activeEdges: ['b-s'],
            nodeState: { ta: { tone: 'busy', badge: 'charging card' }, seat: { tone: 'ok', badge: 'free' } },
            packets: [
              { path: ['tb', 'seat'], label: 'isFree()' },
              { path: ['seat', 'tb'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Thread A locals', content: 'free = true', language: 'text' },
              { label: 'Thread B locals', content: 'free = true', language: 'text' },
              { label: 'seat (shared)', content: 'bookedBy = null', language: 'text' },
            ],
          },
          {
            title: 'Thread B decides',
            caption: 'Thread B runs step 2. Its copy also says true, so it goes inside the `if` too. Each thread is acting on what it saw, not on what is true now.',
            focus: ['tb'],
            nodeState: { ta: { tone: 'busy', badge: 'charging card' }, tb: { tone: 'busy', badge: 'charging card' }, seat: { tone: 'ok', badge: 'free' } },
          },
          {
            title: 'Thread B writes',
            caption: 'Thread B finishes charging first and runs step 3, `bookedBy = "B"`. Ravi’s phone buzzes: booking confirmed.',
            focus: ['tb', 'seat'],
            activeEdges: ['b-s'],
            nodeState: { tb: { tone: 'ok', badge: 'told: booked' }, ta: { tone: 'busy', badge: 'charging card' }, seat: { tone: 'ok', badge: 'bookedBy = B' } },
            packets: [{ path: ['tb', 'seat'], label: 'bookedBy = "B"', tone: 'data' }],
            inspect: [{ label: 'seat (shared)', content: 'bookedBy = "B"', language: 'text' }],
          },
          {
            title: 'Thread A writes over it',
            caption: 'Thread A finishes and runs step 3, `bookedBy = "A"`. It does not look again, so it replaces Ravi’s booking without noticing. B’s write is lost, like a name written over on the chart.',
            focus: ['ta', 'seat'],
            activeEdges: ['a-s'],
            nodeState: { seat: { tone: 'error', badge: 'overwritten' }, ta: { tone: 'ok', badge: 'told: booked' }, tb: { tone: 'ok', badge: 'told: booked' } },
            packets: [{ path: ['ta', 'seat'], label: 'bookedBy = "A"', tone: 'error' }],
            inspect: [{ label: 'seat (shared)', content: 'bookedBy = "A"   (was "B")', language: 'text' }],
          },
          {
            title: 'Two confirmations, one seat',
            caption: 'Both methods return `true`, so both customers hold a confirmation. On Saturday, Ravi will find Asha sitting in seat 32.',
            focus: ['ta', 'tb', 'seat'],
            nodeState: {
              ta: { tone: 'error', badge: 'told: booked' },
              tb: { tone: 'error', badge: 'told: booked' },
              seat: { tone: 'error', badge: 'bookedBy = A' },
            },
          },
          {
            title: 'What went wrong',
            caption: 'The check and the write were separate steps. In the gap between them, another thread changed the seat.',
            focus: ['ta', 'tb', 'seat'],
            inspect: [
              {
                label: 'The order that ran',
                content: 'Thread A   free = isFree()   -> true\nThread A   if (free)         -> enter\nThread B   free = isFree()   -> true\nThread B   if (free)         -> enter\nThread B   bookedBy = "B"\nThread A   bookedBy = "A"    (B is lost)',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Each thread made a correct decision about a world that no longer existed. **Check-then-act breaks whenever the world can change between the check and the act.**',
    },
    { kind: 'heading', text: 'Race 2: read, modify, write' },
    {
      kind: 'text',
      text: 'The second classic race hides inside a single line. Say the booking server keeps a count of tickets sold this morning, for the dashboard. The counter’s `increment` method is just `count++`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Counter.java',
      caption: 'A counter whose one line of real work is three steps for the processor.',
      code: `public class Counter {
    private int count;

    public void increment() {
        count++;  // read count, add 1, write count
    }

    public int getCount() {
        return count;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'counter.ts',
          code: `class Counter {
  private count = 0;

  increment(): void {
    this.count++; // read count, add 1, write count
  }

  getCount(): number {
    return this.count;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`count++` looks like one step. To the processor it is three: **read** the current value into a temporary place, **add** 1 to it, and **write** the result back. This shape is called **read-modify-write**.\n\nNow picture two threads that each sell a ticket at the same moment. Both read 0. Both add 1. Both write 1. Two tickets were sold, but the count went up by one. One sale simply vanished. This is called a **lost update**.',
    },
    {
      kind: 'table',
      columns: ['Step', 'Thread A', 'Thread B', 'count'],
      rows: [
        ['1', 'read: `tmp = count` (0)', '', '0'],
        ['2', '', 'read: `tmp = count` (0)', '0'],
        ['3', 'add: `tmp = tmp + 1` (1)', '', '0'],
        ['4', 'write: `count = tmp`', '', '1'],
        ['5', '', 'add: `tmp = tmp + 1` (1)', '1'],
        ['6', '', 'write: `count = tmp`', '1, not 2'],
      ],
      caption: 'One order of two count++ calls. Each thread has its own tmp; count is shared.',
    },
    {
      kind: 'text',
      text: 'Now run it for real. Two threads each sell 100,000 tickets, so the count should end at 200,000.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Two threads, 100,000 increments each. The total is wrong, and different on every run.',
      code: `Counter counter = new Counter();
Runnable work = () -> {
    for (int i = 0; i < 100_000; i++) {
        counter.increment();
    }
};

Thread threadA = new Thread(work, "Thread A");
Thread threadB = new Thread(work, "Thread B");
threadA.start();
threadB.start();
threadA.join();
threadB.join();
System.out.println("Expected 200000, got " + counter.getCount());

// For example:
// Expected 200000, got 181136`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `async function work(counter: Counter): Promise<void> {
  for (let i = 0; i < 100_000; i++) {
    counter.increment(); // no await inside the loop
  }
}

const counter = new Counter();
await Promise.all([work(counter), work(counter)]);
console.log(\`Expected 200000, got \${counter.getCount()}\`);

// Expected 200000, got 200000`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Six runs of the Java version on one machine printed 181136, 192027, 166467, 171420, 162592 and 183364. Your numbers will differ. They depend on the number of cores, what else the machine is doing, and how the JVM compiled the loop. The one thing you can count on is that the answer is usually wrong, and rarely wrong the same way twice.\n\nThe TypeScript tab prints 200000 every time. Each call to `work` runs its whole loop before anything else can run, so the two loops never mix. That is a real difference between the languages, and the last section explains it.\n\n**`count++` looks like one step and is really three.**',
    },
    { kind: 'heading', text: 'Why race conditions are hard to find' },
    {
      kind: 'text',
      text: 'Count the possible orders. Each thread runs three steps (read, then decide or add, then write), and each keeps its own steps in order. There are 20 ways to mix two lists of three steps. In both the seat and the counter examples, 18 of those 20 orders go wrong. Only two are safe: Thread A runs all three steps before Thread B starts, or B runs fully before A.\n\nOn a quiet test machine, one thread usually finishes its three steps before the other even starts. The safe orders are the common ones, so tests pass. Then 10 am arrives with thousands of requests at once, and the bad orders appear. The bug shows up as a rare complaint that nobody can reproduce.\n\n**Your tests try the orders that happen on your machine. The 10 am rush tries all twenty.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'A second, quieter problem: visibility',
      text: 'There is one more surprise in Java. Without synchronization, a thread is not guaranteed to see another thread’s write at all, not even later. The compiler and the processor may keep a value in a register, or reorder writes. The rules that say when a write must become visible come in [Designing thread-safe classes](lesson:thread-safe-design).',
    },
    { kind: 'heading', text: 'The fix: make check and act one step' },
    {
      kind: 'text',
      text: 'Go back to the reservation office. The fix there is simple: one pen. A clerk must pick up the pen before glancing at the chart, and may put it down only after writing the name. While clerk 1 holds the pen, clerk 2 waits. By the time clerk 2 looks, the box for seat 32 already says “Asha”.\n\nIn Java, the pen is a **lock**. A lock is an object that only one thread can hold at a time. A thread calls `lock.lock()` before the check and `lock.unlock()` after the write. A second thread that calls `lock.lock()` in the meantime waits until the first one unlocks.\n\nReal Java code always calls `unlock()` in a `finally` block. A `finally` block runs even when the code before it throws an exception, so the lock can never be left locked by mistake. [Locks, semaphores and deadlocks](lesson:locks-and-synchronization) covers locks properly.',
    },
    {
      kind: 'text',
      text: 'Here is the seat with a lock. The slow card payment has moved out of `book`: the caller charges the card after the seat is claimed, so the lock is held only for a moment. Inside `book`, the thread already holds the lock, so it simply reads the field instead of calling `isFree()`.\n\nThe TypeScript tab needs no lock. It just has no `await` between the check and the write. On JavaScript’s single thread, no other code can run in between, so the two steps already behave as one.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Seat.java',
      caption: 'The seat, fixed. Java holds a lock across check and write; TypeScript keeps them together with no await.',
      code: `import java.util.concurrent.locks.ReentrantLock;

public class Seat {
    private final String id;
    private final ReentrantLock lock = new ReentrantLock();
    private String bookedBy;

    public Seat(String id) {
        this.id = id;
    }

    public String getId() {
        return id;
    }

    public String getBookedBy() {
        lock.lock();
        try {
            return bookedBy;
        } finally {
            lock.unlock();
        }
    }

    public boolean isFree() {
        lock.lock();
        try {
            return bookedBy == null;
        } finally {
            lock.unlock();
        }
    }

    public boolean book(String customer) {
        lock.lock();
        try {
            boolean free = bookedBy == null;  // check
            if (free) {
                bookedBy = customer;          // act: no other thread can run in between
            }
            return free;
        } finally {
            lock.unlock();                    // always runs, even after an exception
        }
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
    const free = this.isFree(); // check
    if (free) {
      this.bookedBy = customer; // act: no await in between, so nothing else can run
    }
    return free;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that `getBookedBy` and `isFree` take the lock too, even though they only read. That is the visibility problem from the note above: taking the same lock guarantees that a reader sees the latest write. The next two lessons explain this rule, and lighter ways to get it.\n\nHere is the same 10 am moment with the fixed seat. Watch who holds the lock at each step.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same race, with a lock',
        width: 800,
        height: 400,
        nodes: [threadA3, threadB3, seatLock, seatObj3],
        edges: [
          { id: 'a-l', from: 'ta', to: 'lock' },
          { id: 'b-l', from: 'tb', to: 'lock' },
          { id: 'a-s', from: 'ta', to: 'seat' },
          { id: 'b-s', from: 'tb', to: 'seat' },
        ],
        steps: [
          {
            title: 'One free seat, one free lock',
            caption: 'Back to 10:00 am, now with the fixed `Seat`. S4-32 is free, and nobody holds its lock: the pen is on the table. Both threads are about to call `book`.',
            focus: ['ta', 'tb', 'lock', 'seat'],
            nodeState: { lock: { tone: 'ok', badge: 'free' }, seat: { tone: 'ok', badge: 'free' } },
            inspect: [{ label: 'seat (shared)', content: 'lock holder = none\nbookedBy    = null', language: 'text' }],
          },
          {
            title: 'Thread A takes the lock',
            caption: 'Thread A calls `book("A")`, whose first line is `lock.lock()`. The lock is free, so Thread A gets it at once. Until Thread A unlocks, no other thread can get past that line.',
            focus: ['ta', 'lock'],
            activeEdges: ['a-l'],
            nodeState: { ta: { tone: 'busy', badge: 'holds lock' }, lock: { tone: 'busy', badge: 'held by A' }, seat: { tone: 'ok', badge: 'free' } },
            packets: [
              { path: ['ta', 'lock'], label: 'lock()' },
              { path: ['lock', 'ta'], label: 'acquired', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'seat (shared)', content: 'lock holder = Thread A\nbookedBy    = null', language: 'text' }],
          },
          {
            title: 'Thread B has to wait',
            caption: 'Thread B calls `book("B")` a moment later. Its `lock.lock()` finds the lock taken, so Thread B stops on that line and waits. It has not looked at the seat, so it holds no stale copy of anything.',
            focus: ['tb', 'lock'],
            activeEdges: ['b-l'],
            nodeState: { ta: { tone: 'busy', badge: 'holds lock' }, tb: { tone: 'warn', badge: 'waiting' }, lock: { tone: 'busy', badge: 'held by A' }, seat: { tone: 'ok', badge: 'free' } },
            packets: [{ path: ['tb', 'lock'], label: 'lock()' }],
            inspect: [{ label: 'seat (shared)', content: 'lock holder = Thread A\nwaiting     = Thread B\nbookedBy    = null', language: 'text' }],
          },
          {
            title: 'Thread A checks, holding the lock',
            caption: 'Thread A reads `bookedBy` and finds `null`, so its local `free` is `true`. This is the same check as before, but now Thread B cannot run in between: it is stuck at `lock()`.',
            focus: ['ta', 'seat'],
            activeEdges: ['a-s'],
            nodeState: { ta: { tone: 'busy', badge: 'holds lock' }, tb: { tone: 'warn', badge: 'waiting' }, lock: { tone: 'busy', badge: 'held by A' }, seat: { tone: 'ok', badge: 'free' } },
            packets: [
              { path: ['ta', 'seat'], label: 'read bookedBy' },
              { path: ['seat', 'ta'], label: 'null', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Thread A locals', content: 'free = true', language: 'text' },
              { label: 'seat (shared)', content: 'lock holder = Thread A\nbookedBy    = null', language: 'text' },
            ],
          },
          {
            title: 'Thread A writes, still holding it',
            caption: 'Thread A writes `bookedBy = "A"`. The check and the write ran back to back, with no gap for another thread to use.',
            focus: ['ta', 'seat'],
            activeEdges: ['a-s'],
            nodeState: { ta: { tone: 'busy', badge: 'holds lock' }, tb: { tone: 'warn', badge: 'waiting' }, lock: { tone: 'busy', badge: 'held by A' }, seat: { tone: 'ok', badge: 'bookedBy = A' } },
            packets: [{ path: ['ta', 'seat'], label: 'bookedBy = "A"', tone: 'data' }],
            inspect: [{ label: 'seat (shared)', content: 'lock holder = Thread A\nbookedBy    = "A"', language: 'text' }],
          },
          {
            title: 'Thread A unlocks',
            caption: '`book` reaches its `finally` block and calls `lock.unlock()`. The lock is free again, and the waiting Thread B wakes up. `book` returns `true`: Asha has the seat.',
            focus: ['ta', 'lock', 'tb'],
            activeEdges: ['a-l'],
            nodeState: { ta: { tone: 'ok', badge: 'booked' }, tb: { tone: 'warn', badge: 'waking up' }, lock: { tone: 'ok', badge: 'free' }, seat: { tone: 'ok', badge: 'bookedBy = A' } },
            packets: [{ path: ['ta', 'lock'], label: 'unlock()', tone: 'data' }],
            inspect: [{ label: 'seat (shared)', content: 'lock holder = none\nbookedBy    = "A"', language: 'text' }],
          },
          {
            title: 'Thread B takes the lock',
            caption: 'Thread B’s `lock.lock()` finally returns, and Thread B holds the lock. Thread A unlocked this same lock, so everything it wrote is visible to Thread B. Meanwhile, Thread A’s caller charges Asha’s card, outside the lock.',
            focus: ['tb', 'lock'],
            activeEdges: ['b-l'],
            nodeState: { ta: { tone: 'busy', badge: 'charging card' }, tb: { tone: 'busy', badge: 'holds lock' }, lock: { tone: 'busy', badge: 'held by B' }, seat: { tone: 'ok', badge: 'bookedBy = A' } },
            packets: [{ path: ['lock', 'tb'], label: 'acquired', tone: 'response' }],
            inspect: [{ label: 'seat (shared)', content: 'lock holder = Thread B\nbookedBy    = "A"', language: 'text' }],
          },
          {
            title: 'Thread B checks the real seat',
            caption: 'Thread B reads `bookedBy` and finds `"A"`, so its `free` is `false` and it skips the write. This time the check looks at the seat as it really is.',
            focus: ['tb', 'seat'],
            activeEdges: ['b-s'],
            nodeState: { tb: { tone: 'busy', badge: 'holds lock' }, lock: { tone: 'busy', badge: 'held by B' }, seat: { tone: 'ok', badge: 'bookedBy = A' } },
            packets: [
              { path: ['tb', 'seat'], label: 'read bookedBy' },
              { path: ['seat', 'tb'], label: '"A"', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'Thread B locals', content: 'free = false', language: 'text' },
              { label: 'seat (shared)', content: 'lock holder = Thread B\nbookedBy    = "A"', language: 'text' },
            ],
          },
          {
            title: 'Thread B unlocks: sold out',
            caption: 'Thread B unlocks in its `finally` block, and `book` returns `false`. Ravi is told the seat is sold out right away, before he pays anything.',
            focus: ['tb', 'lock'],
            activeEdges: ['b-l'],
            nodeState: { ta: { tone: 'ok', badge: 'booked' }, tb: { tone: 'warn', badge: 'sold out' }, lock: { tone: 'ok', badge: 'free' }, seat: { tone: 'ok', badge: 'bookedBy = A' } },
            packets: [{ path: ['tb', 'lock'], label: 'unlock()', tone: 'data' }],
            inspect: [{ label: 'seat (shared)', content: 'lock holder = none\nbookedBy    = "A"', language: 'text' }],
          },
          {
            title: 'One booking, whatever the order',
            caption: 'Had Thread B reached the lock first, Ravi would have the seat and Asha the sold-out message. Either way there is exactly one booking, because only the thread holding the lock can check and write.',
            focus: ['ta', 'tb', 'lock', 'seat'],
            nodeState: { ta: { tone: 'ok', badge: 'booked' }, tb: { tone: 'warn', badge: 'sold out' }, lock: { tone: 'ok', badge: 'free' }, seat: { tone: 'ok', badge: 'bookedBy = A' } },
            inspect: [
              {
                label: 'The order that ran',
                content: 'Thread A  lock()           gets it      holder: A\nThread B  lock()           waits        holder: A\nThread A  read bookedBy    null         holder: A\nThread A  bookedBy = "A"                holder: A\nThread A  unlock()         wakes B      holder: none\nThread B  lock() returns                holder: B\nThread B  read bookedBy    "A"          holder: B\nThread B  unlock()                      holder: none',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**One lock around the check and the act turns two steps into one.**',
    },
    {
      kind: 'text',
      text: 'Try it yourself below. The lab runs the seat code and the `count++` code one operation at a time, in any order you choose. Find one of the 18 bad orders, then turn the lock on and try again. The lab writes `lock.lock()` and `lock.unlock()` without the `try` and `finally`, to keep each line short. Real Java code always unlocks in `finally`.',
    },
    {
      kind: 'lab',
      lab: 'race-condition',
    },
    { kind: 'heading', text: 'JavaScript: one thread, but races still happen' },
    {
      kind: 'text',
      text: 'JavaScript runs your code on a single thread, driven by an **event loop**. The event loop takes one job from a queue, such as a timer callback or the next part of an async function, and runs it to the end. Only then does it take the next job. MDN puts it this way: whenever a function runs, it "cannot be preempted and will run entirely before any other code runs".\n\nSo two pieces of plain JavaScript can never touch the same object at the same instant. In the reservation office, there is only one clerk, and that clerk never stops halfway through writing a name. `count++` is safe. That is why the TypeScript counter printed 200000.',
    },
    {
      kind: 'text',
      text: 'But every `await` is a pause. The async function stops there and hands control back to the event loop, and the rest of the function runs later as a new job. Other jobs can run in between. It is the single clerk saying “one moment while your card goes through” and serving the other window meanwhile.\n\nLook back at the first TypeScript `Seat`. Its `book` method checked `isFree()`, then reached `await sleep(50)`. While it waited, the event loop ran customer B’s `book`, which also saw a free seat. Same check-then-act bug, no threads involved.\n\nIn a real server, the `await` is a database query or a payment call, and its timing depends on the network. So the bug is just as random as the Java one. The fix is the same idea too: keep check and act together with no `await` between them, or use an async lock (shown in the next lesson).',
    },
    {
      kind: 'table',
      columns: ['', 'Java threads', 'JavaScript (Node.js or a browser)'],
      rows: [
        ['Your code runs on', 'Many threads, possibly in parallel', 'One thread per event loop'],
        ['Can be paused', 'Between any two steps, by the scheduler', 'Only at an `await` (or between callbacks)'],
        ['`count++` on a shared field', 'Can lose updates', 'Safe'],
        ['Check-then-act across slow work', 'Can race', 'Can race, if there is an `await` between'],
        ['True parallelism', 'Threads', '`worker_threads` in Node.js, Web Workers in browsers'],
      ],
    },
    {
      kind: 'text',
      text: 'JavaScript can run code in parallel when you ask for it. Node.js has `worker_threads`, and browsers have Web Workers. Each worker runs its own event loop on its own thread. Workers usually exchange copies of data through messages. They can also share raw memory through a `SharedArrayBuffer`. Plain reads and writes to that shared memory race just as in Java, so JavaScript provides `Atomics` methods, such as `Atomics.add`, that do a read-modify-write as one step.\n\n**In JavaScript, every `await` is a door that other code can walk through.**',
    },
    {
      kind: 'think',
      question: 'A teammate says: “Our booking service runs on a single-core machine, so race conditions cannot happen.” Are they right?',
      answer: 'No. A race needs only concurrency, not parallelism. On one core, the scheduler still pauses threads at any point and switches to another, so Thread A can be paused between its check and its write while Thread B runs. That is the single clerk hurrying between two windows. The same 18 of 20 bad orders exist. More cores only make the bad orders more frequent.',
    },
    {
      kind: 'think',
      question: 'Node.js runs JavaScript on one thread. Why can a Node.js booking endpoint still sell the same seat twice?',
      answer: 'Because the endpoint almost certainly awaits something between checking and booking: a database read, then a payment call, then a database write. Each `await` lets other requests run. Two requests can both read “free” before either writes “booked”. One usual fix is to let the database do the check and the write in one statement, for example an update that only succeeds if the seat is still free. The other is an async lock, so only one request at a time runs the critical part.',
    },
  ],
  takeaways: [
    'Concurrency means tasks in progress during the same time; parallelism means running at the same instant. Race conditions need only concurrency: one core is enough.',
    'Threads have their own stacks but share the heap. Shared mutable state is where every race condition lives.',
    'Check-then-act (`if (seat.isFree())`, then book) and read-modify-write (`count++`) are the two classic races: another thread can run between the steps.',
    'Most orders of even two tiny methods go wrong (18 of 20 here), but tests rarely hit them. Races show up under real load, like the 10 am rush.',
    'The fix is to make the steps indivisible, usually with a lock, and in Java to always call `unlock()` in a `finally` block.',
    'JavaScript has no data races on plain objects, but any `await` between a check and an act lets other code run in between.',
  ],
  explainIt:
    'A race condition is a bug where the result depends on how the steps of concurrent tasks interleave. The classic case is check-then-act: two threads both check that the last train seat is free, then both book it. Another is read-modify-write: `count++` is a read, an add and a write, so two threads can both read 0 and both write 1. Threads share objects on the heap, and the scheduler can pause a thread between any two steps, even on a single core. The fix is to make the check and the act one atomic step, usually with a lock released in a `finally` block. In JavaScript there is one thread, so plain code cannot race, but an `await` between the check and the act causes the same bug.',
  references: [
    {
      title: 'Thread Interference',
      url: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/interfere.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'A short page that breaks `c++` into its three steps and shows how two threads lose an update.',
    },
    {
      title: 'Chapter 17. Threads and Locks',
      url: 'https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html',
      source: 'The Java Language Specification, Java SE 21',
      note: 'The formal rules for threads, locks and memory in Java. Dense; read section 17.4 after the next two lessons.',
    },
    {
      title: 'JavaScript execution model',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop',
      source: 'MDN Web Docs',
      note: 'How the event loop, jobs and run-to-completion work, and why a JavaScript function is never interrupted halfway.',
    },
    {
      title: 'Worker threads',
      url: 'https://nodejs.org/api/worker_threads.html',
      source: 'Node.js documentation',
      note: 'Real parallelism in Node.js, including sharing memory with `SharedArrayBuffer`.',
    },
  ],
});
