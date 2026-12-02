import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const cScheduler: DiagramNode = {
  id: 'sched',
  label: 'TaskScheduler',
  kind: 'class',
  x: 150,
  y: 130,
  members: [
    '- queue: TaskQueue',
    '- clock: Clock',
    '- workers: Executor',
    '- nextSequence: long',
    '---',
    '+ schedule(...)',
    '+ scheduleAtFixedRate(...)',
    '+ scheduleWithFixedDelay(...)',
    '+ runDueTasks(): int',
    '+ nextRunAtMillis(): OptionalLong',
    '+ awaitDueTask(): void',
  ],
  info: '**TaskScheduler** is the nurse with the chart: the class callers use. It decides *when* each task runs. The three `schedule` methods each take a name, an action and timing values, and return a `ScheduledTask`. `nextSequence` numbers tasks in the order they are scheduled.',
};

const cQueue: DiagramNode = {
  id: 'queue',
  label: 'TaskQueue',
  kind: 'class',
  x: 150,
  y: 420,
  members: ['- heap: PriorityQueue<ScheduledTask>', '---', '+ add(task: ScheduledTask): void', '+ peek(): Optional<ScheduledTask>', '+ remove(): ScheduledTask'],
  hidden: true,
  info: '**TaskQueue** is the chart: waiting tasks ordered by next run time, earliest first. It is a min-heap, so adding and removing take O(log n) time.',
};

const cTask: DiagramNode = {
  id: 'task',
  label: 'ScheduledTask',
  kind: 'class',
  x: 520,
  y: 408,
  members: [
    '- name: String',
    '- action: Runnable',
    '- repeat: Repeat',
    '- intervalMillis: long',
    '- sequence: long',
    '- nextRunAtMillis: long',
    '- cancelled: boolean',
    '---',
    '+ cancel(): void',
    '+ isCancelled(): boolean',
    '~ prepareNextRun(finishedAt: long): boolean',
  ],
  hidden: true,
  info: '**ScheduledTask** is one line on the chart: a piece of work (`action`) and its timing. `sequence` breaks ties between tasks due at the same moment. Callers keep the task as a handle, so they can cancel it later, the way Priya’s payment cancels her reminder.',
};

const cRepeat: DiagramNode = {
  id: 'repeat',
  label: 'Repeat',
  kind: 'class',
  stereotype: 'enum',
  x: 740,
  y: 170,
  members: ['ONCE', 'FIXED_RATE', 'FIXED_DELAY'],
  hidden: true,
  info: '**Repeat** lists the three kinds of timing: run once, run at a fixed rate, or run with a fixed delay between runs.',
};

const cClock: DiagramNode = {
  id: 'clock',
  label: 'Clock',
  kind: 'class',
  stereotype: 'interface',
  x: 420,
  y: 50,
  members: ['+ nowMillis(): long'],
  hidden: true,
  info: '**Clock** is where the scheduler gets the time. Tests pass a manual clock; production passes one that never jumps.',
};

const cExecutor: DiagramNode = {
  id: 'exec',
  label: 'Executor',
  kind: 'class',
  stereotype: 'interface',
  x: 470,
  y: 245,
  members: ['+ execute(task: Runnable): void'],
  hidden: true,
  info: '**Executor** is `java.util.concurrent.Executor` from the JDK, the nurses who give the doses. It decides *where* a task runs: on a pool thread, a new thread, or the calling thread.',
};

const cManualClock: DiagramNode = {
  id: 'manual',
  label: 'ManualClock',
  kind: 'class',
  x: 680,
  y: 58,
  members: ['- nowMillis: long', '---', '+ advance(millis: long): void'],
  hidden: true,
  info: '**ManualClock** is the clock for tests and the demo. It implements `Clock`, and its time moves only when someone calls `advance`.',
};

const cDispatcher: DiagramNode = {
  id: 'disp',
  label: 'Dispatcher',
  kind: 'class',
  x: 450,
  y: 150,
  members: ['- scheduler: TaskScheduler', '---', '+ run(): void'],
  hidden: true,
  info: '**Dispatcher** is the nurse resting until the top line is due. It implements `Runnable` and runs on its own thread: wait for the next due task, run what is due, repeat.',
};

/* ---------- Diagram 2: the demo, step by step ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the run loop',
  kind: 'generic',
  x: 120,
  y: 250,
  info: 'The loop that drives the scheduler. In the demo it jumps the manual clock to the next run time. In production, a dispatcher thread sleeps until then instead.',
};

const rClock: DiagramNode = {
  id: 'clock',
  label: 'clock: ManualClock',
  kind: 'object',
  x: 120,
  y: 80,
  w: 200,
  info: 'The demo clock, in milliseconds. Tasks move it forward to pretend they take time: each heartbeat and each fetch "takes" 500 ms.',
};

const rSched: DiagramNode = {
  id: 'sched',
  label: 'scheduler: TaskScheduler',
  kind: 'object',
  x: 400,
  y: 250,
  w: 240,
  info: 'The scheduler object. It takes due tasks out of the queue, hands them to the executor, and puts repeating tasks back with their next run time.',
};

const rQueue: DiagramNode = {
  id: 'queue',
  label: 'queue: TaskQueue',
  kind: 'object',
  x: 670,
  y: 110,
  w: 200,
  info: 'The chart: waiting tasks, earliest first. The inspect panels list them as `time name`.',
};

const rWorker: DiagramNode = {
  id: 'worker',
  label: 'workers: Executor',
  kind: 'object',
  x: 670,
  y: 370,
  w: 200,
  info: 'In the demo, an executor that runs each task at once on the calling thread. In production, a fixed pool of threads.',
};

/* ---------- Diagram 3: the dispatcher on real time ---------- */

const tMain: DiagramNode = {
  id: 'main',
  label: 'main thread',
  sublabel: 'the wiring code',
  kind: 'generic',
  x: 120,
  y: 80,
  w: 150,
  info: 'The thread that runs the wiring code: it starts the dispatcher, schedules the heartbeat, sleeps for 350 ms and then stops everything.',
};

const tDisp: DiagramNode = {
  id: 'disp',
  label: 'dispatcher thread',
  sublabel: 'Dispatcher.run',
  kind: 'generic',
  x: 120,
  y: 320,
  w: 180,
  info: 'The thread created with `new Thread(new Dispatcher(scheduler), "dispatcher")`. It only ever waits for the next due task and hands due tasks to the pool.',
};

const tSched: DiagramNode = {
  id: 'sched',
  label: 'scheduler: TaskScheduler',
  kind: 'object',
  x: 410,
  y: 200,
  w: 240,
  info: 'The scheduler object. Every method that touches the queue is `synchronized`, so one thread at a time holds its lock.',
};

const tQueue: DiagramNode = {
  id: 'queue',
  label: 'queue: TaskQueue',
  kind: 'object',
  x: 680,
  y: 80,
  w: 200,
  info: 'The waiting tasks. Times here count from the moment the heartbeat is scheduled, t = 0.',
};

const tPool: DiagramNode = {
  id: 'pool',
  label: 'workers: 4 threads',
  kind: 'object',
  x: 680,
  y: 320,
  w: 200,
  info: 'The `ExecutorService` from `Executors.newFixedThreadPool(4)`. Task code runs on these threads, never on the dispatcher.',
};

/* ---------- Code ---------- */

const clockJava = `@FunctionalInterface
public interface Clock {
    long nowMillis();
}`;

const clockTs = `interface Clock {
  nowMillis(): number;
}`;

const manualClockJava = `public class ManualClock implements Clock {
    private long nowMillis;

    public ManualClock(long startMillis) {
        this.nowMillis = startMillis;
    }

    @Override
    public long nowMillis() {
        return nowMillis;
    }

    public void advance(long millis) {
        if (millis < 0) {
            throw new IllegalArgumentException("time cannot go backwards: " + millis);
        }
        nowMillis += millis;
    }
}`;

const manualClockTs = `class ManualClock implements Clock {
  private now: number;

  constructor(startMillis: number) {
    this.now = startMillis;
  }

  nowMillis(): number {
    return this.now;
  }

  advance(millis: number): void {
    if (millis < 0) {
      throw new RangeError(\`time cannot go backwards: \${millis}\`);
    }
    this.now += millis;
  }
}`;

const repeatJava = `public enum Repeat {
    ONCE,
    FIXED_RATE,
    FIXED_DELAY
}`;

const repeatTs = `type Repeat = 'ONCE' | 'FIXED_RATE' | 'FIXED_DELAY';`;

