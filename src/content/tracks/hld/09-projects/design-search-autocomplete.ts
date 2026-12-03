import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Trie diagram (800 x 400): a small slice of the trie, the "pa" branch
// ---------------------------------------------------------------------------

const trieNode = (id: string, label: string, x: number, y: number, info: string): DiagramNode => ({
  id,
  label,
  sublabel: 'has top 5',
  kind: 'generic',
  x,
  y,
  w: 116,
  info,
});

const tRoot = trieNode('root', '(root)', 70, 200, 'The empty prefix. Every query starts here, and each letter typed moves one step down.');
const tP = trieNode('p', 'p', 225, 200, 'Every query that starts with "p". Its list is the five most popular of all of them: potato, paneer, pizza base, paracetamol, pakora mix.');
const tPa = trieNode('pa', 'pa', 380, 200, 'Queries starting with "pa". Its list was built from the lists of its children, so it never has to look further down.');
const tPan = trieNode('pan', 'pan', 540, 110, 'Queries starting with "pan": paneer, paneer tikka masala, pancake mix, panko breadcrumbs and pantry jars.');
const tPar = trieNode('par', 'par', 540, 290, 'Queries starting with "par": paracetamol, paratha, parsley and parchment paper. Fewer than five match, so the list is shorter.');
const tPane = trieNode('pane', 'pane', 710, 110, 'Queries starting with "pane": paneer and paneer tikka masala. Deeper nodes (pane → panee → paneer) are not drawn.');
const tPara = trieNode('para', 'para', 710, 290, 'Queries starting with "para": paracetamol and paratha.');

const trieEdges: DiagramEdge[] = [
  { id: 'root-p', from: 'root', to: 'p' },
  { id: 'p-pa', from: 'p', to: 'pa' },
  { id: 'pa-pan', from: 'pa', to: 'pan' },
  { id: 'pa-par', from: 'pa', to: 'par' },
  { id: 'pan-pane', from: 'pan', to: 'pane' },
  { id: 'par-para', from: 'par', to: 'para' },
];

const listP = lines('1. potato          98,300', '2. paneer          80,900', '3. pizza base      66,000', '4. paracetamol     61,200', '5. pakora mix      39,900');
const listPa = lines('1. paneer          80,900', '2. paracetamol     61,200', '3. pakora mix      39,900', '4. pasta           35,400', '5. papad           22,100');
const listPan = lines(
  '1. paneer               80,900',
  '2. paneer tikka masala  15,300',
  '3. pancake mix           9,700',
  '4. panko breadcrumbs     4,200',
  '5. pantry jars           2,800',
);

// ---------------------------------------------------------------------------
// Architecture and pipeline nodes
// ---------------------------------------------------------------------------

const browser: DiagramNode = {
  id: 'browser',
  label: 'App',
  sublabel: 'search box',
  kind: 'mobile',
  x: 70,
  y: 100,
  w: 116,
  info: 'Meera’s grocery app. It sends the prefix after a short pause in typing, keeps recent answers in memory, and mixes in her own recent searches.',
};

const cdn: DiagramNode = {
  id: 'cdn',
  label: 'CDN',
  sublabel: 'edge cache',
  kind: 'cdn',
  x: 235,
  y: 100,
  w: 116,
  info: 'Caches suggestion responses near users for a few minutes ([CDN](lesson:content-delivery-networks)). Popular short prefixes like "pa" are asked thousands of times a minute, so most never reach our servers.',
};

const servers: DiagramNode = {
  id: 'servers',
  label: 'Suggest servers',
  sublabel: 'trie in memory',
  kind: 'server',
  x: 610,
  y: 100,
  w: 164,
  info: 'Identical replicas, each holding the whole trie in memory. A lookup walks a few nodes and reads a stored list, so each request takes microseconds of work.',
};

const searchSvc: DiagramNode = {
  id: 'search',
  label: 'Search service',
  sublabel: 'runs the search',
  kind: 'search',
  x: 235,
  y: 240,
  w: 156,
  info: 'Runs the actual product search when Meera presses enter ([search](lesson:search-and-inverted-indexes)). It also writes one log line per search, which is where suggestions come from.',
};

const logs: DiagramNode = {
  id: 'logs',
  label: 'Search logs',
  sublabel: 'one line per search',
  kind: 'queue',
  x: 235,
  y: 380,
  w: 172,
  info: 'An append-only log of every submitted search: time, query text, language and region, with no user identity ([event streaming](lesson:pub-sub-and-event-streaming)).',
};

const aggregator: DiagramNode = {
  id: 'agg',
  label: 'Aggregator',
  sublabel: 'hourly batch',
  kind: 'worker',
  x: 425,
  y: 380,
  w: 130,
  info: 'A [batch job](lesson:batch-and-stream-processing) that runs every hour. It counts how often each query was searched over the last 7 days, weighting recent days more.',
};

const builder: DiagramNode = {
  id: 'builder',
  label: 'Trie builder',
  sublabel: 'top 5 per node',
  kind: 'worker',
  x: 610,
  y: 380,
  w: 140,
  info: 'Turns the scored queries into a trie and computes the top 5 list at every node, from the bottom up. Then it writes the result as one snapshot file.',
};

const snapshots: DiagramNode = {
  id: 'snap',
  label: 'Snapshots',
  sublabel: 'versioned files',
  kind: 'storage',
  x: 610,
  y: 240,
  w: 146,
  info: 'Each finished trie is saved as a versioned file in [object storage](lesson:object-storage), such as `trie-2026-12-03T14.bin`. Servers load the newest good one, and older ones stay for rollback.',
};

