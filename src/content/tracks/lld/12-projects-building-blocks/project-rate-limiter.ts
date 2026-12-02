import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const cLimiter: DiagramNode = {
  id: 'limiter',
  label: 'Limiter',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 270,
  members: ['+ tryAcquire(nowMs: long): boolean'],
  info: '**Limiter**: the strategy interface. One object holds one client’s state for one algorithm. `tryAcquire` says whether a request at time `nowMs` is allowed, and records it if so.',
};

const cBucket: DiagramNode = {
  id: 'bucket',
  label: 'TokenBucket',
  kind: 'class',
  x: 100,
  y: 440,
  hidden: true,
  members: ['- capacity: int', '- refillPerSecond: int', '- tokens: double', '- lastRefillMs: long'],
  info: '**TokenBucket**: holds up to `capacity` tokens, refilled at `refillPerSecond`. Each request takes one token.',
};

const cFixed: DiagramNode = {
  id: 'fixed',
  label: 'FixedWindow',
  kind: 'class',
  x: 290,
  y: 440,
  hidden: true,
  members: ['- limit: int', '- windowMs: long', '- windowStart: long', '- count: int'],
  info: '**FixedWindow**: one counter per window of `windowMs`, aligned to whole multiples of it. The counter resets at each boundary.',
};

const cLog: DiagramNode = {
  id: 'log',
  label: 'SlidingLog',
  kind: 'class',
  x: 470,
  y: 440,
  hidden: true,
  members: ['- limit: int', '- windowMs: long', '- log: Deque<Long>'],
  info: '**SlidingLog**: remembers the time of every accepted request in the last `windowMs`. Exact, but its memory grows with the limit.',
};

const cCounter: DiagramNode = {
  id: 'counter',
  label: 'SlidingCounter',
  kind: 'class',
  x: 660,
  y: 440,
  hidden: true,
  members: ['- limit: int', '- windowMs: long', '- windowStart: long', '- previous: int', '- current: int'],
  info: '**SlidingCounter**: two counters, for the previous and current window, combined into an estimate of the last `windowMs`.',
};

const cRateLimiter: DiagramNode = {
  id: 'rl',
  label: 'RateLimiter',
  kind: 'class',
  x: 200,
  y: 80,
  hidden: true,
  members: ['- factory: LimiterFactory', '- clock: LongSupplier', '- limiters: Map<String, Limiter>', '---', '+ allow(clientId: String): boolean'],
  info: '**RateLimiter**: what the API calls. It keeps one `Limiter` per client in a map, creates missing ones with the factory, and reads the time from the injected clock.',
};

const cFactory: DiagramNode = {
  id: 'factory',
  label: 'LimiterFactory',
  kind: 'class',
  stereotype: 'interface',
  x: 600,
  y: 80,
  hidden: true,
  members: ['+ create(nowMs: long): Limiter'],
  info: '**LimiterFactory**: makes a fresh `Limiter` for a new client. Choosing the factory chooses the algorithm. In Java it is a functional interface, so a lambda can implement it.',
};

/* ---------- Diagram 2: one client's requests through a token bucket ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'request filter',
  kind: 'generic',
  x: 95,
  y: 200,
  w: 160,
  info: 'The code in front of the Send OTP endpoint. For each request it calls `allow` with the phone number and answers `429` when the result is `false`.',
};

const rLimiter: DiagramNode = {
  id: 'rl',
  label: 'limiter: RateLimiter',
  kind: 'object',
  x: 340,
  y: 200,
  w: 200,
  info: 'The rate limiter, set up with a token bucket factory: capacity 3, refilling 3 tokens per second.',
};

const rFactory: DiagramNode = {
  id: 'factory',
  label: 'factory: LimiterFactory',
  kind: 'object',
  x: 630,
  y: 90,
  w: 220,
  info: 'The lambda `now -> new TokenBucket(3, 3, now)`. It runs once per new client.',
};

const rBucket: DiagramNode = {
  id: 'bucket',
  label: 'priya: TokenBucket',
  kind: 'object',
  x: 630,
  y: 310,
  w: 190,
  hidden: true,
  info: 'The bucket for Priya’s number. Every other number gets its own bucket, so a flood aimed at Priya never uses up anyone else’s OTPs.',
};

/* ---------- Diagram 4: three threads, two locks ---------- */

function thread(id: string, label: string, sublabel: string, y: number, info: string): DiagramNode {
  return { id, label, sublabel, kind: 'object', x: 100, y, w: 140, info };
}

const lT1 = thread('t1', 't1: Thread', 'allow(priya)', 70, 'A request thread sending an OTP to Priya’s number.');
const lT2 = thread('t2', 't2: Thread', 'allow(priya)', 190, 'A second request thread for Priya’s number, arriving at the same moment as t1.');
const lT3 = thread('t3', 't3: Thread', 'allow(rohan)', 310, 'A request thread for Rohan’s number. It shares no state with the other two.');
const lLimiter: DiagramNode = { ...rLimiter, x: 370, y: 190, info: 'The same rate limiter. Its map hands every thread the limiter for its client, and `synchronized (limiter)` locks only that one object.' };
const lPriya: DiagramNode = { ...rBucket, x: 650, y: 100, hidden: false, info: 'Priya’s bucket, left at 1.150 tokens by the request at 950 ms. Its lock guards her state only.' };
const lRohan: DiagramNode = {
  id: 'rohan',
  label: 'rohan: TokenBucket',
  kind: 'object',
  x: 650,
  y: 290,
  w: 190,
  info: 'Rohan’s bucket. It is full, holding 3 tokens, and it has its own lock.',
};

/* ---------- Diagram 3: the window boundary ---------- */

const bCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'same requests',
  kind: 'generic',
  x: 110,
  y: 170,
  w: 150,
  info: 'Sends the same six requests for one phone number to both limiters, so you can compare their answers.',
};

const bFixed: DiagramNode = {
  id: 'fixed',
  label: 'fixed: FixedWindow',
  kind: 'object',
  x: 560,
  y: 70,
  w: 200,
  info: 'Limit 3 per window of 1000 ms. Windows run from 0 to 999 ms, 1000 to 1999 ms, and so on.',
};

const bLog: DiagramNode = {
  id: 'log',
  label: 'log: SlidingLog',
  kind: 'object',
  x: 560,
  y: 270,
  w: 200,
  info: 'Limit 3 in any 1000 ms, measured back from each request.',
};

