import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram ---------- */

const cLookup: DiagramNode = {
  id: 'lookup',
  label: 'OrderLookup',
  kind: 'class',
  x: 150,
  y: 90,
  members: ['- pool: ConnectionPool', '---', '+ findStatus(orderId: String): String'],
  info: '**OrderLookup** is the client, the customer at the bank. It needs a database connection for a moment on every call. It borrows one from the pool and gives it back.',
};

const cPool: DiagramNode = {
  id: 'pool',
  label: 'ConnectionPool',
  kind: 'class',
  x: 535,
  y: 105,
  members: [
    '- maxSize: int',
    '- idle: Deque<DbConnection>',
    '- permits: Semaphore',
    '- factory: Supplier<DbConnection>',
    '---',
    '+ acquire(timeoutMs: long): DbConnection',
    '+ release(conn: DbConnection): void',
  ],
  hidden: true,
  info: '**ConnectionPool** is the branch manager. It opens connections when needed, up to `maxSize`, keeps returned ones in an idle list, and makes callers wait when all are in use.',
};

const cConn: DiagramNode = {
  id: 'conn',
  label: 'DbConnection',
  kind: 'class',
  x: 535,
  y: 345,
  members: ['- id: int', '- autoCommit: boolean', '---', '+ query(sql: String, param: String): String', '+ reset(): void'],
  hidden: true,
  info: '**DbConnection** is the expensive object, a counter with a trained teller. Opening one takes several network round trips, so the pool keeps them open and lends them out.',
};

/* ---------- Diagram 2: three requests, a pool of two ---------- */

const reqNode = (id: string, label: string, y: number, hidden: boolean, info: string): DiagramNode => ({
  id,
  label,
  kind: 'object',
  x: 100,
  y,
  w: 150,
  hidden,
  info,
});

const rA = reqNode('a', 'Request A', 50, false, 'One request being handled by the server, on its own thread. It needs a connection for a short query.');
const rB = reqNode('b', 'Request B', 150, false, 'A second request, arriving while A is still running.');
const rC = reqNode('c', 'Request C', 250, false, 'A third request, arriving while A and B both hold connections.');
const rD = reqNode('d', 'Request D', 350, true, 'A later request. By now the pool has idle connections ready.');

const rPool: DiagramNode = {
  id: 'pool',
  label: 'pool: ConnectionPool',
  kind: 'object',
  x: 410,
  y: 200,
  w: 204,
  info: 'A pool with `maxSize = 2`, like a branch with two desks. It starts empty and opens connections only when they are first needed.',
};

const rDb: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'PostgreSQL, say',
  kind: 'database',
  x: 690,
  y: 200,
  w: 150,
  info: 'The database server. Every open connection uses memory on it, and it accepts only a limited number of them.',
};

const poolState = (idle: string, inUse: number, waiting: string) =>
  [{ label: 'pool', content: `idle:    [${idle}]\nin use:  ${inUse} of 2\nwaiting: [${waiting}]`, language: 'text' }];

/* ---------- Before the pool: a new connection for every check ---------- */

const nA = reqNode('a', 'Request A', 50, false, 'A status check running the first `OrderLookup`: it opens a connection, runs one query and closes it.');
const nB = reqNode('b', 'Request B', 150, false, 'A second status check. It opens a connection of its own.');
const nC = reqNode('c', 'Request C', 250, false, 'A third status check, arriving at the same moment as B.');
const n101 = reqNode('r101', 'Request 101', 350, true, 'One of the hundreds of checks at the innings break, arriving after about 100 connections are already open.');

