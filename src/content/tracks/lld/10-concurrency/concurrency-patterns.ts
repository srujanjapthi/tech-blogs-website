import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: producer-consumer with a bounded queue ---------- */

const producer: DiagramNode = {
  id: 'prod',
  label: 'Booking thread',
  sublabel: 'producer',
  kind: 'object',
  x: 110,
  y: 200,
  w: 160,
  info: 'The thread that confirms bookings: the waiter. After each booking it puts an `SmsJob` on the queue and moves on, instead of sending the SMS itself.',
};

const queueNode: DiagramNode = {
  id: 'queue',
  label: 'BlockingQueue',
  sublabel: 'capacity 2',
  kind: 'queue',
  x: 400,
  y: 200,
  w: 170,
  info: 'An `ArrayBlockingQueue` with room for two jobs: the ticket rail. `put` waits while it is full, and `take` waits while it is empty. It does all the locking itself.',
};

const consumer: DiagramNode = {
  id: 'cons',
  label: 'SMS sender',
  sublabel: 'consumer',
  kind: 'object',
  x: 690,
  y: 200,
  w: 160,
  info: 'A thread that takes jobs from the queue one at a time and sends the ticket SMS: the cook. Sending one takes about 100 ms.',
};

/* ---------- Diagram 2: a fixed thread pool ---------- */

const poolCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the main method',
  kind: 'generic',
  x: 100,
  y: 200,
  w: 160,
  info: 'The code that submits tasks to the pool and later asks the returned futures for the results.',
};

const taskQueue: DiagramNode = {
  id: 'tq',
  label: 'Task queue',
  kind: 'queue',
  x: 370,
  y: 310,
  w: 150,
  info: 'The pool’s internal queue. Tasks wait here when every worker is busy. For `newFixedThreadPool` it has no size limit.',
};

const worker1: DiagramNode = {
  id: 'w1',
  label: 'worker 1',
  sublabel: 'pool-1-thread-1',
  kind: 'object',
  x: 660,
  y: 100,
  w: 160,
  hidden: true,
  info: 'One of the pool’s two threads. It runs a task, then takes the next one from the queue, for as long as the pool lives.',
};

const worker2: DiagramNode = {
  id: 'w2',
  label: 'worker 2',
  sublabel: 'pool-1-thread-2',
  kind: 'object',
  x: 660,
  y: 300,
  w: 160,
  hidden: true,
  info: 'The pool’s second thread. Reusing two threads for all tasks avoids the cost of creating a new thread for every task.',
};

/* ---------- Diagram 3: two calls started together ---------- */

const futureCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'builds the page',
  kind: 'generic',
  x: 120,
  y: 200,
  w: 160,
  info: 'The code that builds the booking page. It starts both calls, then waits once for the combined result.',
};

const seatingService: DiagramNode = {
  id: 'seating',
  label: 'Seating service',
  sublabel: 'seats left',
  kind: 'service',
  x: 640,
  y: 100,
  w: 170,
  info: 'Answers how many seats are left on a train. Each call takes about 200 ms.',
};

const fareService: DiagramNode = {
  id: 'fare',
  label: 'Fare service',
  sublabel: 'fare in paise',
  kind: 'service',
  x: 640,
  y: 300,
  w: 170,
  info: 'Answers the fare for a train, in paise. Each call also takes about 200 ms.',
};

/* ---------- Diagram 4: a read-write lock on the seat map ---------- */

const reader1: DiagramNode = {
  id: 'r1',
  label: 'Page view 1',
  sublabel: 'a reader',
  kind: 'object',
  x: 130,
  y: 60,
  w: 150,
  info: 'A thread showing the seat map to one customer. It only reads, through `getOwner`.',
};

const reader2: DiagramNode = {
  id: 'r2',
  label: 'Page view 2',
  sublabel: 'a reader',
  kind: 'object',
  x: 130,
  y: 160,
  w: 150,
  info: 'Another customer looking at the same seat map at the same time.',
};

const writerThread: DiagramNode = {
  id: 'w',
  label: 'Booking',
  sublabel: 'the writer',
  kind: 'object',
  x: 130,
  y: 260,
  w: 150,
  info: 'The thread booking S4-32 for Asha. It changes the map, so it needs the write lock.',
};

const reader3: DiagramNode = {
  id: 'r3',
  label: 'Page view 3',
  sublabel: 'a reader',
  kind: 'object',
  x: 130,
  y: 360,
  w: 150,
  info: 'A third customer who opens the seat map while the booking is being written.',
};

