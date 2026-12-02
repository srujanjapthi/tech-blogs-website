import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const cStore: DiagramNode = {
  id: 'store',
  label: 'KeyValueStore',
  kind: 'class',
  x: 215,
  y: 150,
  members: [
    '- data: Map<String, Entry>',
    '- transactions: Deque<ChangeLog>',
    '- clock: Clock',
    '---',
    '+ put(key: String, value: String): void',
    '+ put(key: String, value: String, ttlMillis: long): void',
    '+ get(key: String): Optional<String>',
    '+ delete(key: String): boolean',
    '+ removeExpired(): int',
    '+ begin(): void',
    '+ commit(): void',
    '+ rollback(): void',
    '- liveEntry(key: String): Optional<Entry>',
  ],
  info: '**KeyValueStore** is the only class your code talks to. It owns the map of entries and the stack of open transactions, and it asks a `Clock` for the time.',
};

const cEntry: DiagramNode = {
  id: 'entry',
  label: 'Entry',
  kind: 'class',
  stereotype: 'record',
  x: 620,
  y: 420,
  members: ['+ static NEVER: long', '- value: String', '- expiresAtMillis: long', '---', '+ isExpired(nowMillis: long): boolean'],
  hidden: true,
  info: '**Entry** is one line on the board: a value and the moment it stops counting. It never changes after it is made, so the store and its change logs can share it safely.',
};

const cClock: DiagramNode = {
  id: 'clock',
  label: 'Clock',
  kind: 'class',
  stereotype: 'interface',
  x: 640,
  y: 55,
  members: ['+ nowMillis(): long'],
  hidden: true,
  info: '**Clock** answers one question: what time is it, in milliseconds? The store never reads the computer’s clock directly.',
};

const cManual: DiagramNode = {
  id: 'manual',
  label: 'ManualClock',
  kind: 'class',
  x: 640,
  y: 215,
  members: ['- nowMillis: long', '---', '+ nowMillis(): long', '+ advance(millis: long): void'],
  hidden: true,
  info: '**ManualClock** is a clock for tests and demos. Time moves only when you call `advance`, so a test can jump 5 minutes ahead instantly.',
};

const cLog: DiagramNode = {
  id: 'log',
  label: 'ChangeLog',
  kind: 'class',
  x: 215,
  y: 420,
  members: [
    '- before: Map<String, Optional<Entry>>',
    '---',
    '+ recordBefore(key: String, old: Optional<Entry>): void',
    '+ getChanges(): Map<String, Optional<Entry>>',
    '+ mergeInto(parent: ChangeLog): void',
  ],
  hidden: true,
  info: '**ChangeLog** is one pad of sticky notes: for each key a transaction changed, the entry as it was before the first change.',
};

/* ---------- Diagram 2: a read that finds an expired entry ---------- */

const OTP_KEY = 'otp:9876543210';

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 100,
  y: 190,
  info: 'The login code. Asha has just typed her OTP, so it reads the code stored for her phone number.',
};

const rStore: DiagramNode = {
  id: 'store',
  label: 'store: KeyValueStore',
  kind: 'object',
  x: 380,
  y: 190,
  w: 210,
  info: 'The store object. Every read goes through its private `liveEntry` method, which is where lazy expiry happens.',
};

const rClock: DiagramNode = {
  id: 'clock',
  label: 'clock: ManualClock',
  kind: 'object',
  x: 660,
  y: 90,
  w: 200,
  info: 'The demo clock. It started at 0 and has been moved forward to 300,000 ms: five minutes exactly.',
};

const rData: DiagramNode = {
  id: 'data',
  label: 'data: HashMap',
  kind: 'object',
  x: 660,
  y: 290,
  w: 200,
  info: 'The store’s private map from key to `Entry`. An expired entry stays here until something removes it.',
};

/* ---------- Diagram 3: nested transactions ---------- */

const tCode: DiagramNode = {
  ...rCode,
  y: 200,
  info: 'The admin panel’s code, acting for Meera. Her edit session is open, and she is about to try something bolder inside it.',
};

const tStore: DiagramNode = {
  ...rStore,
  y: 200,
  info: 'The store object. Its `transactions` field is a stack: the newest open transaction is on top, and writes are noted only there.',
};

const tLog1: DiagramNode = {
  id: 'log1',
  label: 'log1: ChangeLog',
  kind: 'object',
  x: 660,
  y: 100,
  w: 190,
  info: 'The change log of Meera’s session, the outer transaction. It remembers that `fee` was `"4000"` (₹40) before she changed it.',
};

const tLog2: DiagramNode = {
  id: 'log2',
  label: 'log2: ChangeLog',
  kind: 'object',
  x: 660,
  y: 300,
  w: 190,
  hidden: true,
  info: 'The change log of the bold try, the inner transaction. It exists only while that try is open.',
};

/* ---------- Diagram 3: the active sweep ---------- */

const aCode: DiagramNode = {
  ...rCode,
  sublabel: 'a timer',
  info: 'Code that runs the sweep on a timer, like the guard’s nightly walk. In the demo, `main` calls it directly.',
};
const aStore: DiagramNode = { ...rStore, info: 'The store object. `removeExpired` reads the clock once and checks every entry against that one moment.' };
const aClock: DiagramNode = { ...rClock, info: 'The demo clock, now at 900,000 ms: fifteen minutes after it started.' };
const aData: DiagramNode = {
  ...rData,
  info: 'The store’s map. It still holds two OTPs that expired five minutes ago, because nobody has read them since.',
};

const SWEEP_BEFORE =
  'otp:9988776655 -> Entry("550113", expiresAt=600000)\notp:9123456780 -> Entry("204871", expiresAt=600000)\nconfig:theme   -> Entry("dark", expiresAt=NEVER)';

/* ---------- Diagram 5: an inner commit, then an outer rollback ---------- */

const mCode: DiagramNode = { ...tCode, info: 'The admin panel’s code, acting for Meera. Her new session is open, and she has set the fee to ₹25.' };
const mLog1: DiagramNode = {
  ...tLog1,
  info: 'The change log of Meera’s new session. It noted that `fee` was `"3000"` (₹30) before she set ₹25.',
};
const mLog2: DiagramNode = { ...tLog2, info: 'The change log of the inner try. It lives only until the inner `commit`.' };

/* ---------- Diagram 6: two threads and a concurrent map ---------- */

