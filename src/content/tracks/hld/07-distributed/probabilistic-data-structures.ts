import { defineLesson } from '@/content/types';
import type { DiagramNode, NodeState } from '@/engine/diagram/types';

// ---------- Bloom filter diagram: 10 bits, 3 hash functions ----------

const M = 10;
const bitIds = Array.from({ length: M }, (_, i) => `b${i}`);
const bitNodes: DiagramNode[] = bitIds.map((id, i) => ({
  id,
  label: `#${i}`,
  kind: 'generic',
  x: 58 + i * 76,
  y: 262,
  w: 66,
  h: 48,
  info: `Bit ${i} of the filter. It starts at 0 and, once any item sets it to 1, it stays 1.`,
}));

const item: DiagramNode = {
  id: 'item',
  label: 'Item',
  sublabel: 'a word or key',
  kind: 'file',
  x: 120,
  y: 90,
  info: 'The value being added or looked up. The filter never stores it: only its hash positions matter.',
};
const hashes: DiagramNode = {
  id: 'hash',
  label: '3 hash functions',
  sublabel: 'h1, h2, h3',
  kind: 'function',
  x: 420,
  y: 90,
  w: 180,
  info: 'Each hash function turns the item into a bit position from 0 to 9. The same item always gives the same positions.',
};

/** Badge every set bit with "1"; optionally color some bits for a lookup. */
function bits(set: number[], extra: Record<number, NodeState> = {}): Record<string, NodeState> {
  const out: Record<string, NodeState> = {};
  for (const i of set) out[`b${i}`] = { badge: '1' };
  for (const [i, state] of Object.entries(extra)) out[`b${i}`] = state;
  return out;
}

function array(set: number[]): string {
  const row = Array.from({ length: M }, (_, i) => (set.includes(i) ? '1' : '0')).join(' ');
  return `index: 0 1 2 3 4 5 6 7 8 9\nbits:  ${row}`;
}

