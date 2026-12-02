import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const browser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'picks a photo',
  kind: 'browser',
  x: 110,
  y: 200,
  w: 160,
  info: 'The client. It holds the file the user picked and, with a pre-signed URL, can send it straight to object storage.',
};

const appServer: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'checks and signs',
  kind: 'server',
  x: 380,
  y: 80,
  w: 150,
  info: 'Decides **who** may upload **what** and **where**, then signs a short-lived URL. It never has to carry the file’s bytes itself.',
};

const database: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'keeps the key',
  kind: 'database',
  x: 660,
  y: 80,
  info: 'Stores a small row about the photo: who owns it, its object key, size and type. Not the photo itself. This is the cloakroom token.',
};

const storage: DiagramNode = {
  id: 'store',
  label: 'Object storage',
  sublabel: 'bucket: photos',
  kind: 'storage',
  x: 600,
  y: 310,
  w: 170,
  info: 'A service such as Amazon S3, Google Cloud Storage or Azure Blob Storage. It stores the bytes durably and serves them over HTTP.',
};

const uploadEdges: DiagramEdge[] = [
  { id: 'b-app', from: 'browser', to: 'app' },
  { id: 'app-db', from: 'app', to: 'db' },
  { id: 'b-store', from: 'browser', to: 'store' },
  { id: 'store-app', from: 'store', to: 'app', dashed: true },
];

const mpBrowser: DiagramNode = { ...browser, sublabel: 'picks a video', info: 'The client. It holds the 5 GiB video and uploads it part by part, each part straight to storage with its own pre-signed URL.' };

const mpStorage: DiagramNode = {
  ...storage,
  sublabel: 'bucket: media',
  info: 'The same kind of object storage, here holding videos. It keeps the parts of an unfinished multipart upload until the upload is completed or aborted.',
};

const mpEdges: DiagramEdge[] = [
  { id: 'b-app', from: 'browser', to: 'app' },
  { id: 'a-store', from: 'app', to: 'store' },
  { id: 'b-store', from: 'browser', to: 'store' },
];

const dlBrowser: DiagramNode ={ ...browser, y: 160, sublabel: 'shows the photo', info: 'A browser loading a page that contains the photo.' };

const cdn: DiagramNode = {
  id: 'cdn',
  label: 'CDN edge',
  sublabel: 'near the user',
  kind: 'cdn',
  x: 400,
  y: 160,
  info: 'A server of a content delivery network, close to the user. It keeps copies of popular files, so most requests never travel to object storage.',
};

const dlStorage: DiagramNode = { ...storage, x: 660, y: 160, info: 'The **origin**: where the CDN fetches a file the first time someone asks for it.' };

