import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Architecture diagram nodes (800 x 520)
// ---------------------------------------------------------------------------

const cdn: DiagramNode = {
  id: 'cdn',
  label: 'CDN',
  sublabel: 'photos',
  kind: 'cdn',
  x: 70,
  y: 50,
  w: 100,
  info: 'Serves photos and videos from locations near each reader ([CDN](lesson:content-delivery-networks)). It fetches a file from object storage only on a miss, so most media bytes never touch our servers.',
};

const storage: DiagramNode = {
  id: 'storage',
  label: 'Object storage',
  sublabel: 'media files',
  kind: 'storage',
  x: 245,
  y: 50,
  w: 156,
  info: 'Holds every uploaded photo and video, plus resized copies ([object storage](lesson:object-storage)). Clients upload straight to it with a pre-signed URL.',
};

const graph: DiagramNode = {
  id: 'graph',
  label: 'Social graph',
  sublabel: 'follow lists',
  kind: 'database',
  x: 725,
  y: 50,
  w: 140,
  info: 'Stores follows in both directions: "whom does Ravi follow?" and "who follows Priya?". Fan-out workers read the second list in pages of a few thousand ids.',
};

const clients: DiagramNode = {
  id: 'clients',
  label: 'Clients',
  sublabel: 'app + web',
  kind: 'mobile',
  x: 70,
  y: 280,
  w: 110,
  info: 'Mobile apps and the website. They post, scroll the feed, like posts, and download media from the CDN.',
};

const gateway: DiagramNode = {
  id: 'gateway',
  label: 'API gateway',
  sublabel: 'auth, routing',
  kind: 'gateway',
  x: 230,
  y: 280,
  w: 134,
  info: 'The front door ([API gateways](lesson:reverse-proxies-and-api-gateways)). It terminates TLS, checks the login token, applies [rate limits](lesson:rate-limiting) and routes each call to the right service.',
};

const postSvc: DiagramNode = {
  id: 'post',
  label: 'Post service',
  sublabel: 'create, like',
  kind: 'server',
  x: 400,
  y: 160,
  w: 140,
  info: 'A stateless service that checks and stores new posts, then announces them on the queue. It doesn’t wait for followers’ feeds to be updated.',
};

const queue: DiagramNode = {
  id: 'queue',
  label: 'Queue',
  sublabel: 'new posts',
  kind: 'queue',
  x: 580,
  y: 160,
  w: 120,
  info: 'A durable [message queue](lesson:message-queues) of "post created" events. It absorbs bursts: if a million people post during a big match, the events wait here instead of overloading the workers.',
};

const workers: DiagramNode = {
  id: 'workers',
  label: 'Fan-out',
  sublabel: 'workers',
  kind: 'worker',
  x: 735,
  y: 160,
  w: 110,
  info: 'The newspaper agents. They read "post created" events, look up the author’s followers, and add the post id to each follower’s feed list. More workers can be started when the queue backs up.',
};

const postsDb: DiagramNode = {
  id: 'postsdb',
  label: 'Posts DB',
  sublabel: 'by author',
  kind: 'database',
  x: 580,
  y: 280,
  w: 120,
  info: 'The source of truth for posts. [Sharded](lesson:sharding) by author id, so "Priya’s latest posts" is a query on one shard.',
};

const feedSvc: DiagramNode = {
  id: 'feed',
  label: 'Feed service',
  sublabel: 'read path',
  kind: 'server',
  x: 400,
  y: 390,
  w: 140,
  info: 'Builds each page of the home feed. It reads post ids from the feed cache and merges in posts from big accounts. Then it ranks them and turns the ids into full posts.',
};

const feedCache: DiagramNode = {
  id: 'feedcache',
  label: 'Feed cache',
  sublabel: 'ids per user',
  kind: 'cache',
  x: 735,
  y: 390,
  w: 124,
  info: 'One list per active user, holding the ids of the newest 500 posts from people they follow: the bundle waiting at each door. Only ids are stored, which keeps it small.',
};

const postCache: DiagramNode = {
  id: 'postcache',
  label: 'Post cache',
  sublabel: 'id → post',
  kind: 'cache',
  x: 580,
  y: 490,
  w: 124,
  info: 'Maps a post id to the post’s text, author and media links. On a miss it loads the post from the posts DB ([read-through](lesson:caching-strategies)).',
};

const counters: DiagramNode = {
  id: 'counters',
  label: 'Counters',
  sublabel: 'like counts',
  kind: 'cache',
  x: 400,
  y: 490,
  w: 120,
  info: 'In-memory like and comment counts per post. They’re updated in batches, so a viral post doesn’t cause one write per tap.',
};

const archEdges: DiagramEdge[] = [
  { id: 'c-gw', from: 'clients', to: 'gateway' },
  { id: 'c-cdn', from: 'clients', to: 'cdn' },
  { id: 'c-st', from: 'clients', to: 'storage' },
  { id: 'cdn-st', from: 'cdn', to: 'storage' },
  { id: 'gw-post', from: 'gateway', to: 'post' },
  { id: 'gw-feed', from: 'gateway', to: 'feed' },
  { id: 'post-db', from: 'post', to: 'postsdb' },
  { id: 'post-q', from: 'post', to: 'queue' },
  { id: 'q-w', from: 'queue', to: 'workers' },
  { id: 'w-graph', from: 'workers', to: 'graph' },
  { id: 'w-fc', from: 'workers', to: 'feedcache' },
  { id: 'feed-fc', from: 'feed', to: 'feedcache' },
  { id: 'feed-pc', from: 'feed', to: 'postcache' },
  { id: 'pc-db', from: 'postcache', to: 'postsdb' },
  { id: 'feed-cnt', from: 'feed', to: 'counters' },
];

// ---------------------------------------------------------------------------
// Fan-out on write (push) diagram
// ---------------------------------------------------------------------------

const priya: DiagramNode = {
  id: 'priya',
  label: 'Priya',
  sublabel: 'posts',
  kind: 'mobile',
  x: 60,
  y: 80,
  w: 100,
  info: 'Priya has 300 followers. She’s about to post her sunrise photo.',
};

const pushPost: DiagramNode = { ...postSvc, x: 230, y: 80 };
const pushDb: DiagramNode = { ...postsDb, x: 420, y: 80 };
const pushQueue: DiagramNode = { ...queue, x: 230, y: 210 };
const pushWorker: DiagramNode = { ...workers, label: 'Fan-out', sublabel: 'worker', x: 420, y: 210 };
const pushGraph: DiagramNode = { ...graph, x: 630, y: 210 };
const pushFeedCache: DiagramNode = { ...feedCache, x: 420, y: 330, w: 130 };

const ravi: DiagramNode = {
  id: 'ravi',
  label: 'Ravi',
  sublabel: 'follower',
  kind: 'mobile',
  x: 60,
  y: 330,
  w: 100,
  info: 'Ravi follows Priya and 199 other accounts. He opens the app a few minutes after Priya posts.',
};

const pushFeed: DiagramNode = { ...feedSvc, x: 230, y: 330 };

const pushEdges: DiagramEdge[] = [
  { id: 'p-post', from: 'priya', to: 'post' },
  { id: 'post-db', from: 'post', to: 'postsdb' },
  { id: 'post-q', from: 'post', to: 'queue' },
  { id: 'q-w', from: 'queue', to: 'workers' },
  { id: 'w-graph', from: 'workers', to: 'graph' },
  { id: 'w-fc', from: 'workers', to: 'feedcache' },
  { id: 'r-feed', from: 'ravi', to: 'feed' },
  { id: 'feed-fc', from: 'feed', to: 'feedcache' },
];

// ---------------------------------------------------------------------------
// Fan-out on read (pull) diagram
// ---------------------------------------------------------------------------

const pullRavi: DiagramNode = { ...ravi, x: 60, y: 170 };
const pullFeed: DiagramNode = { ...feedSvc, x: 250, y: 170 };
const pullGraph: DiagramNode = { ...graph, x: 540, y: 60, w: 150 };

const shard1: DiagramNode = {
  id: 'shard1',
  label: 'Posts shard 1',
  sublabel: 'some authors',
  kind: 'database',
  x: 540,
  y: 170,
  w: 150,
  info: 'One shard of the posts DB. It holds the posts of every author whose id hashes to this shard. Simplified: real systems have many more shards.',
};

