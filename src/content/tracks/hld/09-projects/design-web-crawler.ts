import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Architecture nodes (800 x 460)
// ---------------------------------------------------------------------------

const seeds: DiagramNode = {
  id: 'seeds',
  label: 'Seed URLs',
  sublabel: 'hand-picked',
  kind: 'file',
  x: 70,
  y: 80,
  w: 120,
  info: 'The starting list: a few thousand well-known sites chosen by people. Everything else is discovered by following links from these pages.',
};

const scheduler: DiagramNode = {
  id: 'scheduler',
  label: 'Scheduler',
  sublabel: 'recrawls',
  kind: 'clock',
  x: 220,
  y: 80,
  w: 130,
  info: 'Reads the URL store for pages whose next visit is due and puts them back in the frontier. Pages that change often come back often.',
};

const dns: DiagramNode = {
  id: 'dns',
  label: 'DNS cache',
  sublabel: 'host → IP',
  kind: 'dns',
  x: 400,
  y: 80,
  info: 'The crawler’s own caching resolver. A host name is looked up once and the answer is reused until its TTL runs out, so thousands of fetches to one site cost one lookup ([DNS](lesson:ip-addresses-and-dns)).',
};

const robots: DiagramNode = {
  id: 'robots',
  label: 'Robots cache',
  sublabel: 'rules per host',
  kind: 'cache',
  x: 580,
  y: 80,
  w: 144,
  info: 'Each host’s parsed robots.txt rules, kept for up to 24 hours. Every URL is checked against them before it is fetched.',
};

const frontier: DiagramNode = {
  id: 'frontier',
  label: 'URL frontier',
  sublabel: 'what to fetch next',
  kind: 'queue',
  x: 150,
  y: 240,
  w: 164,
  info: 'Every URL waiting to be fetched, organized so important pages go first and no host gets more than one request at a time.',
};

const fetchers: DiagramNode = {
  id: 'fetchers',
  label: 'Fetchers',
  sublabel: 'async HTTP',
  kind: 'worker',
  x: 400,
  y: 240,
  info: 'Download pages. Each fetcher machine keeps hundreds of connections open at once, because most of a fetch is spent waiting for a slow server on the other side of the world.',
};

const web: DiagramNode = {
  id: 'web',
  label: 'Websites',
  sublabel: 'millions of hosts',
  kind: 'internet',
  x: 710,
  y: 240,
  w: 156,
  info: 'The servers we crawl. We don’t control any of them: some are fast, some are slow, some are broken, and a few are hostile.',
};

const urlSeen: DiagramNode = {
  id: 'urlseen',
  label: 'URL seen?',
  sublabel: 'Bloom + URL store',
  kind: 'database',
  x: 110,
  y: 400,
  w: 156,
  info: 'A [Bloom filter](lesson:probabilistic-data-structures) in memory answers "have we seen this URL?" in microseconds. Behind it, the URL store keeps one row per known URL with its crawl history.',
};

const parser: DiagramNode = {
  id: 'parser',
  label: 'Parser',
  sublabel: 'extract links',
  kind: 'service',
  x: 300,
  y: 400,
  w: 134,
  info: 'Reads the HTML, pulls out every link, turns relative links into full URLs and normalizes them, so one page never hides behind ten spellings.',
};

const contentSeen: DiagramNode = {
  id: 'content',
  label: 'Content seen?',
  sublabel: 'fingerprints',
  kind: 'cache',
  x: 490,
  y: 400,
  w: 148,
  info: 'A set of fingerprints of every page body stored so far. If a new page’s fingerprint is already there, it’s a copy of a page we have, and we skip it.',
};

const store: DiagramNode = {
  id: 'store',
  label: 'Object storage',
  sublabel: 'page copies',
  kind: 'storage',
  x: 700,
  y: 400,
  w: 156,
  info: 'Holds the downloaded pages, packed into large files ([object storage](lesson:object-storage)). The search indexer reads them from here, outside the crawler.',
};

const archEdges: DiagramEdge[] = [
  { id: 'seeds-fr', from: 'seeds', to: 'frontier' },
  { id: 'sch-fr', from: 'scheduler', to: 'frontier' },
  { id: 'fr-fe', from: 'frontier', to: 'fetchers' },
  { id: 'fe-dns', from: 'fetchers', to: 'dns' },
  { id: 'fe-rob', from: 'fetchers', to: 'robots' },
  { id: 'rob-web', from: 'robots', to: 'web' },
  { id: 'fe-web', from: 'fetchers', to: 'web', both: true },
  { id: 'fe-co', from: 'fetchers', to: 'content' },
  { id: 'co-st', from: 'content', to: 'store' },
  { id: 'co-pa', from: 'content', to: 'parser' },
  { id: 'pa-us', from: 'parser', to: 'urlseen' },
  { id: 'us-fr', from: 'urlseen', to: 'frontier' },
];

// ---------------------------------------------------------------------------
// Frontier internals (800 x 420)
// ---------------------------------------------------------------------------

const prioritizer: DiagramNode = {
  id: 'prio',
  label: 'Prioritizer',
  sublabel: 'scores URLs',
  kind: 'function',
  x: 400,
  y: 50,
  w: 132,
  info: 'Gives each new URL a priority from 1 (most important) to 3. Home pages, popular sites and pages that change often score high.',
};

const frontQueue = (id: string, label: string, x: number, info: string): DiagramNode => ({
  id,
  label,
  sublabel: 'front queue',
  kind: 'queue',
  x,
  y: 150,
  w: 128,
  info,
});

const f1 = frontQueue('f1', 'Priority 1', 230, 'URLs that matter most: home pages of big sites, news pages that change every hour. Read most often.');
const f2 = frontQueue('f2', 'Priority 2', 400, 'Ordinary pages on known sites.');
const f3 = frontQueue('f3', 'Priority 3', 570, 'Deep pages on small sites, and pages that rarely change. Read least often, but never starved completely.');

const router: DiagramNode = {
  id: 'router',
  label: 'Host router',
  sublabel: 'host → queue',
  kind: 'service',
  x: 400,
  y: 250,
  info: 'Moves URLs from the front queues to the back queues, reading the high-priority queue more often. It keeps a table of which back queue belongs to which host.',
};

const backQueue = (id: string, label: string, x: number, info: string): DiagramNode => ({
  id,
  label,
  sublabel: 'back queue',
  kind: 'queue',
  x,
  y: 350,
  w: 154,
  info,
});

const b1 = backQueue('b1', 'news.example', 230, 'Only URLs from news.example. Because one queue holds one host, taking one URL at a time from it means one request at a time to that host.');
const b2 = backQueue('b2', 'bakery.example', 400, 'Only URLs from Ravi’s bakery site, a small server that deserves a long gap between requests.');
const b3 = backQueue('b3', 'wiki.example', 570, 'Only URLs from wiki.example. It’s about to run out of URLs.');

const heap: DiagramNode = {
  id: 'heap',
  label: 'Heap',
  sublabel: 'ready times',
  kind: 'clock',
  x: 620,
  y: 450,
  w: 120,
  info: 'One entry per back queue: the earliest time its host may be contacted again. The entry with the smallest time sits on top, so finding the next ready host is quick.',
};

const fetcherT: DiagramNode = {
  id: 'fetcher',
  label: 'Fetcher',
  sublabel: 'one thread',
  kind: 'worker',
  x: 400,
  y: 450,
  w: 120,
  info: 'One of many fetch threads. It always asks the heap which host is ready, then takes exactly one URL from that host’s queue.',
};

const frontierEdges: DiagramEdge[] = [
  { id: 'p-f1', from: 'prio', to: 'f1' },
  { id: 'p-f2', from: 'prio', to: 'f2' },
  { id: 'p-f3', from: 'prio', to: 'f3' },
  { id: 'f1-r', from: 'f1', to: 'router' },
  { id: 'f2-r', from: 'f2', to: 'router' },
  { id: 'f3-r', from: 'f3', to: 'router' },
  { id: 'r-b1', from: 'router', to: 'b1' },
  { id: 'r-b2', from: 'router', to: 'b2' },
  { id: 'r-b3', from: 'router', to: 'b3' },
  { id: 'b1-fe', from: 'b1', to: 'fetcher' },
  { id: 'b2-fe', from: 'b2', to: 'fetcher' },
  { id: 'b3-fe', from: 'b3', to: 'fetcher' },
  { id: 'fe-heap', from: 'fetcher', to: 'heap', both: true },
];

