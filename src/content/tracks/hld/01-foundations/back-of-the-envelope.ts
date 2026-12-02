import { defineLesson } from '@/content/types';
import type { DiagramNode, NodeState } from '@/engine/diagram/types';

const nodes: DiagramNode[] = [
  {
    id: 'users',
    label: 'Daily users',
    sublabel: 'assumption',
    kind: 'user',
    x: 90,
    y: 180,
    w: 150,
    info: 'Daily active users (DAU): how many different people use the app on a typical day. Every other number starts from this one, the way the caterer starts from the guest count.',
  },
  {
    id: 'uploads',
    label: 'Uploads/s',
    sublabel: 'the writes',
    kind: 'file',
    x: 290,
    y: 100,
    w: 150,
    hidden: true,
    info: 'New photos arriving per second: the write traffic. Writes drive storage growth and incoming bandwidth.',
  },
  {
    id: 'views',
    label: 'Views/s',
    sublabel: 'the reads',
    kind: 'browser',
    x: 290,
    y: 260,
    w: 150,
    hidden: true,
    info: 'Photos viewed per second: the read traffic. In most consumer apps, reads far outnumber writes.',
  },
  {
    id: 'storage',
    label: 'Storage',
    sublabel: 'per day + year',
    kind: 'storage',
    x: 510,
    y: 50,
    w: 150,
    hidden: true,
    info: 'How much new data arrives each day and year, multiplied by the number of copies kept.',
  },
  {
    id: 'peak',
    label: 'Peak traffic',
    sublabel: '× 3, assumed',
    kind: 'clock',
    x: 510,
    y: 180,
    w: 150,
    hidden: true,
    info: 'Traffic isn’t flat: evenings, weekends and events bring peaks, like the dinner rush at a wedding. Systems must be sized for the peak, not the average.',
  },
  {
    id: 'bandwidth',
    label: 'Bandwidth',
    sublabel: 'in and out',
    kind: 'internet',
    x: 510,
    y: 310,
    w: 150,
    hidden: true,
    info: 'Bytes per second flowing in (uploads) and out (views), converted to bits per second because that’s how network links are sold.',
  },
  {
    id: 'servers',
    label: 'Servers',
    sublabel: 'at peak',
    kind: 'server',
    x: 720,
    y: 180,
    w: 140,
    hidden: true,
    info: 'How many application servers the peak traffic needs, given an assumed capacity per server and some headroom. These are the caterer’s counters.',
  },
];

/** Results stay on the diagram once computed, so each step repeats the earlier badges. */
const results: Record<string, NodeState> = {
  users: { badge: '10M DAU' },
  uploads: { badge: '~23/s' },
  views: { badge: '~5.8K/s' },
  peak: { badge: '~17K/s' },
  storage: { badge: '~4 TB/day' },
  bandwidth: { badge: '~28 Gbps out' },
  servers: { badge: '~30' },
};