const shard2: DiagramNode = {
  id: 'shard2',
  label: 'Posts shard 2',
  sublabel: 'other authors',
  kind: 'database',
  x: 540,
  y: 280,
  w: 150,
  info: 'Another shard. Ravi follows authors spread across every shard, so his feed needs an answer from each of them.',
};

const pullEdges: DiagramEdge[] = [
  { id: 'r-feed', from: 'ravi', to: 'feed' },
  { id: 'feed-graph', from: 'feed', to: 'graph' },
  { id: 'feed-s1', from: 'feed', to: 'shard1' },
  { id: 'feed-s2', from: 'feed', to: 'shard2' },
];

// ---------------------------------------------------------------------------
// Rebuilding an expired feed list
// ---------------------------------------------------------------------------

const arjun: DiagramNode = {
  id: 'arjun',
  label: 'Arjun',
  sublabel: 'returning',
  kind: 'mobile',
  x: 60,
  y: 190,
  w: 110,
  info: 'Arjun follows 150 accounts but hasn’t opened the app in two months, so nobody has kept a feed list for him.',
};

const rbFeed: DiagramNode = { ...feedSvc, x: 250, y: 190 };
const rbFeedCache: DiagramNode = { ...feedCache, x: 560, y: 60, w: 150 };
const rbGraph: DiagramNode = { ...graph, x: 560, y: 190, w: 150 };
const rbPostsDb: DiagramNode = { ...postsDb, x: 560, y: 310, w: 150 };
const rbWorkers: DiagramNode = { ...workers, x: 740, y: 60 };

// ---------------------------------------------------------------------------
// Hybrid read + hydration diagram
// ---------------------------------------------------------------------------

const hyRavi: DiagramNode = { ...ravi, x: 60, y: 220 };
const hyFeed: DiagramNode = { ...feedSvc, x: 250, y: 220 };
const hyFeedCache: DiagramNode = { ...feedCache, x: 560, y: 50, w: 150 };
const hyGraph: DiagramNode = { ...graph, x: 560, y: 135, w: 150 };

const celebPosts: DiagramNode = {
  id: 'celeb',
  label: 'Recent posts',
  sublabel: 'per big account',
  kind: 'cache',
  x: 560,
  y: 220,
  w: 150,
  info: 'For each account with a huge following, a short list of its newest post ids: the stack at the society gate. Readers pull from it at read time instead of the author pushing to millions of feeds.',
};

const hyPostCache: DiagramNode = { ...postCache, x: 560, y: 305, w: 150 };
const hyCounters: DiagramNode = { ...counters, x: 560, y: 390, w: 150 };

const hyEdges: DiagramEdge[] = [
  { id: 'r-feed', from: 'ravi', to: 'feed' },
  { id: 'feed-fc', from: 'feed', to: 'feedcache' },
  { id: 'feed-graph', from: 'feed', to: 'graph' },
  { id: 'feed-celeb', from: 'feed', to: 'celeb' },
  { id: 'feed-pc', from: 'feed', to: 'postcache' },
  { id: 'feed-cnt', from: 'feed', to: 'counters' },
];

// ---------------------------------------------------------------------------
// Likes diagram
// ---------------------------------------------------------------------------

const meera: DiagramNode = {
  id: 'meera',
  label: 'Meera',
  sublabel: 'taps like',
  kind: 'mobile',
  x: 60,
  y: 170,
  w: 110,
  info: 'Meera likes a post that’s going viral. Thousands of other people are tapping like on the same post every second.',
};

const likeSvc: DiagramNode = {
  id: 'likesvc',
  label: 'Like service',
  sublabel: 'stateless',
  kind: 'server',
  x: 230,
  y: 170,
  w: 140,
  info: 'Records likes and unlikes. It writes the like itself right away and leaves the counting to an aggregator that works in the background.',
};

const likesDb: DiagramNode = {
  id: 'likesdb',
  label: 'Likes table',
  sublabel: 'one row per like',
  kind: 'database',
  x: 450,
  y: 70,
  w: 150,
  info: 'The source of truth: one row per (post, user). The primary key makes a second like by the same person impossible, so retries are harmless.',
};

const likeEvents: DiagramNode = {
  id: 'events',
  label: 'Like events',
  sublabel: 'stream',
  kind: 'queue',
  x: 450,
  y: 270,
  w: 140,
  info: 'A durable [stream](lesson:pub-sub-and-event-streaming) of "liked" and "unliked" events, partitioned by post id.',
};

const aggregator: DiagramNode = {
  id: 'agg',
  label: 'Aggregator',
  sublabel: 'batches',
  kind: 'worker',
  x: 650,
  y: 270,
  w: 126,
  info: 'Reads like events in batches, adds them up per post in memory, and applies one increment per post per batch.',
};

const likeCounters: DiagramNode = { ...counters, x: 650, y: 70, w: 130 };

