import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// The nine stages, laid out as a "snake": 1–3 left to right, 4–6 right to left, 7–9 left to right.
const ROW1 = 50;
const ROW2 = 160;
const ROW3 = 270;
const COL1 = 150;
const COL2 = 400;
const COL3 = 650;
const W = 146;

const stages: DiagramNode[] = [
  {
    id: 's1',
    label: '1. Functional',
    sublabel: 'what it does',
    kind: 'user',
    x: COL1,
    y: ROW1,
    w: W,
    info: '**Functional requirements**: the features. Who uses the system, what they do with it, and what is explicitly out of scope.',
  },
  {
    id: 's2',
    label: '2. Qualities',
    sublabel: 'scale, latency',
    kind: 'monitor',
    x: COL2,
    y: ROW1,
    w: W,
    hidden: true,
    info: '**Non-functional requirements**: scale, latency, availability, consistency, durability, cost and security, written as numbers or clear rules.',
  },
  {
    id: 's3',
    label: '3. Estimates',
    sublabel: 'QPS, storage',
    kind: 'clock',
    x: COL3,
    y: ROW1,
    w: W,
    hidden: true,
    info: '**Back-of-the-envelope estimates**: requests per second (average and peak), storage growth and bandwidth, each ending in a conclusion.',
  },
  {
    id: 's4',
    label: '4. API',
    sublabel: 'endpoints',
    kind: 'gateway',
    x: COL3,
    y: ROW2,
    w: W,
    hidden: true,
    info: 'The **API**: the 3–5 most important operations with their inputs, outputs and status codes. It is the contract the rest of the design must honor.',
  },
  {
    id: 's5',
    label: '5. Data model',
    sublabel: 'schema, store',
    kind: 'database',
    x: COL2,
    y: ROW2,
    w: W,
    hidden: true,
    info: 'The **data model**: entities, keys and access patterns, and then the storage that fits them (relational, key-value, object storage, search index).',
  },
  {
    id: 's6',
    label: '6. High level',
    sublabel: 'boxes + arrows',
    kind: 'server',
    x: COL1,
    y: ROW2,
    w: W,
    hidden: true,
    info: 'The **high-level architecture**: start with the simplest design that works, then add each component only when a requirement demands it.',
  },
  {
    id: 's7',
    label: '7. Deep dives',
    sublabel: 'hardest parts',
    kind: 'search',
    x: COL1,
    y: ROW3,
    w: W,
    hidden: true,
    info: '**Deep dives**: go into detail on the one or two parts that are hardest for this particular product.',
  },
  {
    id: 's8',
    label: '8. Trade-offs',
    sublabel: 'and failures',
    kind: 'generic',
    x: COL2,
    y: ROW3,
    w: W,
    hidden: true,
    info: '**Bottlenecks, failure modes and trade-offs**: what breaks when a component is slow, down or overloaded, and what each choice costs.',
  },
  {
    id: 's9',
    label: '9. Summary',
    sublabel: 'recap + next',
    kind: 'file',
    x: COL3,
    y: ROW3,
    w: W,
    hidden: true,
    info: '**Summary**: the main flows, the key decisions and their reasons, and what you would improve with more time.',
  },
];