function both(label: string, fixedOk: boolean, logOk: boolean) {
  return [
    { path: ['code', 'fixed'], label },
    { path: ['code', 'log'], label },
    { path: ['fixed', 'code'], label: fixedOk ? 'true' : 'false', tone: fixedOk ? ('response' as const) : ('error' as const), delay: 1 },
    { path: ['log', 'code'], label: logOk ? 'true' : 'false', tone: logOk ? ('response' as const) : ('error' as const), delay: 1 },
  ];
}

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'At 11:40 pm, Priya’s phone starts buzzing. An OTP from the food app. Then another. Then forty more, all saying “Your login code is …”. She isn’t trying to log in. Someone has pointed a script at the app’s Send OTP endpoint, with her number in it, and left it running.\n\nPriya can’t use her phone until it stops. And every one of those texts costs the company money. Say an SMS costs 20 paise: a script that sends 10,000 an hour burns ₹2,000 an hour, and it can work through thousands of numbers, not just hers.',
    },
    {
      kind: 'text',
      text: 'The fix sounds simple: send at most a few OTPs to the same number in a short time, and refuse the rest. That’s a **rate limiter**. It caps how many requests each client may make in a period of time and rejects the extra ones, usually with HTTP status `429 Too Many Requests`. Here the client is a phone number. For other endpoints it might be an API key, a user or an IP address.\n\n[Rate limiting](lesson:system-design/rate-limiting) in the System Design course covers where limiters sit and how they work across many servers. This project designs the limiter itself, as classes. Here’s how it often starts: a few lines inside the endpoint.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OtpApi.java',
      caption: 'The problem: one algorithm, the real clock and shared state, all tangled into business code.',
      code: `import java.util.HashMap;
import java.util.Map;

public class OtpApi {
    private final Map<String, Integer> counts = new HashMap<>();
    private long windowStart = System.currentTimeMillis();

    public int sendOtp(String phone) {
        long now = System.currentTimeMillis();
        if (now - windowStart >= 1000) {
            counts.clear();
            windowStart = now;
        }
        int used = counts.getOrDefault(phone, 0);
        if (used >= 3) {
            return 429;
        }
        counts.put(phone, used + 1);
        return 200; // ...then send the SMS
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'otpApi.ts',
          code: `class OtpApi {
  private readonly counts = new Map<string, number>();
  private windowStart = Date.now();

  sendOtp(phone: string): number {
    const now = Date.now();
    if (now - this.windowStart >= 1000) {
      this.counts.clear();
      this.windowStart = now;
    }
    const used = this.counts.get(phone) ?? 0;
    if (used >= 3) {
      return 429;
    }
    this.counts.set(phone, used + 1);
    return 200; // ...then send the SMS
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'It counts requests per phone number and wipes every count once a second. Three per number, and the fourth gets a `429`. It even works, until you look closely.',
    },
    {
      kind: 'list',
      items: [
        '**One algorithm, welded in.** Switching to a smoother algorithm means rewriting the endpoint, and every other endpoint that copied it.',
        '**The real clock.** A test that checks “the fourth OTP in a second is refused” must sleep and hope the timing works out.',
        '**A race.** Two threads can both read `used = 2`, both decide there’s room, and both write 3. Four OTPs go out. This is the check-then-act race from [Concurrency basics](lesson:concurrency-basics).',
        '**A boundary problem.** A script can send 3 requests just before the counts reset and 3 more just after: 6 in a few milliseconds.',
      ],
    },
    {
      kind: 'text',
      text: 'One note on numbers before we go on. To keep them small, every example here allows **3 requests per second** for each phone number, the same scale the lab uses. A real OTP limit is slower, perhaps 3 per 10 minutes, but only the length of the window changes, never the design.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Rate limit', meaning: 'The most requests a client may make in a period, such as 3 per second or 5,000 per hour.' },
        { term: 'Client key', meaning: 'What the limiter counts by: a phone number, an API key, a user ID or an IP address. Each key has its own state.' },
        { term: 'Window', meaning: 'The period a limit applies to. A *fixed* window starts at set times; a *sliding* window always ends now.' },
        { term: 'Token bucket', meaning: 'An algorithm where each request spends a token, and tokens refill at a steady rate up to a maximum, the capacity.' },
        { term: 'Burst', meaning: 'Many requests in a very short time. Some algorithms allow a limited burst; others do not.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The token counter',
      text: 'Picture the gate of a crowded food festival. Nobody gets in without a token, and the counter never prints tokens on demand. Instead, a machine drops one token into a tray every 20 seconds, and the tray holds at most three.\n\nYou take a token from the tray and walk in. If the tray is empty, you’re told to come back later. When nobody comes for a while, the tray fills up to three and stops there, so the next three people can walk in together. After that, people get in only as fast as tokens drop: one every 20 seconds.',
    },
    {
      kind: 'table',
      caption: 'The token counter is the token bucket, part by part.',
      columns: ['At the festival gate', 'In a token bucket'],
      rows: [
        ['The tray of tokens', 'The bucket and its `tokens` count'],
        ['Room for three tokens', '`capacity`: the biggest burst'],
        ['One new token every 20 seconds', '`refillPerSecond`: the steady rate'],
        ['Take a token, walk in', '`tryAcquire` returns `true`'],
        ['Empty tray: come back later', '`false`, and the caller answers `429`'],
        ['A full tray gets no more tokens', 'The count never goes above `capacity`'],
      ],
    },
    {
      kind: 'text',
      text: 'The token bucket is one of four classic algorithms, and we’ll build all four. The others count requests in windows of time instead of handing out tokens.\n\n**The tray size decides the burst. The drip decides the rate.**',
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'list',
      items: [
        '**Decide per request.** `allow(clientId)` returns `true` if the request is within the limit, and records it. Otherwise it returns `false`, and the caller answers `429`.',
        '**Per client.** Each client key has its own limit and state. A flood aimed at Priya’s number never uses up Rohan’s allowance.',
        '**Swappable algorithms.** Token bucket, fixed window, sliding log and sliding window counter, chosen by configuration.',
        '**Testable.** Time is injected, so tests can move it forward without sleeping.',
        '**Thread-safe.** Many request threads call the limiter at once, and the limit must still hold.',
      ],
    },
    {
      kind: 'list',
      items: [
        '**Out of scope** for the core: sharing limits across several servers, different limits per customer plan, and queueing requests instead of rejecting them. The sections on concurrency and extensions show where they fit.',
        '**Clarifying questions** worth asking: What is the client key: a phone number, a user, an API key or an IP address? What limits, over what periods? Are short bursts acceptable? One server or many? If the limiter itself fails, should requests be allowed or rejected? Should the response say when to retry?',
      ],
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'text',
      text: 'The key idea is to separate *one client’s counting* from *keeping track of all clients*. A `Limiter` holds one client’s state for one algorithm, as if each phone number had its own tray, and decides at a given time. It never reads a clock, so it’s a plain object that gives the same answer for the same inputs. The `RateLimiter` keeps a map from client key to `Limiter`, reads the clock, and handles threads.',
    },
    {
      kind: 'table',
      columns: ['Entity', 'Responsibility'],
      rows: [
        ['`Limiter` (interface)', '`tryAcquire(nowMs)`: allow and record a request at this time, or refuse it. The strategy interface.'],
        ['`TokenBucket`, `FixedWindow`, `SlidingLog`, `SlidingCounter`', 'The four algorithms. Each holds the state for exactly one client.'],
        ['`LimiterFactory` (interface)', 'Creates a fresh `Limiter` for a client seen for the first time. Choosing the factory chooses the algorithm and its numbers.'],
        ['`RateLimiter`', 'The entry point: `allow(clientId)`. Owns the per-client map, the clock and the locking.'],
        ['Clock (`LongSupplier` in Java, `() => number` in TypeScript)', 'Returns the current time in milliseconds. Real code passes a real clock; tests pass a fake.'],
      ],
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'diagram',
      diagram: {
        title: 'Four algorithms behind one interface',
        width: 800,
        height: 520,
        nodes: [cLimiter, cBucket, cFixed, cLog, cCounter, cRateLimiter, cFactory],
        edges: [
          { id: 'bucket-limiter', from: 'bucket', to: 'limiter', relation: 'implements', hidden: true },
          { id: 'fixed-limiter', from: 'fixed', to: 'limiter', relation: 'implements', hidden: true },
          { id: 'log-limiter', from: 'log', to: 'limiter', relation: 'implements', hidden: true },
          { id: 'counter-limiter', from: 'counter', to: 'limiter', relation: 'implements', hidden: true },
          { id: 'rl-limiter', from: 'rl', to: 'limiter', relation: 'composition', fromLabel: '1', toLabel: '*', hidden: true },
          { id: 'rl-factory', from: 'rl', to: 'factory', relation: 'association', toLabel: '1', hidden: true },
          { id: 'factory-limiter', from: 'factory', to: 'limiter', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'The strategy interface',
            caption: '`Limiter` has one method. It receives the time as a parameter instead of reading a clock, so every algorithm can be tested with plain numbers.',
            focus: ['limiter'],
          },
          {
            title: 'Token bucket',
            caption: '`TokenBucket` implements it with two changing numbers: how many tokens are left, and when it last refilled.',
            show: ['bucket', 'bucket-limiter'],
            focus: ['bucket', 'limiter'],
            activeEdges: ['bucket-limiter'],
          },
          {
            title: 'Fixed window',
            caption: '`FixedWindow` keeps a count and the start of the current window.',
            show: ['fixed', 'fixed-limiter'],
            focus: ['fixed', 'limiter'],
            activeEdges: ['fixed-limiter'],
          },
          {
            title: 'Sliding log',
            caption: '`SlidingLog` keeps a queue of timestamps, one per accepted request in the last window.',
            show: ['log', 'log-limiter'],
            focus: ['log', 'limiter'],
            activeEdges: ['log-limiter'],
          },
          {
            title: 'Sliding window counter',
            caption: '`SlidingCounter` keeps two counts, for the previous and the current window, and blends them.',
            show: ['counter', 'counter-limiter'],
            focus: ['counter', 'limiter'],
            activeEdges: ['counter-limiter'],
          },
          {
            title: 'One limiter per client',
            caption: '`RateLimiter` maps each client key to its own `Limiter`. The filled diamond is composition: those limiters are created by the rate limiter and belong to it alone.',
            show: ['rl', 'rl-limiter'],
            focus: ['rl', 'limiter'],
            activeEdges: ['rl-limiter'],
          },
          {
            title: 'The factory picks the algorithm',
            caption: 'When a new client appears, the rate limiter asks its `LimiterFactory` for a fresh limiter. The rate limiter never names a concrete algorithm, so switching algorithms means passing a different factory.',
            show: ['factory', 'rl-factory', 'factory-limiter'],
            focus: ['rl', 'factory', 'limiter'],
            activeEdges: ['rl-factory', 'factory-limiter'],
          },
          {
            title: 'The whole design',
            caption: '`RateLimiter` keeps the books for every client, and each `Limiter` counts for just one. A fifth algorithm would be one new class and one new lambda, with no change above the interface.',
            focus: ['rl', 'factory', 'limiter', 'bucket', 'fixed', 'log', 'counter'],
            activeEdges: ['rl-limiter', 'rl-factory', 'factory-limiter', 'bucket-limiter', 'fixed-limiter', 'log-limiter', 'counter-limiter'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flows' },
    {
      kind: 'text',
      text: 'First, Priya’s number through a token bucket whose tray holds 3 tokens and gets 3 new tokens per second. In the code, tokens build up continuously, a fraction at a time. A request needs one whole token, so in effect a new token arrives every 1000 ÷ 3 ≈ 333 ms. The lab below shows it that way, one whole token at a time, and gives the same answers. The first request for her number arrives at 900 ms.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'allow(priya): create a bucket, spend tokens, get refused',
        width: 800,
        height: 400,
        nodes: [rCode, rLimiter, rFactory, rBucket],
        edges: [
          { id: 'code-rl', from: 'code', to: 'rl' },
          { id: 'rl-factory', from: 'rl', to: 'factory' },
          { id: 'rl-bucket', from: 'rl', to: 'bucket', hidden: true },
        ],
        steps: [
          {
            title: 'An OTP request for Priya',
            caption: 'At 900 ms, a request to send an OTP to Priya’s number reaches the filter. It calls `allow(priya)`, where `priya` holds her number.',
            focus: ['code', 'rl'],
            activeEdges: ['code-rl'],
            packets: [{ path: ['code', 'rl'], label: 'allow(priya)' }],
            inspect: [{ label: 'limiters map', content: '(empty)', language: 'text' }],
          },
          {
            title: 'A new client',
            caption: 'The map has no limiter for her number yet, so the rate limiter asks the factory for one, passing the current time.',
            focus: ['rl', 'factory'],
            activeEdges: ['rl-factory'],
            packets: [{ path: ['rl', 'factory'], label: 'create(900)' }],
          },
          {
            title: 'A full bucket',
            caption: 'The factory returns a new token bucket. It starts full, like a tray that filled up while nobody came, so a quiet client may send a short burst. The rate limiter stores it under her number.',
            show: ['bucket', 'rl-bucket'],
            focus: ['rl', 'factory', 'bucket'],
            activeEdges: ['rl-factory'],
            packets: [{ path: ['factory', 'rl'], label: 'new bucket', tone: 'response' }],
            inspect: [
              { label: 'priya: TokenBucket', content: 'capacity        = 3\nrefillPerSecond = 3\ntokens          = 3.0\nlastRefillMs    = 900', language: 'text' },
              { label: 'limiters map', content: '"9876543210" -> priya: TokenBucket', language: 'text' },
            ],
          },
          {
            title: 'Ask the bucket',
            caption: 'Holding the lock on Priya’s bucket, the rate limiter calls `tryAcquire(900)` on it.',
            focus: ['rl', 'bucket'],
            activeEdges: ['rl-bucket'],
            packets: [{ path: ['rl', 'bucket'], label: 'tryAcquire(900)' }],
          },
          {
            title: 'Take a token',
            caption: 'No time has passed since the bucket was made, so nothing refills. There are 3 tokens in the tray, and the request takes one.',
            focus: ['rl', 'bucket'],
            activeEdges: ['rl-bucket'],
            nodeState: { bucket: { tone: 'ok', badge: '2 tokens left' } },
            packets: [{ path: ['bucket', 'rl'], label: 'true', tone: 'response' }],
            inspect: [{ label: 'priya: TokenBucket', content: 'elapsed = 0 ms -> refill 0\ntokens  = 3.0 - 1 = 2.0', language: 'text' }],
          },
          {
            title: 'Allowed',
            caption: 'The rate limiter returns `true`, and the filter lets the request through. The OTP goes out.',
            focus: ['code', 'rl'],
            activeEdges: ['code-rl'],
            packets: [{ path: ['rl', 'code'], label: 'true', tone: 'response' }],
          },
          {
            title: 'A second request at 950 ms',
            caption: 'The script sends another request for her number. It takes the same path, minus the factory: 50 ms have added 0.15 of a token, the request takes one whole token, and it’s allowed.',
            focus: ['code', 'rl', 'bucket'],
            activeEdges: ['code-rl', 'rl-bucket'],
            nodeState: { bucket: { tone: 'ok', badge: '1.150 tokens' } },
            packets: [
              { path: ['code', 'rl'], label: 'allow(priya)' },
              { path: ['rl', 'bucket'], label: 'tryAcquire(950)', delay: 1 },
              { path: ['bucket', 'rl'], label: 'true', tone: 'response', delay: 2 },
              { path: ['rl', 'code'], label: 'true', tone: 'response', delay: 3 },
            ],
            inspect: [{ label: 'priya: TokenBucket', content: '950 ms: 2.0 + 50 x 3/1000 = 2.150 -> take 1 -> 1.150', language: 'text' }],
          },
          {
            title: 'A third request at 999 ms',
            caption: 'A third request, 49 ms later, refills 0.147 and takes another whole token. It’s allowed too, and the tray is nearly empty.',
            focus: ['code', 'rl', 'bucket'],
            activeEdges: ['code-rl', 'rl-bucket'],
            nodeState: { bucket: { tone: 'warn', badge: '0.297 tokens' } },
            packets: [
              { path: ['code', 'rl'], label: 'allow(priya)' },
              { path: ['rl', 'bucket'], label: 'tryAcquire(999)', delay: 1 },
              { path: ['bucket', 'rl'], label: 'true', tone: 'response', delay: 2 },
              { path: ['rl', 'code'], label: 'true', tone: 'response', delay: 3 },
            ],
            inspect: [{ label: 'priya: TokenBucket', content: '999 ms: 1.150 + 49 x 3/1000 = 1.297 -> take 1 -> 0.297', language: 'text' }],
          },
          {
            title: 'A fourth request',
            caption: 'At 1000 ms, a fourth request for Priya’s number arrives, the fourth in about 100 ms.',
            focus: ['code', 'rl'],
            activeEdges: ['code-rl'],
            packets: [{ path: ['code', 'rl'], label: 'allow(priya)' }],
          },
          {
            title: 'Ask the same bucket',
            caption: 'This time the map already has Priya’s bucket, so the factory isn’t involved.',
            focus: ['rl', 'bucket'],
            activeEdges: ['rl-bucket'],
            packets: [{ path: ['rl', 'bucket'], label: 'tryAcquire(1000)' }],
          },
          {
            title: 'Not enough tokens',
            caption: 'One millisecond adds only 0.003 tokens. With 0.3 tokens, there is no whole token to spend, so the bucket refuses and changes nothing else.',
            focus: ['rl', 'bucket'],
            activeEdges: ['rl-bucket'],
            nodeState: { bucket: { tone: 'error', badge: 'empty' } },
            packets: [{ path: ['bucket', 'rl'], label: 'false', tone: 'error' }],
            inspect: [{ label: 'priya: TokenBucket', content: '1000 ms: 0.297 + 0.003 = 0.300 -> less than 1\n         refuse; the next whole token is ~233 ms away', language: 'text' }],
          },
          {
            title: 'Rejected with 429',
            caption: 'The rate limiter returns `false`, and the filter answers `429` without sending an SMS. Priya’s phone stays quiet. `Retry-After` is optional; the Extensions section shows how to fill it in.',
            focus: ['code', 'rl'],
            activeEdges: ['code-rl'],
            packets: [{ path: ['rl', 'code'], label: 'false', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 429 Too Many Requests\nContent-Type: application/json\n\n{ "error": "rate_limited" }' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Three tokens, then a polite `429`, and a fourth OTP never left the building. **A token bucket allows a burst up to its capacity, then only the steady rate.**\n\nNow the weakness that pushed people toward sliding windows. The script sends six requests for one number: three just before the 1000 ms mark and three just after. Both limiters below allow 3 per 1000 ms. They disagree on what “per 1000 ms” means.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Fixed window versus sliding log at a window boundary',
        width: 800,
        height: 340,
        nodes: [bCode, bFixed, bLog],
        edges: [
          { id: 'code-fixed', from: 'code', to: 'fixed' },
          { id: 'code-log', from: 'code', to: 'log' },
        ],
        steps: [
          {
            title: 'Two limiters, same limit',
            caption: 'Each allows 3 requests per 1000 ms. The fixed window counts per calendar window. The sliding log looks back 1000 ms from each request.',
            focus: ['fixed', 'log'],
            inspect: [
              { label: 'fixed', content: 'windowStart = (none yet)\ncount       = 0', language: 'text' },
              { label: 'log', content: 'log = []', language: 'text' },
            ],
          },
          {
            title: 'Request at 900 ms',
            caption: 'Both have room, so both allow it.',
            focus: ['code', 'fixed', 'log'],
            activeEdges: ['code-fixed', 'code-log'],
            packets: both('900 ms', true, true),
            inspect: [
              { label: 'fixed', content: 'windowStart = 0\ncount       = 1', language: 'text' },
              { label: 'log', content: 'log = [900]', language: 'text' },
            ],
          },
          {
            title: 'Request at 950 ms',
            caption: 'Still room in both.',
            focus: ['code', 'fixed', 'log'],
            activeEdges: ['code-fixed', 'code-log'],
            packets: both('950 ms', true, true),
            inspect: [
              { label: 'fixed', content: 'windowStart = 0\ncount       = 2', language: 'text' },
              { label: 'log', content: 'log = [900, 950]', language: 'text' },
            ],
          },
          {
            title: 'Request at 999 ms',
            caption: 'The third request uses the last place in both. So far they agree.',
            focus: ['code', 'fixed', 'log'],
            activeEdges: ['code-fixed', 'code-log'],
            packets: both('999 ms', true, true),
            inspect: [
              { label: 'fixed', content: 'windowStart = 0\ncount       = 3   (full)', language: 'text' },
              { label: 'log', content: 'log = [900, 950, 999]   (full)', language: 'text' },
            ],
          },
          {
            title: 'Request at 1000 ms: they split',
            caption: 'A new fixed window starts at 1000, so its count resets and it allows the request. The log drops entries at or before 0 ms, finds none, and still holds three: it refuses.',
            focus: ['code', 'fixed', 'log'],
            activeEdges: ['code-fixed', 'code-log'],
            nodeState: { fixed: { tone: 'warn', badge: 'reset to 0' }, log: { tone: 'error', badge: 'full' } },
            packets: both('1000 ms', true, false),
            inspect: [
              { label: 'fixed', content: 'windowStart = 1000\ncount       = 1', language: 'text' },
              { label: 'log', content: 'log = [900, 950, 999]\ndrop entries <= 1000 - 1000 = 0: none', language: 'text' },
            ],
          },
          {
            title: 'Request at 1010 ms',
            caption: 'The fixed window allows a fifth request in 110 ms. The log refuses again.',
            focus: ['code', 'fixed', 'log'],
            activeEdges: ['code-fixed', 'code-log'],
            packets: both('1010 ms', true, false),
            inspect: [
              { label: 'fixed', content: 'windowStart = 1000\ncount       = 2', language: 'text' },
              { label: 'log', content: 'log = [900, 950, 999]', language: 'text' },
            ],
          },
          {
            title: 'Request at 1020 ms',
            caption: 'The fixed window allows a sixth. The log refuses.',
            focus: ['code', 'fixed', 'log'],
            activeEdges: ['code-fixed', 'code-log'],
            packets: both('1020 ms', true, false),
            inspect: [
              { label: 'fixed', content: 'windowStart = 1000\ncount       = 3', language: 'text' },
              { label: 'log', content: 'log = [900, 950, 999]', language: 'text' },
            ],
          },
          {
            title: 'Twice the limit in 120 ms',
            caption: 'The fixed window let 6 requests through between 900 and 1020 ms, double the limit, because each window was within its own limit. The log never allows more than 3 in any 1000 ms. Its next opening is at 1900 ms, when the 900 entry expires.',
            focus: ['fixed', 'log'],
            nodeState: { fixed: { tone: 'warn', badge: '6 in 120 ms' }, log: { tone: 'ok', badge: 'max 3' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The fixed window wasn’t broken. It did exactly what it promised: 3 per window. The trouble is that a script can choose *when* to send, and a boundary is the best moment. **A fixed window counts per box on the calendar. A sliding window always looks back from now.**\n\nTry it yourself below. Pick an algorithm, send bursts and steady traffic, and watch which requests get a `429`.',
    },
    {
      kind: 'lab',
      lab: 'rate-limiter',
    },
    { kind: 'heading', text: 'Code' },
    {
      kind: 'text',
      text: 'The strategy interface comes first. Every algorithm below implements this one method, and the time arrives as a plain number.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Limiter.java',
      caption: 'One client’s limit, for one algorithm.',
      code: `public interface Limiter {
    /** Allows and records a request at time nowMs, or refuses it and changes nothing. */
    boolean tryAcquire(long nowMs);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'limiter.ts',
          code: `interface Limiter {
  /** Allows and records a request at time nowMs, or refuses it and changes nothing. */
  tryAcquire(nowMs: number): boolean;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Here’s the neat part: the token bucket needs no machine dropping tokens, and no background timer. It stores just two things, the token count and the time of the last refill. On each request it works out how many tokens would have dropped since then, at `refillPerSecond`, and adds them, but never above `capacity`. A full tray stops filling, so a quiet client can save up at most one burst.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'TokenBucket.java',
      caption: 'Refill on demand, then spend one token.',
      code: `public class TokenBucket implements Limiter {
    private final int capacity;
    private final int refillPerSecond;
    private double tokens;
    private long lastRefillMs;

    public TokenBucket(int capacity, int refillPerSecond, long nowMs) {
        if (capacity < 1 || refillPerSecond < 1) {
            throw new IllegalArgumentException("capacity and refill rate must be at least 1");
        }
        this.capacity = capacity;
        this.refillPerSecond = refillPerSecond;
        this.tokens = capacity; // a new bucket starts full
        this.lastRefillMs = nowMs;
    }

    @Override
    public boolean tryAcquire(long nowMs) {
        refill(nowMs);
        if (tokens < 1) {
            return false;
        }
        tokens -= 1;
        return true;
    }

    private void refill(long nowMs) {
        long elapsedMs = nowMs - lastRefillMs;
        if (elapsedMs <= 0) {
            return;
        }
        tokens = Math.min(capacity, tokens + elapsedMs * refillPerSecond / 1000.0);
        lastRefillMs = nowMs;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'tokenBucket.ts',
          code: `class TokenBucket implements Limiter {
  private readonly capacity: number;
  private readonly refillPerSecond: number;
  private tokens: number;
  private lastRefillMs: number;

  constructor(capacity: number, refillPerSecond: number, nowMs: number) {
    if (!Number.isInteger(capacity) || !Number.isInteger(refillPerSecond) || capacity < 1 || refillPerSecond < 1) {
      throw new RangeError('capacity and refill rate must be whole numbers of at least 1');
    }
    this.capacity = capacity;
    this.refillPerSecond = refillPerSecond;
    this.tokens = capacity; // a new bucket starts full
    this.lastRefillMs = nowMs;
  }

  tryAcquire(nowMs: number): boolean {
    this.refill(nowMs);
    if (this.tokens < 1) {
      return false;
    }
    this.tokens -= 1;
    return true;
  }

  private refill(nowMs: number): void {
    const elapsedMs = nowMs - this.lastRefillMs;
    if (elapsedMs <= 0) {
      return;
    }
    this.tokens = Math.min(this.capacity, this.tokens + (elapsedMs * this.refillPerSecond) / 1000);
    this.lastRefillMs = nowMs;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The two numbers mean different things. `refillPerSecond` is the long-run average rate: the drip. `capacity` is the largest burst: the tray. Notice too that `tryAcquire` refills *before* it checks, so the tokens earned while nobody asked are counted first. The `elapsedMs <= 0` check means a clock that stands still, or steps backward, never removes tokens.\n\nThe fixed window is the simplest. Windows start at whole multiples of `windowMs`: with 1000 ms, they run from 0 to 999, 1000 to 1999, and so on. `Math.floorDiv(nowMs, windowMs) * windowMs` finds the start of the window that contains `nowMs`. When it changes, the count starts again from zero.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FixedWindow.java',
      caption: 'A counter that resets at each window boundary.',
      code: `public class FixedWindow implements Limiter {
    private final int limit;
    private final long windowMs;
    private long windowStart = Long.MIN_VALUE; // no window yet
    private int count;

    public FixedWindow(int limit, long windowMs) {
        if (limit < 1 || windowMs < 1) {
            throw new IllegalArgumentException("limit and window must be at least 1");
        }
        this.limit = limit;
        this.windowMs = windowMs;
    }

    @Override
    public boolean tryAcquire(long nowMs) {
        long start = Math.floorDiv(nowMs, windowMs) * windowMs;
        if (start != windowStart) {
            windowStart = start;
            count = 0;
        }
        if (count >= limit) {
            return false;
        }
        count++;
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'fixedWindow.ts',
          code: `class FixedWindow implements Limiter {
  private readonly limit: number;
  private readonly windowMs: number;
  private windowStart = Number.NEGATIVE_INFINITY; // no window yet
  private count = 0;

  constructor(limit: number, windowMs: number) {
    if (!Number.isInteger(limit) || limit < 1 || windowMs < 1) {
      throw new RangeError('limit and window must be at least 1');
    }
    this.limit = limit;
    this.windowMs = windowMs;
  }

  tryAcquire(nowMs: number): boolean {
    const start = Math.floor(nowMs / this.windowMs) * this.windowMs;
    if (start !== this.windowStart) {
      this.windowStart = start;
      this.count = 0;
    }
    if (this.count >= this.limit) {
      return false;
    }
    this.count++;
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The sliding log keeps the timestamp of every *accepted* request, oldest first, in a double-ended queue (`ArrayDeque`). On each request it first drops timestamps that have left the window. A timestamp exactly `windowMs` old counts as gone. Rejected requests are not logged, so a client that keeps retrying is not punished further.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SlidingLog.java',
      caption: 'Exact: never more than the limit in any window that ends now.',
      code: `import java.util.ArrayDeque;
import java.util.Deque;

public class SlidingLog implements Limiter {
    private final int limit;
    private final long windowMs;
    private final Deque<Long> log = new ArrayDeque<>(); // accepted requests, oldest first

    public SlidingLog(int limit, long windowMs) {
        if (limit < 1 || windowMs < 1) {
            throw new IllegalArgumentException("limit and window must be at least 1");
        }
        this.limit = limit;
        this.windowMs = windowMs;
    }

    @Override
    public boolean tryAcquire(long nowMs) {
        while (!log.isEmpty() && log.peekFirst() <= nowMs - windowMs) {
            log.pollFirst();
        }
        if (log.size() >= limit) {
            return false; // rejected requests are not logged
        }
        log.addLast(nowMs);
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'slidingLog.ts',
          code: `class SlidingLog implements Limiter {
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly log: number[] = []; // accepted requests, oldest first

  constructor(limit: number, windowMs: number) {
    if (!Number.isInteger(limit) || limit < 1 || windowMs < 1) {
      throw new RangeError('limit and window must be at least 1');
    }
    this.limit = limit;
    this.windowMs = windowMs;
  }

  tryAcquire(nowMs: number): boolean {
    while (this.log.length > 0 && this.log[0]! <= nowMs - this.windowMs) {
      this.log.shift();
    }
    if (this.log.length >= this.limit) {
      return false; // rejected requests are not logged
    }
    this.log.push(nowMs);
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The sliding window counter gets close to the log’s accuracy with two numbers. It counts accepted requests in the previous and the current fixed window. To estimate the last `windowMs`, it assumes the previous window’s requests were spread evenly and keeps only the part that still overlaps:\n\n`estimate = current + previous × (1 − elapsed fraction of the current window)`\n\nA request is allowed only if `estimate + 1` stays within the limit. If a whole window passed with no requests, the previous count is zero.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SlidingCounter.java',
      caption: 'Two counters and a weighted estimate.',
      code: `public class SlidingCounter implements Limiter {
    private final int limit;
    private final long windowMs;
    private long windowStart = Long.MIN_VALUE; // no window yet
    private int previous;
    private int current;

    public SlidingCounter(int limit, long windowMs) {
        if (limit < 1 || windowMs < 1) {
            throw new IllegalArgumentException("limit and window must be at least 1");
        }
        this.limit = limit;
        this.windowMs = windowMs;
    }

    @Override
    public boolean tryAcquire(long nowMs) {
        long start = Math.floorDiv(nowMs, windowMs) * windowMs;
        if (start != windowStart) {
            previous = (start == windowStart + windowMs) ? current : 0;
            current = 0;
            windowStart = start;
        }
        double elapsedFraction = (double) (nowMs - windowStart) / windowMs;
        double estimate = current + previous * (1 - elapsedFraction);
        if (estimate + 1 > limit) {
            return false;
        }
        current++;
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'slidingCounter.ts',
          code: `class SlidingCounter implements Limiter {
  private readonly limit: number;
  private readonly windowMs: number;
  private windowStart = Number.NEGATIVE_INFINITY; // no window yet
  private previous = 0;
  private current = 0;

  constructor(limit: number, windowMs: number) {
    if (!Number.isInteger(limit) || limit < 1 || windowMs < 1) {
      throw new RangeError('limit and window must be at least 1');
    }
    this.limit = limit;
    this.windowMs = windowMs;
  }

  tryAcquire(nowMs: number): boolean {
    const start = Math.floor(nowMs / this.windowMs) * this.windowMs;
    if (start !== this.windowStart) {
      this.previous = start === this.windowStart + this.windowMs ? this.current : 0;
      this.current = 0;
      this.windowStart = start;
    }
    const elapsedFraction = (nowMs - this.windowStart) / this.windowMs;
    const estimate = this.current + this.previous * (1 - elapsedFraction);
    if (estimate + 1 > this.limit) {
      return false;
    }
    this.current++;
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The factory makes a limiter for a client seen for the first time. It receives the current time because a token bucket records when it was created. In Java, any interface with exactly one abstract method can be implemented by a lambda, such as `now -> new FixedWindow(3, 1000)`. `@FunctionalInterface` asks the compiler to check that rule. In TypeScript, a function type does the same job. Passing a function to choose an algorithm is the [Strategy](lesson:strategy) pattern in its lightest form.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LimiterFactory.java',
      caption: 'Creates a fresh limiter for a new client.',
      code: `@FunctionalInterface
public interface LimiterFactory {
    Limiter create(long nowMs);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'limiterFactory.ts',
          code: `type LimiterFactory = (nowMs: number) => Limiter;`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The rate limiter ties it together, and it is where threads are handled. Three details matter:\n\n**One limiter per client, created once.** `ConcurrentHashMap.computeIfAbsent` runs the factory at most once per key, even when two threads see a new client at the same moment.\n\n**One lock per client.** `synchronized (limiter)` lets only one thread at a time change a given client’s state. Requests from different clients never wait for each other.\n\n**The clock is read inside the lock.** That way each limiter sees time move forward in the order its requests are decided. The clock is a `LongSupplier`, a JDK interface for "a function that returns a `long`". Real code passes `() -> System.nanoTime() / 1_000_000`. The JDK’s `java.time.Clock` is the usual injectable clock for dates and times, but it follows the wall clock, and a limiter only needs elapsed time.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RateLimiter.java',
      caption: 'The entry point: a map of per-client limiters, a clock and a lock per client.',
      code: `import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.LongSupplier;

public class RateLimiter {
    private final LimiterFactory factory;
    private final LongSupplier clock; // current time in milliseconds
    private final Map<String, Limiter> limiters = new ConcurrentHashMap<>();

    public RateLimiter(LimiterFactory factory, LongSupplier clock) {
        this.factory = factory;
        this.clock = clock;
    }

    public boolean allow(String clientId) {
        Limiter limiter = limiters.computeIfAbsent(clientId, id -> factory.create(clock.getAsLong()));
        synchronized (limiter) {
            return limiter.tryAcquire(clock.getAsLong());
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'rateLimiter.ts',
          code: `class RateLimiter {
  private readonly factory: LimiterFactory;
  private readonly clock: () => number; // current time in milliseconds
  private readonly limiters = new Map<string, Limiter>();

  constructor(factory: LimiterFactory, clock: () => number) {
    this.factory = factory;
    this.clock = clock;
  }

  allow(clientId: string): boolean {
    let limiter = this.limiters.get(clientId);
    if (limiter === undefined) {
      limiter = this.factory(this.clock());
      this.limiters.set(clientId, limiter);
    }
    return limiter.tryAcquire(this.clock());
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The TypeScript version has no locks. JavaScript runs your code on one thread, and `allow` never `await`s, so no other request can run in the middle of it. Its real clock would be `() => performance.now()`, which, like `System.nanoTime`, measures elapsed time and never jumps when the computer’s wall clock is adjusted.\n\nFor tests and the demo, a fake clock that only moves when told to.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FakeClock.java',
      caption: 'A clock for tests: time moves only when the test says so.',
      code: `public class FakeClock {
    private long nowMs;

    public FakeClock(long startMs) {
        this.nowMs = startMs;
    }

    public long millis() {
        return nowMs;
    }

    public void advanceTo(long ms) {
        if (ms < nowMs) {
            throw new IllegalArgumentException("time cannot go backward: " + ms + " < " + nowMs);
        }
        nowMs = ms;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'fakeClock.ts',
          code: `class FakeClock {
  private nowMs: number;

  constructor(startMs: number) {
    this.nowMs = startMs;
  }

  millis(): number {
    return this.nowMs;
  }

  advanceTo(ms: number): void {
    if (ms < this.nowMs) {
      throw new RangeError(\`time cannot go backward: \${ms} < \${this.nowMs}\`);
    }
    this.nowMs = ms;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Time to run the whole thing. The demo sends the same seven requests for Priya’s number through each algorithm, all limited to 3 per second: the six from the boundary diagram, plus one at 1300 ms. Then it shows that each number is counted separately. `clock::millis` is a Java method reference: it passes the fake clock’s `millis` method as the `LongSupplier`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Four algorithms, one request pattern. The comments show the output.',
      code: `public class Main {
    private static final long[] TIMES = {900, 950, 999, 1000, 1010, 1020, 1300};

    public static void main(String[] args) {
        run("TokenBucket", now -> new TokenBucket(3, 3, now));
        run("FixedWindow", now -> new FixedWindow(3, 1000));
        run("SlidingLog", now -> new SlidingLog(3, 1000));
        run("SlidingCounter", now -> new SlidingCounter(3, 1000));

        String priya = "9876543210";
        String rohan = "9123456789";
        FakeClock clock = new FakeClock(0);
        RateLimiter perClient = new RateLimiter(now -> new FixedWindow(3, 1000), clock::millis);
        for (int i = 1; i <= 4; i++) {
            System.out.println("OTP " + i + " for Priya: " + status(perClient.allow(priya)));
        }
        System.out.println("OTP 1 for Rohan: " + status(perClient.allow(rohan)));
        clock.advanceTo(1000);
        System.out.println("OTP for Priya at 1000 ms: " + status(perClient.allow(priya)));
    }

    private static void run(String name, LimiterFactory factory) {
        FakeClock clock = new FakeClock(0);
        RateLimiter limiter = new RateLimiter(factory, clock::millis);
        StringBuilder line = new StringBuilder(String.format("%-14s", name));
        for (long t : TIMES) {
            clock.advanceTo(t);
            line.append(' ').append(status(limiter.allow("9876543210")));
        }
        System.out.println(line);
    }

    private static int status(boolean allowed) {
        return allowed ? 200 : 429;
    }
}
// TokenBucket    200 200 200 429 429 429 200
// FixedWindow    200 200 200 200 200 200 429
// SlidingLog     200 200 200 429 429 429 429
// SlidingCounter 200 200 200 429 429 429 429
// OTP 1 for Priya: 200
// OTP 2 for Priya: 200
// OTP 3 for Priya: 200
// OTP 4 for Priya: 429
// OTP 1 for Rohan: 200
// OTP for Priya at 1000 ms: 200`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const TIMES = [900, 950, 999, 1000, 1010, 1020, 1300];

function status(allowed: boolean): number {
  return allowed ? 200 : 429;
}

function run(name: string, factory: LimiterFactory): void {
  const clock = new FakeClock(0);
  const limiter = new RateLimiter(factory, () => clock.millis());
  const codes: number[] = [];
  for (const t of TIMES) {
    clock.advanceTo(t);
    codes.push(status(limiter.allow('9876543210')));
  }
  console.log(\`\${name.padEnd(14)} \${codes.join(' ')}\`);
}

run('TokenBucket', (now) => new TokenBucket(3, 3, now));
run('FixedWindow', () => new FixedWindow(3, 1000));
run('SlidingLog', () => new SlidingLog(3, 1000));
run('SlidingCounter', () => new SlidingCounter(3, 1000));

const priya = '9876543210';
const rohan = '9123456789';
const clock = new FakeClock(0);
const perClient = new RateLimiter(() => new FixedWindow(3, 1000), () => clock.millis());
for (let i = 1; i <= 4; i++) {
  console.log(\`OTP \${i} for Priya: \${status(perClient.allow(priya))}\`);
}
console.log(\`OTP 1 for Rohan: \${status(perClient.allow(rohan))}\`);
clock.advanceTo(1000);
console.log(\`OTP for Priya at 1000 ms: \${status(perClient.allow(priya))}\`);
// TokenBucket    200 200 200 429 429 429 200
// FixedWindow    200 200 200 200 200 200 429
// SlidingLog     200 200 200 429 429 429 429
// SlidingCounter 200 200 200 429 429 429 429
// OTP 1 for Priya: 200
// OTP 2 for Priya: 200
// OTP 3 for Priya: 200
// OTP 4 for Priya: 429
// OTP 1 for Rohan: 200
// OTP for Priya at 1000 ms: 200`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Same seven requests, four algorithms, and three different patterns of 200s and 429s.',
    },
    {
      kind: 'list',
      items: [
        '**FixedWindow** lets all six boundary requests through, then refuses at 1300 ms because window 1000 to 1999 is already full.',
        '**SlidingLog** and **SlidingCounter** refuse every request after 999 ms. At 1300 ms the counter estimates 0 + 3 × 0.7 = 2.1, and one more would make 3.1, over the limit.',
        '**TokenBucket** refuses at first too. By 1300 ms it has earned back 0.9 of a token, reaching 1.2, so it allows the seventh request. Its limit is a steady rate, not a count per window.',
        '**Per client**, Rohan gets his OTP while Priya’s fourth is refused, and her count starts again in the next window.',
      ],
    },
    {
      kind: 'text',
      text: 'None of the four is simply right. Each one answers “how many is too many?” in its own way, and the design decisions below compare them.\n\n**The algorithm is a choice. The design makes it a one-line choice.**',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      columns: ['Decision', 'Pattern or principle', 'Why'],
      rows: [
        ['Algorithms behind `Limiter`', '[Strategy](lesson:strategy)', 'Swap algorithms by configuration; the rest of the code never changes'],
        ['Algorithm chosen by a `LimiterFactory` lambda', 'Factory (as a function)', 'The rate limiter creates per-client state without naming a concrete class'],
        ['One `Limiter` object per client', 'Separate state per key', 'Algorithms stay simple: each one counts for a single client'],
        ['Time passed in as `nowMs`; clock injected into `RateLimiter`', '[Dependency injection](lesson:dependency-inversion), [testability](lesson:designing-for-testability)', 'Tests run in microseconds with exact times; no sleeping'],
        ['A lock per client, not one global lock', 'Fine-grained locking', 'Clients never wait for each other'],
        ['Rejected requests change nothing', 'No side effects on refusal', 'A refused call has no side effects, so retries cannot make things worse'],
      ],
    },
    {
      kind: 'table',
      caption: 'The four algorithms compared, per client.',
      columns: ['Algorithm', 'State kept', 'Bursts', 'Accuracy'],
      rows: [
        ['Token bucket', 'Two numbers', 'Up to `capacity` at once, then the refill rate', 'Exact for "average rate with limited bursts"'],
        ['Fixed window', 'Two numbers', 'Up to twice the limit across a boundary', 'Exact per window, loose across windows'],
        ['Sliding log', 'One timestamp per accepted request', 'Never more than the limit in any window', 'Exact; memory grows with the limit'],
        ['Sliding window counter', 'Three numbers', 'Close to the limit', 'An estimate; assumes even spacing'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'In libraries and standards',
      text: 'Google’s Guava library has a `RateLimiter` class. Its documentation says it "distributes permits at a configurable rate". `acquire()` "blocks if necessary until a permit is available", while `tryAcquire()` takes a permit only "if it can be acquired immediately without delay". It is "safe for concurrent use". It throttles one stream of work, such as your own calls to another service, rather than keeping a limit per client. The class is marked `@Beta`.\n\nThe status code comes from [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585), which says 429 "indicates that the user has sent too many requests in a given amount of time". It adds that the response "MAY include a Retry-After header", and that the standard "does not define how the origin server identifies the user, nor how it counts requests". That part is your design.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'list',
      items: [
        '**Check-then-act.** "Is there room? Then record it" must happen as one step for each client, or two threads can both take the last place. The per-client `synchronized` block makes it one step.',
        '**Creating the limiter twice.** Without `computeIfAbsent`, two threads could each create a limiter for a new client and one would be lost, along with its count.',
        '**Clocks that jump.** Wall-clock time can move backward when a computer corrects its time. The Java docs say `System.nanoTime` "can only be used to measure elapsed time and is not related to any other notion of system or wall-clock time", which is exactly what a limiter needs. The token bucket also ignores negative elapsed time.',
        '**Memory.** The map gains an entry for every client ever seen, and a script working through thousands of phone numbers can fill it. Remove idle limiters, for example with an LRU cache like the one in [Project: LRU Cache](lesson:project-lru-cache), or with a timestamp and a periodic sweep.',
        '**Many servers.** Each server would keep its own map, and a client spread across 10 servers could get up to 10 times the limit. The fix is a shared store, as [Rate limiting](lesson:system-design/rate-limiting) describes. The `Limiter` interface stays; a Redis-backed limiter becomes one more implementation.',
      ],
    },
    {
      kind: 'text',
      text: 'Here’s check-then-act with the per-client lock in place, picking up Priya’s bucket from the first key flow.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two requests for Priya and one for Rohan, at the same moment',
        width: 800,
        height: 380,
        nodes: [lT1, lT2, lT3, lLimiter, lPriya, lRohan],
        edges: [
          { id: 't1-rl', from: 't1', to: 'rl' },
          { id: 't2-rl', from: 't2', to: 'rl' },
          { id: 't3-rl', from: 't3', to: 'rl' },
          { id: 'rl-priya', from: 'rl', to: 'bucket' },
          { id: 'rl-rohan', from: 'rl', to: 'rohan' },
        ],
        steps: [
          {
            title: 'Three requests at the same moment',
            caption: 'Back to 999 ms, but this time the script fires two requests for Priya’s number at once, on threads t1 and t2. At the same moment, t3 asks for an OTP for Rohan. Priya’s bucket has room for one more OTP, not two.',
            focus: ['t1', 't2', 't3', 'rl', 'bucket', 'rohan'],
            nodeState: { bucket: { tone: 'warn', badge: '1.150 tokens' }, rohan: { tone: 'ok', badge: '3 tokens' } },
          },
          {
            title: 'All three call allow',
            caption: 'All three threads call `allow` together. The map hands t1 and t2 the same object, Priya’s bucket, and hands t3 Rohan’s.',
            focus: ['t1', 't2', 't3', 'rl'],
            activeEdges: ['t1-rl', 't2-rl', 't3-rl'],
            packets: [
              { path: ['t1', 'rl'], label: 'allow(priya)' },
              { path: ['t2', 'rl'], label: 'allow(priya)' },
              { path: ['t3', 'rl'], label: 'allow(rohan)' },
            ],
          },
          {
            title: 't1 gets Priya’s lock first',
            caption: 't1 reaches `synchronized (limiter)` first, so it holds the lock on Priya’s bucket and calls `tryAcquire(999)`. t2 asked for the same lock, so it has to wait.',
            focus: ['t1', 't2', 'rl', 'bucket'],
            activeEdges: ['rl-priya'],
            nodeState: { t1: { tone: 'ok', badge: 'holds lock' }, t2: { tone: 'warn', badge: 'waits for lock' } },
            packets: [{ path: ['rl', 'bucket'], label: 'tryAcquire(999)' }],
          },
          {
            title: 'Rohan doesn’t wait',
            caption: 't3 locks Rohan’s bucket, a different object, so it goes straight in while t2 is still waiting. His bucket takes a token, and his OTP goes out.',
            focus: ['t2', 't3', 'rl', 'rohan'],
            activeEdges: ['rl-rohan', 't3-rl'],
            nodeState: { t2: { tone: 'warn', badge: 'waits for lock' }, t3: { tone: 'ok', badge: 'own lock' }, rohan: { tone: 'ok', badge: '2 tokens left' } },
            packets: [
              { path: ['rl', 'rohan'], label: 'tryAcquire(999)' },
              { path: ['rohan', 'rl'], label: 'true', tone: 'response', delay: 1 },
              { path: ['rl', 't3'], label: 'true', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 't1 takes the last whole token',
            caption: 'Priya’s bucket refills to 1.297, takes one whole token and says yes. t1 returns `true` and lets go of the lock.',
            focus: ['t1', 't2', 'rl', 'bucket'],
            activeEdges: ['rl-priya', 't1-rl'],
            nodeState: { t1: { tone: 'ok', badge: 'allowed' }, t2: { tone: 'warn', badge: 'waits for lock' }, bucket: { tone: 'warn', badge: '0.297 tokens' } },
            packets: [
              { path: ['bucket', 'rl'], label: 'true', tone: 'response' },
              { path: ['rl', 't1'], label: 'true', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'priya: TokenBucket (t1)', content: '999 ms: 1.150 + 49 x 3/1000 = 1.297 -> take 1 -> 0.297', language: 'text' }],
          },
          {
            title: 't2 goes in',
            caption: 'Now t2 gets the lock. It reads the clock, still 999 ms, and calls `tryAcquire(999)` on the same bucket.',
            focus: ['t2', 'rl', 'bucket'],
            activeEdges: ['rl-priya'],
            nodeState: { t2: { tone: 'ok', badge: 'holds lock' }, bucket: { tone: 'warn', badge: '0.297 tokens' } },
            packets: [{ path: ['rl', 'bucket'], label: 'tryAcquire(999)' }],
          },
          {
            title: 'Refused',
            caption: 'No time has passed since t1’s refill, so nothing is added. 0.297 is less than one whole token, so the bucket says no, and t2’s filter answers `429`.',
            focus: ['t2', 'rl', 'bucket'],
            activeEdges: ['rl-priya', 't2-rl'],
            nodeState: { t2: { tone: 'error', badge: '429' }, bucket: { tone: 'error', badge: 'empty' } },
            packets: [
              { path: ['bucket', 'rl'], label: 'false', tone: 'error' },
              { path: ['rl', 't2'], label: 'false', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'priya: TokenBucket (t2)', content: '999 ms: elapsed 0 -> refill 0\n0.297 < 1 -> refuse, change nothing', language: 'text' }],
          },
          {
            title: 'One OTP, not two',
            caption: 'The lock made “is there a token? then take it” one step for Priya’s bucket, so exactly one of her two requests got through, and Rohan never waited. Without it, t1 and t2 could both see 1.297 tokens and both send an OTP.',
            focus: ['t1', 't2', 't3', 'rl', 'bucket', 'rohan'],
            nodeState: { t1: { tone: 'ok', badge: '200' }, t2: { tone: 'error', badge: '429' }, t3: { tone: 'ok', badge: '200' } },
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why lock each client’s limiter separately instead of making `allow` a `synchronized` method?',
      answer: 'A `synchronized` method would lock the whole `RateLimiter`, so every request in the system would wait for every other one, even though different clients share no state. The rate limiter sits in front of every API call, so that single lock would become the bottleneck of the entire service. Locking only the client’s own limiter protects exactly the data that two threads could corrupt, and lets requests from different clients run in parallel. The map itself is a `ConcurrentHashMap`, which is safe for concurrent use without an outer lock.',
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**Retry-After.** Change `tryAcquire` to return a small `Decision` record with `allowed` and `retryAfterMs`. Each algorithm knows its own answer: the token bucket divides the missing fraction of a token by the refill rate, and the fixed window returns the time until the next window.',
        '**Limits per plan.** Pass the client key to the factory, `create(clientId, nowMs)`, so free clients get a small bucket and paying clients a large one. Nothing else changes.',
        '**Several limits at once.** “1 OTP per 30 seconds and 5 per hour” is a `Limiter` that holds two limiters and allows a request only if both do. It needs a way to check a limiter without recording, so that a refusal by one leaves the other unchanged.',
        '**A request pipeline.** In a web framework, the limiter becomes one handler in a chain, after authentication and before validation: the [Chain of responsibility](lesson:chain-of-responsibility) pattern.',
      ],
    },
  ],
  takeaways: [
    'Separate one client’s counting (a `Limiter` per algorithm) from tracking all clients (a `RateLimiter` with a map from key to limiter).',
    'Put the algorithms behind one interface and choose them with a factory: token bucket, fixed window, sliding log and sliding window counter.',
    'Pass time in as a parameter and inject the clock, so every algorithm can be tested with exact times and no sleeping.',
    'Fixed windows can allow twice the limit across a boundary. Sliding windows fix that; the token bucket limits the average rate and allows bursts up to its capacity.',
    'Make "check and record" one step per client with a per-client lock, create each client’s limiter once, and use a clock that never jumps.',
  ],
  explainIt:
    'A rate limiter stops one client, say one phone number asking for OTPs, from taking more than its share. I separate the algorithm from the bookkeeping. A `Limiter` interface with `tryAcquire(nowMs)` holds one client’s state, with implementations for token bucket, fixed window, sliding log and sliding window counter. A `RateLimiter` keeps a concurrent map from client key to limiter, creates missing ones through a factory, and reads time from an injected clock. Time is a parameter, so tests are exact and never sleep. For thread safety, `computeIfAbsent` creates each client’s limiter once, and a lock on that limiter makes check-and-record atomic without making clients wait for each other. Fixed windows can allow double the limit at a boundary, and across several servers the state must move to a shared store.',
  references: [
    {
      title: 'RFC 6585: Additional HTTP Status Codes',
      url: 'https://www.rfc-editor.org/rfc/rfc6585',
      source: 'IETF',
      note: 'Defines `429 Too Many Requests` and its optional `Retry-After` header. Short.',
    },
    {
      title: 'RateLimiter (Guava)',
      url: 'https://guava.dev/releases/snapshot-jre/api/docs/com/google/common/util/concurrent/RateLimiter.html',
      source: 'Guava API documentation',
      note: 'A widely used Java rate limiter: blocking `acquire` versus non-blocking `tryAcquire`.',
    },
    {
      title: 'Clock (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/Clock.html',
      source: 'Oracle Java API documentation',
      note: 'Why the JDK recommends passing a clock into code that needs the time, and how a fixed clock helps tests.',
    },
  ],
});