const seatMapObj: DiagramNode = {
  id: 'map',
  label: 'seatMap: SeatMap',
  sublabel: 'ReentrantReadWriteLock',
  kind: 'object',
  x: 600,
  y: 210,
  w: 200,
  info: 'The `SeatMap` from the code above. Its `rwLock` gives a read lock that many threads can share and a write lock that one thread holds alone.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'A few seconds after Asha’s booking is confirmed, her phone buzzes with an SMS: train, coach S4, seat 32. Sending that SMS takes about 100 ms, and on a bad day the SMS provider takes much longer. At 10 am, thousands of bookings finish in the same minute. If each booking thread sent its own SMS, every customer would wait for the provider, and one slow minute at the provider would become one slow minute for the whole booking page.\n\nThe last three lessons gave you the low-level tools: threads, locks, atomics and concurrent collections. Built from those tools, a handful of shapes come up again and again in real systems. This lesson covers the four you will use most: a queue between the threads that create work and the threads that do it, a pool of reusable threads, futures for results that arrive later, and a lock that lets many readers in at once.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Tickets on a rail',
      text: 'Walk into the kitchen of a busy dosa restaurant at lunch. A waiter takes an order, writes it on a ticket, clips the ticket to a steel rail above the counter, and goes straight back to the tables. The cook at the dosa tawa pulls tickets off the rail in order and cooks. The waiter never stands at the tawa waiting for a dosa, and the cook never walks out to take orders.\n\nThe rail has room for only so many tickets. When it is full, the next waiter has to wait until the cook takes one down. At closing time, the manager clips one last ticket that says “kitchen closed”. When the cook reaches it, every real order before it is done.',
    },
    {
      kind: 'table',
      caption: 'The restaurant kitchen, mapped to the patterns in this lesson.',
      columns: ['In the kitchen', 'In code'],
      rows: [
        ['The waiter', 'The **producer**: the booking thread'],
        ['A ticket', 'A job: “send the ticket SMS for booking B1”'],
        ['The rail', 'A **blocking queue**'],
        ['A full rail, so the waiter waits', '**Back-pressure**: `put` blocks while the queue is full'],
        ['A cook', 'The **consumer**: a thread that takes jobs and does them'],
        ['A fixed team of cooks', 'A **thread pool**'],
        ['The token number you get at the counter', 'A **future**: a claim on a result that is not ready yet'],
        ['The “kitchen closed” ticket', 'A **poison pill** that tells the consumer to stop'],
        ['The menu board: many read it, one person rewrites it', 'A **read-write lock**'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Producer-consumer', meaning: 'A design where some threads create work (producers) and put it on a queue, and other threads take it off and do it (consumers).' },
        { term: 'Blocking queue', meaning: 'A thread-safe queue whose `put` waits while it is full and whose `take` waits while it is empty.' },
        { term: 'Back-pressure', meaning: 'Slowing producers down when consumers cannot keep up, instead of letting work pile up without limit.' },
        { term: 'Thread pool', meaning: 'A fixed set of threads that run many tasks one after another, taking them from a queue.' },
        { term: 'Future', meaning: 'An object that stands for a result that is not ready yet. You can wait for it, or attach what to do next.' },
        { term: 'Read-write lock', meaning: 'A lock with two modes: many readers can hold it together, or one writer alone.' },
      ],
    },
    { kind: 'heading', text: 'Producer-consumer with a BlockingQueue' },
    {
      kind: 'text',
      text: 'Put a queue between the booking thread and the SMS sender. The booking thread, the **producer**, puts a job on the queue and returns to the customer at once. The sender, the **consumer**, takes jobs off the queue and sends them at its own pace. Neither knows about the other. They only share the queue, the way the waiter and the cook only share the rail.\n\nJava’s `BlockingQueue` interface is built for this. It is thread-safe, so the threads need no locks of their own. Handing an object over through it is also safe for visibility: whatever the producer did before `put` happens-before what the consumer does after `take`. Each operation comes in four styles, depending on what you want when the queue is full or empty.',
    },
    {
      kind: 'table',
      columns: ['', 'Throws an exception', 'Returns a special value', 'Waits (blocks)', 'Waits up to a time limit'],
      rows: [
        ['Add', '`add(e)`', '`offer(e)` returns false', '`put(e)`', '`offer(e, time, unit)`'],
        ['Remove', '`remove()`', '`poll()` returns null', '`take()`', '`poll(time, unit)`'],
      ],
      caption: 'The BlockingQueue methods, from its Java SE 21 documentation.',
    },
    {
      kind: 'text',
      text: 'Give the queue a **capacity**, like the length of the rail. An `ArrayBlockingQueue` with room for 100 jobs makes `put` wait when it is full. That is back-pressure: if SMS jobs pile up faster than they can be sent, the producers slow down instead of filling memory with jobs. A queue with no limit would hide the problem until the program ran out of memory.\n\nA queue cannot be “closed”. The documentation suggests a common tactic: the producer puts a special *poison* object on the queue, and a consumer that takes it stops. That is the “kitchen closed” ticket. Step through the flow with a queue of capacity 2.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A booking thread and an SMS sender share a queue',
        width: 800,
        height: 340,
        nodes: [producer, queueNode, consumer],
        edges: [
          { id: 'p-q', from: 'prod', to: 'queue' },
          { id: 'q-c', from: 'queue', to: 'cons' },
        ],
        steps: [
          {
            title: 'The consumer waits for work',
            caption: 'The queue is empty. The SMS sender calls `take()`, which blocks until a job arrives. A blocked thread uses no processor time while it waits, like a cook resting until a ticket appears.',
            focus: ['queue', 'cons'],
            activeEdges: ['q-c'],
            nodeState: { cons: { tone: 'warn', badge: 'waiting' } },
            inspect: [{ label: 'queue (capacity 2)', content: '[ ]', language: 'text' }],
          },
          {
            title: 'A booking produces a job',
            caption: 'Booking B1 is confirmed. The booking thread calls `put(job B1)` and goes straight back to its customer.',
            focus: ['prod', 'queue'],
            activeEdges: ['p-q'],
            packets: [{ path: ['prod', 'queue'], label: 'put(B1)', tone: 'event' }],
            inspect: [{ label: 'queue (capacity 2)', content: '[ B1 ]', language: 'text' }],
          },
          {
            title: 'The consumer wakes and takes it',
            caption: '`take()` returns job B1, and the sender starts sending the SMS. That takes about 100 ms.',
            focus: ['queue', 'cons'],
            activeEdges: ['q-c'],
            nodeState: { cons: { tone: 'busy', badge: 'sending B1' } },
            packets: [{ path: ['queue', 'cons'], label: 'B1', tone: 'data' }],
            inspect: [{ label: 'queue (capacity 2)', content: '[ ]', language: 'text' }],
          },
          {
            title: 'Two more bookings',
            caption: 'Bookings B2 and B3 arrive while B1’s SMS is still being sent. Both `put` calls succeed at once, and the queue is now full.',
            focus: ['prod', 'queue'],
            activeEdges: ['p-q'],
            nodeState: { cons: { tone: 'busy', badge: 'sending B1' }, queue: { tone: 'warn', badge: 'full' } },
            packets: [
              { path: ['prod', 'queue'], label: 'put(B2)', tone: 'event' },
              { path: ['prod', 'queue'], label: 'put(B3)', tone: 'event', delay: 0.6 },
            ],
            inspect: [{ label: 'queue (capacity 2)', content: '[ B2, B3 ]', language: 'text' }],
          },
          {
            title: 'Back-pressure',
            caption: 'Booking B4 arrives. `put(B4)` finds the queue full, so the booking thread waits, like a waiter in front of a full rail. The producer is slowed to the consumer’s pace instead of piling up jobs.',
            focus: ['prod', 'queue'],
            activeEdges: ['p-q'],
            nodeState: { prod: { tone: 'warn', badge: 'blocked' }, queue: { tone: 'warn', badge: 'full' }, cons: { tone: 'busy', badge: 'sending B1' } },
            packets: [{ path: ['prod', 'queue'], label: 'put(B4)', tone: 'error' }],
          },
          {
            title: 'A slot frees up',
            caption: 'The sender finishes B1 and takes B2. That frees a slot, so the waiting `put(B4)` completes and the booking thread carries on.',
            focus: ['prod', 'queue', 'cons'],
            activeEdges: ['p-q', 'q-c'],
            nodeState: { cons: { tone: 'busy', badge: 'sending B2' }, queue: { tone: 'warn', badge: 'full' } },
            packets: [
              { path: ['queue', 'cons'], label: 'B2', tone: 'data' },
              { path: ['prod', 'queue'], label: 'B4 added', tone: 'event', delay: 1 },
            ],
            inspect: [
              { label: 'queue (capacity 2)', content: '[ B3, B4 ]', language: 'text' },
              { label: 'Output so far', content: 'sent ticket B1 to 98765 43210', language: 'text' },
            ],
          },
          {
            title: 'The sender takes B3',
            caption: 'About 100 ms later, B2’s SMS has gone out. The sender takes B3, and one slot is free again.',
            focus: ['queue', 'cons'],
            activeEdges: ['q-c'],
            nodeState: { cons: { tone: 'busy', badge: 'sending B3' } },
            packets: [{ path: ['queue', 'cons'], label: 'B3', tone: 'data' }],
            inspect: [
              { label: 'queue (capacity 2)', content: '[ B4 ]', language: 'text' },
              { label: 'Output so far', content: 'sent ticket B1 to 98765 43210\nsent ticket B2 to 98450 12345', language: 'text' },
            ],
          },
          {
            title: 'Shutting down with a poison pill',
            caption: 'The app is closing. After its last job, the producer puts the special `STOP` job on the queue, behind the real jobs, so none of them is lost. Then it calls `sender.join()` to wait for the sender to finish.',
            focus: ['prod', 'queue'],
            activeEdges: ['p-q'],
            nodeState: { prod: { tone: 'warn', badge: 'join(): waiting' }, queue: { tone: 'warn', badge: 'full' }, cons: { tone: 'busy', badge: 'sending B3' } },
            packets: [{ path: ['prod', 'queue'], label: 'put(STOP)', tone: 'event' }],
            inspect: [{ label: 'queue (capacity 2)', content: '[ B4, STOP ]   (B3 is being sent)', language: 'text' }],
          },
          {
            title: 'The sender takes B4',
            caption: 'B3’s SMS goes out, and the sender takes B4. Only the poison pill is left in the queue.',
            focus: ['queue', 'cons'],
            activeEdges: ['q-c'],
            nodeState: { prod: { tone: 'warn', badge: 'join(): waiting' }, cons: { tone: 'busy', badge: 'sending B4' } },
            packets: [{ path: ['queue', 'cons'], label: 'B4', tone: 'data' }],
            inspect: [
              { label: 'queue (capacity 2)', content: '[ STOP ]', language: 'text' },
              { label: 'Output so far', content: 'sent ticket B1 to 98765 43210\nsent ticket B2 to 98450 12345\nsent ticket B3 to 99001 23456', language: 'text' },
            ],
          },
          {
            title: 'The consumer stops',
            caption: 'The sender finishes B4, then takes `STOP`. It recognizes the poison pill, leaves its loop, and its thread ends.',
            focus: ['queue', 'cons'],
            activeEdges: ['q-c'],
            nodeState: { prod: { tone: 'warn', badge: 'join(): waiting' }, cons: { tone: 'ok', badge: 'stopped' } },
            packets: [{ path: ['queue', 'cons'], label: 'STOP', tone: 'data' }],
            inspect: [{ label: 'queue (capacity 2)', content: '[ ]', language: 'text' }],
          },
          {
            title: 'The producer’s join() returns',
            caption: 'The sender’s thread has ended, so `sender.join()` returns and the producer prints “sender stopped”. All four tickets went out in order, and the producer only ever waited for room on the rail.',
            focus: ['prod', 'queue', 'cons'],
            nodeState: { prod: { tone: 'ok', badge: 'done' }, cons: { tone: 'ok', badge: 'stopped' } },
            inspect: [
              {
                label: 'Output',
                content: 'sent ticket B1 to 98765 43210\nsent ticket B2 to 98450 12345\nsent ticket B3 to 99001 23456\nsent ticket B4 to 90080 67890\nsender stopped',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the code. It is Java only. `put` and `take` block a thread while they wait, and JavaScript cannot block its one thread without freezing everything else. The TypeScript version of this pattern comes at the end of the lesson.\n\nThe job itself is a small record: which phone to text, and which booking it is about. `STOP` is the poison pill. `isStop` compares with `==`, so only that one object counts as the pill, whatever the values inside a real job.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsJob.java',
      caption: 'One unit of work, plus the special job that means “stop”.',
      code: `public record SmsJob(String phone, String bookingId) {
    public static final SmsJob STOP = new SmsJob("", "");

    public boolean isStop() {
        return this == STOP;
    }
}`,
    },
    {
      kind: 'text',
      text: 'The consumer is a `Runnable`, so it can run on its own thread. It loops: take a job, stop if it is the poison pill, otherwise send it. `take()` throws `InterruptedException` if another thread interrupts the waiting sender. The sender then restores the interrupted flag and stops, which is the polite way to end a thread that someone wants to cancel.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SmsSender.java',
      caption: 'The consumer: take, check for the poison pill, send, repeat.',
      code: `import java.util.concurrent.BlockingQueue;

public class SmsSender implements Runnable {
    private final BlockingQueue<SmsJob> queue;

    public SmsSender(BlockingQueue<SmsJob> queue) {
        this.queue = queue;
    }

    @Override
    public void run() {
        try {
            while (true) {
                SmsJob job = queue.take();  // waits while the queue is empty
                if (job.isStop()) {
                    return;
                }
                send(job);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private void send(SmsJob job) throws InterruptedException {
        Thread.sleep(100);  // stands in for the call to the SMS provider
        System.out.println("sent ticket " + job.bookingId() + " to " + job.phone());
    }
}`,
    },
    {
      kind: 'text',
      text: 'Notice what the sender does not know: who produces the jobs, how many producers there are, or how fast they work. It only knows the queue. The demo plays the producer on the main thread. It queues four jobs into a queue of capacity 2, then the poison pill, and waits for the sender to finish.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Four bookings, one sender, a queue of two. The “queued” lines come out faster than the “sent” lines.',
      code: `import java.util.List;
import java.util.concurrent.ArrayBlockingQueue;

BlockingQueue<SmsJob> queue = new ArrayBlockingQueue<>(2);
Thread sender = new Thread(new SmsSender(queue), "sms-sender");
sender.start();

List<SmsJob> jobs = List.of(
        new SmsJob("98765 43210", "B1"),
        new SmsJob("98450 12345", "B2"),
        new SmsJob("99001 23456", "B3"),
        new SmsJob("90080 67890", "B4"));
for (SmsJob job : jobs) {
    queue.put(job);  // waits while the queue is full
    System.out.println("queued " + job.bookingId());
}
queue.put(SmsJob.STOP);
sender.join();
System.out.println("sender stopped");

// For example:
// queued B1
// queued B2
// queued B3
// sent ticket B1 to 98765 43210
// queued B4
// sent ticket B2 to 98450 12345
// sent ticket B3 to 99001 23456
// sent ticket B4 to 90080 67890
// sender stopped`,
    },
    {
      kind: 'text',
      text: '**What just happened.** The first jobs were queued at once. Then the queue filled, and `put` waited until the sender freed a slot, so later “queued” lines appear between “sent” lines. Exactly where they fall can change between runs, because it depends on timing. The SMS messages always go out in the order B1 to B4, because one consumer takes them from a first-in, first-out queue. With several consumers, jobs would run in parallel and could finish in any order. The producer would then put one `STOP` per consumer, because each consumer stops after taking one.\n\n**The producer never waits for the work, only for room on the rail.**',
    },
    { kind: 'heading', text: 'Thread pools and ExecutorService' },
    {
      kind: 'text',
      text: 'Starting a new thread for every task works for a demo but not for a server. Each platform thread is backed by an operating system thread with its own stack, so creating one is not free, and nothing limits how many you create. A restaurant does not hire a new cook for every order. A **thread pool** keeps a fixed number of threads alive and feeds them tasks from a queue.\n\nIn Java you rarely build one yourself. `Executors.newFixedThreadPool(2)` returns an `ExecutorService` that, in its documentation’s words, "reuses a fixed number of threads operating off a shared unbounded queue". You `submit` a task and get back a `Future`, which stands for the result, like a token number at a food counter. Calling `get()` on the future waits until the task is done and returns its result, or throws if the task failed.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Four tasks, a pool of two threads',
        width: 800,
        height: 400,
        nodes: [poolCode, taskQueue, worker1, worker2],
        edges: [
          { id: 'c-q', from: 'code', to: 'tq' },
          { id: 'c-1', from: 'code', to: 'w1', hidden: true },
          { id: 'c-2', from: 'code', to: 'w2', hidden: true },
          { id: 'q-1', from: 'tq', to: 'w1', hidden: true },
          { id: 'q-2', from: 'tq', to: 'w2', hidden: true },
        ],
        steps: [
          {
            title: 'A new pool, no threads yet',
            caption: '`newFixedThreadPool(2)` creates a pool that may run up to two threads, plus an empty task queue. It does not start a thread yet: by default, threads are created as tasks arrive.',
            focus: ['code', 'tq'],
            inspect: [{ label: 'Pool', content: 'threads    = 0 of 2\ntask queue = [ ]', language: 'text' }],
          },
          {
            title: 'Submit ticket B1',
            caption: 'Your code submits a task that renders the PDF ticket for booking B1. Fewer than two threads are running, so the pool starts worker 1 and hands it B1 as its first task. `submit` returns a `Future` at once.',
            show: ['w1', 'c-1'],
            focus: ['code', 'w1'],
            activeEdges: ['c-1'],
            nodeState: { w1: { tone: 'busy', badge: 'B1' } },
            packets: [{ path: ['code', 'w1'], label: 'submit(B1)' }],
            inspect: [{ label: 'Pool', content: 'threads    = 1 of 2\ntask queue = [ ]', language: 'text' }],
          },
          {
            title: 'Submit ticket B2',
            caption: 'There is still room for a second thread, so the pool starts worker 2 with B2. Both threads are now busy.',
            show: ['w2', 'c-2'],
            focus: ['code', 'w2'],
            activeEdges: ['c-2'],
            nodeState: { w1: { tone: 'busy', badge: 'B1' }, w2: { tone: 'busy', badge: 'B2' } },
            packets: [{ path: ['code', 'w2'], label: 'submit(B2)' }],
            inspect: [{ label: 'Pool', content: 'threads    = 2 of 2\ntask queue = [ ]', language: 'text' }],
          },
          {
            title: 'B3 and B4 wait in the queue',
            caption: 'Two more tasks arrive. Both workers are busy and the pool is at its limit of two, so the tasks wait in the queue. No new threads are created.',
            show: ['q-1', 'q-2'],
            focus: ['code', 'tq'],
            activeEdges: ['c-q'],
            nodeState: { w1: { tone: 'busy', badge: 'B1' }, w2: { tone: 'busy', badge: 'B2' } },
            packets: [
              { path: ['code', 'tq'], label: 'submit(B3)' },
              { path: ['code', 'tq'], label: 'submit(B4)', delay: 0.6 },
            ],
            inspect: [{ label: 'Pool', content: 'threads    = 2 of 2\ntask queue = [ B3, B4 ]', language: 'text' }],
          },
          {
            title: 'Your code asks for B1’s result',
            caption: 'Your code calls `get()` on B1’s future. B1 is still rendering, so `get()` waits, like holding your token at the counter.',
            focus: ['code', 'w1'],
            nodeState: { code: { tone: 'warn', badge: 'waiting' }, w1: { tone: 'busy', badge: 'B1' }, w2: { tone: 'busy', badge: 'B2' } },
          },
          {
            title: 'B1 finishes',
            caption: 'Worker 1 finishes B1. Its result is stored in B1’s future, which wakes your code. Your code prints the first line, then calls `get()` on B2’s future.',
            focus: ['code', 'w1'],
            activeEdges: ['c-1'],
            nodeState: { code: { tone: 'warn', badge: 'waiting on B2' }, w2: { tone: 'busy', badge: 'B2' } },
            packets: [{ path: ['w1', 'code'], label: 'B1 result', tone: 'response' }],
            inspect: [{ label: 'Output so far', content: 'ticket B1 rendered by pool-1-thread-1', language: 'text' }],
          },
          {
            title: 'Worker 1 takes B3',
            caption: 'Worker 1 is free, so it takes the next task, B3, from the queue. No new thread was needed.',
            focus: ['tq', 'w1'],
            activeEdges: ['q-1'],
            nodeState: { code: { tone: 'warn', badge: 'waiting on B2' }, w1: { tone: 'busy', badge: 'B3' }, w2: { tone: 'busy', badge: 'B2' } },
            packets: [{ path: ['tq', 'w1'], label: 'B3', tone: 'data' }],
            inspect: [{ label: 'Pool', content: 'threads    = 2 of 2\ntask queue = [ B4 ]', language: 'text' }],
          },
          {
            title: 'B2 finishes; worker 2 takes B4',
            caption: 'Worker 2 finishes B2, so `get()` on B2’s future returns and your code prints the second line. Worker 2 takes the last task, B4.',
            focus: ['code', 'tq', 'w2'],
            activeEdges: ['c-2', 'q-2'],
            nodeState: { code: { tone: 'warn', badge: 'waiting on B3' }, w1: { tone: 'busy', badge: 'B3' }, w2: { tone: 'busy', badge: 'B4' } },
            packets: [
              { path: ['w2', 'code'], label: 'B2 result', tone: 'response' },
              { path: ['tq', 'w2'], label: 'B4', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Pool', content: 'threads    = 2 of 2\ntask queue = [ ]', language: 'text' }],
          },
          {
            title: 'B3 and B4 finish',
            caption: 'B3 and B4 finish, and your code collects both results, in the order it asks for them. Two reused threads rendered all four tickets.',
            focus: ['code', 'w1', 'w2'],
            activeEdges: ['c-1', 'c-2'],
            nodeState: { w1: { tone: 'ok', badge: 'idle' }, w2: { tone: 'ok', badge: 'idle' } },
            packets: [
              { path: ['w1', 'code'], label: 'B3 result', tone: 'response' },
              { path: ['w2', 'code'], label: 'B4 result', tone: 'response', delay: 0.6 },
            ],
            inspect: [{ label: 'Output', content: 'ticket B1 rendered by pool-1-thread-1\nticket B2 rendered by pool-1-thread-2\nticket B3 rendered by pool-1-thread-1\nticket B4 rendered by pool-1-thread-2', language: 'text' }],
          },
          {
            title: 'Shutting the pool down',
            caption: 'The try-with-resources block ends and calls `close()`. The pool refuses new tasks and waits for running ones; none are left, so its two threads end at once. Without this, they would keep the program running.',
            focus: ['code', 'tq', 'w1', 'w2'],
            activeEdges: ['c-q'],
            nodeState: { w1: { tone: 'ok', badge: 'ended' }, w2: { tone: 'ok', badge: 'ended' } },
            packets: [
              { path: ['code', 'tq'], label: 'close()' },
              { path: ['tq', 'code'], label: 'closed', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Here it is in code. It is Java only again: JavaScript has no pool of threads for your code, and its closest tool, `Promise.all`, appears in the next section. `ExecutorService` has been `AutoCloseable` since Java 19, so a try-with-resources block calls `close()` for you at the end. Each task returns the name of the thread that ran it, so you can see the pool reusing its threads.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Four tickets rendered by two reused threads. Results come back in the order you ask for them.',
      code: `import java.util.ArrayList;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class Main {
    public static void main(String[] args) throws Exception {
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            List<Future<String>> tickets = new ArrayList<>();
            for (String bookingId : List.of("B1", "B2", "B3", "B4")) {
                tickets.add(pool.submit(() -> renderTicket(bookingId)));
            }
            for (Future<String> ticket : tickets) {
                System.out.println(ticket.get());  // waits for that task if it is not done yet
            }
        }  // close(): no new tasks, wait for running ones, end the threads
    }

    private static String renderTicket(String bookingId) throws InterruptedException {
        Thread.sleep(100);  // stands in for building a PDF
        return "ticket " + bookingId + " rendered by " + Thread.currentThread().getName();
    }
}

// For example:
// ticket B1 rendered by pool-1-thread-1
// ticket B2 rendered by pool-1-thread-2
// ticket B3 rendered by pool-1-thread-2
// ticket B4 rendered by pool-1-thread-1`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Two threads rendered all four tickets. The lines always come out in the order B1 to B4, because the code calls `get()` on the futures in that order. Which thread rendered which ticket can vary: whichever worker is free takes the next task. Names like `pool-1-thread-1` come from the pool’s default thread factory.\n\nShutting a pool down has a few parts, and each one matters. The pool’s threads are not daemon threads, and the JVM keeps running while any non-daemon thread is alive. A forgotten pool can stop the program from exiting.',
    },
    {
      kind: 'table',
      columns: ['Method', 'What it does'],
      rows: [
        ['`shutdown()`', 'Stops accepting new tasks. Tasks already submitted still run. Returns at once, without waiting.'],
        ['`awaitTermination(time, unit)`', 'Waits until all tasks have finished after a shutdown, or until the time runs out. Returns whether the pool finished.'],
        ['`shutdownNow()`', 'Tries to stop running tasks, usually by interrupting their threads, and returns the tasks that never started. A task that ignores interrupts may keep running.'],
        ['`close()` (Java 19 and later)', '`shutdown()` plus waiting until every task has finished. Used by try-with-resources.'],
      ],
    },
    {
      kind: 'text',
      text: 'How many threads should a pool have? For tasks that keep the processor busy, such as resizing images, more threads than cores only adds switching, so a common starting point is the core count, `Runtime.getRuntime().availableProcessors()`. For tasks that mostly wait on a network or disk, many more threads can be useful. Measure with your real workload before settling on a number.\n\n**A pool is a fixed team of cooks: hire them once, and keep them busy.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Virtual threads (Java 21)',
      text: 'Java 21 added **virtual threads**: threads managed by the JVM instead of the operating system. When a virtual thread blocks, typically on I/O, the JVM unmounts it from its carrier (an ordinary platform thread), which is then free to run other virtual threads. That makes one thread per task affordable again, even for many thousands of waiting tasks: use `Executors.newVirtualThreadPerTaskExecutor()`. Oracle’s guide says they "are not faster threads": they give you scale, not speed, and should never be pooled. Races and locks work exactly as in this course. One Java 21 limit: a virtual thread that blocks inside `synchronized` stays pinned to its carrier. Java 24 removed that limit (JEP 491); native methods and foreign functions still pin.',
    },
    { kind: 'heading', text: 'Futures: results that arrive later' },
    {
      kind: 'text',
      text: 'A `Future` from a pool can only be waited on. `CompletableFuture` adds a second option: describe what to do when the result arrives, and combine several results. The booking page needs two numbers from two different services: how many seats are left, and the fare. Asked one after the other, the page takes as long as both calls added together. Started together, it takes about as long as the slower one, like ordering at two food counters at once and collecting both trays.\n\n`supplyAsync` starts a task and returns a `CompletableFuture`. By default it runs on a shared pool, `ForkJoinPool.commonPool()`. For blocking calls like these, many teams pass their own executor as a second argument, so slow calls do not tie up the shared pool. `thenCombine` builds a new future from two others, and `join()` waits for the result. Here are the two calls, step by step.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two calls started together',
        width: 800,
        height: 400,
        nodes: [futureCode, seatingService, fareService],
        edges: [
          { id: 'c-s', from: 'code', to: 'seating' },
          { id: 'c-f', from: 'code', to: 'fare' },
        ],
        steps: [
          {
            title: 'Two numbers for one page',
            caption: 'The booking page for Saturday’s train needs the seats left and the fare. They come from two services that know nothing about each other.',
            focus: ['code', 'seating', 'fare'],
            inspect: [{ label: 'Clock', content: 't = 0 ms', language: 'text' }],
          },
          {
            title: 'Both calls start at once',
            caption: 'Two `supplyAsync` calls start both requests, each on a thread from the shared pool. Each returns a `CompletableFuture` straight away, so your code is not stuck behind the first call.',
            focus: ['code', 'seating', 'fare'],
            activeEdges: ['c-s', 'c-f'],
            packets: [
              { path: ['code', 'seating'], label: 'seats left?' },
              { path: ['code', 'fare'], label: 'fare?' },
            ],
            inspect: [{ label: 'Clock', content: 't = 0 ms   both requests sent', language: 'text' }],
          },
          {
            title: 'One wait, not two',
            caption: 'Both services work at the same time, about 200 ms each. Your code has already called `thenCombine` and `join()`, so it waits once, for both.',
            focus: ['code', 'seating', 'fare'],
            nodeState: { code: { tone: 'warn', badge: 'join(): waiting' }, seating: { tone: 'busy', badge: 'working' }, fare: { tone: 'busy', badge: 'working' } },
            inspect: [{ label: 'Clock', content: 't = 100 ms   both still working', language: 'text' }],
          },
          {
            title: 'The seat count arrives',
            caption: 'The seating service answers: 42 seats left. That future is complete, but the page also needs the fare.',
            focus: ['code', 'seating'],
            activeEdges: ['c-s'],
            nodeState: { code: { tone: 'warn', badge: 'join(): waiting' }, fare: { tone: 'busy', badge: 'working' } },
            packets: [{ path: ['seating', 'code'], label: '42', tone: 'response' }],
            inspect: [{ label: 'Clock', content: 't = 200 ms   seatsLeft = 42', language: 'text' }],
          },
          {
            title: 'The fare arrives',
            caption: 'A moment later the fare service answers: 48,000 paise. Both futures are now complete.',
            focus: ['code', 'fare'],
            activeEdges: ['c-f'],
            nodeState: { code: { tone: 'warn', badge: 'join(): waiting' } },
            packets: [{ path: ['fare', 'code'], label: '48000', tone: 'response' }],
            inspect: [{ label: 'Clock', content: 't = 200 ms   farePaise = 48000', language: 'text' }],
          },
          {
            title: 'Combined, in about 200 ms',
            caption: '`thenCombine` runs its function on the two results, and `join()` returns the page text. One after the other, the calls would have taken about 400 ms. Together, the page waited only as long as the slower one.',
            focus: ['code', 'seating', 'fare'],
            nodeState: { code: { tone: 'ok', badge: 'page ready' } },
            inspect: [{ label: 'Output', content: '42 seats left, fare ₹480\ntook about 200 ms', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'This time there is a TypeScript tab, because JavaScript has a true equivalent. An async function returns a `Promise`, which is JavaScript’s future. `Promise.all` waits for several at once, and both requests wait on the network at the same time. The waiting overlaps, though JavaScript still runs your code on its single thread. The fare comes back in paise, as money does throughout this course.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Two 200 ms calls started together finish in about 200 ms, not 400.',
      code: `import java.util.concurrent.CompletableFuture;

public class Main {
    public static void main(String[] args) {
        long start = System.nanoTime();

        CompletableFuture<Integer> seatsLeft = CompletableFuture.supplyAsync(() -> fetchSeatsLeft("chennai-sat"));
        CompletableFuture<Long> fare = CompletableFuture.supplyAsync(() -> fetchFarePaise("chennai-sat"));
        String page = seatsLeft
                .thenCombine(fare, (seats, farePaise) -> seats + " seats left, fare ₹" + farePaise / 100)
                .join();

        long millis = (System.nanoTime() - start) / 1_000_000;
        System.out.println(page);
        System.out.println("took about " + Math.round(millis / 100.0) * 100 + " ms");
    }

    private static int fetchSeatsLeft(String trainId) {
        pause(200);  // a call to the seating service
        return 42;
    }

    private static long fetchFarePaise(String trainId) {
        pause(200);  // a call to the fare service
        return 48_000;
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
// 42 seats left, fare ₹480
// took about 200 ms`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchSeatsLeft(trainId: string): Promise<number> {
  await sleep(200); // a call to the seating service
  return 42;
}

async function fetchFarePaise(trainId: string): Promise<number> {
  await sleep(200); // a call to the fare service
  return 48_000;
}

const start = Date.now();
const [seats, farePaise] = await Promise.all([fetchSeatsLeft('chennai-sat'), fetchFarePaise('chennai-sat')]);
const page = \`\${seats} seats left, fare ₹\${farePaise / 100}\`;

const millis = Date.now() - start;
console.log(page);
console.log(\`took about \${Math.round(millis / 100) * 100} ms\`);

// For example:
// 42 seats left, fare ₹480
// took about 200 ms`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Both calls started at once, so their 200 ms waits overlapped and the page was ready in about 200 ms. Dividing 48000 paise by 100 gives ₹480 with nothing left over, so the integer division is exact. The timing line is “for example” in both languages, since a busy machine can add a little delay. If either call fails, `join()` throws a `CompletionException` that wraps the original error, and `Promise.all` rejects with the first error.\n\n**Start independent work together, then wait once.**',
    },
    { kind: 'heading', text: 'Read-write locks: many readers, one writer' },
    {
      kind: 'text',
      text: 'Think of the menu board in that restaurant. Fifty customers can read it at the same time, and none of them gets in another’s way. Only when the manager rewrites a price does everyone have to look away for a moment.\n\nThe seat map is like that. It is read on every page view but changes only on bookings. A plain lock makes readers wait for each other, though reading never harms other readers. A **read-write lock** has two modes. Any number of threads can hold the read lock together. The write lock is exclusive: a writer waits until all readers leave, and readers wait while a writer is in.\n\nJava’s `ReentrantReadWriteLock` gives you a `readLock()` and a `writeLock()`, each used with lock-try-finally as usual. Two rules from its documentation are worth knowing. You can downgrade, by taking the read lock while holding the write lock and then releasing the write lock. You cannot upgrade from read to write.',
    },
    {
      kind: 'text',
      text: 'The documentation also says a read-write lock is "typically worthwhile only when" the data is large, readers outnumber writers, and each operation costs more than the locking itself.\n\nThis block is Java only. On JavaScript’s single thread, reads never overlap with writes, so there is nothing for a read-write lock to do.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SeatMap.java',
      caption: 'Reads share the read lock; a booking takes the write lock alone.',
      code: `import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

public class SeatMap {
    private final Map<String, String> ownerBySeat = new HashMap<>();
    private final ReentrantReadWriteLock rwLock = new ReentrantReadWriteLock();
    private final Lock readLock = rwLock.readLock();
    private final Lock writeLock = rwLock.writeLock();

    public Optional<String> getOwner(String seatId) {
        readLock.lock();  // many threads can be here at once
        try {
            return Optional.ofNullable(ownerBySeat.get(seatId));
        } finally {
            readLock.unlock();
        }
    }

    public int getBookedCount() {
        readLock.lock();
        try {
            return ownerBySeat.size();
        } finally {
            readLock.unlock();
        }
    }

    public boolean book(String seatId, String customer) {
        writeLock.lock();  // waits until no reader or writer holds the lock
        try {
            if (ownerBySeat.containsKey(seatId)) {
                return false;
            }
            ownerBySeat.put(seatId, customer);
            return true;
        } finally {
            writeLock.unlock();
        }
    }
}`,
    },
    {
      kind: 'text',
      text: 'Here is the seat map at 10 am: two page views, Asha’s booking, then a third page view.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Readers share, the writer goes alone',
        width: 800,
        height: 420,
        nodes: [reader1, reader2, writerThread, reader3, seatMapObj],
        edges: [
          { id: 'r1-m', from: 'r1', to: 'map' },
          { id: 'r2-m', from: 'r2', to: 'map' },
          { id: 'w-m', from: 'w', to: 'map' },
          { id: 'r3-m', from: 'r3', to: 'map' },
        ],
        steps: [
          {
            title: 'One map, one read-write lock',
            caption: 'Seat S4-32 has no owner yet, and nobody holds either part of the lock. Four threads are about to use the map.',
            focus: ['r1', 'r2', 'w', 'r3', 'map'],
            nodeState: { map: { tone: 'ok', badge: 'lock: free' } },
            inspect: [{ label: 'rwLock', content: 'read lock holders = none\nwrite lock holder = none\nwaiting           = none', language: 'text' }],
          },
          {
            title: 'Two readers, together',
            caption: 'Two customers open the seat map at the same moment. Each `getOwner` takes the read lock, and both get it: readers do not block each other.',
            focus: ['r1', 'r2', 'map'],
            activeEdges: ['r1-m', 'r2-m'],
            nodeState: { r1: { tone: 'busy', badge: 'reading' }, r2: { tone: 'busy', badge: 'reading' }, map: { tone: 'busy', badge: 'read: 2' } },
            packets: [
              { path: ['r1', 'map'], label: 'getOwner(S4-32)' },
              { path: ['r2', 'map'], label: 'getOwner(S4-31)' },
            ],
            inspect: [{ label: 'rwLock', content: 'read lock holders = page view 1, page view 2\nwrite lock holder = none\nwaiting           = none', language: 'text' }],
          },
          {
            title: 'The booking waits for the readers',
            caption: 'Asha’s booking calls `writeLock.lock()`. Two readers are inside, so the writer waits until the room is empty.',
            focus: ['w', 'map'],
            activeEdges: ['w-m'],
            nodeState: { r1: { tone: 'busy', badge: 'reading' }, r2: { tone: 'busy', badge: 'reading' }, w: { tone: 'warn', badge: 'waiting' }, map: { tone: 'busy', badge: 'read: 2' } },
            packets: [{ path: ['w', 'map'], label: 'book(S4-32)' }],
            inspect: [{ label: 'rwLock', content: 'read lock holders = page view 1, page view 2\nwrite lock holder = none\nwaiting           = booking (write)', language: 'text' }],
          },
          {
            title: 'The readers leave',
            caption: 'Both reads finish and release the read lock. Both customers see S4-31 and S4-32 as free. Now nobody holds the lock.',
            focus: ['r1', 'r2', 'map'],
            activeEdges: ['r1-m', 'r2-m'],
            nodeState: { r1: { tone: 'ok', badge: 'done' }, r2: { tone: 'ok', badge: 'done' }, w: { tone: 'warn', badge: 'waiting' }, map: { tone: 'ok', badge: 'lock: free' } },
            packets: [
              { path: ['map', 'r1'], label: 'free', tone: 'response' },
              { path: ['map', 'r2'], label: 'free', tone: 'response' },
            ],
          },
          {
            title: 'The writer goes in alone',
            caption: 'The booking thread now gets the write lock. While it holds it, no reader and no other writer can get in.',
            focus: ['w', 'map'],
            activeEdges: ['w-m'],
            nodeState: { w: { tone: 'busy', badge: 'writing' }, map: { tone: 'busy', badge: 'write: booking' } },
            inspect: [{ label: 'rwLock', content: 'read lock holders = none\nwrite lock holder = booking\nwaiting           = none', language: 'text' }],
          },
          {
            title: 'A reader waits for the writer',
            caption: 'A third customer opens the map. A writer holds the lock, so even this reader waits. It can never see a booking that is half written.',
            focus: ['r3', 'map'],
            activeEdges: ['r3-m'],
            nodeState: { w: { tone: 'busy', badge: 'writing' }, r3: { tone: 'warn', badge: 'waiting' }, map: { tone: 'busy', badge: 'write: booking' } },
            packets: [{ path: ['r3', 'map'], label: 'getOwner(S4-32)' }],
            inspect: [{ label: 'rwLock', content: 'read lock holders = none\nwrite lock holder = booking\nwaiting           = page view 3 (read)', language: 'text' }],
          },
          {
            title: 'Check and write, under one lock',
            caption: 'Inside the write lock, `book` sees that S4-32 has no owner and puts Asha in. It returns `true` and releases the write lock in `finally`.',
            focus: ['w', 'map'],
            activeEdges: ['w-m'],
            nodeState: { w: { tone: 'ok', badge: 'booked' }, r3: { tone: 'warn', badge: 'waiting' }, map: { tone: 'ok', badge: 'lock: free' } },
            packets: [{ path: ['map', 'w'], label: 'true', tone: 'response' }],
            inspect: [{ label: 'ownerBySeat', content: 'S4-32 -> Asha', language: 'text' }],
          },
          {
            title: 'The reader sees the new owner',
            caption: 'The waiting reader takes the read lock and finds Asha’s name. Readers shared the map freely; the one writer had it to itself, and nobody saw anything in between.',
            focus: ['r3', 'map'],
            activeEdges: ['r3-m'],
            nodeState: { r3: { tone: 'busy', badge: 'reading' }, map: { tone: 'busy', badge: 'read: 1' } },
            packets: [{ path: ['map', 'r3'], label: 'Asha', tone: 'response' }],
            inspect: [{ label: 'rwLock', content: 'read lock holders = page view 3\nwrite lock holder = none\nwaiting           = none', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice that `book` does its check and its write under the write lock. Checking under the read lock and then taking the write lock would reopen the check-then-act gap, and the documentation rules out upgrading anyway.\n\nA read-write lock is not always the best tool. For a map, `ConcurrentHashMap` from the previous lesson is usually simpler and faster. For data that changes rarely, another option is to keep an immutable snapshot in a `volatile` field or an `AtomicReference`, and replace it with a new snapshot on each change. Readers then need no lock at all. `CopyOnWriteArrayList` works this way for lists.\n\n**Readers share; a writer waits for the room to empty.**',
    },
    { kind: 'heading', text: 'The same patterns in TypeScript' },
    {
      kind: 'text',
      text: 'In JavaScript, producer-consumer becomes an async queue. Producers push jobs into an array, and a consumer loop awaits the next job, using a promise that resolves when one arrives. A limit on how many jobs run at once, like the `Limiter` in [Locks, semaphores and deadlocks](lesson:locks-and-synchronization), plays the role of a pool size. That handles I/O-heavy work, such as sending SMS messages, very well, because the waiting overlaps.\n\nFor work that keeps the processor busy, such as rendering PDF tickets, the single thread is the limit. Node.js’s `worker_threads` documentation says workers are useful for CPU-intensive JavaScript but do not help much with I/O. A pool of workers fed from a queue is then the same shape as a Java thread pool, with messages instead of shared objects.',
    },
    {
      kind: 'table',
      columns: ['Pattern', 'Problem it solves', 'Java', 'TypeScript'],
      rows: [
        ['Producer-consumer', 'Hand work to others without waiting, at a pace they can handle', '`BlockingQueue` (`ArrayBlockingQueue`), poison pill', 'An async queue; a message queue between workers'],
        ['Thread pool', 'Run many tasks on a bounded set of reused threads', '`ExecutorService`, `newFixedThreadPool`', 'A concurrency limit for async work; a worker pool for CPU work'],
        ['Future', 'Start work now, use the result later, combine results', '`Future`, `CompletableFuture`', '`Promise`, `Promise.all`'],
        ['Read-write lock', 'Many readers, rare writers, expensive reads', '`ReentrantReadWriteLock`', 'Not needed on one thread'],
      ],
    },
    {
      kind: 'think',
      question: 'The SMS provider goes down for ten minutes at 10 am. What happens to the booking threads with an `ArrayBlockingQueue` of capacity 100, and what would happen with a queue that has no limit?',
      answer: 'With capacity 100, the queue fills within moments, and then every `put` blocks. Bookings stall, which is visible and pushes the problem back to the callers. You might prefer `offer(job, 50, TimeUnit.MILLISECONDS)` and, if it returns false, record the SMS as “to retry later” so bookings keep working. With no limit, nothing blocks: jobs pile up in memory for ten minutes, and a long outage can run the program out of memory. A bound turns a hidden failure into a visible decision.',
    },
    {
      kind: 'think',
      question: 'Why does the thread pool demo print the tickets in order B1, B2, B3, B4, even though B3 may finish before B2?',
      answer: 'Because the code calls `get()` on the futures in the order they were submitted. If B3 finishes first, its result simply waits inside its future until the loop reaches it, like a tray waiting at the counter for its token to be called. The order of the output follows the order of the `get()` calls, not the order in which tasks finished. To handle results as they complete, `CompletableFuture` callbacks or an `ExecutorCompletionService` are the usual tools.',
    },
  ],
  takeaways: [
    'Producer-consumer puts a thread-safe queue between those who create work and those who do it. A bounded `BlockingQueue` gives back-pressure; a poison pill stops consumers cleanly.',
    'A thread pool (`ExecutorService`) reuses a fixed set of threads. Always shut it down: `close()` with try-with-resources, or `shutdown()` and `awaitTermination()`.',
    'A `Future` stands for a result that arrives later. `CompletableFuture` and `Promise.all` combine independent calls, so the total time is about that of the slowest.',
    'Java 21 virtual threads make a thread per waiting task affordable. They are not faster, and they should not be pooled.',
    'A read-write lock lets readers share while writers run alone. It pays off only for large data read far more often than written; `ConcurrentHashMap` or immutable snapshots are often simpler.',
  ],
  explainIt:
    'For background work like ticket SMS messages, I use producer-consumer: booking threads put jobs on a bounded `BlockingQueue`, like tickets on a kitchen rail, and a consumer thread sends them. The bound gives back-pressure, and a poison pill lets the consumer finish the queue and stop. I run tasks on an `ExecutorService` instead of creating threads, and always shut it down. When I need results from several independent calls, I start them together with `CompletableFuture` or `Promise.all`, so the total time is about the slowest call. On Java 21, for many tasks that mostly wait on I/O, virtual threads with a thread-per-task executor are a good fit. For data read far more often than written, a read-write lock or an immutable snapshot lets readers proceed without waiting for each other.',
  references: [
    {
      title: 'BlockingQueue (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/BlockingQueue.html',
      source: 'Java SE 21 API documentation',
      note: 'The four styles of each operation, capacity, poison objects, and a producer-consumer example.',
    },
    {
      title: 'ExecutorService (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ExecutorService.html',
      source: 'Java SE 21 API documentation',
      note: '`shutdown`, `shutdownNow`, `awaitTermination` and `close`, with the recommended two-phase shutdown code.',
    },
    {
      title: 'Virtual Threads',
      url: 'https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html',
      source: 'Oracle Java SE 21 Core Libraries guide',
      note: 'How virtual threads are scheduled, when they help, and why they should not be pooled.',
    },
    {
      title: 'Virtual Threads (Java SE 24)',
      url: 'https://docs.oracle.com/en/java/javase/24/core/virtual-threads.html',
      source: 'Oracle Java SE 24 Core Libraries guide',
      note: 'The same guide for Java 24, where only native methods and foreign functions still pin a virtual thread.',
    },
    {
      title: 'CompletableFuture (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html',
      source: 'Java SE 21 API documentation',
      note: '`supplyAsync`, `thenCombine`, `join` and the default executor for async tasks.',
    },
    {
      title: 'ReentrantReadWriteLock (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantReadWriteLock.html',
      source: 'Java SE 21 API documentation',
      note: 'Read and write modes, downgrading, why upgrading is not possible, and when the lock pays off.',
    },
  ],
});