const taskJava = `public class ScheduledTask {
    private final String name;
    private final Runnable action;
    private final Repeat repeat;
    private final long intervalMillis;
    private final long sequence;
    private long nextRunAtMillis;
    private volatile boolean cancelled;

    ScheduledTask(String name, Runnable action, Repeat repeat,
                  long firstRunAtMillis, long intervalMillis, long sequence) {
        this.name = name;
        this.action = action;
        this.repeat = repeat;
        this.nextRunAtMillis = firstRunAtMillis;
        this.intervalMillis = intervalMillis;
        this.sequence = sequence;
    }

    public String getName() {
        return name;
    }

    public long getNextRunAtMillis() {
        return nextRunAtMillis;
    }

    public long getSequence() {
        return sequence;
    }

    public boolean isCancelled() {
        return cancelled;
    }

    public void cancel() {
        cancelled = true;
    }

    void run() {
        action.run();
    }

    /** Called after a run. Moves the next run time and says whether to run again. */
    boolean prepareNextRun(long finishedAtMillis) {
        if (cancelled) {
            return false;
        }
        return switch (repeat) {
            case ONCE -> false;
            case FIXED_RATE -> {
                nextRunAtMillis += intervalMillis;
                yield true;
            }
            case FIXED_DELAY -> {
                nextRunAtMillis = finishedAtMillis + intervalMillis;
                yield true;
            }
        };
    }
}`;

const taskTs = `class ScheduledTask {
  private readonly name: string;
  private readonly action: () => void;
  private readonly repeat: Repeat;
  private readonly intervalMillis: number;
  private readonly sequence: number;
  private nextRunAtMillis: number;
  private cancelled = false;

  constructor(name: string, action: () => void, repeat: Repeat,
              firstRunAtMillis: number, intervalMillis: number, sequence: number) {
    this.name = name;
    this.action = action;
    this.repeat = repeat;
    this.nextRunAtMillis = firstRunAtMillis;
    this.intervalMillis = intervalMillis;
    this.sequence = sequence;
  }

  getName(): string {
    return this.name;
  }

  getNextRunAtMillis(): number {
    return this.nextRunAtMillis;
  }

  getSequence(): number {
    return this.sequence;
  }

  isCancelled(): boolean {
    return this.cancelled;
  }

  cancel(): void {
    this.cancelled = true;
  }

  run(): void {
    this.action();
  }

  /** Called after a run. Moves the next run time and says whether to run again. */
  prepareNextRun(finishedAtMillis: number): boolean {
    if (this.cancelled) {
      return false;
    }
    switch (this.repeat) {
      case 'ONCE':
        return false;
      case 'FIXED_RATE':
        this.nextRunAtMillis += this.intervalMillis;
        return true;
      case 'FIXED_DELAY':
        this.nextRunAtMillis = finishedAtMillis + this.intervalMillis;
        return true;
    }
  }
}`;

const queueJava = `import java.util.Comparator;
import java.util.Optional;
import java.util.PriorityQueue;

public class TaskQueue {
    // Earliest next run time first; on a tie, the task scheduled first.
    private final PriorityQueue<ScheduledTask> heap = new PriorityQueue<>(
            Comparator.comparingLong(ScheduledTask::getNextRunAtMillis)
                    .thenComparingLong(ScheduledTask::getSequence));

    public void add(ScheduledTask task) {
        heap.add(task);
    }

    public Optional<ScheduledTask> peek() {
        return Optional.ofNullable(heap.peek());
    }

    public ScheduledTask remove() {
        return heap.remove();
    }
}`;

const queueTs = `class TaskQueue {
  // A binary min-heap in an array: the children of index i are at 2i+1 and 2i+2.
  private readonly heap: ScheduledTask[] = [];

  add(task: ScheduledTask): void {
    this.heap.push(task);
    let i = this.heap.length - 1;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (!this.runsBefore(this.heap[i], this.heap[parent])) {
        break;
      }
      this.swap(i, parent);
      i = parent;
    }
  }

  peek(): ScheduledTask | null {
    return this.heap[0] ?? null;
  }

  remove(): ScheduledTask {
    const top = this.heap[0];
    if (top === undefined) {
      throw new Error('queue is empty');
    }
    const last = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.siftDown();
    }
    return top;
  }

  private siftDown(): void {
    let i = 0;
    for (;;) {
      const left = 2 * i + 1;
      const right = left + 1;
      let first = i;
      if (left < this.heap.length && this.runsBefore(this.heap[left], this.heap[first])) {
        first = left;
      }
      if (right < this.heap.length && this.runsBefore(this.heap[right], this.heap[first])) {
        first = right;
      }
      if (first === i) {
        return;
      }
      this.swap(i, first);
      i = first;
    }
  }

  // Earliest next run time first; on a tie, the task scheduled first.
  private runsBefore(a: ScheduledTask, b: ScheduledTask): boolean {
    if (a.getNextRunAtMillis() !== b.getNextRunAtMillis()) {
      return a.getNextRunAtMillis() < b.getNextRunAtMillis();
    }
    return a.getSequence() < b.getSequence();
  }

  private swap(i: number, j: number): void {
    const tmp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = tmp;
  }
}`;

const schedulerJava = `import java.util.ArrayList;
import java.util.List;
import java.util.OptionalLong;
import java.util.concurrent.Executor;

public class TaskScheduler {
    private final TaskQueue queue = new TaskQueue();
    private final Clock clock;
    private final Executor workers;
    private long nextSequence = 0;

    public TaskScheduler(Clock clock, Executor workers) {
        this.clock = clock;
        this.workers = workers;
    }

    public ScheduledTask schedule(String name, Runnable action, long delayMillis) {
        return add(name, action, Repeat.ONCE, delayMillis, 0);
    }

    public ScheduledTask scheduleAtFixedRate(String name, Runnable action,
                                             long initialDelayMillis, long periodMillis) {
        requirePositive(periodMillis, "period");
        return add(name, action, Repeat.FIXED_RATE, initialDelayMillis, periodMillis);
    }

    public ScheduledTask scheduleWithFixedDelay(String name, Runnable action,
                                                long initialDelayMillis, long delayMillis) {
        requirePositive(delayMillis, "delay");
        return add(name, action, Repeat.FIXED_DELAY, initialDelayMillis, delayMillis);
    }

    /** Hands every task that is due to the workers. Returns how many it handed over. */
    public int runDueTasks() {
        List<ScheduledTask> due = takeDueTasks();
        for (ScheduledTask task : due) {
            workers.execute(() -> runTask(task));
        }
        return due.size();
    }

    /** When the earliest waiting task is due, or empty when nothing is waiting. */
    public synchronized OptionalLong nextRunAtMillis() {
        Optional<ScheduledTask> head = queue.peek();
        return head.isPresent() ? OptionalLong.of(head.get().getNextRunAtMillis()) : OptionalLong.empty();
    }

    /** Blocks until the earliest task is due. A newly added task wakes it early. */
    public synchronized void awaitDueTask() throws InterruptedException {
        while (true) {
            Optional<ScheduledTask> head = queue.peek();
            if (head.isEmpty()) {
                wait();
                continue;
            }
            long waitMillis = head.get().getNextRunAtMillis() - clock.nowMillis();
            if (waitMillis <= 0) {
                return;
            }
            wait(waitMillis);
        }
    }

    private synchronized ScheduledTask add(String name, Runnable action, Repeat repeat,
                                           long delayMillis, long intervalMillis) {
        long firstRunAt = clock.nowMillis() + Math.max(0, delayMillis);
        ScheduledTask task = new ScheduledTask(name, action, repeat, firstRunAt, intervalMillis, nextSequence++);
        queue.add(task);
        notifyAll();
        return task;
    }

    private synchronized List<ScheduledTask> takeDueTasks() {
        long now = clock.nowMillis();
        List<ScheduledTask> due = new ArrayList<>();
        while (queue.peek().filter(task -> task.getNextRunAtMillis() <= now).isPresent()) {
            ScheduledTask task = queue.remove();
            if (!task.isCancelled()) {
                due.add(task);
            }
        }
        return due;
    }

    private void runTask(ScheduledTask task) {
        try {
            task.run();
        } catch (RuntimeException e) {
            System.out.println(task.getName() + " failed (" + e.getMessage() + "); it will not run again");
            return;
        }
        reschedule(task);
    }

    private synchronized void reschedule(ScheduledTask task) {
        if (task.prepareNextRun(clock.nowMillis())) {
            queue.add(task);
            notifyAll();
        }
    }

    private static void requirePositive(long millis, String what) {
        if (millis <= 0) {
            throw new IllegalArgumentException(what + " must be positive: " + millis);
        }
    }
}`;