// ---------------------------------------------------------------------------
// Fetch flow (800 x 390)
// ---------------------------------------------------------------------------

const fxFetcher: DiagramNode = { ...fetcherT, x: 90, y: 200, info: 'One fetch thread. It has just been handed `https://www.bakery.example/menu` by the frontier.' };
const fxDns: DiagramNode = { ...dns, x: 300, y: 70 };
const fxRobots: DiagramNode = { ...robots, x: 500, y: 70 };
const site: DiagramNode = {
  id: 'site',
  label: 'bakery.example',
  sublabel: 'Ravi’s server',
  kind: 'server',
  x: 690,
  y: 200,
  w: 156,
  info: 'Ravi’s bakery website: a small, cheap server that can handle a handful of requests a second. Every crawler visit uses some of that capacity.',
};
const urlStore: DiagramNode = {
  id: 'urlstore',
  label: 'URL store',
  sublabel: 'one row per URL',
  kind: 'database',
  x: 300,
  y: 330,
  w: 150,
  info: 'One row per known URL: when it was last fetched, what came back, its fingerprint and when to visit next. Sharded by host, so one site’s rows live together.',
};
const fxContent: DiagramNode = { ...contentSeen, x: 500, y: 330 };
const fxStore: DiagramNode = { ...store, x: 690, y: 330 };

const fetchEdges: DiagramEdge[] = [
  { id: 'fe-dns', from: 'fetcher', to: 'dns' },
  { id: 'fe-rob', from: 'fetcher', to: 'robots' },
  { id: 'fe-site', from: 'fetcher', to: 'site', both: true },
  { id: 'fe-co', from: 'fetcher', to: 'content' },
  { id: 'co-st', from: 'content', to: 'store' },
  { id: 'fe-us', from: 'fetcher', to: 'urlstore' },
];

// ---------------------------------------------------------------------------
// Links flow (800 x 300)
// ---------------------------------------------------------------------------

const lkParser: DiagramNode = { ...parser, x: 100, y: 150, info: 'The parser has the HTML of `https://www.bakery.example/menu`, handed over by the fetcher.' };
const bloom: DiagramNode = {
  id: 'bloom',
  label: 'Bloom filter',
  sublabel: 'URLs seen',
  kind: 'cache',
  x: 330,
  y: 60,
  w: 140,
  info: 'A bit array in memory with every known URL added to it. It answers "definitely new" or "probably seen" without storing the URLs themselves ([probabilistic data structures](lesson:probabilistic-data-structures)).',
};
const lkStore: DiagramNode = { ...urlStore, x: 330, y: 240 };
const lkFrontier: DiagramNode = { ...frontier, x: 600, y: 150 };

const linkEdges: DiagramEdge[] = [
  { id: 'pa-bl', from: 'parser', to: 'bloom', both: true },
  { id: 'pa-us', from: 'parser', to: 'urlstore' },
  { id: 'pa-fr', from: 'parser', to: 'frontier' },
];

// ---------------------------------------------------------------------------
// Trouble flow (800 x 360)
// ---------------------------------------------------------------------------

const trFetcher: DiagramNode = { ...fetcherT, x: 90, y: 180, info: 'The same fetch thread, working through the bakery queue one URL at a time.' };
const trRobots: DiagramNode = { ...robots, x: 300, y: 60 };
const trSite: DiagramNode = { ...site, x: 650, y: 180 };
const trContent: DiagramNode = { ...contentSeen, x: 650, y: 60 };
const trFrontier: DiagramNode = { ...frontier, x: 300, y: 300 };