const afterCat = [1, 4, 7];
const afterDog = [1, 3, 4, 7, 8];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Meera looks after the crawler for a news app. It has visited 1 billion pages so far, and for every new link it finds, it asks one question: have I been here before? Keeping every URL, at around 60 bytes each, takes tens of gigabytes. And the product team has two more questions. How many different readers opened the app today? Which hashtags are trending right now? Done exactly, each needs a list that grows with every reader and every hashtag.\n\nHere’s the thing: none of these answers has to be exact. "Almost certainly not seen" or "about 2.31 million readers" is good enough, and you can get it with a tiny, fixed amount of memory. **Probabilistic data structures** make that trade: a small, controlled chance of error for huge memory savings.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Hash function', meaning: 'A function that turns any input into a number that looks random but is always the same for the same input.' },
        { term: 'False positive', meaning: 'The structure says "yes" when the true answer is "no".' },
        { term: 'False negative', meaning: 'The structure says "no" when the true answer is "yes". A Bloom filter never does this.' },
        { term: 'Bloom filter', meaning: 'A bit array that answers "is this item in the set?" with either "definitely not" or "probably yes".' },
        { term: 'HyperLogLog', meaning: 'A structure that estimates how many **distinct** items it has seen, using a few kilobytes.' },
        { term: 'Count-Min sketch', meaning: 'A grid of counters that estimates how often each item has appeared. It can overestimate but never underestimates.' },
      ],
    },
    { kind: 'heading', text: 'Bloom filters' },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The guard with a tick card',
      text: 'Picture the security guard at a wedding hall gate. Checking every arrival against hundreds of names is slow, so he makes a card with the 26 letters of the alphabet. For each guest on the list, he ticks two boxes: the first letter of the name and the last. For Priya, he ticks P and A.\n\nWhen someone arrives, he checks just their two letters. If either box is empty, that person was never on the list, and he turns them away. If both are ticked, he waves them in. Now and then a gatecrasher gets through: Kabir isn’t invited, but Karan’s K and Omkar’s R are both ticked. What never happens is a real guest being turned away. Their boxes were ticked the day the list arrived.',
    },
    {
      kind: 'table',
      caption: 'Each part of the guard’s card has a partner in a Bloom filter.',
      columns: ['At the gate', 'In a Bloom filter'],
      rows: [
        ['The card with 26 boxes', 'An array of m bits (here m = 26)'],
        ['First letter and last letter', 'k hash functions (here k = 2)'],
        ['Ticking a guest’s boxes', 'Adding an item: set its k bits to 1'],
        ['An empty box', '"Definitely not present"'],
        ['Both boxes ticked', '"Probably present"'],
        ['Kabir walks in', 'A false positive'],
      ],
    },
    {
      kind: 'text',
      text: 'A **Bloom filter** is that card, in memory. It’s an array of **m** bits, all starting at 0, plus **k** hash functions. A bit is a single 0 or 1: one box on the card. A [hash function](lesson:consistent-hashing) turns an item into a number, and here that number picks one bit. Real hash functions spread items far more evenly than first letters do, but the idea is the same.\n\nTo **add** an item, compute its k positions and set those bits to 1. To **check** an item, compute the same k positions. If any of them is 0, the item was definitely never added, because adding it would have set that bit. If all of them are 1, the item was **probably** added, but other items might have set those bits.\n\nHere’s a tiny filter with 10 bits and 3 hash functions. The positions are made up to keep it readable; real hash functions pick them in a way that looks random.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Adding and checking items in a Bloom filter',
        width: 800,
        height: 330,
        nodes: [item, hashes, ...bitNodes],
        edges: [{ id: 'i-h', from: 'item', to: 'hash' }],
        groups: [{ id: 'array', label: 'Bit array, m = 10', x: 14, y: 214, w: 772, h: 96 }],
        steps: [
          {
            title: 'An empty filter',
            caption: 'All ten bits are 0. The filter holds nothing, and it will never hold the items themselves: only bits. We’ll add two words, "cat" and "dog", then check three.',
            focus: ['item', 'hash', ...bitIds],
            inspect: [{ label: 'Bit array', content: array([]) }],
          },
          {
            title: 'Add "cat": hash it',
            caption: 'The item "cat" goes through the three hash functions, which give positions 1, 4 and 7.',
            focus: ['item', 'hash'],
            activeEdges: ['i-h'],
            nodeState: { item: { badge: 'add "cat"' } },
            packets: [{ path: ['item', 'hash'], label: '"cat"', tone: 'data' }],
            inspect: [{ label: 'Hash positions', content: 'h1("cat") = 1\nh2("cat") = 4\nh3("cat") = 7' }],
          },
          {
            title: 'Add "cat": set its bits',
            caption: 'Bits 1, 4 and 7 are set to 1. That’s all "adding" means.',
            focus: ['hash', 'b1', 'b4', 'b7'],
            nodeState: { hash: { badge: '1, 4, 7' }, ...bits(afterCat, { 1: { tone: 'ok', badge: '1' }, 4: { tone: 'ok', badge: '1' }, 7: { tone: 'ok', badge: '1' } }) },
            packets: [
              { path: ['hash', 'b1'], label: 'set', tone: 'data' },
              { path: ['hash', 'b4'], label: 'set', tone: 'data' },
              { path: ['hash', 'b7'], label: 'set', tone: 'data' },
            ],
            inspect: [{ label: 'Bit array', content: array(afterCat) }],
          },
          {
            title: 'Add "dog"',
            caption: '"dog" hashes to 3, 4 and 8. Bit 4 is already 1 because of "cat". Items share bits, and that sharing is where both the savings and the errors come from.',
            focus: ['item', 'hash', 'b3', 'b4', 'b8'],
            activeEdges: ['i-h'],
            nodeState: { item: { badge: 'add "dog"' }, hash: { badge: '"dog": 3, 4, 8' }, ...bits(afterDog, { 3: { tone: 'ok', badge: '1' }, 4: { tone: 'warn', badge: 'already 1' }, 8: { tone: 'ok', badge: '1' } }) },
            packets: [
              { path: ['item', 'hash'], label: '"dog"', tone: 'data' },
              { path: ['hash', 'b3'], label: 'set', tone: 'data', delay: 1 },
              { path: ['hash', 'b4'], label: 'set', tone: 'data', delay: 1 },
              { path: ['hash', 'b8'], label: 'set', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Bit array', content: array(afterDog) }],
          },
          {
            title: 'Check "cow": definitely not present',
            caption: '"cow" hashes to 1, 5 and 8. Bit 5 is 0, so "cow" was **definitely never added**. One zero is proof, like an empty box on the guard’s card. This answer is always correct.',
            focus: ['item', 'hash', 'b1', 'b5', 'b8'],
            activeEdges: ['i-h'],
            nodeState: { item: { badge: 'check "cow"' }, hash: { badge: '"cow": 1, 5, 8' }, ...bits(afterDog, { 1: { tone: 'ok', badge: '1' }, 5: { tone: 'error', badge: '0' }, 8: { tone: 'ok', badge: '1' } }) },
            packets: [
              { path: ['item', 'hash'], label: '"cow"', tone: 'data' },
              { path: ['hash', 'b1'], label: 'check', delay: 1 },
              { path: ['hash', 'b5'], label: 'check', delay: 1 },
              { path: ['hash', 'b8'], label: 'check', delay: 1 },
            ],
            inspect: [{ label: 'Lookup', content: 'bit 1 = 1\nbit 5 = 0   <- a zero\nbit 8 = 1\n=> definitely not present' }],
          },
          {
            title: 'Check "cat": probably present',
            caption: '"cat" hashes to 1, 4 and 7, and all three are 1. The filter answers "probably present". It’s right this time, but the filter can’t know that for sure.',
            focus: ['item', 'hash', 'b1', 'b4', 'b7'],
            activeEdges: ['i-h'],
            nodeState: { item: { badge: 'check "cat"' }, hash: { badge: '"cat": 1, 4, 7' }, ...bits(afterDog, { 1: { tone: 'ok', badge: '1' }, 4: { tone: 'ok', badge: '1' }, 7: { tone: 'ok', badge: '1' } }) },
            packets: [
              { path: ['item', 'hash'], label: '"cat"', tone: 'data' },
              { path: ['hash', 'b1'], label: 'check', delay: 1 },
              { path: ['hash', 'b4'], label: 'check', delay: 1 },
              { path: ['hash', 'b7'], label: 'check', delay: 1 },
            ],
            inspect: [{ label: 'Lookup', content: 'bit 1 = 1\nbit 4 = 1\nbit 7 = 1\n=> probably present (correct this time)' }],
          },
          {
            title: 'Check "fox": a false positive',
            caption: '"fox" was never added, but it hashes to 3, 7 and 8, which "cat" and "dog" happen to have set. All three are 1, so the filter says "probably present". That’s a **false positive**, the gatecrasher who walks in.',
            focus: ['item', 'hash', 'b3', 'b7', 'b8'],
            activeEdges: ['i-h'],
            nodeState: { item: { badge: 'check "fox"' }, hash: { tone: 'error', badge: '"fox": 3, 7, 8' }, ...bits(afterDog, { 3: { tone: 'warn', badge: '1 (dog)' }, 7: { tone: 'warn', badge: '1 (cat)' }, 8: { tone: 'warn', badge: '1 (dog)' } }) },
            packets: [
              { path: ['item', 'hash'], label: '"fox"', tone: 'data' },
              { path: ['hash', 'b3'], label: 'check', tone: 'error', delay: 1 },
              { path: ['hash', 'b7'], label: 'check', tone: 'error', delay: 1 },
              { path: ['hash', 'b8'], label: 'check', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Lookup', content: 'bit 3 = 1   (set by "dog")\nbit 7 = 1   (set by "cat")\nbit 8 = 1   (set by "dog")\n=> probably present, but WRONG' }],
          },
          {
            title: 'Why you can’t delete "cat"',
            caption: 'To remove "cat" you would clear bits 1, 4 and 7. But bit 4 also belongs to "dog". Clearing it would make "dog" look absent: a **false negative**, the one mistake a Bloom filter promises never to make. So plain Bloom filters don’t support deletion. What you keep is the promise: a "no" is always right.',
            focus: ['b1', 'b4', 'b7', 'b3', 'b8'],
            nodeState: bits(afterDog, { 4: { tone: 'error', badge: 'shared' } }),
            inspect: [{ label: 'If we cleared cat’s bits', content: 'index: 0 1 2 3 4 5 6 7 8 9\nbits:  0 0 0 1 0 0 0 0 1 0\n\ncheck "dog": bits 3, 4, 8 -> bit 4 is 0\n=> "definitely not present"   (WRONG)' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Need deletes?',
      text: 'When Kriti cancels, the guard can’t rub out her K: Karan still needs it. A **counting Bloom filter** fixes this by replacing each bit with a small counter. Adding increments the k counters and deleting decrements them, so shared positions are handled correctly. The price is several times more memory than a plain bit array.',
    },
    { kind: 'heading', text: 'How wrong, and how small?' },
    {
      kind: 'text',
      text: 'How often does a gatecrasher get in? With **n** items in **m** bits and **k** hash functions, the chance of a false positive is approximately\n\n**p ≈ (1 − e^(−kn/m))^k**\n\nHere e is a maths constant, about 2.718. You don’t need to work this out by hand: the table below has the useful values.\n\nThe intuition: after n items, the share of bits still 0 is about e^(−kn/m). So each of a lookup’s k positions lands on a 1 with probability about (1 − e^(−kn/m)), and a false positive needs all k of them to. More bits per item lowers p. For a given number of bits per item, the best k is about (m/n) × 0.69, which is (m/n) × ln 2. Too few hash functions and each lookup checks too little. Too many and the array fills up with 1s, like the guard’s card on a 500-guest wedding night.',
    },
    {
      kind: 'table',
      caption: 'Approximate false-positive rates with the best k. About 9.6 bits per item gives 1%, whatever the size of the items.',
      columns: ['Bits per item (m/n)', 'Best k', 'False-positive rate'],
      rows: [
        ['4', '3', '~15%'],
        ['8', '6', '~2.2%'],
        ['10', '7', '~0.8%'],
        ['16', '11', '~0.05%'],
      ],
    },
    {
      kind: 'text',
      text: 'Back to Meera’s crawler: 1 billion URLs at 10 bits each is 10 billion bits, about **1.25 GB**, for a false-positive rate under 1%. Storing the URLs themselves would take around 60 GB. A false positive means the crawler skips a page it hasn’t actually seen, which is usually an acceptable loss.\n\n**A Bloom filter can be wrong about "yes", but never about "no".**',
    },
    { kind: 'heading', text: 'Try it' },
    {
      kind: 'text',
      text: 'Add words, check others, and watch the bits fill up. Each check ends in **definitely not present**, **probably present** or **false positive**. (The lab knows which words you really added; a real filter wouldn’t.) Then move the **Bits (m)** and **Hash functions (k)** sliders, and compare the **Theoretical FP** rate from the formula with the **Observed FP** rate measured on 200 words that were never added.',
    },
    { kind: 'lab', lab: 'bloom-filter' },
    { kind: 'heading', text: 'Where Bloom filters are used' },
    {
      kind: 'list',
      items: [
        '**Skipping disk reads.** Databases built on LSM trees (which write data into many immutable sorted files on disk), such as Cassandra, RocksDB and HBase, keep a Bloom filter for each file. A read for a key that isn’t in a file is usually answered by the filter, without touching the disk. Cassandra lets you set the false-positive rate for each table, and the default for most tables is 1%.',
        '**Protecting against [cache penetration](lesson:cache-invalidation-and-eviction).** If clients ask for keys that don’t exist, every request misses the [cache](lesson:caching-fundamentals) and hits the database. A Bloom filter of all existing keys turns most of these requests away before they reach either.',
        '**"Have we seen this before?"** Crawlers checking URLs, feeds that avoid showing the same item twice, and systems checking whether a password is on a list of known leaked passwords.',
      ],
    },
    {
      kind: 'think',
      question: 'You use a Bloom filter to skip database lookups for keys that don’t exist. Which kind of error can it cause, and what happens when it does?',
      answer:
        'Only false positives: the filter says a missing key "probably exists", so you do the database lookup and find nothing. That costs one wasted query, nothing worse. It can never say "definitely not" for a key that exists, so it never hides real data. That one-sided error is why Bloom filters fit this job so well. The one thing to get right is updating the filter whenever a new key is created.',
    },
    { kind: 'heading', text: 'HyperLogLog: counting distinct items' },
    {
      kind: 'text',
      text: 'Meera’s second question: how many **different** readers opened the app today? The exact answer needs a set of every reader id, which grows with the number of readers. **HyperLogLog** estimates the count in a small, fixed amount of memory.\n\nThe idea: hash each item to a random-looking binary number, written in 0s and 1s. Then count the zeros it starts with: `0001 0110…` starts with three. It’s like tossing a coin. Ten tails in a row is rare, so someone who reports a run of ten has probably tossed many times.\n\nAbout half of all hashes start with at least one zero bit, a quarter with at least two, and about 1 in 1,024 with at least ten. So if the longest run of leading zeros you’ve seen is ten, you’ve probably seen on the order of a thousand distinct items. A repeated item hashes to the same value, so duplicates change nothing.\n\nOne such observation is very noisy. So HyperLogLog splits the hashes into many buckets (registers), tracks the longest run in each, and combines them with a carefully corrected average.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Redis has HyperLogLog built in. Each key uses at most about 12 KB, with a standard error of about 0.81%, whether it has counted ten items or a billion.',
      code: 'PFADD visitors:2026-03-14 user:42 user:7 user:42 user:19\n(integer) 1\n\nPFCOUNT visitors:2026-03-14\n(integer) 3\n\n# Weekly uniques: merge seven daily counters\nPFMERGE visitors:week-11 visitors:2026-03-09 ... visitors:2026-03-15',
    },
    {
      kind: 'text',
      text: '`PFADD` received four ids, but `user:42` came twice, so `PFCOUNT` says 3. The `1` after `PFADD` only means the structure changed. A standard error of 0.81% means most estimates land within about 1% of the true count. For 2 million real readers, expect an answer like 1.98 or 2.02 million.\n\nTwo HyperLogLogs can be merged into one that counts the union. That’s why daily counters can be combined into a weekly one without counting a returning reader twice. What you can’t do is list the items, or ask whether one particular item was counted.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'HyperLogLog in a data warehouse',
      text: 'Google’s BigQuery offers HyperLogLog++, an improved version, through SQL functions. In a 2017 example, Google counted about 3.17 billion distinct ids. The estimate took 5.7 seconds instead of 27.9 seconds for the exact count, and was about 0.2% off.',
    },
    { kind: 'heading', text: 'Count-Min sketch: estimating frequencies' },
    {
      kind: 'text',
      text: 'Meera’s third question: which hashtags are trending? Finding **heavy hitters**, the most frequent items in a stream (trending hashtags, the IP addresses sending the most requests), needs a count per item. A **Count-Min sketch** keeps a small grid of counters instead: **d** rows, each with **w** counters and its own hash function. To record an item, hash it once per row and add 1 to one counter in each row. To estimate its count, look up the same d counters and take the **minimum**.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'A Count-Min sketch with 3 rows of 8 counters. "#ai" has really been seen 5 times and "#cats" 2 times, but they share a counter in row 1.',
      code: '          col: 0  1  2  3  4  5  6  7\nrow 1  (h1):   0  0  7  0  0  0  0  0    #ai -> col 2, #cats -> col 2\nrow 2  (h2):   0  0  0  0  0  5  2  0    #ai -> col 5, #cats -> col 6\nrow 3  (h3):   5  0  0  0  2  0  0  0    #ai -> col 0, #cats -> col 4\n\nestimate(#ai)   = min(7, 5, 5) = 5    (true count 5)\nestimate(#cats) = min(7, 2, 2) = 2    (true count 2)',
    },
    {
      kind: 'text',
      text: 'Look at row 1: both hashtags landed in column 2, so that counter says 7. Rows 2 and 3 kept them apart, and the minimum picks the true count.\n\nCounters only ever go up, and every time an item appears, all of its counters go up. So each counter is at least the item’s true count, and a collision can only add to it. That’s why a Count-Min sketch **can overestimate but never underestimates**. Wider rows mean smaller overestimates; more rows make a large error less likely. For a top-10 list, a sketch is usually paired with a small list of the current leaders. That list is often a **heap**, a structure that keeps the smallest leader on top so it’s quick to replace.',
    },
    {
      kind: 'table',
      columns: ['Structure', 'Answers', 'Kind of error', 'Memory'],
      rows: [
        ['Bloom filter', 'Is x in the set?', 'False positives only', '~10 bits per item for ~1% errors'],
        ['HyperLogLog', 'How many distinct items?', 'Estimate within a small % error', 'Fixed, a few KB (12 KB in Redis)'],
        ['Count-Min sketch', 'How often has x appeared?', 'Overestimates only', 'Fixed grid of counters'],
      ],
    },
  ],
  takeaways: [
    'Probabilistic data structures trade a small, controlled error for large memory savings.',
    'A **Bloom filter** sets k bits per item. Any 0 bit in a lookup means **definitely not present**; all 1s means **probably present**. False positives happen; false negatives never do.',
    'The false-positive rate is about (1 − e^(−kn/m))^k, and about 10 bits per item gives under 1%. Plain Bloom filters can’t delete; counting Bloom filters can, at a memory cost.',
    '**HyperLogLog** estimates distinct counts in fixed memory (about 12 KB with about 0.81% standard error in Redis) and can be merged.',
    'A **Count-Min sketch** estimates how often items appear, for heavy hitters. It can overestimate but never underestimates.',
  ],
  explainIt:
    'When exact answers would need memory that grows with the data, I reach for probabilistic structures. A Bloom filter hashes each item to k bits in a bit array. If any of an item’s bits is 0 it was definitely never added, and if all are 1 it probably was. So there are false positives but never false negatives, and about 10 bits per item gives under 1% errors. Databases use them to skip disk reads for missing keys, and caches use them to block lookups for keys that don’t exist. For unique counts I’d use HyperLogLog, which Redis implements in about 12 KB with roughly 0.81% error, and for trending items a Count-Min sketch, which only ever overestimates.',
  references: [
    {
      title: 'Bloom Filters',
      url: 'https://cassandra.apache.org/doc/latest/cassandra/managing/operating/bloom_filters.html',
      source: 'Apache Cassandra documentation',
      note: 'How a production database uses a Bloom filter per file and how to trade memory for accuracy.',
    },
    {
      title: 'HyperLogLog',
      url: 'https://redis.io/docs/latest/develop/data-types/probabilistic/hyperloglogs/',
      source: 'Redis documentation',
      note: 'The PFADD, PFCOUNT and PFMERGE commands, with the 12 KB and 0.81% figures used in this lesson.',
    },
    {
      title: 'HyperLogLog: the analysis of a near-optimal cardinality estimation algorithm',
      url: 'https://algo.inria.fr/flajolet/Publications/FlFuGaMe07.pdf',
      source: 'Flajolet, Fusy, Gandouet and Meunier (2007)',
      note: 'The original HyperLogLog paper; mathematical, for readers who want the proofs behind the estimate.',
    },
    {
      title: 'Counting uniques faster in BigQuery with HyperLogLog++',
      url: 'https://cloud.google.com/blog/products/gcp/counting-uniques-faster-in-bigquery-with-hyperloglog',
      source: 'Google Cloud blog',
      note: 'Worked SQL examples comparing exact and approximate distinct counts, including merging sketches.',
    },
  ],
});
