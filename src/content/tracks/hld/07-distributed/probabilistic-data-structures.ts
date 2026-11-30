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
  info: `Bit ${i} of the filter. It starts at 0 and, once set to 1 by any item, stays 1.`,
}));

const item: DiagramNode = {
  id: 'item',
  label: 'Item',
  sublabel: 'a word or key',
  kind: 'file',
  x: 120,
  y: 90,
  info: 'The value being added or looked up. The filter never stores it; only its hash positions matter.',
};
const hashes: DiagramNode = {
  id: 'hash',
  label: '3 hash functions',
  sublabel: 'h1, h2, h3',
  kind: 'function',
  x: 420,
  y: 90,
  w: 180,
  info: 'Each hash function turns the item into a bit position between 0 and 9. The same item always gives the same positions.',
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
      text: 'A web crawler has visited 1 billion pages and needs to ask, for every new link, "have I seen this URL before?" Storing every URL exactly, at around 60 bytes each, takes tens of gigabytes. A count of unique visitors per day needs a set of every visitor id. Finding the most popular hashtags needs a counter for every hashtag ever used.\n\nOften you do not need an exact answer. "Almost certainly not seen" or "about 2.31 million unique visitors" is good enough, and you can get it with a tiny, fixed amount of memory. **Probabilistic data structures** make that trade: a small, controlled chance of error in exchange for huge memory savings.',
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
      kind: 'text',
      text: 'A **Bloom filter** is an array of **m** bits, all starting at 0, plus **k** hash functions. A bit is a single 0 or 1. Picture a row of light switches, all off. A [hash function](lesson:consistent-hashing) turns an item into a number, and here that number picks one switch.\n\nTo **add** an item, compute its k positions and set those bits to 1. To **check** an item, compute the same k positions. If any of them is 0, the item was definitely never added: adding it would have set that bit. If all of them are 1, the item was **probably** added, but those bits might have been set by other items.\n\nStep through a tiny filter with 10 bits and 3 hash functions. (The positions are made up to keep the example readable; real hash functions pick them pseudo-randomly.)',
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
            caption: 'All ten bits are 0. The filter holds nothing, and it will never hold the items themselves: only bits.',
            focus: ['item', 'hash', ...bitIds],
            inspect: [{ label: 'Bit array', content: array([]) }],
          },
          {
            title: 'Add "cat": hash it',
            caption: 'The item "cat" goes through the three hash functions, which give positions 1, 4 and 7.',
            focus: ['item', 'hash'],
            activeEdges: ['i-h'],
            nodeState: { item: { badge: 'add "cat"' } },
            packets: [{ path: ['item', 'hash'], label: '"cat"' }],
            inspect: [{ label: 'Hash positions', content: 'h1("cat") = 1\nh2("cat") = 4\nh3("cat") = 7' }],
          },
          {
            title: 'Add "cat": set its bits',
            caption: 'Bits 1, 4 and 7 are set to 1. That is all "adding" means.',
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
            caption: '"dog" hashes to 3, 4 and 8. Bit 4 is already 1 because of "cat". Bits are shared between items, and that sharing is where both the savings and the errors come from.',
            focus: ['hash', 'b3', 'b4', 'b8'],
            nodeState: { hash: { badge: '"dog": 3, 4, 8' }, ...bits(afterDog, { 3: { tone: 'ok', badge: '1' }, 4: { tone: 'warn', badge: 'already 1' }, 8: { tone: 'ok', badge: '1' } }) },
            packets: [
              { path: ['hash', 'b3'], label: 'set', tone: 'data' },
              { path: ['hash', 'b4'], label: 'set', tone: 'data' },
              { path: ['hash', 'b8'], label: 'set', tone: 'data' },
            ],
            inspect: [{ label: 'Bit array', content: array(afterDog) }],
          },
          {
            title: 'Check "cow": definitely not present',
            caption: '"cow" hashes to 1, 5 and 8. Bit 5 is 0, so "cow" was **definitely never added**. One zero is proof. This answer is always correct.',
            focus: ['hash', 'b1', 'b5', 'b8'],
            nodeState: { hash: { badge: '"cow": 1, 5, 8' }, ...bits(afterDog, { 1: { tone: 'ok', badge: '1' }, 5: { tone: 'error', badge: '0' }, 8: { tone: 'ok', badge: '1' } }) },
            packets: [
              { path: ['hash', 'b1'], label: 'check' },
              { path: ['hash', 'b5'], label: 'check' },
              { path: ['hash', 'b8'], label: 'check' },
            ],
            inspect: [{ label: 'Lookup', content: 'bit 1 = 1\nbit 5 = 0   <- a zero\nbit 8 = 1\n=> definitely not present' }],
          },
          {
            title: 'Check "cat": probably present',
            caption: '"cat" hashes to 1, 4 and 7, all 1. The filter answers "probably present". Here it is right, but the filter cannot know that for sure.',
            focus: ['hash', 'b1', 'b4', 'b7'],
            nodeState: { hash: { badge: '"cat": 1, 4, 7' }, ...bits(afterDog, { 1: { tone: 'ok', badge: '1' }, 4: { tone: 'ok', badge: '1' }, 7: { tone: 'ok', badge: '1' } }) },
            packets: [
              { path: ['hash', 'b1'], label: 'check' },
              { path: ['hash', 'b4'], label: 'check' },
              { path: ['hash', 'b7'], label: 'check' },
            ],
            inspect: [{ label: 'Lookup', content: 'bit 1 = 1\nbit 4 = 1\nbit 7 = 1\n=> probably present (correct this time)' }],
          },
          {
            title: 'Check "fox": a false positive',
            caption: '"fox" was never added, but it hashes to 3, 7 and 8, which "cat" and "dog" happen to have set. All three are 1, so the filter says "probably present". That is a **false positive**.',
            focus: ['hash', 'b3', 'b7', 'b8'],
            nodeState: { hash: { tone: 'error', badge: '"fox": 3, 7, 8' }, ...bits(afterDog, { 3: { tone: 'warn', badge: '1 (dog)' }, 7: { tone: 'warn', badge: '1 (cat)' }, 8: { tone: 'warn', badge: '1 (dog)' } }) },
            packets: [
              { path: ['hash', 'b3'], label: 'check', tone: 'error' },
              { path: ['hash', 'b7'], label: 'check', tone: 'error' },
              { path: ['hash', 'b8'], label: 'check', tone: 'error' },
            ],
            inspect: [{ label: 'Lookup', content: 'bit 3 = 1   (set by "dog")\nbit 7 = 1   (set by "cat")\nbit 8 = 1   (set by "dog")\n=> probably present, but WRONG' }],
          },
          {
            title: 'Why you cannot delete "cat"',
            caption: 'To remove "cat" you would clear bits 1, 4 and 7. But bit 4 also belongs to "dog". Clearing it would make "dog" look absent: a **false negative**, the one mistake a Bloom filter promises never to make. So plain Bloom filters do not support deletion.',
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
      text: 'A **counting Bloom filter** replaces each bit with a small counter. Adding increments the k counters and deleting decrements them, so shared positions are handled correctly. The price is several times more memory than a plain bit array.',
    },
    { kind: 'heading', text: 'How wrong, and how small?' },
    {
      kind: 'text',
      text: 'With **n** items in **m** bits and **k** hash functions, the chance of a false positive is approximately\n\n**p ≈ (1 − e^(−kn/m))^k**\n\nHere e is a math constant, about 2.718. You do not need to work this out by hand: the table below gives the useful values.\n\nIntuitively: after n items, the share of bits still 0 is about e^(−kn/m), so a random lookup has probability about (1 − e^(−kn/m)) of hitting a 1 at each of its k positions. More bits per item lowers p. For a given number of bits per item, the best k is about (m/n) × 0.69: too few hash functions and each lookup checks too little, too many and the array fills with 1s.',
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
      text: 'Back to the crawler: 1 billion URLs at 10 bits each is 10 billion bits, about **1.25 GB**, for a false-positive rate under 1%. Storing the URLs themselves would take around 60 GB. The occasional false positive means the crawler skips a page it has not actually seen, which is usually an acceptable loss.',
    },
    { kind: 'heading', text: 'Try it' },
    {
      kind: 'text',
      text: 'Add words, check others, and watch the bits fill up. Then change the number of bits and hash functions and see how the false-positive rate responds.',
    },
    { kind: 'lab', lab: 'bloom-filter' },
    {
      kind: 'list',
      items: [
        '**Skipping disk reads.** Databases built on LSM trees (which write data into many immutable sorted files on disk), such as Cassandra, RocksDB and HBase, keep a Bloom filter for each file. A read for a key that is not in a file is usually answered by the filter, without touching the disk. Cassandra lets you set the false-positive rate for each table, and the default for most tables is 1%.',
        '**Protecting against [cache penetration](lesson:cache-invalidation-and-eviction).** If clients request keys that do not exist, every request misses the [cache](lesson:caching-fundamentals) and hits the database. A Bloom filter of all existing keys rejects most of these requests before they reach either.',
        '**"Have we seen this before?"** Crawlers checking URLs, feeds avoiding showing the same item twice, and systems checking whether a password is on a list of known leaked passwords.',
      ],
    },
    {
      kind: 'think',
      question: 'You use a Bloom filter to skip database lookups for keys that do not exist. Which kind of error can it cause, and what happens when it does?',
      answer:
        'Only false positives: the filter says a missing key "probably exists", so you do the database lookup and find nothing. That costs one wasted query, nothing worse. It can never say "definitely not" for a key that exists (no false negatives), so it never hides real data. That asymmetry is why Bloom filters fit this job so well. The one thing to get right is keeping the filter up to date when new keys are created.',
    },
    { kind: 'heading', text: 'HyperLogLog: counting distinct items' },
    {
      kind: 'text',
      text: 'How many **different** users visited today? The exact answer needs a set of every user id, which grows with the number of users. **HyperLogLog** estimates the count in a small, fixed amount of memory.\n\nThe idea: hash each item to a random-looking binary number, written in 0s and 1s. Then count the zeros it starts with: `0001 0110…` starts with three. It is like flipping coins. Ten tails in a row is rare, so someone who reports a run of ten has probably flipped many times.\n\nAbout half of all hashes start with at least one zero bit, a quarter with at least two, and about 1 in 1,024 with at least ten. So if the longest run of leading zeros you have seen is ten, you have probably seen on the order of a thousand distinct items. Repeated items hash to the same value, so duplicates change nothing.\n\nOne such observation is very noisy, so HyperLogLog splits the hashes into many buckets (registers), tracks the longest run in each, and combines them with a carefully corrected average.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Redis has HyperLogLog built in. Each key uses at most about 12 KB, with a standard error of about 0.81%, whether it has counted ten items or a billion.',
      code: 'PFADD visitors:2026-03-14 user:42 user:7 user:42 user:19\n(integer) 1\n\nPFCOUNT visitors:2026-03-14\n(integer) 3\n\n# Weekly uniques: merge seven daily counters\nPFMERGE visitors:week-11 visitors:2026-03-09 ... visitors:2026-03-15',
    },
    {
      kind: 'text',
      text: 'A standard error of 0.81% means most estimates are within about 1% of the true count. For 2 million real visitors, expect an answer like 1.98 or 2.02 million.\n\nTwo HyperLogLogs can be merged into one that counts the union, which is why daily counters can be combined into weekly ones without double-counting a user who came back. What you cannot do is list the items or ask whether a particular one was counted.',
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
      text: 'To find **heavy hitters**, the most frequent items in a stream (trending hashtags, the IP addresses sending the most requests), you need a count per item. A **Count-Min sketch** keeps a small grid of counters: **d** rows, each with **w** counters and its own hash function. To record an item, hash it once per row and increment one counter in each row. To estimate its count, look up the same d counters and take the **minimum**.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'A Count-Min sketch with 3 rows of 8 counters. "#ai" has really been seen 5 times and "#cats" 2 times, but they share a counter in row 1.',
      code: '          col: 0  1  2  3  4  5  6  7\nrow 1  (h1):   0  0  7  0  0  0  0  0    #ai -> col 2, #cats -> col 2\nrow 2  (h2):   0  0  0  0  0  5  2  0    #ai -> col 5, #cats -> col 6\nrow 3  (h3):   5  0  0  0  2  0  0  0    #ai -> col 0, #cats -> col 4\n\nestimate(#ai)   = min(7, 5, 5) = 5    (true count 5)\nestimate(#cats) = min(7, 2, 2) = 2    (true count 2)',
    },
    {
      kind: 'text',
      text: 'Counters only ever go up, and every occurrence of an item increments all of its counters, so each counter is at least the item’s true count. Collisions can only add to a counter. That is why a Count-Min sketch **can overestimate but never underestimates**. Taking the minimum picks the row with the fewest collisions. Wider rows mean smaller overestimates; more rows make a large error less likely. For a top-10 list, a sketch is usually paired with a small list of the current leaders. That list is often a **heap**, a structure that keeps the smallest leader on top so it is quick to replace.',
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
    'A **Bloom filter** sets k bits per item; a lookup with any 0 bit means **definitely not present**, all 1s means **probably present**. False positives happen; false negatives never do.',
    'The false-positive rate is about (1 − e^(−kn/m))^k; roughly 10 bits per item gives under 1%. Plain Bloom filters cannot delete; counting Bloom filters can, at a memory cost.',
    '**HyperLogLog** estimates distinct counts in fixed memory (about 12 KB with about 0.81% standard error in Redis) and can be merged.',
    'A **Count-Min sketch** estimates frequencies for heavy hitters; it can overestimate but never underestimates.',
  ],
  explainIt:
    'When exact answers would need memory proportional to the data, I reach for probabilistic structures. A Bloom filter hashes each item to k bits in a bit array. If any of an item’s bits is 0 it was definitely never added, and if all are 1 it probably was. So there are false positives but never false negatives, and about 10 bits per item gives under 1% errors. Databases use them to skip disk reads for missing keys, and caches use them to block lookups for keys that do not exist. For unique counts I would use HyperLogLog, which Redis implements in about 12 KB with roughly 0.81% error, and for trending items a Count-Min sketch, which only ever overestimates.',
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