const blocklist: DiagramNode = {
  id: 'block',
  label: 'Blocklist',
  sublabel: 'unsafe terms',
  kind: 'auth',
  x: 425,
  y: 240,
  w: 130,
  info: 'Terms that must never be suggested: hateful, sexual, violent or dangerous phrases, and anything that looks like personal data. The builder drops them, and servers re-check every answer.',
};

const archEdges: DiagramEdge[] = [
  { id: 'b-s', from: 'browser', to: 'servers', curve: -50 },
  { id: 'b-cdn', from: 'browser', to: 'cdn' },
  { id: 'cdn-s', from: 'cdn', to: 'servers' },
  { id: 'b-search', from: 'browser', to: 'search' },
  { id: 'search-logs', from: 'search', to: 'logs' },
  { id: 'logs-agg', from: 'logs', to: 'agg' },
  { id: 'agg-builder', from: 'agg', to: 'builder' },
  { id: 'builder-snap', from: 'builder', to: 'snap' },
  { id: 'snap-s', from: 'snap', to: 'servers' },
  { id: 'block-builder', from: 'block', to: 'builder' },
  { id: 'block-s', from: 'block', to: 'servers' },
];

// Key flow layout (800 x 330)
const kfApp: DiagramNode = { ...browser, y: 165 };
const kfCdn: DiagramNode = { ...cdn, y: 165 };
const lb: DiagramNode = {
  id: 'lb',
  label: 'Load balancer',
  sublabel: 'health checks',
  kind: 'loadbalancer',
  x: 405,
  y: 165,
  w: 150,
  info: 'Spreads CDN misses across the suggest servers ([load balancers](lesson:load-balancers)). It checks each server every few seconds and stops sending requests to one that fails.',
};
const s1: DiagramNode = {
  id: 's1',
  label: 'Server 1',
  sublabel: 'full trie',
  kind: 'server',
  x: 640,
  y: 80,
  w: 136,
  info: 'One of six identical suggest servers. Each holds the whole trie in memory, so any of them can answer any prefix.',
};
const s2: DiagramNode = { ...s1, id: 's2', label: 'Server 2', y: 250, info: 'Another identical replica. When Server 1 fails, it answers the same prefixes with the same lists.' };

const kfEdges: DiagramEdge[] = [
  { id: 'app-cdn', from: 'browser', to: 'cdn' },
  { id: 'cdn-lb', from: 'cdn', to: 'lb' },
  { id: 'lb-s1', from: 'lb', to: 's1' },
  { id: 'lb-s2', from: 'lb', to: 's2' },
];

// Pipeline layout (800 x 340)
const pLogs: DiagramNode = { ...logs, x: 100, y: 90 };
const pAgg: DiagramNode = { ...aggregator, x: 100, y: 260 };
const pBuilder: DiagramNode = { ...builder, x: 330, y: 260 };
const pBlock: DiagramNode = { ...blocklist, x: 330, y: 90 };
const pSnap: DiagramNode = { ...snapshots, x: 560, y: 260 };
const pServers: DiagramNode = { ...servers, x: 560, y: 90 };

