import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Architecture nodes (800 x 480)
// ---------------------------------------------------------------------------

const creator: DiagramNode = {
  id: 'creator',
  label: 'Creator',
  sublabel: 'Meera',
  kind: 'mobile',
  x: 70,
  y: 100,
  w: 110,
  info: 'Meera’s phone. She records cooking classes and uploads them, often over a patchy mobile connection.',
};

const viewer: DiagramNode = {
  id: 'viewer',
  label: 'Viewer',
  sublabel: 'phone, TV, web',
  kind: 'browser',
  x: 78,
  y: 380,
  w: 140,
  info: 'Anyone watching: a phone on a train, a smart TV at home, a laptop. The video player inside the app decides which quality to fetch next.',
};

const ingest: DiagramNode = {
  id: 'ingest',
  label: 'Upload servers',
  sublabel: 'resumable',
  kind: 'server',
  x: 260,
  y: 100,
  w: 152,
  info: 'Accept uploads in chunks and remember how many bytes have arrived, so a dropped connection resumes where it stopped instead of starting again. They write the bytes to object storage as they come in.',
};

const raw: DiagramNode = {
  id: 'raw',
  label: 'Raw uploads',
  sublabel: 'originals',
  kind: 'storage',
  x: 450,
  y: 100,
  w: 134,
  info: 'Object storage holding each original file exactly as uploaded ([object storage](lesson:object-storage)). Keeping it means every video can be transcoded again later, for a new format or a better encoder.',
};

const queue: DiagramNode = {
  id: 'queue',
  label: 'Job queue',
  sublabel: 'transcode jobs',
  kind: 'queue',
  x: 630,
  y: 100,
  w: 140,
  info: 'A [message queue](lesson:message-queues) of transcoding jobs, one per rendition of each video. A job taken by a worker stays hidden until the worker acknowledges it, or until its lease runs out.',
};

const workers: DiagramNode = {
  id: 'workers',
  label: 'Transcoders',
  sublabel: 'worker fleet',
  kind: 'worker',
  x: 730,
  y: 240,
  w: 134,
  info: 'A fleet of machines that turn the original into each rendition and cut it into segments. The fleet grows and shrinks with the length of the queue.',
};

const api: DiagramNode = {
  id: 'api',
  label: 'API servers',
  sublabel: 'stateless',
  kind: 'server',
  x: 260,
  y: 240,
  w: 136,
  info: 'Handle everything that isn’t video bytes: creating a video, titles, search results, the playback URL, watch progress and view events ([stateless services](lesson:stateless-services-and-sessions)).',
};

const metaDb: DiagramNode = {
  id: 'metadb',
  label: 'Video metadata',
  sublabel: 'titles, status',
  kind: 'database',
  x: 450,
  y: 240,
  w: 154,
  info: 'One row per video: owner, title, duration, status (uploading, processing, ready, failed), the playlist location and counters. Small, and read far more than written.',
};

const segments: DiagramNode = {
  id: 'segments',
  label: 'Segments',
  sublabel: 'HLS files',
  kind: 'storage',
  x: 630,
  y: 380,
  w: 130,
  info: 'Object storage holding every rendition as short segment files plus their playlists. This is the CDN’s origin: edges fetch from here only on a miss.',
};

const cdn: DiagramNode = {
  id: 'cdn',
  label: 'CDN',
  sublabel: 'edge caches',
  kind: 'cdn',
  x: 260,
  y: 380,
  w: 120,
  info: 'Edge servers near viewers that cache playlists and segments ([CDN](lesson:content-delivery-networks)). Almost all video bytes leave from here, not from our own servers.',
};

const progress: DiagramNode = {
  id: 'progress',
  label: 'Progress store',
  sublabel: 'key-value',
  kind: 'cache',
  x: 450,
  y: 440,
  w: 154,
  info: 'A key-value store with one small entry per user and video: how far they got. Written every few seconds while someone watches, read when they come back.',
};

const archEdges: DiagramEdge[] = [
  { id: 'c-ingest', from: 'creator', to: 'ingest' },
  { id: 'ingest-raw', from: 'ingest', to: 'raw' },
  { id: 'c-api', from: 'creator', to: 'api', both: true },
  { id: 'api-db', from: 'api', to: 'metadb' },
  { id: 'api-queue', from: 'api', to: 'queue' },
  { id: 'queue-workers', from: 'queue', to: 'workers' },
  { id: 'raw-workers', from: 'raw', to: 'workers' },
  { id: 'workers-seg', from: 'workers', to: 'segments' },
  { id: 'workers-db', from: 'workers', to: 'metadb' },
  { id: 'v-api', from: 'viewer', to: 'api', both: true },
  { id: 'v-cdn', from: 'viewer', to: 'cdn', both: true },
  { id: 'cdn-seg', from: 'cdn', to: 'segments' },
  { id: 'api-progress', from: 'api', to: 'progress' },
];

// ---------------------------------------------------------------------------
// Resumable upload (800 x 340)
// ---------------------------------------------------------------------------

const uPhone: DiagramNode = { ...creator, x: 80, y: 170, info: 'Meera’s phone, uploading a 1.8 GB video from a moving train.' };
const uApi: DiagramNode = { ...api, x: 300, y: 70 };
const uIngest: DiagramNode = { ...ingest, x: 300, y: 270 };
const uRaw: DiagramNode = { ...raw, x: 540, y: 270 };
const uDb: DiagramNode = { ...metaDb, x: 540, y: 70 };
const uQueue: DiagramNode = { ...queue, x: 722, y: 170 };

const uploadEdges: DiagramEdge[] = [
  { id: 'p-api', from: 'creator', to: 'api', both: true },
  { id: 'p-ingest', from: 'creator', to: 'ingest', both: true },
  { id: 'ingest-raw', from: 'ingest', to: 'raw' },
  { id: 'ingest-api', from: 'ingest', to: 'api' },
  { id: 'api-db', from: 'api', to: 'metadb' },
  { id: 'api-queue', from: 'api', to: 'queue' },
];

// ---------------------------------------------------------------------------
// Transcoding with a crash (800 x 400)
// ---------------------------------------------------------------------------

const tQueue: DiagramNode = { ...queue, x: 110, y: 90 };
const workerA: DiagramNode = {
  id: 'wa',
  label: 'Worker A',
  sublabel: 'transcoder',
  kind: 'worker',
  x: 350,
  y: 90,
  w: 130,
  info: 'One transcoding machine. It runs on cheaper spare capacity that the cloud provider can take back at short notice.',
};
const workerB: DiagramNode = { ...workerA, id: 'wb', label: 'Worker B', y: 300, info: 'Another transcoding machine in the same fleet. Any worker can take any job.' };
const tRaw: DiagramNode = { ...raw, x: 620, y: 70 };
const tSegments: DiagramNode = { ...segments, x: 620, y: 200 };
const tDb: DiagramNode = { ...metaDb, x: 620, y: 330 };

const transcodeEdges: DiagramEdge[] = [
  { id: 'q-wa', from: 'queue', to: 'wa', both: true },
  { id: 'q-wb', from: 'queue', to: 'wb', both: true },
  { id: 'raw-wa', from: 'raw', to: 'wa' },
  { id: 'raw-wb', from: 'raw', to: 'wb' },
  { id: 'wa-seg', from: 'wa', to: 'segments' },
  { id: 'wb-seg', from: 'wb', to: 'segments' },
  { id: 'wb-db', from: 'wb', to: 'metadb' },
];

// ---------------------------------------------------------------------------
// Playback with adaptive bitrate (800 x 360)
// ---------------------------------------------------------------------------

const pViewer: DiagramNode = { ...viewer, x: 80, y: 180, label: 'Rohan', sublabel: 'on a train', w: 130, info: 'Rohan, watching Meera’s appam class on his phone on the way home. His signal changes every few minutes.' };
const pApi: DiagramNode = { ...api, x: 320, y: 70 };
const pDb: DiagramNode = { ...metaDb, x: 580, y: 70 };
const pCdn: DiagramNode = { ...cdn, x: 320, y: 290, info: 'The CDN edge nearest Rohan. Popular segments are already in its cache; rarely watched ones are fetched from the origin on first request.' };
const pSegments: DiagramNode = { ...segments, x: 580, y: 290 };