const schedulerTs = `interface Executor {
  execute(command: () => void): void;
}

class TaskScheduler {
  private readonly queue = new TaskQueue();
  private readonly clock: Clock;
  private readonly workers: Executor;
  private nextSequence = 0;
  private wakeUp: (() => void) | null = null;

  constructor(clock: Clock, workers: Executor) {
    this.clock = clock;
    this.workers = workers;
  }

  schedule(name: string, action: () => void, delayMillis: number): ScheduledTask {
    return this.add(name, action, 'ONCE', delayMillis, 0);
  }

  scheduleAtFixedRate(name: string, action: () => void,
                      initialDelayMillis: number, periodMillis: number): ScheduledTask {
    requirePositive(periodMillis, 'period');
    return this.add(name, action, 'FIXED_RATE', initialDelayMillis, periodMillis);
  }

  scheduleWithFixedDelay(name: string, action: () => void,
                         initialDelayMillis: number, delayMillis: number): ScheduledTask {
    requirePositive(delayMillis, 'delay');
    return this.add(name, action, 'FIXED_DELAY', initialDelayMillis, delayMillis);
  }

  /** Hands every task that is due to the workers. Returns how many it handed over. */
  runDueTasks(): number {
    const due = this.takeDueTasks();
    for (const task of due) {
      this.workers.execute(() => this.runTask(task));
    }
    return due.length;
  }

  /** When the earliest waiting task is due, or null when nothing is waiting. */
  nextRunAtMillis(): number | null {
    return this.queue.peek()?.getNextRunAtMillis() ?? null;
  }

  /** Resolves when the earliest task is due. A newly added task wakes it early. */
  awaitDueTask(): Promise<void> {
    return new Promise((resolve) => {
      const check = (): void => {
        const next = this.nextRunAtMillis();
        if (next !== null && next <= this.clock.nowMillis()) {
          this.wakeUp = null;
          resolve();
          return;
        }
        const timer = next === null ? undefined : setTimeout(check, next - this.clock.nowMillis());
        this.wakeUp = () => {
          clearTimeout(timer);
          check();
        };
      };
      check();
    });
  }

  private add(name: string, action: () => void, repeat: Repeat,
              delayMillis: number, intervalMillis: number): ScheduledTask {
    const firstRunAt = this.clock.nowMillis() + Math.max(0, delayMillis);
    const task = new ScheduledTask(name, action, repeat, firstRunAt, intervalMillis, this.nextSequence++);
    this.queue.add(task);
    this.wakeUp?.();
    return task;
  }

  private takeDueTasks(): ScheduledTask[] {
    const now = this.clock.nowMillis();
    const due: ScheduledTask[] = [];
    for (let head = this.queue.peek(); head !== null && head.getNextRunAtMillis() <= now; head = this.queue.peek()) {
      const task = this.queue.remove();
      if (!task.isCancelled()) {
        due.push(task);
      }
    }
    return due;
  }

  private runTask(task: ScheduledTask): void {
    try {
      task.run();
    } catch (e) {
      console.log(\`\${task.getName()} failed (\${(e as Error).message}); it will not run again\`);
      return;
    }
    this.reschedule(task);
  }

  private reschedule(task: ScheduledTask): void {
    if (task.prepareNextRun(this.clock.nowMillis())) {
      this.queue.add(task);
      this.wakeUp?.();
    }
  }
}

function requirePositive(millis: number, what: string): void {
  if (!Number.isInteger(millis) || millis <= 0) {
    throw new RangeError(\`\${what} must be positive: \${millis}\`);
  }
}`;

const mainJava = `public class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(0);
        Executor sameThread = Runnable::run;
        TaskScheduler scheduler = new TaskScheduler(clock, sameThread);

        ScheduledTask reminder = scheduler.schedule(
                "bill reminder", () -> work(clock, "bill reminder: ₹1,240 due today", 0), 12_000);
        scheduler.scheduleAtFixedRate(
                "heartbeat", () -> work(clock, "heartbeat", 500), 0, 3_000);
        scheduler.scheduleWithFixedDelay(
                "fetch bills", () -> work(clock, "fetch bills", 500), 1_000, 3_000);
        scheduler.schedule("Priya pays", () -> {
            work(clock, "Priya pays, reminder cancelled", 0);
            reminder.cancel();
        }, 7_000);

        runUntil(scheduler, clock, 13_000);
        System.out.println("next run at " + scheduler.nextRunAtMillis().getAsLong());
    }

    // A task body that prints when it starts and "takes" durationMillis of demo time.
    private static void work(ManualClock clock, String name, long durationMillis) {
        System.out.println("t=" + clock.nowMillis() + " " + name);
        clock.advance(durationMillis);
    }

    // What a dispatcher thread does, except that it jumps the clock instead of sleeping.
    private static void runUntil(TaskScheduler scheduler, ManualClock clock, long endMillis) {
        OptionalLong next = scheduler.nextRunAtMillis();
        while (next.isPresent() && next.getAsLong() <= endMillis) {
            long waitMillis = next.getAsLong() - clock.nowMillis();
            if (waitMillis > 0) {
                clock.advance(waitMillis);
            }
            scheduler.runDueTasks();
            next = scheduler.nextRunAtMillis();
        }
    }
}`;

const mainTs = `// A task body that prints when it starts and "takes" durationMillis of demo time.
function work(clock: ManualClock, name: string, durationMillis: number): void {
  console.log(\`t=\${clock.nowMillis()} \${name}\`);
  clock.advance(durationMillis);
}

// What a dispatcher does, except that it jumps the clock instead of sleeping.
function runUntil(scheduler: TaskScheduler, clock: ManualClock, endMillis: number): void {
  let next = scheduler.nextRunAtMillis();
  while (next !== null && next <= endMillis) {
    const waitMillis = next - clock.nowMillis();
    if (waitMillis > 0) {
      clock.advance(waitMillis);
    }
    scheduler.runDueTasks();
    next = scheduler.nextRunAtMillis();
  }
}

const clock = new ManualClock(0);
const sameThread: Executor = { execute: (command) => command() };
const scheduler = new TaskScheduler(clock, sameThread);

const reminder = scheduler.schedule(
  'bill reminder', () => work(clock, 'bill reminder: ₹1,240 due today', 0), 12_000);
scheduler.scheduleAtFixedRate(
  'heartbeat', () => work(clock, 'heartbeat', 500), 0, 3_000);
scheduler.scheduleWithFixedDelay(
  'fetch bills', () => work(clock, 'fetch bills', 500), 1_000, 3_000);
scheduler.schedule('Priya pays', () => {
  work(clock, 'Priya pays, reminder cancelled', 0);
  reminder.cancel();
}, 7_000);

runUntil(scheduler, clock, 13_000);
console.log(\`next run at \${scheduler.nextRunAtMillis()}\`);`;

const demoOutput = `t=0 heartbeat
t=1000 fetch bills
t=3000 heartbeat
t=4500 fetch bills
t=6000 heartbeat
t=7000 Priya pays, reminder cancelled
t=8000 fetch bills
t=9000 heartbeat
t=11500 fetch bills
t=12000 heartbeat
next run at 15000`;

/** Appends the demo's real output as comments, so both language tabs show it. */
function withOutput(code: string): string {
  const comments = demoOutput
    .split('\n')
    .map((line) => `// ${line}`)
    .join('\n');
  return `${code}\n\n// Output:\n${comments}`;
}

const dispatcherJava = `public class Dispatcher implements Runnable {
    private final TaskScheduler scheduler;

    public Dispatcher(TaskScheduler scheduler) {
        this.scheduler = scheduler;
    }

    @Override
    public void run() {
        try {
            while (!Thread.currentThread().isInterrupted()) {
                scheduler.awaitDueTask();
                scheduler.runDueTasks();
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}`;

const dispatcherTs = `class Dispatcher {
  private readonly scheduler: TaskScheduler;
  private running = false;

  constructor(scheduler: TaskScheduler) {
    this.scheduler = scheduler;
  }

  async start(): Promise<void> {
    this.running = true;
    while (this.running) {
      await this.scheduler.awaitDueTask();
      if (this.running) {
        this.scheduler.runDueTasks();
      }
    }
  }

  stop(): void {
    this.running = false;
  }
}`;

const wiringJava = `import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

Clock monotonic = () -> System.nanoTime() / 1_000_000;
ExecutorService workers = Executors.newFixedThreadPool(4);
TaskScheduler scheduler = new TaskScheduler(monotonic, workers);

Thread dispatcher = new Thread(new Dispatcher(scheduler), "dispatcher");
dispatcher.start();

scheduler.scheduleAtFixedRate("heartbeat", () -> System.out.println("beat"), 0, 100);
Thread.sleep(350);

dispatcher.interrupt();
dispatcher.join(); // the dispatcher has stopped handing out tasks
workers.shutdown();`;

