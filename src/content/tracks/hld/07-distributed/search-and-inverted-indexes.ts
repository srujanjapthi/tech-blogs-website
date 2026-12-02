import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

// ---------- Indexing + query diagram ----------

const doc1: DiagramNode = { id: 'doc1', label: 'Doc 1', sublabel: 'product page', kind: 'file', x: 110, y: 70, info: 'Document 1: "Wireless noise canceling headphones".' };
const doc2: DiagramNode = { id: 'doc2', label: 'Doc 2', sublabel: 'product page', kind: 'file', x: 110, y: 190, info: 'Document 2: "Wired running headphones".' };
const query: DiagramNode = { id: 'user', label: 'Shopper', sublabel: 'search box', kind: 'user', x: 110, y: 310, info: 'Neha, typing a search into the shop’s search box.' };
const analyzer: DiagramNode = {
  id: 'analyzer',
  label: 'Analyzer',
  sublabel: 'text -> terms',
  kind: 'function',
  x: 390,
  y: 190,
  w: 140,
  info: 'Turns raw text into **terms**: splits it into words, lowercases them, drops stop words and cuts words down to a base form. Documents and queries go through the same analyzer, so their terms match.',
};
const index: DiagramNode = {
  id: 'index',
  label: 'Inverted index',
  sublabel: 'term -> postings',
  kind: 'search',
  x: 660,
  y: 190,
  w: 160,
  info: 'The recipe-book index of the system. It maps every term to its **posting list**: the documents that contain it, plus the positions where it appears in each.',
};

const indexEdges: DiagramEdge[] = [
  { id: 'd1-a', from: 'doc1', to: 'analyzer' },
  { id: 'd2-a', from: 'doc2', to: 'analyzer' },
  { id: 'u-a', from: 'user', to: 'analyzer' },
  { id: 'a-i', from: 'analyzer', to: 'index' },
  { id: 'i-u', from: 'index', to: 'user', dashed: true, curve: -60 },
];

// ---------- Scatter-gather diagram ----------

const client: DiagramNode = { id: 'client', label: 'App server', kind: 'server', x: 100, y: 190, info: 'Sends the search request on behalf of the shopper.' };
const coordinator: DiagramNode = {
  id: 'coord',
  label: 'Coordinator',
  sublabel: 'any cluster node',
  kind: 'search',
  x: 340,
  y: 190,
  w: 150,
  info: 'The node that received the request. It sends the query to every shard, merges the partial results and returns the final page.',
};
const shard = (id: string, label: string, y: number, docs: string): DiagramNode => ({
  id,
  label,
  sublabel: docs,
  kind: 'search',
  x: 650,
  y,
  w: 150,
  info: `One **shard**: a complete, independent index over about a third of the products, chosen by hashing each document id. Each shard also has replica copies on other nodes, and the query can go to any copy.`,
});
const shard1 = shard('sh1', 'Shard 1', 70, '~17M products');
const shard2 = shard('sh2', 'Shard 2', 190, '~17M products');
const shard3 = shard('sh3', 'Shard 3', 310, '~17M products');

