import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: from hidden dependencies to seams ---------- */

const SERVICE_X = 170;
const SERVICE_Y = 300;

const serviceBefore: DiagramNode = {
  id: 'svc-before',
  label: 'CancellationService',
  kind: 'class',
  x: SERVICE_X,
  y: SERVICE_Y,
  members: ['- emailSender: EmailSender', '---', '+ cancel(order: PlacedOrder): boolean'],
  info: 'The first version. It creates its own `EmailSender` and reads the system clock, so a test cannot control either.',
};

const serviceMid: DiagramNode = {
  id: 'svc-mid',
  label: 'CancellationService',
  kind: 'class',
  x: SERVICE_X,
  y: SERVICE_Y,
  hidden: true,
  members: ['- sender: NotificationSender', '---', '+ cancel(order: PlacedOrder): boolean'],
  info: 'Halfway there. The sender now comes in through the constructor, typed as an interface. The clock is still hidden.',
};

const serviceAfter: DiagramNode = {
  id: 'svc',
  label: 'CancellationService',
  kind: 'class',
  x: SERVICE_X,
  y: SERVICE_Y,
  hidden: true,
  members: ['- clock: Clock', '- sender: NotificationSender', '---', '+ cancel(order: PlacedOrder): boolean'],
  info: 'The testable version. Both dependencies are passed in, so each one is a seam: a test can swap it without editing this class.',
};

const instantBox: DiagramNode = {
  id: 'instant',
  label: 'Instant',
  kind: 'class',
  x: 170,
  y: 95,
  members: ['+ static now(): Instant'],
  hidden: true,
  info: 'Java’s `java.time.Instant`. Its static `now()` method reads the real system clock. A static call cannot be replaced by a test.',
};

const clockBox: DiagramNode = {
  id: 'clock',
  label: 'Clock',
  kind: 'class',
  stereotype: 'abstract',
  x: 170,
  y: 95,
  members: ['+ abstract instant(): Instant'],
  hidden: true,
  info: 'Java’s `java.time.Clock`, an abstract class. `Clock.systemUTC()` reads the real time; `Clock.fixed(...)` always returns the same instant. TypeScript code defines a small `Clock` interface instead.',
};

const notifierBox: DiagramNode = {
  id: 'notifier',
  label: 'NotificationSender',
  kind: 'class',
  stereotype: 'interface',
  x: 590,
  y: 95,
  members: ['+ send(customerId: String, message: String): void'],
  hidden: true,
  info: 'The promise for sending a message to a customer. The service depends only on this.',
};

const emailBox: DiagramNode = {
  id: 'email',
  label: 'EmailSender',
  kind: 'class',
  x: 460,
  y: 300,
  members: [],
  info: 'The production sender. A real one would talk to a mail server; in this lesson it prints a line.',
};

const recordingBox: DiagramNode = {
  id: 'recording',
  label: 'RecordingSender',
  kind: 'class',
  x: 670,
  y: 300,
  members: ['- sent: List<String>', '---', '+ getSent(): List<String>'],
  hidden: true,
  info: 'A test double, like the coach with a notebook in the nets. It sends nothing; it only writes down what it was asked to send, so a test can check it.',
};

const policyBox: DiagramNode = {
  id: 'policy',
  label: 'CancellationPolicy',
  kind: 'class',
  x: 400,
  y: 450,
  members: ['+ static FREE_WINDOW: Duration', '---', '+ static isWithinFreeWindow(placedAt: Instant, now: Instant): boolean'],
  hidden: true,
  info: 'The five-minute rule as a pure function. It needs only two instants, so a test calls it directly with no doubles.',
};

/* ---------- Diagram 2: one test, step by step ---------- */

const testCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the test',
  kind: 'generic',
  x: 100,
  y: 200,
  w: 140,
  info: 'The test method. It arranges the objects, acts by calling `cancel`, and asserts on what happened.',
};

const serviceObj: DiagramNode = {
  id: 'service',
  label: 'service',
  sublabel: 'CancellationService',
  kind: 'object',
  x: 370,
  y: 200,
  w: 180,
  hidden: true,
  info: 'The real `CancellationService`, the code under test. Only its dependencies are doubles, just as the batter in the nets is the real batter.',
};

const clockObj: DiagramNode = {
  id: 'clock',
  label: 'clock',
  sublabel: 'fixed at 12:04',
  kind: 'object',
  x: 650,
  y: 90,
  w: 150,
  hidden: true,
  info: 'A fixed clock, the bowling machine of this test. Every call to `instant()` returns 12:04:00 UTC on 1 December 2026.',
};

const senderObj: DiagramNode = {
  id: 'sender',
  label: 'sender',
  sublabel: 'RecordingSender',
  kind: 'object',
  x: 650,
  y: 310,
  w: 160,
  hidden: true,
  info: 'A recording sender. It keeps a list of every message instead of sending email.',
};

/* ---------- Diagram 3: the refusal test ---------- */