const likeEdges: DiagramEdge[] = [
  { id: 'm-like', from: 'meera', to: 'likesvc' },
  { id: 'like-db', from: 'likesvc', to: 'likesdb' },
  { id: 'like-ev', from: 'likesvc', to: 'events' },
  { id: 'ev-agg', from: 'events', to: 'agg' },
  { id: 'agg-cnt', from: 'agg', to: 'counters' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Priya drove up to Nandi Hills before dawn to catch the sunrise. On the way back she posts the photo: "Sunrise from Nandi Hills". A few minutes later Ravi, still in bed in Bengaluru, opens the app. Her photo is at the top of his feed, above a cousin’s wedding album and the morning’s cricket score. He taps the heart and keeps scrolling.\n\nThat list is a **news feed**, the home screen of a social app. You follow people, they post, and their posts appear in one scrolling list, newest or most interesting first. Each post shows its text, photos, and counts of likes and comments.\n\nThe features are simple. The hard part is one number: every post must reach the feed of everyone who follows its author. Priya has 300 followers, but some accounts have tens of millions. We’ll design it with the [nine-step framework](lesson:system-design-framework), and most of the lesson is about one decision. Do you build each feed when a post is written, or when the feed is read?',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'This is a design *in the style of* the home timelines of large social apps, built from the concepts in this course. It doesn’t describe how any particular product is built. Where a company has published details, the lesson says so and links to the source.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The newspaper agent before dawn',
      text: 'Long before Ravi wakes up, the newspaper agent near his building sits on the pavement with bundles from four publishers. He sorts them house by house: flat 302 takes an English daily and a Kannada daily, flat 405 takes a business paper. When Ravi opens his door, his papers are already there. All the work happened before anyone asked.\n\nNow picture a town with no agent. Every reader walks to each publisher’s office in the morning, collects one copy from each, and sorts them at home. Nothing is wasted on people who stay in bed, but every reader’s morning gets slower with every paper they take.',
    },
    {
      kind: 'table',
      caption: 'Every part of the newspaper round has a partner in the design.',
      columns: ['The newspaper round', 'The news feed'],
      rows: [
        ['Publishers', 'People who post'],
        ['The agent sorting bundles house by house before dawn', 'Fan-out workers adding each new post’s id to every follower’s feed list'],
        ['Papers waiting at Ravi’s door', 'Ravi’s precomputed feed in a cache: one read when he opens the app'],
        ['Each reader collecting from every publisher', 'Building the feed at read time: fetch everyone’s latest posts and merge them'],
      ],
    },
    {
      kind: 'text',
      text: 'The first way is called **fan-out on write**, and the second **fan-out on read**. **Either you pay once when a post is written, or you pay every time a feed is read.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Home feed', meaning: 'The list of posts a user sees from the accounts they follow. Also called a home timeline.' },
        { term: 'Fan-out', meaning: 'Delivering one thing to many receivers, as in [pub/sub](lesson:pub-sub-and-event-streaming). Here: getting one post into many feeds.' },
        { term: 'Fan-out on write (push)', meaning: 'When someone posts, add the post’s id to every follower’s precomputed feed right away. Reading a feed is then a single lookup.' },
        { term: 'Fan-out on read (pull)', meaning: 'Store each post once. When someone opens their feed, fetch the latest posts of everyone they follow and merge them.' },
        { term: 'Hydration', meaning: 'Turning a list of post ids into full posts by looking up each post’s text, author, media and counts.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Out of scope: direct messages, search, ads, stories, notifications and content moderation tools.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', 'Users **create posts** with text and optionally photos or a short video.'],
        ['Functional', 'Users **follow** and unfollow other accounts. Following is one-way, so it needs no approval.'],
        ['Functional', 'The **home feed** shows posts from followed accounts, newest first, with an option for a simple ranked order.'],
        ['Functional', 'Each post shows **like and comment counts**. Users can like and unlike posts.'],
        ['Scale', '200 million daily active users. Most accounts have hundreds of followers; a few have tens of millions.'],
        ['Latency', 'The feed loads in under 300 ms at p99, meaning 99 of every 100 loads ([percentiles](lesson:latency-and-throughput)).'],
        ['Freshness', 'A new post appears in followers’ feeds within a few seconds. The author sees their own post immediately.'],
        ['Availability', 'Reading the feed matters most: 99.99%. Posting can tolerate short delays.'],
        ['Consistency', '[Eventual consistency](lesson:consistency-models) is fine for feeds and counts. Nobody is harmed if a like count is a few seconds behind.'],
        ['Durability', 'A post that was accepted is never lost.'],
      ],
    },
    {
      kind: 'think',
      question: 'Why can a news feed accept eventual consistency, when a bank balance can’t?',
      answer:
        'Nobody can tell whether Priya’s photo reached their feed in 2 seconds or 5, and nobody acts on an exact like count. A slightly stale feed costs nothing. In exchange, the system can copy data into caches and precomputed feeds that update in the background, and that’s exactly what makes reads fast. A bank balance is different: a stale value can let someone spend the same money twice.',
    },
    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'These numbers are assumptions for this exercise, not facts about any real service. The method is from [back-of-the-envelope estimation](lesson:back-of-the-envelope). DAU means daily active users.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Assumptions first, then the arithmetic. All results are rounded.',
      code: `Assumptions
  DAU                 200 million
  Feed loads          10 per user per day
  Posts               10% of DAU post once a day
  Average followers   200
  Feed cache          newest 500 ids per user, ~40 bytes per entry
                      (id + timestamp + data-structure overhead)
  Post size           ~1 KB (text + metadata)
  Photos              20% of posts, ~500 KB stored (all sizes)
  Photos per load     2 shown, ~100 KB each at screen size
  Likes               20 per user per day
  Peak                3× the average

Feed reads   200M × 10 = 2B per day ÷ 86,400 ≈ 23,000/s, peak ≈ 70,000/s
Posts        20M per day ÷ 86,400 ≈ 230/s, peak ≈ 700/s
Fan-out      20M posts × 200 followers = 4B feed inserts per day
             ≈ 46,000/s, peak ≈ 140,000/s
Pull cost    23,000 feed reads/s × 200 followees
             = 4.6M author lookups/s if feeds were built on read
Feed cache   200M × 500 × 40 B = 4 TB, 8 TB with one replica each
Post data    20M × 1 KB = 20 GB per day ≈ 7.3 TB per year
Photos       4M × 500 KB = 2 TB per day ≈ 730 TB per year
Photo egress 2B loads × 2 photos × ~100 KB = 400 TB per day
             ≈ 4.6 GB/s on average
Likes        200M × 20 = 4B per day ≈ 46,000/s, peak ≈ 140,000/s`,
    },
    {
      kind: 'list',
      items: [
        '**Reads beat writes 100 to 1** (23,000 feed loads against 230 posts per second). That points toward doing extra work at write time if it makes reads cheap.',
        '**Building feeds on read is expensive**: 4.6 million author lookups per second on average. **Building them on write** costs 46,000 cache inserts per second, which a cache cluster handles easily.',
        '**The feed cache is a few terabytes.** It must be [sharded](lesson:sharding) across dozens of cache nodes, and it should only hold feeds for users who are actually active.',
        '**Photos dominate storage and bandwidth**: hundreds of terabytes a year, gigabytes per second going out. That’s a job for [object storage](lesson:object-storage) and a [CDN](lesson:content-delivery-networks), never the app servers.',
        '**Likes arrive as fast as fan-out inserts**, and they pile onto popular posts. Counting them needs its own design.',
      ],
    },
    { kind: 'heading', text: 'API' },
    {
      kind: 'text',
      text: 'The API is a handful of authenticated REST calls ([APIs](lesson:apis-rest-graphql-grpc)). The feed uses **cursor pagination**: each page returns an opaque cursor that marks where it ended, and the next request sends it back. Why not offset pagination ("skip 20, take 20")? New posts keep arriving at the top, so the second page would repeat posts Ravi has already seen.',
    },
    {
      kind: 'table',
      columns: ['Endpoint', 'Purpose'],
      rows: [
        ['`POST /v1/posts`', 'Create a post with text and optional media ids.'],
        ['`GET /v1/feed?limit=20&cursor=…`', 'Get the next page of the caller’s home feed.'],
        ['`POST /v1/media/uploads`', 'Get a pre-signed URL to upload a photo straight to object storage.'],
        ['`PUT /v1/users/{id}/followers/me`', 'Follow an account (`DELETE` to unfollow). `PUT` makes a repeated follow harmless.'],
        ['`PUT /v1/posts/{id}/likes/me`', 'Like a post (`DELETE` to unlike). Repeating it changes nothing.'],
      ],
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'Creating a post. The photo was already uploaded to object storage; the post only references it.',
      code: `POST /v1/posts HTTP/1.1
Host: api.feed.example
Authorization: Bearer <token>
Content-Type: application/json

{ "text": "Sunrise from Nandi Hills", "mediaIds": ["m_77"] }

HTTP/1.1 201 Created
Content-Type: application/json

{ "id": "p_9001", "authorId": "u_priya",
  "createdAt": "2026-11-30T07:12:03Z" }`,
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'Reading the feed. The cursor encodes the position of the last item, so the next page starts exactly after it.',
      code: `GET /v1/feed?limit=20 HTTP/1.1
Host: api.feed.example
Authorization: Bearer <token>

HTTP/1.1 200 OK
Content-Type: application/json

{
  "items": [
    { "id": "p_9001", "author": { "id": "u_priya", "name": "Priya" },
      "text": "Sunrise from Nandi Hills",
      "media": [{ "url": "https://media.feed.example/m_77_1080.jpg" }],
      "likes": 42, "comments": 3, "likedByMe": false },
    ...
  ],
  "nextCursor": "eyJ0cyI6MTc5NjAxMTIwMDAwMH0"
}`,
    },
    {
      kind: 'text',
      text: 'Notice what Ravi’s app gets back: whole posts with names, photo links and counts, ready to draw. The server did the work of turning ids into posts. That step is **hydration**, and we’ll build it shortly.',
    },
    { kind: 'heading', text: 'Data model' },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Shown as SQL for clarity. The feed lists live in a cache, not in a table.',
      code: `CREATE TABLE users (
  id              BIGINT PRIMARY KEY,
  name            TEXT NOT NULL,
  follower_count  BIGINT NOT NULL DEFAULT 0   -- decides push or pull
);

-- Stored twice, once per direction, each sharded by its first column.
CREATE TABLE following (            -- "whom does Ravi follow?"
  follower_id  BIGINT, followee_id BIGINT, created_at TIMESTAMPTZ,
  PRIMARY KEY (follower_id, followee_id)
);
CREATE TABLE followers (            -- "who follows Priya?"
  followee_id  BIGINT, follower_id BIGINT, created_at TIMESTAMPTZ,
  PRIMARY KEY (followee_id, follower_id)
);

CREATE TABLE posts (                -- sharded by author_id
  id          BIGINT PRIMARY KEY,   -- time-ordered id
  author_id   BIGINT NOT NULL,
  text        TEXT,
  media_keys  TEXT[],               -- object storage keys
  created_at  TIMESTAMPTZ NOT NULL,
  deleted_at  TIMESTAMPTZ
);
CREATE INDEX posts_by_author ON posts (author_id, id DESC);

CREATE TABLE likes (                -- one row per like
  post_id BIGINT, user_id BIGINT, created_at TIMESTAMPTZ,
  PRIMARY KEY (post_id, user_id)
);`,
    },
    {
      kind: 'text',
      text: '**Why store follows twice?** The two questions have different shard keys. "Whom does Ravi follow?" should touch one shard, keyed by Ravi. "Who follows Priya?" should also touch one shard, keyed by Priya. One table can’t be sharded both ways, so each follow writes two rows ([denormalization](lesson:choosing-a-database)). The cost is keeping both copies in step, which a background job driven by events can repair if one write fails.\n\n**Time-ordered post ids.** Post ids are generated so that newer posts get larger ids, for example Snowflake-style ids that start with a timestamp ([unique ID generation](lesson:unique-id-generation)). Sorting by id then means sorting by time, and an id doubles as a cursor position.\n\n**Feed entries** aren’t rows. Each active user has a list in the feed cache holding the ids of the newest 500 posts from people they follow. If the cache loses a user’s list, it can always be rebuilt from `following` and `posts`.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'A feed entry in the cache. A sorted set keeps its members ordered by a number called the score; here the score is the post’s creation time in milliseconds.',
      code: `feed:u_ravi   (sorted set, newest 500 entries)
  score            member
  1796022723000    p_9001     ← Priya, 07:12:03
  1796022101000    p_8990     ← Imran, 07:01:41
  1796019877000    p_8954     ← Lakshmi, 06:24:37
  ...`,
    },
    { kind: 'heading', text: 'The core decision: when to build each feed' },
    {
      kind: 'text',
      text: 'There are two ways to get Priya’s post into Ravi’s feed. **Fan-out on write** does the work when Priya posts: a background worker adds her post id to the feed list of each of her followers, like the agent sorting before dawn. **Fan-out on read** does the work when Ravi opens the app: the feed service fetches the latest posts of everyone Ravi follows and merges them, like a reader doing the rounds of every publisher. Here are both, followed by a side-by-side comparison.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Fan-out on write: push the post into every follower’s feed',
        width: 800,
        height: 400,
        nodes: [priya, pushPost, pushDb, pushQueue, pushWorker, pushGraph, ravi, pushFeed, pushFeedCache],
        edges: pushEdges,
        steps: [
          {
            title: 'Priya creates a post',
            caption: 'Priya’s app sends the post to the post service. Her photo is already in object storage, so the request is small.',
            focus: ['priya', 'post'],
            activeEdges: ['p-post'],
            packets: [{ path: ['priya', 'post'], label: 'POST /v1/posts' }],
            inspect: [{ label: 'Request body', content: '{ "text": "Sunrise from Nandi Hills", "mediaIds": ["m_77"] }' }],
          },
          {
            title: 'Store the post once',
            caption: 'The post service writes one row to Priya’s shard of the posts DB. This row is the source of truth. Everything else holds only its id.',
            focus: ['post', 'postsdb'],
            activeEdges: ['post-db'],
            packets: [{ path: ['post', 'postsdb'], label: 'INSERT', tone: 'data' }],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'INSERT INTO posts (id, author_id, text,',
                  '                   media_keys, created_at)',
                  "VALUES (9001, 42, 'Sunrise from Nandi Hills',",
                  "        '{media/m_77}', now());",
                ),
              },
            ],
          },
          {
            title: 'Announce the new post',
            caption: 'The service publishes a small "post created" event to the queue. It doesn’t wait for any follower’s feed to change.',
            focus: ['post', 'queue'],
            activeEdges: ['post-q'],
            packets: [{ path: ['post', 'queue'], label: 'post created', tone: 'event' }],
            inspect: [
              {
                label: 'Event',
                content: lines(
                  '{ "type": "post_created", "postId": "p_9001",',
                  '  "authorId": "u_priya",',
                  '  "createdAtMs": 1796022723000 }',
                ),
              },
            ],
          },
          {
            title: 'Priya gets her answer',
            caption: 'Priya sees `201 Created` within milliseconds. Her own app shows the post at the top of her feed right away, so she reads her own write.',
            focus: ['priya', 'post'],
            activeEdges: ['p-post'],
            nodeState: { priya: { tone: 'ok', badge: '201 Created' } },
            packets: [{ path: ['post', 'priya'], label: '201 Created', tone: 'response' }],
          },
          {
            title: 'A worker picks up the event',
            caption: 'A fan-out worker takes the event from the queue. If the worker crashes halfway, the event is delivered again, so the work must be safe to repeat ([idempotency](lesson:delivery-guarantees-and-idempotency)).',
            focus: ['queue', 'workers'],
            activeEdges: ['q-w'],
            packets: [{ path: ['queue', 'workers'], label: 'p_9001', tone: 'event' }],
          },
          {
            title: 'Look up Priya’s followers',
            caption: 'The worker reads Priya’s followers from the social graph, a page of a few thousand ids at a time. Priya has 300, so one page is enough.',
            focus: ['workers', 'graph'],
            activeEdges: ['w-graph'],
            packets: [
              { path: ['workers', 'graph'], label: 'followers of 42' },
              { path: ['graph', 'workers'], label: '300 ids', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'SELECT follower_id FROM followers',
                  'WHERE followee_id = 42   -- 42 is u_priya',
                  'ORDER BY follower_id',
                  'LIMIT 5000;',
                  '',
                  '→ 300 rows: u_ravi, u_imran, u_lakshmi, ...',
                ),
              },
            ],
          },
          {
            title: 'Push the id into 300 feeds',
            caption: 'For each follower, the worker adds `p_9001` to their feed list and trims it to 500 entries. Commands go out in batches. Adding the same id twice is harmless, which makes retries safe.',
            focus: ['workers', 'feedcache'],
            activeEdges: ['w-fc'],
            nodeState: { feedcache: { tone: 'busy', badge: '300 inserts' } },
            packets: [{ path: ['workers', 'feedcache'], label: 'ZADD × 300', tone: 'data' }],
            inspect: [
              {
                label: 'Cache commands, per follower',
                content: lines(
                  'ZADD feed:u_ravi 1796022723000 p_9001',
                  'ZREMRANGEBYRANK feed:u_ravi 0 -501',
                  '',
                  'The second command removes everything except',
                  'the 500 entries with the highest scores.',
                ),
              },
            ],
          },
          {
            title: 'Ravi opens the app',
            caption: 'Minutes later Ravi asks for his feed. The feed service already has it: Priya’s post is waiting at the top of his list, like the paper at his door.',
            focus: ['ravi', 'feed'],
            activeEdges: ['r-feed'],
            packets: [{ path: ['ravi', 'feed'], label: 'GET /v1/feed' }],
          },
          {
            title: 'One read builds the page',
            caption: 'One range read returns Ravi’s 20 newest post ids. No database query and no merging: all the expensive work happened when Priya posted.',
            focus: ['feed', 'feedcache'],
            activeEdges: ['feed-fc'],
            nodeState: { feedcache: { tone: 'ok', badge: '1 read' } },
            packets: [
              { path: ['feed', 'feedcache'], label: 'ZREVRANGE' },
              { path: ['feedcache', 'feed'], label: '20 ids', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Cache command',
                content: lines(
                  'ZREVRANGE feed:u_ravi 0 19 WITHSCORES',
                  '→ p_9001 1796022723000',
                  '  p_8990 1796022101000',
                  '  ... 18 more',
                ),
              },
            ],
          },
          {
            title: 'Ravi sees Priya’s post',
            caption:
              'The service turns the 20 ids into full posts (hydration, shown in the hybrid flow below) and sends the page back. Priya’s sunrise is at the top. **Priya’s post paid the cost once, so Ravi’s read is cheap.**',
            focus: ['ravi', 'feed'],
            activeEdges: ['r-feed'],
            packets: [{ path: ['feed', 'ravi'], label: '20 posts', tone: 'response' }],
            nodeState: { ravi: { tone: 'ok', badge: '200 OK' } },
          },
        ],
      },
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Fan-out on read: build the feed when Ravi asks for it',
        width: 800,
        height: 340,
        nodes: [pullRavi, pullFeed, pullGraph, shard1, shard2],
        edges: pullEdges,
        steps: [
          {
            title: 'Posting is just one insert',
            caption: 'With fan-out on read, Priya’s post is one row in her shard and nothing more. No queue, no workers, no feed lists. The cost moves to the moment someone reads.',
            focus: ['shard1'],
            nodeState: { shard1: { badge: 'p_9001 stored' } },
          },
          {
            title: 'Ravi opens the app',
            caption: 'Ravi asks for his feed. Nothing has been prepared for him, so the feed service must put it together now.',
            focus: ['ravi', 'feed'],
            activeEdges: ['r-feed'],
            packets: [{ path: ['ravi', 'feed'], label: 'GET /v1/feed' }],
          },
          {
            title: 'Whom does Ravi follow?',
            caption: 'The feed service asks the social graph for the accounts Ravi follows. It’s one query on Ravi’s shard of the `following` table.',
            focus: ['feed', 'graph'],
            activeEdges: ['feed-graph'],
            packets: [
              { path: ['feed', 'graph'], label: 'following of ravi' },
              { path: ['graph', 'feed'], label: '200 ids', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Ask every shard at once',
            caption: 'Those 200 accounts live on many shards. The feed service sends each shard one query for the newest posts of the accounts it holds, all in parallel. This pattern is called **scatter-gather**.',
            focus: ['feed', 'shard1', 'shard2'],
            activeEdges: ['feed-s1', 'feed-s2'],
            packets: [
              { path: ['feed', 'shard1'], label: 'recent posts' },
              { path: ['feed', 'shard2'], label: 'recent posts' },
            ],
            inspect: [
              {
                label: 'SQL, sent to each shard',
                content: lines(
                  'SELECT id, author_id, created_at',
                  'FROM posts',
                  'WHERE author_id IN (42, 57, 63, ...)',
                  '  AND deleted_at IS NULL',
                  'ORDER BY id DESC',
                  'LIMIT 20;',
                ),
              },
            ],
          },
          {
            title: 'The shards answer',
            caption: 'Each shard returns up to 20 recent posts. The page can’t be built until the slowest shard answers, so the feed is only as fast as the worst shard ([tail latency](lesson:latency-and-throughput)).',
            focus: ['feed', 'shard1', 'shard2'],
            activeEdges: ['feed-s1', 'feed-s2'],
            nodeState: { shard2: { tone: 'warn', badge: 'slowest: 80 ms' } },
            packets: [
              { path: ['shard1', 'feed'], label: '20 posts', tone: 'data' },
              { path: ['shard2', 'feed'], label: '20 posts', tone: 'data' },
            ],
          },
          {
            title: 'Merge and keep the newest 20',
            caption: 'Each shard’s list is already sorted by id. The service merges them by repeatedly taking the newest remaining head, and stops after 20 posts.',
            focus: ['feed'],
            nodeState: { feed: { tone: 'busy', badge: 'merging' } },
            inspect: [
              {
                label: 'Merging sorted lists',
                content: lines(
                  'shard 1: p_9001, p_8954, p_8870, ...',
                  'shard 2: p_8990, p_8961, p_8902, ...',
                  '',
                  'merged:  p_9001, p_8990, p_8961, p_8954, ...',
                  'keep the first 20',
                ),
              },
            ],
          },
          {
            title: 'Respond to Ravi',
            caption: 'Ravi gets the same page as with fan-out on write, and it always reflects the latest posts. But every single feed load paid for a graph query plus one query per shard.',
            focus: ['ravi', 'feed'],
            activeEdges: ['r-feed'],
            nodeState: { ravi: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['feed', 'ravi'], label: '20 posts', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'table',
      caption: 'Under our assumptions: 230 posts and 23,000 feed loads per second on average.',
      columns: ['', 'Fan-out on write (push)', 'Fan-out on read (pull)'],
      rows: [
        ['Work when posting', 'One insert per follower: 200 on average, millions for a big account', 'One insert'],
        ['Work when reading', 'One cache read', 'One graph query plus one query per shard, then a merge'],
        ['Read latency', 'Low and predictable', 'Set by the slowest shard'],
        ['Total load here', '~46,000 cache inserts per second', '~4.6 million author lookups per second'],
        ['Freshness', 'A post appears once the workers reach that follower', 'Always current'],
        ['Memory', 'A feed list for every active user (terabytes)', 'None beyond the posts themselves'],
        ['Wasted work', 'Feeds are built for followers who never open the app', 'None'],
        ['Unfollow, delete', 'Ids must be removed or filtered out', 'Nothing to clean up'],
      ],
    },
    {
      kind: 'think',
      question: 'Fan-out on write looks clearly better here. Where does it break?',
      answer:
        'At accounts with enormous followings. Suppose an account with 50 million followers posts, and the workers can spend 100,000 inserts per second on it. Delivering that one post takes 50,000,000 ÷ 100,000 = 500 seconds, more than 8 minutes. Meanwhile ordinary posts wait in the same queue, and followers see replies before the post they reply to. A few such accounts posting at once can stall fan-out for everyone. This is the **celebrity problem**.',
    },
    { kind: 'heading', text: 'The celebrity problem and the hybrid approach' },
    {
      kind: 'text',
      text: 'The fix is to use both strategies, chosen per author. Most accounts are **pushed**: their posts are fanned out on write, as above. Accounts above a threshold, say 100,000 followers (an assumption to tune by measurement), are **pulled**: their posts aren’t fanned out at all. Instead, each big account keeps a short list of its newest post ids in a cache. When Ravi opens his feed, the feed service reads his precomputed list and merges in the recent posts of the few big accounts he follows.\n\nThe newspaper agent has the same trick. For the one paper nearly every flat takes, he doesn’t sort at all. He leaves a stack at the society gate, and residents pick up a copy on their way out.\n\nThis works because of an imbalance. A big account has millions of followers, but each user follows only a handful of big accounts. Pulling 3 extra lists per feed load is cheap. Pushing to 50 million feeds per post isn’t. The `follower_count` column decides which path a post takes.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Loading Ravi’s feed with the hybrid approach',
        width: 800,
        height: 440,
        nodes: [hyRavi, hyFeed, hyFeedCache, hyGraph, celebPosts, hyPostCache, hyCounters],
        edges: hyEdges,
        steps: [
          {
            title: 'Ravi asks for his feed',
            caption: 'Ravi follows 200 accounts. Three of them have millions of followers, so their posts were never pushed into his list.',
            focus: ['ravi', 'feed'],
            activeEdges: ['r-feed'],
            packets: [{ path: ['ravi', 'feed'], label: 'GET /v1/feed' }],
          },
          {
            title: 'Read the pushed part',
            caption: 'The feed service reads Ravi’s precomputed list. It fetches more than one page, here 100 ids, so that ranking has candidates to choose from.',
            focus: ['feed', 'feedcache'],
            activeEdges: ['feed-fc'],
            packets: [
              { path: ['feed', 'feedcache'], label: 'ZREVRANGE' },
              { path: ['feedcache', 'feed'], label: '100 ids', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Cache command', content: 'ZREVRANGE feed:u_ravi 0 99 WITHSCORES' }],
          },
          {
            title: 'Which big accounts does Ravi follow?',
            caption: 'The social graph keeps a small, separate list of the big accounts each user follows. For Ravi it holds three ids, and it’s cached because it rarely changes.',
            focus: ['feed', 'graph'],
            activeEdges: ['feed-graph'],
            packets: [
              { path: ['feed', 'graph'], label: 'big followees' },
              { path: ['graph', 'feed'], label: '3 ids', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Result', content: 'big_followees:u_ravi → [u_star1, u_star2, u_team9]' }],
          },
          {
            title: 'Pull their recent posts',
            caption: 'For each big account, the service reads its list of recent post ids: the stack at the gate. Millions of readers share these three small lists, so they’re always hot in the cache.',
            focus: ['feed', 'celeb'],
            activeEdges: ['feed-celeb'],
            packets: [
              { path: ['feed', 'celeb'], label: '3 lists' },
              { path: ['celeb', 'feed'], label: '30 ids', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Cache commands',
                content: lines(
                  'ZREVRANGE recent:u_star1 0 9 WITHSCORES',
                  'ZREVRANGE recent:u_star2 0 9 WITHSCORES',
                  'ZREVRANGE recent:u_team9 0 9 WITHSCORES',
                ),
              },
            ],
          },
          {
            title: 'Merge, then rank',
            caption: 'The service merges the 100 pushed ids and the 30 pulled ids by timestamp. For a newest-first feed it keeps the top 20. For a ranked feed it scores all 130 candidates first (see ranking below).',
            focus: ['feed'],
            nodeState: { feed: { tone: 'busy', badge: '130 candidates' } },
            inspect: [
              {
                label: 'Merged candidates',
                content: lines(
                  'p_9120  u_star1   07:20:11   pulled',
                  'p_9001  u_priya   07:12:03   pushed',
                  'p_8990  u_imran   07:01:41   pushed',
                  'p_8977  u_team9   06:58:30   pulled',
                  '... 126 more',
                ),
              },
            ],
          },
          {
            title: 'Hydrate the ids into posts',
            caption: 'The page so far is just 20 ids. One batched read from the post cache returns the text, author and media keys of all 20 posts. Misses are loaded from the posts DB and cached.',
            focus: ['feed', 'postcache'],
            activeEdges: ['feed-pc'],
            packets: [
              { path: ['feed', 'postcache'], label: 'MGET 20 posts' },
              { path: ['postcache', 'feed'], label: '20 posts', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Batched cache read',
                content: lines(
                  'MGET post:p_9120 post:p_9001 post:p_8990 ...',
                  '',
                  'post:p_9001 → { "author": "u_priya",',
                  '  "text": "Sunrise from Nandi Hills",',
                  '  "media": ["media/m_77"] }',
                ),
              },
            ],
          },
          {
            title: 'Add the counts',
            caption: 'Like and comment counts change constantly, so they live apart from the post text. A second batched read fetches them for all 20 posts.',
            focus: ['feed', 'counters'],
            activeEdges: ['feed-cnt'],
            packets: [
              { path: ['feed', 'counters'], label: 'MGET counts' },
              { path: ['counters', 'feed'], label: '20 counts', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Result', content: 'likes:p_9001 → 42    comments:p_9001 → 3' }],
          },
          {
            title: 'Filter and respond',
            caption: 'Before responding, the service drops posts that were deleted or come from accounts Ravi blocked or unfollowed. Then it returns the page with a cursor for the next one.',
            focus: ['ravi', 'feed'],
            activeEdges: ['r-feed'],
            nodeState: { ravi: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['feed', 'ravi'], label: '20 posts + cursor', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'What Twitter has published',
      text: 'In [August 2013](https://blog.x.com/en/engineering/new-tweets-per-second-record-and-how), Twitter wrote that it normally took in more than 500 million Tweets a day, about 5,700 per second on average. It had just hit a one-second peak of 143,199 Tweets per second. In [January 2017](https://blog.x.com/en/engineering/the-infrastructure-behind-twitter-scale), it described Haplo, its primary cache for Tweet timelines, backed by a customized version of Redis. Haplo is written to by a Timeline Service and a Fanout Service.',
    },
    {
      kind: 'think',
      question: 'Months later, Priya’s photos take off and she crosses 100,000 followers, so she becomes "pulled". What must happen to the posts already pushed into her followers’ feeds?',
      answer:
        'Nothing urgent. Her old posts are already in her followers’ lists and stay valid. From now on her new posts go to her recent-posts list instead of being fanned out, and readers pull them. The only risk is a duplicate if a post sits in both places, so the merge step removes duplicate ids. Switching back and forth near the threshold would be wasteful, so use a margin. For example, switch to pull above 100,000 followers and back to push only below 80,000.',
    },
    { kind: 'heading', text: 'Architecture, built up step by step' },
    {
      kind: 'text',
      text: 'Now we put the whole system together, starting with the smallest design that works and adding one component at a time. Each addition is driven by a requirement or an estimate from above.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the news feed',
        width: 800,
        height: 520,
        nodes: [
          clients,
          { ...cdn, hidden: true },
          { ...storage, hidden: true },
          { ...graph, hidden: true },
          gateway,
          postSvc,
          { ...queue, hidden: true },
          { ...workers, hidden: true },
          postsDb,
          { ...feedSvc, hidden: true },
          { ...feedCache, hidden: true },
          { ...postCache, hidden: true },
          { ...counters, hidden: true },
        ],
        edges: archEdges,
        steps: [
          {
            title: 'Start with posts in a database',
            caption: 'Clients reach a post service through the gateway, and posts land in the posts DB. Posting works. A feed could be built by querying followees’ posts on every read, but at 4.6 million lookups per second that doesn’t scale.',
            focus: ['clients', 'gateway', 'post', 'postsdb'],
            activeEdges: ['c-gw', 'gw-post', 'post-db'],
          },
          {
            title: 'Add a queue for new posts',
            caption: 'Fan-out on write means real work after every post. The post service publishes a "post created" event and replies at once, so posting stays fast however many followers the author has.',
            show: ['queue'],
            focus: ['post', 'queue'],
            activeEdges: ['post-q'],
          },
          {
            title: 'Add fan-out workers',
            caption: 'Workers take events at their own pace. During a burst the queue grows and more workers can be started ([competing consumers](lesson:message-queues)).',
            show: ['workers'],
            focus: ['queue', 'workers'],
            activeEdges: ['q-w'],
          },
          {
            title: 'Add the social graph',
            caption: 'Each worker needs the author’s followers. The social graph stores follows in both directions and returns them in pages, so a worker never loads millions of ids at once.',
            show: ['graph'],
            focus: ['workers', 'graph'],
            activeEdges: ['w-graph'],
          },
          {
            title: 'Add the feed cache',
            caption: 'Workers push each post id into each follower’s list, trimmed to 500 entries. At about 4 TB of ids, the cache is sharded by user id across many nodes ([consistent hashing](lesson:consistent-hashing)).',
            show: ['feedcache'],
            focus: ['workers', 'feedcache'],
            activeEdges: ['w-fc'],
          },
          {
            title: 'Add the feed service',
            caption: 'Reads get their own stateless service, because they outnumber posts 100 to 1 and must scale separately. It reads the feed list, merges in big accounts’ posts and ranks the result.',
            show: ['feed'],
            focus: ['gateway', 'feed', 'feedcache'],
            activeEdges: ['gw-feed', 'feed-fc'],
          },
          {
            title: 'Add a post cache for hydration',
            caption: 'Every page turns 20 ids into 20 posts: about 460,000 post lookups per second. A post cache answers almost all of them from memory and loads misses from the posts DB.',
            show: ['postcache'],
            focus: ['feed', 'postcache', 'postsdb'],
            activeEdges: ['feed-pc', 'pc-db'],
          },
          {
            title: 'Add counters',
            caption: 'Like counts change all the time, while post text almost never does. Keeping counts in their own store means a like never invalidates the cached post.',
            show: ['counters'],
            focus: ['feed', 'counters'],
            activeEdges: ['feed-cnt'],
          },
          {
            title: 'Add object storage for media',
            caption: 'Photos add about 2 TB a day. The client asks for a pre-signed URL and uploads directly to object storage, so large files never pass through our services. A background job makes resized copies.',
            show: ['storage'],
            focus: ['clients', 'storage'],
            activeEdges: ['c-st'],
          },
          {
            title: 'Add a CDN for media downloads',
            caption: 'Feed photos are about 4.6 GB per second of downloads. A CDN serves them from locations near readers. Each resized copy has a unique key, so it can be cached for a long time.',
            show: ['cdn'],
            focus: ['clients', 'cdn', 'storage'],
            activeEdges: ['c-cdn', 'cdn-st'],
          },
          {
            title: 'The complete design',
            caption: 'The write path (post service, queue, workers) does the heavy lifting in the background. The read path (feed service and three caches) turns each feed load into a few memory lookups. Media travels on its own path through storage and the CDN.',
          },
        ],
      },
    },
    { kind: 'heading', text: 'Feed caching in detail' },
    {
      kind: 'list',
      items: [
        '**Store ids, not posts.** A feed entry is a post id and a timestamp. If feeds held full posts, an edit would have to rewrite millions of copies, and memory would grow from 4 TB to hundreds. With ids, an edit changes one post cache entry and every feed shows it.',
        '**Keep the top N.** Nobody scrolls through 10,000 posts. Each list is trimmed to the newest 500. Someone who scrolls past that falls back to a slower pull from the database for older pages.',
        '**Only for active users.** Many followers don’t open the app in a given month. Workers skip followers who haven’t been active for, say, 30 days, and their lists expire with a [TTL](lesson:caching-fundamentals). That saves both memory and fan-out work, like an agent who stops sorting for a flat that’s been locked for a month.',
        '**Rebuild on return.** When an inactive user comes back, their list is missing. The feed service builds it once with fan-out on read, stores it, and from then on the workers keep it updated. The first load is slower, and that’s the only cost.',
        '**Replicas for availability.** The feed cache is on the critical read path, so each shard has a replica. Losing a node without a replica wouldn’t lose data, since everything can be rebuilt, but rebuilding millions of feeds at once would overload the database.',
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Arjun comes back after two months',
        width: 800,
        height: 370,
        nodes: [arjun, rbFeed, rbFeedCache, rbGraph, rbPostsDb, rbWorkers],
        edges: [
          { id: 'a-feed', from: 'arjun', to: 'feed' },
          { id: 'feed-fc', from: 'feed', to: 'feedcache' },
          { id: 'feed-graph', from: 'feed', to: 'graph' },
          { id: 'feed-db', from: 'feed', to: 'postsdb' },
          { id: 'w-fc', from: 'workers', to: 'feedcache' },
        ],
        steps: [
          {
            title: 'Arjun opens the app again',
            caption:
              'Arjun hasn’t opened the app in two months. After 30 quiet days the workers stopped pushing posts to him, and his feed list expired. Now he’s back and asks for his feed.',
            focus: ['arjun', 'feed'],
            activeEdges: ['a-feed'],
            packets: [{ path: ['arjun', 'feed'], label: 'GET /v1/feed' }],
          },
          {
            title: 'His list is gone',
            caption: 'The feed service reads his list as usual and gets nothing back. This isn’t an error: it’s what the TTL was for.',
            focus: ['feed', 'feedcache'],
            activeEdges: ['feed-fc'],
            packets: [
              { path: ['feed', 'feedcache'], label: 'ZREVRANGE' },
              { path: ['feedcache', 'feed'], label: '(empty)', tone: 'data', delay: 1 },
            ],
            nodeState: { feedcache: { tone: 'warn', badge: 'no list' } },
            inspect: [{ label: 'Cache command', content: lines('ZREVRANGE feed:u_arjun 0 19 WITHSCORES', '(empty array)') }],
          },
          {
            title: 'Whom does Arjun follow?',
            caption: 'So the service falls back to fan-out on read. First it asks the social graph for the 150 accounts Arjun follows.',
            focus: ['feed', 'graph'],
            activeEdges: ['feed-graph'],
            packets: [
              { path: ['feed', 'graph'], label: 'following of arjun' },
              { path: ['graph', 'feed'], label: '150 ids', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Pull their recent posts',
            caption:
              'It asks the posts DB for the newest posts of those 150 accounts, one query per shard in parallel, and merges the answers by id. Simplified: one box stands for all the shards here.',
            focus: ['feed', 'postsdb'],
            activeEdges: ['feed-db'],
            packets: [
              { path: ['feed', 'postsdb'], label: 'recent posts' },
              { path: ['postsdb', 'feed'], label: 'posts by id', tone: 'data', delay: 1 },
            ],
            nodeState: { feed: { tone: 'busy', badge: 'merging' } },
          },
          {
            title: 'Store the rebuilt list',
            caption: 'The service writes the newest 500 ids back into Arjun’s feed list, with a fresh TTL. The expensive work happens once, not on every visit.',
            focus: ['feed', 'feedcache'],
            activeEdges: ['feed-fc'],
            packets: [{ path: ['feed', 'feedcache'], label: 'ZADD × 500', tone: 'data' }],
            nodeState: { feedcache: { tone: 'ok', badge: 'rebuilt' } },
            inspect: [
              {
                label: 'Cache commands',
                content: lines(
                  'ZADD feed:u_arjun 1796023480000 p_9310',
                  '                  1796022723000 p_9001 ...',
                  'EXPIRE feed:u_arjun 2592000   -- 30 days',
                ),
              },
            ],
          },
          {
            title: 'Arjun gets his page',
            caption: 'After hydration, the page goes back to Arjun. This first load was slower than usual, and that’s the only cost of skipping him for two months.',
            focus: ['arjun', 'feed'],
            activeEdges: ['a-feed'],
            packets: [{ path: ['feed', 'arjun'], label: '20 posts', tone: 'response' }],
            nodeState: { arjun: { tone: 'ok', badge: '200 OK' } },
          },
          {
            title: 'The workers take over again',
            caption:
              'Arjun is active again, so the next post from anyone he follows is pushed into his list, and his next visit is one cache read. If millions return at once, after an outage say, the service caps how many lists it rebuilds at a time.',
            focus: ['workers', 'feedcache'],
            activeEdges: ['w-fc'],
            packets: [{ path: ['workers', 'feedcache'], label: 'ZADD p_9342', tone: 'data' }],
            nodeState: { feedcache: { tone: 'ok', badge: 'kept fresh' } },
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Priya deletes a post that has already been pushed into 300 feeds. Do the workers have to remove it from all 300 lists?',
      answer:
        'No. The post row gets `deleted_at` set, and its post cache entry is deleted. Hydration then finds the post marked deleted, and the feed service filters it out of every page. The stale id stays in the lists until newer posts push it out, which costs a few bytes. The same read-time filter handles unfollows and blocks. Cleaning up eagerly is possible as a background job, but correctness never depends on it.',
    },
    { kind: 'heading', text: 'Counting likes at scale' },
    {
      kind: 'text',
      text: 'Likes arrive at about 46,000 per second, and a viral post can take thousands per second on its own. The naive design runs `UPDATE posts SET likes = likes + 1` on every tap. Every one of those updates locks the same row, so they queue up behind each other: a **hot row**. The fix is to separate *recording* a like from *counting* likes.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One like, recorded now and counted in a batch',
        width: 800,
        height: 340,
        nodes: [meera, likeSvc, likesDb, likeEvents, aggregator, likeCounters],
        edges: likeEdges,
        steps: [
          {
            title: 'Meera taps like',
            caption: 'Her app fills in the heart and adds one to the count on screen immediately, then sends the request. It doesn’t wait for the server before redrawing.',
            focus: ['meera', 'likesvc'],
            activeEdges: ['m-like'],
            packets: [{ path: ['meera', 'likesvc'], label: 'PUT …/likes/me' }],
            inspect: [{ label: 'HTTP request', content: 'PUT /v1/posts/p_9120/likes/me HTTP/1.1' }],
          },
          {
            title: 'Record the like itself',
            caption: 'The like service inserts one row. If Meera’s app retries after a timeout, the primary key turns the duplicate into a no-op, so a like is never counted twice.',
            focus: ['likesvc', 'likesdb'],
            activeEdges: ['like-db'],
            packets: [{ path: ['likesvc', 'likesdb'], label: 'INSERT', tone: 'data' }],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'INSERT INTO likes (post_id, user_id, created_at)',
                  "VALUES (9120, 77, now())",
                  'ON CONFLICT (post_id, user_id) DO NOTHING;',
                  '',
                  '→ INSERT 0 1   (a new like, not a retry)',
                ),
              },
            ],
          },
          {
            title: 'Answer Meera',
            caption: 'The like is stored safely, so the service answers `204 No Content`. The counter hasn’t changed yet, and Meera can’t tell: her app already shows the new number.',
            focus: ['meera', 'likesvc'],
            activeEdges: ['m-like'],
            nodeState: { meera: { tone: 'ok', badge: '204' } },
            packets: [{ path: ['likesvc', 'meera'], label: '204 No Content', tone: 'response' }],
          },
          {
            title: 'Publish a like event',
            caption: 'Only a new like produces an event; the duplicate from a retry didn’t. The event goes to a stream partitioned by post id.',
            focus: ['likesvc', 'events'],
            activeEdges: ['like-ev'],
            packets: [{ path: ['likesvc', 'events'], label: 'liked p_9120', tone: 'event' }],
          },
          {
            title: 'The aggregator sums a batch',
            caption: 'Once a second, the aggregator reads all new events and adds them up per post in memory. Thousands of likes on one viral post become a single number.',
            focus: ['events', 'agg'],
            activeEdges: ['ev-agg'],
            nodeState: { agg: { tone: 'busy', badge: '41,200 events' } },
            packets: [{ path: ['events', 'agg'], label: 'batch', tone: 'event' }],
            inspect: [
              {
                label: 'Batch, summed in memory',
                content: lines(
                  'p_9120   +1,284   (viral)',
                  'p_9001   +2',
                  'p_8990   +1',
                  '... 9,800 more posts',
                ),
              },
            ],
          },
          {
            title: 'One increment per post',
            caption: 'The aggregator applies one increment per post. The viral post’s counter changes once a second instead of 1,284 times. Feed pages read these counters during hydration.',
            focus: ['agg', 'counters'],
            activeEdges: ['agg-cnt'],
            packets: [{ path: ['agg', 'counters'], label: 'INCRBY', tone: 'data' }],
            inspect: [
              {
                label: 'Cache commands',
                content: lines(
                  'INCRBY likes:p_9120 1284',
                  'INCRBY likes:p_9001 2',
                  'INCRBY likes:p_8990 1',
                ),
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The counters are a derived copy, and the likes table is the truth. If a counter is lost or drifts, a background job recounts it with `SELECT count(*) FROM likes WHERE post_id = 9120` and writes the result back. Counts are also saved to the database every few minutes, so a cold cache doesn’t mean counting millions of rows at once. Delivery from the stream is [at least once](lesson:delivery-guarantees-and-idempotency), so after a crash a batch may be applied twice. The regular recount fixes that small drift, which is fine for a number nobody needs to be exact.\n\nIf even one counter key gets too hot, split it into several keys, such as `likes:p_9120:0` to `likes:p_9120:15`. Writers pick one at random, and readers add up all 16. This is a standard fix for [hot keys](lesson:cache-invalidation-and-eviction).',
    },
    { kind: 'heading', text: 'Ranking, kept simple' },
    {
      kind: 'text',
      text: 'A newest-first feed is easy to explain, but many apps rank the feed by how likely you are to care about each post. Ranking fits on top of the design so far, in two stages. **Candidate generation** gathers a few hundred posts that could be shown: Ravi’s pushed list plus the pulled posts. **Scoring** gives each candidate a number, and the page shows the highest scores. A last pass applies rules, such as never showing three posts in a row from the same author.',
    },
    {
      kind: 'code',
      language: 'ts',
      caption: 'A hand-written scoring function. Real systems learn these weights from data; the two-stage shape stays the same.',
      code: `function score(p: Candidate, now: number): number {
  const ageHours = (now - p.createdAtMs) / 3_600_000;
  const freshness = Math.pow(0.5, ageHours / 6);   // halves every 6 hours
  const engagement = Math.log10(1 + p.likes + 2 * p.comments);
  return (1 + engagement) * p.affinity * freshness; // affinity: 0 to 1
}

// A close friend's post: 3 h old, 10 likes, 2 comments, affinity 0.8
//   (1 + log10(15)) × 0.8 × 0.707 ≈ 1.23
// A big account's post: 1 h old, 50,000 likes, 2,000 comments, affinity 0.1
//   (1 + log10(54,001)) × 0.1 × 0.891 ≈ 0.51`,
    },
    {
      kind: 'text',
      text: '**Affinity** measures how often Ravi interacts with this author, from 0 to 1. The logarithm grows slowly: 10 likes count about 1, and 1,000 likes count about 3. So a viral post gets a boost but can’t bury everything from close friends. In the example, the friend’s post wins even though the other post has 5,000 times as many likes.\n\nScoring needs features such as affinity and counts for every candidate. Scoring 130 candidates is cheap; scoring thousands with a heavy model isn’t. That’s why real systems use a cheap first pass to cut the candidate list down before a more expensive model runs.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'What Facebook has published',
      text: 'In a [January 2021 post](https://engineering.fb.com/2021/01/26/core-infra/news-feed-ranking/), Facebook engineers described News Feed ranking in passes. A lightweight model first selects about 500 of the most relevant candidate posts. Heavier models then score each one, predicting actions such as liking or commenting, and the predictions are combined with weights into one score.',
    },
    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'list',
      items: [
        '**Fan-out lag.** The queue’s backlog, and the age of its oldest event, are the numbers to watch. Workers handle followers who are online right now first, and big bursts get more workers. If lag grows anyway, posts reach feeds late, but nothing is lost.',
        '**Hot posts in the post cache.** A post from a big account is hydrated by millions of readers, so one cache key gets hammered. Keep a small in-process cache of the hottest posts on each feed server for a few seconds ([hot keys](lesson:cache-invalidation-and-eviction)).',
        '**Login storms.** After an outage, millions of users return at once with expired feed lists, and rebuilding them all hits the database. Rebuild lazily with a cap on concurrent rebuilds, and serve a shorter, pulled feed while waiting ([load shedding](lesson:circuit-breakers-and-bulkheads)).',
        '**The social graph.** Paging through 50 million followers is slow, which is one more reason big accounts are pulled. Follower lists are cached, and the `follower_count` column is updated in the background.',
        '**Posts DB hot spots.** Sharding by author puts each big account on a single shard, and that shard gets the most read traffic ([hot spots](lesson:sharding)). The recent-posts cache absorbs those reads, so the shard rarely sees them.',
        '**Global users.** Feed caches and post caches can be copied to several regions, so reads stay local ([multi-region](lesson:multi-region-architecture)). Fan-out runs in the region that owns the author’s data, and the cache updates follow.',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Building feeds', 'Hybrid: push for most accounts, pull for big ones', 'Pure push or pure pull', 'Cheap reads without the celebrity problem. Costs two code paths, a merge step and a threshold to tune.'],
        ['Feed contents', 'Post ids only', 'Full posts in each feed', 'Small cache; edits and deletes apply everywhere at once. Costs a hydration step on every read.'],
        ['Feed size', 'Newest 500 ids, active users only', 'Every post forever', 'Bounded memory. Deep scrolling and returning users fall back to slower pulls.'],
        ['Deletes and unfollows', 'Filter at read time', 'Remove from every feed', 'Always correct and cheap to write. Costs a little filtering work on every page.'],
        ['Like counts', 'Batched, eventually consistent counters', 'Increment a row per like', 'No hot rows. Counts lag by about a second and may drift slightly until recounted.'],
        ['Pagination', 'Cursor', 'Offset', 'Stable pages while new posts arrive. Clients can’t jump to page 50.'],
      ],
    },
  ],
  takeaways: [
    'A feed is read about 100 times for every post, so do the work at write time, like the agent sorting papers before dawn: push post ids into precomputed per-user lists.',
    'Fan-out on write gives fast, predictable reads but costs one insert per follower. Fan-out on read is cheap to write but expensive and slow to read.',
    'The celebrity problem breaks pure push. The hybrid pushes posts from normal accounts, pulls posts from huge accounts at read time, and merges the two.',
    'Feed caches hold only the newest few hundred post ids per active user. Hydration turns ids into posts, and deletes are filtered at read time.',
    'Record each like once as a row, and count likes in batches, so a viral post doesn’t create a hot row.',
    'Media goes straight to object storage with pre-signed URLs and reaches readers through a CDN.',
  ],
  references: [
    {
      title: 'The Infrastructure Behind Twitter: Scale',
      url: 'https://blog.x.com/en/engineering/the-infrastructure-behind-twitter-scale',
      source: 'Twitter (X) Engineering',
      note: 'An overview of Twitter’s infrastructure in 2017, including Haplo, its Redis-based timeline cache. Intermediate.',
    },
    {
      title: 'New Tweets per second record, and how!',
      url: 'https://blog.x.com/en/engineering/new-tweets-per-second-record-and-how',
      source: 'Twitter (X) Engineering',
      note: 'Twitter’s 2013 traffic numbers and how it rebuilt its core services to handle a record spike. Intermediate.',
    },
    {
      title: 'How machine learning powers Facebook’s News Feed ranking algorithm',
      url: 'https://engineering.fb.com/2021/01/26/core-infra/news-feed-ranking/',
      source: 'Engineering at Meta',
      note: 'Candidate gathering and multi-pass scoring for a feed with billions of users. Intermediate to advanced.',
    },
    {
      title: 'TAO: Facebook’s Distributed Data Store for the Social Graph',
      url: 'https://www.usenix.org/conference/atc13/technical-sessions/presentation/bronson',
      source: 'USENIX ATC 2013',
      note: 'The paper behind a read-optimized social graph store handling a billion reads per second. Advanced.',
    },
  ],
  explainIt:
    'Reads outnumber posts about 100 to 1, so I precompute feeds. When someone posts, the post service stores it once and publishes an event. Fan-out workers look up the author’s followers and push the post id into each active follower’s feed list in a sharded cache, trimmed to the newest 500. Accounts with huge followings are the exception: their posts are pulled at read time and merged in, so one post never means millions of inserts. Reading a feed is then a cache read, an optional ranking pass, and hydration of ids into posts and counts from two more caches. Deletes and unfollows are filtered at read time, like counts are added up in batches, and media goes through object storage and a CDN.',
});