const dbState = (open: string, extra = '') =>
  [{ label: 'Database', content: `open connections: ${open}\nmax_connections:  typically 100${extra}`, language: 'text' }];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is the innings break of a big match. Thousands of people open the food app to order snacks before play resumes, and they keep checking where their order is. Every check makes the server open a fresh connection to the database, run one tiny query and close the connection again.\n\nOpening that connection is the slow part, often slower than the query itself. Then the database reaches its connection limit and starts refusing new ones. Orders fail at the exact moment the app is busiest.',
    },
    {
      kind: 'text',
      text: 'First, what a connection is. Before a program can send a query to a database, it needs a **connection**: an open network link to the database server, with the user already logged in. Opening one takes several network round trips: one to set up the network link, often more to encrypt it, and more to log in.\n\nThe examples use a pretend connection class. It prints a line when it opens and closes, so you can count how often that happens. Its `query` method only reports which connection ran the query. A real one would send the SQL with the parameter filled in for the `?`.',
    },
    {
      kind: 'text',
      text: 'It also has one setting, `autoCommit`, that code can change. When `autoCommit` is on, each statement is saved as soon as it runs; turning it off lets several statements form one transaction. The setting matters later. `AtomicInteger` is a counter that stays correct even when several threads increment it at once; here it numbers the connections #1, #2 and so on.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DbConnection.java',
      caption: 'A stand-in for a real database connection.',
      code: `import java.util.concurrent.atomic.AtomicInteger;

public class DbConnection {
    private static final AtomicInteger NEXT_ID = new AtomicInteger(1);

    private final int id;
    private boolean autoCommit = true;

    public DbConnection() {
        this.id = NEXT_ID.getAndIncrement();
        System.out.println("Opening connection #" + id); // slow in real life
    }

    public String query(String sql, String param) {
        return "#" + id + " ran query for " + param;
    }

    public void setAutoCommit(boolean autoCommit) {
        this.autoCommit = autoCommit;
    }

    public boolean isAutoCommit() {
        return autoCommit;
    }

    /** Puts every setting back to its default, ready for the next user. */
    public void reset() {
        autoCommit = true;
    }

    public void close() {
        System.out.println("Closing connection #" + id);
    }

    public int getId() {
        return id;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'dbConnection.ts',
          code: `class DbConnection {
  private static nextId = 1;

  private readonly id: number;
  private autoCommit = true;

  constructor() {
    this.id = DbConnection.nextId++;
    console.log(\`Opening connection #\${this.id}\`); // slow in real life
  }

  query(sql: string, param: string): string {
    return \`#\${this.id} ran query for \${param}\`;
  }

  setAutoCommit(autoCommit: boolean): void {
    this.autoCommit = autoCommit;
  }

  isAutoCommit(): boolean {
    return this.autoCommit;
  }

  /** Puts every setting back to its default, ready for the next user. */
  reset(): void {
    this.autoCommit = true;
  }

  close(): void {
    console.log(\`Closing connection #\${this.id}\`);
  }

  getId(): number {
    return this.id;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice `reset`. Nothing calls it yet, but it will matter once one connection serves more than one request.\n\nHere is the naive lookup that the innings-break rush runs thousands of times. Every call opens a connection, runs one query and closes it, in a `finally` block so it closes even if the query fails.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderLookup.java',
      caption: 'The problem: a new connection for every call.',
      code: `public class OrderLookup {
    public String findStatus(String orderId) {
        DbConnection conn = new DbConnection();
        try {
            return conn.query("SELECT status FROM orders WHERE id = ?", orderId);
        } finally {
            conn.close();
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderLookup.ts',
          code: `class OrderLookup {
  findStatus(orderId: string): string {
    const conn = new DbConnection();
    try {
      return conn.query('SELECT status FROM orders WHERE id = ?', orderId);
    } finally {
      conn.close();
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Two lookups, two connections opened and thrown away.',
      code: `OrderLookup lookup = new OrderLookup();
System.out.println(lookup.findStatus("A-1001"));
System.out.println(lookup.findStatus("A-1002"));
// Opening connection #1
// Closing connection #1
// #1 ran query for A-1001
// Opening connection #2
// Closing connection #2
// #2 ran query for A-1002`,
      alternatives: [
        {
          language: 'ts',
          code: `const lookup = new OrderLookup();
console.log(lookup.findStatus('A-1001'));
console.log(lookup.findStatus('A-1002'));
// Opening connection #1
// Closing connection #1
// #1 ran query for A-1001
// Opening connection #2
// Closing connection #2
// #2 ran query for A-1002`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Two lookups opened two connections and threw both away. Each “Closing” line prints before its result, because the `finally` block runs before `findStatus` hands the result back to `println`. Now picture this at thousands of checks a minute.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'No pool: every check opens its own connection',
        width: 800,
        height: 410,
        nodes: [nA, nB, nC, n101, rDb],
        edges: [
          { id: 'a-db', from: 'a', to: 'db' },
          { id: 'b-db', from: 'b', to: 'db' },
          { id: 'c-db', from: 'c', to: 'db' },
          { id: 'r-db', from: 'r101', to: 'db', hidden: true },
        ],
        steps: [
          {
            title: 'Three checks, no pool',
            caption: 'Each status check runs the first `OrderLookup`: open a connection, run one query, close it. Three checks arrive close together.',
            focus: ['a', 'b', 'c', 'db'],
            inspect: dbState('0'),
          },
          {
            title: 'A opens a connection',
            caption: 'Request A runs `new DbConnection()`. Setting up the network link and logging in take several round trips, often longer than the query itself.',
            focus: ['a', 'db'],
            activeEdges: ['a-db'],
            nodeState: { a: { tone: 'busy', badge: 'opening #1' } },
            packets: [
              { path: ['a', 'db'], label: 'connect + login' },
              { path: ['db', 'a'], label: 'connected', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'Opening connection #1', language: 'text' }],
          },
          {
            title: 'One tiny query',
            caption: 'A runs its one query and gets the order’s status back. This is the only part of the work anyone wanted.',
            focus: ['a', 'db'],
            activeEdges: ['a-db'],
            packets: [
              { path: ['a', 'db'], label: 'SELECT status…' },
              { path: ['db', 'a'], label: 'status', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'And closes it',
            caption: 'The `finally` block closes the connection. The next check will pay the whole opening cost again.',
            focus: ['a', 'db'],
            activeEdges: ['a-db'],
            nodeState: { a: { tone: 'ok', badge: 'done' } },
            packets: [{ path: ['a', 'db'], label: 'close', tone: 'data' }],
            inspect: [{ label: 'Console', content: 'Closing connection #1', language: 'text' }],
          },
          {
            title: 'B and C pay again',
            caption: 'B and C each open a fresh connection of their own, at the same moment, for one query each. Nothing is reused, and nothing limits how many are open at once.',
            focus: ['b', 'c', 'db'],
            activeEdges: ['b-db', 'c-db'],
            nodeState: { b: { tone: 'busy', badge: 'opening #2' }, c: { tone: 'busy', badge: 'opening #3' } },
            packets: [
              { path: ['b', 'db'], label: 'connect + login' },
              { path: ['c', 'db'], label: 'connect + login' },
              { path: ['db', 'b'], label: 'connected', tone: 'response', delay: 1 },
              { path: ['db', 'c'], label: 'connected', tone: 'response', delay: 1 },
            ],
            inspect: dbState('2'),
          },
          {
            title: 'The innings break',
            caption: 'At the innings break, hundreds of checks arrive at once and each opens its own connection. Once about 100 are open, the database refuses new ones, and orders fail when the app is busiest.',
            show: ['r101', 'r-db'],
            focus: ['r101', 'db'],
            activeEdges: ['r-db'],
            nodeState: { db: { tone: 'error', badge: 'limit reached' }, r101: { tone: 'error', badge: 'refused' } },
            packets: [
              { path: ['r101', 'db'], label: 'connect + login' },
              { path: ['db', 'r101'], label: 'refused', tone: 'error', delay: 1 },
            ],
            inspect: dbState('about 100, the limit', '\nnew connection:   refused'),
          },
        ],
      },
    },
    {
      kind: 'list',
      items: [
        '**Wasted time.** Each query pays the full cost of opening a connection, which is often slower than the query itself.',
        '**No upper limit.** A spike of 500 simultaneous requests tries to open 500 connections. PostgreSQL’s documentation says its default limit, `max_connections`, is typically 100. Once the limit is reached, the database refuses new connections.',
        '**Wasted work on the database.** Each new connection makes the database server set up and tear down memory and state for a session that lasts a few milliseconds.',
      ],
    },
    {
      kind: 'text',
      text: '**Opening a connection for one query is like hiring a teller for one deposit.**',
    },
    { kind: 'heading', text: 'Open a few, keep them, lend them' },
    {
      kind: 'text',
      text: 'The fix is to open a few connections once and keep them open. A request borrows one, runs its query and gives it back for the next request. A ceiling on how many can exist means a rush can never flood the database. When all are busy, a request waits its turn, briefly.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Counters at a bank branch',
      text: 'Think of a bank branch on the first working day of the month. At 10 am only one counter is open. As the queue grows, the manager opens a second, then a third, up to the five desks the branch has, and no more. You take a token and wait. When a counter frees up, the teller clears the last customer’s papers and calls the next token. If your token is not called in 20 minutes, you give up and leave.\n\nNo bank hires and trains a new teller for each customer, then lets them go after one deposit. That is what the first `OrderLookup` did with connections.',
    },
    {
      kind: 'table',
      caption: 'Every part of the bank has a partner in the code.',
      columns: ['At the bank', 'In the pattern', 'In the code'],
      rows: [
        ['A counter with a trained teller', 'A pooled object: expensive to set up', '`DbConnection`'],
        ['The branch manager', 'The **pool**', '`ConnectionPool`'],
        ['Five desks, and no more', 'The maximum size', '`maxSize`'],
        ['Opening another counter as the queue grows', 'Create only when needed', '`factory`'],
        ['Taking a token and waiting', '**Acquire**, waiting when all are busy', '`acquire(timeoutMs)`'],
        ['Giving up after 20 minutes', 'The timeout', 'a `TimeoutException`'],
        ['Clearing the desk, calling the next token', '**Release**: reset, serve the next waiter', '`release(conn)`'],
      ],
    },
    {
      kind: 'text',
      text: 'This idea has a name: the **Object Pool** pattern. Like Null Object and Repository, it is not one of the 23 patterns in the original *Design Patterns* book, but it is everywhere in real systems.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Object pool', meaning: 'An object that keeps a set of ready-made objects and lends them out, instead of creating and destroying one for each use.' },
        { term: 'Acquire', meaning: 'Borrow an object from the pool. Also called *checkout* or *borrow*.' },
        { term: 'Release', meaning: 'Give a borrowed object back so someone else can use it. Also called *return* or *checkin*.' },
        { term: 'Idle', meaning: 'An object in the pool that nobody is using right now, ready to be lent: an open counter with nobody at it.' },
        { term: 'Thread', meaning: 'One independent path of execution inside a program. A server handles many requests at the same time by running each on its own thread.' },
        { term: 'Pool exhaustion', meaning: 'Every object is lent out and the pool is at its maximum size. New callers must wait or fail.' },
      ],
    },
    { kind: 'heading', text: 'How a pool behaves' },
    {
      kind: 'text',
      text: 'A pool follows three rules.\n\n1. **Acquire:** if an idle object is available, lend it. Otherwise, if fewer than `maxSize` objects exist, create a new one and lend it. Otherwise, wait until someone releases one, and give up with an error after a timeout.\n2. **Release:** reset the object to a clean state, then hand it to the longest-waiting caller, or put it back on the idle list.\n3. **Never more than `maxSize`:** the pool protects the database as much as it saves time.\n\nThe first picture shows the classes involved.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Object Pool: the client borrows, the pool owns',
        width: 800,
        height: 430,
        nodes: [cLookup, cPool, cConn],
        edges: [
          { id: 'lookup-pool', from: 'lookup', to: 'pool', relation: 'association', hidden: true },
          { id: 'pool-conn', from: 'pool', to: 'conn', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'lookup-conn', from: 'lookup', to: 'conn', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'The client needs connections',
            caption: '`OrderLookup` runs one query per call. It needs a connection for a few milliseconds each time.',
            focus: ['lookup'],
          },
          {
            title: 'It holds a pool',
            caption: 'Instead of creating connections, `OrderLookup` keeps a reference to a `ConnectionPool`, passed in through its constructor.',
            show: ['pool', 'lookup-pool'],
            focus: ['lookup', 'pool'],
            activeEdges: ['lookup-pool'],
          },
          {
            title: 'The pool owns the connections',
            caption: 'The pool creates every connection and decides when it is closed, so the relationship is composition: the filled diamond. One pool holds any number of connections (`0..*`), up to its `maxSize`.',
            show: ['conn', 'pool-conn'],
            focus: ['pool', 'conn'],
            activeEdges: ['pool-conn'],
          },
          {
            title: 'The client only borrows',
            caption: 'The client uses a connection briefly, inside one method call, then gives it back, like a customer at a counter. That is a dependency (dashed arrow), not ownership. It never stores a connection in a field.',
            show: ['lookup-conn'],
            focus: ['lookup', 'conn'],
            activeEdges: ['lookup-conn'],
          },
          {
            title: 'Inside the pool',
            caption: '`idle` holds connections that are free. `permits` counts how many more can be lent, and makes callers wait when none are left. `factory` is the code that opens a new connection.',
            focus: ['pool'],
            inspect: [
              {
                label: 'ConnectionPool fields',
                content: 'maxSize  most connections that may exist at once\nidle     free connections, most recent first\npermits  lends left; acquire waits at 0\nfactory  opens a new connection when needed',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The client borrows for a moment. The pool owns for the long run.**',
    },
    { kind: 'heading', text: 'The pool in code' },
    {
      kind: 'text',
      text: 'The Java version counts free lends with a `Semaphore` from the JDK. A semaphore holds a number of permits: think of one permit per desk the branch may staff. `tryAcquire` takes one, waiting up to a timeout if none are left, and `release` gives one back, waking a waiting thread. The JDK’s own documentation for `Semaphore` uses a pool of items as its example. [Locks, semaphores and deadlocks](lesson:locks-and-synchronization) covers semaphores in depth.\n\nThe pool starts with `maxSize` permits. Holding a permit means “you may use one connection”. After taking one, the caller takes an idle connection, or opens a new one if the idle list is empty. `withConnection` borrows a connection, runs your code, and releases it in a `finally` block, so a failing query cannot leak the connection.',
    },
    {
      kind: 'text',
      text: 'The TypeScript version looks different, because JavaScript runs your code on a single thread. A caller cannot block and wait. Instead, `acquire` returns a **Promise**: a value that arrives later, which the caller awaits. When the pool is full, it keeps the waiting callers’ resolve functions in a queue, and `release` hands the connection straight to the first one. A timer rejects the promise if nobody releases in time. The behavior matches the Java version.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ConnectionPool.java',
      caption: 'A small, thread-safe connection pool.',
      code: `import java.util.Deque;
import java.util.concurrent.ConcurrentLinkedDeque;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.function.Function;
import java.util.function.Supplier;

public class ConnectionPool {
    private final int maxSize;
    private final Supplier<DbConnection> factory;
    private final Deque<DbConnection> idle = new ConcurrentLinkedDeque<>();
    private final Semaphore permits;

    public ConnectionPool(int maxSize, Supplier<DbConnection> factory) {
        if (maxSize < 1) {
            throw new IllegalArgumentException("maxSize must be at least 1, got " + maxSize);
        }
        this.maxSize = maxSize;
        this.factory = factory;
        this.permits = new Semaphore(maxSize, true); // true: waiting threads are served in order
    }

    public DbConnection acquire(long timeoutMs) throws InterruptedException, TimeoutException {
        if (!permits.tryAcquire(timeoutMs, TimeUnit.MILLISECONDS)) {
            throw new TimeoutException("No connection available within " + timeoutMs + " ms");
        }
        DbConnection conn = idle.pollFirst();
        if (conn != null) {
            return conn;
        }
        try {
            return factory.get();
        } catch (RuntimeException e) {
            permits.release(); // opening failed: give the permit back
            throw e;
        }
    }

    public void release(DbConnection conn) {
        conn.reset();
        idle.offerFirst(conn);
        permits.release();
    }

    public <T> T withConnection(long timeoutMs, Function<DbConnection, T> work)
            throws InterruptedException, TimeoutException {
        DbConnection conn = acquire(timeoutMs);
        try {
            return work.apply(conn);
        } finally {
            release(conn);
        }
    }

    public int getInUseCount() {
        return maxSize - permits.availablePermits();
    }

    public int getIdleCount() {
        return idle.size();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'connectionPool.ts',
          code: `class ConnectionPool {
  private readonly maxSize: number;
  private readonly factory: () => DbConnection;
  private readonly idle: DbConnection[] = [];
  private readonly waiters: ((conn: DbConnection) => void)[] = [];
  private inUse = 0;

  constructor(maxSize: number, factory: () => DbConnection) {
    if (!Number.isInteger(maxSize) || maxSize < 1) {
      throw new RangeError(\`maxSize must be at least 1, got \${maxSize}\`);
    }
    this.maxSize = maxSize;
    this.factory = factory;
  }

  async acquire(timeoutMs: number): Promise<DbConnection> {
    if (this.inUse < this.maxSize) {
      const conn = this.idle.pop() ?? this.factory();
      this.inUse++;
      return conn;
    }
    return new Promise((resolve, reject) => {
      const waiter = (conn: DbConnection): void => {
        clearTimeout(timer);
        resolve(conn);
      };
      const timer = setTimeout(() => {
        this.waiters.splice(this.waiters.indexOf(waiter), 1);
        reject(new Error(\`No connection available within \${timeoutMs} ms\`));
      }, timeoutMs);
      this.waiters.push(waiter);
    });
  }

  release(conn: DbConnection): void {
    conn.reset();
    const next = this.waiters.shift();
    if (next !== undefined) {
      next(conn); // hand it straight to the longest waiter: still in use
    } else {
      this.idle.push(conn);
      this.inUse--;
    }
  }

  async withConnection<T>(timeoutMs: number, work: (conn: DbConnection) => T | Promise<T>): Promise<T> {
    const conn = await this.acquire(timeoutMs);
    try {
      return await work(conn); // await: release only after async work has finished
    } finally {
      this.release(conn);
    }
  }

  getInUseCount(): number {
    return this.inUse;
  }

  getIdleCount(): number {
    return this.idle.length;
  }
}`,
        },
      ],
    },
    {
      kind: 'list',
      items: [
        '**Why release resets.** The next borrower must get a clean connection, the way a teller clears the desk. Without `reset`, a setting one request changed would leak into an unrelated request.',
        '**Why most-recent-first.** `idle` hands out the connection returned last. It is the one most likely to still be healthy, and the others can sit unused until a cleanup task closes them.',
        '**Why the `catch` in `acquire` (Java).** If opening a connection fails, the permit must go back, or the pool would shrink by one forever.',
      ],
    },
    {
      kind: 'text',
      text: 'Here is the pool on its own, with `maxSize` 2 and a 100 ms timeout. The `try` block catches the timeout error so the program can print its message and carry on.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Acquire, exhaust, release, reuse.',
      code: `ConnectionPool pool = new ConnectionPool(2, DbConnection::new);

DbConnection a = pool.acquire(100);
DbConnection b = pool.acquire(100);
System.out.println(a.query("SELECT status FROM orders WHERE id = ?", "A-1001"));
System.out.println("in use: " + pool.getInUseCount() + ", idle: " + pool.getIdleCount());

try {
    pool.acquire(100);
} catch (TimeoutException e) {
    System.out.println(e.getMessage());
}

a.setAutoCommit(false); // this request changed a setting and never changed it back
pool.release(a);
DbConnection c = pool.acquire(100);
System.out.println("got #" + c.getId() + ", autoCommit=" + c.isAutoCommit());

pool.release(b);
pool.release(c);
System.out.println("in use: " + pool.getInUseCount() + ", idle: " + pool.getIdleCount());
// Opening connection #1
// Opening connection #2
// #1 ran query for A-1001
// in use: 2, idle: 0
// No connection available within 100 ms
// got #1, autoCommit=true
// in use: 0, idle: 2`,
      alternatives: [
        {
          language: 'ts',
          code: `const pool = new ConnectionPool(2, () => new DbConnection());

const a = await pool.acquire(100);
const b = await pool.acquire(100);
console.log(a.query('SELECT status FROM orders WHERE id = ?', 'A-1001'));
console.log(\`in use: \${pool.getInUseCount()}, idle: \${pool.getIdleCount()}\`);

try {
  await pool.acquire(100);
} catch (e) {
  console.log((e as Error).message);
}

a.setAutoCommit(false); // this request changed a setting and never changed it back
pool.release(a);
const c = await pool.acquire(100);
console.log(\`got #\${c.getId()}, autoCommit=\${c.isAutoCommit()}\`);

pool.release(b);
pool.release(c);
console.log(\`in use: \${pool.getInUseCount()}, idle: \${pool.getIdleCount()}\`);
// Opening connection #1
// Opening connection #2
// #1 ran query for A-1001
// in use: 2, idle: 0
// No connection available within 100 ms
// got #1, autoCommit=true
// in use: 0, idle: 2`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Only two “Opening” lines: the pool never made a third connection. The third `acquire` waited 100 ms and gave up, like a customer whose token is never called. `a` switched `autoCommit` off, but `release` reset it, so the next borrower got #1 with `autoCommit=true`: a clean desk. At the end both connections sit idle, still open.\n\nNow `OrderLookup` borrows instead of creating. `withConnection` gives the connection back for it. In TypeScript, `findStatus` returns a `Promise<string>`, because it may have to wait.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderLookup.java',
      caption: 'The client after the change: borrow, use, return.',
      code: `public class OrderLookup {
    private final ConnectionPool pool;

    public OrderLookup(ConnectionPool pool) {
        this.pool = pool;
    }

    public String findStatus(String orderId) throws InterruptedException, TimeoutException {
        return pool.withConnection(1000, conn -> conn.query("SELECT status FROM orders WHERE id = ?", orderId));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderLookup.ts',
          code: `class OrderLookup {
  private readonly pool: ConnectionPool;

  constructor(pool: ConnectionPool) {
    this.pool = pool;
  }

  findStatus(orderId: string): Promise<string> {
    return this.pool.withConnection(1000, (conn) => conn.query('SELECT status FROM orders WHERE id = ?', orderId));
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'No `new DbConnection()`, no `close()`: the lookup says what to do with a connection, and the pool does the rest.\n\nThe last demo shows waiting. The pool has a single connection. The main program borrows it, then starts a second thread that also needs one. In Java, `new Thread(...)` creates the thread, `start` runs it alongside the main program, and `join` waits for it to finish. In TypeScript, the second caller is simply a promise that has not resolved yet.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'A second caller waits, then gets the released connection.',
      code: `ConnectionPool pool = new ConnectionPool(1, DbConnection::new);
OrderLookup lookup = new OrderLookup(pool);
System.out.println(lookup.findStatus("A-1001"));

DbConnection held = pool.acquire(100); // main holds the only connection
Thread worker = new Thread(() -> {
    try {
        System.out.println("worker: " + lookup.findStatus("A-1002"));
    } catch (InterruptedException | TimeoutException e) {
        System.out.println("worker failed: " + e.getMessage());
    }
});
worker.start();
Thread.sleep(50); // give the worker time to start waiting
System.out.println("main releases #" + held.getId());
pool.release(held);
worker.join();
// Opening connection #1
// #1 ran query for A-1001
// main releases #1
// worker: #1 ran query for A-1002`,
      alternatives: [
        {
          language: 'ts',
          code: `const pool = new ConnectionPool(1, () => new DbConnection());
const lookup = new OrderLookup(pool);
console.log(await lookup.findStatus('A-1001'));

const held = await pool.acquire(100); // main holds the only connection
const worker = lookup.findStatus('A-1002').then((result) => console.log(\`worker: \${result}\`));
console.log(\`main releases #\${held.getId()}\`);
pool.release(held);
await worker;
// Opening connection #1
// #1 ran query for A-1001
// main releases #1
// worker: #1 ran query for A-1002`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The first lookup opened #1 and gave it back. Then main held #1, so the worker’s lookup waited, like a customer holding a token while the only counter is busy. When main released #1, the pool handed it straight to the worker. Three uses, one “Opening” line.\n\nNow step through the same ideas with a pool of two and three requests arriving close together.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Three requests, a pool of two',
        width: 800,
        height: 410,
        nodes: [rA, rB, rC, rD, rPool, rDb],
        edges: [
          { id: 'a-p', from: 'a', to: 'pool' },
          { id: 'b-p', from: 'b', to: 'pool' },
          { id: 'c-p', from: 'c', to: 'pool' },
          { id: 'd-p', from: 'd', to: 'pool', hidden: true },
          { id: 'p-db', from: 'pool', to: 'db' },
        ],
        steps: [
          {
            title: 'An empty pool',
            caption: 'The pool allows at most 2 connections and has opened none yet, like a branch with two desks and no counter open. Three requests are about to arrive, each on its own thread.',
            focus: ['pool'],
            inspect: poolState('', 0, ''),
          },
          {
            title: 'Request A asks for a connection',
            caption: 'A calls `acquire`. Nothing is idle and nothing is in use, so the pool may open a new connection.',
            focus: ['a', 'pool'],
            activeEdges: ['a-p'],
            packets: [{ path: ['a', 'pool'], label: 'acquire()' }],
          },
          {
            title: 'The pool opens connection #1',
            caption: 'The pool connects to the database. This is the slow part: network setup and login. It happens once for #1, not once per query.',
            focus: ['pool', 'db'],
            activeEdges: ['p-db'],
            nodeState: { pool: { tone: 'busy', badge: 'opening #1' } },
            packets: [
              { path: ['pool', 'db'], label: 'connect + login' },
              { path: ['db', 'pool'], label: 'connected', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'A gets #1',
            caption: 'The pool lends connection #1 to A. One of two is now in use.',
            focus: ['a', 'pool'],
            activeEdges: ['a-p'],
            packets: [{ path: ['pool', 'a'], label: '#1', tone: 'response' }],
            inspect: poolState('', 1, ''),
          },
          {
            title: 'Request B asks',
            caption: 'B calls `acquire` while A is still busy. Nothing is idle, but only 1 of 2 is in use, so the pool may open another.',
            focus: ['b', 'pool'],
            activeEdges: ['b-p'],
            packets: [{ path: ['b', 'pool'], label: 'acquire()' }],
          },
          {
            title: 'The pool opens connection #2',
            caption: 'The pool connects to the database a second time: another slow setup, again paid once, not once per query.',
            focus: ['pool', 'db'],
            activeEdges: ['p-db'],
            nodeState: { pool: { tone: 'busy', badge: 'opening #2' } },
            packets: [
              { path: ['pool', 'db'], label: 'connect + login' },
              { path: ['db', 'pool'], label: 'connected', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'B gets #2',
            caption: 'The pool lends connection #2 to B. Both desks are staffed: the pool is at its maximum.',
            focus: ['b', 'pool'],
            activeEdges: ['b-p'],
            nodeState: { pool: { tone: 'warn', badge: 'full' } },
            packets: [{ path: ['pool', 'b'], label: '#2', tone: 'response' }],
            inspect: poolState('', 2, ''),
          },
          {
            title: 'Request C has to wait',
            caption: 'C calls `acquire`. Both connections are in use and the pool may not open a third, so C waits, holding its token. Its timeout clock starts.',
            focus: ['c', 'pool'],
            activeEdges: ['c-p'],
            nodeState: { c: { tone: 'warn', badge: 'waiting' }, pool: { tone: 'warn', badge: 'full' } },
            packets: [{ path: ['c', 'pool'], label: 'acquire()' }],
            inspect: poolState('', 2, 'C'),
          },
          {
            title: 'A finishes and releases #1',
            caption: 'A’s query is done. It calls `release(#1)`. The pool resets the connection’s settings, clearing the desk. The connection stays open: it is not closed.',
            focus: ['a', 'pool'],
            activeEdges: ['a-p'],
            nodeState: { c: { tone: 'warn', badge: 'waiting' } },
            packets: [{ path: ['a', 'pool'], label: 'release(#1)', tone: 'data' }],
          },
          {
            title: 'C gets #1 straight away',
            caption: 'The pool hands #1 to C, the longest waiter. No new connection, no trip to the database. C waited only as long as A’s query took.',
            focus: ['c', 'pool'],
            activeEdges: ['c-p'],
            nodeState: { c: { tone: 'ok', badge: 'got #1' } },
            packets: [{ path: ['pool', 'c'], label: '#1', tone: 'response' }],
            inspect: poolState('', 2, ''),
          },
          {
            title: 'B releases #2',
            caption: 'B finishes. Nobody is waiting, so #2 goes onto the idle list, still open and ready.',
            focus: ['b', 'pool'],
            activeEdges: ['b-p'],
            packets: [{ path: ['b', 'pool'], label: 'release(#2)', tone: 'data' }],
            inspect: poolState('#2', 1, ''),
          },
          {
            title: 'A later request: instant',
            caption: 'Request D arrives and gets idle connection #2 at once, with no opening cost. Two connections have served four requests, and the database never saw more than two.',
            show: ['d', 'd-p'],
            focus: ['d', 'pool'],
            activeEdges: ['d-p'],
            nodeState: { d: { tone: 'ok', badge: 'got #2' } },
            packets: [
              { path: ['d', 'pool'], label: 'acquire()' },
              { path: ['pool', 'd'], label: '#2', tone: 'response', delay: 1 },
            ],
            inspect: poolState('', 2, ''),
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Two counters served four customers, and the branch never needed a third desk.**',
    },
    { kind: 'heading', text: 'Sizing and timeouts' },
    {
      kind: 'text',
      text: 'Two numbers define a pool’s behavior under load: its **maximum size** and its **acquire timeout**. A pool that is too small makes requests queue and time out while the database sits half idle. A pool that is too large can overload the database, and it multiplies across servers.\n\nThe timeout decides what happens when the pool is exhausted. Waiting forever would let a slow database freeze every request thread. A timeout turns that into a clear error that the caller can report or retry, as [Timeouts, retries and backoff](lesson:system-design/timeouts-retries-and-backoff) explains.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'When nobody releases in time',
        width: 800,
        height: 320,
        nodes: [rA, rB, rC, rPool, rDb],
        edges: [
          { id: 'a-p', from: 'a', to: 'pool' },
          { id: 'b-p', from: 'b', to: 'pool' },
          { id: 'c-p', from: 'c', to: 'pool' },
          { id: 'p-db', from: 'pool', to: 'db' },
        ],
        steps: [
          {
            title: 'Both connections are busy',
            caption: 'The pool of two is full. A holds #1 and B holds #2, and both are running slow queries.',
            focus: ['a', 'b', 'pool', 'db'],
            activeEdges: ['a-p', 'b-p', 'p-db'],
            nodeState: {
              a: { tone: 'busy', badge: 'holds #1' },
              b: { tone: 'busy', badge: 'holds #2' },
              pool: { tone: 'warn', badge: 'full' },
            },
            inspect: poolState('', 2, ''),
          },
          {
            title: 'C asks, and waits',
            caption: 'C calls `acquire(100)`: wait at most 100 ms. No permit is free, so C waits in line, holding its token.',
            focus: ['c', 'pool'],
            activeEdges: ['c-p'],
            nodeState: { c: { tone: 'warn', badge: 'waiting' }, pool: { tone: 'warn', badge: 'full' } },
            packets: [{ path: ['c', 'pool'], label: 'acquire(100)' }],
            inspect: poolState('', 2, 'C'),
          },
          {
            title: 'Nobody releases in time',
            caption: 'A and B are still busy when C’s 100 ms run out. The pool does not open a third connection: the limit protects the database.',
            focus: ['a', 'b', 'c', 'pool'],
            nodeState: {
              a: { tone: 'busy', badge: 'still busy' },
              b: { tone: 'busy', badge: 'still busy' },
              c: { tone: 'warn', badge: '100 ms gone' },
            },
          },
          {
            title: 'C gets a clear error',
            caption: 'C gets a `TimeoutException` instead of waiting forever. It can report the error or retry later, and the database never saw more than two connections.',
            focus: ['c', 'pool'],
            activeEdges: ['c-p'],
            nodeState: { c: { tone: 'error', badge: 'timed out' } },
            packets: [{ path: ['pool', 'c'], label: 'TimeoutException', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'No connection available within 100 ms', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Your service runs on 12 servers, and each has a connection pool with a maximum of 10. The PostgreSQL server uses its default `max_connections`, which is typically 100. What happens at the innings break?',
      answer: 'At peak, the 12 pools together try to hold up to 12 × 10 = 120 connections, but the database accepts only about 100. Some servers fail to open connections exactly when traffic is highest. A pool’s size is a share of a limit that all servers have in common. Fix it by planning the total: for example, a maximum of 8 per server (96 in total), leaving a few connections for admin tools. When you add servers, recheck the sum.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'HikariCP',
      text: 'HikariCP is a widely used JDBC connection pool for Java. Spring Boot’s documentation says it prefers HikariCP and always chooses it when it is available; the standard JDBC and JPA starters include it.\n\nIts README lists the settings this lesson built by hand. `maximumPoolSize` (default 10) caps idle plus in-use connections. `connectionTimeout` (default 30 seconds) is how long a caller waits before a `SQLException` is thrown. `maxLifetime` (default 30 minutes) retires connections after a while. The README recommends setting it several seconds shorter than any connection time limit that the database or the network infrastructure imposes.',
    },
    {
      kind: 'text',
      text: 'One more detail from real Java pools: you return a pooled connection by calling its ordinary `close()` method. The JDK documentation for `PooledConnection` explains that when pooling is in use, closing the connection returns it to the pool, and the underlying physical connection is recycled rather than closed. The object your code holds is a stand-in for the real connection, which is the [Proxy](lesson:proxy) pattern. That lets code written for plain connections work unchanged with a pool.',
    },
    { kind: 'heading', text: 'Pitfalls' },
    {
      kind: 'list',
      items: [
        '**Leaks.** Code that acquires and forgets to release shrinks the pool by one each time, until every request times out. Always release in a `finally` block, or use a helper like `withConnection`.',
        '**Dirty objects.** A borrowed object keeps whatever state the last user left: an open transaction, a changed setting. Reset on release, or the next request inherits it, like the last customer’s passbook left on the desk.',
        '**Broken objects.** A connection can die while idle, for example when the database restarts. Real pools test or retire connections, so they do not lend out a dead one.',
        '**Using an object after releasing it.** Once released, the object may already belong to someone else. Never keep a reference to it.',
        '**Releasing twice.** Our small pool would then count one connection twice. A production pool should guard against this, for example by tracking which objects are lent out.',
      ],
    },
    { kind: 'heading', text: 'When not to use it' },
    {
      kind: 'text',
      text: 'A pool pays off only when creating an object is expensive: a network connection, a thread, a large buffer. For ordinary objects it makes things worse. Joshua Bloch’s *Effective Java* advises against keeping your own pool unless the objects are extremely heavyweight. He explains that such pools clutter the code, increase memory use and can hurt performance, because modern garbage collectors handle short-lived lightweight objects very well.\n\nSo do not pool `Order` objects, strings or small value objects. Create them and let the garbage collector do its job. **Pool tellers, not pens.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Thread pools are object pools too',
      text: 'Threads are expensive to create, so servers keep a fixed set of them and hand each one a task. Java’s `Executors.newFixedThreadPool(n)` creates a pool that reuses a fixed number of threads, and extra tasks wait in a queue until a thread is free. Same idea, different expensive object. [Concurrency patterns](lesson:concurrency-patterns) covers thread pools.',
    },
    {
      kind: 'table',
      caption: 'Object Pool and Flyweight both reuse objects, in opposite ways.',
      columns: ['', 'Object Pool', 'Flyweight'],
      rows: [
        ['What is reused', 'Expensive objects with changeable state, such as connections', 'Small immutable objects, such as one car icon shared by every car on a map'],
        ['Sharing', 'One user at a time: borrow, then return', 'Many users at the same time'],
        ['Main goal', 'Avoid the cost of creating and destroying; cap how many exist', 'Save memory by storing shared state once'],
        ['Needs a reset', 'Yes, on every return', 'No: nothing can change'],
      ],
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '**[Factory Method](lesson:factory-method).** The pool does not know how to open a connection. It calls a factory, here a `Supplier<DbConnection>`.',
        '**[Flyweight](lesson:flyweight).** Shares immutable objects among many users at once; a pool lends mutable objects to one user at a time.',
        '**[Proxy](lesson:proxy).** Real pools hand out a proxy whose `close()` returns the connection instead of closing it.',
        '**[Singleton](lesson:singleton).** An application usually has one pool per database. Create it once at startup and pass it in, rather than making it a global singleton.',
        '**Bulkhead.** Separate pools for separate jobs stop one busy feature from taking every connection. See [Circuit breakers and bulkheads](lesson:system-design/circuit-breakers-and-bulkheads).',
      ],
    },
  ],
  takeaways: [
    'An **object pool** keeps expensive objects, such as database connections, and lends them out instead of creating one per use, like bank counters serving tokens.',
    'Acquire takes an idle object, creates one if under `maxSize`, or waits with a timeout. Release resets the object and hands it to the next waiter or back to the idle list.',
    'The maximum size also protects the database: add up the pool sizes across all servers and keep the total under the database’s connection limit.',
    'Always release in `finally` (or a helper like `withConnection`), reset state on return, and never use an object after releasing it.',
    'Pool only heavyweight objects. For ordinary objects, creating new ones is simpler and usually faster.',
  ],
  explainIt:
    'Opening a database connection is slow, and the database accepts only a limited number of them, so I would not open one per request. An object pool keeps a few connections open and lends them out, like bank counters serving tokens. Acquire returns an idle connection, opens a new one if the pool is below its maximum size, or waits up to a timeout and then fails. Release resets the connection and hands it to the next waiting caller or back to the idle list. In Java I would use HikariCP rather than write my own. I keep the total of all pools under the database limit and release in `finally`. I would not pool cheap objects: the garbage collector handles those better.',
  references: [
    {
      title: 'HikariCP',
      url: 'https://github.com/brettwooldridge/HikariCP',
      source: 'HikariCP README (GitHub)',
      note: 'The configuration settings of a production connection pool, with their defaults and meaning.',
    },
    {
      title: 'Semaphore (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Semaphore.html',
      source: 'Oracle, Java SE 21 API documentation',
      note: 'Permits, fairness and a small pool-of-items example in the class description.',
    },
    {
      title: 'PooledConnection (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.sql/javax/sql/PooledConnection.html',
      source: 'Oracle, Java SE 21 API documentation',
      note: 'How closing a pooled JDBC connection recycles it instead of closing it.',
    },
    {
      title: 'SQL Databases: Supported Connection Pools',
      url: 'https://docs.spring.io/spring-boot/reference/data/sql.html',
      source: 'Spring Boot reference documentation',
      note: 'Which pool Spring Boot chooses and why it prefers HikariCP.',
    },
    {
      title: 'Connections and Authentication',
      url: 'https://www.postgresql.org/docs/current/runtime-config-connection.html',
      source: 'PostgreSQL documentation',
      note: 'The `max_connections` setting and why raising it costs server memory.',
    },
  ],
});
