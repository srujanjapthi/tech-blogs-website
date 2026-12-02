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
    info: '**Functional requirements**: the features. Who uses the system, what they do with it, and what’s clearly out of scope.',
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
    info: '**Non-functional requirements**: scale, latency, availability, consistency, durability, cost and security, each written as a number or a clear rule.',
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
    info: '**Back-of-the-envelope estimates**: requests per second (average and peak), storage growth and bandwidth, each one ending in a conclusion.',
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
    info: 'The **API**: the 3–5 most important operations, with their inputs, outputs and status codes. It’s the contract the rest of the design must keep.',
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
    info: 'The **data model**: entities, keys and how the data is read, and only then the storage that fits (relational, key-value, object storage, search index).',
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
    info: 'The **high-level architecture**: the simplest design that works, with each extra component added only when a requirement asks for it.',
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
    info: '**Deep dives**: the one or two parts that are hardest for this particular product, explained in detail.',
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
    info: '**Summary**: the main flows, the key decisions and why you made them, and what you’d improve with more time.',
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
  // Drawn only in the last steps: going back from a deep dive to the requirements.
  { id: 'e71', from: 's7', to: 's1', dashed: true, curve: -200, hidden: true },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Kabir has 45 minutes, a whiteboard and a four-word prompt: "Design a pastebin service." A pastebin is a site where you paste some text and get a short link to share it. Kabir has read about every building block there is, so he starts drawing straight away. A load balancer. Three app servers. A cache. A message queue, just in case.\n\nTen minutes in, the person across the table asks a simple question: "How many pastes a day are we expecting?" Kabir doesn’t know. He never asked. His diagram answers questions nobody asked, and skips the ones that matter.\n\nYou’ve met the same building blocks in this course: load balancers, caches, queues, replication, sharding, consensus and more. But knowing the parts isn’t the same as designing a system. What Kabir was missing is a method: a fixed order of questions that turns an open prompt into a design you can defend. Here it is, in nine steps. All nine projects after this lesson use it, so by the end of the module it’ll feel automatic.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The architect’s first site visit',
      text: 'Meera’s family wants to build a house on their plot in Mysuru. On the first visit, the architect doesn’t open her laptop. She walks the plot and asks questions. Who will live here? Can the grandparents climb stairs? Does anyone work from home? How many guests come for festivals? What’s the budget? Only when she has the answers does a floor plan appear. The tiles and taps get chosen last.\n\nShe also knows which answers change the building. "Six of us, two of them elderly" means a bedroom on the ground floor. "Twenty guests every Diwali" means a bigger hall and a bigger water tank. A system design works the same way: the answers shape the structure, and the details wait until the structure is right.',
    },
    {
      kind: 'table',
      caption: 'Each question at the site visit has a partner step in a design.',
      columns: ['At the site visit', 'In a system design'],
      rows: [
        ['"Who will live here, and what do you need?"', 'Step 1: what the system must do'],
        ['"Grandparents can’t climb stairs. The road floods every monsoon."', 'Step 2: the qualities it must have'],
        ['"Six people plus festival guests: how big a water tank?"', 'Step 3: estimates'],
        ['A rough floor plan, room by room', 'Step 6: the high-level architecture'],
        ['Working out a staircase for a narrow plot', 'Step 7: a deep dive on the hardest part'],
        ['"What happens in a power cut?" An overhead tank, so the taps still run', 'Step 8: failure modes and their fixes'],
      ],
    },
    {
      kind: 'text',
      text: '**Ask who will live there before you draw a single wall.**',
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
        { term: 'Failure mode', meaning: 'One specific way a component can fail (slow, down, overloaded, returning wrong data) and what that does to the system.' },
        { term: 'Trade-off', meaning: 'A choice that gains one thing by giving up another, such as lower latency in exchange for possibly stale data.' },
      ],
    },
    { kind: 'heading', text: 'The nine steps' },
    {
      kind: 'text',
      text: 'Here’s Kabir’s second try at the pastebin, one stage at a time, with exactly what he writes down at each stage.',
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
              'This time Kabir puts the marker down and asks first. Who uses it? What do they need? He lists the core features and says out loud what’s **out of scope**. That one line keeps the discussion from drifting into features nobody asked for.',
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
              'Next come the **non-functional requirements**: the qualities the system must have. He turns each one into a number or a clear rule. "p99 under 200 ms" means 99 of every 100 reads finish within 200 ms ([percentiles](lesson:latency-and-throughput)). These shape the design more than the features do: the same features at 100× the scale need a different design.',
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
              'Now the numbers from step 2 become requests per second (QPS), storage and bandwidth, as in [back-of-the-envelope estimation](lesson:back-of-the-envelope). He rounds hard and ends with a conclusion. Here it is: traffic is tiny, but storage grows every month.',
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
              'He writes the few endpoints that matter, with inputs, outputs and status codes. The API is the contract. It makes him decide exactly *what* the system does before deciding *how* it does it.',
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
              'The data model follows from how the data is read. Pastes are always fetched by id and never searched, so a simple key lookup is enough. He picks the storage last, and says why.',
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
              'Only now does he draw boxes: the simplest design that meets the requirements, with every extra box tied to one of them. Then he walks one write and one read through it to check that nothing is missing.',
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
              'He picks the two hardest parts: unguessable ids, and expiring millions of pastes cheaply. He shows the mechanism and the math, not just a name. An id of 7 **base62** characters has 62^7 possible values. Base62 uses the 62 symbols 0–9, a–z and A–Z.',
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
              'For each box he asks: what if it’s slow, down, or hit by 10× the traffic? The fixes come from earlier lessons: [replication](lesson:database-replication), a [CDN](lesson:content-delivery-networks) for viral pastes, and [rate limiting](lesson:rate-limiting) for abuse. Then he names each trade-off and what it costs.',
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
              'He finishes with a short summary: the main flow, the key decisions and why he made them, and what he’d do next with more time. This is the part people remember.',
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
            title: 'A question comes up late',
            caption:
              'Real discussions loop back. During the deep dive on expiry, Kabir notices that nobody said whether a creator can delete a paste early. Instead of guessing, he goes back to step 1 and asks.',
            show: ['e71'],
            focus: ['s7', 's1'],
            activeEdges: ['e71'],
            packets: [{ path: ['s7', 's1'], label: 'delete early?', tone: 'event' }],
            nodeState: { s7: { tone: 'warn', badge: 'gap found' } },
          },
          {
            title: 'A loop, not a waterfall',
            caption:
              'The answer is yes. He adds the feature to his list, a `DELETE` endpoint to the API and one column to the data model. There are no accounts, so a secret token handed back at creation proves who the creator is. An estimate can change a storage choice the same way. **When that happens, go back, fix what you wrote, and say so out loud.**',
            focus: ['s1', 's4', 's5'],
            activeEdges: ['e71'],
            nodeState: {
              s1: { tone: 'ok', badge: 'updated' },
              s4: { tone: 'ok', badge: 'updated' },
              s5: { tone: 'ok', badge: 'updated' },
            },
            inspect: [
              {
                label: 'Updated: features, API, data',
                content: lines(
                  'In scope',
                  '  + The creator can delete a paste early',
                  '',
                  'API',
                  '  POST /pastes → 201 now also returns a deleteToken',
                  '  + DELETE /pastes/aZ3kQ9x   (sends the deleteToken)',
                  '    → 204 No Content; GET then returns 404',
                  '',
                  'Data model',
                  '  + delete_token_hash  TEXT  -- store only a hash',
                ),
              },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Steps 1 and 2: requirements before boxes' },
    {
      kind: 'text',
      text: 'Asking first feels slow. Spend the first few minutes on it anyway, because the requirements decide everything that comes after. For the features, ask who the users are, what they do, and what’s out of scope.\n\nThen pin down the qualities. They’re what separate a toy from a real design. A pastebin for a team of ten and one for ten million users have identical features and completely different architectures. Here are the seven qualities to ask about.',
    },
    {
      kind: 'table',
      caption: 'The seven qualities, with Kabir’s pastebin answers.',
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
      text: '"Fast" becomes "p99 under 200 ms". "Highly available" becomes "99.9%", which allows about 43 minutes of downtime in a 30-day month (0.1% of 43,200 minutes). Once the words are numbers, you can check every later decision against them. **Vague words can’t be checked. Numbers can.**',
    },
    { kind: 'heading', text: 'Step 3: estimates that change decisions' },
    {
      kind: 'text',
      text: 'Estimates aren’t a math test. They’re the wedding caterer’s envelope from [Back-of-the-Envelope Estimation](lesson:back-of-the-envelope): rough numbers, written down fast, that tell you the size of the job. Work out requests per second (average and peak), storage growth and bandwidth. Then say what each number means for the design.',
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
      text: 'Every estimate should end in a conclusion. "4 writes per second fits easily on one database." "6 TB over five years belongs in object storage, not on one disk." "120 reads per second doesn’t need a cache for load, though a cache would still cut latency." If a number doesn’t change or confirm a decision, you didn’t need to compute it.\n\nTry it below. Move the daily active users, writes per user, read:write ratio and average write size, and watch which ones move the results most. One of the things to try: fit a service with at least a million daily users on a single server.',
    },
    { kind: 'lab', lab: 'estimation' },
    { kind: 'heading', text: 'Steps 4 and 5: API and data model' },
    {
      kind: 'text',
      text: 'The API is the contract between clients and your system. Write the three to five most important endpoints, with inputs, outputs and status codes ([APIs](lesson:apis-rest-graphql-grpc)). It forces you to decide what the system actually does.\n\nThen design the data around the questions the API will ask: what’s looked up by which key, what must change together, and how much of it there is. Pick the storage only after that, using the reasoning from [choosing a database](lesson:choosing-a-database). A relational database suits transactions and flexible queries. A key-value store suits simple lookups at very high scale. [Object storage](lesson:object-storage) holds large files, and a [search index](lesson:search-and-inverted-indexes) handles full-text search.\n\n**Decide what the system does before you decide how.**',
    },
    { kind: 'heading', text: 'Step 6: build the architecture up gradually' },
    {
      kind: 'text',
      text: 'Start with the smallest design that meets the features: often a client, one app server and one database ([starting simple](lesson:single-server-setup)). Then add components one at a time, and name the requirement behind each. "A [load balancer](lesson:load-balancers) and more app servers, because of peak traffic and availability." "A [cache](lesson:caching-fundamentals), because reads outnumber writes ten to one." "A [queue](lesson:message-queues), because sending email mustn’t slow down the request."\n\nOnce the diagram exists, walk one write and one read through it, box by box. Telling the story of a request out loud is the fastest way to find a missing piece.\n\n**If you can’t name the requirement behind a box, rub it out.**',
    },
    { kind: 'heading', text: 'Steps 7 and 8: deep dives and failure modes' },
    {
      kind: 'text',
      text: 'A good design discussion goes deep on one or two parts instead of skimming ten. Pick the parts that are hardest *for this product*: code generation and hot keys for a URL shortener, concurrent editing for a collaborative editor, build isolation for a deployment platform. If someone else is leading the discussion, ask which part they’d like to explore.\n\nThen attack your own design. For each component, ask: what if it’s slow, what if it fails, what if traffic grows ten times? Look for single points of failure, hot spots, and requests that depend on something that might be down. The fixes usually come from earlier lessons: [replication](lesson:database-replication), [timeouts and retries](lesson:timeouts-retries-and-backoff), [circuit breakers](lesson:circuit-breakers-and-bulkheads), [rate limiting](lesson:rate-limiting) and [sharding](lesson:sharding).',
    },
    {
      kind: 'think',
      question: 'Your design has a single database primary. Someone asks what happens when it fails. What should a strong answer cover?',
      answer:
        'Three things: detection, recovery and impact. **Detection**: health checks notice the primary has stopped responding. **Recovery**: a replica is promoted to primary and clients reconnect to it. A failover system can do this automatically, using [consensus](lesson:consensus-and-leader-election) to agree on the new leader, or an operator can do it. **Impact**: writes fail during the failover window (typically seconds to a minute). With asynchronous replication, the last few writes that hadn’t reached the replica can be lost. Then say what you’d change if that impact isn’t acceptable: for example, synchronous replication to one replica, at the cost of slower writes.',
    },
    { kind: 'heading', text: 'Communicating trade-offs' },
    {
      kind: 'text',
      text: 'Every choice in system design gives something up. The people you’re designing with are rarely looking for one "right" answer. They want to see that you know what each option costs, and that you chose because of the requirements you wrote down. One sentence covers most cases:',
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
        '**Jumping to components before requirements.** A message broker in the first minute is design by habit, like Kabir’s first try. Ask first, draw second.',
        '**Skipping the numbers**, or working them out and never using them. An estimate that doesn’t change a decision is wasted time.',
        '**Over-engineering.** Microservices, active-active regions and five kinds of database for a system that serves 50 requests per second. Start simple and add complexity only when a requirement forces it ([monoliths and microservices](lesson:monoliths-and-microservices)).',
        '**Ignoring failure modes.** A design that only works when every component is healthy isn’t finished.',
        '**Hand-waving the hard part.** "We’ll use a CRDT" or "we’ll shard it", without explaining how or naming the shard key.',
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
      text: 'Write as you go. A short list of requirements and numbers in the corner of the whiteboard or document lets everyone check later decisions against it. When a decision depends on a requirement, point at it.',
    },
    {
      kind: 'think',
      question: 'Halfway through, you realize your estimate was off by 100×: the system takes 4,000 writes per second, not 40. What do you do?',
      answer:
        'Say so straight away, correct the number, and revisit the decisions that depended on it. At 4,000 writes per second a single well-tuned relational database may still cope. But now you’d discuss batching writes, a write-optimized store, or [sharding](lesson:sharding) by key, and check whether the cache and replication plans still hold. Correcting yourself openly shows exactly the judgment a design discussion is meant to test. Hoping nobody notices is far worse.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'The next lesson runs the method end to end on the classic warm-up, a [URL shortener](lesson:design-url-shortener). Then come bigger products: a [news feed](lesson:design-news-feed), a [chat app](lesson:design-chat-app), a [collaborative workspace](lesson:design-collaborative-workspace), a [deployment platform](lesson:design-deployment-platform) and more.',
    },
  ],
  takeaways: [
    'Use the same nine steps every time: features, qualities, estimates, API, data model, architecture, deep dives, failures and trade-offs, summary.',
    'Ask who will live there before you draw a wall. The qualities (scale, latency, availability, consistency, durability, cost, security) shape the architecture far more than the features do.',
    'Every estimate should end in a conclusion that changes or confirms a design decision.',
    'Start with the simplest design. If you can’t name the requirement behind a box, remove it.',
    'Go deep on the one or two hardest parts, then attack your own design with failure scenarios.',
    'State trade-offs out loud: what you chose, what it costs, and when you’d choose differently.',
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
    'I start by clarifying what the system must do and what’s out of scope. Then I pin down the qualities that matter, such as scale, latency, availability and consistency, as numbers. A quick estimate of requests per second and storage tells me which problems are real. Next I sketch the API and the data model from how the data is read, and build the architecture up from the simplest version, adding each component only when a requirement asks for it. I spend most of the remaining time on the hardest part and on what happens when things fail. I finish by summarizing the design and the trade-offs I made.',
});