const stageEdges: DiagramEdge[] = [
  { id: 'e12', from: 's1', to: 's2' },
  { id: 'e23', from: 's2', to: 's3' },
  { id: 'e34', from: 's3', to: 's4' },
  { id: 'e45', from: 's4', to: 's5' },
  { id: 'e56', from: 's5', to: 's6' },
  { id: 'e67', from: 's6', to: 's7' },
  { id: 'e78', from: 's7', to: 's8' },
  { id: 'e89', from: 's8', to: 's9' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'You have now met every building block in this course: load balancers, caches, queues, replication, sharding, consensus and more. Knowing the parts is not the same as designing a system. Faced with an open prompt like "design a pastebin" or "design a deployment platform", most people start drawing boxes straight away and end up with a diagram that answers questions nobody asked.\n\nThis lesson gives you a repeatable method in nine steps. Every project that follows in this module uses the same steps in the same order, so by the end of the module you will have practiced it seven times.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'An architect designing a house first asks how many people will live in it, what the budget is and what the climate is like. Only then does a floor plan appear, and the roof tiles are chosen last. System design works the same way: requirements shape the structure, and details come once the structure is right.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Functional requirement', meaning: 'Something the system must **do**: "users can paste text and get a link".' },
        {
          term: 'Non-functional requirement',
          meaning: 'A quality the system must **have**, also called a quality attribute: scale, latency, availability, consistency, durability, cost, security.',
        },
        { term: 'Back-of-the-envelope estimate', meaning: 'A quick, rounded calculation of load and storage, done to find out which problems are real.' },
        { term: 'Deep dive', meaning: 'A detailed look at one hard part of the design: the mechanism, the math and the edge cases.' },
        { term: 'Failure mode', meaning: 'A specific way a component can fail (slow, down, overloaded, returning wrong data) and what that does to the system.' },
        { term: 'Trade-off', meaning: 'A choice that gains one property by giving up another, such as lower latency in exchange for possibly stale data.' },
      ],
    },
    { kind: 'heading', text: 'The nine steps' },
    {
      kind: 'text',
      text: 'Step through the method below. Each step adds one stage. Under each one you can see what you would actually write down at that stage for a small example: a **Pastebin-like service**, where people paste text and get a short link to share it. Click any box to read what that stage is for.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A framework for any design',
        width: 800,
        height: 320,
        nodes: stages,
        edges: stageEdges,
        steps: [
          {
            title: 'Clarify what the system must do',
            caption:
              'Start with the features. Ask who the users are and what they need, list the core features, and say out loud what is **out of scope**. Writing the scope down stops the discussion drifting toward features nobody asked for.',
            focus: ['s1'],
            nodeState: { s1: { tone: 'busy', badge: 'min 0–3' } },
            inspect: [
              {
                label: 'Written down: features',
                content: lines(
                  'Prompt: "Design a Pastebin-like service."',
                  '',
                  'In scope',
                  '  - Paste text (up to 1 MB), get a short link',
                  '  - Anyone with the link can read the paste',
                  '  - Optional expiry: 1 hour to 1 year',
                  '',
                  'Out of scope (said out loud)',
                  '  - Accounts, editing, syntax highlighting',
                  '  - Searching across pastes',
                ),
              },
            ],
          },
          {
            title: 'Pin down the qualities',
            caption:
              'Next come the **non-functional requirements**: the qualities the system must have. Turn each one into a number or a clear rule. "p99 under 200 ms" means 99 of every 100 reads finish within 200 ms ([percentiles](lesson:latency-and-throughput)). These drive the architecture more than the features do: the same features at 100× the scale need a different design.',
            show: ['s2'],
            focus: ['s2'],
            activeEdges: ['e12'],
            nodeState: { s2: { tone: 'busy', badge: 'min 3–5' } },
            inspect: [
              {
                label: 'Written down: qualities',
                content: lines(
                  'Scale         10M new pastes/month, 10 reads per write',
                  'Latency       reads p99 under 200 ms',
                  'Availability  reads 99.9%; creating may briefly fail',
                  'Consistency   creator can open the link immediately',
                  'Durability    never lose a paste before it expires',
                  'Cost          most pastes are rarely read: store cheaply',
                  'Security      unguessable links, limits on abuse',
                ),
              },
            ],
          },
          {
            title: 'Estimate the load',
            caption:
              'Use the numbers from step 2 to estimate requests per second (QPS), storage and bandwidth, as in [back-of-the-envelope estimation](lesson:back-of-the-envelope). Round aggressively, and finish every estimate with a conclusion. Here the conclusion is that traffic is tiny but storage grows steadily.',
            show: ['s3'],
            focus: ['s3'],
            activeEdges: ['e23'],
            nodeState: { s3: { tone: 'busy', badge: 'min 5–10' } },
            inspect: [
              {
                label: 'Written down: estimates',
                content: lines(
                  'Writes  10M ÷ (30 × 86,400 s) ≈ 4 per second',
                  'Reads   10 × 4 = 40 per second, peak (3×) ≈ 120',
                  'Size    assume 10 KB per paste on average',
                  'Growth  10M × 10 KB = 100 GB per month',
                  '5 years 100 GB × 12 × 5 = 6 TB (before replicas)',
                  '',
                  'Conclusions',
                  '  - Load is small: a few app servers, one DB',
                  '  - Storage grows: paste text suits object storage',
                ),
              },
            ],
          },
          {
            title: 'Write the API',
            caption:
              'Write the few endpoints that matter, with inputs, outputs and status codes. The API is the contract: it forces you to decide exactly what the system does before deciding how it does it.',
            show: ['s4'],
            focus: ['s4'],
            activeEdges: ['e34'],
            nodeState: { s4: { tone: 'busy', badge: 'min 10–13' } },
            inspect: [
              {
                label: 'Written down: API',
                content: lines(
                  'POST /pastes',
                  '  { "content": "...", "expiresIn": "7d" }',
                  '→ 201 Created',
                  '  { "id": "aZ3kQ9x",',
                  '    "url": "https://paste.example/aZ3kQ9x" }',
                  '',
                  'GET /pastes/aZ3kQ9x',
                  '→ 200 OK  { "content": "...", "expiresAt": "..." }',
                  '→ 404 Not Found if it never existed or has expired',
                ),
              },
            ],
          },
          {
            title: 'Design the data model',
            caption:
              'Design the data from the access patterns. Pastes are always fetched by id and never searched, so a simple key lookup is enough. Choose the storage last, and say why you chose it.',
            show: ['s5'],
            focus: ['s5'],
            activeEdges: ['e45'],
            nodeState: { s5: { tone: 'busy', badge: 'min 13–15' } },
            inspect: [
              {
                label: 'Written down: data model',
                content: lines(
                  'pastes (metadata, one row per paste)',
                  '  id          CHAR(7) PRIMARY KEY',
                  '  blob_key    TEXT       -- where the text lives',
                  '  size_bytes  INT',
                  '  created_at  TIMESTAMP',
                  '  expires_at  TIMESTAMP  -- indexed, for cleanup',
                  '',
                  'Object storage: pastes/aZ3kQ9x → the raw text',
                  '',
                  'Why split: small rows keep the DB lean; bulk text',
                  'is cheaper in object storage. (At 10 KB average,',
                  'keeping text in the DB also works. Say so.)',
                ),
              },
            ],
          },
          {
            title: 'Sketch the architecture',
            caption:
              'Draw the simplest architecture that meets the requirements, then add components only when a requirement asks for one. Walk one write and one read through the boxes to check nothing is missing.',
            show: ['s6'],
            focus: ['s6'],
            activeEdges: ['e56'],
            nodeState: { s6: { tone: 'busy', badge: 'min 15–25' } },
            inspect: [
              {
                label: 'Written down: architecture',
                content: lines(
                  'Client → load balancer → app servers (stateless)',
                  'App servers → metadata DB (lookup by id)',
                  'App servers → object storage (paste text)',
                  'Cache in front of reads (popular pastes)',
                  'Cleanup job deletes expired pastes',
                  '',
                  'Write: validate → new id → store text → insert row',
                  'Read:  cache → DB row → fetch text → respond',
                ),
              },
            ],
          },
          {
            title: 'Go deep on the hard parts',
            caption:
              'Pick the one or two hardest parts and go deep. For a pastebin, those are generating unguessable ids and expiring millions of pastes cheaply. Show the mechanism and the math, not just a name. For example, an id of 7 **base62** characters has 62^7 possible values. Base62 uses the 62 symbols 0–9, a–z and A–Z.',
            show: ['s7'],
            focus: ['s7'],
            activeEdges: ['e67'],
            nodeState: { s7: { tone: 'busy', badge: 'min 25–38' } },
            inspect: [
              {
                label: 'Written down: deep dives',
                content: lines(
                  '1. Id generation',
                  '   7 random base62 chars: 62^7 ≈ 3.5 trillion ids',
                  '   insert only if the id is free; on the rare',
                  '   collision, pick a new id and retry',
                  '',
                  '2. Expiry at scale',
                  '   reads check expires_at, so expiry is exact',
                  '   a background job deletes expired pastes in',
                  '   batches, off the request path',
                ),
              },
            ],
          },
          {
            title: 'Attack your own design',
            caption:
              'For each component ask what happens if it is slow, down, or hit by 10× the traffic. The fixes come from earlier lessons: [replication](lesson:database-replication), a [CDN](lesson:content-delivery-networks) for viral pastes, and [rate limiting](lesson:rate-limiting) for abuse. Then state the trade-offs you made and what each one costs.',
            show: ['s8'],
            focus: ['s8'],
            activeEdges: ['e78'],
            nodeState: { s8: { tone: 'busy', badge: 'min 38–43' } },
            inspect: [
              {
                label: 'Written down: risks',
                content: lines(
                  'Cache down       reads fall back to the DB (40/s: fine)',
                  'DB primary down  promote a replica; writes pause',
                  'Viral paste      cache and CDN absorb the spike',
                  'Spam / malware   rate limit creation per IP and key',
                  '',
                  'Trade-off  random ids need a uniqueness check;',
                  '           counter ids avoid it but are guessable',
                ),
              },
            ],
          },
          {
            title: 'Summarize',
            caption:
              'Finish with a short summary: the main flow, the key decisions and why you made them, and what you would do next with more time. This is the part people remember.',
            show: ['s9'],
            focus: ['s9'],
            activeEdges: ['e89'],
            nodeState: { s9: { tone: 'busy', badge: 'min 43–45' } },
            inspect: [
              {
                label: 'Said out loud: summary',
                content: lines(
                  '"Pastes are written rarely and read ten times more.',
                  'Stateless app servers behind a load balancer keep',
                  'metadata in a database and the text in object',
                  'storage, with a cache for popular pastes. Ids are',
                  'random base62, and expiry is checked on every read',
                  'and cleaned up in batches. With more time I would',
                  'add a CDN for viral pastes and per-user quotas."',
                ),
              },
            ],
          },
          {
            title: 'A loop, not a waterfall',
            caption:
              'In practice you move back and forth. A deep dive can expose a missing requirement, and an estimate can change your storage choice. When that happens, go back, update what you wrote, and say so out loud.',
            nodeState: { s1: { tone: 'ok' }, s5: { tone: 'ok' }, s9: { tone: 'ok' } },
          },
        ],
      },
    },
    { kind: 'heading', text: 'Steps 1 and 2: requirements before boxes' },
    {
      kind: 'text',
      text: 'Requirements decide everything that follows, so spend the first few minutes on them even when it feels slow. For the functional requirements, ask who the users are, what they do, and what is out of scope. Then pin down the non-functional requirements. These are what separate a toy from a real design: a pastebin for a team of ten and one for ten million users need completely different architectures, even though the features are identical.',
    },
    {
      kind: 'table',
      caption: 'The seven qualities to ask about, with the pastebin answers from the diagram.',
      columns: ['Quality', 'Question to ask', 'Pastebin example'],
      rows: [
        ['Scale', 'How many users, requests and bytes? Is it read-heavy or write-heavy?', '10M pastes a month, 10 reads per write'],
        ['Latency', 'How fast must the main operations be, and at which percentile? ([percentiles](lesson:latency-and-throughput))', 'Reads p99 under 200 ms'],
        ['Availability', 'What uptime is needed? Which features may degrade first? ([availability](lesson:availability-and-redundancy))', 'Reads 99.9%; creating may briefly fail'],
        ['Consistency', 'After a write, must every reader see it immediately? ([consistency models](lesson:consistency-models))', 'The creator can open the link right away'],
        ['Durability', 'Can any data ever be lost?', 'No paste is lost before it expires'],
        ['Cost', 'Is there a budget? Which part of the data is rarely used?', 'Most pastes are rarely read: store them cheaply'],
        ['Security', 'Who may read or change what? What abuse is likely? ([auth](lesson:authentication-and-authorization))', 'Unguessable links, limits on spam and malware'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Turn vague words into numbers',
      text: '"Fast" becomes "p99 under 200 ms". "Highly available" becomes "99.9%", which allows about 43 minutes of downtime in a 30-day month (0.1% of 43,200 minutes). Numbers let you check every later decision against something concrete.',
    },
    { kind: 'heading', text: 'Step 3: estimates that change decisions' },
    {
      kind: 'text',
      text: 'Estimates are not a math test. Their job is to show which problems are real. Work out requests per second (average and peak), storage growth and bandwidth, using the method from [back-of-the-envelope estimation](lesson:back-of-the-envelope), and then say what each number means for the design.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Conversions worth knowing by heart. All are rounded.',
      code: `Seconds per day        86,400  (≈ 10^5 for quick math)
1M requests per day    ≈ 12 per second
100M requests per day  ≈ 1,200 per second
Peak traffic           2–3× the average is a common assumption
Storage per year       items per day × bytes per item × 365
Replication            3 copies is a common default`,
    },
    {
      kind: 'text',
      text: 'Every estimate should end in a conclusion. For example: "4 writes per second fits easily on one database". Or: "6 TB over five years belongs in object storage, not on one disk". Or: "120 reads per second does not need a cache for load, though a cache would still cut latency". If a number does not change or confirm a decision, you did not need to compute it.\n\nTry it below. Change the daily users, actions per user, read-to-write ratio and object size, and watch which inputs move the results the most.',
    },
    { kind: 'lab', lab: 'estimation' },
    { kind: 'heading', text: 'Steps 4 and 5: API and data model' },
    {
      kind: 'text',
      text: 'The API is the contract between clients and your system. Write the three to five most important endpoints with inputs, outputs and status codes ([APIs](lesson:apis-rest-graphql-grpc)). This forces you to decide what the system actually does.\n\nThen design the data model from the access patterns the API needs: what is looked up by which key, what must change together, and how much of it there is. Pick the storage only after that, using the reasoning from [choosing a database](lesson:choosing-a-database): a relational database when you need transactions and flexible queries, a key-value store for simple lookups at very high scale, [object storage](lesson:object-storage) for large blobs, and a [search index](lesson:search-and-inverted-indexes) for full-text search.',
    },
    { kind: 'heading', text: 'Step 6: build the architecture up gradually' },
    {
      kind: 'text',
      text: 'Start with the smallest design that meets the functional requirements: often a client, one app server and one database ([starting simple](lesson:single-server-setup)). Then add components one at a time. For each one, name the requirement that demands it. For example: "a [load balancer](lesson:load-balancers) and more app servers because of peak traffic and availability", "a [cache](lesson:caching-fundamentals) because reads outnumber writes ten to one", "a [queue](lesson:message-queues) because sending email must not slow down the request". If you cannot justify a box with a requirement, remove it.\n\nOnce the diagram exists, walk one write and one read through it from start to finish. Narrating a request box by box is the fastest way to find a missing piece.',
    },
    { kind: 'heading', text: 'Steps 7 and 8: deep dives and failure modes' },
    {
      kind: 'text',
      text: 'A good design discussion goes deep on one or two parts rather than shallow on ten. Pick the parts that are hardest *for this product*: code generation and hot keys for a URL shortener, concurrent editing for a collaborative editor, build isolation for a deployment platform. If someone else is leading the discussion, ask which part they would like to explore.\n\nThen attack your own design. For each component ask: what happens if it is slow, if it fails, or if traffic grows ten times? Look for single points of failure, hot spots, and requests that depend on something that might be down. The fixes usually come from earlier lessons: [replication](lesson:database-replication), [timeouts and retries](lesson:timeouts-retries-and-backoff), [circuit breakers](lesson:circuit-breakers-and-bulkheads), [rate limiting](lesson:rate-limiting) and [sharding](lesson:sharding).',
    },
    {
      kind: 'think',
      question: 'Your design has a single database primary. Someone asks what happens when it fails. What should a strong answer cover?',
      answer:
        'Three things: detection, recovery and impact. **Detection**: health checks notice the primary has stopped responding. **Recovery**: a replica is promoted to primary, either automatically by a failover system that uses [consensus](lesson:consensus-and-leader-election) to agree on the new leader, or by an operator, and clients reconnect to it. **Impact**: writes fail during the failover window (typically seconds to a minute), and with asynchronous replication the last few writes that had not yet reached the replica can be lost. Then say what you would change if that impact is unacceptable, for example synchronous replication to one replica, at the cost of higher write latency.',
    },
    { kind: 'heading', text: 'Communicating trade-offs' },
    {
      kind: 'text',
      text: 'Every choice in system design gives something up. The people you are designing with are rarely looking for one "right" answer. They want to see that you know what each option costs and that you chose based on the requirements you wrote down. One sentence pattern covers most cases:',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'A trade-off in one sentence',
      text: '"I chose **X** over **Y** because of **[requirement]**. The cost is **[downside]**, which is acceptable here because **[reason]**. If **[condition]** changed, I would switch to Y."',
    },
    {
      kind: 'table',
      caption: 'Trade-offs that come up in almost every design.',
      columns: ['Decision', 'Option A', 'Option B', 'Decide based on'],
      rows: [
        [
          'During a network partition',
          'Refuse some requests to stay consistent',
          'Keep answering, possibly with stale data',
          'Whether stale data causes harm ([CAP and PACELC](lesson:cap-theorem-and-pacelc))',
        ],
        [
          'Synchronous or asynchronous work',
          'Simple; the result is known immediately',
          'Faster responses and absorbs spikes, but results arrive later and need retries',
          'Whether the user needs the result right now',
        ],
        ['SQL or NoSQL', 'Transactions, joins, flexible queries', 'Simpler horizontal scaling for key-based access', 'Access patterns and scale ([SQL vs NoSQL](lesson:databases-sql-vs-nosql))'],
        ['Add a cache', 'Lower latency and database load', 'Stale data and invalidation work', 'Read-to-write ratio and how fresh data must be'],
        ['Precompute or compute on read', 'Fast reads; more storage and write work', 'Cheap writes; slower reads', 'Which side is hotter and which must be fast'],
      ],
    },
    { kind: 'heading', text: 'Common mistakes' },
    {
      kind: 'list',
      items: [
        '**Jumping to components before requirements.** Drawing a message broker in the first minute shows design by habit. Ask first, draw second.',
        '**Skipping the numbers**, or computing them and never using them. An estimate that does not change a decision is wasted time.',
        '**Over-engineering.** Microservices, active-active regions and five kinds of database for a system that serves 50 requests per second. Start simple and add complexity only when a requirement forces it ([monoliths and microservices](lesson:monoliths-and-microservices)).',
        '**Ignoring failure modes.** A design that only works when every component is healthy is not finished.',
        '**Hand-waving the hard part.** "We will use a CRDT" or "we will shard it" without explaining how, or without naming the shard key.',
        '**Going silent.** Thinking out loud lets others follow your reasoning and correct a wrong assumption early.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'How small a large site can be',
      text: 'In February 2016, Stack Overflow’s Nick Craver [wrote](https://nickcraver.com/blog/2016/02/17/stack-overflow-the-architecture-2016-edition/) that on February 9, 2016, the site’s load balancers received about 209 million HTTP requests. The hardware behind them included 11 web servers (9 "primary" ones plus 2 "dev/meta" ones used for staging) and 4 SQL Server machines. Before you add more boxes, check that your numbers need them.',
    },
    { kind: 'heading', text: 'A plan for a 45-minute design discussion' },
    {
      kind: 'table',
      caption: 'A time box that leaves most of the time for the parts that matter. Adjust it to the discussion, but keep an eye on the clock.',
      columns: ['Minutes', 'Stage', 'What you have at the end'],
      rows: [
        ['0–3', '1. Functional requirements', 'A short in-scope / out-of-scope list'],
        ['3–5', '2. Non-functional requirements', 'Numbers for scale, latency, availability; consistency and durability rules'],
        ['5–10', '3. Estimates', 'Peak QPS, storage, bandwidth, each with a one-line conclusion'],
        ['10–13', '4. API', '3–5 endpoints with inputs, outputs and status codes'],
        ['13–15', '5. Data model', 'Main entities, keys and the storage choice with a reason'],
        ['15–25', '6. High-level architecture', 'A diagram, with one write and one read walked through it'],
        ['25–38', '7. Deep dives', 'One or two hard parts explained in detail'],
        ['38–43', '8. Bottlenecks, failures, trade-offs', 'What breaks, how you mitigate it, what each choice costs'],
        ['43–45', '9. Summary', 'A one-minute recap and next steps'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Write as you go. A short list of requirements and numbers in the corner of the whiteboard or document lets everyone check later decisions against them. When a decision depends on a requirement, point at it.',
    },
    {
      kind: 'think',
      question: 'Halfway through, you realize your estimate was off by 100×: the system takes 4,000 writes per second, not 40. What do you do?',
      answer:
        'Say so straight away, correct the number, and revisit the decisions that depended on it. At 4,000 writes per second a single well-tuned relational database may still cope, but you would now discuss batching writes, a write-optimized store, or [sharding](lesson:sharding) by key, and check whether the cache and replication plans still hold. Correcting yourself openly demonstrates exactly the judgment a design discussion is meant to test. Hoping nobody notices is far worse.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'The next lesson applies the method end to end on the classic warm-up, a [URL shortener](lesson:design-url-shortener). Then come larger products: a [collaborative workspace](lesson:design-collaborative-workspace), a [deployment platform](lesson:design-deployment-platform) and more.',
    },
  ],
  takeaways: [
    'Use the same nine steps every time: features, qualities, estimates, API, data model, architecture, deep dives, failures and trade-offs, summary.',
    'Non-functional requirements (scale, latency, availability, consistency, durability, cost, security) shape the architecture far more than the features do.',
    'Every estimate should end in a conclusion that changes or confirms a design decision.',
    'Start with the simplest design and justify every added component with a requirement.',
    'Go deep on the one or two hardest parts, then attack your own design with failure scenarios.',
    'State trade-offs explicitly: what you chose, what it costs, and when you would choose differently.',
  ],
  references: [
    {
      title: 'Service Level Objectives (Site Reliability Engineering, chapter 4)',
      url: 'https://sre.google/sre-book/service-level-objectives/',
      source: 'Google',
      note: 'How Google turns vague qualities into SLIs and SLOs, and why percentiles beat averages. Intermediate.',
    },
    {
      title: 'Stack Overflow: The Architecture - 2016 Edition',
      url: 'https://nickcraver.com/blog/2016/02/17/stack-overflow-the-architecture-2016-edition/',
      source: 'Nick Craver (Stack Overflow)',
      note: 'A real, high-traffic system described box by box, with the numbers behind each choice. Beginner to intermediate.',
    },
  ],
  explainIt:
    'I start by clarifying what the system must do and what is out of scope, then pin down the qualities that matter, such as scale, latency, availability and consistency, as numbers. A quick estimate of requests per second and storage tells me which problems are real. Next I sketch the API and the data model from the access patterns, and build the architecture up from the simplest version, adding each component only when a requirement demands it. I spend most of the remaining time on the hardest part and on what happens when things fail, and I finish by summarizing the design and the trade-offs I made.',
});