const pipeEdges: DiagramEdge[] = [
  { id: 'logs-agg', from: 'logs', to: 'agg' },
  { id: 'agg-builder', from: 'agg', to: 'builder' },
  { id: 'block-builder', from: 'block', to: 'builder' },
  { id: 'builder-snap', from: 'builder', to: 'snap' },
  { id: 'snap-s', from: 'snap', to: 'servers' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s raining in Pune, and Meera wants to make pakoras. She opens her grocery app and types "pa". Before she can type a third letter, a list drops down: paneer, paracetamol, pakora mix, pasta, papad. She taps pakora mix. Two letters, one tap, done.\n\nThat list has a deadline. If it appears after she has finished typing, it’s useless. So it must come back in well under a tenth of a second, for every letter, for millions of people typing at once. It must also be the *right* list: popular searches, today’s trends (it’s monsoon, so pakora mix is climbing), and nothing offensive.\n\nThis feature is called **autocomplete**, or typeahead. Let’s design it with the [nine-step framework](lesson:system-design-framework).',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Signboards at every junction',
      text: 'Imagine driving into a city where every junction has a signboard listing the five most visited places down that road. You don’t need to explore every street to find the popular spots. At each turn you read one board, and the board gets more specific the further you go.\n\nEvery night, the city counts how many cars went where and repaints the boards. And if a place turns out to be unsafe, a worker can tape over its name on the spot, without waiting for the night crew.',
    },
    {
      kind: 'table',
      caption: 'Each part of the road trip has a partner in the design.',
      columns: ['On the road', 'In autocomplete'],
      rows: [
        ['Each junction', 'A node in the trie: one prefix, like "pa"'],
        ['Turning onto the next road', 'Typing the next letter'],
        ['The board with five destinations', 'The **top 5 list** stored at that node'],
        ['Counting cars and repainting at night', 'Counting searches from logs and rebuilding the trie in a batch'],
        ['Taping over an unsafe name', 'The blocklist, checked on every answer'],
      ],
    },
    {
      kind: 'text',
      text: '**Don’t search for the answer while the user types. Have it waiting at every junction.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Prefix', meaning: 'The letters typed so far, like "pa". Suggestions are queries that start with it.' },
        { term: 'Trie', meaning: 'A tree where each node stands for a prefix, and each child adds one letter. Also called a prefix tree.' },
        { term: 'Top-K list', meaning: 'The K most popular queries under a node (here K is 5), stored in the node ahead of time.' },
        { term: 'Search log', meaning: 'A record of every search people actually submitted. Suggestions are counted from it.' },
        { term: 'Snapshot', meaning: 'A complete, read-only copy of the trie saved as one file, which servers load into memory.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Out of scope: spelling correction, suggestions with images or prices, and the search results page itself.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', 'For each prefix, return up to **5 suggestions** (configurable up to 10), most popular first.'],
        ['Functional', 'Rank by how often people searched, with **recent trends** counting more.'],
        ['Functional', 'Never suggest **unsafe** terms, and remove a reported term within minutes.'],
        ['Functional', 'Optionally put the user’s own recent searches first.'],
        ['Latency', 'Under **100 ms** from keystroke to list at p99, so under about 10 ms inside our servers ([percentiles](lesson:latency-and-throughput)).'],
        ['Freshness', 'A new trend shows up within about an hour.'],
        ['Availability', 'High, but failure is soft: if suggestions stop, the search box still works.'],
        ['Scale', '50 million daily users, each searching a few times a day.'],
      ],
    },
    {
      kind: 'think',
      question: 'Why does autocomplete get a 100 ms target when a full search may take 300 ms?',
      answer:
        'Because people type fast. Someone typing 60 words a minute presses about five keys a second, one every 200 ms. A suggestion that takes longer arrives for a prefix the user has already typed past. A search result is something people wait for after pressing enter. A suggestion is only useful if it beats the next keystroke.',
    },
    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'These numbers are assumptions for this exercise, not facts about any real service. The method is [back-of-the-envelope estimation](lesson:back-of-the-envelope).',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Assumptions first, then the arithmetic. All results are rounded.',
      code: `Assumptions
  Daily users          50 million
  Searches             6 per user per day
  Requests per search  ~5 (the app waits for short pauses,
                       so not every letter sends one)
  Peak                 3× the average
  Answered by caches   ~60% (browser + CDN)
  Queries kept         10 million (searched 5+ times in 7 days)
  Trie                 ~5 new nodes per kept query
                       ~100 bytes per node (children + top 5 ids)
  One server           ~10,000 requests per second (measure it)

Searches   50M × 6 = 300M per day
Requests   300M × 5 = 1.5B per day ÷ 86,400 ≈ 17,000/s
           peak ≈ 3 × 17,000 ≈ 52,000/s
Servers    52,000 × 40% reach us ≈ 21,000/s ÷ 10,000
           ≈ 2.1, so 3 servers at peak; run 6 for failures
Trie       10M × 5 = 50M nodes × 100 B = 5 GB
Strings    10M × ~20 B = 200 MB
Logs       300M × ~100 B = 30 GB per day`,
    },
    {
      kind: 'text',
      text: 'Two things stand out. **The whole trie is about 5 GB**, which fits in the memory of one ordinary server. So we don’t need to split it to start with: we copy it to several servers for throughput and for failures. And **requests are bursty and repetitive**. Thousands of people type "pa" every minute and get the same answer, which makes caching in the browser and at the CDN very effective.\n\n**The data is small and the questions repeat. Keep it in memory and cache the answers.**',
    },
    { kind: 'heading', text: 'API' },
    {
      kind: 'code',
      language: 'http',
      caption: 'One read-only endpoint. The response is the same for everyone who types "pa", so caches can share it.',
      code: `GET /v1/suggest?q=pa&limit=5&lang=en HTTP/1.1
Host: suggest.grocery.example

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: public, max-age=60, s-maxage=600

{
  "prefix": "pa",
  "suggestions": ["paneer", "paracetamol", "pakora mix",
                  "pasta", "papad"]
}`,
    },
    {
      kind: 'text',
      text: 'The `Cache-Control` header does a lot of work here. `max-age=60` lets the browser reuse the answer for a minute, so backspacing to "pa" again costs nothing. `s-maxage=600` applies only to shared caches such as a CDN, and overrides `max-age` there, so the CDN may keep it for ten minutes. `public` says plainly that shared caches may store it.\n\nSuggestions are lowercase and normalized: "Pa", "pa " and "PA" all become `pa` before lookup, so they share one cache entry and one trie node.',
    },
    { kind: 'heading', text: 'Data model: a trie with the answers stored inside' },
    {
      kind: 'text',
      text: 'The obvious first idea is a database table of queries and counts, and a query like `WHERE query LIKE \'pa%\' ORDER BY count DESC LIMIT 5`. With the right index on the query text, finding the matches is fast. Sorting them isn’t: "p" matches hundreds of thousands of queries, and every keystroke would sort them all again.\n\nA **trie** fixes the first half. Each node is a prefix, and each child adds one letter: root, then `p`, then `pa`, then `pan`. Finding the node for any prefix takes as many steps as the prefix has letters, no matter how many queries there are.\n\nThe second half is the trick that makes autocomplete fast. **Store the top 5 queries in every node, ahead of time.** Then a lookup is: walk down a few nodes, read the list, done. No sorting, no scanning, while the user waits.',
    },
    {
      kind: 'code',
      language: 'ts',
      caption: 'A sketch of the trie node and the lookup. Scores and the lists are filled in by the builder, never at request time.',
      code: `interface TrieNode {
  children: Map<string, TrieNode>; // next letter → child node
  top: number[];                   // ids of the top 5 queries under this prefix
}

function suggest(root: TrieNode, prefix: string): number[] {
  let node = root;
  for (const letter of prefix) {
    const next = node.children.get(letter);
    if (!next) return [];          // nobody has searched this prefix
    node = next;
  }
  return node.top;                 // already sorted, already cut to 5
}`,
    },
    {
      kind: 'text',
      text: 'The loop runs once per letter typed, so "pan" costs three map lookups, and then `top` is returned as it is. If a letter has no child, nobody has searched that prefix, and the answer is an empty list. The query texts live in a separate array indexed by id, so each text is stored once, not once per node it appears in.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Typing "pan" into the trie',
        width: 800,
        height: 400,
        nodes: [tRoot, tP, tPa, tPan, tPar, tPane, tPara],
        edges: trieEdges,
        steps: [
          {
            title: 'A slice of the trie',
            caption: 'This is a small part of the trie, the "pa" branch, built from the last week of searches. Every node already holds its own top 5 list. We’ll first see where those lists came from, then follow Meera typing.',
            focus: ['root', 'p', 'pa', 'pan', 'par', 'pane', 'para'],
          },
          {
            title: 'Lists are built from the bottom up',
            caption: 'The builder fills the deepest nodes first. Each parent then merges its children’s lists (plus the query that ends right at it, if there is one) and keeps the best five. So `pa` only has to look at `pan`, `par` and its other children, never at every query below it.',
            focus: ['pa', 'pan', 'par', 'pane', 'para'],
            activeEdges: ['pa-pan', 'pa-par', 'pan-pane', 'par-para'],
            packets: [
              { path: ['pane', 'pan', 'pa'], label: 'top 5', tone: 'data' },
              { path: ['para', 'par', 'pa'], label: 'top 5', tone: 'data' },
            ],
            inspect: [{ label: 'Merged list at "pa"', content: listPa }],
          },
          {
            title: 'Meera types "p"',
            caption: 'One step down from the root. The `p` node’s list covers every query starting with "p", including potato and pizza base from branches not drawn here.',
            focus: ['root', 'p'],
            activeEdges: ['root-p'],
            nodeState: { p: { tone: 'ok', badge: 'read list' } },
            packets: [{ path: ['root', 'p'], label: 'p', tone: 'data' }],
            inspect: [{ label: 'Top 5 at "p" (score)', content: listP }],
          },
          {
            title: 'She types "a"',
            caption: 'One more step. The list at `pa` is the one Meera saw drop down: pakora mix is third, pushed up by this week’s rain.',
            focus: ['p', 'pa'],
            activeEdges: ['p-pa'],
            nodeState: { pa: { tone: 'ok', badge: 'read list' } },
            packets: [{ path: ['p', 'pa'], label: 'a', tone: 'data' }],
            inspect: [{ label: 'Top 5 at "pa" (score)', content: listPa }],
          },
          {
            title: 'She types "n"',
            caption: 'Down to `pan`. Three letters, three steps, one list read. It would cost the same with ten million queries in the trie, because the work depends on the prefix, not the data.',
            focus: ['pa', 'pan'],
            activeEdges: ['pa-pan'],
            nodeState: { pan: { tone: 'ok', badge: 'read list' } },
            packets: [{ path: ['pa', 'pan'], label: 'n', tone: 'data' }],
            inspect: [{ label: 'Top 5 at "pan" (score)', content: listPan }],
          },
          {
            title: 'Without stored lists',
            caption: 'Suppose nodes kept no lists. To answer "p", the server would visit every query under `p` (easily hundreds of thousands of our 10 million) and sort them by score, on every keystroke. The stored lists move that work to the builder, once an hour.',
            focus: ['p', 'pa', 'pan', 'par', 'pane', 'para'],
            nodeState: { p: { tone: 'warn', badge: 'scan subtree' } },
          },
          {
            title: 'A prefix nobody searched',
            caption: 'Meera slips and types "panx". The `pan` node has no child for "x", so the answer is an empty list and the dropdown closes. Searching for "panx" itself still works: it just has no suggestions.',
            focus: ['pan'],
            nodeState: { pan: { tone: 'warn', badge: 'no child "x"' } },
            inspect: [{ label: 'Lookup', content: lines('suggest("panx")', '  root → p → pa → pan → (no "x")', '  return []') }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The lists cost memory: five ids in every one of 50 million nodes is part of the 100 bytes per node in our estimate. They also make updates expensive, since one query’s new count can change the list at every node along its path. That’s why the trie is rebuilt in batches rather than edited on every search.\n\n**Pay for the sorting once an hour, so no one pays for it while typing.**',
    },
    { kind: 'heading', text: 'Architecture, built up step by step' },
    {
      kind: 'text',
      text: 'The design has two halves that never wait for each other. The **serving path** answers keystrokes from memory. The **building path** turns search logs into a new trie every hour. We’ll add one piece at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the autocomplete system',
        width: 800,
        height: 440,
        nodes: [
          browser,
          { ...cdn, hidden: true },
          servers,
          { ...searchSvc, hidden: true },
          { ...logs, hidden: true },
          { ...aggregator, hidden: true },
          { ...builder, hidden: true },
          { ...snapshots, hidden: true },
          { ...blocklist, hidden: true },
        ],
        edges: archEdges.map((e) => (e.id === 'b-s' ? e : { ...e, hidden: true })),
        steps: [
          {
            title: 'Start with one server and a trie',
            caption: 'The app sends each prefix to a server that holds the trie in memory and replies with the stored list. This already answers in a few milliseconds. But where does the trie come from, and who keeps it current?',
            focus: ['browser', 'servers'],
            activeEdges: ['b-s'],
            nodeState: { servers: { badge: '1 server' } },
          },
          {
            title: 'Log every search',
            caption: 'Suggestions come from what people actually searched. When Meera presses enter, the search service runs her search and appends one line to the search logs.',
            show: ['search', 'logs', 'b-search', 'search-logs'],
            focus: ['browser', 'search', 'logs'],
            activeEdges: ['b-search', 'search-logs'],
            packets: [
              { path: ['browser', 'search'], label: 'search' },
              { path: ['search', 'logs'], label: 'log line', tone: 'event', delay: 1 },
            ],
          },
          {
            title: 'Count searches every hour',
            caption: 'An hourly batch job reads the last 7 days of logs and computes a score for every query, with recent days counting more. That’s how a monsoon favourite climbs within hours.',
            show: ['agg', 'logs-agg'],
            focus: ['logs', 'agg'],
            activeEdges: ['logs-agg'],
            packets: [{ path: ['logs', 'agg'], label: '7 days of logs', tone: 'data' }],
          },
          {
            title: 'Build the trie and save a snapshot',
            caption: 'The builder turns the scored queries into a trie with a top 5 list at every node, and saves it as one versioned file. Nothing on the serving path waits for this.',
            show: ['builder', 'snap', 'agg-builder', 'builder-snap'],
            focus: ['agg', 'builder', 'snap'],
            activeEdges: ['agg-builder', 'builder-snap'],
            packets: [{ path: ['agg', 'builder', 'snap'], label: 'scores → trie', tone: 'data' }],
          },
          {
            title: 'Servers load the snapshot, many copies',
            caption: 'Every server downloads the newest snapshot and swaps it in. The trie is only about 5 GB, so each server can hold all of it. We run six identical replicas: three for the peak, three spare for failures.',
            show: ['snap-s'],
            focus: ['snap', 'servers'],
            activeEdges: ['snap-s'],
            nodeState: { servers: { badge: '6 replicas' } },
            packets: [{ path: ['snap', 'servers'], label: 'trie-…T14.bin', tone: 'data' }],
          },
          {
            title: 'Add a blocklist',
            caption: 'Some searches must never be suggested. The builder drops blocked terms, and servers check every answer against the same list, so a newly reported term disappears without waiting for the next build.',
            show: ['block', 'block-builder', 'block-s'],
            focus: ['block', 'builder', 'servers'],
            activeEdges: ['block-builder', 'block-s'],
          },
          {
            title: 'Put a CDN in front',
            caption: 'Answers are the same for everyone, so a CDN can cache them near users. Popular prefixes are answered at the edge in a few milliseconds and never reach our servers. Only misses travel on.',
            show: ['cdn', 'b-cdn', 'cdn-s'],
            hide: ['b-s'],
            focus: ['browser', 'cdn', 'servers'],
            activeEdges: ['b-cdn', 'cdn-s'],
          },
          {
            title: 'The complete design',
            caption: 'Top row: the serving path, all memory and caches. Bottom: the building path, logs to snapshot once an hour. The only thing they share is a file, so a slow build never slows a keystroke.',
            focus: ['browser', 'cdn', 'servers', 'search', 'logs', 'agg', 'builder', 'snap', 'block'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Serve from memory, build in batches, and connect the two with a file.**',
    },
    { kind: 'heading', text: 'Key flow: Meera types "pan"' },
    {
      kind: 'text',
      text: 'Let’s follow real keystrokes. "pa" is answered by the CDN, "pan" goes all the way to a server, and then a server crashes while Meera keeps typing.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From keystroke to suggestions',
        width: 800,
        height: 330,
        nodes: [kfApp, kfCdn, lb, s1, s2],
        edges: kfEdges,
        steps: [
          {
            title: 'Wait for a pause',
            caption: 'Meera types "p", then "a" 60 ms later. The app doesn’t send a request per letter. It waits until she pauses for about 80 ms, then sends one request for "pa". Fewer requests, and none for prefixes she has already typed past.',
            focus: ['browser'],
            nodeState: { browser: { tone: 'busy', badge: 'typed: pa' } },
            inspect: [
              {
                label: 'In the app',
                content: lines(
                  '19:02:10.000  "p"   wait for a pause',
                  '19:02:10.060  "a"   wait for a pause',
                  '19:02:10.140  80 ms, no key → send q=pa',
                ),
              },
            ],
          },
          {
            title: 'Ask the CDN',
            caption: 'The app has no recent answer for "pa" in memory, so it sends the request. It reaches the nearest CDN location first.',
            focus: ['browser', 'cdn'],
            activeEdges: ['app-cdn'],
            packets: [{ path: ['browser', 'cdn'], label: 'GET ?q=pa' }],
            inspect: [{ label: 'HTTP request', content: lines('GET /v1/suggest?q=pa&limit=5&lang=en HTTP/1.1', 'Host: suggest.grocery.example') }],
          },
          {
            title: 'CDN hit',
            caption: 'Hundreds of people in Pune typed "pa" in the last few minutes, so the CDN already has the answer. It replies in a few milliseconds, and the list drops down under Meera’s thumb.',
            focus: ['browser', 'cdn'],
            activeEdges: ['app-cdn'],
            nodeState: { cdn: { tone: 'ok', badge: 'hit' }, browser: { tone: 'ok', badge: '5 suggestions' } },
            packets: [{ path: ['cdn', 'browser'], label: '200 + 5 items', tone: 'response' }],
            inspect: [
              {
                label: 'HTTP response',
                content: lines(
                  'HTTP/1.1 200 OK',
                  'Cache-Control: public, max-age=60, s-maxage=600',
                  'Age: 212',
                  '',
                  '{"prefix":"pa","suggestions":["paneer",',
                  ' "paracetamol","pakora mix","pasta","papad"]}',
                ),
              },
            ],
          },
          {
            title: 'She types "n": a CDN miss',
            caption: 'Meera types "n" and pauses. Fewer people have typed "pan" through this CDN location in the last ten minutes, so it has no copy and forwards the request to our load balancer.',
            focus: ['browser', 'cdn', 'lb'],
            activeEdges: ['app-cdn', 'cdn-lb'],
            nodeState: { cdn: { tone: 'warn', badge: 'miss' } },
            packets: [{ path: ['browser', 'cdn', 'lb'], label: 'GET ?q=pan' }],
          },
          {
            title: 'A server looks it up',
            caption: 'The load balancer picks Server 1. It normalizes the prefix, walks root → p → a → n, reads the stored list, and checks each entry against the blocklist. All of that takes microseconds.',
            focus: ['lb', 's1'],
            activeEdges: ['lb-s1'],
            nodeState: { s1: { tone: 'busy', badge: 'walk trie' } },
            packets: [{ path: ['lb', 's1'], label: 'GET ?q=pan' }],
            inspect: [{ label: 'On Server 1', content: lines('normalize("pan")      → "pan"', 'walk root → p → a → n  3 steps', 'top list at "pan"     5 entries', 'blocklist check       5 of 5 allowed') }],
          },
          {
            title: 'The answer travels back',
            caption: 'Server 1 replies with the list and the same `Cache-Control` header. On its way back, the CDN keeps a copy for the next ten minutes, so the next person to type "pan" nearby gets it from the edge.',
            focus: ['s1', 'lb', 'cdn', 'browser'],
            activeEdges: ['lb-s1', 'cdn-lb', 'app-cdn'],
            nodeState: { cdn: { tone: 'ok', badge: 'stored 10 min' }, browser: { tone: 'ok', badge: '5 suggestions' } },
            packets: [{ path: ['s1', 'lb', 'cdn', 'browser'], label: '200 + 5 items', tone: 'response' }],
            inspect: [{ label: 'Response body', content: lines('{"prefix":"pan","suggestions":["paneer",', ' "paneer tikka masala","pancake mix",', ' "panko breadcrumbs","pantry jars"]}') }],
          },
          {
            title: 'Server 1 crashes',
            caption: 'Meera types "e". At that moment the suggest process on Server 1 crashes. The load balancer’s request for "pane" is refused, because nothing is listening on that port any more.',
            focus: ['lb', 's1'],
            activeEdges: ['lb-s1'],
            nodeState: { s1: { tone: 'error', badge: 'down' } },
            packets: [
              { path: ['browser', 'cdn', 'lb', 's1'], label: 'GET ?q=pane' },
              { path: ['s1', 'lb'], label: 'refused', tone: 'error', delay: 3 },
            ],
          },
          {
            title: 'Retry on another replica',
            caption: 'A suggestion request only reads, so trying it again elsewhere is safe. The load balancer resends it to Server 2, which holds the same trie and gives the same answer. Its health checks will soon take Server 1 out of rotation.',
            focus: ['lb', 's2'],
            activeEdges: ['lb-s2'],
            nodeState: { s1: { tone: 'error', badge: 'down' }, s2: { tone: 'busy', badge: 'walk trie' } },
            packets: [{ path: ['lb', 's2'], label: 'GET ?q=pane' }],
          },
          {
            title: 'Meera never noticed',
            caption: 'Server 2’s answer reaches Meera a few milliseconds later than usual. The list now shows paneer and paneer tikka masala.',
            focus: ['s2', 'lb', 'cdn', 'browser'],
            activeEdges: ['lb-s2', 'cdn-lb', 'app-cdn'],
            nodeState: { s1: { tone: 'error', badge: 'down' }, browser: { tone: 'ok', badge: '2 suggestions' } },
            packets: [{ path: ['s2', 'lb', 'cdn', 'browser'], label: '200 + 2 items', tone: 'response' }],
          },
          {
            title: 'If every server were down',
            caption: 'Even then, the app would just close the dropdown after a short timeout. Meera can still type "paneer" and press enter, because search doesn’t depend on suggestions. Autocomplete is built to fail quietly.',
            focus: ['browser'],
            nodeState: { browser: { tone: 'warn', badge: 'no dropdown' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'One subtle bug lives in the app, not the servers. Responses can arrive out of order: the answer for "pa" might come back after the answer for "pan" if it took a slower path. The app must remember the newest prefix it asked about and throw away any answer for an older one, or the dropdown will flicker back to stale suggestions.\n\n**Cache the common prefixes at the edge, and let any replica answer the rest.**',
    },
    {
      kind: 'think',
      question: 'The app already has the top 5 for "pan". When Meera types "e", why can’t it just filter that list down to entries starting with "pane"?',
      answer:
        'Sometimes it can, but the result may be wrong. The list for "pan" holds only five queries. A query like "paneer bhurji masala" might be the third most popular under "pane" without being in the top five under "pan". Filtering would hide it. The app can show the filtered list for an instant while the real answer for "pane" is on its way, but it still needs to ask.',
    },
    { kind: 'heading', text: 'Key flow: the hourly rebuild' },
    {
      kind: 'text',
      text: 'Now the other half. Every hour, the building path turns a week of searches into a fresh trie and hands it to the servers. It also has to refuse a bad build.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Search logs to a new snapshot',
        width: 800,
        height: 340,
        nodes: [pLogs, pAgg, pBuilder, pBlock, pSnap, pServers],
        edges: pipeEdges,
        steps: [
          {
            title: 'Searches pile up in the logs',
            caption: 'Every submitted search adds one line. No user id is kept for this purpose: the count for "pakora mix" doesn’t need to know who searched it.',
            focus: ['logs'],
            nodeState: { servers: { badge: 'serving T13' } },
            inspect: [
              {
                label: 'Log lines',
                content: lines(
                  '2026-12-03T13:58:02Z  lang=en  region=pune  "pakora mix"',
                  '2026-12-03T13:58:02Z  lang=en  region=pune  "paneer"',
                  '2026-12-03T13:58:03Z  lang=en  region=kochi "umbrella"',
                ),
              },
            ],
          },
          {
            title: 'Count with recent days weighted more',
            caption: 'At 14:00 the aggregator reads the last 7 days. Each day’s count is multiplied by a weight that halves every 2 days. Paneer is searched steadily. Pakora mix exploded in the last two days, so it scores almost half of paneer with a quarter of the searches.',
            focus: ['logs', 'agg'],
            activeEdges: ['logs-agg'],
            nodeState: { agg: { tone: 'busy', badge: 'counting' }, servers: { badge: 'serving T13' } },
            packets: [{ path: ['logs', 'agg'], label: '7 days of logs', tone: 'data' }],
            inspect: [
              {
                label: 'Score = Σ count × 0.5^(age/2)',
                content: lines(
                  'query        7-day searches   score',
                  'paneer           182,000      80,900',
                  '  26,000 a day × (1 + 0.71 + 0.5 + ... + 0.13)',
                  'pakora mix        47,000      39,900',
                  '  30,000 + 12,000 × 0.71 + 1,000 × (0.5 + ... + 0.13)',
                ),
              },
            ],
          },
          {
            title: 'Keep only queries people share',
            caption: 'Of 61 million different queries this week, most were typed once or twice: typos, oddly specific phrases, sometimes personal details. Only queries searched at least 5 times this week go on, about 10 million.',
            focus: ['agg', 'builder'],
            activeEdges: ['agg-builder'],
            nodeState: { servers: { badge: 'serving T13' } },
            packets: [{ path: ['agg', 'builder'], label: '10.2M scored', tone: 'data' }],
          },
          {
            title: 'Drop blocked terms',
            caption: 'The builder removes every query that matches the blocklist before building. A blocked query never enters the trie, so it can’t appear under any prefix.',
            focus: ['block', 'builder'],
            activeEdges: ['block-builder'],
            nodeState: { builder: { badge: '1,842 removed' }, servers: { badge: 'serving T13' } },
            packets: [{ path: ['block', 'builder'], label: 'blocked terms', tone: 'data' }],
          },
          {
            title: 'Build bottom-up and save',
            caption: 'The builder inserts every query, computes the top 5 lists from the deepest nodes up, and writes one snapshot file named after the hour.',
            focus: ['builder', 'snap'],
            activeEdges: ['builder-snap'],
            nodeState: { servers: { badge: 'serving T13' } },
            packets: [{ path: ['builder', 'snap'], label: 'trie-…T14.bin', tone: 'data' }],
            inspect: [{ label: 'Build summary', content: lines('queries     10,214,880', 'nodes       51,302,417', 'file        trie-2026-12-03T14.bin   5.1 GB') }],
          },
          {
            title: 'Check before publishing',
            caption: 'Before any server sees it, the snapshot is compared with the last one. Similar size, similar top lists for the most common prefixes, no blocked terms. It passes, and becomes the newest good snapshot.',
            focus: ['snap'],
            nodeState: { snap: { tone: 'ok', badge: 'T14 passed' }, servers: { badge: 'serving T13' } },
            inspect: [{ label: 'Checks', content: lines('size vs T13             5.1 GB vs 5.0 GB   ok', 'top 5 for "a".."z"      92% overlap        ok', 'blocked terms present   0                  ok') }],
          },
          {
            title: 'Servers swap it in',
            caption: 'Each server loads T14 into memory beside T13, then switches to it in one step. Requests in flight finish on T13; new ones use T14. Then T13 is freed. No server stops answering during the swap.',
            focus: ['snap', 'servers'],
            activeEdges: ['snap-s'],
            nodeState: { servers: { tone: 'ok', badge: 'serving T14' } },
            packets: [{ path: ['snap', 'servers'], label: 'load T14', tone: 'data' }],
          },
          {
            title: 'A bad build is refused',
            caption: 'At 15:00, part of the logs arrives late and the aggregator sees only 40% of the week. T15 comes out at 2.1 GB, and the check fails. T15 is never published, servers keep T14, and the on-call engineer gets an alert. Users see hour-old suggestions instead of broken ones.',
            focus: ['builder', 'snap', 'servers'],
            activeEdges: ['builder-snap'],
            nodeState: { snap: { tone: 'error', badge: 'T15 rejected' }, servers: { tone: 'ok', badge: 'serving T14' } },
            packets: [{ path: ['builder', 'snap'], label: 'trie-…T15.bin', tone: 'error' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A rebuild that can’t be checked can’t be trusted. Keep the last good trie until the new one proves itself.**',
    },
    { kind: 'heading', text: 'Deep dives' },
    {
      kind: 'text',
      text: '**Faster trends.** An hourly rebuild means a sudden trend takes up to an hour to appear. When that’s too slow (breaking news, a match result), add a small fast lane. A stream job counts searches over the last few minutes ([stream processing](lesson:batch-and-stream-processing)) and keeps a short list of queries that are spiking. Servers merge those into the stored list at answer time. The big trie still comes from the batch, so the fast lane stays small and cheap.\n\n**Filtering unsafe terms.** Filtering happens in two places on purpose. The builder drops blocked queries, so they never enter the trie. Servers check every answer against the current blocklist too, so a term reported at 14:10 disappears from fresh answers within minutes, not at the 15:00 build.',
    },
    {
      kind: 'text',
      text: 'There’s one catch: copies already cached at the CDN can live for up to ten minutes. For an urgent removal, purge the cached responses for the affected prefixes at the CDN, as well as updating the blocklist. Filter whole phrases, not just single words. A harmless word can become hurtful next to a name.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'What Google has published',
      text: 'In an [October 2020 post](https://blog.google/products/search/how-google-autocomplete-predictions-work/), Google explained that its autocomplete predictions reflect searches people have actually done. They start from common and trending queries matching what you type, and also take language and location into account. Automated systems are designed to recognize terms that might be violent, sexually explicit, hateful, disparaging or dangerous. When a bad prediction slips through and is reported, its enforcement teams review it and remove it where appropriate.',
    },
    {
      kind: 'text',
      text: '**Personalization, briefly.** Meera searches for "palak" every week. Showing it first under "pa" would help her, but a personal answer can’t be shared through the CDN. The simple design keeps personalization on the phone. The app stores her last few dozen searches and puts any that match the prefix above the global suggestions. The server’s answer stays identical for everyone and keeps caching well.\n\nIf personalization must happen on the server, mark those responses `Cache-Control: private`, which lets the browser cache them but not the CDN. Then plan for many more requests reaching the servers.',
    },
    {
      kind: 'text',
      text: '**Sharding by prefix.** Today the trie is 5 GB and every server holds all of it. Add more languages, regions and longer history, and one day it won’t fit. Then split it by prefix, so each shard holds a range of the alphabet. A small router maps each prefix to its shard ([sharding](lesson:sharding)), and each shard still has replicas.\n\nSplitting by first letter alone is lopsided: far more queries start with "s" than with "x". So split by measured traffic instead, and let busy letters take several shards:',
    },
    {
      kind: 'table',
      caption: 'An example range table. Boundaries come from last month’s query counts, chosen so each shard gets a similar share of traffic.',
      columns: ['Shard', 'Prefixes', 'Why the range is this size'],
      rows: [
        ['1', '`a` to `ch`', 'Many queries start with a, b and c'],
        ['2', '`ci` to `h`', 'Middle letters, moderate traffic'],
        ['3', '`i` to `pa`', 'Includes the busy `p` prefixes up to "pa"'],
        ['4', '`pb` to `s`', 'Includes the busy `s` prefixes'],
        ['5', '`t` to `z`, digits', 'Quieter letters grouped together'],
      ],
    },
    {
      kind: 'text',
      text: 'A request for "pan" goes to shard 3, which holds every node under "pa". The very short prefixes need care: the list for "p" covers queries on shards 3 and 4. The builder computes those lists from all the data before splitting the trie, and stores them on every shard. So a one-letter prefix is still a single lookup.\n\n**Don’t shard until the trie stops fitting. When you do, split by traffic, not by the alphabet.**',
    },
    {
      kind: 'think',
      question: 'Why is a crash of the whole building path much less scary than a crash of the serving path?',
      answer:
        'Because the serving path doesn’t depend on it in real time. If the aggregator or builder stops, servers keep answering from the last good snapshot. Suggestions slowly go stale: an hour late, then a day late. Nobody sees an error. A serving outage is visible at once, which is why it gets replicas, a load balancer and a CDN, while the batch path just needs alerts and a retry.',
    },
    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'list',
      items: [
        '**Request volume.** The pause before sending, the browser cache and the CDN together keep most keystrokes away from our servers. Measure the cache hit ratio at each layer.',
        '**Very short prefixes.** "a" and "p" are the most requested and the least useful. You can choose to start suggesting only after two letters, which also makes every answer more specific.',
        '**Memory per node.** Store query ids, not strings, in each node, and compress chains of single-child nodes into one node. A trie compressed this way is often called a radix tree.',
        '**Snapshot distribution.** Six servers downloading 5 GB every hour is 30 GB of transfer. Stagger the downloads, and keep the previous snapshot on disk so a restart doesn’t wait for a download.',
        '**Cold servers.** A new server is useless until its trie is in memory. Mark it healthy for the load balancer only after the snapshot has loaded.',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Data structure', 'Trie with top 5 stored at each node', 'Sort matching queries on each request', 'Every lookup is a few steps and one list read. Costs memory and makes updates batch-only.'],
        ['Freshness', 'Hourly batch rebuild', 'Update counts on every search', 'Simple, checkable builds. Trends take up to an hour without a fast lane.'],
        ['Scaling', 'Full copies on every server', 'Shard by prefix', 'Simple routing while the trie fits in memory. Each server needs RAM for the whole trie, twice during a swap.'],
        ['Caching', 'Same answer for everyone, cached in browser and CDN', 'Personalized answers from the server', 'Most keystrokes never reach us. Personal touches live on the phone.'],
        ['Filtering', 'At build time and at answer time', 'Build time only', 'Reported terms vanish within minutes. Costs a check on every answer, and CDN copies need purging.'],
      ],
    },
  ],
  takeaways: [
    'Autocomplete must beat the next keystroke: about 100 ms from key to list, so only a few milliseconds inside the servers.',
    'A trie finds a prefix’s node in as many steps as the prefix has letters. Storing the top 5 queries in every node turns each lookup into one list read.',
    'Suggestions come from search logs, counted in an hourly batch with recent days weighted more, and shipped as a checked, versioned snapshot.',
    'The whole trie fits in one server’s memory, so replicate it for throughput and failures. Shard by traffic-balanced prefix ranges only when it stops fitting.',
    'Identical answers for everyone let the browser and CDN absorb most requests. Keep personalization on the device.',
    'Filter unsafe terms when building and again when answering, and let suggestions fail quietly: search must work without them.',
  ],
  references: [
    {
      title: 'How Google autocomplete predictions are generated',
      url: 'https://blog.google/products/search/how-google-autocomplete-predictions-work/',
      source: 'Google',
      note: 'Where predictions come from (real searches, trends, language and location) and the policies that remove unsafe ones. Beginner.',
    },
    {
      title: 'Cache-Control header',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control',
      source: 'MDN Web Docs',
      note: 'What `max-age`, `s-maxage`, `public` and `private` mean, and how browsers and shared caches apply them. Intermediate.',
    },
  ],
  explainIt:
    'Autocomplete must answer within about 100 ms of a keystroke, so answers are computed ahead of time. I keep a trie of popular queries where every node stores its top 5, so a lookup walks a few nodes and returns a stored list. An hourly batch job counts the last week of search logs with recent days weighted more, drops rare and blocked queries, builds the trie bottom-up and saves a versioned snapshot. A bad snapshot is never published. The trie is only a few gigabytes, so identical replicas each hold all of it. Responses are the same for everyone, so the browser and a CDN cache them, and personalization stays on the device. Servers re-check a blocklist on every answer, and if suggestions fail, search still works.',
});