function upTo(...ids: string[]): Record<string, NodeState> {
  return Object.fromEntries(ids.map((id) => [id, results[id]!]));
}

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Meera’s cousin is getting married, and the family sits down with the caterer. His first question: "How many guests?" Nobody has the final list. "Around 800," says Meera’s aunt. That’s enough for him. He scribbles on the back of an envelope: 800 guests, about 2 plates each, so 1,600 plates. Add 10% spare and call it 1,800. In five minutes, he knows the size of the job.\n\nSystem design starts the same way. "We expect ten million users" isn’t something you can build for directly. Does that need one database or fifty? A single network link or a CDN? A few servers or hundreds? (A CDN, or content delivery network, is a set of servers around the world that keep copies of your files close to users. See [Content Delivery Networks](lesson:content-delivery-networks).) Before choosing anything, you need rough numbers: requests per second, storage per year, bandwidth, number of machines.\n\n**Back-of-the-envelope estimation** is getting those numbers in a few minutes, with simple arithmetic and clearly stated assumptions. The goal isn’t precision. It’s knowing whether something is in the tens, the thousands or the millions, because that decides the design.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The wedding caterer’s envelope',
      text: 'The caterer never needs the exact guest list. If he’s off by 50 guests, the spare plates cover it. If he plans for 80 and 800 turn up, the evening is ruined.\n\nHe also knows most guests eat in one rush. If 600 of them want dinner in the same hour, and one counter serves about 200 guests an hour, he needs 3 counters. He sets up 4, in case one runs out of rotis.\n\nEstimates work the same way: being within a factor of two or three is usually fine, but being off by a factor of a thousand is not. So round aggressively, write down every assumption, and spend your effort on the numbers that change the design.',
    },
    {
      kind: 'table',
      caption: 'Every line on the caterer’s envelope has a partner in a system estimate.',
      columns: ['The caterer', 'Your estimate'],
      rows: [
        ['"Around 800 guests", not the exact list', 'Daily active users, rounded'],
        ['About 2 plates per guest', 'Actions per user per day'],
        ['600 guests want dinner in the same hour', 'Peak traffic'],
        ['One counter serves about 200 guests an hour', 'What one server can handle'],
        ['3 counters for the rush, 4 to be safe', 'Servers at peak, plus headroom'],
        ['Writing it down, so the family can say "no, 1,200 are coming"', 'Stating your assumptions'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'DAU', meaning: 'Daily active users: the number of different people who use the product on a typical day.' },
        { term: 'QPS', meaning: 'Queries (or requests) per second. "5,000 QPS" means 5,000 requests arrive every second.' },
        { term: 'Peak factor', meaning: 'How much busier the busiest period is than the daily average, such as 3×. It varies by product, so state it as an assumption.' },
        { term: 'Read:write ratio', meaning: 'How many reads happen for each write. A feed app might see hundreds of views per post.' },
        { term: 'Replication factor', meaning: 'How many copies of each piece of data are stored, often 3, so a failure doesn’t lose data.' },
        { term: 'Order of magnitude', meaning: 'A factor of ten. 300 and 700 are the same order of magnitude; 300 and 30,000 are two orders apart.' },
      ],
    },
    { kind: 'heading', text: 'Numbers to keep in your head' },
    {
      kind: 'table',
      caption: 'Time conversions. 10^5 means 1 followed by 5 zeros. Rounding 86,400 up to 100,000 makes mental arithmetic easy. It understates per-second rates by about 14%, which is well within the accuracy of an estimate.',
      columns: ['Quantity', 'Exact', 'Handy approximation'],
      rows: [
        ['Seconds in a day', '86,400', '~10^5 (100,000)'],
        ['Seconds in a 30-day month', '2,592,000', '~2.6 million'],
        ['Seconds in a year', '31,536,000', '~3 × 10^7'],
        ['1 million requests per day', '≈ 11.6 per second', '~12/s'],
        ['100 million requests per day', '≈ 1,160 per second', '~1,000/s'],
        ['1 billion requests per day', '≈ 11,600 per second', '~12,000/s'],
      ],
    },
    {
      kind: 'text',
      text: 'Try it on a real number. In [What Is System Design?](lesson:what-is-system-design) you saw that Stack Overflow’s load balancers received about 209 million requests on one day in February 2016. Divide by 86,400 seconds and you get about **2,400 requests per second** on average. With the 10^5 shortcut you get about 2,100. Close enough to make the same decisions. **Divide by a hundred thousand, and "per day" becomes "per second".**',
    },
    {
      kind: 'table',
      caption: 'Estimates normally use powers of ten. Operating systems sometimes report binary units, which grow slightly larger at each step. For estimates, the difference rarely matters.',
      columns: ['Unit', 'Power of ten', 'Binary relative', 'Binary size'],
      rows: [
        ['Kilobyte (KB)', '10^3 = 1,000 bytes', 'KiB', '2^10 = 1,024 bytes'],
        ['Megabyte (MB)', '10^6 bytes', 'MiB', '2^20 ≈ 1.05 × 10^6 bytes'],
        ['Gigabyte (GB)', '10^9 bytes', 'GiB', '2^30 ≈ 1.07 × 10^9 bytes'],
        ['Terabyte (TB)', '10^12 bytes', 'TiB', '2^40 ≈ 1.10 × 10^12 bytes'],
        ['Petabyte (PB)', '10^15 bytes', 'PiB', '2^50 ≈ 1.13 × 10^15 bytes'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Bits and bytes',
      text: 'Storage is measured in **bytes** (B). Network speed is measured in **bits** per second (b): Mbps, Gbps. One byte is 8 bits, so a 1 Gbps link carries at most 125 MB per second. Mixing the two up is the most common estimation mistake, and it puts you off by a factor of 8.',
    },
    {
      kind: 'text',
      text: 'A few rough sizes make good starting assumptions. Metadata is data about the data, such as who wrote it and when. A short text record with its metadata, such as a comment or a chat message, is around 1 KB. A photo from a phone is a few MB, and a resized copy for showing in a feed is a few hundred KB. Always say which numbers you assumed, so others can challenge them.',
    },
    { kind: 'heading', text: 'The method' },
    {
      kind: 'text',
      text: 'The caterer’s scribbles follow an order: guests, plates, the rush, counters. Yours do too.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Write down the assumptions:** daily users, actions per user, sizes, peak factor, read:write ratio, how long data is kept, how many copies.',
        '**Traffic:** actions per day ÷ 86,400 = average requests per second. Do this separately for writes and reads.',
        '**Peak:** multiply the average by the peak factor. Size the system for this number.',
        '**Storage:** writes per day × size per write = new data per day. Multiply by 365 for a year, then by the years kept and the number of copies.',
        '**Bandwidth:** requests per second × size per request = bytes per second. Multiply by 8 for bits per second.',
        '**Servers:** peak requests per second ÷ what one server can handle, then add headroom so servers aren’t running near 100% busy (see [Latency, Throughput and Bandwidth](lesson:latency-and-throughput)).',
        '**Sanity-check and interpret:** does any number look absurd? Which number is the largest compared with what one machine can do? That’s where the design effort goes.',
      ],
    },
    { kind: 'heading', text: 'Worked example: a photo-sharing app' },
    {
      kind: 'text',
      text: 'Let’s try it on a photo-sharing app, where people upload photos and scroll a feed of photos from others. Each step works out one number from the ones before it, and the panel shows the arithmetic.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Estimating a photo-sharing app',
        width: 800,
        height: 360,
        nodes,
        edges: [
          { id: 'u-up', from: 'users', to: 'uploads', hidden: true },
          { id: 'u-v', from: 'users', to: 'views', hidden: true },
          { id: 'up-p', from: 'uploads', to: 'peak', hidden: true },
          { id: 'v-p', from: 'views', to: 'peak', hidden: true },
          { id: 'up-s', from: 'uploads', to: 'storage', hidden: true },
          { id: 'v-b', from: 'views', to: 'bandwidth', hidden: true },
          { id: 'p-srv', from: 'peak', to: 'servers', hidden: true },
        ],
        steps: [
          {
            title: 'Write down the assumptions',
            caption: 'Everything starts from a handful of assumptions. None of them is exact, and that’s fine. They’re written down so anyone can question them and redo the math.',
            focus: ['users'],
            nodeState: upTo('users'),
            inspect: [
              {
                label: 'Assumptions',
                content: 'daily active users:     10 million\nuploads:                1 in 5 users posts 1 photo a day\nviews:                  each user views 50 photos a day\nstored per upload:      2 MB (original + resized copies)\nsize of a feed view:    200 KB (a resized copy)\npeak factor:            3× the daily average\ncopies of each photo:   3',
              },
            ],
          },
          {
            title: 'Uploads per second',
            caption: 'Two million uploads a day sounds like a lot. Spread over 86,400 seconds, it’s only about **23 per second**. With the 10^5 shortcut you get 20 per second, close enough.',
            show: ['uploads', 'u-up'],
            focus: ['users', 'uploads'],
            activeEdges: ['u-up'],
            nodeState: upTo('users', 'uploads'),
            packets: [{ path: ['users', 'uploads'], label: '2M per day', tone: 'data' }],
            inspect: [{ label: 'Arithmetic', content: '10M users × 1/5 = 2M uploads per day\n2M ÷ 86,400 s ≈ 23 uploads per second' }],
          },
          {
            title: 'Views per second',
            caption: 'Views are a different story: about **5,800 per second** on average. That’s 250 reads for every write, so this system is heavily read-dominated.',
            show: ['views', 'u-v'],
            focus: ['users', 'views'],
            activeEdges: ['u-v'],
            nodeState: upTo('users', 'uploads', 'views'),
            packets: [{ path: ['users', 'views'], label: '500M per day', tone: 'data' }],
            inspect: [{ label: 'Arithmetic', content: '10M users × 50 views = 500M views per day\n500M ÷ 86,400 s ≈ 5,800 views per second\nread:write = 5,800 ÷ 23 ≈ 250:1' }],
          },
          {
            title: 'Size for the peak',
            caption: 'Like guests at the dinner hour, traffic bunches up in the evenings, so assume peaks of 3× the average. At the busiest times, the system must handle about **17,000 views and 70 uploads per second**.',
            show: ['peak', 'up-p', 'v-p'],
            focus: ['uploads', 'views', 'peak'],
            activeEdges: ['up-p', 'v-p'],
            nodeState: upTo('users', 'uploads', 'views', 'peak'),
            packets: [
              { path: ['uploads', 'peak'], label: '× 3', tone: 'data' },
              { path: ['views', 'peak'], label: '× 3', tone: 'data' },
            ],
            inspect: [{ label: 'Arithmetic', content: 'peak views:    5,800 × 3 ≈ 17,000 per second\npeak uploads:  23 × 3 ≈ 70 per second' }],
          },
          {
            title: 'Storage',
            caption: 'Each day adds about **4 TB** of photos. Over a year that’s about 1.5 PB, and with three copies about **4.4 PB per year**. The metadata, such as captions, likes and who posted what, is tiny by comparison. At around 1 KB per photo, it’s only 2 GB a day.',
            show: ['storage', 'up-s'],
            focus: ['uploads', 'storage'],
            activeEdges: ['up-s'],
            nodeState: upTo('users', 'uploads', 'views', 'peak', 'storage'),
            packets: [{ path: ['uploads', 'storage'], label: '× 2 MB each', tone: 'data' }],
            inspect: [
              {
                label: 'Arithmetic',
                content: 'per day:   2M uploads × 2 MB = 4 TB\nper year:  4 TB × 365 ≈ 1.5 PB\n3 copies:  1.5 PB × 3 ≈ 4.4 PB per year\n\nmetadata:  2M × 1 KB = 2 GB per day (small)',
              },
            ],
          },
          {
            title: 'Bandwidth',
            caption: 'Outgoing traffic dominates: about **9 Gbps** on average and **28 Gbps** at peak, more than a single 10 Gbps network link can carry. Incoming uploads are far smaller, about 370 Mbps on average.',
            show: ['bandwidth', 'v-b'],
            focus: ['views', 'bandwidth'],
            activeEdges: ['v-b'],
            nodeState: upTo('users', 'uploads', 'views', 'peak', 'storage', 'bandwidth'),
            packets: [{ path: ['views', 'bandwidth'], label: '× 200 KB each', tone: 'data' }],
            inspect: [
              {
                label: 'Arithmetic',
                content: 'out:  5,800 views/s × 200 KB ≈ 1.16 GB/s\n      × 8 bits ≈ 9.3 Gbps average\n      × 3 at peak ≈ 28 Gbps\n\nin:   23 uploads/s × 2 MB ≈ 46 MB/s\n      × 8 bits ≈ 370 Mbps average',
              },
            ],
          },
          {
            title: 'Servers',
            caption: 'Assume one application server handles about 1,000 of these requests per second. Measure your own, because it varies widely. Peak traffic then needs about 18 servers running flat out. To keep them well below 100% busy, plan for about **30**. That’s the caterer’s fourth counter.',
            show: ['servers', 'p-srv'],
            focus: ['peak', 'servers'],
            activeEdges: ['p-srv'],
            nodeState: upTo('users', 'uploads', 'views', 'peak', 'storage', 'bandwidth', 'servers'),
            packets: [{ path: ['peak', 'servers'], label: '÷ 1,000 per server', tone: 'data' }],
            inspect: [
              {
                label: 'Arithmetic',
                content: '17,400 req/s ÷ 1,000 per server ≈ 18 servers\nat ~60% busy:  18 ÷ 0.6 ≈ 30 servers',
              },
            ],
          },
          {
            title: 'What the numbers say',
            caption: 'Writes are modest. The hard parts are elsewhere. Petabytes of photos need storage spread over many machines. And 250 reads per write, plus tens of Gbps going out, point to caching and serving photos from a CDN. The estimate has told you where to focus.',
            nodeState: upTo('users', 'uploads', 'views', 'peak', 'storage', 'bandwidth', 'servers'),
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'The photo-sharing estimate on one page. All figures rounded.',
      columns: ['Quantity', 'Average', 'Peak (3×)'],
      rows: [
        ['Uploads (writes)', '~23 per second', '~70 per second'],
        ['Views (reads)', '~5,800 per second', '~17,000 per second'],
        ['New storage', '~4 TB per day, ~1.5 PB per year', 'n/a'],
        ['Storage with 3 copies', '~4.4 PB per year', 'n/a'],
        ['Outgoing bandwidth', '~9 Gbps', '~28 Gbps'],
        ['Incoming bandwidth', '~370 Mbps', '~1.1 Gbps'],
        ['App servers (1,000 req/s each)', 'n/a', '~18 flat out, ~30 with headroom'],
      ],
    },
    {
      kind: 'text',
      text: 'A few minutes of arithmetic, and you know this app’s problem isn’t writes. It’s storing petabytes and sending the same photos out again and again. **The estimate doesn’t give you the design. It tells you where the design has to be good.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Where this leads',
      text: 'These conclusions lead straight to later lessons. Photos belong in [object storage](lesson:object-storage). Popular images should be served from a [content delivery network](lesson:content-delivery-networks) close to users. The feed data is a good fit for [caching](lesson:caching-fundamentals).',
    },
    { kind: 'heading', text: 'Common mistakes' },
    {
      kind: 'list',
      items: [
        '**Mixing bits and bytes.** Network links are in bits per second. Storage is in bytes. Forget the factor of 8 and bandwidth looks eight times smaller than it is.',
        '**Designing for the average.** The average hides the evening peak. Always multiply by a peak factor and say which one you chose.',
        '**Forgetting copies.** Replicas, backups and indexes multiply raw storage, often by three or more. Replicas are live copies on other machines. Indexes are lookup structures a database keeps to find rows quickly.',
        '**Per day versus per second.** "A billion requests a day" is about 11,600 per second, not a billion per second.',
        '**False precision.** "578.7 writes per second" suggests an accuracy you don’t have. Say "about 600".',
        '**Planning servers at 100% busy.** As the toll booth showed in [Latency, Throughput and Bandwidth](lesson:latency-and-throughput), latency explodes near full utilization. Leave headroom.',
        '**Hiding the assumptions.** An estimate without written assumptions can’t be checked or improved.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'How big can a peak get?',
      text: 'In August 2013, Twitter’s engineering blog wrote that it handled more than 500 million Tweets a day, about 5,700 per second on average. On Saturday, August 3, 2013, during a TV airing of the film *Castle in the Sky* in Japan, it saw a one-second peak of 143,199 Tweets per second. That’s about 25 times the average. Peak factors of 2× or 3× are fine for everyday traffic. But events can bring short spikes far above that, so say which kind of peak you’re designing for.',
    },
    {
      kind: 'think',
      question: 'A teammate says: "100 million daily users, 10 requests each, that’s a billion requests, so we need to handle a billion requests per second." What went wrong, and what’s a better estimate?',
      answer:
        'They mixed up per day and per second. One billion requests a **day** is 10^9 ÷ 86,400 ≈ **11,600 requests per second** on average. With an assumed 3× peak factor, plan for roughly 35,000 requests per second at peak. That’s a big system, but about 30,000 times smaller than a billion per second, and the design would be completely different.',
    },
    {
      kind: 'think',
      question: 'In the photo example, which single number most strongly suggests using a CDN, and why?',
      answer:
        'The outgoing bandwidth: about 28 Gbps at peak, almost all of it the same popular images sent again and again. That’s more than one 10 Gbps link, and it would cost a lot to serve from your own servers. Together with the 250:1 read:write ratio, it says most traffic is repeated reads of unchanging files, exactly what a CDN caches well.',
    },
    { kind: 'heading', text: 'Try it yourself' },
    {
      kind: 'text',
      text: 'Your turn with the envelope. The calculator below runs the same method. Move a slider and every result updates, along with the arithmetic behind it. Watch which inputs move which outputs: some barely matter, and some change everything.\n\nIt keeps two things simpler than our photo example. Each read returns an item the same size as a write, and its server count leaves out headroom.',
    },
    { kind: 'lab', lab: 'estimation' },
  ],
  takeaways: [
    'Estimation tells you the order of magnitude, which is what decides the design. Round freely and write down every assumption.',
    'There are about 86,400 (~10^5) seconds in a day: 1 million requests a day is about 12 per second.',
    'Work through four numbers in order. Traffic: average, then peak. Storage: per day, per year, times copies. Bandwidth: bytes × 8 = bits. Servers: peak ÷ capacity, plus headroom.',
    'Size for the peak, not the average, and never plan servers to run at 100% busy.',
    'The biggest number relative to what one machine can do shows where the design effort should go.',
  ],
  explainIt:
    'I start by stating assumptions: daily users, actions per user, data sizes, a peak factor and a read:write ratio. Dividing daily actions by about 86,400 seconds gives average requests per second. Multiplying by the peak factor gives what the system must handle. Storage is writes per day times size, times 365, times the years kept and the number of copies. Bandwidth is requests per second times size, times 8 to get bits. Finally I divide peak traffic by what one server can handle and add headroom. Then I look at which number is largest compared with what one machine can do, because that’s where the design needs the most care.',
  references: [
    {
      title: 'Chapter 12 - Introducing Non-Abstract Large System Design',
      url: 'https://sre.google/workbook/non-abstract-design/',
      source: 'Google, The Site Reliability Workbook',
      note: 'Google engineers estimate storage, bandwidth and machine counts for a real design, step by step.',
    },
    {
      title: 'Stack Overflow: The Architecture - 2016 Edition',
      url: 'https://nickcraver.com/blog/2016/02/17/stack-overflow-the-architecture-2016-edition/',
      source: 'Nick Craver (Stack Overflow)',
      note: 'Real traffic and hardware numbers to practice estimates against.',
    },
  ],
});