const lateClock: DiagramNode = {
  id: 'clock',
  label: 'clock',
  sublabel: 'fixed at 12:06',
  kind: 'object',
  x: 650,
  y: 90,
  w: 150,
  info: 'A fixed clock set 6 minutes after the order. Every call to `instant()` returns 12:06:00 UTC on 1 December 2026.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'At noon, Meera orders a masala dosa and a filter coffee for ₹130. At 12:04 she notices the app is about to send it to her old office. No problem: the app lets you cancel for free within 5 minutes of ordering, before the kitchen starts cooking. She taps Cancel, and an email confirms it.\n\nThe rule fits in one sentence, so testing it should be easy. Let’s look at the first version and see why it is not. It starts with an order that remembers when it was placed.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PlacedOrder.java',
      caption: 'An order and the moment it was placed.',
      code: `import java.time.Instant;
import java.util.Objects;

public class PlacedOrder {
    private final String id;
    private final String customerId;
    private final Instant placedAt;

    public PlacedOrder(String id, String customerId, Instant placedAt) {
        this.id = Objects.requireNonNull(id, "id");
        this.customerId = Objects.requireNonNull(customerId, "customerId");
        this.placedAt = Objects.requireNonNull(placedAt, "placedAt");
    }

    public String getId() {
        return id;
    }

    public String getCustomerId() {
        return customerId;
    }

    public Instant getPlacedAt() {
        return placedAt;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'placedOrder.ts',
          code: `class PlacedOrder {
  private readonly id: string;
  private readonly customerId: string;
  private readonly placedAt: number; // milliseconds since 1970-01-01 UTC, as Date.now() returns

  constructor(id: string, customerId: string, placedAt: number) {
    this.id = id;
    this.customerId = customerId;
    this.placedAt = placedAt;
  }

  getId(): string {
    return this.id;
  }

  getCustomerId(): string {
    return this.customerId;
  }

  getPlacedAt(): number {
    return this.placedAt;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Java’s `Instant` is one exact moment on the timeline, in UTC. TypeScript code usually stores the same thing as a number of milliseconds since 1970, which is what `Date.now()` returns.\n\nThe email sender below stands in for one that talks to a mail server. To keep the lesson runnable, it prints a line instead.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'EmailSender.java',
      caption: 'Sends an email. Imagine a network call to a mail server.',
      code: `public class EmailSender {
    public void send(String customerId, String message) {
        System.out.println("EMAIL to " + customerId + ": " + message);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'emailSender.ts',
          code: `class EmailSender {
  send(customerId: string, message: string): void {
    console.log(\`EMAIL to \${customerId}: \${message}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the service that applies the rule. Read it once and it seems fine.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CancellationService.java',
      caption: 'The problem: two dependencies hidden inside the class.',
      code: `import java.time.Duration;

public class CancellationService {
    private final EmailSender emailSender = new EmailSender();

    public boolean cancel(PlacedOrder order) {
        Duration age = Duration.between(order.getPlacedAt(), Instant.now());
        if (age.compareTo(Duration.ofMinutes(5)) > 0) {
            return false;
        }
        emailSender.send(order.getCustomerId(), "Order " + order.getId() + " was cancelled");
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cancellationService.ts',
          code: `class CancellationService {
  private readonly emailSender = new EmailSender();

  cancel(order: PlacedOrder): boolean {
    const ageMs = Date.now() - order.getPlacedAt();
    if (ageMs > 5 * 60 * 1000) {
      return false;
    }
    this.emailSender.send(order.getCustomerId(), \`Order \${order.getId()} was cancelled\`);
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now try to test “a cancel after 6 minutes is refused”. The method reads the real time with `Instant.now()`, so the test would have to place an order and then wait 6 real minutes. Every successful cancel sends a real email, so each test run would fill some poor inbox. And a test cannot even check that the email went out, because the service keeps its sender to itself.\n\nNothing is wrong with the rule. What is wrong is that the class grabs its own dependencies: the clock and the mailer. Let’s fix that, and watch each fix improve the design too.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Practice in the nets',
      text: 'A batter does not wait for a real match to practice against a bouncer. She goes to the nets, where a bowling machine sends down exactly the ball the coach sets, again and again. The coach writes down every shot in a notebook.\n\nThe batter is real, with the same technique as on match day. Only the things around her are stand-ins. And the bowler’s end does not care who stands there: a bowler on match day, a machine in the nets.',
    },
    {
      kind: 'table',
      caption: 'Every part of the nets has a partner in the design.',
      columns: ['In the nets', 'In testing', 'In the food app'],
      rows: [
        ['The real match', 'Production', 'Meera cancelling a real order'],
        ['A practice session', 'A **unit test**', 'A check that a cancel at 12:06 is refused'],
        ['The batter, unchanged', 'The code under test', '`CancellationService`'],
        ['The bowler’s end, open to anyone', 'A **seam**', 'A constructor parameter'],
        ['A bowling machine set to one delivery', 'A stub: canned answers', 'A clock fixed at 12:04'],
        ['The coach’s notebook', 'A spy: records the calls', '`RecordingSender`'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Unit test', meaning: 'A small automated test that checks one piece of code, such as one class, in milliseconds, without a network, database or real clock.' },
        { term: 'Seam', meaning: 'A place where you can change what code does without editing that code. A constructor parameter typed as an interface is the most common seam.' },
        { term: 'Test double', meaning: 'Any object that stands in for a real dependency during a test, like the bowling machine in the nets.' },
        { term: 'Pure function', meaning: 'A function whose result depends only on its arguments, and which changes nothing outside itself.' },
        { term: 'Assertion', meaning: 'A check inside a test, such as "the result is true". A failing assertion fails the test.' },
      ],
    },
    { kind: 'heading', text: 'What a unit test looks like' },
    {
      kind: 'text',
      text: 'A **unit test** is code that runs a small piece of your program and checks the result. Each test has three parts, often called **arrange, act, assert**. Arrange creates the objects and inputs. Act calls the method being tested. Assert checks the outcome. A test runner finds the tests, runs them, and reports which ones failed. In Java the usual runner is JUnit. In TypeScript, Node.js ships one in its `node:test` module, and Vitest and Jest are popular libraries.\n\nUnit tests are worth the effort because they are fast and repeatable. Hundreds run in seconds on every change, and they give the same answer every time. Martin Fowler’s page on the [test pyramid](https://martinfowler.com/bliki/TestPyramid.html) puts the balance in one line: "you should have many more low-level UnitTests than high level BroadStackTests running through a GUI".\n\nThat speed only exists if the code under test can run without the slow, unpredictable parts of the world: the clock, the network and the database.\n\n**A good unit test is a net session: same ball, same result, every time.**',
    },
    { kind: 'heading', text: 'Seams: letting a test swap the dependencies' },
    {
      kind: 'text',
      text: 'Michael Feathers, in *Working Effectively with Legacy Code*, defines a **seam** as "a place where you can alter behavior in your program without editing in that place." Martin Fowler quotes that definition in [Legacy Seam](https://martinfowler.com/bliki/LegacySeam.html). In the nets, the bowler’s end is a seam: you can put a machine there without changing the batter.\n\nThe first `CancellationService` has no seams. The `new EmailSender()` inside it and the static `Instant.now()` call are both fixed when the code is compiled. The fix is the one from [Dependency inversion](lesson:dependency-inversion): depend on abstractions, and receive them through the constructor. Watch the class change, one seam at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From hidden dependencies to seams',
        width: 800,
        height: 520,
        nodes: [serviceBefore, serviceMid, serviceAfter, instantBox, clockBox, notifierBox, emailBox, recordingBox, policyBox],
        edges: [
          { id: 'sb-e', from: 'svc-before', to: 'email', relation: 'composition' },
          { id: 'sb-i', from: 'svc-before', to: 'instant', relation: 'dependency', hidden: true },
          { id: 'sm-i', from: 'svc-mid', to: 'instant', relation: 'dependency', hidden: true },
          { id: 'sm-n', from: 'svc-mid', to: 'notifier', relation: 'association', hidden: true },
          { id: 's-n', from: 'svc', to: 'notifier', relation: 'association', hidden: true },
          { id: 's-c', from: 'svc', to: 'clock', relation: 'association', hidden: true },
          { id: 'e-n', from: 'email', to: 'notifier', relation: 'implements', hidden: true },
          { id: 'r-n', from: 'recording', to: 'notifier', relation: 'implements', hidden: true },
          { id: 's-p', from: 'svc', to: 'policy', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'The service builds its own sender',
            caption: 'The field `emailSender` is created inside the class with `new`. The filled diamond shows composition: the service owns its sender, and nobody outside can supply a different one.',
            focus: ['svc-before', 'email'],
            activeEdges: ['sb-e'],
          },
          {
            title: 'It reads the system clock',
            caption: '`cancel` calls the static method `Instant.now()`, shown as a dashed dependency. A static call always goes to the same code: the real clock.',
            show: ['instant', 'sb-i'],
            focus: ['svc-before', 'instant'],
            activeEdges: ['sb-i'],
          },
          {
            title: 'No way in for a test',
            caption: 'To control the time or catch the email, a test would have to edit `CancellationService` itself. There is no seam: the bowler’s end is bricked up.',
            focus: ['svc-before', 'instant', 'email'],
            activeEdges: ['sb-e', 'sb-i'],
            nodeState: { instant: { tone: 'warn', badge: 'real time' }, email: { tone: 'warn', badge: 'real email' } },
          },
          {
            title: 'An interface for sending',
            caption: 'Introduce `NotificationSender`, the promise any sender keeps. `EmailSender` implements it, shown by the dashed line with a hollow triangle. Its body does not change.',
            show: ['notifier', 'e-n'],
            focus: ['notifier', 'email'],
            activeEdges: ['e-n'],
          },
          {
            title: 'Seam 1: the sender comes in',
            caption: 'The service stops creating its sender. It receives a `NotificationSender` in its constructor and keeps it in a field. Any class that implements the interface can now be passed in.',
            hide: ['svc-before', 'sb-e', 'sb-i'],
            show: ['svc-mid', 'sm-n', 'sm-i'],
            focus: ['svc-mid', 'notifier'],
            activeEdges: ['sm-n'],
          },
          {
            title: 'Seam 2: a clock passed in',
            caption: 'Replace `Instant.now()` with a `Clock` object received in the constructor. The service asks `clock.instant()` for the time, and whoever builds the service picks the clock.',
            hide: ['svc-mid', 'sm-n', 'sm-i', 'instant'],
            show: ['svc', 's-n', 'clock', 's-c'],
            focus: ['svc', 'clock'],
            activeEdges: ['s-c'],
          },
          {
            title: 'The rule moves into a pure function',
            caption: 'The five-minute check moves into `CancellationPolicy`, which is explained further down. The service still makes a static call, but this one is pure: same inputs, same answer, no clock and no network. A pure function needs no seam.',
            show: ['policy', 's-p'],
            focus: ['svc', 'policy'],
            activeEdges: ['s-p'],
          },
          {
            title: 'Wired for production',
            caption: 'The real app passes the real things: the system clock and the real email sender. Nothing changed for Meera.',
            focus: ['svc', 'clock', 'notifier', 'email'],
            activeEdges: ['s-c', 's-n', 'e-n'],
            inspect: [{ label: 'Production wiring', content: 'new CancellationService(\n    Clock.systemUTC(),\n    new EmailSender())', language: 'java' }],
          },
          {
            title: 'Wired for a test',
            caption: 'A test passes a fixed clock and a `RecordingSender` that only remembers messages. The service cannot tell the difference, and the test runs in milliseconds.',
            show: ['recording', 'r-n'],
            focus: ['svc', 'clock', 'notifier', 'recording', 'policy'],
            activeEdges: ['s-c', 's-n', 'r-n', 's-p'],
            nodeState: { recording: { tone: 'ok', badge: 'test double' }, clock: { tone: 'ok', badge: 'fixed' } },
            inspect: [{ label: 'Test wiring', content: 'new CancellationService(\n    Clock.fixed(twelveOhFour, ZoneOffset.UTC),\n    new RecordingSender())', language: 'java' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the code. The sender becomes an interface: the promise that any sender keeps.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NotificationSender.java',
      caption: 'The abstraction the service depends on.',
      code: `public interface NotificationSender {
    void send(String customerId, String message);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'notificationSender.ts',
          code: `interface NotificationSender {
  send(customerId: string, message: string): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`EmailSender` keeps its body exactly as before. All it gains is `implements NotificationSender`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'EmailSender.java',
      caption: 'The production implementation.',
      code: `public class EmailSender implements NotificationSender {
    @Override
    public void send(String customerId, String message) {
        System.out.println("EMAIL to " + customerId + ": " + message);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'emailSender.ts',
          code: `class EmailSender implements NotificationSender {
  send(customerId: string, message: string): void {
    console.log(\`EMAIL to \${customerId}: \${message}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**Every `new` and every static call to the outside world is a door a test cannot open.**',
    },
    { kind: 'heading', text: 'Pull the rule out into a pure function' },
    {
      kind: 'text',
      text: 'Look at the decision itself: “is `now` within 5 minutes of `placedAt`?” It needs no clock and no sender. It needs only two moments in time. Written as its own function, it becomes **pure**: its result depends only on its arguments, and it changes nothing. No fields, no output, no network.\n\nPure functions are the easiest code there is to test. A test passes in two values and checks the answer, with no setup and no doubles. They are also easy to read and safe to call from anywhere. A good testable design keeps the decisions in pure code and pushes the clock, the network and the database out to the edges.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CancellationPolicy.java',
      caption: 'The cancellation rule as a pure function.',
      code: `public final class CancellationPolicy {
    public static final Duration FREE_WINDOW = Duration.ofMinutes(5);

    private CancellationPolicy() {
    }

    public static boolean isWithinFreeWindow(Instant placedAt, Instant now) {
        return !now.isAfter(placedAt.plus(FREE_WINDOW));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cancellationPolicy.ts',
          code: `class CancellationPolicy {
  static readonly FREE_WINDOW_MS = 5 * 60 * 1000;

  static isWithinFreeWindow(placedAt: number, now: number): boolean {
    return now <= placedAt + CancellationPolicy.FREE_WINDOW_MS;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice the boundary. Exactly 5 minutes counts as inside the window: `!now.isAfter(limit)` means “now is at or before the limit”. Edges like this are where bugs hide, so the tests below check that exact moment.',
    },
    { kind: 'heading', text: 'A clock you can control' },
    {
      kind: 'text',
      text: 'Java already has the abstraction this design needs. Its documentation for `java.time.Clock` says: "Best practice for applications is to pass a Clock into any method that requires the current instant and time-zone." It adds that this "allows an alternative clock, such as fixed or offset to be used during testing." `Clock.fixed` gives you "a clock that always returns the same instant": the bowling machine set to one delivery.\n\nTypeScript has no built-in clock object, so its tab defines one: a `Clock` interface, a `SystemClock` for production and a `FixedClock` for tests. Each is only a few lines and they mean little apart, so they share one block, followed by a short demo in both languages.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'A fixed clock gives the same answer every time.',
      code: `import java.time.Clock;
import java.time.ZoneOffset;

Clock fixed = Clock.fixed(Instant.parse("2026-12-01T12:04:00Z"), ZoneOffset.UTC);
System.out.println(fixed.instant());  // 2026-12-01T12:04:00Z
System.out.println(fixed.instant());  // 2026-12-01T12:04:00Z, every time

Clock real = Clock.systemUTC();       // what production code passes in`,
      alternatives: [
        {
          language: 'ts',
          code: `interface Clock {
  instant(): number; // milliseconds since 1970-01-01 UTC
}

class SystemClock implements Clock {
  instant(): number {
    return Date.now();
  }
}

class FixedClock implements Clock {
  private readonly fixedInstant: number;

  constructor(fixedInstant: number) {
    this.fixedInstant = fixedInstant;
  }

  instant(): number {
    return this.fixedInstant;
  }
}

const fixed = new FixedClock(Date.parse('2026-12-01T12:04:00Z'));
console.log(new Date(fixed.instant()).toISOString()); // 2026-12-01T12:04:00.000Z
console.log(new Date(fixed.instant()).toISOString()); // 2026-12-01T12:04:00.000Z, every time

const real = new SystemClock(); // what production code passes in`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The fixed clock was asked for the time twice, and both times it said 12:04 on 1 December 2026. The real clock is created with a different factory method. Code that receives a `Clock` cannot tell which one it got, and that is the whole point.\n\nThe testable service receives both dependencies in its constructor and hides none. Its `cancel` method reads the time from the clock it was given, and leaves the decision to the pure policy.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CancellationService.java',
      caption: 'The testable version: every dependency comes in through the constructor.',
      code: `public class CancellationService {
    private final Clock clock;
    private final NotificationSender sender;

    public CancellationService(Clock clock, NotificationSender sender) {
        this.clock = Objects.requireNonNull(clock, "clock");
        this.sender = Objects.requireNonNull(sender, "sender");
    }

    public boolean cancel(PlacedOrder order) {
        if (!CancellationPolicy.isWithinFreeWindow(order.getPlacedAt(), clock.instant())) {
            return false;
        }
        sender.send(order.getCustomerId(), "Order " + order.getId() + " was cancelled");
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cancellationService.ts',
          code: `class CancellationService {
  private readonly clock: Clock;
  private readonly sender: NotificationSender;

  constructor(clock: Clock, sender: NotificationSender) {
    this.clock = clock;
    this.sender = sender;
  }

  cancel(order: PlacedOrder): boolean {
    if (!CancellationPolicy.isWithinFreeWindow(order.getPlacedAt(), this.clock.instant())) {
      return false;
    }
    this.sender.send(order.getCustomerId(), \`Order \${order.getId()} was cancelled\`);
    return true;
  }
}`,
        },
      ],
    },
    { kind: 'heading', text: 'Test doubles: dummies, stubs, spies, fakes and mocks' },
    {
      kind: 'text',
      text: 'A **test double** is, in Martin Fowler’s words, "a generic term for any case where you replace a production object for testing purposes." Gerard Meszaros named five kinds, summarized on Fowler’s page [Test Double](https://martinfowler.com/bliki/TestDouble.html). The names matter less than knowing what each one is for.',
    },
    {
      kind: 'table',
      caption: 'The five kinds of test double, with quotes from Fowler’s summary.',
      columns: ['Kind', 'What it does', 'Example here'],
      rows: [
        ['Dummy', '"Passed around but never actually used." It only fills a parameter list.', 'A sender passed to a test that never reaches the sending line'],
        ['Stub', '"Provide canned answers to calls made during the test."', '`Clock.fixed(...)`: always answers 12:04'],
        ['Spy', 'A stub that also "record[s] some information based on how they were called."', '`RecordingSender`: remembers each message'],
        ['Fake', 'Has a working implementation, "but usually take some shortcut".', 'An in-memory order store instead of a database'],
        ['Mock', '"Pre-programmed with expectations which form a specification of the calls they are expected to receive."', 'Usually made with a library, such as Mockito in Java'],
      ],
    },
    {
      kind: 'text',
      text: 'Here is the spy: the coach’s notebook. It implements the same interface as `EmailSender`, so the service accepts it. Instead of sending anything, it stores each message in a list that the test can read.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RecordingSender.java',
      caption: 'A test double that records what it was asked to send.',
      code: `import java.util.ArrayList;
import java.util.List;

public class RecordingSender implements NotificationSender {
    private final List<String> sent = new ArrayList<>();

    @Override
    public void send(String customerId, String message) {
        sent.add(customerId + ": " + message);
    }

    public List<String> getSent() {
        return List.copyOf(sent);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'recordingSender.ts',
          code: `class RecordingSender implements NotificationSender {
  private readonly sent: string[] = [];

  send(customerId: string, message: string): void {
    this.sent.push(\`\${customerId}: \${message}\`);
  }

  getSent(): readonly string[] {
    return [...this.sent];
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`getSent` hands back a copy, so a test cannot change the record by accident. Hand-written doubles like this one are often the clearest choice: short, typed and easy to read.\n\nMocking libraries generate doubles for you. [Mockito](https://site.mockito.org/), a "Tasty mocking framework for unit tests in Java", lets a test write `verify(sender).send("c-42", "Order o-1001 was cancelled")`. That saves typing when an interface has many methods. Overused, mocks give tests that check *how* the code works, call by call, rather than *what* it does, and break on every refactoring.\n\nFirst, the same idea as a plain program. Meera’s order is cancelled at two different “times”.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The service with doubles: the time is chosen, and nothing is sent.',
      code: `Instant placedAt = Instant.parse("2026-12-01T12:00:00Z");
PlacedOrder order = new PlacedOrder("o-1001", "c-42", placedAt);
RecordingSender sender = new RecordingSender();

Clock fourMinutesLater = Clock.fixed(placedAt.plus(Duration.ofMinutes(4)), ZoneOffset.UTC);
System.out.println(new CancellationService(fourMinutesLater, sender).cancel(order));  // true

Clock sixMinutesLater = Clock.fixed(placedAt.plus(Duration.ofMinutes(6)), ZoneOffset.UTC);
System.out.println(new CancellationService(sixMinutesLater, sender).cancel(order));   // false

System.out.println(sender.getSent().size());  // 1
System.out.println(sender.getSent().get(0));  // c-42: Order o-1001 was cancelled`,
      alternatives: [
        {
          language: 'ts',
          code: `const placedAt = Date.parse('2026-12-01T12:00:00Z');
const order = new PlacedOrder('o-1001', 'c-42', placedAt);
const sender = new RecordingSender();

const fourMinutesLater = new FixedClock(placedAt + 4 * 60 * 1000);
console.log(new CancellationService(fourMinutesLater, sender).cancel(order)); // true

const sixMinutesLater = new FixedClock(placedAt + 6 * 60 * 1000);
console.log(new CancellationService(sixMinutesLater, sender).cancel(order)); // false

console.log(sender.getSent().length); // 1
console.log(sender.getSent()[0]); // c-42: Order o-1001 was cancelled`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Meera is customer `c-42`. We jumped to 12:04 and 12:06 without waiting, by giving each service its own fixed clock. At 12:04 the cancel was allowed; at 12:06 it was refused. The spy saw exactly one message, and no email went anywhere.\n\n**Control the clock, and time stops being a problem for your tests.**',
    },
    { kind: 'heading', text: 'The tests' },
    {
      kind: 'text',
      text: 'Follow one test through the objects first. It checks that a cancel 4 minutes after ordering is allowed, and that exactly one message goes out.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One unit test: arrange, act, assert',
        width: 800,
        height: 400,
        nodes: [testCode, serviceObj, clockObj, senderObj],
        edges: [
          { id: 'c-s', from: 'code', to: 'service' },
          { id: 'c-clock', from: 'code', to: 'clock', hidden: true },
          { id: 'c-sender', from: 'code', to: 'sender', hidden: true },
          { id: 's-clock', from: 'service', to: 'clock', hidden: true },
          { id: 's-sender', from: 'service', to: 'sender', hidden: true },
        ],
        steps: [
          {
            title: 'Arrange: a fixed clock',
            caption: 'The test creates a clock stuck at 12:04 UTC. Meera’s order in this test was placed at 12:00, so it is 4 minutes old.',
            show: ['clock', 'c-clock'],
            focus: ['code', 'clock'],
            activeEdges: ['c-clock'],
            packets: [{ path: ['code', 'clock'], label: 'Clock.fixed(12:04)', tone: 'data' }],
          },
          {
            title: 'Arrange: a recording sender',
            caption: 'Next, a `RecordingSender` with an empty list. It will catch any message instead of emailing it.',
            show: ['sender', 'c-sender'],
            focus: ['code', 'sender'],
            activeEdges: ['c-sender'],
            packets: [{ path: ['code', 'sender'], label: 'new', tone: 'data' }],
            inspect: [{ label: 'sender', content: 'sent = []', language: 'text' }],
          },
          {
            title: 'Arrange: the real service',
            caption: 'The test builds the real `CancellationService` and passes both doubles to its constructor. This is the seam at work.',
            show: ['service', 's-clock', 's-sender'],
            focus: ['code', 'service', 'clock', 'sender'],
            activeEdges: ['c-s', 's-clock', 's-sender'],
            packets: [{ path: ['code', 'service'], label: 'new(clock, sender)', tone: 'data' }],
          },
          {
            title: 'Act: cancel the order',
            caption: 'The test calls `cancel` with order `o-1001`, placed at 12:00 by customer `c-42`.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'cancel(o-1001)' }],
            inspect: [{ label: 'order', content: 'id         = "o-1001"\ncustomerId = "c-42"\nplacedAt   = 2026-12-01T12:00:00Z', language: 'text' }],
          },
          {
            title: 'The service asks the clock',
            caption: 'It calls `clock.instant()`. A real clock would answer with the actual time. This one always says 12:04.',
            focus: ['service', 'clock'],
            activeEdges: ['s-clock'],
            packets: [
              { path: ['service', 'clock'], label: 'instant()' },
              { path: ['clock', 'service'], label: '12:04:00Z', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The pure rule decides',
            caption: 'The service passes both instants to `CancellationPolicy.isWithinFreeWindow`. 4 minutes is within 5, so the answer is true.',
            focus: ['service'],
            nodeState: { service: { tone: 'ok', badge: 'within 5 min' } },
            inspect: [{ label: 'isWithinFreeWindow', content: 'placedAt = 12:00:00Z\nnow      = 12:04:00Z\nlimit    = 12:05:00Z\nnow is not after limit -> true', language: 'text' }],
          },
          {
            title: 'The message goes to the spy',
            caption: 'The service calls `sender.send(...)`, exactly as it would in production. The spy adds the message to its list. No email leaves the machine.',
            focus: ['service', 'sender'],
            activeEdges: ['s-sender'],
            packets: [{ path: ['service', 'sender'], label: 'send(c-42, …)' }],
            inspect: [{ label: 'sender', content: 'sent = [ "c-42: Order o-1001 was cancelled" ]', language: 'text' }],
          },
          {
            title: 'The result comes back',
            caption: '`cancel` returns true to the test.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['service', 'code'], label: 'true', tone: 'response' }],
          },
          {
            title: 'Assert',
            caption: 'The test checks the return value, then asks the spy what was sent and compares it with the expected list. Both checks pass. The whole test took a few milliseconds.',
            focus: ['code', 'sender'],
            activeEdges: ['c-sender'],
            nodeState: { code: { tone: 'ok', badge: 'passed' } },
            packets: [
              { path: ['code', 'sender'], label: 'getSent()' },
              { path: ['sender', 'code'], label: '1 message', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Assertions', content: 'assertTrue(cancelled)                  OK\nassertEquals(List.of("c-42: Order\n  o-1001 was cancelled"), sent)       OK', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Here is the whole test file in JUnit 5. Its successor, JUnit 6, keeps the same `org.junit.jupiter.api` package, so the code is identical there. Each test method carries `@Test`, and the `Assertions` class holds the checks. Many teams add a static import, such as `import static org.junit.jupiter.api.Assertions.assertTrue;`, and drop the class name from each call. The test class sits in the same package as `CancellationService`, so it needs no imports for the classes it tests.\n\nNeither the class nor its methods need `public`. The JUnit guide page [Test Classes and Methods](https://docs.junit.org/current/writing-tests/test-classes-and-methods.html) says: "Test classes, test methods, and lifecycle methods are not required to be public, but they must not be private."\n\nThe TypeScript tab is a test file for Node’s built-in test runner. In a project, it would also import the classes it tests. Save it as `cancellationService.test.ts`, and `node --test` finds and runs it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'CancellationServiceTest.java',
      caption: 'Three tests: inside the window, outside it, and exactly on the edge.',
      code: `import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

class CancellationServiceTest {
    private static final Instant PLACED_AT = Instant.parse("2026-12-01T12:00:00Z");
    private static final PlacedOrder ORDER = new PlacedOrder("o-1001", "c-42", PLACED_AT);

    private static Clock minutesAfterPlacing(long minutes) {
        return Clock.fixed(PLACED_AT.plus(Duration.ofMinutes(minutes)), ZoneOffset.UTC);
    }

    @Test
    void allowsAFreeCancelWithinFiveMinutes() {
        RecordingSender sender = new RecordingSender();
        CancellationService service = new CancellationService(minutesAfterPlacing(4), sender);

        boolean cancelled = service.cancel(ORDER);

        Assertions.assertTrue(cancelled);
        Assertions.assertEquals(List.of("c-42: Order o-1001 was cancelled"), sender.getSent());
    }

    @Test
    void refusesAfterFiveMinutesAndSendsNothing() {
        RecordingSender sender = new RecordingSender();
        CancellationService service = new CancellationService(minutesAfterPlacing(6), sender);

        boolean cancelled = service.cancel(ORDER);

        Assertions.assertFalse(cancelled);
        Assertions.assertEquals(List.of(), sender.getSent());
    }

    @Test
    void allowsACancelAtExactlyFiveMinutes() {
        CancellationService service = new CancellationService(minutesAfterPlacing(5), new RecordingSender());

        Assertions.assertTrue(service.cancel(ORDER));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'cancellationService.test.ts',
          code: `import { test } from 'node:test';
import assert from 'node:assert/strict';

const PLACED_AT = Date.parse('2026-12-01T12:00:00Z');
const ORDER = new PlacedOrder('o-1001', 'c-42', PLACED_AT);

function minutesAfterPlacing(minutes: number): Clock {
  return new FixedClock(PLACED_AT + minutes * 60 * 1000);
}

test('allows a free cancel within five minutes', () => {
  const sender = new RecordingSender();
  const service = new CancellationService(minutesAfterPlacing(4), sender);

  const cancelled = service.cancel(ORDER);

  assert.equal(cancelled, true);
  assert.deepEqual(sender.getSent(), ['c-42: Order o-1001 was cancelled']);
});

test('refuses after five minutes and sends nothing', () => {
  const sender = new RecordingSender();
  const service = new CancellationService(minutesAfterPlacing(6), sender);

  const cancelled = service.cancel(ORDER);

  assert.equal(cancelled, false);
  assert.deepEqual(sender.getSent(), []);
});

test('allows a cancel at exactly five minutes', () => {
  const service = new CancellationService(minutesAfterPlacing(5), new RecordingSender());

  assert.equal(service.cancel(ORDER), true);
});`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The second test checks the other path: a cancel that comes too late, and the message that must not be sent. Here it is through the same objects.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The refusal test: 12:06, nothing sent',
        width: 800,
        height: 400,
        nodes: [testCode, { ...serviceObj, hidden: false }, lateClock, { ...senderObj, hidden: false }],
        edges: [
          { id: 'c-s', from: 'code', to: 'service' },
          { id: 'c-sender', from: 'code', to: 'sender' },
          { id: 's-clock', from: 'service', to: 'clock' },
          { id: 's-sender', from: 'service', to: 'sender' },
        ],
        steps: [
          {
            title: 'Arrange: six minutes after ordering',
            caption: 'The test builds the same three objects, with one difference: the clock is fixed at 12:06, 6 minutes after Meera ordered. The spy starts with an empty list.',
            focus: ['code', 'service', 'clock', 'sender'],
            activeEdges: ['c-s', 's-clock', 's-sender'],
            packets: [{ path: ['code', 'service'], label: 'new(clock, sender)', tone: 'data' }],
            inspect: [{ label: 'Doubles', content: 'clock  = fixed at 2026-12-01T12:06:00Z\nsender = RecordingSender, sent = []', language: 'text' }],
          },
          {
            title: 'Act: cancel the order',
            caption: 'The test calls `cancel` with the same order `o-1001`, placed at 12:00.',
            focus: ['code', 'service'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'service'], label: 'cancel(o-1001)' }],
          },
          {
            title: 'The clock says 12:06',
            caption: 'The service asks its clock for the time and gets 12:06, exactly as the test arranged.',
            focus: ['service', 'clock'],
            activeEdges: ['s-clock'],
            packets: [
              { path: ['service', 'clock'], label: 'instant()' },
              { path: ['clock', 'service'], label: '12:06:00Z', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The pure rule says no',
            caption: '6 minutes is past the 5-minute limit, so `isWithinFreeWindow` returns `false`.',
            focus: ['service'],
            nodeState: { service: { tone: 'warn', badge: 'too late' } },
            inspect: [{ label: 'isWithinFreeWindow', content: 'placedAt = 12:00:00Z\nnow      = 12:06:00Z\nlimit    = 12:05:00Z\nnow is after limit -> false', language: 'text' }],
          },
          {
            title: 'No message, and false comes back',
            caption: '`cancel` returns `false` before it reaches the line that sends a message. The spy is never called.',
            focus: ['code', 'service', 'sender'],
            activeEdges: ['c-s'],
            nodeState: { service: { tone: 'warn', badge: 'too late' }, sender: { tone: 'ok', badge: 'never called' } },
            packets: [{ path: ['service', 'code'], label: 'false', tone: 'response' }],
            inspect: [{ label: 'sender', content: 'sent = []', language: 'text' }],
          },
          {
            title: 'Assert: false, and nothing sent',
            caption: 'The test checks the return value, then asks the spy and finds an empty list. Both checks pass. It proved what did not happen as well as what did, in milliseconds instead of six real minutes.',
            focus: ['code', 'sender'],
            activeEdges: ['c-sender'],
            nodeState: { code: { tone: 'ok', badge: 'passed' } },
            packets: [
              { path: ['code', 'sender'], label: 'getSent()' },
              { path: ['sender', 'code'], label: '[ ]', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Assertions', content: 'assertFalse(cancelled)                OK\nassertEquals(List.of(), sent)         OK', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Three net sessions, with the machine set to 4 minutes, 6 minutes and exactly 5. Each test builds its own objects, so no test can affect another, and they can run in any order. The names describe behavior, so a failure report reads like a broken requirement: “refuses after five minutes and sends nothing”. The tests never wait and never send email. They give the same answer on any machine, on any day.\n\nIn Node’s `node:assert/strict`, `assert.equal` compares with strict equality, and `assert.deepEqual` compares arrays and objects element by element.\n\n**A test that depends on the time of day is not a test. It is a coin toss.**',
    },
    {
      kind: 'think',
      question: 'The pure `CancellationPolicy` could be tested on its own, with no doubles at all. Why test `CancellationService` too?',
      answer: 'The policy tests prove the rule. The service tests prove the wiring: that `cancel` reads the time from its clock rather than somewhere else, passes the right two instants to the rule, sends the message only when the cancel is allowed, and sends it to the right customer. A bug in any of those would leave every policy test green. Many teams test pure rules thoroughly, with many cases including the edges, and test the class around them with a few cases that cover each path.',
    },
    { kind: 'heading', text: 'Testable design is good design' },
    {
      kind: 'text',
      text: 'Every change in this lesson was made for testing, yet each one also improved the design. The service depends on an interface, so a new channel such as SMS or WhatsApp needs no change to it. The rule lives in one small, named place. And the dependencies are visible in the constructor instead of hidden in the body.',
    },
    {
      kind: 'table',
      caption: 'Common reasons code is hard to test, and the fix for each.',
      columns: ['Hard to test because…', 'Fix'],
      rows: [
        ['It calls `new` on a dependency inside a method or field', 'Receive the dependency through the constructor, typed as an interface'],
        ['It reads the time with `Instant.now()` or `Date.now()`', 'Inject a `Clock`'],
        ['It uses random numbers', 'Inject the random source, so a test can fix the seed or the values'],
        ['It calls static methods or a global singleton that does I/O', 'Wrap the call behind an interface and inject it'],
        ['One method mixes a decision with I/O', 'Extract the decision into a pure function and test it on its own'],
        ['A constructor does real work, such as connecting to a database', 'Keep constructors to assigning fields; do the work in a method, or build the connection outside and pass it in'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Seams have a cost too',
      text: 'An interface with exactly one real implementation, added only for tests, is extra code to read. Add seams where the dependency is slow, unpredictable or external: time, randomness, network, files, databases, other services. Do not add them around simple classes that are fast and give the same answer every time, such as `Money` from [Entities and value objects](lesson:entities-and-value-objects). Tests can just use the real thing.',
    },
    {
      kind: 'text',
      text: '**If a class is hard to test, the test is telling you something about the design. Listen to it.**',
    },
  ],
  takeaways: [
    'A **unit test** arranges objects, acts by calling one method, and asserts on the result, in milliseconds. That only works if the code can run without the real clock, network or database.',
    'A **seam** is a place where behavior can change without editing the code, like the bowler’s end in the nets. Constructor parameters typed as interfaces are the usual seams.',
    'Inject time: Java’s `Clock`, with `Clock.fixed` in tests, or a small `Clock` interface in TypeScript.',
    'Keep decisions in **pure functions**; they need no doubles. Push I/O to the edges.',
    'Test doubles: stubs give canned answers, spies record calls, fakes take shortcuts, mocks check expected calls. Prefer simple hand-written doubles.',
    'Code that is hard to test is usually badly designed. The fixes, such as visible dependencies and small focused classes, help the design too.',
  ],
  explainIt:
    'I design for testability by making every slow or unpredictable dependency a seam. It is like practicing in the nets: the batter is real, but the bowling machine and the coach’s notebook are stand-ins. In a cancellation example, the service used to create its own email sender and call `Instant.now()`, so a test would have to wait real minutes and send real email. I changed it to receive a `NotificationSender` interface and a `Clock` through its constructor, and I moved the five-minute rule into a pure function. Production passes `Clock.systemUTC()` and the real sender; tests pass `Clock.fixed` and a recording spy, and check the result and the recorded message. The tests run in milliseconds, give the same answer every time, and cover the exact boundary.',
  references: [
    {
      title: 'Test Double',
      url: 'https://martinfowler.com/bliki/TestDouble.html',
      source: 'Martin Fowler',
      note: 'One page on dummies, fakes, stubs, spies and mocks, using Gerard Meszaros’s terms.',
    },
    {
      title: 'Clock (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/Clock.html',
      source: 'Oracle JDK documentation',
      note: 'Why to pass a `Clock` into code that needs the time, and the fixed and offset clocks for tests.',
    },
    {
      title: 'Legacy Seam',
      url: 'https://martinfowler.com/bliki/LegacySeam.html',
      source: 'Martin Fowler',
      note: 'Michael Feathers’s idea of a seam, and how seams help put existing code under test.',
    },
    {
      title: 'Test runner',
      url: 'https://nodejs.org/api/test.html',
      source: 'Node.js documentation',
      note: 'The `node:test` module used in the TypeScript tests, and how `node --test` finds test files.',
    },
    {
      title: 'JUnit User Guide',
      url: 'https://docs.junit.org/current/user-guide/',
      source: 'JUnit',
      note: 'The official guide to writing and running JUnit Jupiter tests in Java, with links to every section.',
    },
  ],
});