const sgEdges: DiagramEdge[] = [
  { id: 'c-co', from: 'client', to: 'coord' },
  { id: 'co-1', from: 'coord', to: 'sh1' },
  { id: 'co-2', from: 'coord', to: 'sh2' },
  { id: 'co-3', from: 'coord', to: 'sh3' },
];
const allShards = ['co-1', 'co-2', 'co-3'];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Neha opens a shopping app with 50 million products, types "wireless headphones" into the search box, and expects good results before she lifts her thumb. Behind that box, a first attempt at search might be one SQL query:\n\n`SELECT * FROM products WHERE description LIKE \'%headphone%\';`\n\n`LIKE` matches text against a pattern, and `%` means "any characters". So this finds every description that contains "headphone" anywhere.\n\nIt works on a laptop and falls over in production. A [B-tree index](lesson:database-indexes) only helps when you know how the value **starts**. A pattern that begins with `%` could match anywhere, so the database reads every row, for every search.\n\nEven when it finishes, the results are poor. Search for "headphones" instead, and every product described as a "headphone" disappears. The query doesn’t care which words matter or what order they come in, and it has no idea which result is best. Full-text search engines fix all of this with one data structure: the **inverted index**.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The index at the back of a recipe book',
      text: 'Open a thick recipe book and turn to the index at the back. Under "paneer" you find a list of page numbers: 12, 47, 103, 230. You don’t read all 400 pages to find every paneer recipe. You look up one word and jump straight to the pages.\n\nSomeone built that index once, by going through every page and noting each important word. "Paneer" and "paneer" share one entry, and words like "the" don’t get one at all. Want a dish with paneer *and* peas? Look up both words and keep the pages that appear in both lists.',
    },
    {
      kind: 'table',
      caption: 'Each part of the recipe-book index has a partner in a search engine.',
      columns: ['In the recipe book', 'In a search engine'],
      rows: [
        ['A recipe page', 'A **document**'],
        ['"paneer" in the index', 'A **term**'],
        ['The page numbers after it', 'A **posting list**'],
        ['One entry for "Paneer" and "paneer", none for "the"', 'The **analyzer** at work'],
        ['Pages in both the paneer list and the peas list', 'Intersecting posting lists (an AND query)'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Document', meaning: 'One searchable item, such as a product, an article or a support ticket, usually stored as JSON with text fields.' },
        { term: 'Term', meaning: 'A normalized word produced from text, like `headphone` from "Headphones". Indexes and queries both work with terms.' },
        { term: 'Analyzer', meaning: 'The pipeline that turns raw text into terms: tokenize, lowercase, optionally drop stop words, and stem.' },
        { term: 'Inverted index', meaning: 'A map from each term to the documents that contain it. "Inverted" because a document normally maps to its words; this maps words to documents.' },
        { term: 'Posting list', meaning: 'The list stored for one term: document ids, usually with how often and where (positions) the term appears in each.' },
      ],
    },
    { kind: 'heading', text: 'From text to terms' },
    {
      kind: 'text',
      text: 'Before anything is indexed, text goes through an **analyzer**. Its exact steps can be set per field and per language. We’ll use a simple English analyzer:',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Tokenize**: split the text into words on spaces and punctuation. "Noise-canceling headphones!" becomes `Noise`, `canceling`, `headphones`.',
        '**Lowercase**: so "Headphones" and "headphones" become the same term.',
        '**Remove stop words** (optional): very common words such as "the", "for" and "with" carry little meaning. Many modern setups keep them, because they matter in phrases like "to be or not to be".',
        '**Stem**: cut words down to a base form so "headphones" matches "headphone". Our simple stemmer only removes a trailing plural "s", and leaves words ending in "ss", like "wireless", alone. Real stemmers, such as the Porter stemmer, apply many more rules (and turn "running" into "run").',
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Same analyzer for documents and queries',
      text: 'If documents are stemmed but queries aren’t, a search for "headphones" looks for the term `headphones`, while the index only contains `headphone`, and nothing matches. Queries must be analyzed the same way as the field they search.',
    },
    { kind: 'heading', text: 'Building and querying an inverted index' },
    {
      kind: 'text',
      text: 'Let’s index two product descriptions and then answer Neha’s search, watching the posting lists grow as we go.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Indexing two documents and running a query',
        width: 800,
        height: 380,
        nodes: [doc1, doc2, query, analyzer, index],
        edges: indexEdges,
        steps: [
          {
            title: 'Document 1 arrives',
            caption: 'First we index two products, then run Neha’s search. The shop adds product 1, and its title is sent to be indexed.',
            focus: ['doc1', 'analyzer'],
            activeEdges: ['d1-a'],
            packets: [{ path: ['doc1', 'analyzer'], label: 'doc 1', tone: 'data' }],
            inspect: [{ label: 'Document 1', content: '{\n  "id": 1,\n  "title": "Wireless noise canceling headphones"\n}' }],
          },
          {
            title: 'The analyzer produces terms',
            caption: 'The text is split, lowercased and stemmed. Each term keeps its **position** in the text, which phrase searches need later.',
            focus: ['analyzer'],
            nodeState: { analyzer: { tone: 'busy', badge: '4 terms' } },
            inspect: [{ label: 'Analysis of doc 1', content: 'tokens:  Wireless noise canceling headphones\nlower:   wireless noise canceling headphones\nstemmed: wireless noise canceling headphone\n\nterm        position\nwireless    0\nnoise       1\ncanceling   2\nheadphone   3' }],
          },
          {
            title: 'Doc 1 is added to four posting lists',
            caption: 'For each term, the index appends document 1 (and the position) to that term’s posting list, and creates the list if the term is new.',
            focus: ['analyzer', 'index'],
            activeEdges: ['a-i'],
            nodeState: { index: { tone: 'ok', badge: '4 terms · 1 doc' } },
            packets: [{ path: ['analyzer', 'index'], label: '4 terms', tone: 'data' }],
            inspect: [{ label: 'Inverted index', content: 'term        postings  (doc: [positions])\ncanceling   1:[2]\nheadphone   1:[3]\nnoise       1:[1]\nwireless    1:[0]' }],
          },
          {
            title: 'Document 2 is analyzed',
            caption: 'Product 2, "Wired running headphones", goes through the same steps. Notice that `wired` and `wireless` are different terms.',
            focus: ['doc2', 'analyzer'],
            activeEdges: ['d2-a'],
            nodeState: { index: { badge: '4 terms · 1 doc' } },
            packets: [{ path: ['doc2', 'analyzer'], label: 'doc 2', tone: 'data' }],
            inspect: [{ label: 'Analysis of doc 2', content: 'text:    Wired running headphones\nstemmed: wired running headphone\n\nterm       position\nwired      0\nrunning    1\nheadphone  2' }],
          },
          {
            title: 'The index now covers both documents',
            caption: '`headphone` already existed, so doc 2 is appended to its list. `wired` and `running` get new lists. Each posting list stays sorted by document id.',
            focus: ['analyzer', 'index'],
            activeEdges: ['a-i'],
            nodeState: { index: { tone: 'ok', badge: '6 terms · 2 docs' } },
            packets: [{ path: ['analyzer', 'index'], label: '3 terms', tone: 'data' }],
            inspect: [{ label: 'Inverted index', content: 'term        postings  (doc: [positions])\ncanceling   1:[2]\nheadphone   1:[3]  2:[2]\nnoise       1:[1]\nrunning     2:[1]\nwired       2:[0]\nwireless    1:[0]' }],
          },
          {
            title: 'A query arrives and is analyzed',
            caption: 'Neha searches for "Wireless Headphones". Her query goes through the **same analyzer**, giving the terms `wireless` and `headphone`.',
            focus: ['user', 'analyzer'],
            activeEdges: ['u-a'],
            nodeState: { index: { badge: '6 terms · 2 docs' }, analyzer: { tone: 'busy', badge: '2 terms' } },
            packets: [{ path: ['user', 'analyzer'], label: '"Wireless Head…"' }],
            inspect: [{ label: 'Query analysis', content: 'query:  "Wireless Headphones"\nterms:  wireless, headphone' }],
          },
          {
            title: 'Look up each term’s posting list',
            caption: 'Each lookup jumps straight to one term, like finding "paneer" in the book’s index. No documents are scanned. `wireless` appears in doc 1; `headphone` appears in docs 1 and 2.',
            focus: ['analyzer', 'index'],
            activeEdges: ['a-i'],
            nodeState: { index: { tone: 'busy', badge: '2 lookups' } },
            packets: [{ path: ['analyzer', 'index'], label: '2 lookups', tone: 'data' }],
            inspect: [{ label: 'Posting lists fetched', content: 'wireless   -> [1]\nheadphone  -> [1, 2]' }],
          },
          {
            title: 'Intersect the lists',
            caption: 'The query wants documents with **both** terms, so the engine intersects the sorted lists by walking them side by side. Only doc 1 is in both. (An OR query would take the union, docs 1 and 2, and rank doc 1 higher.)',
            focus: ['index'],
            nodeState: { index: { tone: 'ok', badge: 'match: doc 1' } },
            inspect: [{ label: 'Intersection (AND)', content: 'wireless   [1]\nheadphone  [1, 2]\n           ---------\nboth       [1]' }],
          },
          {
            title: 'Return the results',
            caption: 'Doc 1 is scored and returned. Two lookups and one intersection found it, without reading a single document. The stored positions also allow **phrase** queries: "noise canceling" matches doc 1 because `noise` is at position 1 and `canceling` at position 2.',
            focus: ['index', 'user'],
            activeEdges: ['i-u'],
            nodeState: { user: { tone: 'ok', badge: '1 result' } },
            packets: [{ path: ['index', 'user'], label: 'doc 1', tone: 'response' }],
            inspect: [{ label: 'Search response', content: '{\n  "hits": [\n    { "id": 1, "score": 1.62,\n      "title": "Wireless noise canceling headphones" }\n  ]\n}' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Don’t search the documents. Look the words up.**',
    },
    {
      kind: 'think',
      question: 'Posting lists are kept sorted by document id. Why does that make intersecting them fast?',
      answer:
        'With two sorted lists you can walk both at once, with one pointer each, always moving the pointer at the smaller id. Each list is read once, so the cost depends on the lengths of the lists, not on the number of documents in the index. Real engines go further: they compress the lists and keep skip pointers, so they can jump over long runs of ids that can’t match.',
    },
    { kind: 'heading', text: 'Ranking: which match is best?' },
    {
      kind: 'text',
      text: 'Finding the matches is half the job. Neha doesn’t want thousands of headphones in random order; she wants the best ones first. Classic relevance scoring rests on a few ideas, often summed up as **TF-IDF**:',
    },
    {
      kind: 'list',
      items: [
        '**Term frequency (TF).** A document that mentions "headphone" five times is probably more about headphones than one that mentions it once, though each extra mention adds less.',
        '**Inverse document frequency (IDF).** Rare terms are worth more. Matching "canceling", which few documents contain, says more than matching "black", which thousands contain.',
        '**Length normalization.** A match in a five-word title counts for more than the same match buried in a 5,000-word manual.',
      ],
    },
    {
      kind: 'text',
      text: '**BM25** refines these ideas, and it’s the default scoring function in Apache Lucene, and so in Elasticsearch and OpenSearch. In practice, text relevance is usually just one input. Real search systems blend it with business signals such as popularity, ratings, stock and recency.\n\n**Matching finds the candidates. Ranking decides what Neha sees first.**',
    },
    { kind: 'heading', text: 'Search across many machines' },
    {
      kind: 'text',
      text: 'One index for 50 million documents is too big and too busy for one machine, so it’s [sharded](lesson:sharding): split into several **shards**, each a complete, independent index over part of the documents. Each document goes to one shard, usually chosen by hashing its id. Each shard has [replicas](lesson:database-replication) on other nodes, to survive failures and to share read traffic.\n\nAny shard might hold a match, so a query has to ask all of them. This is called **scatter-gather**.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A scatter-gather query across three shards',
        width: 800,
        height: 380,
        nodes: [client, coordinator, shard1, shard2, shard3],
        edges: sgEdges,
        steps: [
          {
            title: 'The query reaches a coordinator',
            caption: 'The app sends "wireless headphones, top 10" to any node in the cluster. That node acts as the **coordinator** for this request.',
            focus: ['client', 'coord'],
            activeEdges: ['c-co'],
            packets: [{ path: ['client', 'coord'], label: 'search, size 10' }],
            inspect: [{ label: 'Search request', content: 'GET /products/_search\n{\n  "query": { "match": { "title": "wireless headphones" } },\n  "size": 10\n}' }],
          },
          {
            title: 'Scatter: ask every shard',
            caption: 'The coordinator sends the query to one copy of every shard, in parallel. Any copy will do: the **primary**, which takes writes first, or one of its replicas.',
            focus: ['coord', 'sh1', 'sh2', 'sh3'],
            activeEdges: allShards,
            packets: [
              { path: ['coord', 'sh1'], label: 'query' },
              { path: ['coord', 'sh2'], label: 'query' },
              { path: ['coord', 'sh3'], label: 'query' },
            ],
          },
          {
            title: 'Each shard searches locally',
            caption: 'Each shard runs the query on its own inverted index and keeps its **own top 10**. It must return 10, not 10 ÷ 3, because all of the overall best results might live on one shard.',
            focus: ['sh1', 'sh2', 'sh3'],
            nodeState: {
              sh1: { tone: 'busy', badge: '41 matches' },
              sh2: { tone: 'busy', badge: '12 matches' },
              sh3: { tone: 'busy', badge: '27 matches' },
            },
          },
          {
            title: 'Gather: shards return ids and scores',
            caption: 'Each shard sends back only document ids and scores, which is small. Shard 2 is slower than the others, and the coordinator has to wait for it. A scatter-gather query is as slow as its slowest shard (the fan-out effect from [tail latency](lesson:latency-and-throughput)).',
            focus: ['coord', 'sh1', 'sh2', 'sh3'],
            activeEdges: allShards,
            nodeState: { sh2: { tone: 'warn', badge: 'slowest' } },
            packets: [
              { path: ['sh1', 'coord'], label: 'top 10 ids', tone: 'response' },
              { path: ['sh3', 'coord'], label: 'top 10 ids', tone: 'response' },
              { path: ['sh2', 'coord'], label: 'top 10 ids', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'From shard 1 (partial)', content: '[ { "id": "B17", "score": 7.9 },\n  { "id": "A03", "score": 7.2 },\n  { "id": "G88", "score": 6.4 }, ... ]' }],
          },
          {
            title: 'Merge into the global top 10',
            caption: 'The coordinator merges the 30 candidates by score and keeps the best 10 overall.',
            focus: ['coord'],
            nodeState: { coord: { tone: 'busy', badge: '30 -> 10' } },
            inspect: [{ label: 'Merged top 10 (partial)', content: '1. B17  7.9   (shard 1)\n2. R40  7.6   (shard 3)\n3. A03  7.2   (shard 1)\n4. K12  7.0   (shard 2)\n...' }],
          },
          {
            title: 'Fetch the winning documents',
            caption: 'Now the coordinator asks the right shards for the full documents, but only for those 10 ids. Shard 1 holds 5 of them, shard 3 holds 3 and shard 2 holds 2. Each shard sends its documents back.',
            focus: ['coord', 'sh1', 'sh2', 'sh3'],
            activeEdges: allShards,
            packets: [
              { path: ['coord', 'sh1'], label: 'fetch 5 docs', tone: 'request' },
              { path: ['coord', 'sh2'], label: 'fetch 2 docs', tone: 'request' },
              { path: ['coord', 'sh3'], label: 'fetch 3 docs', tone: 'request' },
              { path: ['sh1', 'coord'], label: '5 docs', tone: 'response', delay: 1 },
              { path: ['sh2', 'coord'], label: '2 docs', tone: 'response', delay: 1 },
              { path: ['sh3', 'coord'], label: '3 docs', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Fetch to shard 1', content: 'ids: B17, A03, G88, M21, T05\nreturns: the full product JSON for each' }],
          },
          {
            title: 'One ranked page goes back',
            caption: 'The coordinator returns a single ranked page. The app never sees the shards. Two rounds did it: a cheap one for ids and scores from every shard, then a small one for just 10 documents.',
            focus: ['client', 'coord'],
            activeEdges: ['c-co'],
            nodeState: { client: { tone: 'ok', badge: '10 results' } },
            packets: [{ path: ['coord', 'client'], label: 'top 10', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Why deep pages are expensive',
      text: 'To show results 991–1,000, every shard has to find and return its own top 1,000, and the coordinator merges 3,000 candidates only to throw most of them away. That’s why search engines limit how deep you can page. For walking through large result sets, they offer [cursor pagination](lesson:apis-rest-graphql-grpc) instead: "give me the results after this one".',
    },
    { kind: 'heading', text: 'Near-real-time, not real-time' },
    {
      kind: 'text',
      text: 'Lucene-based engines don’t make a new document searchable the instant it’s written. New documents collect in memory and are written out from time to time into a new, immutable **segment** of the index. This is called a **refresh**, and by default it happens about once per second in Elasticsearch and OpenSearch. So a product added now shows up in search within about a second: **near-real-time**.\n\nElasticsearch skips the refresh for indexes that have had no searches in the last 30 seconds. Segments are never edited once written, so searches can read them safely. Segments are merged in the background, and deleted documents are only marked as deleted until a merge removes them.',
    },
    { kind: 'heading', text: 'Keeping the index in sync with the database' },
    {
      kind: 'text',
      text: 'The search index is almost never the source of truth. Products live in the main database and are copied into the search engine, so every change has to reach both.',
    },
    {
      kind: 'table',
      columns: ['Approach', 'How it works', 'Trade-off'],
      rows: [
        ['Dual writes', 'The app writes to the database, then to the search engine', 'Simple, but a crash between the two writes, or two updates racing, leaves them disagreeing'],
        ['Change data capture (CDC)', 'A tool reads the database’s own change log (PostgreSQL’s write-ahead log, MySQL’s binlog) and streams every committed change to an indexer', 'Every committed change is captured in commit order; more infrastructure to run (e.g. Debezium and Kafka)'],
        ['Outbox', 'The app writes an event to an outbox table in the same transaction, as in [Distributed Transactions and Sagas](lesson:distributed-transactions-and-sagas)', 'Reliable like CDC, with events you design yourself'],
        ['Periodic full reindex', 'Rebuild a fresh index from the database and switch over to it', 'A safety net that fixes any drift, but slow and heavy for large data'],
      ],
    },
    {
      kind: 'think',
      question: 'With dual writes, two price updates for the same product are sent close together: ₹400 then ₹350. How can the index end up showing ₹400 while the database says ₹350?',
      answer:
        'The two updates run in different requests. The database applies ₹400 then ₹350. But the request carrying ₹350 reaches the search engine first, and the request carrying ₹400 arrives second and overwrites it. Nothing failed, yet the index is wrong until the next update. CDC avoids this because it replays changes in the order the database committed them. Indexing with an external version number (only accept an update if its version is higher) also protects against this.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: '**Apache Lucene** is the open-source search library underneath **Elasticsearch**, **OpenSearch** (a fork of Elasticsearch maintained under the Linux Foundation) and **Apache Solr**. For smaller needs, relational databases have built-in full-text search, such as PostgreSQL’s `tsvector` columns with GIN (Generalized Inverted Index) indexes. They use the same inverted-index idea without a separate system. Wikimedia’s wikis use **CirrusSearch**, a search extension built on Elasticsearch or OpenSearch.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'GitHub built its own inverted index for code',
      text: 'In 2023, GitHub explained why it built its own code search engine. One reason: when it first used Elasticsearch, indexing all its code took months. Its inverted index uses short runs of characters as terms instead of words, so a search can match part of a function name.',
    },
  ],
  takeaways: [
    '`LIKE \'%term%\'` can’t use a normal index, so it scans every row, and it knows nothing about word forms or relevance.',
    'An **analyzer** turns text into terms (tokenize, lowercase, optional stop words, stemming). Queries must use the same analyzer as the documents.',
    'An **inverted index** works like the index at the back of a book: each term maps to a sorted **posting list** of document ids and positions, and queries look up the lists and intersect or merge them.',
    'Ranking builds on TF-IDF ideas, and **BM25** is the common default. Real systems add business signals.',
    'Large indexes are sharded and replicated. Queries **scatter** to every shard and **gather** the top results, so the slowest shard sets the latency.',
    'Search is near-real-time (a refresh about every second by default) and is kept in sync with the database by CDC or an outbox, not fragile dual writes.',
  ],
  explainIt:
    'A `LIKE` query with a leading wildcard scans every row, so for full-text search I use an inverted index. Each document is analyzed into terms: lowercased and stemmed. The index maps every term to a sorted posting list of document ids and positions. A query is analyzed the same way, the engine looks up each term’s list and intersects them, and it ranks the matches with BM25 plus business signals. At scale the index is split into shards with replicas, and a coordinator scatters the query to every shard, gathers each shard’s top results and merges them. New documents become searchable after a refresh, about a second, and I’d keep the index in sync with the database using change data capture or an outbox instead of dual writes.',
  references: [
    {
      title: 'Near real-time search',
      url: 'https://www.elastic.co/docs/manage-data/data-store/near-real-time-search',
      source: 'Elastic documentation',
      note: 'How segments, refresh and the one-second default make new documents searchable.',
    },
    {
      title: 'The technology behind GitHub\'s new code search',
      url: 'https://github.blog/engineering/architecture-optimization/the-technology-behind-githubs-new-code-search/',
      source: 'GitHub blog',
      note: 'A detailed account of building an ngram inverted index, sharding and query execution for 115 TB of code.',
    },
    {
      title: 'Extension:CirrusSearch',
      url: 'https://www.mediawiki.org/wiki/Extension:CirrusSearch',
      source: 'MediaWiki',
      note: 'The MediaWiki search extension, backed by Elasticsearch or OpenSearch, that Wikimedia projects use.',
    },
  ],
});