const playEdges: DiagramEdge[] = [
  { id: 'v-api', from: 'viewer', to: 'api', both: true },
  { id: 'api-db', from: 'api', to: 'metadb' },
  { id: 'v-cdn', from: 'viewer', to: 'cdn', both: true },
  { id: 'cdn-seg', from: 'cdn', to: 'segments' },
];

// ---------------------------------------------------------------------------
// Watch progress and view counts (800 x 360)
// ---------------------------------------------------------------------------

const rPhone: DiagramNode = { ...viewer, id: 'phone', x: 80, y: 90, label: 'Phone', sublabel: 'Rohan, train', w: 130, kind: 'mobile', info: 'Rohan’s phone, playing the video on his way home.' };
const rTv: DiagramNode = { ...viewer, id: 'tv', x: 80, y: 280, label: 'TV', sublabel: 'at home', w: 130, info: 'The smart TV in Rohan’s living room, signed in to the same account.' };
const rApi: DiagramNode = { ...api, x: 290, y: 185 };
const rProgress: DiagramNode = { ...progress, x: 510, y: 90 };
const viewStream: DiagramNode = {
  id: 'views',
  label: 'View events',
  sublabel: 'stream',
  kind: 'queue',
  x: 510,
  y: 280,
  w: 140,
  info: 'A durable, partitioned [event stream](lesson:pub-sub-and-event-streaming) of "someone watched this" events. Counting happens downstream, so playback never waits for it.',
};
const counter: DiagramNode = {
  id: 'counter',
  label: 'View counter',
  sublabel: 'batches',
  kind: 'worker',
  x: 700,
  y: 280,
  w: 140,
  info: 'Workers that read view events in batches, add them up in memory, and write one increment per video every few seconds.',
};
const rDb: DiagramNode = { ...metaDb, x: 700, y: 90 };