const xThreadA: DiagramNode = {
  id: 'ta',
  label: 'a: Thread',
  sublabel: 'checks a code',
  kind: 'object',
  x: 110,
  y: 80,
  w: 150,
  info: 'A thread checking the OTP Asha typed, the old one that has just expired.',
};
const xThreadB: DiagramNode = {
  id: 'tb',
  label: 'b: Thread',
  sublabel: 'sends a new OTP',
  kind: 'object',
  x: 110,
  y: 300,
  w: 150,
  info: 'A thread storing a fresh OTP for Asha, because she tapped Resend.',
};
const xStore: DiagramNode = {
  ...rStore,
  x: 355,
  info: 'The store, changed to use a `ConcurrentHashMap` and no lock. Each map call is safe on its own, but two calls in a row are not one step.',
};
const xData: DiagramNode = {
  ...rData,
  label: 'data: ConcurrentHashMap',
  x: 655,
  y: 190,
  w: 220,
  info: 'A `ConcurrentHashMap`: many threads can call it at once, and each single call is atomic.',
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

const entryJava = `public record Entry(String value, long expiresAtMillis) {
    public static final long NEVER = Long.MAX_VALUE;

    public boolean isExpired(long nowMillis) {
        return nowMillis >= expiresAtMillis;
    }
}`;

const entryTs = `class Entry {
  static readonly NEVER = Number.POSITIVE_INFINITY;

  readonly value: string;
  readonly expiresAtMillis: number;

  constructor(value: string, expiresAtMillis: number) {
    this.value = value;
    this.expiresAtMillis = expiresAtMillis;
  }

  isExpired(nowMillis: number): boolean {
    return nowMillis >= this.expiresAtMillis;
  }
}`;

const changeLogJava = `import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

public class ChangeLog {
    // For each key this transaction changed: the entry before the first change.
    // Optional.empty() means the key did not exist then.
    private final Map<String, Optional<Entry>> before = new HashMap<>();

    public void recordBefore(String key, Optional<Entry> oldEntry) {
        before.putIfAbsent(key, oldEntry);
    }

    public Map<String, Optional<Entry>> getChanges() {
        return Collections.unmodifiableMap(before);
    }

    public void mergeInto(ChangeLog parent) {
        before.forEach(parent::recordBefore);
    }
}`;

const changeLogTs = `class ChangeLog {
  // For each key this transaction changed: the entry before the first change.
  // null means the key did not exist then.
  private readonly before = new Map<string, Entry | null>();

  recordBefore(key: string, oldEntry: Entry | null): void {
    if (!this.before.has(key)) {
      this.before.set(key, oldEntry);
    }
  }

  getChanges(): ReadonlyMap<string, Entry | null> {
    return this.before;
  }

  mergeInto(parent: ChangeLog): void {
    for (const [key, oldEntry] of this.before) {
      parent.recordBefore(key, oldEntry);
    }
  }
}`;

const storeJava = `import java.util.ArrayDeque;
import java.util.Deque;

public class KeyValueStore {
    private final Map<String, Entry> data = new HashMap<>();
    private final Deque<ChangeLog> transactions = new ArrayDeque<>();
    private final Clock clock;

    public KeyValueStore(Clock clock) {
        this.clock = clock;
    }

    public void put(String key, String value) {
        write(key, new Entry(value, Entry.NEVER));
    }

    public void put(String key, String value, long ttlMillis) {
        if (ttlMillis <= 0) {
            throw new IllegalArgumentException("ttl must be positive: " + ttlMillis);
        }
        write(key, new Entry(value, clock.nowMillis() + ttlMillis));
    }

    public Optional<String> get(String key) {
        return liveEntry(key).map(Entry::value);
    }

    public boolean delete(String key) {
        Optional<Entry> old = liveEntry(key);
        if (old.isEmpty()) {
            return false;
        }
        recordBefore(key, old);
        data.remove(key);
        return true;
    }

    /** Active expiry: removes every expired entry and returns how many it removed. */
    public int removeExpired() {
        long now = clock.nowMillis();
        int sizeBefore = data.size();
        data.values().removeIf(entry -> entry.isExpired(now));
        return sizeBefore - data.size();
    }

    /** Entries held in memory, including expired ones not yet removed. */
    public int getEntriesInMemory() {
        return data.size();
    }

    public void begin() {
        transactions.push(new ChangeLog());
    }

    public void commit() {
        ChangeLog finished = popTransaction();
        ChangeLog parent = transactions.peek();
        if (parent != null) {
            finished.mergeInto(parent);
        }
    }

    public void rollback() {
        ChangeLog undone = popTransaction();
        undone.getChanges().forEach((key, oldEntry) ->
                oldEntry.ifPresentOrElse(entry -> data.put(key, entry), () -> data.remove(key)));
    }

    public int getTransactionDepth() {
        return transactions.size();
    }

    private ChangeLog popTransaction() {
        if (transactions.isEmpty()) {
            throw new IllegalStateException("no open transaction");
        }
        return transactions.pop();
    }

    private void write(String key, Entry entry) {
        recordBefore(key, liveEntry(key));
        data.put(key, entry);
    }

    private void recordBefore(String key, Optional<Entry> oldEntry) {
        ChangeLog current = transactions.peek();
        if (current != null) {
            current.recordBefore(key, oldEntry);
        }
    }

    /** Lazy expiry: an expired entry is removed the moment someone looks at it. */
    private Optional<Entry> liveEntry(String key) {
        Entry entry = data.get(key);
        if (entry == null) {
            return Optional.empty();
        }
        if (entry.isExpired(clock.nowMillis())) {
            data.remove(key);
            return Optional.empty();
        }
        return Optional.of(entry);
    }
}`;

const storeTs = `class KeyValueStore {
  private readonly data = new Map<string, Entry>();
  private readonly transactions: ChangeLog[] = [];
  private readonly clock: Clock;

  constructor(clock: Clock) {
    this.clock = clock;
  }

  put(key: string, value: string, ttlMillis?: number): void {
    if (ttlMillis === undefined) {
      this.write(key, new Entry(value, Entry.NEVER));
      return;
    }
    if (!Number.isInteger(ttlMillis) || ttlMillis <= 0) {
      throw new RangeError(\`ttl must be positive: \${ttlMillis}\`);
    }
    this.write(key, new Entry(value, this.clock.nowMillis() + ttlMillis));
  }

  get(key: string): string | null {
    return this.liveEntry(key)?.value ?? null;
  }

  delete(key: string): boolean {
    const old = this.liveEntry(key);
    if (old === null) {
      return false;
    }
    this.recordBefore(key, old);
    this.data.delete(key);
    return true;
  }

  /** Active expiry: removes every expired entry and returns how many it removed. */
  removeExpired(): number {
    const now = this.clock.nowMillis();
    let removed = 0;
    for (const [key, entry] of this.data) {
      if (entry.isExpired(now)) {
        this.data.delete(key);
        removed++;
      }
    }
    return removed;
  }

  /** Entries held in memory, including expired ones not yet removed. */
  getEntriesInMemory(): number {
    return this.data.size;
  }

  begin(): void {
    this.transactions.push(new ChangeLog());
  }

  commit(): void {
    const finished = this.popTransaction();
    const parent = this.transactions.at(-1);
    if (parent !== undefined) {
      finished.mergeInto(parent);
    }
  }

  rollback(): void {
    const undone = this.popTransaction();
    for (const [key, oldEntry] of undone.getChanges()) {
      if (oldEntry === null) {
        this.data.delete(key);
      } else {
        this.data.set(key, oldEntry);
      }
    }
  }

  getTransactionDepth(): number {
    return this.transactions.length;
  }

  private popTransaction(): ChangeLog {
    const top = this.transactions.pop();
    if (top === undefined) {
      throw new Error('no open transaction');
    }
    return top;
  }

  private write(key: string, entry: Entry): void {
    this.recordBefore(key, this.liveEntry(key));
    this.data.set(key, entry);
  }

  private recordBefore(key: string, oldEntry: Entry | null): void {
    this.transactions.at(-1)?.recordBefore(key, oldEntry);
  }

  /** Lazy expiry: an expired entry is removed the moment someone looks at it. */
  private liveEntry(key: string): Entry | null {
    const entry = this.data.get(key);
    if (entry === undefined) {
      return null;
    }
    if (entry.isExpired(this.clock.nowMillis())) {
      this.data.delete(key);
      return null;
    }
    return entry;
  }
}`;

const mainJava = `public class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(0);
        KeyValueStore store = new KeyValueStore(clock);

        // 1. Put, get and delete: Asha logs in, then logs out
        store.put("session:7f3a", "asha");
        System.out.println(show(store, "session:7f3a"));
        System.out.println("deleted: " + store.delete("session:7f3a"));
        System.out.println(show(store, "session:7f3a"));

        // 2. Lazy expiry: Asha's OTP lives for 5 minutes (300,000 ms)
        store.put("otp:9876543210", "381920", 300_000);
        clock.advance(299_000);
        System.out.println("at 4:59 " + show(store, "otp:9876543210"));
        clock.advance(1_000);
        System.out.println("at 5:00 " + show(store, "otp:9876543210"));

        // 3. Active expiry: OTPs that nobody types in
        store.put("otp:9988776655", "550113", 300_000); // Ravi's
        store.put("otp:9123456780", "204871", 300_000); // Imran's
        store.put("config:theme", "dark");
        clock.advance(600_000); // 10 minutes later
        System.out.println("in memory: " + store.getEntriesInMemory());
        System.out.println("removed: " + store.removeExpired());
        System.out.println("in memory: " + store.getEntriesInMemory());

        // 4. Meera tries free delivery inside her session, then undoes just that try
        store.put("fee", "4000");        // the delivery fee in paise: ₹40
        store.begin();                   // her edit session
        store.put("fee", "3000");        // ₹30 for the weekend
        store.begin();                   // a bolder try inside it
        store.put("fee", "0");
        store.put("banner", "Free delivery all weekend");
        System.out.println("trying: " + show(store, "fee") + ", " + show(store, "banner"));
        store.rollback();
        System.out.println("after rollback: " + show(store, "fee") + ", " + show(store, "banner"));
        store.commit();
        System.out.println("after commit: " + show(store, "fee") + ", depth " + store.getTransactionDepth());

        // 5. Commit an inner try, then roll back the whole session
        store.begin();
        store.put("fee", "2500");
        store.begin();
        store.put("fee", "2000");
        store.commit();
        store.rollback();
        System.out.println("session rolled back: " + show(store, "fee"));

        try {
            store.commit();
        } catch (IllegalStateException e) {
            System.out.println("error: " + e.getMessage());
        }
    }

    private static String show(KeyValueStore store, String key) {
        return key + " = " + store.get(key).orElse("(missing)");
    }
}`;

const mainTs = `function show(store: KeyValueStore, key: string): string {
  return \`\${key} = \${store.get(key) ?? '(missing)'}\`;
}

const clock = new ManualClock(0);
const store = new KeyValueStore(clock);

// 1. Put, get and delete: Asha logs in, then logs out
store.put('session:7f3a', 'asha');
console.log(show(store, 'session:7f3a'));
console.log(\`deleted: \${store.delete('session:7f3a')}\`);
console.log(show(store, 'session:7f3a'));

// 2. Lazy expiry: Asha's OTP lives for 5 minutes (300,000 ms)
store.put('otp:9876543210', '381920', 300_000);
clock.advance(299_000);
console.log(\`at 4:59 \${show(store, 'otp:9876543210')}\`);
clock.advance(1_000);
console.log(\`at 5:00 \${show(store, 'otp:9876543210')}\`);

// 3. Active expiry: OTPs that nobody types in
store.put('otp:9988776655', '550113', 300_000); // Ravi's
store.put('otp:9123456780', '204871', 300_000); // Imran's
store.put('config:theme', 'dark');
clock.advance(600_000); // 10 minutes later
console.log(\`in memory: \${store.getEntriesInMemory()}\`);
console.log(\`removed: \${store.removeExpired()}\`);
console.log(\`in memory: \${store.getEntriesInMemory()}\`);

// 4. Meera tries free delivery inside her session, then undoes just that try
store.put('fee', '4000');        // the delivery fee in paise: ₹40
store.begin();                   // her edit session
store.put('fee', '3000');        // ₹30 for the weekend
store.begin();                   // a bolder try inside it
store.put('fee', '0');
store.put('banner', 'Free delivery all weekend');
console.log(\`trying: \${show(store, 'fee')}, \${show(store, 'banner')}\`);
store.rollback();
console.log(\`after rollback: \${show(store, 'fee')}, \${show(store, 'banner')}\`);
store.commit();
console.log(\`after commit: \${show(store, 'fee')}, depth \${store.getTransactionDepth()}\`);

// 5. Commit an inner try, then roll back the whole session
store.begin();
store.put('fee', '2500');
store.begin();
store.put('fee', '2000');
store.commit();
store.rollback();
console.log(\`session rolled back: \${show(store, 'fee')}\`);

try {
  store.commit();
} catch (e) {
  console.log(\`error: \${(e as Error).message}\`);
}`;

const demoOutput = `session:7f3a = asha
deleted: true
session:7f3a = (missing)
at 4:59 otp:9876543210 = 381920
at 5:00 otp:9876543210 = (missing)
in memory: 3
removed: 2
in memory: 1
trying: fee = 0, banner = Free delivery all weekend
after rollback: fee = 3000, banner = (missing)
after commit: fee = 3000, depth 0
session rolled back: fee = 3000
error: no open transaction`;

/** Appends the demo's real output as comments, so both language tabs show it. */
function withOutput(code: string): string {
  const comments = demoOutput
    .split('\n')
    .map((line) => `// ${line}`)
    .join('\n');
  return `${code}\n\n// Output:\n${comments}`;
}

const savepointSql = `BEGIN;
UPDATE settings SET value = '3000' WHERE name = 'fee';   -- ₹30
SAVEPOINT free_delivery;
UPDATE settings SET value = '0' WHERE name = 'fee';
INSERT INTO settings (name, value) VALUES ('banner', 'Free delivery all weekend');
ROLLBACK TO SAVEPOINT free_delivery;   -- fee is '3000' again, and no banner
COMMIT;`;

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 9:40 pm, and Asha is logging in to a food app on her new phone. She taps Send OTP, and a message arrives: “381920 is your OTP. Valid for 5 minutes.” Then Ravi calls about weekend plans. By the time she comes back and types 381920, six minutes have passed, and the app says the code has expired.\n\nThat’s the app working correctly. Somewhere on its servers, a small store held 381920 for exactly five minutes and then let it go. The same store keeps login sessions and app settings, and it answers in well under a millisecond, because everything lives in memory.',
    },
    {
      kind: 'text',
      text: 'The next morning Meera, who runs the app’s operations, tries free delivery from the admin panel. She lowers the fee, adds a banner, looks at the preview, and changes her mind. She wants everything back exactly as it was: the old fee, and no banner.\n\nA plain hash map gets you most of the way: `put`, `get` and `remove`. Then both stories break it. The map never forgets, so at five minutes and one second it still hands 381920 to anyone who asks. And the map can’t undo: once Meera’s new fee overwrites the old one, the old one is gone.\n\nIn this project you build the store that fixes both, a much smaller cousin of Redis. It has `put`, `get` and `delete`, keys that expire, and transactions you can keep or undo, even one inside another. We follow the steps from [A Method for Any Design Problem](lesson:approach-to-lld-problems).',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The whiteboard in the security cabin',
      text: 'Picture the whiteboard in a housing society’s security cabin. Each line has a label and a note: “B-204: parcel at the gate”, “Visitor KA-05-1234: till 8 pm”. Some lines say when they stop counting.\n\nThe guard doesn’t watch the clock all evening. When he reads a line whose time has passed, he rubs it out right there. Once a night he also walks the length of the board and wipes every stale line, even the ones nobody read.\n\nOn Sunday, the secretary tries a new parking plan on the board. Before she rubs out any line, she copies it onto a sticky note. If the plan fails, she puts the old lines back from her notes. If she wants to try something bolder halfway through, she starts a new pad and keeps it on top of the first.',
    },
    {
      kind: 'table',
      caption: 'Every part of the whiteboard has a partner in the store.',
      columns: ['On the whiteboard', 'In the store'],
      rows: [
        ['The board', 'The map from keys to entries'],
        ['A line: a label and its note', 'A key and its value'],
        ['“till 8 pm”', 'The entry’s expiry time'],
        ['The guard rubs out a stale line he happens to read', 'Lazy expiry, on every read'],
        ['The nightly walk along the board', 'Active expiry: `removeExpired()`'],
        ['A sticky note with the old line', 'One note in a `ChangeLog`'],
        ['A pad for each attempt, the newest on top', 'A stack of change logs, one per open transaction'],
        ['Putting the old lines back', '`rollback()`'],
        ['Keeping the plan', '`commit()`'],
      ],
    },
    {
      kind: 'text',
      text: '**Every line knows when it stops counting. Every change remembers what it replaced.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'TTL (time to live)', meaning: 'How long a key may live after it is written, such as 5 minutes for an OTP. After that, the key counts as gone.' },
        { term: 'Lazy expiry', meaning: 'Removing an expired key only when someone tries to read or change it. Redis calls this the passive way.' },
        { term: 'Active expiry', meaning: 'Removing expired keys in a regular sweep, so keys that nobody reads again still free their memory.' },
        { term: 'Transaction', meaning: 'A group of changes that you keep as a whole (**commit**) or undo as a whole (**rollback**).' },
        { term: 'Change log', meaning: 'Here, an undo log: for each key a transaction changed, the value it had before. Rollback puts those values back.' },
        { term: 'Nested transaction', meaning: 'A transaction opened inside another one. Rolling back the inner one undoes only its own changes.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'text',
      text: 'In an interview, this problem often arrives as one line: “Design an in-memory key-value store with expiry and transactions.” Before you draw anything, pin down what it must do and what it won’t.',
    },
    {
      kind: 'list',
      items: [
        '`put(key, value)` stores a value. `put(key, value, ttlMillis)` stores one that expires after that many milliseconds, such as 300,000 ms (5 minutes) for an OTP.',
        '`get(key)` returns the value, or nothing if the key is missing or expired.',
        '`delete(key)` removes a key and says whether it was there.',
        'An expired key is never returned, and its memory is freed sooner or later, even if nobody reads it again.',
        '`begin()`, `commit()` and `rollback()` group changes. Transactions can nest to any depth.',
        '**Out of scope:** saving to disk, several clients with their own transactions, networking, and memory limits. The Extensions section shows where each would fit.',
      ],
    },
    {
      kind: 'table',
      caption: 'Clarifying questions an interviewer expects, with the answers this design uses.',
      columns: ['Question', 'Answer here'],
      rows: [
        ['What types can values have?', 'Strings only. A generic `KeyValueStore<V>` is a small change (see [Generics](lesson:generics)).'],
        ['Does a plain `put` on a key with a TTL keep the TTL?', 'No. A new `put` replaces the whole entry, so the old expiry goes too. A plain Redis `SET` behaves the same way.'],
        ['Does a read inside a transaction see the transaction’s own writes?', 'Yes. Writes go straight into the store; the change log only remembers how to undo them.'],
        ['What does `commit` close?', 'Only the innermost open transaction. Its changes become part of the transaction around it, if there is one.'],
        ['Must it be thread-safe?', 'Not in the first version. The section on concurrency covers what changes if it must be.'],
      ],
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'text',
      text: 'Read the requirements again and circle the things that hold data or make decisions. Four classes and one interface are enough.',
    },
    {
      kind: 'table',
      columns: ['Class', 'Responsibility'],
      rows: [
        ['`KeyValueStore`', 'The public API. Owns the map of entries and the stack of open transactions. Decides when an entry has expired.'],
        ['`Entry`', 'One value and the moment it expires. Never changes after it is made.'],
        ['`ChangeLog`', 'Undo notes for one open transaction: each changed key and its entry before the first change.'],
        ['`Clock`', 'Tells the store the current time. An interface, so tests can control time.'],
        ['`ManualClock`', 'A `Clock` whose time moves only when told to. Used in tests and in the demo.'],
      ],
    },
    {
      kind: 'text',
      text: 'Notice what didn’t become a class: the transaction. Here, a transaction is just a change log sitting on a stack, like a pad of sticky notes. The store already knows how to write data, so it also knows how to undo a write. Keeping the undo next to the write means one class owns both.',
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'text',
      text: 'Here’s the design, one class at a time. UML types are written the Java way; in TypeScript, `long` and `int` are `number`, and `Optional<Entry>` is `Entry | null`.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The key-value store, class by class',
        width: 800,
        height: 500,
        nodes: [cStore, cEntry, cClock, cManual, cLog],
        edges: [
          { id: 'store-entry', from: 'store', to: 'entry', relation: 'association', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 'store-clock', from: 'store', to: 'clock', relation: 'association', fromLabel: '*', toLabel: '1', hidden: true },
          { id: 'manual-clock', from: 'manual', to: 'clock', relation: 'implements', hidden: true },
          { id: 'store-log', from: 'store', to: 'log', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'log-entry', from: 'log', to: 'entry', relation: 'association', fromLabel: '*', toLabel: '*', hidden: true },
        ],
        steps: [
          {
            title: 'The public API',
            caption: '`KeyValueStore` is the only class your code touches. Each public method answers one requirement. Three private fields hold everything else: the board, the pads of notes, and the clock.',
            focus: ['store'],
          },
          {
            title: 'Entries',
            caption: 'Each key maps to an `Entry`: the value plus the moment it stops counting. A key with no TTL gets the time `NEVER`, which is underlined because it is static: one value shared by the whole class. One store holds many entries.',
            show: ['entry', 'store-entry'],
            focus: ['store', 'entry'],
            activeEdges: ['store-entry'],
          },
          {
            title: 'Time comes from outside',
            caption: 'The store asks a `Clock` for the time instead of reading the computer’s clock itself, inside the private `liveEntry` and in the sweep. The open arrow is an association: the store keeps one clock in a field.',
            show: ['clock', 'store-clock'],
            focus: ['store', 'clock'],
            activeEdges: ['store-clock'],
          },
          {
            title: 'A clock you control',
            caption: '`ManualClock` implements `Clock`. In production you pass a clock that reads real time. Tests pass a `ManualClock` and move time forward by exactly as much as they want, 5 minutes in an instant.',
            show: ['manual', 'manual-clock'],
            focus: ['manual', 'clock'],
            activeEdges: ['manual-clock'],
          },
          {
            title: 'One change log per open transaction',
            caption: 'The filled diamond is composition: the store creates each `ChangeLog` in `begin` and throws it away in `commit` or `rollback`. No transaction open means zero logs; three nested ones mean three.',
            show: ['log', 'store-log'],
            focus: ['store', 'log'],
            activeEdges: ['store-log'],
          },
          {
            title: 'Logs point at old entries',
            caption: 'A change log keeps the entries a transaction replaced. An `Entry` never changes after it is made, so the store and its logs can share the same objects safely. That’s why these lines are associations, not composition.',
            show: ['log-entry'],
            focus: ['log', 'entry'],
            activeEdges: ['log-entry'],
          },
          {
            title: 'What the store doesn’t know',
            caption: 'No line runs from `KeyValueStore` to `ManualClock`. The store knows only the interface, so the same class runs in production and in tests.',
            focus: ['store', 'clock', 'manual', 'entry', 'log'],
            activeEdges: ['store-entry', 'store-clock', 'manual-clock', 'store-log', 'log-entry'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The store owns its data and its undo notes. It only borrows the time.**',
    },
    { kind: 'heading', text: 'Key flows' },
    {
      kind: 'text',
      text: 'Two flows carry most of the design. The first is Asha’s late OTP. Her code `381920` was stored at time 0 with a TTL of 300,000 ms, so it stops counting at 300,000. The clock now says exactly 300,000: five minutes on the dot.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Lazy expiry: reading a key whose time is up',
        width: 800,
        height: 360,
        nodes: [rCode, rStore, rClock, rData],
        edges: [
          { id: 'c-s', from: 'code', to: 'store' },
          { id: 's-k', from: 'store', to: 'clock' },
          { id: 's-d', from: 'store', to: 'data' },
        ],
        steps: [
          {
            title: 'The starting state',
            caption: 'Asha’s OTP is still in the map. Nothing has removed it, because nothing has looked at it since its time ran out.',
            focus: ['data', 'clock'],
            inspect: [
              { label: 'data', content: `${OTP_KEY} -> Entry("381920", expiresAt=300000)`, language: 'text' },
              { label: 'clock', content: 'nowMillis = 300000', language: 'text' },
            ],
          },
          {
            title: 'Asha types her code',
            caption: 'The login code calls `get("otp:9876543210")` to compare it with what Asha typed. The store sends every read through its private `liveEntry` method.',
            focus: ['code', 'store'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'store'], label: 'get(otp:…)' }],
          },
          {
            title: 'The store looks up the key',
            caption: 'First, a plain map lookup.',
            focus: ['store', 'data'],
            activeEdges: ['s-d'],
            packets: [{ path: ['store', 'data'], label: 'get(otp:…)', tone: 'data' }],
          },
          {
            title: 'The map returns the entry',
            caption: 'The map knows nothing about time. It hands back whatever it holds, expired or not.',
            focus: ['store', 'data'],
            activeEdges: ['s-d'],
            packets: [{ path: ['data', 'store'], label: 'Entry', tone: 'response' }],
            inspect: [{ label: 'Returned entry', content: 'value           = "381920"\nexpiresAtMillis = 300000', language: 'text' }],
          },
          {
            title: 'The store asks the time',
            caption: 'To judge the entry, the store needs the current time. It asks its `Clock`, never the computer directly.',
            focus: ['store', 'clock'],
            activeEdges: ['s-k'],
            packets: [{ path: ['store', 'clock'], label: 'nowMillis()' }],
          },
          {
            title: 'The clock answers',
            caption: 'The manual clock returns 300,000, the time the demo set.',
            focus: ['store', 'clock'],
            activeEdges: ['s-k'],
            packets: [{ path: ['clock', 'store'], label: '300000', tone: 'response' }],
          },
          {
            title: 'The code has expired',
            caption: '`isExpired(300000)` checks `300000 >= 300000`, which is true. An entry expires at its expiry time, not one millisecond after.',
            focus: ['store'],
            nodeState: { store: { tone: 'warn', badge: 'expired' } },
          },
          {
            title: 'Rub it out now',
            caption: 'The store has found a dead entry, so it removes it on the spot, like the guard rubbing out a stale line he happens to read. The cleanup costs one extra map operation, paid by the read that found it.',
            focus: ['store', 'data'],
            activeEdges: ['s-d'],
            packets: [{ path: ['store', 'data'], label: 'remove(...)', tone: 'data' }],
            inspect: [{ label: 'data', content: '(empty)', language: 'text' }],
          },
          {
            title: 'The login code gets nothing',
            caption: 'The store returns an empty `Optional` (`null` in TypeScript), and the app tells Asha her code has expired. To the caller, an expired key and a missing key look exactly the same.',
            focus: ['code', 'store'],
            activeEdges: ['c-s'],
            packets: [{ path: ['store', 'code'], label: 'Optional.empty', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Lazy expiry cleans up only when someone looks, for the price of one extra map operation.**\n\nIt has a gap, though. Ravi asked for an OTP too, and never typed it in. Nobody will read his key again, so lazy expiry never runs, and his entry sits in memory forever. Multiply that by every abandoned login, and memory slowly fills with dead codes.\n\nThat’s why the store also has `removeExpired()`, an active sweep that something calls on a timer, like the guard’s nightly walk. The [Task Scheduler](lesson:project-task-scheduler) project builds that kind of timer.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Active expiry: the sweep removes what nobody reads',
        width: 800,
        height: 360,
        nodes: [aCode, aStore, aClock, aData],
        edges: [
          { id: 'c-s', from: 'code', to: 'store' },
          { id: 's-k', from: 'store', to: 'clock' },
          { id: 's-d', from: 'store', to: 'data' },
        ],
        steps: [
          {
            title: 'Two codes nobody will read',
            caption: 'Ravi and Imran asked for OTPs at 300,000 ms and never typed them in. Both stopped counting at 600,000, but nobody has read them, so lazy expiry never ran. The clock now says 900,000, and all three entries are still in memory.',
            focus: ['data', 'clock'],
            nodeState: { data: { tone: 'warn', badge: '3 entries' } },
            inspect: [
              { label: 'data', content: SWEEP_BEFORE, language: 'text' },
              { label: 'clock', content: 'nowMillis = 900000', language: 'text' },
            ],
          },
          {
            title: 'The sweep starts',
            caption: 'Something calls `removeExpired()` on a timer, like the guard setting off on his nightly walk. In the demo, `main` calls it directly.',
            focus: ['code', 'store'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'store'], label: 'removeExpired()' }],
          },
          {
            title: 'One clock read for the whole walk',
            caption: 'The store asks the clock once and judges every entry against that one moment: 900,000.',
            focus: ['store', 'clock'],
            activeEdges: ['s-k'],
            packets: [
              { path: ['store', 'clock'], label: 'nowMillis()' },
              { path: ['clock', 'store'], label: '900000', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Every entry is checked',
            caption: 'The store notes the map’s size, 3, then asks it to remove every entry whose time is up. Unlike lazy expiry, this visits keys that nobody asked about.',
            focus: ['store', 'data'],
            activeEdges: ['s-d'],
            packets: [{ path: ['store', 'data'], label: 'removeIf(expired)', tone: 'data' }],
            inspect: [
              {
                label: 'isExpired(900000) for each entry',
                content: 'otp:9988776655   900000 >= 600000   remove\notp:9123456780   900000 >= 600000   remove\nconfig:theme     expires NEVER      keep',
                language: 'text',
              },
            ],
          },
          {
            title: 'Two dead codes are gone',
            caption: 'Both OTPs are gone. `config:theme` has no TTL, so it stays, and the map is down to one entry.',
            focus: ['store', 'data'],
            nodeState: { data: { tone: 'ok', badge: '1 entry' } },
            inspect: [{ label: 'data', content: 'config:theme   -> Entry("dark", expiresAt=NEVER)', language: 'text' }],
          },
          {
            title: 'The sweep reports back',
            caption: '`removeExpired()` returns 2, the size before minus the size after. The sweep freed memory that lazy expiry would have held on to forever.',
            focus: ['code', 'store'],
            activeEdges: ['c-s'],
            packets: [{ path: ['store', 'code'], label: '2', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Redis does both. Its documentation says keys "are expired in two ways: a passive way and an active way". A key is passively expired "when a client tries to access it and the key is timed out". For the rest, Redis regularly tests a few random keys among those that have an expiry and deletes the ones already expired ([Redis docs: EXPIRE](https://redis.io/docs/latest/commands/expire/)). Checking a sample keeps each sweep short, at the cost of freeing memory a little later.',
    },
    {
      kind: 'text',
      text: 'The second flow is Meera’s “try it, then undo”. Her edit session is already open, and in it she has lowered the delivery fee from ₹40 to ₹30. Fees are kept in paise, so the store holds `"3000"`, and the session’s change log remembers `"4000"`. Now she opens a second transaction inside the first, to try something bolder.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Try it, then undo: a nested transaction',
        width: 800,
        height: 380,
        nodes: [tCode, tStore, tLog1, tLog2],
        edges: [
          { id: 'c-s', from: 'code', to: 'store' },
          { id: 's-l1', from: 'store', to: 'log1' },
          { id: 's-l2', from: 'store', to: 'log2', hidden: true },
        ],
        steps: [
          {
            title: 'Where we start',
            caption: 'One transaction is open: Meera’s session. Its log says `fee` was `"4000"` before she changed it. The store already holds the new value, `"3000"`.',
            focus: ['store', 'log1'],
            activeEdges: ['s-l1'],
            nodeState: { store: { badge: 'depth 1' } },
            inspect: [
              { label: 'data', content: 'fee = "3000"', language: 'text' },
              { label: 'log1', content: 'fee -> "4000"', language: 'text' },
            ],
          },
          {
            title: 'begin() opens an inner transaction',
            caption: 'Meera wants to try free delivery without losing her ₹30 plan. The store pushes a new, empty change log on top of the stack. From now on, writes are noted in `log2`, not `log1`.',
            show: ['log2', 's-l2'],
            focus: ['code', 'store', 'log2'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'store'], label: 'begin()' }],
            nodeState: { store: { badge: 'depth 2' } },
          },
          {
            title: 'Meera tries free delivery',
            caption: 'The admin panel calls `put("fee", "0")`.',
            focus: ['code', 'store'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'store'], label: 'put(fee, 0)' }],
          },
          {
            title: 'The old value goes into log2',
            caption: 'Before writing, the store notes the current entry in the top log only: `fee` was `"3000"`. Then it writes `"0"` into the map.',
            focus: ['store', 'log2'],
            activeEdges: ['s-l2'],
            packets: [{ path: ['store', 'log2'], label: 'recordBefore', tone: 'data' }],
            inspect: [
              { label: 'data', content: 'fee = "0"', language: 'text' },
              { label: 'log2', content: 'fee -> "3000"', language: 'text' },
            ],
          },
          {
            title: 'She adds a banner',
            caption: 'The admin panel calls `put("banner", "Free delivery all weekend")`. There’s no banner yet.',
            focus: ['code', 'store'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'store'], label: 'put(banner, …)' }],
          },
          {
            title: 'log2 notes “wasn’t there”',
            caption: 'The old state of `banner` is “absent”: `Optional.empty()` in Java, `null` in TypeScript. Rollback needs that note to know it must delete the key, not restore it.',
            focus: ['store', 'log2'],
            activeEdges: ['s-l2'],
            packets: [{ path: ['store', 'log2'], label: 'recordBefore', tone: 'data' }],
            inspect: [
              { label: 'data', content: 'fee    = "0"\nbanner = "Free delivery all weekend"', language: 'text' },
              { label: 'log2', content: 'fee    -> "3000"\nbanner -> (absent)', language: 'text' },
            ],
          },
          {
            title: 'rollback() is called',
            caption: 'Meera looks at the preview and decides free delivery is too generous. The admin panel calls `rollback()`, which undoes only the innermost transaction.',
            focus: ['code', 'store'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'store'], label: 'rollback()' }],
          },
          {
            title: 'The store reads log2',
            caption: 'The store pops `log2` off the stack and walks through its notes.',
            focus: ['store', 'log2'],
            activeEdges: ['s-l2'],
            packets: [{ path: ['log2', 'store'], label: '2 changes', tone: 'data' }],
          },
          {
            title: 'Old values are put back',
            caption: '`fee` gets back its entry from before the bold try: `"3000"`, the ₹30 plan. `banner` wasn’t there, so it is deleted. `log2` is gone, and `log1` is on top again.',
            hide: ['log2', 's-l2'],
            focus: ['store', 'log1'],
            nodeState: { store: { tone: 'ok', badge: 'depth 1' } },
            inspect: [
              { label: 'data', content: 'fee = "3000"', language: 'text' },
              { label: 'log1', content: 'fee -> "4000"', language: 'text' },
            ],
          },
          {
            title: 'commit() closes her session',
            caption: 'Happy with ₹30, Meera saves. The admin panel calls `commit()`, and the store pops `log1`. There’s no outer transaction to hand it to, so the log is simply dropped.',
            focus: ['code', 'store', 'log1'],
            activeEdges: ['c-s', 's-l1'],
            packets: [{ path: ['code', 'store'], label: 'commit()' }],
          },
          {
            title: 'The change is permanent',
            caption: 'With no log left, nothing can undo `fee = "3000"` any more. Commit cost almost nothing, because the data was already in place.',
            hide: ['log1', 's-l1'],
            focus: ['code', 'store'],
            activeEdges: ['c-s'],
            nodeState: { store: { tone: 'ok', badge: 'depth 0' } },
            packets: [{ path: ['store', 'code'], label: 'return', tone: 'response' }],
            inspect: [{ label: 'data', content: 'fee = "3000"', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Meera opens a session and sets the fee to ₹25 (`"2500"`). Inside it she opens a second transaction, sets ₹20 (`"2000"`), and commits that inner one. Then she rolls back the session. What is the fee at the end, if it was ₹30 (`"3000"`) before?',
      answer: '₹30. The inner `commit` hands `log2` to `log1` through `recordBefore`, which keeps a note that is already there and never overwrites it. `log1` already says the fee was `"3000"`, so the inner log’s “was 2500” is dropped. The session’s `rollback` then restores `"3000"`, undoing both. If the newer note had won, the rollback would have stopped at ₹25, halfway. The demo below runs exactly this case.',
    },
    {
      kind: 'text',
      text: 'Here’s that case step by step, starting just after Meera opens the session and sets ₹25.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'An inner commit, then an outer rollback',
        width: 800,
        height: 380,
        nodes: [mCode, tStore, mLog1, mLog2],
        edges: [
          { id: 'c-s', from: 'code', to: 'store' },
          { id: 's-l1', from: 'store', to: 'log1' },
          { id: 's-l2', from: 'store', to: 'log2', hidden: true },
          { id: 'l2-l1', from: 'log2', to: 'log1', hidden: true },
        ],
        steps: [
          {
            title: 'Where we start',
            caption: 'Meera’s new session is open and the fee is ₹25, so the store holds `"2500"`. The session’s log remembers `"3000"`, the fee from before the session began.',
            focus: ['store', 'log1'],
            activeEdges: ['s-l1'],
            nodeState: { store: { badge: 'depth 1' } },
            inspect: [
              { label: 'data', content: 'fee = "2500"', language: 'text' },
              { label: 'log1', content: 'fee -> "3000"', language: 'text' },
            ],
          },
          {
            title: 'begin() opens an inner try',
            caption: 'She opens a second transaction inside the session. The store pushes `log2` on top of the stack.',
            show: ['log2', 's-l2'],
            focus: ['code', 'store', 'log2'],
            activeEdges: ['c-s'],
            nodeState: { store: { badge: 'depth 2' } },
            packets: [{ path: ['code', 'store'], label: 'begin()' }],
          },
          {
            title: 'She sets ₹20',
            caption: 'The admin panel calls `put("fee", "2000")`.',
            focus: ['code', 'store'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'store'], label: 'put(fee, 2000)' }],
          },
          {
            title: 'log2 notes ₹25',
            caption: 'The top log notes the entry before this change, `"2500"`. Then the map gets `"2000"`.',
            focus: ['store', 'log2'],
            activeEdges: ['s-l2'],
            packets: [{ path: ['store', 'log2'], label: 'recordBefore', tone: 'data' }],
            inspect: [
              { label: 'data', content: 'fee = "2000"', language: 'text' },
              { label: 'log2', content: 'fee -> "2500"', language: 'text' },
              { label: 'log1', content: 'fee -> "3000"', language: 'text' },
            ],
          },
          {
            title: 'commit() closes the inner try',
            caption: 'Meera keeps ₹20 for now and commits the inner try. The store pops `log2`. This time there is a parent, `log1`, so the notes must not be thrown away.',
            focus: ['code', 'store', 'log2', 'log1'],
            activeEdges: ['c-s'],
            nodeState: { store: { badge: 'depth 1' } },
            packets: [{ path: ['code', 'store'], label: 'commit()' }],
          },
          {
            title: 'log2 merges into log1',
            caption: '`mergeInto` hands each note to `log1.recordBefore`. `log1` already has a note for `fee`, so it keeps `"3000"` and ignores `"2500"`. The earliest note wins.',
            show: ['l2-l1'],
            focus: ['log2', 'log1'],
            activeEdges: ['l2-l1'],
            nodeState: { log1: { tone: 'ok', badge: 'keeps "3000"' } },
            packets: [{ path: ['log2', 'log1'], label: 'fee -> "2500"', tone: 'data' }],
            inspect: [{ label: 'log1', content: 'fee -> "3000"      ("2500" is ignored)', language: 'text' }],
          },
          {
            title: 'rollback() undoes the session',
            caption: 'Then Meera changes her mind about the whole session. `log2` is gone, and the admin panel calls `rollback()`.',
            hide: ['log2', 's-l2', 'l2-l1'],
            focus: ['code', 'store'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'store'], label: 'rollback()' }],
          },
          {
            title: 'The store reads log1',
            caption: 'The store pops `log1` and walks through its one note.',
            focus: ['store', 'log1'],
            activeEdges: ['s-l1'],
            packets: [{ path: ['log1', 'store'], label: '1 change', tone: 'data' }],
          },
          {
            title: 'Back to ₹30',
            caption: 'The store puts `"3000"` back. The ₹25 and the ₹20 changes are both undone, inner commit included. If the newer note had won, the fee would have stopped at ₹25, halfway.',
            hide: ['log1', 's-l1'],
            focus: ['code', 'store'],
            activeEdges: ['c-s'],
            nodeState: { store: { tone: 'ok', badge: 'depth 0' } },
            packets: [{ path: ['store', 'code'], label: 'return', tone: 'response' }],
            inspect: [{ label: 'data', content: 'fee = "3000"', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'The classes come in dependency order, so each one uses only what came before it. First the clock. It has one method, so in Java it is a functional interface, and any lambda that returns a `long` can be a clock. Production code passes one that reads real time; the section on concurrency says which time source to pick.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Clock.java',
      caption: 'Where the store gets the time.',
      code: clockJava,
      alternatives: [{ language: 'ts', filename: 'clock.ts', code: clockTs }],
    },
    {
      kind: 'text',
      text: 'The manual clock is the test helper. Time stands still until you call `advance`, so a test can jump 5 minutes ahead without waiting. It refuses to go backwards, which a real wall clock can do when someone adjusts it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ManualClock.java',
      caption: 'A clock for tests: time moves only when you say so.',
      code: manualClockJava,
      alternatives: [{ language: 'ts', filename: 'manualClock.ts', code: manualClockTs }],
    },
    {
      kind: 'text',
      text: 'Now one line on the board. `Entry` stores an **absolute** expiry time (“stops counting at 300,000”) rather than a duration (“5 minutes from when it was written”). A duration would also need the write time, and it’s easy to compare it against the wrong moment. “Never expires” is the largest possible value, so `isExpired` needs no special case.\n\nIn Java, `Entry` is a record: a small immutable class whose accessors are `value()` and `expiresAtMillis()`. TypeScript has no records, so it’s a class with `readonly` public fields.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Entry.java',
      caption: 'One stored value and the moment it stops being valid.',
      code: entryJava,
      alternatives: [{ language: 'ts', filename: 'entry.ts', code: entryTs }],
    },
    {
      kind: 'text',
      text: 'Notice the `>=`. An OTP stored at 0 with a 5-minute TTL is dead at 300,000 exactly, not one millisecond later.\n\nNext, the pad of sticky notes. `ChangeLog` holds the undo notes for one transaction, and its most important line is `putIfAbsent`. Only the **first** change to a key in a transaction is noted, because that’s the value rollback must restore. If Meera changes the fee three times in one session, the log still holds the fee from before the first change.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ChangeLog.java',
      caption: 'Undo notes for one open transaction.',
      code: changeLogJava,
      alternatives: [{ language: 'ts', filename: 'changeLog.ts', code: changeLogTs }],
    },
    {
      kind: 'text',
      text: 'Why `Optional<Entry>` instead of an `Entry` that may be `null`? Because `HashMap.putIfAbsent` treats a key mapped to `null` as missing. A “wasn’t there” note stored as `null` would be overwritten by the next change, and rollback would restore the wrong thing. `Optional.empty()` is a real value that means “the key wasn’t there”. The TypeScript tab checks `has` instead, so `null` is safe there.\n\n`mergeInto` uses the same first-note-wins rule when an inner transaction commits: notes the outer pad already has stay, and only new keys are added. That’s the rule the think question above depended on.',
    },
    {
      kind: 'text',
      text: 'Now the store itself. Three private methods do the real work, and each public method is a few lines on top of them. `liveEntry` is the one place where lazy expiry happens: every read and write goes through it. `write` notes the old entry, then stores the new one. `recordBefore` writes to the top change log, or does nothing when no transaction is open.\n\nJava overloads `put` with and without a TTL. TypeScript has no true overloading, so it has one `put` with an optional third parameter. In Java, a `Deque` used with `push`, `pop` and `peek` is a stack; TypeScript uses an array with `push`, `pop` and `at(-1)`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'KeyValueStore.java',
      caption: 'The store: data, expiry and nested transactions.',
      code: storeJava,
      alternatives: [{ language: 'ts', filename: 'keyValueStore.ts', code: storeTs }],
    },
    {
      kind: 'text',
      text: 'Follow `put("fee", "0")` through: `write` asks `liveEntry` for the current entry, hands it to `recordBefore`, and only then stores the new one. `rollback` walks the popped log, putting present notes back and deleting keys whose note is empty.\n\nThe demo replays both stories with a `ManualClock`, so every expiry happens at an exact, repeatable moment. Part 5 is the case from the think question.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Both stories, with time under the demo’s control. The output is at the bottom, the same in both languages.',
      code: withOutput(mainJava),
      alternatives: [{ language: 'ts', filename: 'main.ts', code: withOutput(mainTs) }],
    },
    {
      kind: 'text',
      text: '**What just happened.** Part 2 is Asha’s evening: the OTP worked at 4:59 and was gone at 5:00 sharp. Part 3 shows why lazy expiry isn’t enough. Ten minutes on, Ravi’s and Imran’s unused OTPs had both expired, yet all three entries were still in memory, because nobody had read them. The sweep removed the two dead codes and kept `config:theme`, which has no TTL.\n\nPart 4 is Meera’s try. Free delivery and the banner vanished on rollback, the ₹30 fee survived the commit, and the stack ended empty. Part 5 undid a whole session, inner commit included, and the last line shows there was nothing left to commit.',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      columns: ['Decision', 'Pattern or technique', 'Why'],
      rows: [
        ['The store receives a `Clock`', 'Dependency injection ([Dependency Inversion](lesson:dependency-inversion))', 'Tests and demos control time exactly. See [Designing for Testability](lesson:designing-for-testability).'],
        ['`Entry` never changes', 'Value object ([Entities and Value Objects](lesson:entities-and-value-objects))', 'The map and the change logs can share entries without copying them.'],
        ['Absolute expiry time', 'Store the deadline, not the duration', 'One comparison decides expiry. Rollback can restore an entry with its original deadline.'],
        ['Lazy plus active expiry', 'Two cleanups that cover each other', 'Lazy is cheap and exact on access. Active frees memory for keys nobody reads.'],
        ['One undo log per transaction, kept on a stack', 'Close to [Memento](lesson:memento), but storing only changed keys', 'Begin and commit are cheap. Memory grows with the number of keys changed, not the size of the store.'],
        ['Inner commit merges into the parent', 'The earliest note wins', 'The parent’s rollback must still restore values from before the parent began.'],
      ],
    },
    {
      kind: 'text',
      text: 'An interviewer may ask why you didn’t pick one of two other designs for transactions. Both are worth knowing.\n\n**A write buffer.** Each transaction keeps its own map of pending writes, and the real data isn’t touched until the outermost commit. Rollback just throws the buffer away. Reads must check every open buffer from the top down before the real data, so they slow down as nesting deepens. Its big advantage is that uncommitted writes stay invisible to everyone else, which matters once there are several clients.\n\n**A full snapshot.** `begin` copies the whole map, and rollback swaps the copy back in. It is short to write, but every `begin` costs time and memory in proportion to the whole store.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Real systems make different choices here. Redis transactions (`MULTI` and `EXEC`) queue commands and run them together, and the Redis documentation says plainly that Redis "does not support rollbacks of transactions", because rollbacks would hurt its simplicity and performance ([Redis docs: Transactions](https://redis.io/docs/latest/develop/using-commands/transactions/)). Meera’s bold try is closer to an SQL **savepoint**. PostgreSQL describes a savepoint as "a special mark inside a transaction" that lets every command after it be rolled back ([PostgreSQL docs: SAVEPOINT](https://www.postgresql.org/docs/current/sql-savepoint.html)).',
    },
    {
      kind: 'text',
      text: 'Here is Meera’s try in PostgreSQL, with the settings in a table. The inner `begin` is `SAVEPOINT`, and the inner `rollback` is `ROLLBACK TO SAVEPOINT`. An inner `commit` would be `RELEASE SAVEPOINT`, which drops the mark and keeps the changes made after it.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'The same try-then-undo with a savepoint.',
      code: savepointSql,
    },
    {
      kind: 'text',
      text: '**A savepoint is a fresh pad of sticky notes on top of the old one.**',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'This store isn’t thread-safe. `HashMap` and `ArrayDeque` must not be changed by two threads at once, as [Concurrency Basics](lesson:concurrency-basics) explains. There are three common ways forward, from simplest to most involved.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**One lock for everything.** Mark every public method `synchronized` in Java. It is simple and correct. Throughput is limited, since only one thread uses the store at a time.',
        '**A read-write lock helps less than it seems.** In this design `get` can write: lazy expiry removes the entry. A read lock isn’t enough for a method that may change the map.',
        '**A concurrent map.** With Java’s `ConcurrentHashMap`, lazy expiry should call `data.remove(key, entry)`, which removes the key only if it still maps to that exact entry. A plain `remove(key)` could delete a fresh OTP another thread wrote between the expiry check and the removal. That is a check-then-act race, covered in [Designing Thread-Safe Classes](lesson:thread-safe-design).',
      ],
    },
    {
      kind: 'text',
      text: 'Here’s that race with Asha’s OTP, in a version of the store that uses a `ConcurrentHashMap` and no lock.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Lazy expiry on a concurrent map: the wrong remove',
        width: 800,
        height: 380,
        nodes: [xThreadA, xThreadB, xStore, xData],
        edges: [
          { id: 'a-s', from: 'ta', to: 'store' },
          { id: 'b-s', from: 'tb', to: 'store' },
          { id: 's-d', from: 'store', to: 'data' },
        ],
        steps: [
          {
            title: 'Two threads, one key',
            caption: 'It’s 300,000 ms, and Asha’s first OTP has just expired, though it’s still in the map. Thread a is checking the code she typed. At the same moment, thread b is storing a fresh OTP, because she tapped Resend.',
            focus: ['ta', 'tb', 'store', 'data'],
            nodeState: { data: { tone: 'warn', badge: 'expired entry' } },
            inspect: [{ label: 'data', content: `${OTP_KEY} -> Entry("381920", expiresAt=300000)`, language: 'text' }],
          },
          {
            title: 'Thread a finds the old entry expired',
            caption: 'Thread a calls `get`. Inside `liveEntry`, it reads the entry for `381920` and sees its time is up. Its next move will be to remove the key.',
            focus: ['ta', 'store', 'data'],
            activeEdges: ['a-s', 's-d'],
            nodeState: { ta: { tone: 'busy', badge: 'saw: expired' } },
            packets: [
              { path: ['ta', 'store'], label: 'get(otp:…)' },
              { path: ['store', 'data'], label: 'get(otp:…)', tone: 'data', delay: 1 },
              { path: ['data', 'store'], label: 'old Entry', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'Thread b writes the fresh OTP',
            caption: 'Before thread a gets to its removal, thread b stores the new code, `770412`, valid for 5 minutes. The key now maps to the fresh entry.',
            focus: ['tb', 'store', 'data'],
            activeEdges: ['b-s', 's-d'],
            nodeState: { ta: { tone: 'busy', badge: 'saw: expired' }, data: { tone: 'ok', badge: 'fresh entry' } },
            packets: [
              { path: ['tb', 'store'], label: 'put(otp:…)' },
              { path: ['store', 'data'], label: 'new Entry', tone: 'data', delay: 1 },
              { path: ['store', 'tb'], label: 'return', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'data', content: `${OTP_KEY} -> Entry("770412", expiresAt=600000)`, language: 'text' }],
          },
          {
            title: 'Thread a removes the key',
            caption: 'Thread a carries on with `data.remove(key)`. That removes whatever the key maps to now, and now it maps to Asha’s fresh OTP.',
            focus: ['ta', 'store', 'data'],
            activeEdges: ['a-s', 's-d'],
            nodeState: { data: { tone: 'error', badge: 'fresh OTP gone' } },
            packets: [{ path: ['store', 'data'], label: 'remove(key)', tone: 'data' }],
            inspect: [{ label: 'data', content: '(empty)', language: 'text' }],
          },
          {
            title: 'Asha’s new code fails',
            caption: 'Thread a returns nothing, which is right for the old code. But when Asha types 770412 a moment later, there’s nothing to compare it with, and the app says her code has expired.',
            focus: ['ta', 'store', 'data'],
            activeEdges: ['a-s'],
            nodeState: { data: { tone: 'error', badge: 'fresh OTP gone' } },
            packets: [{ path: ['store', 'ta'], label: 'Optional.empty', tone: 'response' }],
          },
          {
            title: 'The fix: remove only that entry',
            caption: 'With `data.remove(key, entry)`, the map removes the key only if it still maps to the exact entry thread a checked. It maps to the fresh one, so nothing is removed and `770412` survives. The check and the removal now happen as one step inside the map.',
            focus: ['ta', 'store', 'data'],
            activeEdges: ['a-s', 's-d'],
            nodeState: { data: { tone: 'ok', badge: 'fresh OTP kept' } },
            packets: [{ path: ['store', 'data'], label: 'remove(key, old)', tone: 'data' }],
            inspect: [{ label: 'data', content: `${OTP_KEY} -> Entry("770412", expiresAt=600000)`, language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'TypeScript runs this code on one thread, so none of this applies there as long as each method stays synchronous. Transactions shared by many clients are a bigger question: who sees uncommitted writes? That is the isolation problem databases solve, covered in [Transactions and ACID](lesson:system-design/transactions-and-acid). The Redis documentation notes that a request from another client is never served in the middle of a Redis transaction.',
    },
    {
      kind: 'table',
      caption: 'Edge cases and how the design handles them.',
      columns: ['Case', 'Behavior'],
      rows: [
        ['TTL of zero or less', 'Rejected with `IllegalArgumentException` (`RangeError` in TypeScript).'],
        ['`delete` of a missing or expired key', 'Returns `false` and notes nothing in the change log.'],
        ['`commit` or `rollback` with no open transaction', 'Throws `IllegalStateException` (`Error` in TypeScript). The demo shows the message.'],
        ['A key expires while a transaction is open, then it is rolled back', 'The log restores the old entry with its old deadline. It is already expired, so it stays invisible.'],
        ['Expiry inside a transaction', 'Never logged. An expired entry and a missing one mean the same thing, so removing it changes nothing a rollback would need to undo.'],
        ['The wall clock jumps', 'Real clocks get adjusted. A store that lives only in memory should read a time source that never jumps, such as `System.nanoTime()` in Java or `performance.now()` in JavaScript. Redis keeps absolute Unix times instead, so expiry still works after a restart, at the price shown below.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      text: 'The Redis documentation gives a sharp example of that price. If you set a key with a time to live of 1000 seconds and then set the computer’s clock 2000 seconds into the future, "the key will be expired immediately". Injecting a `Clock` makes this a choice you make on purpose instead of an accident.',
    },
    {
      kind: 'think',
      question: 'Why does `ChangeLog` note the entry from `liveEntry(key)` instead of the raw value in the map?',
      answer: 'Because an expired entry is as good as absent. If the log stored the raw expired entry, rollback would put back an object that is already invisible, which is harmless but wasteful. Noting the live view also means the log describes what callers actually saw before the change. The one subtle case still works: an entry that was alive when noted but expires before rollback is restored with its old deadline, and lazy expiry hides it.',
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**Several clients, each with its own transactions.** Move the stack of change logs out of the store into a `Session` object, one per client. The data map stays shared. Then decide whether other sessions may see uncommitted writes; if not, switch to the write-buffer design described above.',
        '**A memory limit.** When the store is full, evict the least recently used key before adding a new one. The [LRU Cache](lesson:project-lru-cache) project builds exactly that structure, and it can replace the plain `HashMap`.',
        '**Faster active expiry.** A full sweep visits every key. Keep a min-heap of `(expiresAt, key)` pairs and remove from the top until the earliest deadline is in the future, or sample a few keys with a TTL, as Redis does.',
        '**Persistence.** Append every write to a log file and replay it at startup, and take occasional snapshots so the log doesn’t grow forever. The `write` method is the single place to hook this in.',
      ],
    },
  ],
  takeaways: [
    'Store an **absolute expiry time** in an immutable entry, so one comparison decides whether a key is alive.',
    'Use **lazy expiry** on every access and an **active sweep** for keys nobody reads again. Each covers the other’s gap.',
    '**Inject a clock.** Code that reads time through an interface can be tested at exact moments, 5 minutes later in an instant.',
    'Nested transactions fit a **stack of undo logs**: note only the first old value per key, put it back on rollback, merge it into the parent on commit.',
    'On merge, the parent’s older note wins. Otherwise an outer rollback would stop halfway.',
  ],
  explainIt:
    'I would build the store on a hash map from key to an immutable `Entry` that holds the value and an absolute expiry time, so a 5-minute OTP stops counting at a fixed moment. Time comes from an injected `Clock`, so tests are exact. Every read goes through one private method that removes an expired entry when it sees one, and a `removeExpired` sweep on a timer frees keys nobody reads. For transactions I keep a stack of change logs. The top log notes a key’s old entry the first time it changes, and rollback puts those entries back, like an SQL savepoint. Commit merges into the parent, keeping the parent’s older notes. For concurrency I’d start with one lock, since lazy expiry means reads can write.',
  references: [
    {
      title: 'EXPIRE',
      url: 'https://redis.io/docs/latest/commands/expire/',
      source: 'Redis documentation',
      note: 'The appendix "How Redis expires keys" describes passive and active expiry in a few paragraphs.',
    },
    {
      title: 'Transactions',
      url: 'https://redis.io/docs/latest/develop/using-commands/transactions/',
      source: 'Redis documentation',
      note: 'How MULTI and EXEC work, and why Redis chose not to support rollbacks.',
    },
    {
      title: 'SAVEPOINT',
      url: 'https://www.postgresql.org/docs/current/sql-savepoint.html',
      source: 'PostgreSQL documentation',
      note: 'Savepoints: the SQL feature closest to the nested rollback built in this lesson.',
    },
  ],
});