const dlEdges: DiagramEdge[] = [
  { id: 'b-cdn', from: 'browser', to: 'cdn' },
  { id: 'cdn-store', from: 'cdn', to: 'store' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Ravi runs a small app where people review the food they order, with a photo of each dish. In the first version, everything lives in one database: users, reviews, and the photos too, stored as bytes in a column. It works fine.\n\nA year later there are 2 lakh photos. At about 2 MB each, that’s 400 GB, and nearly all of the database is now pictures of dosas and biryani. The nightly backup finishes later every week. Adding a replica means copying 400 GB. And pages have started loading slowly, though nobody changed the code.\n\nPhotos, videos, PDFs, build files and backups are **blobs**: large chunks of bytes that your app stores and serves, but never searches inside. A row is usually a few hundred bytes. A photo is megabytes, and a video can be gigabytes.',
    },
    {
      kind: 'text',
      text: 'That size gap explains each of Ravi’s problems. Blobs make the database far larger, so backups, replicas and restores get slow and expensive. A database keeps its most-used pages in memory so it can answer quickly, and a few large photos can fill that memory and push useful rows out. Streaming every byte through the app servers also ties them up doing work that adds nothing. The common fix is **object storage**.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The cloakroom token',
      text: 'At a wedding hall, you hand your bag in at the cloakroom and get a small numbered token. The attendant doesn’t open the bag or care what’s inside. They store it and hand it back when you show the token. Want to swap the umbrella inside? You can’t ask them to reach in: you collect the whole bag and hand in a repacked one.\n\nObject storage is the cloakroom, and your file is the bag. The token is the object’s **key**. Your database just keeps the token.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Object', meaning: 'One stored file: its bytes plus metadata. Objects can be anything from a few bytes to many gigabytes.' },
        { term: 'Bucket', meaning: 'A named container for objects, with its own settings such as region, access rules and lifecycle rules.' },
        { term: 'Key', meaning: 'The object’s name inside its bucket, for example `users/42/photos/7f3c9a.jpg`. Bucket plus key identifies exactly one object.' },
        { term: 'Metadata', meaning: 'Small facts stored with the object: content type, size, a checksum-like tag called the ETag, and any custom labels you add. A **checksum** is a short fingerprint of the bytes: change one byte and the fingerprint changes.' },
        { term: 'Pre-signed URL', meaning: 'A URL that carries a time-limited signature. Whoever holds it can perform one specific operation (such as uploading to one key) without having your credentials.' },
      ],
    },
    { kind: 'heading', text: 'How object storage works' },
    {
      kind: 'text',
      text: 'The model is deliberately simple, and it has three parts.\n\n**A flat namespace.** A bucket is one big map from keys to objects. There are no real folders. A key like `users/42/photos/7f3c9a.jpg` is just a string. Consoles display the slashes as folders, and you can list keys by prefix, but nothing is nested.\n\n**An HTTP API.** You `PUT` an object to a key, `GET` it back, `HEAD` it to read its metadata, `DELETE` it, and list keys by prefix. Any HTTP client can talk to it.\n\n**Whole objects, not edits.** It’s the cloakroom bag again. You can’t change bytes 100 to 200 of an object the way you’d update a row. To change it, you upload a new object to the same key, which replaces it (many providers can optionally keep the old versions). Reads are more flexible: you can fetch just a byte range, which is how a video player jumps to the middle of a file.',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'The object API is plain HTTP. Here: store a photo, then read the first megabyte of a video. (Authentication headers omitted.)',
      code: `PUT /users/42/photos/7f3c9a.jpg HTTP/1.1
Host: photos.storage.example.com
Content-Type: image/jpeg
Content-Length: 4194304

<4 MB of JPEG bytes>

HTTP/1.1 200 OK
ETag: "9b2cf535f27731c974343645a3985328"

GET /videos/intro.mp4 HTTP/1.1
Host: media.storage.example.com
Range: bytes=0-1048575

HTTP/1.1 206 Partial Content
Content-Range: bytes 0-1048575/52428800`,
    },
    {
      kind: 'text',
      text: 'Read it top to bottom. The `PUT` sends 4194304 bytes (4 MiB, where 1 MiB is 1048576 bytes) to one key, and storage answers `200 OK` with the object’s ETag. The `GET` asks only for bytes 0 to 1048575, the first MiB, using a `Range` header. Storage answers `206 Partial Content`, and `Content-Range` adds that the whole video is 52428800 bytes, or 50 MiB.',
    },
    {
      kind: 'text',
      text: '**Durability** is the main thing you’re paying for. Providers store every object redundantly across several devices, and usually across several data centers in a region, so losing a disk or even a building doesn’t lose your data. Some keep full copies (**replication**).\n\nMany use **erasure coding** instead. The object is split into fragments, plus extra **parity** fragments computed from them, and spread across machines. The original can be rebuilt from a subset. For example, with 6 data fragments and 3 parity fragments, any 6 of the 9 rebuild the file. That survives three lost machines while storing 1.5 times the data, instead of 3 times for three full copies.\n\nDurability isn’t a backup, though. If your own code deletes or overwrites an object, the service faithfully keeps the wrong version. Versioning and separate backups protect you from your own mistakes. **Storage guards your bytes from disks failing, not from you.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'The best-known services are **Amazon S3**, **Google Cloud Storage** and **Azure Blob Storage**. S3’s API has become a de facto standard, so many other stores are **S3-compatible**, such as MinIO and Ceph (which you can run yourself) and Cloudflare R2. Consistency used to be a common gotcha. Since December 2020, S3 has given strong read-after-write consistency: a read right after a successful write returns the new version ([announcement](https://aws.amazon.com/about-aws/whats-new/2020/12/amazon-s3-now-delivers-strong-read-after-write-consistency-automatically-for-all-applications/)).\n\nS3’s [documentation](https://docs.aws.amazon.com/AmazonS3/latest/userguide/DataDurability.html) says S3 Standard is designed for 99.999999999% (eleven 9s) durability over a year. Taken at face value, if you stored 1 crore objects, you’d expect to lose one about every 10,000 years. S3 stores each object across at least three Availability Zones in a region. Each zone is one or more data centers, many kilometers from the others.',
    },
    { kind: 'heading', text: 'Uploading: send the bytes straight to storage' },
    {
      kind: 'text',
      text: 'The obvious upload sends the file to your app server, which passes it on to storage. Every byte crosses your servers twice, and a slow mobile upload holds a server connection for minutes. The better pattern lets the browser upload **directly** to object storage, while your server keeps full control over who may upload what. The rule to remember: your server hands out permission, and storage carries the bytes.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Direct upload with a pre-signed URL',
        width: 800,
        height: 400,
        nodes: [browser, appServer, database, storage],
        edges: uploadEdges,
        steps: [
          {
            title: 'The browser asks for permission to upload',
            caption: 'Asha, user 42, picks a 4 MB photo of her masala dosa. Before sending any bytes, her browser asks your app server for somewhere to put it, describing the file.',
            focus: ['browser', 'app'],
            activeEdges: ['b-app'],
            packets: [{ path: ['browser', 'app'], label: 'POST /uploads' }],
            inspect: [{ label: 'HTTP request', content: 'POST /uploads HTTP/1.1\nCookie: session=…\nContent-Type: application/json\n\n{ "filename": "masala-dosa.jpg",\n  "contentType": "image/jpeg",\n  "size": 4194304 }' }],
          },
          {
            title: 'The server checks the request',
            caption: 'Is she logged in? Is she allowed to upload here? Is the file type allowed and the size within limits? If all is well, the server picks the key, usually with a random part so names never collide.',
            focus: ['app'],
            nodeState: { app: { tone: 'busy', badge: 'checking' } },
            inspect: [{ label: 'Decision', content: 'user 42 is logged in        ✓\nimage/jpeg is allowed       ✓\n4 MB is under the 10 MB cap ✓\nkey = users/42/photos/7f3c9a.jpg' }],
          },
          {
            title: 'The server signs a URL',
            caption: 'A **signature** is a code computed from the request details and a secret key. The server signs a `PUT` to that exact key for the next 5 minutes. Signing is local math: it doesn’t call the storage service. Storage knows the secret too, so it can recompute the code and spot any change to the URL. The secret never leaves the server.',
            focus: ['app'],
            nodeState: { app: { tone: 'busy', badge: 'signing' } },
            inspect: [{ label: 'Pre-signed URL (S3-style)', content: 'https://photos.s3.us-east-1.amazonaws.com\n  /users/42/photos/7f3c9a.jpg\n  ?X-Amz-Algorithm=AWS4-HMAC-SHA256\n  &X-Amz-Credential=AKIA…/20261129/us-east-1/s3/aws4_request\n  &X-Amz-Date=20261129T101500Z\n  &X-Amz-Expires=300\n  &X-Amz-SignedHeaders=host\n  &X-Amz-Signature=5f1c…' }],
          },
          {
            title: 'The browser gets the URL',
            caption: 'The server returns the URL and the key. Anyone holding this URL can upload to that one key until it expires, which is why the expiry is short.',
            focus: ['browser', 'app'],
            activeEdges: ['b-app'],
            packets: [{ path: ['app', 'browser'], label: 'upload URL', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "uploadUrl": "https://photos.s3…&X-Amz-Signature=5f1c…",\n  "key": "users/42/photos/7f3c9a.jpg",\n  "expiresIn": 300 }' }],
          },
          {
            title: 'The browser uploads directly to storage',
            caption: 'The 4 MB travel straight from the browser to object storage. Your app server isn’t involved at all, so a slow upload costs it nothing.',
            focus: ['browser', 'store'],
            activeEdges: ['b-store'],
            nodeState: { app: { note: 'not involved' } },
            packets: [{ path: ['browser', 'store'], label: 'PUT 4 MB' }],
            inspect: [{ label: 'HTTP request', content: 'PUT /users/42/photos/7f3c9a.jpg?X-Amz-…&X-Amz-Signature=5f1c…\nHost: photos.s3.us-east-1.amazonaws.com\nContent-Type: image/jpeg\nContent-Length: 4194304\n\n<4 MB of JPEG bytes>' }],
          },
          {
            title: 'Storage checks the signature and confirms',
            caption: 'Object storage verifies the signature, the expiry and the key. Everything matches, so it stores the object durably and replies `200 OK` with the object’s ETag.',
            focus: ['browser', 'store'],
            activeEdges: ['b-store'],
            nodeState: { store: { tone: 'ok', badge: 'stored' } },
            packets: [{ path: ['store', 'browser'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nETag: "9b2cf535f27731c974343645a3985328"' }],
          },
          {
            title: 'The browser reports back',
            caption: 'The browser tells your server the upload finished, and which key it used.',
            focus: ['browser', 'app'],
            activeEdges: ['b-app'],
            packets: [{ path: ['browser', 'app'], label: 'upload complete' }],
            inspect: [{ label: 'HTTP request', content: 'POST /uploads/complete HTTP/1.1\nContent-Type: application/json\n\n{ "key": "users/42/photos/7f3c9a.jpg" }' }],
          },
          {
            title: 'The server checks with storage',
            caption: 'The server shouldn’t just take the client’s word for it. It sends a `HEAD` request for the key, signed with its own credentials. Storage answers with the object’s metadata and no bytes: it exists, it’s 4 MB, and it’s a JPEG.',
            focus: ['app', 'store'],
            activeEdges: ['store-app'],
            nodeState: { app: { tone: 'busy', badge: 'verifying' } },
            packets: [
              { path: ['app', 'store'], label: 'HEAD …' },
              { path: ['store', 'app'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'HTTP request', content: 'HEAD /users/42/photos/7f3c9a.jpg HTTP/1.1\nHost: photos.s3.us-east-1.amazonaws.com' },
              { label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: image/jpeg\nContent-Length: 4194304\nETag: "9b2cf535f27731c974343645a3985328"' },
            ],
          },
          {
            title: 'Or: storage sends an event',
            caption: 'Instead of (or as well as) trusting the browser, you can have object storage send a notification whenever an object is created, for example into a queue (see [Message queues](lesson:message-queues)). This still works if Asha closes the tab right after uploading.',
            focus: ['store', 'app'],
            activeEdges: ['store-app'],
            packets: [{ path: ['store', 'app'], label: 'object created', tone: 'event' }],
            inspect: [{ label: 'Event (simplified)', content: '{ "eventName": "ObjectCreated:Put",\n  "bucket": "photos",\n  "key": "users/42/photos/7f3c9a.jpg",\n  "size": 4194304 }' }],
          },
          {
            title: 'The server saves the key in the database',
            caption: 'Now the server records the photo: a small row holding the **key**, not the bytes. To show the photo later, it turns the key into a URL.',
            focus: ['app', 'db'],
            activeEdges: ['app-db'],
            nodeState: { db: { tone: 'ok', badge: '1 row' } },
            packets: [
              { path: ['app', 'db'], label: 'INSERT …', tone: 'data' },
              { path: ['db', 'app'], label: 'INSERT 0 1', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL', content: "INSERT INTO photos\n  (user_id, object_key, content_type, size_bytes)\nVALUES\n  (42, 'users/42/photos/7f3c9a.jpg', 'image/jpeg', 4194304);" }],
          },
          {
            title: 'Asha’s review shows her photo',
            caption: 'The server answers the browser’s "upload complete" request, and Asha’s review shows her masala dosa. Your server handled a few small requests and wrote one row. Storage carried all 4 MB.',
            focus: ['browser', 'app'],
            activeEdges: ['b-app'],
            nodeState: { browser: { tone: 'ok', badge: 'photo saved' }, store: { tone: 'ok', badge: 'stored' }, db: { tone: 'ok', badge: '1 row' } },
            packets: [{ path: ['app', 'browser'], label: '201 Created', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 201 Created\nContent-Type: application/json\n\n{ "photoId": 981, "key": "users/42/photos/7f3c9a.jpg" }' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why not ship the storage credentials inside the mobile app, so it can upload without asking the server first?',
      answer:
        'Anything inside an app or a web page can be pulled out by a curious user. With your storage credentials, they could read, overwrite or delete every object in the bucket, not just their own. A pre-signed URL gives away exactly one permission (upload to one key) for a few minutes, and only after your server has checked who is asking.',
    },
    {
      kind: 'think',
      question: 'A user uploads a photo, then closes the tab before the browser sends "upload complete", and no storage event is set up. What is left behind, and how would you clean it up?',
      answer:
        'An **orphan**: an object in storage that no database row points to. It costs money and is never shown. There are two common fixes. One is to listen for storage events, so the server learns about every upload. The other is to upload into a temporary prefix such as `pending/`. Move an object to its final key only when the upload is confirmed, and use a lifecycle rule to delete anything left in `pending/` after a day.',
    },
    { kind: 'heading', text: 'Downloading: put a CDN in front' },
    {
      kind: 'text',
      text: 'Downloads shouldn’t flow through your app servers either. For public files, you hand the browser a URL and let it fetch the file itself. Usually that URL points at a **CDN** (content delivery network): a network of servers around the world that keeps copies of popular files close to users. You’ll meet CDNs properly in [Content delivery networks](lesson:content-delivery-networks). Here’s the short version.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Serving a photo through a CDN',
        width: 800,
        height: 320,
        nodes: [dlBrowser, cdn, dlStorage],
        edges: dlEdges,
        steps: [
          {
            title: 'The browser requests the photo from the CDN',
            caption: 'The page contains an image URL that the app built from the object key. The browser asks the nearest CDN server for it.',
            focus: ['browser', 'cdn'],
            activeEdges: ['b-cdn'],
            packets: [{ path: ['browser', 'cdn'], label: 'GET 7f3c9a.jpg' }],
            inspect: [{ label: 'HTTP request', content: 'GET /users/42/photos/7f3c9a.jpg HTTP/1.1\nHost: cdn.example.com' }],
          },
          {
            title: 'First request: the CDN asks storage',
            caption: 'Nobody near this CDN server has asked for this photo before, so it doesn’t have a copy. It fetches the object from object storage, its **origin**.',
            focus: ['cdn', 'store'],
            activeEdges: ['cdn-store'],
            nodeState: { cdn: { tone: 'warn', badge: 'no copy yet' } },
            packets: [{ path: ['cdn', 'store'], label: 'GET object' }],
          },
          {
            title: 'Storage returns the object',
            caption: 'Object storage sends the photo. The CDN keeps a copy for next time.',
            focus: ['cdn', 'store'],
            activeEdges: ['cdn-store'],
            nodeState: { cdn: { tone: 'ok', badge: 'copy saved' } },
            packets: [{ path: ['store', 'cdn'], label: '4 MB', tone: 'data' }],
          },
          {
            title: 'The CDN serves the browser',
            caption: 'The photo reaches the browser from a nearby server.',
            focus: ['browser', 'cdn'],
            activeEdges: ['b-cdn'],
            packets: [{ path: ['cdn', 'browser'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'Everyone after that is fast',
            caption: 'The next people nearby who view the photo get the CDN’s copy straight away. Object storage, your servers and your database aren’t touched at all.',
            focus: ['browser', 'cdn'],
            activeEdges: ['b-cdn'],
            nodeState: { cdn: { tone: 'ok', badge: 'served copy' }, store: { badge: 'idle' } },
            packets: [
              { path: ['browser', 'cdn'], label: 'GET 7f3c9a.jpg' },
              { path: ['cdn', 'browser'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'For **private** files, such as invoices or someone’s medical scans, keep the bucket private. Your server issues a short-lived **pre-signed GET URL** after checking that the user may see the file. CDNs offer a similar mechanism (signed URLs or signed cookies) when private files should also be cached on the CDN’s servers. **Either way, the bytes never pass through your app servers.**',
    },
    { kind: 'heading', text: 'Large files: multipart uploads' },
    {
      kind: 'text',
      text: 'Uploading a 5 GB video as one request is fragile. If the connection drops at 90%, you start again. **Multipart upload** splits the file into parts that are uploaded separately, often several at a time. A failed part is retried on its own. When all parts have arrived, one final "complete" request tells storage to put them together into a single object, in order.\n\nEach part can get its own pre-signed URL, so this still works with direct uploads. Limits vary by provider. On Amazon S3, for example, every part except the last must be at least 5 MiB, and one upload can have up to 10,000 parts. Google Cloud Storage also offers resumable uploads, and Azure Blob Storage builds large blobs from separately uploaded blocks. Here’s an S3-style multipart upload where one part fails.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A multipart upload with one failed part',
        width: 800,
        height: 400,
        nodes: [mpBrowser, appServer, mpStorage],
        edges: mpEdges,
        steps: [
          {
            title: 'The browser asks to start',
            caption: 'Asha wants to upload a 5 GiB video of a cooking class. One 5 GiB request would be fragile, so her browser asks your server to start a multipart upload.',
            focus: ['browser', 'app'],
            activeEdges: ['b-app'],
            packets: [{ path: ['browser', 'app'], label: 'POST /uploads' }],
            inspect: [{ label: 'HTTP request', content: 'POST /uploads HTTP/1.1\nContent-Type: application/json\n\n{ "filename": "cooking-class.mp4",\n  "contentType": "video/mp4",\n  "size": 5368709120 }' }],
          },
          {
            title: 'Storage opens the upload',
            caption: 'The server checks that Asha may upload a file this big, picks a key, and asks storage to start a multipart upload. Storage returns an **upload id** that ties all the parts together.',
            focus: ['app', 'store'],
            activeEdges: ['a-store'],
            packets: [
              { path: ['app', 'store'], label: 'start upload' },
              { path: ['store', 'app'], label: 'upload id', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'S3 API (simplified)', content: 'POST /users/42/videos/9d1e.mp4?uploads HTTP/1.1\nHost: media.s3.us-east-1.amazonaws.com\n\nHTTP/1.1 200 OK\n<InitiateMultipartUploadResult>\n  <UploadId>VXBsb2Fk…</UploadId>\n</InitiateMultipartUploadResult>' }],
          },
          {
            title: 'One signed URL per part',
            caption: 'The server splits the plan into 80 parts of 64 MiB and signs a URL for each one. It sends the upload id and the URLs back to the browser.',
            focus: ['browser', 'app'],
            activeEdges: ['b-app'],
            packets: [{ path: ['app', 'browser'], label: '80 part URLs', tone: 'response' }],
            inspect: [{ label: 'One part’s URL (shortened)', content: 'PUT /users/42/videos/9d1e.mp4\n  ?partNumber=2&uploadId=VXBsb2Fk…\n  &X-Amz-Expires=3600&X-Amz-Signature=8c0e…' }],
          },
          {
            title: 'Parts go up side by side',
            caption: 'The browser uploads several parts at once, each straight to storage with its own URL. Then the Wi-Fi drops for a second, in the middle of part 2.',
            focus: ['browser', 'store'],
            activeEdges: ['b-store'],
            nodeState: { store: { tone: 'busy', badge: 'receiving' } },
            packets: [
              { path: ['browser', 'store'], label: 'part 1' },
              { path: ['browser', 'store'], label: 'part 2', delay: 0.3 },
              { path: ['browser', 'store'], label: 'part 3', delay: 0.6 },
            ],
          },
          {
            title: 'Two parts land, one doesn’t',
            caption: 'Parts 1 and 3 arrive, and storage answers each with its own ETag. Part 2 was cut off halfway, so it never gets an answer. Storage keeps nothing from it.',
            focus: ['browser', 'store'],
            activeEdges: ['b-store'],
            nodeState: { browser: { tone: 'warn', badge: 'part 2 failed' }, store: { badge: 'parts 1, 3' } },
            packets: [
              { path: ['store', 'browser'], label: 'ETag (part 1)', tone: 'response' },
              { path: ['store', 'browser'], label: 'ETag (part 3)', tone: 'response', delay: 0.3 },
            ],
          },
          {
            title: 'Retry just part 2',
            caption: 'The browser sends part 2 again, to the same URL. Nothing else is repeated: the dropped connection cost one 64 MiB part, not the whole 5 GiB. The rest of the parts follow the same way.',
            focus: ['browser', 'store'],
            activeEdges: ['b-store'],
            nodeState: { browser: { tone: 'busy', badge: 'retrying part 2' }, store: { tone: 'ok', badge: 'parts 1, 2, 3' } },
            packets: [
              { path: ['browser', 'store'], label: 'part 2 (retry)' },
              { path: ['store', 'browser'], label: 'ETag (part 2)', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'All 80 parts are in',
            caption: 'Once every part has an ETag, the browser sends your server the list of part numbers and ETags.',
            focus: ['browser', 'app'],
            activeEdges: ['b-app'],
            nodeState: { store: { tone: 'ok', badge: '80 of 80 parts' } },
            packets: [{ path: ['browser', 'app'], label: 'parts done' }],
          },
          {
            title: 'Storage joins the parts',
            caption: 'The server sends the final "complete" request with that list. Storage joins the parts, in order, into one object under one key. Until this request arrives, the parts are only parts.',
            focus: ['app', 'store'],
            activeEdges: ['a-store'],
            nodeState: { store: { tone: 'ok', badge: '1 object, 5 GiB' } },
            packets: [
              { path: ['app', 'store'], label: 'complete' },
              { path: ['store', 'app'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'S3 API (simplified)', content: 'POST /users/42/videos/9d1e.mp4?uploadId=VXBsb2Fk…\n<CompleteMultipartUpload>\n  <Part><PartNumber>1</PartNumber><ETag>"a54f…"</ETag></Part>\n  <Part><PartNumber>2</PartNumber><ETag>"07c2…"</ETag></Part>\n  …\n  <Part><PartNumber>80</PartNumber><ETag>"e9b1…"</ETag></Part>\n</CompleteMultipartUpload>' }],
          },
          {
            title: 'One video, one key',
            caption: 'The server tells the browser the video is ready and saves its key, just like the photo. A one-second Wi-Fi drop cost a 64 MiB retry instead of starting a 5 GiB upload again.',
            focus: ['browser', 'app'],
            activeEdges: ['b-app'],
            nodeState: { browser: { tone: 'ok', badge: 'video saved' }, store: { tone: 'ok', badge: '1 object, 5 GiB' } },
            packets: [{ path: ['app', 'browser'], label: '200 OK', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'One gotcha: parts of an upload that is never completed still take up storage until it’s aborted. That’s why the lifecycle rule below cleans them up.',
    },
    { kind: 'heading', text: 'Paying less: storage classes and lifecycle rules' },
    {
      kind: 'text',
      text: 'Most blobs are read a lot when new and rarely afterwards. Think of last year’s food photos: almost nobody opens them. So providers offer **storage classes**. Colder classes cost less per gigabyte stored but more to read, and they often have a minimum storage duration. In some archive classes, data must be restored before it can be read, which can take hours.',
    },
    {
      kind: 'table',
      columns: ['Provider', 'Frequent access', 'Infrequent access', 'Archive'],
      rows: [
        ['Amazon S3', 'S3 Standard', 'S3 Standard-IA', 'S3 Glacier classes'],
        ['Google Cloud Storage', 'Standard', 'Nearline, Coldline', 'Archive'],
        ['Azure Blob Storage', 'Hot', 'Cool, Cold', 'Archive'],
      ],
    },
    {
      kind: 'text',
      text: '**Lifecycle rules** move or delete objects automatically, based on age or prefix, so nobody has to remember to do it. A typical rule: move uploads to a cheaper class after 30 days, delete them after a year, and clean up abandoned multipart uploads after a week.',
    },
    {
      kind: 'code',
      language: 'json',
      caption: 'An S3 lifecycle configuration: one rule with exactly those three actions, for keys under uploads/.',
      code: `{
  "Rules": [
    {
      "ID": "age-out-uploads",
      "Filter": { "Prefix": "uploads/" },
      "Status": "Enabled",
      "Transitions": [{ "Days": 30, "StorageClass": "STANDARD_IA" }],
      "Expiration": { "Days": 365 },
      "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 7 }
    }
  ]
}`,
    },
    {
      kind: 'text',
      text: 'Read the rule from the top. `Filter` limits it to keys that start with `uploads/`, and `Status` switches it on. `Transitions` moves each object to S3 Standard-IA 30 days after it was created. `Expiration` deletes it after 365 days. `AbortIncompleteMultipartUpload` cleans up unfinished multipart uploads 7 days after they started. **Write the rule once, and old data gets cheaper on its own.**',
    },
  ],
  takeaways: [
    'Keep blobs (images, videos, builds, backups) in **object storage**, and store only their **key** and metadata in the database: the cloakroom keeps the bag, you keep the token.',
    'Object storage is a flat map of bucket + key → object over an HTTP API. Objects are replaced as a whole, not edited in place.',
    'Providers protect data with replication or erasure coding across devices and data centers, but that doesn’t protect you from your own deletes.',
    'Upload with a **pre-signed URL**: the server checks permissions and signs, the client sends bytes straight to storage, then the server records the key.',
    'Serve downloads through a **CDN**, use **multipart uploads** for large files, and let **lifecycle rules** move old data to cheaper classes.',
  ],
  explainIt:
    'I wouldn’t store photos or videos in the database: they bloat backups and replicas and waste app server time. Instead they go into object storage like S3, a flat map from bucket and key to object over HTTP, and the database stores just the key. To upload, the client asks my server for a pre-signed URL; the server checks the user is allowed, picks a key, and signs a short-lived URL for a PUT to that key. The client uploads directly to storage, and once the upload is confirmed by the client or a storage event, the server saves the key. Downloads go through a CDN, big files use multipart upload, and lifecycle rules move old objects to cheaper storage classes.',
  references: [
    {
      title: 'Download and upload objects with presigned URLs',
      url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html',
      source: 'AWS documentation',
      note: 'How pre-signed URLs work in S3, how long they can last, and how to limit what they allow.',
    },
    {
      title: 'Uploading and copying objects using multipart upload in Amazon S3',
      url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html',
      source: 'AWS documentation',
      note: 'The three-step multipart process, part numbering, and why unfinished uploads keep costing money.',
    },
    {
      title: 'Data protection in Amazon S3',
      url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/DataDurability.html',
      source: 'AWS documentation',
      note: 'What S3’s durability design covers, and how versioning protects against your own mistakes.',
    },
    {
      title: 'Amazon S3 now delivers strong read-after-write consistency automatically for all applications',
      url: 'https://aws.amazon.com/about-aws/whats-new/2020/12/amazon-s3-now-delivers-strong-read-after-write-consistency-automatically-for-all-applications/',
      source: 'AWS',
      note: 'The 2020 announcement that removed a long-standing object storage gotcha.',
    },
  ],
});