const progressEdges: DiagramEdge[] = [
  { id: 'phone-api', from: 'phone', to: 'api', both: true },
  { id: 'tv-api', from: 'tv', to: 'api', both: true },
  { id: 'api-progress', from: 'api', to: 'progress' },
  { id: 'api-views', from: 'api', to: 'views' },
  { id: 'views-counter', from: 'views', to: 'counter' },
  { id: 'counter-db', from: 'counter', to: 'metadb' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Meera teaches cooking from her kitchen in Kochi. On Sunday she films a 20-minute class on making soft, lacy appams, and on Monday morning she uploads it from her phone on the train to work. The file is 1.8 GB, and the train keeps going through cuttings where the signal drops. If the upload starts again from zero every time, it will never finish.\n\nThat evening, Rohan watches the class on his phone, on a different train with the same patchy signal. He doesn’t want a spinning circle every time the signal dips. He’d much rather the picture got a little blurry for a few seconds and kept playing. The next night he opens the same video on his TV, and it should start at 12:14, exactly where he stopped.\n\nOne upload, millions of possible viewers on every kind of screen and network. Let’s design the system from upload to playback with the [nine-step framework](lesson:system-design-framework).',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'This is a design *in the style of* popular video platforms, built from the concepts in this course. It covers recorded videos, not live streams, and doesn’t describe how any particular company does it.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Publishing a book in several editions',
      text: 'Think of how a publisher handles a popular cookbook. The author hands over one manuscript. The press prints it in several editions: a big hardcover, a paperback and a small pocket edition. Every edition is split into the same chapters, starting on the same recipes, and each edition has a table of contents. A catalog lists which editions exist. Copies go out to bookshops in every town, so nobody travels to the press.\n\nA reader can even switch editions halfway, reading chapter 4 in hardcover and chapter 5 in the pocket edition when their bag is full, because the chapters line up. And a bookmark keeps their place.',
    },
    {
      kind: 'table',
      caption: 'Each part of the publishing house has a partner in the design.',
      columns: ['Publishing a cookbook', 'Streaming a video'],
      rows: [
        ['The manuscript', 'The original upload'],
        ['Printing hardcover, paperback and pocket editions', 'Transcoding into renditions: 1080p, 720p, 540p, 360p'],
        ['Chapters that start on the same recipe in every edition', 'Segments of a few seconds, aligned across renditions'],
        ['Each edition’s table of contents', 'A media playlist listing the segments'],
        ['The catalog of editions', 'The master playlist'],
        ['Bookshops in every town', 'CDN edge caches'],
        ['Switching to the pocket edition for the next chapter', 'Adaptive bitrate: a lower quality for the next segment'],
        ['A bookmark', 'Saved watch progress'],
      ],
    },
    {
      kind: 'text',
      text: '**Print every edition once, cut it into matching chapters, and let each reader pick the edition that fits right now.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Bitrate', meaning: 'How many bits one second of video takes, in megabits per second (Mb/s). Higher bitrate means a sharper picture and a bigger file.' },
        { term: 'Transcoding', meaning: 'Decoding a video and encoding it again at a different resolution, bitrate or format.' },
        { term: 'Rendition', meaning: 'One encoded version of a video, such as 720p at 3 Mb/s. HLS calls it a variant stream.' },
        { term: 'Segment', meaning: 'A short piece of a rendition, typically about 6 seconds, stored as its own file.' },
        { term: 'Playlist', meaning: 'A small text file that lists segments, or lists renditions. Also called a manifest.' },
        { term: 'Adaptive bitrate (ABR)', meaning: 'The player choosing a rendition for each next segment based on how fast its network is right now.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Out of scope: live streaming, recommendations, comments, copy protection (DRM) and ads.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', '**Upload** videos up to 10 GB from a phone or browser, surviving dropped connections.'],
        ['Functional', '**Process** each upload into several qualities, with a thumbnail and its duration.'],
        ['Functional', '**Watch** on phones, browsers and TVs, with the quality adjusting to the network.'],
        ['Functional', '**Resume** where you left off, on any device.'],
        ['Functional', 'Show a **view count** for each video.'],
        ['Latency', 'Playback starts within about 2 seconds. A new upload is watchable within minutes.'],
        ['Smoothness', 'When the network slows, quality drops before playback stalls.'],
        ['Availability', 'Playback at 99.95%. Uploads and processing can pause briefly without losing anything.'],
        ['Durability', 'An upload, once confirmed, is never lost.'],
      ],
    },
    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'These numbers are assumptions for this exercise, not facts about any real service. The bitrates are rounded and loosely follow the example ladder in Apple’s HLS authoring guide. The method comes from [back-of-the-envelope estimation](lesson:back-of-the-envelope).',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Assumptions first, then the arithmetic. All results are rounded.',
      code: `Assumptions
  Uploads          100,000 videos per day, 10 minutes on average
  Original         ~10 Mb/s (1080p from a phone)
  Renditions       1080p 6 Mb/s, 720p 3 Mb/s, 540p 2 Mb/s,
                   360p 0.4 Mb/s (video + audio, rounded)
  Views            20 million per day, 8 minutes watched each
  Average bitrate  3 Mb/s across all viewers
  Peak             3× the average
  CDN hit ratio    95% of bytes

New video     100,000 × 10 min = 1M min ≈ 16,700 hours per day
Per hour      renditions: (6 + 3 + 2 + 0.4) Mb/s × 3,600 s
                          = 41,040 Mb ≈ 5.1 GB
              original:   10 Mb/s × 3,600 s = 36,000 Mb = 4.5 GB
              total       ≈ 9.6 GB per hour of video
Storage       16,700 h × 9.6 GB ≈ 160 TB per day ≈ 58 PB per year
Watch time    20M × 8 min = 160M min ≈ 2.7M hours per day
Egress        2.7M h × 3 Mb/s × 3,600 s ÷ 8 ≈ 3.6 PB per day
              ÷ 86,400 s ≈ 42 GB/s ≈ 330 Gb/s on average
              peak ≈ 1 Tb/s
Origin        5% of 1 Tb/s ≈ 50 Gb/s at peak
Viewers       2.7M h ÷ 24 h ≈ 110,000 watching at once,
              ≈ 330,000 at peak
Transcoding   assume one worker encodes one rendition at
              4× real time, so 4 renditions of 1 h of video
              take 4 × 15 min = 1 worker-hour
              16,700 worker-hours per day ÷ 24 h
              ≈ 700 workers busy around the clock`,
    },
    {
      kind: 'list',
      items: [
        '**Egress dominates everything.** About 1 Tb/s at peak can’t come from a few servers in one data center. It has to come from a [CDN](lesson:content-delivery-networks), and even 5% of it is 50 Gb/s of traffic to the origin.',
        '**Storage grows fast.** Every hour of video costs about 9.6 GB, and the four renditions together take a little more space than the original. Older, rarely watched originals can move to cheaper [storage classes](lesson:object-storage).',
        '**Transcoding is a big batch job.** Hundreds of machines work through a queue all day. The 4× speed is our assumption: real speed depends on the machine, the codec and the encoder settings. It’s a classic job for a [message queue](lesson:message-queues) and a worker fleet that scales with the queue.',
        '**Metadata is tiny.** A row per video is a few kilobytes. The database is not the hard part here.',
      ],
    },
    {
      kind: 'text',
      text: '**In video, the bytes are the system. Design the paths the bytes take first, and the rest follows.**',
    },
    { kind: 'heading', text: 'API' },
    {
      kind: 'text',
      text: 'Notice what’s missing from this list: the video itself. The API servers only hand out metadata and URLs. The bytes go up through upload servers and come down from the CDN, and never pass through the API ([APIs](lesson:apis-rest-graphql-grpc)).',
    },
    {
      kind: 'table',
      columns: ['Endpoint', 'Purpose'],
      rows: [
        ['`POST /v1/videos`', 'Create a video with a title and file size; returns the video id and where to upload.'],
        ['`GET /v1/videos/{id}`', 'Title, duration, thumbnail, status and the playback URL of the master playlist.'],
        ['`PUT /v1/me/progress/{videoId}`', 'Save how far the viewer got, every 10 seconds while playing.'],
        ['`GET /v1/me/progress/{videoId}`', 'Where to resume. Often returned inside `GET /v1/videos/{id}` to save a round trip.'],
        ['`POST /v1/videos/{id}/views`', 'Report a view, once the viewer has watched for 30 seconds (our rule).'],
      ],
    },
    { kind: 'heading', text: 'Data model' },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Metadata in a relational database. Watch progress lives in a key-value store.',
      code: `CREATE TABLE videos (
  video_id      TEXT PRIMARY KEY,         -- 'v_7731'
  owner_id      BIGINT NOT NULL,
  title         TEXT NOT NULL,
  status        TEXT NOT NULL,            -- UPLOADING, PROCESSING,
                                          -- READY, FAILED
  duration_ms   INT,
  original_key  TEXT,                     -- raw/v_7731/original.mp4
  master_url    TEXT,                     -- set when READY
  view_count    BIGINT NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE transcode_jobs (
  video_id   TEXT,
  rendition  TEXT,                        -- '1080p', '720p', ...
  status     TEXT NOT NULL,               -- QUEUED, DONE, FAILED
  attempts   INT  NOT NULL DEFAULT 0,
  PRIMARY KEY (video_id, rendition)
);

-- key-value store
-- progress:{userId}:{videoId} → { "pos": 734, "at": "..." }`,
    },
    {
      kind: 'text',
      text: 'The `status` column is what the creator’s screen shows: "Uploading 61%", "Processing", "Ready". `transcode_jobs` has one row per rendition, so the system can tell when the last one finishes. Every rendition lands in object storage under a predictable path:',
    },
    {
      kind: 'code',
      language: 'text',
      code: `segments/v_7731/master.m3u8
segments/v_7731/1080p/index.m3u8
segments/v_7731/1080p/seg_00000.ts
segments/v_7731/1080p/seg_00001.ts
...
segments/v_7731/360p/index.m3u8
segments/v_7731/360p/seg_00199.ts`,
    },
    {
      kind: 'text',
      text: 'Predictable names matter more than they look. A worker that runs the same job twice writes the same files to the same keys, so a retry overwrites instead of piling up duplicates. We’ll lean on that when a worker crashes.',
    },
    { kind: 'heading', text: 'Architecture, built up step by step' },
    {
      kind: 'text',
      text: 'We’ll start with the smallest design that works and add one piece at a time. Each piece answers a requirement or a number from above.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the video platform',
        width: 800,
        height: 480,
        nodes: [
          creator,
          viewer,
          { ...ingest, hidden: true },
          raw,
          { ...queue, hidden: true },
          { ...workers, hidden: true },
          api,
          metaDb,
          { ...segments, hidden: true },
          { ...cdn, hidden: true },
          { ...progress, hidden: true },
        ],
        edges: archEdges,
        steps: [
          {
            title: 'Start with an API and storage',
            caption: 'Meera’s app creates a video through the API, which records it in the metadata database. The file goes to object storage. Rohan’s player could download the original file and play it. It works, but a 1.8 GB file on a train never plays smoothly.',
            hide: ['c-ingest', 'ingest-raw'],
            focus: ['creator', 'api', 'metadb', 'raw', 'viewer'],
            activeEdges: ['c-api', 'api-db', 'v-api'],
          },
          {
            title: 'Add resumable upload servers',
            caption: 'Uploads go to upload servers that accept the file in chunks and remember how much has arrived. When Meera’s train loses signal, the upload continues from the last chunk instead of from zero.',
            show: ['ingest', 'c-ingest', 'ingest-raw'],
            focus: ['creator', 'ingest', 'raw'],
            activeEdges: ['c-ingest', 'ingest-raw'],
          },
          {
            title: 'Queue the transcoding work',
            caption: 'When an upload completes, the API puts one job per rendition on a queue. Transcoding takes minutes, so nobody waits for it in a request.',
            show: ['queue'],
            focus: ['api', 'queue'],
            activeEdges: ['api-queue'],
          },
          {
            title: 'Add a transcoder fleet',
            caption: 'Workers take jobs from the queue, read the original from storage and encode one rendition each. About 700 of them stay busy at our volume, and the fleet grows when the queue gets long.',
            show: ['workers'],
            focus: ['queue', 'raw', 'workers'],
            activeEdges: ['queue-workers', 'raw-workers'],
          },
          {
            title: 'Store segments and playlists',
            caption: 'Each worker writes its rendition as 6-second segments plus a playlist into a second storage area, then marks its job done in the database. The last job to finish flips the video to Ready.',
            show: ['segments'],
            focus: ['workers', 'segments', 'metadb'],
            activeEdges: ['workers-seg', 'workers-db'],
          },
          {
            title: 'Put a CDN in front',
            caption: 'At about 1 Tb/s of peak egress, viewers must fetch from edge caches near them. The CDN asks segment storage only on a miss, so the origin sees roughly 5% of the traffic.',
            show: ['cdn'],
            focus: ['viewer', 'cdn', 'segments'],
            activeEdges: ['v-cdn', 'cdn-seg'],
          },
          {
            title: 'Add a progress store',
            caption: 'While Rohan watches, his player saves its position every 10 seconds: about 33,000 small writes a second at peak. A key-value store keeps one entry per user and video.',
            show: ['progress'],
            focus: ['viewer', 'api', 'progress'],
            activeEdges: ['v-api', 'api-progress'],
          },
          {
            title: 'The complete design',
            caption: 'Three separate paths: bytes up through upload servers, bytes through the transcoding pipeline, and bytes down through the CDN. The API servers in the middle only move small pieces of metadata.',
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Keep the API out of the byte path: bytes go up to storage, through the pipeline, and down from the edge.**',
    },
    { kind: 'heading', text: 'Key flow: a resumable upload' },
    {
      kind: 'text',
      text: 'A 1.8 GB upload over mobile data takes many minutes. On a train, the connection will drop at least once. So the upload must be **resumable**: the client can ask "how much did you get?" and send only the rest.\n\nYou’ve already seen one way to do this in [object storage](lesson:object-storage): a multipart upload, where the file is split into numbered parts and a failed part is sent again. Another is the open **tus** protocol, built on plain HTTP. The client creates an upload, sends bytes with `PATCH`, and after a drop asks the server for the current **offset**: the number of bytes it has safely stored.',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'The three tus requests. Every request and response carries a Tus-Resumable header.',
      code: `POST /files HTTP/1.1
Host: upload.video.example
Tus-Resumable: 1.0.0
Upload-Length: 1800000000

HTTP/1.1 201 Created
Location: https://upload.video.example/files/u_5f2e
Tus-Resumable: 1.0.0

PATCH /files/u_5f2e HTTP/1.1
Tus-Resumable: 1.0.0
Upload-Offset: 1104000000
Content-Type: application/offset+octet-stream
Content-Length: 8000000

HTTP/1.1 204 No Content
Tus-Resumable: 1.0.0
Upload-Offset: 1112000000

HEAD /files/u_5f2e HTTP/1.1
Tus-Resumable: 1.0.0

HTTP/1.1 200 OK
Tus-Resumable: 1.0.0
Upload-Offset: 1112000000
Upload-Length: 1800000000
Cache-Control: no-store`,
    },
    {
      kind: 'text',
      text: '`POST` announces the full size and gets back a URL for this upload. Each `PATCH` says where its bytes start, and the `204` answer says where the server has got to. After a drop, `HEAD` returns the offset (marked `no-store`, so no cache can hand back an old number), and the next `PATCH` starts from there. A `PATCH` whose offset doesn’t match the server’s gets `409 Conflict`, so bytes can’t land in the wrong place.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Uploading 1.8 GB from a train',
        width: 800,
        height: 340,
        nodes: [uPhone, uApi, uIngest, uRaw, uDb, uQueue],
        edges: uploadEdges,
        steps: [
          {
            title: 'Meera creates the video',
            caption: 'Meera picks her appam class and types a title. Her app tells the API the title and file size before sending any video bytes.',
            focus: ['creator', 'api'],
            activeEdges: ['p-api'],
            packets: [{ path: ['creator', 'api'], label: 'POST /v1/videos' }],
            inspect: [{ label: 'Request body', content: '{ "title": "Soft, lacy appams", "size": 1800000000 }' }],
          },
          {
            title: 'A row in Uploading',
            caption: 'The API saves a video row with status Uploading and answers with the video id and the upload server’s address, plus a short-lived token that allows this one upload.',
            focus: ['api', 'metadb', 'creator'],
            activeEdges: ['api-db', 'p-api'],
            nodeState: { metadb: { tone: 'ok', badge: 'UPLOADING' } },
            packets: [
              { path: ['api', 'metadb'], label: 'INSERT', tone: 'data' },
              { path: ['api', 'creator'], label: 'v_7731 + token', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Start the upload',
            caption: 'The app sends a tus `POST` with the full length. The upload server creates the upload and returns its URL.',
            focus: ['creator', 'ingest'],
            activeEdges: ['p-ingest'],
            packets: [
              { path: ['creator', 'ingest'], label: 'POST /files' },
              { path: ['ingest', 'creator'], label: '201 Location', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Bytes flow in',
            caption: 'The app sends the file in 8 MB `PATCH` requests. The upload server streams the bytes into object storage and answers each one with the new offset.',
            focus: ['creator', 'ingest', 'raw'],
            activeEdges: ['p-ingest', 'ingest-raw'],
            nodeState: { ingest: { tone: 'busy', badge: 'offset 1.10 GB' } },
            packets: [
              { path: ['creator', 'ingest'], label: 'PATCH 8 MB' },
              { path: ['ingest', 'raw'], label: 'bytes', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The train enters a cutting',
            caption: 'The signal drops halfway through a `PATCH`. The phone never gets its `204`. It can’t tell whether that last chunk arrived, partly arrived or not at all.',
            focus: ['creator', 'ingest'],
            activeEdges: ['p-ingest'],
            nodeState: { creator: { tone: 'error', badge: 'no signal' } },
            packets: [{ path: ['creator', 'ingest'], label: 'PATCH (cut off)', tone: 'error' }],
          },
          {
            title: 'Ask where to resume',
            caption: 'When the signal returns, the app sends `HEAD`. The server answers with the offset it has safely stored: 1,112,000,000 bytes, about 62% of the file.',
            focus: ['creator', 'ingest'],
            activeEdges: ['p-ingest'],
            nodeState: { creator: { tone: 'busy', badge: 'resuming' } },
            packets: [
              { path: ['creator', 'ingest'], label: 'HEAD' },
              { path: ['ingest', 'creator'], label: 'offset 1.112 GB', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nTus-Resumable: 1.0.0\nUpload-Offset: 1112000000\nUpload-Length: 1800000000\nCache-Control: no-store' }],
          },
          {
            title: 'Send only the rest',
            caption: 'The app carries on from byte 1,112,000,000. The drop cost a few seconds and part of one chunk, not 1.1 GB. The last `PATCH` gets a `204` with an offset equal to the full length.',
            focus: ['creator', 'ingest', 'raw'],
            activeEdges: ['p-ingest', 'ingest-raw'],
            nodeState: { ingest: { tone: 'ok', badge: '1.8 of 1.8 GB' } },
            packets: [
              { path: ['creator', 'ingest'], label: 'PATCH …' },
              { path: ['ingest', 'creator'], label: '204, complete', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The upload server reports it',
            caption: 'The upload server tells the API that upload `u_5f2e` for video `v_7731` is complete, with the storage key of the original.',
            focus: ['ingest', 'api'],
            activeEdges: ['ingest-api'],
            packets: [{ path: ['ingest', 'api'], label: 'upload finished', tone: 'event' }],
          },
          {
            title: 'Processing begins',
            caption: 'The API moves the video to Processing and inserts one row per rendition into `transcode_jobs`, all in one transaction.',
            focus: ['api', 'metadb'],
            activeEdges: ['api-db'],
            nodeState: { metadb: { tone: 'ok', badge: 'PROCESSING' } },
            packets: [{ path: ['api', 'metadb'], label: 'UPDATE, INSERT ×4', tone: 'data' }],
          },
          {
            title: 'Four jobs on the queue',
            caption: 'One job per rendition goes on the queue. Meera’s screen says "Processing". She can put her phone away: everything from here happens on our side.',
            focus: ['api', 'queue', 'creator'],
            activeEdges: ['api-queue'],
            nodeState: { queue: { tone: 'busy', badge: '4 jobs' }, creator: { tone: 'ok', badge: 'Processing' } },
            packets: [{ path: ['api', 'queue'], label: '4 jobs', tone: 'event' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Never make a big upload start over. Ask how far it got, and send the rest.**',
    },
    { kind: 'heading', text: 'Transcoding and HLS segments' },
    {
      kind: 'text',
      text: 'Meera’s phone recorded one file at about 10 Mb/s. A viewer on weak mobile data can’t download that fast, and a TV on fiber wants the best picture available. So each video is transcoded into a **bitrate ladder**: several renditions from sharp and heavy to blurry and light.\n\nEach rendition is then cut into segments of about 6 seconds. Apple’s HLS authoring guide recommends a 6-second target duration, with a keyframe every 2 seconds. Cutting has one important rule: every rendition is cut at the **same moments**, so segment 37 covers 3:42 to 3:48 in 1080p and in 360p alike. That’s what lets a player switch quality between any two segments, like switching editions between chapters.',
    },
    {
      kind: 'code',
      language: 'bash',
      caption: 'A sketch of what one worker runs for the 720p job, using ffmpeg. The source is 30 frames per second.',
      code: `mkdir -p 720p
ffmpeg -i original.mp4 \\
  -vf scale=-2:720 -c:v libx264 -b:v 3000k -maxrate 3300k -bufsize 6000k \\
  -g 60 -keyint_min 60 -sc_threshold 0 \\
  -c:a aac -b:a 128k \\
  -f hls -hls_time 6 -hls_playlist_type vod \\
  -hls_segment_filename '720p/seg_%05d.ts' \\
  720p/index.m3u8`,
    },
    {
      kind: 'text',
      text: 'ffmpeg won’t create the output folder, so `mkdir` makes it first. The next line scales the picture to 720 pixels tall and encodes it with H.264 at about 3 Mb/s, with peaks held to about 3.3 Mb/s. The line after that forces a **keyframe** every 60 frames, which is every 2 seconds at 30 frames per second.\n\nA keyframe is a complete picture that doesn’t depend on earlier frames, and every segment must start with one, so a player can begin decoding at any segment. Turning off scene-change detection (`-sc_threshold 0`) keeps keyframes on that fixed beat in every rendition. Audio becomes AAC at 128 kb/s. The last lines write 6-second segments and a playlist. ffmpeg cuts a segment at the first keyframe after 6 seconds, and with a keyframe every 2 seconds that lands exactly on 6. The other three jobs run the same command with their own height and bitrates.',
    },
    {
      kind: 'text',
      text: 'HLS (HTTP Live Streaming) is defined in [RFC 8216](https://www.rfc-editor.org/rfc/rfc8216.html), published in August 2017. It uses two kinds of playlist, both plain text. A **media playlist** lists one rendition’s segments in order:',
    },
    {
      kind: 'code',
      language: 'text',
      filename: '720p/index.m3u8',
      code: `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXT-X-MEDIA-SEQUENCE:0
#EXT-X-PLAYLIST-TYPE:VOD
#EXTINF:6.000,
seg_00000.ts
#EXTINF:6.000,
seg_00001.ts
...
#EXTINF:4.200,
seg_00199.ts
#EXT-X-ENDLIST`,
    },
    {
      kind: 'text',
      text: '`#EXT-X-TARGETDURATION` is an upper limit in seconds: no segment, rounded to whole seconds, may be longer. Each `#EXTINF` gives one segment’s exact length, followed by its file name. Meera’s video runs 19 minutes 58.2 seconds, so there are 199 full segments and a short last one. `VOD` (video on demand) promises the list will never change, and `#EXT-X-ENDLIST` says nothing will be added.\n\nThe **master playlist** lists the renditions. RFC 8216 requires `BANDWIDTH` on each `#EXT-X-STREAM-INF` line: the peak bitrate in bits per second. It recommends `CODECS`, and `RESOLUTION` is optional. Apple’s guide is stricter: for its devices, `CODECS` and `AVERAGE-BANDWIDTH` are both required, so we include them:',
    },
    {
      kind: 'code',
      language: 'text',
      filename: 'master.m3u8',
      caption: 'The bitrates are our ladder’s planned values. A real packager measures them from the finished segments.',
      code: `#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=6800000,AVERAGE-BANDWIDTH=6200000,RESOLUTION=1920x1080,CODECS="avc1.640028,mp4a.40.2"
1080p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=3500000,AVERAGE-BANDWIDTH=3200000,RESOLUTION=1280x720,CODECS="avc1.64001f,mp4a.40.2"
720p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2400000,AVERAGE-BANDWIDTH=2200000,RESOLUTION=960x540,CODECS="avc1.64001f,mp4a.40.2"
540p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=550000,AVERAGE-BANDWIDTH=400000,RESOLUTION=640x360,CODECS="avc1.64001e,mp4a.40.2"
360p/index.m3u8`,
    },
    {
      kind: 'text',
      text: 'The `CODECS` strings tell a player what it needs before it downloads anything. `avc1.640028` reads as H.264 (`avc1`), High profile (`64`), level 4.0 (`28` in hex is 40), which covers 1080p at 30 frames per second. `64001f` is High at level 3.1 (enough for 720p and 540p), `64001e` is level 3.0, and `mp4a.40.2` is AAC-LC audio. These are the profile and level our ffmpeg command produces at each size.\n\nA player downloads the master playlist once, picks a rendition, downloads that rendition’s media playlist, and then fetches segments one after another. Everything is an ordinary HTTP `GET` for an ordinary file, which is exactly why a CDN can cache all of it.\n\n**Encode once per quality, cut every quality at the same moments, and describe it all in plain text files.**',
    },
    { kind: 'heading', text: 'Key flow: a worker dies mid-job' },
    {
      kind: 'text',
      text: 'Transcoding fleets often run on spare cloud capacity, which costs much less but can be taken back with little warning. So a worker vanishing halfway through a job is normal, not exceptional. The queue’s **lease** handles it, the same idea as the visibility timeout in [message queues](lesson:message-queues): a job taken by a worker is hidden, and comes back if the worker doesn’t finish or renew it in time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Transcoding 720p, with a crash',
        width: 800,
        height: 400,
        nodes: [tQueue, workerA, workerB, tRaw, tSegments, tDb],
        edges: transcodeEdges,
        steps: [
          {
            title: 'Four jobs are waiting',
            caption: 'Video `v_7731` has four jobs on the queue, one per rendition. Let’s follow the 720p job.',
            focus: ['queue'],
            nodeState: { queue: { tone: 'busy', badge: '4 jobs' } },
            inspect: [{ label: 'Job', content: '{ "videoId": "v_7731", "rendition": "720p",\n  "source": "raw/v_7731/original.mp4",\n  "bitrateKbps": 3000, "height": 720 }' }],
          },
          {
            title: 'Worker A takes the job',
            caption: 'Worker A receives the 720p job with a 5-minute lease. While it works, it renews the lease every minute. Other workers can’t see the job.',
            focus: ['queue', 'wa'],
            activeEdges: ['q-wa'],
            nodeState: { wa: { tone: 'busy', badge: 'lease 5 min' } },
            packets: [{ path: ['queue', 'wa'], label: '720p job', tone: 'event' }],
          },
          {
            title: 'Read the original',
            caption: 'Worker A streams Meera’s 1.8 GB original from raw storage.',
            focus: ['raw', 'wa'],
            activeEdges: ['raw-wa'],
            packets: [{ path: ['raw', 'wa'], label: 'original.mp4', tone: 'data' }],
          },
          {
            title: 'Segments start to appear',
            caption: 'Worker A encodes and writes each 6-second segment to segment storage as soon as it’s ready: `seg_00000.ts`, `seg_00001.ts`, and so on.',
            focus: ['wa', 'segments'],
            activeEdges: ['wa-seg'],
            nodeState: { wa: { tone: 'busy', badge: '120 of 200' } },
            packets: [{ path: ['wa', 'segments'], label: 'seg_00119.ts', tone: 'data' }],
          },
          {
            title: 'Worker A disappears',
            caption: 'The cloud provider reclaims Worker A’s machine. It stops mid-segment. 120 segments sit in storage, but there’s no playlist, so no player can find them. The lease stops being renewed.',
            focus: ['wa', 'segments'],
            nodeState: { wa: { tone: 'error', badge: 'gone' }, segments: { tone: 'warn', badge: '120 segments' } },
          },
          {
            title: 'The lease runs out',
            caption: 'Five minutes after the last renewal, the queue makes the 720p job visible again. Nobody had to notice the crash: silence was enough.',
            focus: ['queue'],
            nodeState: { queue: { tone: 'warn', badge: 'job visible' } },
          },
          {
            title: 'Worker B takes it',
            caption: 'Worker B receives the same job. The queue counts this as delivery attempt 2. After too many failed attempts, a job would go to a dead-letter queue for a person to look at.',
            focus: ['queue', 'wb'],
            activeEdges: ['q-wb'],
            nodeState: { wb: { tone: 'busy', badge: 'attempt 2' } },
            packets: [{ path: ['queue', 'wb'], label: '720p job', tone: 'event' }],
          },
          {
            title: 'Start over, same file names',
            caption: 'Worker B reads the original and encodes from the beginning. It writes to exactly the same keys, so the 120 leftover segments are simply overwritten. Running a job twice gives the same result as running it once: the job is **idempotent**.',
            focus: ['raw', 'wb', 'segments'],
            activeEdges: ['raw-wb', 'wb-seg'],
            nodeState: { wb: { tone: 'busy', badge: '200 of 200' } },
            packets: [
              { path: ['raw', 'wb'], label: 'original.mp4', tone: 'data' },
              { path: ['wb', 'segments'], label: 'seg_00000.ts …', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The playlist goes last',
            caption: 'Only after all 200 segments are stored does Worker B write `720p/index.m3u8`. A player can never see a playlist that points at missing segments.',
            focus: ['wb', 'segments'],
            activeEdges: ['wb-seg'],
            nodeState: { segments: { tone: 'ok', badge: '720p complete' } },
            packets: [{ path: ['wb', 'segments'], label: 'index.m3u8', tone: 'data' }],
          },
          {
            title: 'Mark done, and check if it was the last',
            caption: 'In one transaction, Worker B marks the 720p job done, locks the video’s row, then counts finished jobs. The lock makes finishing workers take turns, so at PostgreSQL’s default Read Committed level the second one’s count sees the first one’s commit. Nobody misses the last job. Here the other three finished earlier, so this is the fourth.',
            focus: ['wb', 'metadb'],
            activeEdges: ['wb-db'],
            nodeState: { metadb: { tone: 'busy', badge: '4 of 4 done' } },
            packets: [
              { path: ['wb', 'metadb'], label: 'UPDATE, count', tone: 'data' },
              { path: ['metadb', 'wb'], label: '4 of 4', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL (one transaction)',
                content: lines(
                  "UPDATE transcode_jobs SET status = 'DONE'",
                  "WHERE video_id = 'v_7731' AND rendition = '720p';",
                  '',
                  'SELECT status FROM videos',
                  "WHERE video_id = 'v_7731' FOR UPDATE;",
                  '-- waits here while another worker holds it',
                  '',
                  'SELECT count(*) FROM transcode_jobs',
                  "WHERE video_id = 'v_7731' AND status = 'DONE';",
                  '-- 4',
                ),
              },
            ],
          },
          {
            title: 'Write the master playlist',
            caption: 'Being last, Worker B writes `master.m3u8`, listing all four renditions. Nothing points at it yet, so writing it before the video is Ready is harmless.',
            focus: ['wb', 'segments'],
            activeEdges: ['wb-seg'],
            packets: [{ path: ['wb', 'segments'], label: 'master.m3u8', tone: 'data' }],
          },
          {
            title: 'Ready, then acknowledge',
            caption: 'Worker B sets the video to Ready and commits, then acknowledges the queue, which deletes the job. If it crashed before the ack, the job would run once more and produce the same files and the same Ready. Meera gets a notification: her class is live.',
            focus: ['wb', 'metadb', 'queue'],
            activeEdges: ['wb-db', 'q-wb'],
            nodeState: { metadb: { tone: 'ok', badge: 'READY' } },
            packets: [
              { path: ['wb', 'metadb'], label: 'READY, COMMIT', tone: 'data' },
              { path: ['wb', 'queue'], label: 'ack', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'SQL (same transaction)',
                content: lines(
                  "UPDATE videos SET status = 'READY',",
                  "  master_url = 'segments/v_7731/master.m3u8'",
                  "WHERE video_id = 'v_7731';",
                  'COMMIT;',
                ),
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The crash cost about three minutes of encoding (720 seconds of video at 4× real time) plus the wait for the lease, and nothing else. Three habits made that true: the lease brings lost jobs back without anyone watching, fixed output names make reruns harmless, and the playlist is written last, so half-finished work is invisible.\n\n**Assume every worker can vanish. Make jobs safe to run twice, and publish the result last.**',
    },
    {
      kind: 'think',
      question: 'A 3-hour wedding video keeps one worker busy for about 45 minutes per rendition at our assumed speed, and a crash near the end throws all of that away. How could you do better?',
      answer:
        'Split the work in time, not only by rendition. A planner cuts the original into chunks of, say, two minutes at keyframes, and each chunk of each rendition becomes its own job. Hundreds of workers then encode in parallel, so the video is ready in minutes, and a crash loses one small chunk. The cost is a final step that joins the chunks and writes the playlists, and care at chunk boundaries so segments stay 6 seconds and aligned across renditions.',
    },
    { kind: 'heading', text: 'Key flow: playback with adaptive bitrate' },
    {
      kind: 'text',
      text: 'Now Rohan presses play on the train. The player’s job is to keep a **buffer**: a few segments downloaded ahead of the one on screen. Before each download, it asks a simple question: how fast did the last segments arrive, and which rendition can I fetch comfortably at that speed?\n\nHLS doesn’t say how a player must decide, and real players each use their own, more careful rules. To keep the numbers easy, we’ll use a simple rule picked for this lesson: choose the best rendition whose `BANDWIDTH` is under 70% of the measured download speed. The margin leaves room for the speed to dip.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Rohan watches on a train',
        width: 800,
        height: 360,
        nodes: [pViewer, pApi, pDb, pCdn, pSegments],
        edges: playEdges,
        steps: [
          {
            title: 'Rohan taps the video',
            caption: 'Rohan opens Meera’s appam class. His app asks the API for the video’s details.',
            focus: ['viewer', 'api'],
            activeEdges: ['v-api'],
            packets: [{ path: ['viewer', 'api'], label: 'GET /v1/videos/…' }],
          },
          {
            title: 'Look up the video',
            caption: 'The API reads the video’s row. It’s Ready, and the row says where the master playlist lives.',
            focus: ['api', 'metadb'],
            activeEdges: ['api-db'],
            packets: [
              { path: ['api', 'metadb'], label: 'SELECT …' },
              { path: ['metadb', 'api'], label: 'READY', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The playback URL comes back',
            caption: 'The API answers with the title, the duration and the CDN address of the master playlist. From now on, the player talks only to the CDN.',
            focus: ['api', 'viewer'],
            activeEdges: ['v-api'],
            packets: [{ path: ['api', 'viewer'], label: '200 + master URL', tone: 'response' }],
            inspect: [
              {
                label: 'Response',
                content: lines(
                  '{ "videoId": "v_7731", "title": "Soft, lacy appams",',
                  '  "durationMs": 1198200,',
                  '  "masterUrl": "https://cdn.video.example/',
                  '                v_7731/master.m3u8" }',
                ),
              },
            ],
          },
          {
            title: 'Fetch the master playlist',
            caption: 'The nearest CDN edge has `master.m3u8` cached, because others in the city watched this class today. A cache hit, in a few milliseconds.',
            focus: ['viewer', 'cdn'],
            activeEdges: ['v-cdn'],
            nodeState: { cdn: { tone: 'ok', badge: 'hit' } },
            packets: [
              { path: ['viewer', 'cdn'], label: 'GET master.m3u8' },
              { path: ['cdn', 'viewer'], label: '4 renditions', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Start in the middle',
            caption: 'The player hasn’t measured anything yet, so it starts with 540p, a safe middle choice, and fetches that rendition’s media playlist.',
            focus: ['viewer', 'cdn'],
            activeEdges: ['v-cdn'],
            nodeState: { viewer: { tone: 'busy', badge: '540p' } },
            packets: [
              { path: ['viewer', 'cdn'], label: 'GET 540p playlist' },
              { path: ['cdn', 'viewer'], label: '200 segments', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The first segment is fast',
            caption: 'Segment 0 at 540p is about 1.5 MB, and it arrives in 0.4 seconds. That’s about 30 Mb/s. Playback starts.',
            focus: ['viewer', 'cdn'],
            activeEdges: ['v-cdn'],
            nodeState: { viewer: { tone: 'ok', badge: '30 Mb/s' } },
            packets: [
              { path: ['viewer', 'cdn'], label: 'GET seg_00000.ts' },
              { path: ['cdn', 'viewer'], label: '1.5 MB', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Measured', content: '1.5 MB × 8 = 12 Mb in 0.4 s ≈ 30 Mb/s\n70% of 30 = 21 Mb/s\nbest fit: 1080p (BANDWIDTH 6.8 Mb/s)' }],
          },
          {
            title: 'Step up to 1080p',
            caption: 'There’s plenty of room, so the player fetches the 1080p playlist and then segment 1 from it. Segments line up across renditions, so the picture changes without a jump.',
            focus: ['viewer', 'cdn'],
            activeEdges: ['v-cdn'],
            nodeState: { viewer: { tone: 'ok', badge: '1080p' } },
            packets: [
              { path: ['viewer', 'cdn'], label: 'GET 1080p seg 1' },
              { path: ['cdn', 'viewer'], label: '4.5 MB', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The signal weakens',
            caption: 'The train leaves the city. Segment 2 at 1080p, 4.5 MB, takes 9 seconds to arrive, but it only plays for 6. The buffer is shrinking, and a spinner is coming if nothing changes.',
            focus: ['viewer', 'cdn'],
            activeEdges: ['v-cdn'],
            nodeState: { viewer: { tone: 'warn', badge: 'buffer shrinking' } },
            packets: [{ path: ['cdn', 'viewer'], label: 'seg 2, slowly', tone: 'response' }],
            inspect: [{ label: 'Measured', content: '4.5 MB × 8 = 36 Mb in 9 s = 4 Mb/s\n70% of 4 = 2.8 Mb/s\nbest fit: 540p (BANDWIDTH 2.4 Mb/s)' }],
          },
          {
            title: 'Step down, and the edge misses',
            caption: 'The player asks for segment 3 at 540p. Most viewers near this edge watch the class in higher quality, so the edge doesn’t have this file yet. It asks the origin.',
            focus: ['viewer', 'cdn', 'segments'],
            activeEdges: ['v-cdn', 'cdn-seg'],
            nodeState: { cdn: { tone: 'warn', badge: 'miss' } },
            packets: [{ path: ['viewer', 'cdn', 'segments'], label: 'GET 540p seg 3' }],
          },
          {
            title: 'The origin fills the gap',
            caption: 'Segment storage returns the file. The edge keeps a copy for the next viewer and passes it on. Rohan’s picture gets softer, and it keeps playing.',
            focus: ['segments', 'cdn', 'viewer'],
            activeEdges: ['cdn-seg', 'v-cdn'],
            nodeState: { viewer: { tone: 'ok', badge: '540p, playing' } },
            packets: [{ path: ['segments', 'cdn', 'viewer'], label: '1.5 MB', tone: 'response' }],
          },
          {
            title: 'Back up when the signal returns',
            caption: 'Near the next station, segments arrive at about 6 Mb/s again. 70% of that is 4.2, so the player steps up to 720p. Across the whole ride, Rohan never saw a spinner: the quality moved instead.',
            focus: ['viewer', 'cdn'],
            activeEdges: ['v-cdn'],
            nodeState: { viewer: { tone: 'ok', badge: '720p' }, cdn: { tone: 'ok', badge: 'hit' } },
            packets: [
              { path: ['viewer', 'cdn'], label: 'GET 720p seg 9' },
              { path: ['cdn', 'viewer'], label: '2.3 MB', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'All the cleverness lives in the player. The servers just serve files. That’s the beauty of HLS: the CDN, the origin and the playlists know nothing about Rohan’s train.\n\n**The server offers every quality. The player picks one per segment, so the picture bends instead of breaking.**',
    },
    {
      kind: 'think',
      question: 'Why not make segments 1 second long, so the player can react to the network five times faster?',
      answer:
        'Every segment is a separate HTTP request with its own overhead, and every segment must start with a keyframe, which is a large frame. Tiny segments mean more requests per second for every viewer, more files to cache, and worse compression. Long segments, say 20 seconds, react slowly and make startup wait for a big first download. Around 6 seconds, with keyframes every 2, balances these, and it’s what Apple’s guide recommends.',
    },
    { kind: 'heading', text: 'CDN delivery and hit rates' },
    {
      kind: 'text',
      text: 'With roughly 1 Tb/s at peak, the CDN’s **hit ratio** decides how much the origin must serve. Measure it by bytes, not just by requests, because one 4.5 MB segment matters more than a hundred tiny playlist requests. At a 95% byte hit ratio, the origin serves 50 Gb/s; at 90%, it serves 100 Gb/s. Five points of hit ratio double the origin’s load.\n\nVideo is unusually cache-friendly, because segment files never change once written. They can be cached for a very long time:',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'A segment response from the origin. A VOD playlist never changes either, so it can use the same header.',
      code: `HTTP/1.1 200 OK
Content-Type: video/mp2t
Content-Length: 2250000
Cache-Control: public, max-age=31536000, immutable`,
    },
    {
      kind: 'list',
      items: [
        '**The long tail.** A few popular videos get most views and stay hot in every edge. Millions of rarely watched videos miss almost every time. An **origin shield**, a regional cache layer between edges and origin, makes sure a file is fetched from storage once per region, not once per edge ([CDNs](lesson:content-delivery-networks)).',
        '**Unpopular renditions.** As in Rohan’s ride, 540p segments of a niche video may not be cached even when 1080p is. That miss costs one origin fetch, then the next viewer hits.',
        '**Warm up what you know will be popular.** When a creator with millions of followers publishes, push the first segments of each rendition to edges ahead of time, so the first wave of viewers doesn’t all miss at once.',
        '**Keep the cache key clean.** If a tracking parameter like `?ref=whatsapp` becomes part of the key, every share link caches its own copy of the same segment.',
      ],
    },
    {
      kind: 'text',
      text: '**Files that never change can be cached forever. Video is mostly files that never change.**',
    },
    { kind: 'heading', text: 'Thumbnails and metadata' },
    {
      kind: 'text',
      text: 'While the renditions are being made, one more small job runs. It reads the original’s duration, resolution and frame rate (`ffprobe` from the ffmpeg project does this) and saves them in the video row. It also extracts frames: a poster thumbnail, unless Meera uploads her own, and a sprite sheet. A sprite sheet is one image holding a small frame from every 10 seconds of video. When Rohan drags the progress bar, the player shows the frame under his finger by cutting out a piece of that one image, instead of downloading a picture per second.\n\nThumbnails are just more files in object storage behind the CDN. Titles and descriptions go into a search index ([search and inverted indexes](lesson:search-and-inverted-indexes)) when the video turns Ready.',
    },
    { kind: 'heading', text: 'Key flow: resume where you left off, and count the view' },
    {
      kind: 'text',
      text: 'Two small writes happen while Rohan watches. Every 10 seconds the player saves his position. And once he has watched for 30 seconds, it reports one view. Thirty seconds is a rule we picked for this design, not a standard. They look similar, but they need different stores.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From the train to the TV',
        width: 800,
        height: 360,
        nodes: [rPhone, rTv, rApi, rProgress, viewStream, counter, rDb],
        edges: progressEdges,
        steps: [
          {
            title: 'The phone reports its position',
            caption: 'Every 10 seconds while playing, and when Rohan pauses or closes the app, the player sends where it is. Here it’s 734 seconds, or 12:14.',
            focus: ['phone', 'api'],
            activeEdges: ['phone-api'],
            packets: [{ path: ['phone', 'api'], label: 'PUT progress 734' }],
            inspect: [{ label: 'HTTP request', content: 'PUT /v1/me/progress/v_7731 HTTP/1.1\nContent-Type: application/json\n\n{ "positionSec": 734 }' }],
          },
          {
            title: 'Overwrite one small entry',
            caption: 'The API overwrites one key per user and video. Only the latest position matters, and at 33,000 writes a second, a key-value store is the right size of tool.',
            focus: ['api', 'progress'],
            activeEdges: ['api-progress'],
            nodeState: { progress: { tone: 'ok', badge: '734 s' } },
            packets: [{ path: ['api', 'progress'], label: 'SET progress…', tone: 'data' }],
            inspect: [
              {
                label: 'Key-value write',
                content: lines(
                  'SET progress:u_rohan:v_7731',
                  '  \'{"pos":734,"at":"2026-12-07T19:42:10+05:30"}\'',
                  '  EX 15552000        (keep for 180 days)',
                ),
              },
            ],
          },
          {
            title: 'One view, as an event',
            caption: 'Back at 30 seconds into the video, the player had reported a view. The API didn’t touch the view count. It appended an event to the view stream and answered at once.',
            focus: ['api', 'views'],
            activeEdges: ['api-views'],
            packets: [{ path: ['api', 'views'], label: 'view v_7731', tone: 'event' }],
            inspect: [{ label: 'View event', content: '{ "videoId": "v_7731", "userId": "u_rohan",\n  "device": "d_phone_2", "at": "2026-12-07T19:30:26+05:30" }' }],
          },
          {
            title: 'Counters read in batches',
            caption: 'Counter workers read thousands of view events at a time and add them up in memory, per video. In the last 5 seconds, `v_7731` got 1,284 views.',
            focus: ['views', 'counter'],
            activeEdges: ['views-counter'],
            nodeState: { counter: { tone: 'busy', badge: 'v_7731: +1,284' } },
            packets: [{ path: ['views', 'counter'], label: 'batch of events', tone: 'event' }],
          },
          {
            title: 'One write per video',
            caption: 'Every few seconds, each worker writes one increment per video. A viral video’s row is updated once every few seconds instead of thousands of times a second.',
            focus: ['counter', 'metadb'],
            activeEdges: ['counter-db'],
            nodeState: { metadb: { tone: 'ok', badge: '+1,284' } },
            packets: [{ path: ['counter', 'metadb'], label: 'UPDATE +1284', tone: 'data' }],
            inspect: [{ label: 'SQL', content: "UPDATE videos SET view_count = view_count + 1284\nWHERE video_id = 'v_7731';" }],
          },
          {
            title: 'The next evening, on the TV',
            caption: 'Rohan opens the same class on his living room TV. The TV app asks the API for the video’s details.',
            focus: ['tv', 'api'],
            activeEdges: ['tv-api'],
            packets: [{ path: ['tv', 'api'], label: 'GET /v1/videos/…' }],
          },
          {
            title: 'Look up the bookmark',
            caption: 'Along with the video details, the API reads Rohan’s progress entry for this video: 734 seconds.',
            focus: ['api', 'progress'],
            activeEdges: ['api-progress'],
            packets: [
              { path: ['api', 'progress'], label: 'GET progress…' },
              { path: ['progress', 'api'], label: '734', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Start at 12:14',
            caption: 'The answer includes `resumeAt: 734`. With 6-second segments, 734 ÷ 6 = 122.3, so the player fetches segment 122, which covers 12:12 to 12:18, and starts 2 seconds into it. Rohan is back exactly where he stopped.',
            focus: ['api', 'tv'],
            activeEdges: ['tv-api'],
            nodeState: { tv: { tone: 'ok', badge: 'resume 12:14' } },
            packets: [{ path: ['api', 'tv'], label: '200, resumeAt 734', tone: 'response' }],
            inspect: [{ label: 'Which segment?', content: '734 ÷ 6 = 122.33\nsegment 122 = seg_00122.ts covers 732–738 s\nstart 2 s into it' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'If Rohan watches on two devices at once, the latest write wins. That matches what people expect: the place they watched most recently. Losing a few seconds of progress in a failure is harmless, so the progress store doesn’t need transactions or strong consistency.\n\nView counts are allowed to lag by a few seconds, so they go through a stream and batches, like the click counts in [Project: URL Shortener](lesson:design-url-shortener). Two refinements are common. A video with millions of views an hour can spread its counter across several rows and add them up when read ([hot keys](lesson:hot-keys-and-hot-partitions)). And to count each viewer once per day, a counter can keep a set of who has already been counted, or estimate unique viewers with a HyperLogLog ([probabilistic data structures](lesson:probabilistic-data-structures)).\n\n**A bookmark is one overwritten number. A view count is a stream of events added up in batches.**',
    },
    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'list',
      items: [
        '**Egress cost.** Bandwidth is the biggest bill. Better encoders, such as HEVC or AV1, shrink files at the same quality, at the cost of more encoding time and only on devices that can decode them. That’s why platforms keep H.264 renditions as the fallback.',
        '**Transcoding backlog.** A spike of uploads after a festival weekend grows the queue. The fleet scales with queue length, and short videos can jump ahead so most creators wait minutes, not hours.',
        '**Storage growth.** About 58 PB a year in our estimate. Move originals and rarely watched renditions to colder storage classes after a few months, and delete renditions that nobody watches; they can be made again from the original.',
        '**Startup time.** Return the master URL and resume position in the same API response, keep the first segments of popular videos warm in the CDN, and start at a modest rendition so the first segment arrives quickly.',
        '**Hot new videos.** A big creator’s upload draws a crowd in minutes. An origin shield and pre-warming spread the first wave of misses.',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Upload', 'Resumable (tus or multipart), straight to upload servers', 'One big request through the API', 'Survives dropped connections and keeps the API light. Needs upload servers that track offsets.'],
        ['Processing', 'Queue plus worker fleet, one job per rendition', 'Transcode inside the upload request', 'Scales with load and survives crashes through leases. A new video is ready in minutes, not instantly.'],
        ['Delivery', 'HLS segments over a CDN', 'One progressive file per quality', 'Quality can change every 6 seconds, and plain files cache well. Many small files to manage.'],
        ['Segment length', 'About 6 seconds, keyframes every 2', '1 or 20 seconds', 'Balances reaction time against request overhead and compression.'],
        ['Originals', 'Kept', 'Deleted after transcoding', 'Re-encode later with better codecs. Costs about as much storage as all renditions together.'],
        ['Watch progress', 'Key-value store, last write wins', 'Rows in the metadata database', 'Handles 33,000 writes a second cheaply. Two devices at once may overwrite each other.'],
        ['View counts', 'Events plus batched increments', 'Increment on every view', 'Playback never waits, and hot rows stay calm. Counts lag by seconds.'],
      ],
    },
  ],
  takeaways: [
    'In video, the bytes are the system: about 1 Tb/s of peak egress needs a CDN, and every hour of video costs about 9.6 GB of storage under our assumptions.',
    'Uploads must be resumable. The client asks how many bytes arrived and sends only the rest.',
    'Transcoding runs as queued jobs, one per rendition. Leases bring back jobs from dead workers, fixed file names make reruns harmless, and playlists are written last.',
    'HLS cuts every rendition into aligned 6-second segments described by plain-text playlists: a master playlist of renditions and a media playlist of segments.',
    'The player chooses a rendition for each segment from its measured download speed, so quality drops before playback stalls.',
    'Watch progress is one overwritten entry per user and video. View counts are events added up in batches.',
  ],
  explainIt:
    'Creators upload with a resumable protocol to upload servers that write the original to object storage, so a dropped connection resumes from the last stored byte. When the upload completes, the API queues one transcoding job per rendition, and a worker fleet encodes each one and cuts it into aligned 6-second HLS segments with a media playlist. Jobs have leases and write to fixed file names, so a crashed worker’s job simply runs again, and the last finished job writes the master playlist and marks the video ready.\n\nViewers get the master playlist URL from the API and fetch everything else from a CDN, which carries almost all of the roughly 1 Tb/s of peak traffic. The player measures its download speed and picks a rendition for each segment, so quality adapts instead of stalling. Watch progress is overwritten in a key-value store every 10 seconds, and view counts flow through a stream into batched increments.',
  references: [
    {
      title: 'RFC 8216: HTTP Live Streaming',
      url: 'https://www.rfc-editor.org/rfc/rfc8216.html',
      source: 'IETF',
      note: 'The HLS specification: media and master playlists, segments and every tag used above. Reference level.',
    },
    {
      title: 'HLS authoring specification for Apple devices',
      url: 'https://developer.apple.com/documentation/http-live-streaming/hls-authoring-specification-for-apple-devices',
      source: 'Apple Developer',
      note: 'Practical rules for encoding and segmenting: 6-second segments, keyframe spacing and an example bitrate ladder. Intermediate.',
    },
    {
      title: 'Resumable upload protocol 1.0.x',
      url: 'https://tus.io/protocols/resumable-upload',
      source: 'tus.io',
      note: 'The open tus protocol behind the POST, PATCH and HEAD requests in the upload flow. Intermediate.',
    },
  ],
});