const troubleEdges: DiagramEdge[] = [
  { id: 'fe-rob', from: 'fetcher', to: 'robots', both: true },
  { id: 'fe-site', from: 'fetcher', to: 'site', both: true },
  { id: 'fe-co', from: 'fetcher', to: 'content', both: true },
  { id: 'fe-fr', from: 'fetcher', to: 'frontier' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Meera’s team is building a search app, and a search app is only as good as its copy of the web. Her first crawler is twenty lines of code. Take a URL from a list, download the page, add every link on it to the end of the list, repeat. On Friday night she starts it with a hundred news sites and goes home.\n\nBy Saturday morning, two things have gone wrong. Ravi runs a small bakery website on a cheap server, and he has emailed: something sent his site 300 requests a second at 2 am and knocked it offline. And a third of the crawler’s list is links like `/events?month=2391-04`, from one events page whose "next month" button never ends.\n\nA real crawler has to visit a billion pages a month and still be so polite that no site owner notices it. It must also stay out of the web’s endless corridors. Let’s design one with the [nine-step framework](lesson:system-design-framework).',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A survey team mapping a city',
      text: 'Picture a team surveying every home in a city. The supervisor starts with a list of known addresses. Each surveyor takes the next address, visits it and writes down what they find. At almost every door, people mention new places: "the new building behind ours has forty flats". Those addresses go on the list.\n\nA good supervisor follows a few rules. Main roads first. Never send five surveyors into one building at once, or the residents complain. Respect the "No entry" sign on a gate. Keep a register of addresses already visited, and notice when two flats give identical answers. Revisit busy areas every year and quiet ones less often. And if a corridor seems to go on forever, stop counting doors.',
    },
    {
      kind: 'table',
      caption: 'Each part of the survey has a partner in the crawler.',
      columns: ['In the survey', 'In the crawler'],
      rows: [
        ['The first list of known addresses', 'Seed URLs'],
        ['The supervisor’s list of where to go next', 'The URL frontier'],
        ['Main roads first', 'Priority: important pages are fetched sooner'],
        ['One surveyor per building at a time', 'Politeness: one request at a time per host, with a gap'],
        ['The "No entry" sign on the gate', 'The site’s robots.txt rules'],
        ['The register of visited addresses', 'URL deduplication with a Bloom filter'],
        ['Two flats with identical answers', 'Duplicate content, caught by fingerprints'],
        ['Revisiting busy areas more often', 'Recrawl scheduling'],
        ['A corridor that never ends', 'A spider trap'],
      ],
    },
    {
      kind: 'text',
      text: '**A crawler is a survey team for the web: a list of where to go, rules about how to visit, and a register of where it has been.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Crawler', meaning: 'A program that downloads web pages and follows the links on them to find more pages. Also called a spider or a bot.' },
        { term: 'Seed URLs', meaning: 'The hand-picked list of URLs a crawl starts from.' },
        { term: 'URL frontier', meaning: 'Every URL the crawler has found but not fetched yet, organized to decide what to fetch next.' },
        { term: 'Politeness', meaning: 'Limiting how hard the crawler hits any one site: one request at a time per host, with a pause between requests.' },
        { term: 'robots.txt', meaning: 'A file at the top of a site, such as `https://www.bakery.example/robots.txt`, that tells crawlers which paths they may fetch.' },
        { term: 'Fingerprint', meaning: 'A short number computed from a page’s content. Two pages with the same content get the same fingerprint.' },
        { term: 'Spider trap', meaning: 'A set of pages that produces an endless supply of new URLs, such as a calendar with a "next month" link that never ends.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Out of scope: running JavaScript to render pages, images and video, ranking, and the search index itself. The crawler hands pages to the indexer and stops there.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', 'Start from **seed URLs**, download pages, extract their links and follow them.'],
        ['Functional', 'Store a copy of every HTML page for the indexer to read.'],
        ['Functional', 'Obey each site’s **robots.txt**.'],
        ['Functional', '**Recrawl** pages to keep copies fresh: pages that change often get visited more often.'],
        ['Scale', 'About **1 billion pages a month**, and room to grow.'],
        ['Politeness', 'At most one request at a time to any host, with a pause between requests. Back off when a site is slow or says it’s overloaded.'],
        ['Robustness', 'Survive broken HTML, slow or dead servers, redirect loops and spider traps. A crashed machine resumes where it stopped instead of starting over.'],
        ['Efficiency', 'Never fetch the same URL twice in one crawl, and never store the same content twice.'],
      ],
    },
    {
      kind: 'think',
      question: 'Why is politeness a hard requirement and not just good manners?',
      answer:
        'Because the crawler is pointed at servers it doesn’t own. A fleet that can fetch thousands of pages a second can take down a small site like Ravi’s without meaning to, and from his side it looks exactly like an attack. Site owners then block the crawler, by IP address or in robots.txt, and the search app loses those pages for good. A crawler that isn’t polite gets thrown out of the web it’s trying to read.',
    },
    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'These numbers are assumptions for this exercise, not facts about any real crawler. The method comes from [back-of-the-envelope estimation](lesson:back-of-the-envelope).',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Assumptions first, then the arithmetic. All results are rounded.',
      code: `Assumptions
  Pages              1 billion per month
  HTML size          ~100 KB per page, ~25 KB compressed
  Links per page     ~50
  Average fetch      ~1 second (slow servers included)
  Gap per host       ~10 seconds (10× a 1-second fetch)
  Known URLs         ~5 billion (fetched or waiting)
  History            keep 12 monthly crawls
  Peak               2× the average

Pages/s      1B ÷ (30 days × 86,400 s) = 1B ÷ 2.59M s ≈ 400/s
             peak ≈ 800/s
Bandwidth    400 × 100 KB = 40 MB/s ≈ 320 Mbit/s uncompressed
             (~80 Mbit/s when pages arrive gzipped)
             peak ≈ 640 Mbit/s uncompressed
Storage      1B × 25 KB = 25 TB per month
             × 12 months = 300 TB
In flight    400/s × 1 s = ~400 fetches at once, peak ~800
Hosts busy   400/s × 10 s gap = at least 4,000 hosts at once
Link checks  400 pages/s × 50 links = 20,000 per second
Bloom filter 5B URLs × 10 bits = 50 Gbit ≈ 6.25 GB of RAM
             (under 1% false positives)`,
    },
    {
      kind: 'list',
      items: [
        '**400 pages a second is not the hard part.** Most of a fetch is waiting for someone else’s server. With asynchronous I/O, one machine keeps hundreds of fetches in flight, so a handful of fetcher machines covers the average with room to spare.',
        '**Politeness forces breadth.** If a typical host may be asked only once every 10 seconds, then 400 pages a second needs at least 4,000 different hosts in play at all times. The frontier must spread work across hosts, not dig deep into one site.',
        '**20,000 "have we seen this URL?" checks a second** must be answered from memory. A Bloom filter of 5 billion URLs fits in about 6 GB.',
        '**300 TB of pages** is a job for [object storage](lesson:object-storage), not a database.',
      ],
    },
    {
      kind: 'text',
      text: '**A crawler is limited by politeness and waiting, not by computing power.**',
    },
    { kind: 'heading', text: 'API' },
    {
      kind: 'text',
      text: 'A crawler has no public API. Its users are the indexer, which reads stored pages, and the operators who run it. The operator endpoints are small, authenticated REST calls ([APIs](lesson:apis-rest-graphql-grpc)). The interface that matters most is the one the crawler shows to every site it visits: its HTTP requests.',
    },
    {
      kind: 'table',
      columns: ['Endpoint', 'Purpose'],
      rows: [
        ['`POST /v1/seeds`', 'Add seed URLs to the frontier.'],
        ['`PUT /v1/hosts/{host}/limits`', 'Slow down or pause one host, for example after a site owner asks.'],
        ['`GET /v1/urls/{urlHash}`', 'Look up one URL’s crawl history: when it was fetched, the status, its fingerprint.'],
        ['`GET /v1/crawls/{crawlId}/stats`', 'Pages fetched, errors by type and the busiest hosts.'],
      ],
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'A request from the crawler. The User-Agent names the bot and links to a page explaining it, so a site owner like Ravi knows who to contact.',
      code: `GET /menu HTTP/1.1
Host: www.bakery.example
User-Agent: ExampleBot/1.0 (+https://search.example/bot)
Accept: text/html
Accept-Encoding: gzip`,
    },
    {
      kind: 'text',
      text: '`Accept-Encoding: gzip` asks the server to compress the page. A page of ~100 KB then travels as ~25 KB, which cuts bandwidth for both sides. That’s why the estimate shows 320 Mbit/s only if nothing were compressed.',
    },
    { kind: 'heading', text: 'Data model' },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Shown as SQL for clarity. At billions of rows, both tables live in a sharded key-value or wide-column store.',
      code: `CREATE TABLE urls (
  url_hash       BYTEA PRIMARY KEY,    -- 8-byte hash of the normalized URL
  url            TEXT NOT NULL,
  host           TEXT NOT NULL,
  status         SMALLINT,             -- last HTTP status, null = never fetched
  fetched_at     TIMESTAMPTZ,
  next_fetch_at  TIMESTAMPTZ,          -- set by the recrawl scheduler
  etag           TEXT,                 -- for conditional requests
  last_modified  TIMESTAMPTZ,
  fingerprint    BYTEA,                -- 8 bytes, of the content last stored
  page_ref       TEXT,                 -- file + offset in object storage
  failures       SMALLINT NOT NULL DEFAULT 0
);

CREATE TABLE hosts (
  host           TEXT PRIMARY KEY,
  robots_rules   TEXT,                 -- parsed robots.txt
  robots_at      TIMESTAMPTZ,          -- refetch after 24 hours
  gap_ms         INT NOT NULL,         -- pause between requests
  pages_crawled  INT NOT NULL DEFAULT 0  -- this crawl, for the host budget
);`,
    },
    {
      kind: 'list',
      items: [
        '**Shard by host, not by URL.** All of a host’s URLs and its politeness state then sit on one shard, and one crawler machine can own the host ([sharding](lesson:sharding)).',
        '**Pages don’t go in the database.** Object stores prefer fewer, larger objects, so fetchers pack thousands of compressed pages into one file of about 1 GB, in WARC, a standard file format for web archives. `page_ref` records the file name, the offset and the length.',
        '**`etag` and `last_modified` make recrawls cheap.** The next visit can ask "has this changed?" and get a tiny `304 Not Modified` instead of the whole page.',
      ],
    },
    { kind: 'heading', text: 'Architecture, built up step by step' },
    {
      kind: 'text',
      text: 'We start from Meera’s twenty-line loop and add one piece at a time. Each piece answers one of the requirements or numbers above.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the crawler',
        width: 800,
        height: 460,
        nodes: [
          seeds,
          { ...scheduler, hidden: true },
          { ...dns, hidden: true },
          { ...robots, hidden: true },
          frontier,
          fetchers,
          web,
          { ...urlSeen, hidden: true },
          parser,
          { ...contentSeen, hidden: true },
          { ...store, hidden: true },
        ],
        edges: [...archEdges, { id: 'fe-pa', from: 'fetchers', to: 'parser' }, { id: 'pa-fr', from: 'parser', to: 'frontier' }],
        steps: [
          {
            title: 'Start with the loop',
            caption: 'Seeds go into a list. A fetcher takes the next URL, downloads the page, and the parser adds every link back to the list. This is Meera’s first crawler. It works, but it hammers sites, refetches pages and wanders into traps.',
            hide: ['sch-fr', 'fe-dns', 'fe-rob', 'rob-web', 'fe-co', 'co-st', 'co-pa', 'pa-us', 'us-fr'],
            focus: ['seeds', 'frontier', 'fetchers', 'web', 'parser'],
            activeEdges: ['seeds-fr', 'fr-fe', 'fe-web', 'fe-pa', 'pa-fr'],
            packets: [
              { path: ['frontier', 'fetchers', 'web'], label: 'GET page' },
              { path: ['web', 'fetchers', 'parser'], label: 'HTML', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'Make the list a frontier',
            caption: 'The plain list becomes a frontier with two jobs: important URLs go first, and each host is asked only once every few seconds. The next diagram opens it up.',
            focus: ['frontier', 'fetchers'],
            activeEdges: ['fr-fe'],
            nodeState: { frontier: { badge: 'two jobs' } },
          },
          {
            title: 'Add a DNS cache',
            caption: 'Every fetch needs the server’s IP address. Asking a public resolver each time adds tens of milliseconds and a lot of load. The crawler runs its own caching resolver and reuses each answer until its TTL runs out.',
            show: ['dns', 'fe-dns'],
            focus: ['fetchers', 'dns'],
            activeEdges: ['fe-dns'],
          },
          {
            title: 'Add a robots.txt cache',
            caption: 'Before fetching from a host, the crawler needs its robots.txt rules. It downloads them once, keeps them for up to 24 hours, and checks every URL against them.',
            show: ['robots', 'fe-rob', 'rob-web'],
            focus: ['fetchers', 'robots', 'web'],
            activeEdges: ['fe-rob', 'rob-web'],
          },
          {
            title: 'Filter URLs the crawler already knows',
            caption: 'About 50 links per page means 20,000 URLs a second, and most are already known. A Bloom filter answers "seen it?" from memory, and only new URLs reach the frontier.',
            show: ['urlseen', 'pa-us', 'us-fr'],
            hide: ['pa-fr'],
            focus: ['parser', 'urlseen', 'frontier'],
            activeEdges: ['pa-us', 'us-fr'],
          },
          {
            title: 'Skip content the crawler already has',
            caption: 'Different URLs often serve the same page: a mobile site, a print view, a copy on another domain. A fingerprint of each page’s content catches these before they’re stored or parsed again.',
            show: ['content', 'fe-co', 'co-pa'],
            hide: ['fe-pa'],
            focus: ['fetchers', 'content', 'parser'],
            activeEdges: ['fe-co', 'co-pa'],
          },
          {
            title: 'Store pages in object storage',
            caption: 'New pages are packed into large compressed files in object storage: about 25 TB a month. The indexer reads them from there, on its own schedule.',
            show: ['store', 'co-st'],
            focus: ['content', 'store'],
            activeEdges: ['co-st'],
          },
          {
            title: 'Add a recrawl scheduler',
            caption: 'The web keeps changing. The scheduler finds pages whose next visit is due and puts them back in the frontier, next to brand-new URLs.',
            show: ['scheduler', 'sch-fr'],
            focus: ['scheduler', 'frontier'],
            activeEdges: ['sch-fr'],
          },
          {
            title: 'The complete design',
            caption: 'The frontier decides what to fetch and when. Fetchers download using cached DNS answers and robots rules. Duplicates are dropped twice, once by URL and once by content. New pages go to object storage, and their links feed the frontier again.',
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The loop stays the same. Everything we added decides what not to fetch, and when.**',
    },
    { kind: 'heading', text: 'The URL frontier: priority and politeness' },
    {
      kind: 'text',
      text: 'Meera’s first crawler used one first-in, first-out queue. Here’s why that hurt Ravi. His menu page had 300 links, all to his own site. They went into the queue together, came out together, and a hundred fetch threads grabbed them at the same moment.\n\nA classic fix comes from Mercator, a crawler built at Compaq’s research lab in the late 1990s. It splits the frontier into two layers. **Front queues** handle priority: one queue per priority level. **Back queues** handle politeness: each back queue holds URLs from exactly one host. A small **heap** (a structure that always keeps its smallest entry on top) records when each host may be contacted next.\n\nHow long should the gap be? A common rule of thumb makes it about ten times as long as the last fetch from that host took. A fast site answering in 0.4 seconds can be asked again after 4 seconds. A struggling one that took 2 seconds gets 20.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Inside the URL frontier',
        width: 800,
        height: 500,
        nodes: [prioritizer, f1, f2, f3, router, b1, b2, b3, heap, fetcherT],
        edges: frontierEdges,
        steps: [
          {
            title: 'Two layers of queues',
            caption: 'At the top, three front queues sorted by priority. Below them, back queues that each hold a single host, and a heap of the times each host may be visited next. We’ll follow URLs from top to bottom, then watch a fetch thread pick its work.',
            focus: ['prio', 'f1', 'f2', 'f3', 'router', 'b1', 'b2', 'b3', 'heap', 'fetcher'],
          },
          {
            title: 'A new URL gets a priority',
            caption: 'The parser has found `https://www.bakery.example/menu/cakes`. It’s an ordinary page on a known small site, so the prioritizer gives it priority 2 and appends it to that front queue.',
            focus: ['prio', 'f2'],
            activeEdges: ['p-f2'],
            packets: [{ path: ['prio', 'f2'], label: 'bakery /menu/cakes', tone: 'data' }],
            inspect: [
              {
                label: 'Priority rules (simplified)',
                content: lines(
                  'home page of a popular site         1',
                  'page that changed on the last visit  1',
                  'ordinary page on a known site        2',
                  'deep page, rarely changes            3',
                ),
              },
            ],
          },
          {
            title: 'The router favors priority 1',
            caption: 'The host router pulls URLs from the front queues, reading priority 1 most often, so important pages move faster. This one, `news.example/today`, goes to the back queue that already belongs to news.example.',
            focus: ['f1', 'router', 'b1'],
            activeEdges: ['f1-r', 'r-b1'],
            packets: [{ path: ['f1', 'router', 'b1'], label: 'news /today', tone: 'data' }],
            inspect: [
              {
                label: 'Host table',
                content: lines(
                  'news.example     -> back queue 1',
                  'bakery.example   -> back queue 2',
                  'wiki.example     -> back queue 3',
                ),
              },
            ],
          },
          {
            title: 'Which host is ready?',
            caption: 'A fetch thread is free. It doesn’t pick a URL; it asks the heap which host may be contacted soonest. The top entry is news.example, ready right now.',
            focus: ['fetcher', 'heap'],
            activeEdges: ['fe-heap'],
            packets: [
              { path: ['fetcher', 'heap'], label: 'next ready?' },
              { path: ['heap', 'fetcher'], label: 'news.example', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Heap at 10:00:00',
                content: lines(
                  'news.example     ready 10:00:00.0   <- top',
                  'wiki.example     ready 10:00:01.5',
                  'bakery.example   ready 10:00:20.0',
                ),
              },
            ],
          },
          {
            title: 'Take one URL from that host',
            caption: 'The thread takes exactly one URL from the head of the news.example queue and fetches it. The server answers in 0.4 seconds. While it does, no other thread can touch news.example, because its entry has left the heap.',
            focus: ['b1', 'fetcher'],
            activeEdges: ['b1-fe'],
            nodeState: { fetcher: { tone: 'busy', badge: 'fetch 0.4 s' } },
            packets: [{ path: ['b1', 'fetcher'], label: '/today', tone: 'data' }],
          },
          {
            title: 'The host goes back with a gap',
            caption: 'The fetch took 0.4 seconds, so news.example may be asked again in ten times that: 4 seconds. The thread puts the host back in the heap with its new ready time.',
            focus: ['fetcher', 'heap'],
            activeEdges: ['fe-heap'],
            nodeState: { b1: { badge: 'wait 4 s' } },
            packets: [{ path: ['fetcher', 'heap'], label: 'ready +4 s', tone: 'data' }],
            inspect: [
              {
                label: 'Heap at 10:00:00.4',
                content: lines(
                  'wiki.example     ready 10:00:01.5   <- top',
                  'news.example     ready 10:00:04.4',
                  'bakery.example   ready 10:00:20.0',
                ),
              },
            ],
          },
          {
            title: 'Ravi’s site waits its turn',
            caption: 'The bakery server took 2 seconds to answer last time, so it rests for 20. Its queue holds 300 URLs, but they come out one every 20 seconds or so, never in a burst. Meanwhile the threads work on other hosts.',
            focus: ['b2', 'heap'],
            nodeState: { b2: { tone: 'warn', badge: 'wait 20 s' }, heap: { badge: 'wiki on top' } },
          },
          {
            title: 'A back queue runs dry',
            caption: 'wiki.example’s last URL is fetched and its queue is empty. The router refills it from the front queues. A URL for a host that already has a queue goes there. The first URL for a host with no queue, here shop.example, takes over the empty one.',
            focus: ['router', 'f3', 'b3'],
            activeEdges: ['f3-r', 'r-b3'],
            nodeState: { b3: { tone: 'ok', badge: 'now shop.example' } },
            packets: [{ path: ['f3', 'router', 'b3'], label: 'shop /contact', tone: 'data' }],
          },
          {
            title: 'Fast for important pages, gentle on every host',
            caption: 'Priority decides which URLs reach the back queues first. The back queues and the heap guarantee one request at a time per host, with a gap that grows when a server slows down. Mercator’s authors suggested about three times as many back queues as fetch threads, so threads rarely wait.',
            focus: ['prio', 'f1', 'f2', 'f3', 'router', 'b1', 'b2', 'b3', 'heap', 'fetcher'],
            activeEdges: frontierEdges.map((e) => e.id),
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'At our scale, one frontier can’t live on one machine. We split the hosts across crawler machines by a hash of the host name, ideally with [consistent hashing](lesson:consistent-hashing). Each machine owns its hosts’ back queues and heap, so politeness for a host is enforced in exactly one place. When a parser finds a link to a host owned by another machine, it sends the URL there.\n\n**Front queues decide what matters. Back queues decide who waits.**',
    },
    {
      kind: 'think',
      question: 'Why not keep one queue and just have each thread sleep for a few seconds after fetching from a host?',
      answer:
        'Because sleeping wastes the thread, and it doesn’t stop the next thread. If the next 300 URLs in the queue are all from Ravi’s site, a hundred threads still hit him at once and then all sleep together. Politeness has to be a property of the host, not of the thread. Back queues give each host one place where its URLs wait, and the heap lets a free thread jump straight to a host that is ready.',
    },
    { kind: 'heading', text: 'Key flow: fetching one page' },
    {
      kind: 'text',
      text: 'The frontier has handed a fetch thread `https://www.bakery.example/menu`. It’s the first time the crawler has visited this host, so nothing about it is cached yet. Let’s follow every hop.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Fetching https://www.bakery.example/menu',
        width: 800,
        height: 390,
        nodes: [fxFetcher, fxDns, fxRobots, site, urlStore, fxContent, fxStore],
        edges: fetchEdges,
        steps: [
          {
            title: 'One URL, one host',
            caption: 'A fetch thread holds one URL from the bakery queue. Before it can download anything, it needs the server’s address and the site’s rules.',
            focus: ['fetcher'],
            nodeState: { fetcher: { badge: 'bakery /menu' } },
            inspect: [{ label: 'From the frontier', content: lines('url    https://www.bakery.example/menu', 'host   www.bakery.example', 'cached DNS? no    cached robots? no') }],
          },
          {
            title: 'Find the server’s address',
            caption: 'The DNS cache has never seen this host, so it resolves the name the normal way and keeps the answer for its TTL, one hour here. Every later fetch from this host skips this step.',
            focus: ['fetcher', 'dns'],
            activeEdges: ['fe-dns'],
            nodeState: { dns: { tone: 'warn', badge: 'miss, resolved' } },
            packets: [
              { path: ['fetcher', 'dns'], label: 'bakery IP?' },
              { path: ['dns', 'fetcher'], label: '203.0.113.10', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'DNS answer', content: 'www.bakery.example.  3600  IN  A  203.0.113.10', language: 'dns' }],
          },
          {
            title: 'Any rules for this host?',
            caption: 'The thread checks the robots cache before the page. Nothing is cached for this host, so it must fetch robots.txt first.',
            focus: ['fetcher', 'robots'],
            activeEdges: ['fe-rob'],
            nodeState: { robots: { tone: 'warn', badge: 'miss' } },
            packets: [
              { path: ['fetcher', 'robots'], label: 'rules?' },
              { path: ['robots', 'fetcher'], label: '(none cached)', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Ask the site for its rules',
            caption: 'The thread requests `/robots.txt`, always at the top of the site.',
            focus: ['fetcher', 'site'],
            activeEdges: ['fe-site'],
            packets: [{ path: ['fetcher', 'site'], label: 'GET /robots.txt' }],
          },
          {
            title: 'The rules come back',
            caption: 'Ravi’s server answers `200 OK` with a short file. After Saturday’s scare, he has blocked his endless events calendar.',
            focus: ['fetcher', 'site'],
            activeEdges: ['fe-site'],
            packets: [{ path: ['site', 'fetcher'], label: '200 robots.txt', tone: 'response' }],
            inspect: [
              {
                label: 'robots.txt',
                content: lines(
                  'User-agent: *',
                  'Disallow: /cart/',
                  'Disallow: /events',
                  'Allow: /events/today',
                ),
              },
            ],
          },
          {
            title: 'Cache the rules and check the URL',
            caption: 'The parsed rules go into the robots cache for 24 hours. No rule matches `/menu`, so it’s allowed. Had the URL been `/cart/checkout`, the thread would have stopped here without contacting the site again.',
            focus: ['fetcher', 'robots'],
            activeEdges: ['fe-rob'],
            nodeState: { robots: { tone: 'ok', badge: 'cached 24 h' }, fetcher: { tone: 'ok', badge: '/menu allowed' } },
            packets: [{ path: ['fetcher', 'robots'], label: 'store rules', tone: 'data' }],
          },
          {
            title: 'Fetch the page',
            caption: 'Now the real request goes out, naming the bot in its User-Agent and asking for a compressed reply.',
            focus: ['fetcher', 'site'],
            activeEdges: ['fe-site'],
            packets: [{ path: ['fetcher', 'site'], label: 'GET /menu' }],
            inspect: [
              {
                label: 'HTTP request',
                content: lines(
                  'GET /menu HTTP/1.1',
                  'Host: www.bakery.example',
                  'User-Agent: ExampleBot/1.0 (+https://search.example/bot)',
                  'Accept-Encoding: gzip',
                ),
              },
            ],
          },
          {
            title: 'The page arrives',
            caption: 'The server sends 21 KB of compressed HTML, about 84 KB once unpacked. The `ETag` and `Last-Modified` headers are saved for the next visit. The answer took 2 seconds, so the host’s next gap will be 20 seconds.',
            focus: ['fetcher', 'site'],
            activeEdges: ['fe-site'],
            nodeState: { fetcher: { badge: '84 KB HTML' } },
            packets: [{ path: ['site', 'fetcher'], label: '200 OK, 21 KB', tone: 'response' }],
            inspect: [
              {
                label: 'HTTP response',
                content: lines(
                  'HTTP/1.1 200 OK',
                  'Content-Type: text/html; charset=utf-8',
                  'Content-Encoding: gzip',
                  'ETag: "5f2a-9c1"',
                  'Last-Modified: Tue, 01 Dec 2026 18:30:00 GMT',
                ),
              },
            ],
          },
          {
            title: 'Have we stored this content before?',
            caption: 'The thread computes a fingerprint of the page’s text and looks it up. Nobody has stored this content before, so it’s new.',
            focus: ['fetcher', 'content'],
            activeEdges: ['fe-co'],
            nodeState: { content: { tone: 'ok', badge: 'new' } },
            packets: [{ path: ['fetcher', 'content'], label: 'fingerprint', tone: 'data' }],
            inspect: [{ label: 'Fingerprint check', content: lines('fingerprint  0x9e3779b97f4a7c15', 'seen before? no -> store it and parse it') }],
          },
          {
            title: 'Store the page',
            caption: 'The page joins the file currently being filled in object storage. When that file reaches about 1 GB, it’s closed and a new one starts.',
            focus: ['content', 'store'],
            activeEdges: ['co-st'],
            nodeState: { store: { tone: 'ok', badge: 'stored' } },
            packets: [{ path: ['content', 'store'], label: 'page, 21 KB', tone: 'data' }],
            inspect: [{ label: 'Where it went', content: lines('file    crawl-2026-12/pages-00731.warc.gz', 'offset  412,880,113', 'length  21,544') }],
          },
          {
            title: 'Record the visit',
            caption: 'Finally the URL’s row is updated: status, validators, fingerprint, where the page lives and when to come back. The HTML now goes to the parser to find new links.',
            focus: ['fetcher', 'urlstore'],
            activeEdges: ['fe-us'],
            nodeState: { urlstore: { tone: 'ok', badge: 'updated' } },
            packets: [{ path: ['fetcher', 'urlstore'], label: 'UPDATE urls', tone: 'data' }],
            inspect: [
              {
                label: 'Row written',
                content: lines(
                  "UPDATE urls SET status = 200,",
                  "  fetched_at = '2026-12-02 10:00:02',",
                  "  etag = '\"5f2a-9c1\"', fingerprint = x'9e3779b97f4a7c15',",
                  "  page_ref = 'pages-00731@412880113',",
                  "  next_fetch_at = '2026-12-09 10:00:02'",
                  'WHERE url_hash = x\'4c1d9a0e7b22f031\';',
                ),
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**DNS and robots.txt are paid once per host. After that, a fetch is one request and one reply.**',
    },
    { kind: 'heading', text: 'robots.txt, exactly' },
    {
      kind: 'text',
      text: 'The robots.txt convention is about thirty years old, but it only became a formal standard in September 2022, as [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309.html). The rules a crawler must get right are few and precise.\n\nThe file is split into **groups**. Each group starts with one or more `User-agent` lines and lists `Allow` and `Disallow` rules, each a path prefix. A crawler follows the group whose user-agent matches its own name, compared without regard to case. If no group names it, it follows the `*` group. When several rules match a URL, **the most specific one wins**: the rule with the most characters. If an `Allow` and a `Disallow` rule are equally long, the RFC says `Allow` should win.\n\nTake Ravi’s file. `/events/today` matches `Disallow: /events` (7 characters) and `Allow: /events/today` (13 characters). The longer rule wins, so today’s events page may be crawled. `/events?month=2391-04` matches only the `Disallow` rule, so the endless calendar is off limits.',
    },
    {
      kind: 'table',
      caption: 'What RFC 9309 says to do when fetching robots.txt goes wrong.',
      columns: ['What happens', 'What the crawler does'],
      rows: [
        ['`200 OK`', 'Follow the rules in the file.'],
        ['A redirect', 'Follow at least five redirects in a row. After that, the crawler may treat the file as unavailable.'],
        ['`4xx`, such as `404 Not Found`', 'The file is "unavailable": the crawler may fetch anything on the site.'],
        ['`5xx`, or the server can’t be reached', 'The file is "unreachable": assume **everything is disallowed**. If this lasts a long time (the RFC suggests 30 days as an example), the crawler may treat it as unavailable or keep using a cached copy.'],
        ['A cached copy', 'Don’t use it for more than 24 hours, unless the file is unreachable.'],
      ],
    },
    {
      kind: 'text',
      text: 'Two more details from the RFC. A crawler may stop reading a huge file, but not before the first 500 kibibytes, so a long robots.txt can’t easily hide rules from it. And the rules "are not a form of access authorization": robots.txt asks politely, it doesn’t lock anything. Private pages need real [authentication](lesson:authentication-and-authorization). You may also see `Crawl-delay` lines in the wild. That line isn’t part of the standard, so crawlers differ in whether they honor it.\n\n**A missing robots.txt means "go ahead". A broken one means "stay out".**',
    },
    {
      kind: 'think',
      question: 'Ravi’s server is overloaded, and robots.txt answers `503 Service Unavailable`. Why does the RFC say to assume everything is disallowed, rather than everything allowed?',
      answer:
        'A 503 means the crawler doesn’t know what the rules are. Guessing "allowed" could crawl pages the owner has blocked, and it adds load to a server that just said it’s struggling. Guessing "disallowed" costs the crawler a little freshness, and it can try again later. A `404`, on the other hand, is a clear answer: there is no file, so there are no rules.',
    },
    { kind: 'heading', text: 'Key flow: from a page to new URLs' },
    {
      kind: 'text',
      text: 'The same page can be written many ways. `HTTPS://WWW.Bakery.Example:443/menu` and `https://www.bakery.example/menu` are the same address. Without cleaning up, the crawler would fetch Ravi’s menu once per spelling. **URL normalization** rewrites every URL into one standard form. The URI standard, [RFC 3986](https://www.rfc-editor.org/rfc/rfc3986.html), lists the safe rewrites:',
    },
    {
      kind: 'list',
      items: [
        '**Lowercase** the scheme and the host name, and write the hex digits of percent-encodings like `%3A` in uppercase.',
        '**Drop the default port**, `:443` for https and `:80` for http, and write an empty path as `/`.',
        '**Remove dot segments**: `/menu/../menu/cakes` becomes `/menu/cakes`.',
        '**Decode** percent-encoded characters that never needed encoding, such as `%7E` for `~`.',
      ],
    },
    {
      kind: 'text',
      text: 'Crawlers add rules of their own on top. The part after `#` never reaches the server, so it’s dropped. Tracking parameters such as `utm_source` are often stripped too. That one is a judgment call: on some sites a parameter really does change the page.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From one page to new URLs',
        width: 800,
        height: 300,
        nodes: [lkParser, bloom, lkStore, lkFrontier],
        edges: linkEdges,
        steps: [
          {
            title: 'Six links on Ravi’s menu',
            caption: 'The parser reads the menu page’s HTML and finds six links. Written as they appear, they look like six different places.',
            focus: ['parser'],
            nodeState: { parser: { tone: 'busy', badge: '6 links' } },
            inspect: [
              {
                label: 'Links as written',
                content: lines(
                  '/menu/cakes',
                  './about',
                  'HTTPS://WWW.Bakery.Example:443/menu#prices',
                  '/menu/../menu/cakes?utm_source=insta',
                  'mailto:ravi@bakery.example',
                  'https://news.example/food/best-cakes',
                ),
              },
            ],
          },
          {
            title: 'Normalize them',
            caption: 'Each link is resolved against the page’s own URL, then normalized. The `mailto:` link isn’t a web page, so it’s dropped. Two spellings turn out to be the same page. Six links become four URLs, and one of them is the menu page itself.',
            focus: ['parser'],
            nodeState: { parser: { tone: 'busy', badge: '4 URLs' } },
            inspect: [
              {
                label: 'After normalizing',
                content: lines(
                  'https://www.bakery.example/menu/cakes   (2 spellings)',
                  'https://www.bakery.example/about',
                  'https://www.bakery.example/menu         (this page)',
                  'https://news.example/food/best-cakes',
                  'mailto:...                              dropped',
                ),
              },
            ],
          },
          {
            title: 'Ask the Bloom filter',
            caption: 'All four URLs go to the Bloom filter. It’s pure memory, so 20,000 of these checks a second is easy.',
            focus: ['parser', 'bloom'],
            activeEdges: ['pa-bl'],
            packets: [{ path: ['parser', 'bloom'], label: 'seen? × 4' }],
          },
          {
            title: 'Two new, two probably seen',
            caption: 'The menu page and the news article are "probably seen": the crawler knew both already. `/menu/cakes` and `/about` hit at least one 0 bit, so they’re definitely new.',
            focus: ['parser', 'bloom'],
            activeEdges: ['pa-bl'],
            nodeState: { bloom: { tone: 'ok', badge: '2 new' } },
            packets: [{ path: ['bloom', 'parser'], label: '2 new, 2 seen', tone: 'data' }],
            inspect: [
              {
                label: 'Answers',
                content: lines(
                  '/menu                       probably seen  -> skip',
                  'news.example/.../best-cakes probably seen  -> skip',
                  '/menu/cakes                 definitely new',
                  '/about                      definitely new',
                ),
              },
            ],
          },
          {
            title: 'Record the new URLs',
            caption: 'The two new URLs get rows in the URL store, with no fetch yet. The store is the full record; the Bloom filter is only a fast way to ask it.',
            focus: ['parser', 'urlstore'],
            activeEdges: ['pa-us'],
            nodeState: { urlstore: { tone: 'ok', badge: '+2 rows' } },
            packets: [{ path: ['parser', 'urlstore'], label: 'INSERT 2 URLs', tone: 'data' }],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'INSERT INTO urls (url_hash, url, host)',
                  "VALUES (x'a17f…', 'https://www.bakery.example/menu/cakes',",
                  "        'www.bakery.example'),",
                  "       (x'03c2…', 'https://www.bakery.example/about',",
                  "        'www.bakery.example')",
                  'ON CONFLICT (url_hash) DO NOTHING;',
                ),
              },
            ],
          },
          {
            title: 'Add them to the filter',
            caption: 'Their bits are set in the Bloom filter, so the next page that links to `/menu/cakes` gets "probably seen" straight away.',
            focus: ['parser', 'bloom'],
            activeEdges: ['pa-bl'],
            packets: [{ path: ['parser', 'bloom'], label: 'set bits × 2', tone: 'data' }],
          },
          {
            title: 'Into the frontier',
            caption: 'Both URLs go to the frontier with a priority. Both belong to the bakery host, so they’ll wait in its back queue and come out one at a time, about 20 seconds apart.',
            focus: ['parser', 'frontier'],
            activeEdges: ['pa-fr'],
            nodeState: { frontier: { tone: 'ok', badge: '+2 URLs' } },
            packets: [{ path: ['parser', 'frontier'], label: '2 URLs, priority 2', tone: 'data' }],
          },
          {
            title: 'Six links, two fetches',
            caption: 'Normalization turned six links into four URLs, and the Bloom filter turned four into two. Across the whole crawl, most links point to pages the crawler already knows, and this is where they stop.',
            focus: ['parser', 'bloom', 'urlstore', 'frontier'],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'The Bloom filter can give false positives. What does one cost the crawler, and how could you avoid it?',
      answer:
        'A false positive says "probably seen" for a URL that is really new, so that page is never crawled. At 10 bits per URL, that’s under 1% of new URLs. If that’s too many, you have two fixes. Give the filter more bits: 16 per URL brings it to about 0.05%. Or treat "probably seen" as a hint and confirm it with one lookup in the URL store. "Definitely new" answers, which never lie, still skip the store entirely.',
    },
    {
      kind: 'text',
      text: '**Normalize first, then ask the filter. Every spelling you miss is a page fetched twice.**',
    },
    { kind: 'heading', text: 'Duplicate content' },
    {
      kind: 'text',
      text: 'Different URLs often serve identical pages: `m.bakery.example/menu` for phones, a print view, a copy on a mirror site. URL deduplication can’t catch these, because the URLs really are different. So the crawler also fingerprints the content.\n\nFor **exact copies**, hash the page’s text after stripping the HTML, and keep a set of the hashes seen. A 64-bit hash per page is 8 GB for a billion pages, small enough to keep in memory across a few machines. Same hash, same content: skip storing it and skip parsing its links again.\n\n**Near copies** are harder. Two pages that differ only in an ad or a timestamp hash to completely different values. A **SimHash** fingerprint is built so that similar pages get fingerprints that differ in only a few bits. "Is this a near-duplicate?" then becomes "is any stored fingerprint within 3 bits of this one?".',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'What Google has published',
      text: 'In the 2007 paper [Detecting Near-Duplicates for Web Crawling](https://research.google/pubs/detecting-near-duplicates-for-web-crawling/), Google engineers described a near-duplicate detector for web crawling built on SimHash. For a repository of 8 billion web pages, they found 64-bit fingerprints reasonable, treating two pages as near-duplicates when their fingerprints differ in at most 3 bit positions.',
    },
    { kind: 'heading', text: 'Recrawl scheduling' },
    {
      kind: 'text',
      text: 'A crawl is never finished. The news home page changes every few minutes; Ravi’s "About us" page changes once a year. Visiting both monthly wastes effort on one and misses changes on the other.\n\nOne simple approach adapts to each page. After every visit, compare the new fingerprint with the stored one. If the page changed, halve its interval, down to a floor of an hour or so. If it didn’t, double it, up to a ceiling of about a month. Important pages get a shorter ceiling. The scheduler then reads `next_fetch_at` from the URL store and feeds due pages back into the frontier.\n\nRevisits can also be cheap. The crawler sends the validators it saved last time, and an unchanged page costs a few hundred bytes instead of 21 KB.',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'A conditional recrawl. If neither validator matches anymore, the server sends the full page with 200 OK instead.',
      code: `GET /menu HTTP/1.1
Host: www.bakery.example
User-Agent: ExampleBot/1.0 (+https://search.example/bot)
If-None-Match: "5f2a-9c1"
If-Modified-Since: Tue, 01 Dec 2026 18:30:00 GMT

HTTP/1.1 304 Not Modified
ETag: "5f2a-9c1"`,
    },
    {
      kind: 'text',
      text: '`If-None-Match` sends back the `ETag` from the last visit, and `If-Modified-Since` sends back the date. When a request has both, the server goes by `If-None-Match`. `304 Not Modified` means "you already have it". The interval doubles, and nothing is stored. Not every server supports validators, so for the rest the fingerprint comparison does the same job after a full download.\n\n**Visit pages as often as they change, and ask "has it changed?" before downloading it again.**',
    },
    { kind: 'heading', text: 'Key flow: when things go wrong' },
    {
      kind: 'text',
      text: 'On the open web, failure is normal. Servers time out, answer with errors, redirect in circles, and serve the same page under new names. A crawler fetching 400 pages a second sees every one of these many times a minute. Here’s one bad evening at the bakery host, handled the way the design intends.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Disallowed, overloaded, silent, looping, copied',
        width: 800,
        height: 360,
        nodes: [trFetcher, trRobots, trSite, trContent, trFrontier],
        edges: troubleEdges,
        steps: [
          {
            title: 'A bad evening at one host',
            caption: 'The fetch thread works through the bakery queue. The host’s robots rules are cached, and its address too. Each next URL will go wrong in a different way.',
            focus: ['fetcher', 'site', 'frontier'],
            nodeState: { fetcher: { badge: 'bakery queue' } },
          },
          {
            title: 'Disallowed: never fetched',
            caption: 'Next is `/cart/checkout`, linked from every page. The cached rules say `Disallow: /cart/`, so the thread drops it. Ravi’s server never hears about it.',
            focus: ['fetcher', 'robots'],
            activeEdges: ['fe-rob'],
            nodeState: { fetcher: { tone: 'warn', badge: 'skipped' } },
            packets: [
              { path: ['fetcher', 'robots'], label: '/cart/checkout?' },
              { path: ['robots', 'fetcher'], label: 'disallowed', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Overloaded: 503',
            caption: 'Next, `/menu/cakes`. The server answers `503 Service Unavailable` with `Retry-After: 120`: "I’m overloaded, come back in two minutes."',
            focus: ['fetcher', 'site'],
            activeEdges: ['fe-site'],
            nodeState: { site: { tone: 'error', badge: 'overloaded' } },
            packets: [
              { path: ['fetcher', 'site'], label: 'GET /menu/cakes' },
              { path: ['site', 'fetcher'], label: '503 Retry-After', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'HTTP response', content: lines('HTTP/1.1 503 Service Unavailable', 'Retry-After: 120') }],
          },
          {
            title: 'Back off the whole host',
            caption: 'The URL goes back to the front of the bakery queue, and the host’s ready time moves two minutes ahead. It’s the host that’s struggling, so none of its URLs are fetched until then.',
            focus: ['fetcher', 'frontier'],
            activeEdges: ['fe-fr'],
            nodeState: { frontier: { tone: 'warn', badge: 'paused 2 min' } },
            packets: [{ path: ['fetcher', 'frontier'], label: 'retry in 120 s', tone: 'data' }],
          },
          {
            title: 'Silent: a timeout',
            caption: 'Two minutes later the thread tries again. This time the server accepts the connection and then says nothing. After 30 seconds the thread gives up rather than wait forever.',
            focus: ['fetcher', 'site'],
            activeEdges: ['fe-site'],
            nodeState: { site: { tone: 'error', badge: 'no reply' }, fetcher: { tone: 'error', badge: 'timed out' } },
            packets: [{ path: ['fetcher', 'site'], label: 'GET /menu/cakes' }],
          },
          {
            title: 'Retry later, with growing gaps',
            caption: 'The failure is recorded and the URL retries after 4 minutes, then 8 if that fails too. After 3 failures it waits for its next scheduled recrawl, so one dead page can’t keep a thread busy all night.',
            focus: ['fetcher', 'frontier'],
            activeEdges: ['fe-fr'],
            nodeState: { frontier: { badge: 'attempt 2 of 3' } },
            packets: [{ path: ['fetcher', 'frontier'], label: 'retry in 4 min', tone: 'data' }],
          },
          {
            title: 'A redirect',
            caption: 'Next, `/offers`. The server answers `301 Moved Permanently` to `/offers/`. That’s normal, so the thread follows it and counts one redirect.',
            focus: ['fetcher', 'site'],
            activeEdges: ['fe-site'],
            nodeState: { fetcher: { badge: 'redirect 1 of 5' }, site: { tone: 'ok' } },
            packets: [
              { path: ['fetcher', 'site'], label: 'GET /offers' },
              { path: ['site', 'fetcher'], label: '301 -> /offers/', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Back where it started',
            caption: '`/offers/` answers `302 Found` pointing to `/offers`, a URL already in this chain. That’s a loop. The thread stops, marks the URL as a redirect loop and moves on. Even without a repeat, it would stop after 5 redirects.',
            focus: ['fetcher', 'site'],
            activeEdges: ['fe-site'],
            nodeState: { fetcher: { tone: 'error', badge: 'redirect loop' } },
            packets: [
              { path: ['fetcher', 'site'], label: 'GET /offers/' },
              { path: ['site', 'fetcher'], label: '302 -> /offers', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Redirect chain', content: lines('/offers   -> 301 -> /offers/', '/offers/  -> 302 -> /offers    already in chain: stop') }],
          },
          {
            title: 'A copy under another name',
            caption: 'Next, `https://m.bakery.example/menu`, the mobile site. It’s a different URL, so the Bloom filter let it through, and the server answers `200 OK`.',
            focus: ['fetcher', 'site'],
            activeEdges: ['fe-site'],
            nodeState: { site: { tone: 'ok' } },
            packets: [
              { path: ['fetcher', 'site'], label: 'GET m. /menu' },
              { path: ['site', 'fetcher'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Same fingerprint: skip it',
            caption: 'Its text has the same fingerprint as the `/menu` page stored an hour ago. The crawler records the URL as a duplicate and doesn’t store or parse it, so none of its 300 links are checked a second time.',
            focus: ['fetcher', 'content'],
            activeEdges: ['fe-co'],
            nodeState: { content: { tone: 'warn', badge: 'duplicate' } },
            packets: [
              { path: ['fetcher', 'content'], label: 'fingerprint', tone: 'data' },
              { path: ['content', 'fetcher'], label: 'seen: /menu', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Spending limits stop the traps',
            caption: 'Ravi blocked his calendar, but most trap sites never will. So the frontier gives every host a budget for each crawl and rejects URLs that look endless. A host that hits its budget waits for the next crawl.',
            focus: ['frontier'],
            nodeState: { frontier: { tone: 'ok', badge: 'limits on' } },
            inspect: [
              {
                label: 'Frontier limits (example values)',
                content: lines(
                  'pages per host per crawl     5,000 (more for big sites)',
                  'URL length                   2,000 characters at most',
                  'path depth                   12 segments at most',
                  'repeating segments           /a/b/a/b/a/b -> reject',
                ),
              },
            ],
          },
          {
            title: 'Every failure has a rule',
            caption: 'Robots rules stop forbidden pages before any request. Errors pause the host, not just the URL. Timeouts and retries have limits, loops are detected, copies are skipped, and budgets keep any one site from swallowing the crawl.',
            focus: ['fetcher', 'robots', 'site', 'content', 'frontier'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Spider traps aren’t always deliberate. Calendars, endless filter combinations on shopping sites (`?color=red&size=m&sort=price…`), and session ids in URLs all create unlimited addresses for a small number of real pages. Content fingerprints help, because many trap pages are empty and look identical. The per-host budget is the backstop: it caps the damage when every other check misses.\n\n**Assume every site can be slow, broken or infinite, and give every loop a limit.**',
    },
    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'list',
      items: [
        '**The frontier doesn’t fit in memory.** Billions of waiting URLs live on disk. Only the head of each queue is kept in memory, refilled in batches, so the disk is read in large sequential chunks.',
        '**Crashes.** A machine can die mid-fetch. Each URL a thread takes is leased, not removed. If the fetch isn’t confirmed within a few minutes, the lease expires and the URL is handed out again. That makes fetching at least once, so storing a page twice must be harmless, and the content fingerprint makes it so ([idempotency](lesson:delivery-guarantees-and-idempotency)).',
        '**DNS.** Even with a cache, new hosts appear all the time. Resolve a host when its first URL enters a back queue, not when a thread is waiting to fetch it.',
        '**Huge hosts.** One back queue per host would make a site with millions of pages take months at one request every few seconds. Large sites that can handle more load get a shorter gap, set by an operator or learned from fast, error-free responses.',
        '**Hostile sites.** Some servers send endless data or deliberately slow replies. Cap the page size (a few MB of HTML at most), the download time, and the number of redirects.',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Frontier', 'Priority front queues + per-host back queues', 'One FIFO queue', 'Important pages first and one request per host. More moving parts to build and persist.'],
        ['Politeness gap', 'About 10× the last fetch time, at least a few seconds', 'A fixed gap for every host', 'Slow servers automatically get more rest. Fast big sites may still need a manual override.'],
        ['URL dedup', 'Bloom filter in front of the URL store', 'Exact lookup for every link', 'About 6 GB of RAM answers 20,000 checks a second. Under 1% of new pages are wrongly skipped unless "probably seen" is confirmed.'],
        ['Content dedup', 'Exact hash, plus SimHash for near copies', 'URL dedup only', 'Mirrors and copies are stored once. Costs fingerprint storage and a near-match index.'],
        ['Partitioning', 'By host', 'By URL hash', 'Politeness lives in one place per host. A huge host loads one machine more than others.'],
        ['Recrawl', 'Adaptive interval + conditional GET', 'Fixed schedule', 'Fresh where it matters, cheap where nothing changed. Needs per-URL history.'],
      ],
    },
  ],
  takeaways: [
    'A crawler is a loop: take a URL, fetch it, extract links, add the new ones. The design is about what not to fetch, and when.',
    'The URL frontier has priority front queues and per-host back queues, with a heap of ready times, so important pages go first and each host gets one request at a time.',
    'RFC 9309: follow the most specific robots.txt rule, cache the file for at most 24 hours, treat a 404 as no rules and a 5xx as "disallow everything".',
    'Normalize URLs, then check them against a Bloom filter. Fingerprint content to catch copies that URLs can’t.',
    'Recrawl pages as often as they change, using conditional requests so unchanged pages cost a 304.',
    'Every failure gets a rule: back off the host on errors, cap timeouts, retries and redirects, and give each host a budget against spider traps.',
  ],
  references: [
    {
      title: 'RFC 9309: Robots Exclusion Protocol',
      url: 'https://www.rfc-editor.org/rfc/rfc9309.html',
      source: 'IETF',
      note: 'The standard for robots.txt: groups, matching, status codes and caching. Short and readable.',
    },
    {
      title: 'RFC 3986: Uniform Resource Identifier (URI): Generic Syntax',
      url: 'https://www.rfc-editor.org/rfc/rfc3986.html',
      source: 'IETF',
      note: 'Section 5 resolves relative links; section 6 lists the normalizations used in this lesson. Reference level.',
    },
    {
      title: 'Detecting near-duplicates for web crawling',
      url: 'https://research.google/pubs/detecting-near-duplicates-for-web-crawling/',
      source: 'Google Research (WWW 2007)',
      note: 'SimHash fingerprints for near-duplicate pages at the scale of billions. Advanced.',
    },
  ],
  explainIt:
    'A crawler loops: take a URL from the frontier, fetch it, store the page and add its new links back. The frontier has priority queues in front and one queue per host behind, with a heap of ready times, so each host gets one request at a time, with a gap that grows when it slows down. Fetchers cache DNS answers and follow robots.txt as RFC 9309 defines it. Links are normalized and checked against a Bloom filter, and content fingerprints catch copies. Pages go to object storage, and each page is recrawled about as often as it changes, with conditional requests. Hosts are split across machines so politeness lives in one place, and limits on retries, redirects and pages per host contain failures and traps.',
});