const wiringTs = `const monotonic: Clock = { nowMillis: () => performance.now() };
const workers: Executor = { execute: (command) => setTimeout(command, 0) };
const scheduler = new TaskScheduler(monotonic, workers);

const dispatcher = new Dispatcher(scheduler);
void dispatcher.start();

scheduler.scheduleAtFixedRate('heartbeat', () => console.log('beat'), 0, 100);
setTimeout(() => dispatcher.stop(), 350);`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'On the 5th of the month, at 9 am sharp, Priya’s phone buzzes: “Your electricity bill of ₹1,240 is due today.” She never set that reminder. Her bill-payment app did, the day the bill arrived.\n\nBehind that one message, the app’s server runs a dozen small timed jobs. Every 3 seconds it tells a monitoring service “I’m alive”, so someone gets a call if it goes quiet. Every few seconds it asks the electricity board’s system for new bills. Every night it clears out OTPs nobody used, like the sweep in the [Key-Value Store](lesson:project-key-value-store). And whenever a bill arrives, it plans a reminder for 9 am on the due date.',
    },
    {
      kind: 'text',
      text: 'None of these jobs is hard. The hard part is *when*. The first idea is to give each job its own timer: one sleeping thread per reminder in Java, or one `setTimeout` per reminder in JavaScript. That’s fine for five jobs. With fifty thousand customers, you have fifty thousand timers and no single place to see what’s waiting, put it in order, or cancel one when Priya pays early.\n\nSo we’ll keep every job on one list, sorted by when it’s due, with one loop that waits for the top of the list. In this project you build that **task scheduler**. Java ships one as `ScheduledExecutorService`, and this design follows its behavior closely, so by the end you’ll understand the library class too.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The night nurse’s chart',
      text: 'Think of the nurse in charge of a hospital ward at night. She has one chart with every dose on it, sorted by time: Bed 4 at 10:00, Bed 2 at 10:30, Bed 7 at 11:00. She doesn’t stare at the clock. She looks at the top line and rests until then.\n\nWhen a dose is due, she hands it to whichever nurse is free and goes back to her chart. Some medicines say “every 8 hours”: 6 am, 2 pm, 10 pm, by the clock. Others say “4 hours after the last dose”, so if one dose is late, the next one moves too. When a doctor stops a medicine, she strikes it off. When its time comes round, she sees the line through it and skips it.',
    },
    {
      kind: 'table',
      caption: 'Every part of the ward has a partner in the scheduler.',
      columns: ['On the ward', 'In the scheduler'],
      rows: [
        ['The chart, sorted by time', '`TaskQueue`, a priority queue'],
        ['One line on the chart', 'A `ScheduledTask`'],
        ['The nurse in charge, resting until the top line is due', 'The dispatcher loop'],
        ['The nurses who give the doses', 'The worker pool, an `Executor`'],
        ['“Every 8 hours”, by the clock', 'Fixed rate'],
        ['“4 hours after the last dose”', 'Fixed delay'],
        ['Striking a medicine off', '`cancel()`'],
        ['Skipping a struck-off line when its time comes', 'Dropping a cancelled task as it leaves the queue'],
      ],
    },
    {
      kind: 'text',
      text: '**The chart decides when. The nurses do the work.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Delayed task', meaning: 'A task that runs once, after a given delay, like the timer you set for ten minutes after the pressure cooker’s first whistle. A delay of zero means “as soon as possible”.' },
        { term: 'Fixed rate', meaning: 'A repeating task whose start times are planned in advance: the first run, then every period after it (0, 3000, 6000 ms, and so on).' },
        { term: 'Fixed delay', meaning: 'A repeating task that waits a fixed time after each run *finishes* before starting the next one.' },
        { term: 'Priority queue', meaning: 'A collection that always hands back its smallest element first. Here, the task with the earliest run time.' },
        { term: 'Min-heap', meaning: 'The usual way to build a priority queue: a tree kept in an array, where every parent is no larger than its children, so the smallest element sits at the top.' },
        { term: 'Worker pool', meaning: 'A fixed set of threads that take tasks and run them, so a slow task never stops the scheduler itself.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'list',
      items: [
        '`schedule(name, action, delayMillis)` runs a task once, after a delay. Priya’s reminder is one of these: its delay is the time from now until 9 am on the due date.',
        '`scheduleAtFixedRate(name, action, initialDelayMillis, periodMillis)` repeats a task at planned start times, like the heartbeat.',
        '`scheduleWithFixedDelay(name, action, initialDelayMillis, delayMillis)` repeats a task with a fixed gap between one run’s end and the next run’s start, like fetching bills.',
        'Each `schedule` method returns a handle with `cancel()`. A cancelled task never starts again.',
        'Tasks run on a pool of worker threads, so several can run at the same time.',
        'Tests must be able to control time, so behavior can be checked at exact moments.',
        '**Out of scope:** calendar rules such as “every Monday at 9:00”, surviving a restart, and running across several machines. The Extensions section shows where each would fit.',
      ],
    },
    {
      kind: 'table',
      caption: 'Clarifying questions an interviewer expects, with the answers this design uses.',
      columns: ['Question', 'Answer here'],
      rows: [
        ['What if a run takes longer than its period?', 'The next run starts late. Two runs of the same task never overlap.'],
        ['What if a task throws an exception?', 'It is reported and never runs again. `ScheduledExecutorService` also stops a repeating task after an exception.'],
        ['Can two tasks be due at the same moment?', 'Yes. They start in the order they were scheduled.'],
        ['What does cancelling a running task do?', 'The current run finishes. The task is not scheduled again.'],
        ['How exact must the timing be?', 'A task never starts early. It may start a little late if every worker is busy.'],
      ],
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'table',
      columns: ['Class', 'Responsibility'],
      rows: [
        ['`TaskScheduler`', 'The public API. Decides *when* tasks run: takes due tasks out of the queue and puts repeating ones back.'],
        ['`ScheduledTask`', 'One task: its action, its kind of timing, its next run time, and whether it is cancelled. Doubles as the handle callers keep.'],
        ['`Repeat`', 'An enum of the three kinds of timing: `ONCE`, `FIXED_RATE`, `FIXED_DELAY`.'],
        ['`TaskQueue`', 'Waiting tasks ordered by next run time, earliest first.'],
        ['`Clock`', 'Where the time comes from. An interface, so tests can use a manual clock.'],
        ['`Executor`', 'Decides *where* a task runs: on a pool thread in production, on the calling thread in the demo. Java has this interface built in.'],
        ['`Dispatcher`', 'A loop on its own thread that waits for the next due time, then asks the scheduler to run what is due.'],
      ],
    },
    {
      kind: 'text',
      text: 'The most important line in that table is the split between `TaskScheduler` and `Executor`. The scheduler knows about time and order, like the nurse with the chart. The executor knows about threads, like the nurses who give the doses. Neither needs the other’s details. The JDK divides the work the same way: the Javadoc for `Executor` says it decouples task submission "from the mechanics of how each task will be run".',
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'text',
      text: 'Here’s the structure, one piece at a time. To keep the box narrow, the three `schedule` methods are shown as `schedule(...)`. Each takes a name, an action and timing values, and returns a `ScheduledTask`.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The task scheduler, class by class',
        width: 800,
        height: 520,
        nodes: [cScheduler, cQueue, cTask, cRepeat, cClock, cManualClock, cExecutor, cDispatcher],
        edges: [
          { id: 'sched-queue', from: 'sched', to: 'queue', relation: 'composition', fromLabel: '1', toLabel: '1', hidden: true },
          { id: 'queue-task', from: 'queue', to: 'task', relation: 'aggregation', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'task-repeat', from: 'task', to: 'repeat', relation: 'association', fromLabel: '*', toLabel: '1', hidden: true },
          { id: 'sched-clock', from: 'sched', to: 'clock', relation: 'association', toLabel: '1', hidden: true },
          { id: 'manual-clock', from: 'manual', to: 'clock', relation: 'implements', hidden: true },
          { id: 'sched-exec', from: 'sched', to: 'exec', relation: 'association', toLabel: '1', hidden: true },
          { id: 'disp-sched', from: 'disp', to: 'sched', relation: 'association', toLabel: '1', hidden: true },
        ],
        steps: [
          {
            title: 'The public API',
            caption: '`TaskScheduler` is what callers use: three ways to schedule, plus `runDueTasks`, `nextRunAtMillis` and `awaitDueTask` for whatever loop drives it. `nextSequence` counts the tasks scheduled so far.',
            focus: ['sched'],
          },
          {
            title: 'A queue ordered by time',
            caption: 'The scheduler owns one `TaskQueue`, the chart. It is created with the scheduler and never shared. That is composition, the filled diamond.',
            show: ['queue', 'sched-queue'],
            focus: ['sched', 'queue'],
            activeEdges: ['sched-queue'],
          },
          {
            title: 'Tasks wait in the queue',
            caption: 'The queue holds any number of `ScheduledTask` objects. The diamond is hollow because a task also lives outside the queue: the caller keeps it as a handle, and it leaves the queue while it runs. Each task gets its `sequence` from `nextSequence` when it is scheduled.',
            show: ['task', 'queue-task'],
            focus: ['queue', 'task'],
            activeEdges: ['queue-task'],
          },
          {
            title: 'Three kinds of timing',
            caption: 'Each task has one `Repeat` value. Only `prepareNextRun` looks at it, to work out the next run time after a run. The `~` sign means package-private: only the scheduler calls it.',
            show: ['repeat', 'task-repeat'],
            focus: ['task', 'repeat'],
            activeEdges: ['task-repeat'],
          },
          {
            title: 'Time comes from outside',
            caption: 'The scheduler reads the time through a `Clock` interface, so it never asks the computer directly. Production passes a clock that never jumps.',
            show: ['clock', 'sched-clock'],
            focus: ['sched', 'clock'],
            activeEdges: ['sched-clock'],
          },
          {
            title: 'A clock you move by hand',
            caption: '`ManualClock` implements `Clock`: a dashed line with a hollow triangle. Its time moves only when `advance` is called, which is how the demo makes a task “take” 500 ms without waiting.',
            show: ['manual', 'manual-clock'],
            focus: ['manual', 'clock'],
            activeEdges: ['manual-clock'],
          },
          {
            title: 'Threads come from outside too',
            caption: 'The scheduler hands each due task to an `Executor`. It never creates a thread itself. Swapping a pool of four threads for a pool of forty is a change to one constructor argument.',
            show: ['exec', 'sched-exec'],
            focus: ['sched', 'exec'],
            activeEdges: ['sched-exec'],
          },
          {
            title: 'The loop that drives it',
            caption: '`Dispatcher` holds the scheduler and runs on its own thread. Its `run` calls `awaitDueTask`, then `runDueTasks`, over and over until the thread is interrupted. The scheduler doesn’t know it exists.',
            show: ['disp', 'disp-sched'],
            focus: ['disp', 'sched'],
            activeEdges: ['disp-sched'],
          },
          {
            title: 'When versus where',
            caption: 'Read the picture as two questions. *When* does a task run? The scheduler, the queue, the clock and the dispatcher answer that. *Where* does it run? Only the executor knows.',
            focus: ['sched', 'queue', 'task', 'repeat', 'clock', 'manual', 'exec', 'disp'],
            activeEdges: ['sched-queue', 'queue-task', 'task-repeat', 'sched-clock', 'manual-clock', 'sched-exec', 'disp-sched'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flows' },
    {
      kind: 'text',
      text: 'The demo acts out a few seconds of the bill app’s server on a manual clock, with an executor that runs each task at once on the calling thread. Times are in milliseconds, and four tasks are scheduled, in this order:',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**The bill reminder** for Priya, once, at 12,000 ms. In real life it would be 9 am on the due date; here time is squeezed.',
        '**The heartbeat**, at a fixed rate of every 3000 ms, starting now.',
        '**Fetch bills**, with a fixed delay of 3000 ms, starting at 1000.',
        '**Priya pays** her bill at 7000, acted out by a one-off task that cancels the reminder.',
      ],
    },
    {
      kind: 'text',
      text: 'Each heartbeat and each fetch takes 500 ms of demo time. Watch the two repeating tasks: same number, 3000, but different meanings.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One scheduler, four tasks, fixed rate versus fixed delay',
        width: 800,
        height: 440,
        nodes: [rCode, rClock, rSched, rQueue, rWorker],
        edges: [
          { id: 'c-k', from: 'code', to: 'clock' },
          { id: 'c-s', from: 'code', to: 'sched' },
          { id: 's-q', from: 'sched', to: 'queue' },
          { id: 's-w', from: 'sched', to: 'worker' },
        ],
        steps: [
          {
            title: 'Four tasks are waiting',
            caption: 'The clock reads 0. Scheduling only adds tasks to the queue, so nothing has run yet. The queue keeps them in order of next run time, and the reminder, scheduled first, sits at the bottom.',
            focus: ['queue', 'clock'],
            nodeState: { clock: { badge: 't=0' } },
            inspect: [{ label: 'queue (time name)', content: '    0 heartbeat\n 1000 fetch bills\n 7000 Priya pays\n12000 bill reminder', language: 'text' }],
          },
          {
            title: 'The loop runs what is due',
            caption: 'The earliest task is due at 0, and the clock says 0. The loop calls `runDueTasks()`.',
            focus: ['code', 'sched'],
            activeEdges: ['c-s'],
            nodeState: { clock: { badge: 't=0' } },
            packets: [{ path: ['code', 'sched'], label: 'runDueTasks()' }],
          },
          {
            title: 'Take the due task out',
            caption: 'The scheduler removes every task whose time has come. Only the heartbeat is due. It leaves the queue while it runs.',
            focus: ['sched', 'queue'],
            activeEdges: ['s-q'],
            nodeState: { clock: { badge: 't=0' } },
            packets: [
              { path: ['sched', 'queue'], label: 'remove()', tone: 'data' },
              { path: ['queue', 'sched'], label: 'heartbeat', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'A worker runs it',
            caption: 'The scheduler hands the heartbeat to the executor, which runs it at once on the same thread. It prints, then “takes” 500 ms, so the clock now reads 500.',
            focus: ['sched', 'worker', 'clock'],
            activeEdges: ['s-w'],
            packets: [{ path: ['sched', 'worker'], label: 'execute(...)', tone: 'event' }],
            nodeState: { worker: { tone: 'busy', badge: 'heartbeat' }, clock: { badge: 't=500' } },
            inspect: [{ label: 'Console', content: 't=0 heartbeat', language: 'text' }],
          },
          {
            title: 'Fixed rate: next start is 0 + 3000',
            caption: 'The run finished at 500, but a fixed-rate task ignores that. Its next start is its previous *planned* start plus the period: 3000. Back into the queue it goes, and `runDueTasks()` returns 1: one task handed over.',
            focus: ['code', 'sched', 'queue'],
            activeEdges: ['s-q', 'c-s'],
            nodeState: { clock: { badge: 't=500' } },
            packets: [
              { path: ['sched', 'queue'], label: 'add(heartbeat)', tone: 'data' },
              { path: ['sched', 'code'], label: '1', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'queue (time name)', content: ' 1000 fetch bills\n 3000 heartbeat\n 7000 Priya pays\n12000 bill reminder', language: 'text' }],
          },
          {
            title: 'When is the next task due?',
            caption: 'Nothing else is due at 500. The loop asks `nextRunAtMillis()` and hears 1000: fetch bills, now at the head of the queue.',
            focus: ['code', 'sched'],
            activeEdges: ['c-s'],
            nodeState: { clock: { badge: 't=500' } },
            packets: [
              { path: ['code', 'sched'], label: 'nextRunAtMillis()' },
              { path: ['sched', 'code'], label: '1000', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Jump to the next run time',
            caption: 'The loop moves the clock forward by 1000 − 500 = 500 ms. A real dispatcher would sleep for those 500 ms instead.',
            focus: ['code', 'clock'],
            activeEdges: ['c-k'],
            packets: [{ path: ['code', 'clock'], label: 'advance(500)' }],
            nodeState: { clock: { badge: 't=1000' } },
          },
          {
            title: 'Fetch bills runs',
            caption: 'The loop calls `runDueTasks()` again, and the same moves repeat. Fetch bills is due, so it comes out of the queue and goes to the executor. It runs from 1000 to 1500.',
            focus: ['sched', 'worker', 'clock'],
            activeEdges: ['s-w'],
            packets: [{ path: ['sched', 'worker'], label: 'execute(...)', tone: 'event' }],
            nodeState: { worker: { tone: 'busy', badge: 'fetch bills' }, clock: { badge: 't=1500' } },
            inspect: [{ label: 'Console', content: 't=1000 fetch bills', language: 'text' }],
          },
          {
            title: 'Fixed delay: next start is 1500 + 3000',
            caption: 'A fixed-delay task counts from the *end* of its run. It finished at 1500, so it next starts at 4500. At a fixed rate it would have been 4000.',
            focus: ['sched', 'queue'],
            activeEdges: ['s-q'],
            nodeState: { clock: { badge: 't=1500' } },
            packets: [{ path: ['sched', 'queue'], label: 'add(fetch bills)', tone: 'data' }],
            inspect: [{ label: 'queue (time name)', content: ' 3000 heartbeat\n 4500 fetch bills\n 7000 Priya pays\n12000 bill reminder', language: 'text' }],
          },
          {
            title: 'At 7000, Priya pays early',
            caption: 'Skip ahead: the same rounds run the heartbeat at 3000 and 6000, and fetch bills at 4500. At 7000 Priya pays, and the one-off task calls `reminder.cancel()`. That only sets a flag, like a line through the chart. The reminder stays in the queue, still due at 12000.',
            focus: ['worker', 'queue'],
            nodeState: { worker: { tone: 'busy', badge: 'Priya pays' }, queue: { tone: 'warn', badge: '1 cancelled' }, clock: { badge: 't=7000' } },
            inspect: [
              { label: 'Console', content: 't=3000 heartbeat\nt=4500 fetch bills\nt=6000 heartbeat\nt=7000 Priya pays, reminder cancelled', language: 'text' },
              { label: 'queue (time name)', content: ' 8000 fetch bills\n 9000 heartbeat\n12000 bill reminder  (cancelled)', language: 'text' },
            ],
          },
          {
            title: 'At 12000, the struck-off reminder is dropped',
            caption: 'After runs at 8000, 9000 and 11500, two tasks are due at 12000: the reminder and the heartbeat. The reminder comes out first, because it was scheduled first. It is cancelled, so the scheduler throws it away, and Priya gets no message. The heartbeat runs.',
            focus: ['sched', 'queue', 'worker'],
            activeEdges: ['s-q', 's-w'],
            nodeState: { worker: { tone: 'busy', badge: 'heartbeat' }, clock: { badge: 't=12000' } },
            packets: [
              { path: ['queue', 'sched'], label: 'bill reminder', tone: 'error' },
              { path: ['sched', 'worker'], label: 'execute(...)', tone: 'event', delay: 1 },
            ],
            inspect: [
              { label: 'Console', content: 't=8000 fetch bills\nt=9000 heartbeat\nt=11500 fetch bills\nt=12000 heartbeat', language: 'text' },
              { label: 'queue (time name)', content: '15000 heartbeat\n15000 fetch bills', language: 'text' },
            ],
          },
          {
            title: 'The loop stops at 13000',
            caption: 'The loop asks once more and hears 15000, past the end of the demo, so it stops. The heartbeat kept its appointment every 3000 ms. Fetch bills kept 3000 ms of distance after each run. The reminder never fired.',
            focus: ['code', 'sched'],
            activeEdges: ['c-s'],
            nodeState: { clock: { badge: 't=12500' } },
            packets: [
              { path: ['code', 'sched'], label: 'nextRunAtMillis()' },
              { path: ['sched', 'code'], label: '15000', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'next run at 15000', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Both repeating tasks were given 3000 ms. In the timeline, the heartbeat starts every 3000 ms but fetch bills every 3500 ms. The electricity board’s system allows at most one call every 3 seconds. Why is fetch bills the fixed-delay task, and the heartbeat the fixed-rate one?',
      answer: 'Fixed delay guarantees at least 3000 ms between the end of one call and the start of the next, however long each call takes, so two calls never start closer than 3 seconds apart. A fixed-rate task tries to keep to its timetable, so after a slow run it can start the next run almost immediately to catch up, and that could break the board’s limit. The heartbeat is the opposite case. The monitor expects a beat on the clock, every 3 seconds, so fixed rate is the right fit for it.',
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'The blocks come in dependency order. First the clock, the same one-method interface as in the key-value store, so production code can pass a lambda as a clock.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Clock.java',
      caption: 'Where the scheduler gets the time.',
      code: clockJava,
      alternatives: [{ language: 'ts', filename: 'clock.ts', code: clockTs }],
    },
    {
      kind: 'text',
      text: 'The manual clock moves only when told to. In the demo, tasks call `advance` to pretend they take time.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ManualClock.java',
      caption: 'A clock for tests and demos.',
      code: manualClockJava,
      alternatives: [{ language: 'ts', filename: 'manualClock.ts', code: manualClockTs }],
    },
    {
      kind: 'text',
      text: 'The three kinds of timing. In TypeScript, a union of string literals plays the role of the enum.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Repeat.java',
      caption: 'Run once, at a fixed rate, or with a fixed delay.',
      code: repeatJava,
      alternatives: [{ language: 'ts', filename: 'repeat.ts', code: repeatTs }],
    },
    {
      kind: 'text',
      text: '`ScheduledTask` is one line on the chart. Three details matter.\n\n`sequence` is a number handed out in scheduling order. It breaks ties between tasks due at the same moment, which is why the reminder came out before the heartbeat at 12000.\n\n`cancelled` is `volatile` in Java. Priya’s payment may cancel the reminder on one thread while the scheduler reads the flag on another, and `volatile` makes the write visible to other threads (see [Designing Thread-Safe Classes](lesson:thread-safe-design)).\n\n`prepareNextRun` holds the one difference between fixed rate and fixed delay. Fixed rate adds the interval to the previous *planned* time. Fixed delay adds it to the time the run *finished*.',
    },
    {
      kind: 'text',
      text: 'In Java, the constructor, `run` and `prepareNextRun` have no access modifier, which makes them package-private: only classes in the same package, such as the scheduler, can call them. TypeScript has no package-private level, so they are ordinary methods there.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ScheduledTask.java',
      caption: 'One task, its timing, and the handle callers use to cancel it.',
      code: taskJava,
      alternatives: [{ language: 'ts', filename: 'scheduledTask.ts', code: taskTs }],
    },
    {
      kind: 'text',
      text: 'Now the chart itself. `TaskQueue` keeps waiting tasks in run-time order. Java’s `PriorityQueue` is a min-heap, and its Javadoc gives O(log n) time for adding and removing and constant time for `peek`. O(log n) means the work grows very slowly: about 17 steps for 100,000 tasks. The comparator orders by next run time, then by sequence.\n\nTypeScript has no built-in priority queue, so its version contains a small binary heap. `add` puts the task at the end and swaps it upward while it should run before its parent. `remove` takes the top, moves the last task into its place, and swaps that one downward.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      text: 'A heap only stays ordered if an element’s sort key never changes while the element is inside it. That is why `prepareNextRun` is called only after a task has been removed, and the task is added back afterward. Changing `nextRunAtMillis` on a task still in the heap would quietly break the order.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'TaskQueue.java',
      caption: 'Waiting tasks, earliest run time first.',
      code: queueJava,
      alternatives: [{ language: 'ts', filename: 'taskQueue.ts', code: queueTs }],
    },
    {
      kind: 'text',
      text: 'Now the scheduler. Follow one task through it: `add` puts it in the queue, `runDueTasks` takes it out when due and passes it to the executor, `runTask` runs it, and `reschedule` puts it back if it repeats.\n\nTwo rules keep it safe with many threads. Every method that touches the queue is `synchronized`, so one thread at a time changes it. And the task’s own code runs *outside* the lock, in `runTask`. A slow fetch must never stop other threads from scheduling.',
    },
    {
      kind: 'text',
      text: '`awaitDueTask` is for the dispatcher thread, the nurse resting until the top line is due. `wait` gives up the lock while waiting, and `notifyAll` in `add` and `reschedule` wakes the waiter early when an earlier task arrives.\n\nThe TypeScript version can’t block a thread, so its `awaitDueTask` returns a promise that resolves when the head is due, using a timer that `add` can reset. TypeScript also needs its own small `Executor` interface, declared at the top of its block; Java’s comes from `java.util.concurrent`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'TaskScheduler.java',
      caption: 'Deciding when tasks run, and handing them to the workers.',
      code: schedulerJava,
      alternatives: [{ language: 'ts', filename: 'taskScheduler.ts', code: schedulerTs }],
    },
    {
      kind: 'text',
      text: 'The demo uses an executor that runs each task immediately on the calling thread. In Java that is just `Runnable::run`. The Javadoc for `Executor` shows the same idea: an executor "can run the submitted task immediately in the caller’s thread". With one thread and a manual clock, the output is the same on every run. To act out Priya paying, the demo schedules one more one-off task that calls `reminder.cancel()`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The timeline from the diagram, run for real. The output is at the bottom, the same in both languages.',
      code: withOutput(mainJava),
      alternatives: [{ language: 'ts', filename: 'main.ts', code: withOutput(mainTs) }],
    },
    {
      kind: 'text',
      text: '**What just happened.** The heartbeat started at 0, 3000, 6000, 9000 and 12000: a fixed rate, on the clock, whatever each run cost. Fetch bills started at 1000, 4500, 8000 and 11500, 3500 apart: 3000 of delay plus 500 of work. The bill reminder never printed. Priya paid at 7000, the reminder was struck off, and at 12000 the scheduler dropped it without a word. Both repeating tasks are still waiting, next due at 15000.\n\n**Fixed rate keeps an appointment. Fixed delay keeps a distance.**',
    },
    { kind: 'heading', text: 'Running on real time' },
    {
      kind: 'text',
      text: 'In production, something must wait for real time to pass. That is the dispatcher: a loop on its own thread that waits for the next due task, runs what is due, and repeats. Interrupting the thread stops it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Dispatcher.java',
      caption: 'The loop that waits for due tasks in production.',
      code: dispatcherJava,
      alternatives: [{ language: 'ts', filename: 'dispatcher.ts', code: dispatcherTs }],
    },
    {
      kind: 'text',
      text: 'Wiring it up takes a few lines. The clock reads `System.nanoTime()`. Its Javadoc says it "can only be used to measure elapsed time and is not related to any other notion of system or wall-clock time", so setting the computer’s clock doesn’t move it. In TypeScript, `performance.now()` plays that role: MDN says the clock it counts from "never decreases and isn’t subject to adjustments". `setTimeout(command, 0)` runs each task on a later turn of the event loop.\n\nThe executor is a pool of four threads. On the way out, `join()` waits for the dispatcher to finish before the pool shuts down, because a pool that has been shut down accepts no new tasks. This prints `beat` about every 100 ms until it is stopped; the exact count depends on real timing.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Production wiring: a clock that never jumps, a pool of workers and a dispatcher thread.',
      code: wiringJava,
      alternatives: [{ language: 'ts', code: wiringTs }],
    },
    {
      kind: 'text',
      text: 'Here is what those lines do in the first moments, thread by thread. The walk-through follows the Java version; in TypeScript, a timer and the `wakeUp` callback play the parts of `wait` and `notifyAll`.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The dispatcher on real time: wait, wake, hand over',
        width: 800,
        height: 420,
        nodes: [tMain, tDisp, tSched, tQueue, tPool],
        edges: [
          { id: 'm-s', from: 'main', to: 'sched' },
          { id: 'm-d', from: 'main', to: 'disp' },
          { id: 'd-s', from: 'disp', to: 'sched' },
          { id: 's-q', from: 'sched', to: 'queue' },
          { id: 's-w', from: 'sched', to: 'pool' },
        ],
        steps: [
          {
            title: 'The dispatcher waits on an empty queue',
            caption: '`dispatcher.start()` runs `Dispatcher.run` on its own thread, and it calls `awaitDueTask()`. Say it gets there before anything is scheduled: the queue is empty, so it calls `wait()` with no time limit. Waiting also lets go of the scheduler’s lock, so other threads can add tasks.',
            focus: ['disp', 'sched', 'queue'],
            activeEdges: ['d-s'],
            packets: [{ path: ['disp', 'sched'], label: 'awaitDueTask()' }],
            nodeState: { disp: { tone: 'busy', badge: 'waiting' }, queue: { badge: 'empty' } },
          },
          {
            title: 'The main thread schedules the heartbeat',
            caption: 'The main thread calls `scheduleAtFixedRate("heartbeat", ..., 0, 100)`. Inside, `add` takes the lock and puts the task in the queue, due now. Call that moment t = 0.',
            focus: ['main', 'sched', 'queue'],
            activeEdges: ['m-s', 's-q'],
            packets: [
              { path: ['main', 'sched'], label: 'heartbeat, 0, 100' },
              { path: ['sched', 'queue'], label: 'add(heartbeat)', tone: 'data', delay: 1 },
            ],
            nodeState: { disp: { tone: 'busy', badge: 'waiting' }, queue: { badge: 'heartbeat @0' } },
          },
          {
            title: 'notifyAll wakes the dispatcher',
            caption: 'Before `add` returns, it calls `notifyAll()`, and the dispatcher wakes up. The main thread gets its task handle back and goes to sleep for 350 ms.',
            focus: ['main', 'sched', 'disp'],
            activeEdges: ['d-s', 'm-s'],
            packets: [
              { path: ['sched', 'disp'], label: 'notifyAll()', tone: 'event' },
              { path: ['sched', 'main'], label: 'task handle', tone: 'response', delay: 1 },
            ],
            nodeState: { disp: { tone: 'ok', badge: 'awake' }, queue: { badge: 'heartbeat @0' } },
          },
          {
            title: 'The heartbeat is due now',
            caption: 'The dispatcher takes the lock back and looks at the queue again. The heartbeat is due at 0, and the clock says 0, so the wait is zero or less. `awaitDueTask()` returns.',
            focus: ['disp', 'sched'],
            activeEdges: ['d-s'],
            packets: [{ path: ['sched', 'disp'], label: 'due now', tone: 'response' }],
            nodeState: { queue: { badge: 'heartbeat @0' } },
          },
          {
            title: 'runDueTasks takes it out',
            caption: 'The dispatcher calls `runDueTasks()`. Under the lock, the scheduler removes every due task: just the heartbeat. The queue stays empty while the heartbeat runs.',
            focus: ['disp', 'sched', 'queue'],
            activeEdges: ['d-s', 's-q'],
            packets: [
              { path: ['disp', 'sched'], label: 'runDueTasks()' },
              { path: ['queue', 'sched'], label: 'heartbeat', tone: 'response', delay: 1 },
            ],
            nodeState: { queue: { badge: 'empty' } },
          },
          {
            title: 'Hand it over, return at once',
            caption: 'The scheduler passes the heartbeat to the pool with `execute`, which hands it to a pool thread and returns. `runDueTasks()` returns 1 straight away. The dispatcher never runs task code itself.',
            focus: ['disp', 'sched', 'pool'],
            activeEdges: ['s-w', 'd-s'],
            packets: [
              { path: ['sched', 'pool'], label: 'execute(...)', tone: 'event' },
              { path: ['sched', 'disp'], label: '1', tone: 'response', delay: 1 },
            ],
            nodeState: { queue: { badge: 'empty' } },
          },
          {
            title: 'Two threads at once',
            caption: 'A pool thread runs the heartbeat and prints `beat`, outside the scheduler’s lock. Meanwhile the dispatcher goes back to `awaitDueTask()`. Here it gets there first: the queue is still empty, so it waits again.',
            focus: ['disp', 'sched', 'pool'],
            activeEdges: ['d-s'],
            packets: [{ path: ['disp', 'sched'], label: 'awaitDueTask()' }],
            nodeState: { pool: { tone: 'busy', badge: 'beat' }, disp: { tone: 'busy', badge: 'waiting' }, queue: { badge: 'empty' } },
            inspect: [{ label: 'Console', content: 'beat', language: 'text' }],
          },
          {
            title: 'The run ends, and the task goes back',
            caption: 'When the run finishes, the pool thread calls `reschedule`. Fixed rate, so the next start is 0 + 100 = 100. The task goes back into the queue under the lock. Only now can it run again, so it never overlaps itself.',
            focus: ['pool', 'sched', 'queue'],
            activeEdges: ['s-w', 's-q'],
            packets: [
              { path: ['pool', 'sched'], label: 'reschedule', tone: 'data' },
              { path: ['sched', 'queue'], label: 'add(heartbeat)', tone: 'data', delay: 1 },
            ],
            nodeState: { disp: { tone: 'busy', badge: 'waiting' }, queue: { badge: 'heartbeat @100' } },
          },
          {
            title: 'A shorter wait',
            caption: '`reschedule` calls `notifyAll()` too. The dispatcher wakes, sees the heartbeat due at 100, and calls `wait` again, this time with a limit of about 100 ms.',
            focus: ['sched', 'disp'],
            activeEdges: ['d-s'],
            packets: [{ path: ['sched', 'disp'], label: 'notifyAll()', tone: 'event' }],
            nodeState: { disp: { tone: 'busy', badge: 'waits ~100 ms' }, queue: { badge: 'heartbeat @100' } },
          },
          {
            title: 'The wait runs out',
            caption: 'About 100 ms later the wait times out. The heartbeat is due, `awaitDueTask()` returns, and the same round repeats: take it out, hand it over, wait. A beat about every 100 ms.',
            focus: ['disp', 'sched', 'pool'],
            activeEdges: ['d-s'],
            packets: [{ path: ['sched', 'disp'], label: 'due now', tone: 'response' }],
            nodeState: { pool: { tone: 'busy', badge: 'beat' }, queue: { badge: 'heartbeat @100' } },
            inspect: [{ label: 'Console', content: 'beat\nbeat', language: 'text' }],
          },
          {
            title: 'Stopping the dispatcher',
            caption: 'After 350 ms the main thread calls `dispatcher.interrupt()`. The dispatcher is inside `wait`, which throws `InterruptedException`, and `run` catches it and ends. `join()` waits for that, then `workers.shutdown()` stops the pool. The dispatcher only ever waited and handed work over.',
            focus: ['main', 'disp'],
            activeEdges: ['m-d'],
            packets: [{ path: ['main', 'disp'], label: 'interrupt()', tone: 'event' }],
            nodeState: { disp: { tone: 'warn', badge: 'stopped' } },
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'The JDK’s `ScheduledExecutorService` has the same three methods: `schedule`, `scheduleAtFixedRate` and `scheduleWithFixedDelay`. Its Javadoc defines fixed rate as runs at `initialDelay`, `initialDelay + period`, `initialDelay + 2 * period`, and so on. It also says: "If any execution of this task takes longer than its period, then subsequent executions may start late, but will not concurrently execute." For fixed delay, the delay is measured from "the termination of one execution" to "the commencement of the next" ([Javadoc: ScheduledExecutorService](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ScheduledExecutorService.html)).',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      columns: ['Decision', 'Pattern or technique', 'Why'],
      rows: [
        ['Hand tasks to an `Executor`', 'Separate scheduling from execution ([Concurrency Patterns](lesson:concurrency-patterns))', 'The scheduler stays single-purpose. The thread count, and even whether threads exist, is a constructor argument.'],
        ['Inject a `Clock`', 'Dependency injection ([Designing for Testability](lesson:designing-for-testability))', 'The demo and tests are exact and instant. No test sleeps for real.'],
        ['Priority queue by next run time', 'Min-heap', 'Finding the next task is O(1), and adding or removing one is O(log n), however many tasks wait.'],
        ['`Repeat` enum with a `switch`', 'A closed set of cases', 'There are exactly three kinds of timing, as in the JDK. An open set would call for [Strategy](lesson:strategy) instead (see Extensions).'],
        ['`ScheduledTask` is also the handle', 'One object for the task and its control', 'Cancel needs no lookup: the caller holds the object the scheduler will check.'],
        ['Cancel sets a flag; the queue drops the task later', 'Lazy removal', 'Cancelling is O(1). Removing a task from a `PriorityQueue` right away means a linear search: its Javadoc gives linear time for `remove(Object)`.'],
      ],
    },
    {
      kind: 'text',
      text: 'The design from the opening, one timer per task, is still fine for a handful of tasks. Past that, a single queue with one dispatcher gives you one place to see, order and cancel every waiting task. **One chart beats fifty thousand alarm clocks.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'The lazy cancellation here matches the JDK’s default. The Javadoc for `ScheduledThreadPoolExecutor` says a cancelled task "is not automatically removed from the work queue until its delay elapses", and that `setRemoveOnCancelPolicy(true)` removes it at once instead. The same page promises that "Tasks scheduled for exactly the same execution time are enabled in first-in-first-out (FIFO) order of submission", which is what `sequence` does here ([Javadoc: ScheduledThreadPoolExecutor](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ScheduledThreadPoolExecutor.html)).',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'list',
      items: [
        '**The queue is shared.** Callers add tasks, the dispatcher removes them, and workers put repeating tasks back, all on different threads. Java’s `PriorityQueue` is not synchronized, so every access happens inside a `synchronized` method of the scheduler.',
        '**Task code runs outside the lock.** If `runTask` held the lock, one slow fetch would block every caller trying to schedule. The lock guards only short queue operations.',
        '**A task never overlaps itself.** It goes back into the queue only after its run finishes. If a fixed-rate run takes longer than the period, the next run starts late instead of on a second thread.',
        '**Busy workers delay tasks.** With a pool of four threads and four long tasks running, a fifth due task waits. A task never starts early, but it can start late. Size the pool for the work, or give slow tasks their own executor.',
        '**The dispatcher must wake for earlier tasks.** If it is waiting for a task due in an hour and someone schedules one for now, `notifyAll` (or the TypeScript `wakeUp` call) cuts the wait short.',
      ],
    },
    {
      kind: 'table',
      caption: 'Edge cases and how the design handles them.',
      columns: ['Case', 'Behavior'],
      rows: [
        ['Delay of zero or less', 'Runs as soon as possible, as `ScheduledExecutorService` treats it.'],
        ['Period or delay of zero or less for a repeating task', 'Rejected with `IllegalArgumentException` (`RangeError` in TypeScript), as the JDK does.'],
        ['A task throws', 'Reported, and the task is not rescheduled. A repeating task that fails quietly forever would be worse.'],
        ['Cancel while the task is running', 'The run finishes, then `prepareNextRun` sees the flag and returns `false`.'],
        ['Thousands of cancelled tasks', 'They sit in the queue until their time comes. If that is a problem, remove them at cancel time. The JDK’s remove-on-cancel policy stays fast because each of its tasks remembers its position in the heap, which its [source code](https://github.com/openjdk/jdk21u/blob/master/src/java.base/share/classes/java/util/concurrent/ScheduledThreadPoolExecutor.java) says cuts removal "down from O(n) to O(log n)".'],
        ['The wall clock jumps', 'No effect, because production uses a clock that never jumps.'],
      ],
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**Calendar schedules** such as “every weekday at 9:00”. Replace the `Repeat` enum with a `Schedule` interface that has one method, `nextRunAfter(previousRun, finishedAt)`, and implement `FixedRate`, `FixedDelay` and `CronSchedule` behind it. That is the [Strategy](lesson:strategy) pattern, and `ScheduledTask` stops caring which kind it holds.',
        '**Results and errors for one-off tasks.** Return a future instead of a bare handle, so the caller can wait for the result or see the exception. Java’s `CompletableFuture`, previewed in [Concurrency Patterns](lesson:concurrency-patterns), fits here.',
        '**Surviving restarts.** Store each task’s name, timing and next run time in a database, and load them at startup. The action itself can’t be stored, so tasks are looked up by name in a registry of known jobs. Priya’s reminder must survive a deploy, so this matters for her.',
        '**Several machines.** If three copies of the service each run the scheduler, every task runs three times, and Priya gets three reminders. Each run needs a claim first, such as a database row that only one machine can lock for that run time.',
      ],
    },
  ],
  takeaways: [
    'A scheduler is a **priority queue ordered by next run time** plus one loop that waits for the head to come due.',
    'Separate **when** from **where**: the scheduler decides when a task runs, and an `Executor` decides which thread runs it.',
    '**Fixed rate** counts from the previous planned start; **fixed delay** counts from the end of the previous run.',
    'Put a repeating task back only after its run finishes, so it never overlaps itself, and never change a heap key while the element is inside the heap.',
    '**Inject the clock and the executor**, and the whole scheduler can be tested on one thread at exact moments.',
  ],
  explainIt:
    'I would keep waiting tasks in a priority queue ordered by next run time. A dispatcher thread waits until the head of the queue is due and hands every due task to an `Executor`, so the scheduler decides when and the thread pool decides where. After a repeating task finishes, it goes back into the queue: fixed rate adds the period to the last planned start, which suits a heartbeat, and fixed delay adds the delay to the finish time, which suits polling a rate-limited API. A task re-queued only after it finishes never overlaps itself. Cancelling sets a flag, and cancelled tasks are dropped when they come out. Injecting the clock and the executor lets me test all of this on one thread.',
  references: [
    {
      title: 'Interface ScheduledExecutorService',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ScheduledExecutorService.html',
      source: 'Java SE 21 API documentation (Oracle)',
      note: 'The exact rules for delays, fixed rate, fixed delay, exceptions and cancellation.',
    },
    {
      title: 'Class ScheduledThreadPoolExecutor',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ScheduledThreadPoolExecutor.html',
      source: 'Java SE 21 API documentation (Oracle)',
      note: 'The standard implementation: FIFO order for equal times and the remove-on-cancel policy.',
    },
    {
      title: 'Interface Executor',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Executor.html',
      source: 'Java SE 21 API documentation (Oracle)',
      note: 'Why task submission is kept separate from how and where tasks run, with short examples.',
    },
    {
      title: 'Class PriorityQueue',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html',
      source: 'Java SE 21 API documentation (Oracle)',
      note: 'The heap behind the queue: ordering, time costs, and why it must not be shared between threads unguarded.',
    },
  ],
});
