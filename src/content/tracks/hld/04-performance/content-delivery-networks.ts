import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* Diagram 2: shipping a fix to app.js */
const nehaBrowser: DiagramNode = {
  id: 'browser',
  label: 'Neha’s browser',
  sublabel: 'its own cache',
  kind: 'browser',
  x: 120,
  y: 230,
  w: 160,
  info: 'Neha’s browser in Chennai. It keeps its own private cache on her laptop, which no CDN purge can reach.',
};

const chennaiEdge: DiagramNode = {
  id: 'edge',
  label: 'Chennai edge',
  sublabel: 'shared cache',
  kind: 'cdn',
  x: 390,
  y: 230,
  w: 150,
  info: 'The CDN edge near Neha. It’s a shared cache: one copy serves everyone nearby until it expires or is purged.',
};

const originServer: DiagramNode = {
  id: 'origin',
  label: 'Origin',
  sublabel: 'Virginia, US',
  kind: 'server',
  x: 670,
  y: 230,
  w: 150,
  info: 'The shop’s own server, which holds the real files. Each deploy puts new files here.',
};

const deployScript: DiagramNode = {
  id: 'deploy',
  label: 'Deploy script',
  sublabel: 'run by your CI',
  kind: 'worker',
  x: 670,
  y: 80,
  w: 150,
  info: 'The automated step that ships a new version: it uploads the built files to the origin and, if needed, calls the CDN’s purge API.',
};

const ORIGIN_HEADERS =
  'HTTP/1.1 200 OK\nContent-Type: image/jpeg\nContent-Length: 284133\nCache-Control: public, max-age=86400\nETag: "a1b2c3"';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Neha lives in Chennai. She taps a link to an online shop, and the page crawls in, piece by piece. The shop’s servers aren’t slow. They’re in Virginia, about 13,800 km away, and every request has to cross that distance and come back. A typical page needs dozens of files, and a brand-new connection needs several round trips before the first byte arrives.\n\nNo amount of server tuning makes that trip shorter. The limit is physics: how fast light travels through fiber.\n\nSo instead of bringing the user closer, bring the content closer. A **content delivery network (CDN)** keeps copies of your content on servers in many cities, so each user is served from somewhere nearby. It’s caching, applied to geography.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The newspaper and the local press',
      text: 'A morning newspaper is written and edited at one head office. But it isn’t printed there and trucked to every city overnight. The finished pages go to a printing press in each city, so the paper on your doorstep was printed a few kilometres away.\n\nA CDN works the same way. Your server is the head office: it holds the real content. Edge servers are the local presses, close to the readers.',
    },
    {
      kind: 'table',
      caption: 'Every part of the newspaper has a partner in the CDN.',
      columns: ['At the newspaper', 'In a CDN'],
      rows: [
        ['The head office, where the paper is written', 'The **origin**: your server, holding the real content'],
        ['A printing press in each city', 'An **edge server**, in a data center near users'],
        ['Readers get the paper from the local press', 'Each user is served by a nearby edge, not by the origin'],
        ['Pulling today’s copies off the newsstands', 'A **purge**: telling the CDN to drop its copies'],
        ['Tomorrow’s paper carries a new date', 'A **versioned file name**: new content gets a new URL'],
      ],
    },
    {
      kind: 'text',
      text: 'One difference matters. A newspaper sends every page to every press before printing. Most CDNs wait instead: an edge fetches a file only when someone nearby first asks for it, then keeps a copy for the next person.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'CDN', meaning: 'A **content delivery network**: a large set of cache servers spread around the world, run by a provider, that serve your content from near each user.' },
        { term: 'Edge server', meaning: 'A CDN server close to users. Edge servers are grouped into **points of presence (PoPs)**, also called **edge locations**: data centers in many cities.' },
        { term: 'Origin', meaning: 'Your own server (or [object storage](lesson:object-storage) bucket) that holds the real content. The CDN fetches from it on a miss.' },
        { term: 'Cache key', meaning: 'What the CDN uses to decide whether two requests want the same thing, usually built from the host, path and query string.' },
        { term: 'Purge', meaning: 'Telling the CDN to drop cached copies before they expire. Also called **invalidation**.' },
      ],
    },
    { kind: 'heading', text: 'Distance is latency' },
    {
      kind: 'text',
      text: 'Light in optical fiber travels at roughly 200,000 km per second, about two-thirds of its speed in a vacuum. That works out to about **1 ms of round-trip time for every 100 km** of distance, before counting any routers, queues or detours.',
    },
    {
      kind: 'table',
      caption: 'Approximate straight-line distances and the theoretical best round trip in fiber. Real round trips are higher, because cables don’t follow straight lines and every router adds a little delay.',
      columns: ['Route', 'Distance (approx.)', 'Minimum round trip'],
      rows: [
        ['Chennai to Bengaluru', '~290 km', '~3 ms'],
        ['Chennai to Singapore', '~2,900 km', '~29 ms'],
        ['Chennai to Virginia (US East)', '~13,800 km', '~138 ms'],
      ],
    },
    {
      kind: 'text',
      text: 'And round trips multiply. Opening a new HTTPS connection takes one round trip for the TCP handshake and one for the TLS 1.3 handshake. Then the request itself needs another before the first byte of the response arrives. From Chennai to Virginia, that’s at least three round trips, over 400 ms, before anything appears. To an edge server 5 ms away, the same three round trips take about 15 ms.\n\n**You can’t make light faster, but you can make the trip shorter.**',
    },
    { kind: 'heading', text: 'How a user reaches the nearest edge' },
    {
      kind: 'text',
      text: 'A CDN has hundreds of edge locations, but your site has one hostname. So how does Neha’s browser end up at an edge in Chennai, and not one in Frankfurt? Two techniques, often combined:',
    },
    {
      kind: 'list',
      items: [
        '**DNS-based routing.** A CNAME record is a DNS record that says "this name is an alias for that other name". You use one to point a hostname such as `static.example.com` at the CDN. When a resolver looks the name up, the CDN’s own DNS servers answer. They return the address of an edge close to that resolver. Some resolvers also pass along part of the user’s address, which helps pick a closer edge. Different users get different answers for the same name.',
        '**Anycast.** Normally one IP address belongs to one place. Routers on the internet keep tables that say which direction leads to each block of addresses. Networks tell each other which addresses they can reach, using a protocol called BGP. With anycast, the CDN announces the **same IP address** from many locations at once. Each router then picks the route it considers best, usually the one crossing the fewest networks, so each user’s packets end up at a nearby location. Every user connects to the same address, but lands on a nearby edge.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Cloudflare explained its use of anycast in [A Brief Primer on Anycast](https://blog.cloudflare.com/a-brief-anycast-primer/) in October 2011. Wherever you are, you get the same IP addresses for a site on its network. But machines in every one of its data centers, 12 at the time, listen on those addresses. As the post puts it, "the network itself will direct traffic to the nearest CloudFlare data center". It also points out a side benefit: an attack from machines spread around the world gets split up, and each data center absorbs only its share.',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: '"Nearest" means nearest in network terms, which usually but not always matches geography. CDNs also steer traffic away from edges that are overloaded or down. See [IP Addresses and DNS](lesson:ip-addresses-and-dns) for how lookups work.',
    },
    { kind: 'heading', text: 'A miss, a hit, and a revalidation' },
    {
      kind: 'text',
      text: 'Let’s follow one image through a CDN. Neha is the first person in her part of Chennai to ask for it today. Half an hour later Rohan, also in Chennai, asks for the same image. A day later, the copy expires, and the edge checks whether it’s still valid. The HTTP headers carry all the instructions, so keep an eye on them.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Serving an image through a CDN edge',
        width: 800,
        height: 360,
        groups: [
          { id: 'local', label: 'Chennai', x: 16, y: 12, w: 452, h: 336 },
          { id: 'useast', label: 'US East', x: 584, y: 110, w: 200, h: 196 },
        ],
        nodes: [
          {
            id: 'neha',
            label: 'Neha · Chennai',
            sublabel: 'first visitor',
            kind: 'user',
            x: 110,
            y: 120,
            w: 164,
            info: 'A user in Chennai. She’s the first person near this edge to ask for the image today, so the edge doesn’t have it yet.',
          },
          {
            id: 'rohan',
            label: 'Rohan · Chennai',
            sublabel: 'arrives later',
            kind: 'user',
            x: 110,
            y: 280,
            w: 164,
            info: 'Another user in Chennai, who asks for the same image half an hour later.',
          },
          {
            id: 'dns',
            label: 'CDN DNS',
            sublabel: 'picks an edge',
            kind: 'dns',
            x: 360,
            y: 70,
            w: 140,
            info: 'The CDN’s authoritative DNS servers. When asked for your hostname, they answer with the address of an edge near whoever is asking.',
          },
          {
            id: 'edge',
            label: 'Chennai edge',
            sublabel: 'point of presence',
            kind: 'cdn',
            x: 360,
            y: 220,
            w: 160,
            info: 'A CDN **edge server** in a Chennai point of presence: the local press. The user’s connection ends here, not at the origin. It keeps a cache of popular files and fetches from the origin on a miss.',
          },
          {
            id: 'origin',
            label: 'Origin',
            sublabel: 'Virginia, US',
            kind: 'server',
            x: 684,
            y: 220,
            w: 150,
            info: 'Your own server, which holds the real files: the head office. It’s about 13,800 km from Chennai, so every trip to it is slow.',
          },
        ],
        edges: [
          { id: 'neha-dns', from: 'neha', to: 'dns' },
          { id: 'neha-edge', from: 'neha', to: 'edge' },
          { id: 'rohan-edge', from: 'rohan', to: 'edge' },
          { id: 'edge-origin', from: 'edge', to: 'origin', label: '~13,800 km' },
        ],
        steps: [
          {
            title: 'Neha’s lookup returns the Chennai edge',
            caption: 'Neha’s browser looks up `static.example.com` through her DNS resolver (not shown). The shop has pointed that name at the CDN, so the CDN’s DNS answers. It picks an edge near Neha: the Chennai one.',
            focus: ['neha', 'dns'],
            activeEdges: ['neha-dns'],
            nodeState: { dns: { tone: 'ok', note: 'answer: Chennai edge' } },
            packets: [
              { path: ['neha', 'dns'], label: 'static.example.com' },
              { path: ['dns', 'neha'], label: '198.51.100.20', tone: 'response', delay: 1 },
            ],
            inspect: [
              {
                label: 'DNS answer (simplified)',
                content: 'static.example.com.   CNAME  ex1.cdnprovider.net.\nex1.cdnprovider.net.  A      198.51.100.20',
              },
            ],
          },
          {
            title: 'Neha asks the edge for the image',
            caption: 'Neha’s browser connects to the Chennai edge, a few milliseconds away, and sends the request there. Her TCP and TLS handshakes are with the edge, not with Virginia.',
            focus: ['neha', 'edge'],
            activeEdges: ['neha-edge'],
            packets: [{ path: ['neha', 'edge'], label: 'GET /img/hero.jpg' }],
            inspect: [{ label: 'HTTP request', content: 'GET /img/hero.jpg HTTP/1.1\nHost: static.example.com\nAccept-Encoding: gzip, br' }],
          },
          {
            title: 'Edge miss',
            caption: 'The edge builds a **cache key** from the request and looks it up. The Chennai edge has no copy of this image yet, so it’s a miss.',
            focus: ['edge'],
            nodeState: { edge: { tone: 'warn', badge: 'MISS' }, neha: { note: 'waiting…' } },
            inspect: [
              { label: 'Cache key', content: 'static.example.com/img/hero.jpg' },
              { label: 'Edge cache lookup', content: 'static.example.com/img/hero.jpg  →  not found' },
            ],
          },
          {
            title: 'The edge fetches from the origin',
            caption: 'The edge forwards the request all the way to the origin in Virginia. This is the slow trip the CDN exists to avoid, and this time Neha pays for it.',
            focus: ['edge', 'origin'],
            activeEdges: ['edge-origin'],
            nodeState: { neha: { note: 'waiting…' }, edge: { badge: 'fetching' } },
            packets: [{ path: ['edge', 'origin'], label: 'GET /img/hero.jpg' }],
          },
          {
            title: 'The origin answers with caching rules',
            caption: 'The origin returns the image plus instructions. `public, max-age=86400` says any cache, including the CDN, may reuse it for 24 hours without checking back. The `ETag` is a version tag for this exact file, used later to check whether it changed.',
            focus: ['edge', 'origin'],
            activeEdges: ['edge-origin'],
            nodeState: { neha: { note: 'waiting…' }, origin: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['origin', 'edge'], label: '200 + image', tone: 'data' }],
            inspect: [{ label: 'Response from origin', content: ORIGIN_HEADERS }],
          },
          {
            title: 'The edge stores a copy and serves Neha',
            caption: 'The edge saves the image under its cache key, fresh for 24 hours, and sends it on to Neha.',
            focus: ['neha', 'edge'],
            activeEdges: ['neha-edge'],
            nodeState: { edge: { tone: 'ok', badge: 'cached', note: 'fresh for 24 h' }, neha: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['edge', 'neha'], label: '200 + image', tone: 'response' }],
            inspect: [
              {
                label: 'Edge cache entry',
                content: 'key:      static.example.com/img/hero.jpg\nstored:   10:00:00\nfresh to: 10:00:00 tomorrow (max-age=86400)\netag:     "a1b2c3"',
              },
            ],
          },
          {
            title: 'Rohan gets an edge hit',
            caption: 'Thirty minutes later, Rohan asks for the same image. His lookup also returns the Chennai edge, which has a fresh copy, so it answers in a few milliseconds. The origin isn’t contacted. `Age: 1800` says the copy is 30 minutes old.',
            focus: ['rohan', 'edge'],
            activeEdges: ['rohan-edge'],
            nodeState: { edge: { tone: 'ok', badge: 'HIT', note: 'fresh for 23.5 h' }, origin: { note: 'not contacted' } },
            packets: [
              { path: ['rohan', 'edge'], label: 'GET /img/hero.jpg' },
              { path: ['edge', 'rohan'], label: '200 + image', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Response from edge', content: 'HTTP/1.1 200 OK\nContent-Type: image/jpeg\nCache-Control: public, max-age=86400\nETag: "a1b2c3"\nAge: 1800' }],
          },
          {
            title: 'A day later, Rohan asks again',
            caption: 'The next day, Rohan opens the page again, and his browser asks the Chennai edge for the image. The edge’s copy is now 24 hours old. It’s no longer fresh, but it may still be correct.',
            focus: ['rohan', 'edge'],
            activeEdges: ['rohan-edge'],
            nodeState: { edge: { tone: 'warn', badge: 'stale', note: 'stored 24 h ago' } },
            packets: [{ path: ['rohan', 'edge'], label: 'GET /img/hero.jpg' }],
          },
          {
            title: 'The edge asks: has it changed?',
            caption: 'Instead of downloading the whole image again, the edge sends a **conditional request**. Its `If-None-Match` header carries the ETag of the edge’s copy. It means "send the file only if your version is no longer a1b2c3".',
            focus: ['edge', 'origin'],
            activeEdges: ['edge-origin'],
            nodeState: { edge: { tone: 'warn', badge: 'revalidating' }, rohan: { note: 'waiting…' } },
            packets: [{ path: ['edge', 'origin'], label: 'If-None-Match' }],
            inspect: [{ label: 'Revalidation request', content: 'GET /img/hero.jpg HTTP/1.1\nHost: static.example.com\nIf-None-Match: "a1b2c3"' }],
          },
          {
            title: '304 Not Modified',
            caption: 'The file hasn’t changed, so the origin replies `304 Not Modified` with no body: a few hundred bytes instead of 284 KB. If the file had changed, the origin would have sent `200` with the new version and a new ETag.',
            focus: ['edge', 'origin'],
            activeEdges: ['edge-origin'],
            nodeState: { origin: { tone: 'ok', badge: '304' }, rohan: { note: 'waiting…' } },
            packets: [{ path: ['origin', 'edge'], label: '304 Not Modified', tone: 'data' }],
            inspect: [{ label: 'Response from origin', content: 'HTTP/1.1 304 Not Modified\nCache-Control: public, max-age=86400\nETag: "a1b2c3"' }],
          },
          {
            title: 'Reuse the copy and serve Rohan',
            caption: 'The edge marks its copy fresh for another 24 hours and sends the image to Rohan. The slow trip to Virginia happened again, but it carried almost no data.',
            focus: ['rohan', 'edge'],
            activeEdges: ['rohan-edge'],
            nodeState: { edge: { tone: 'ok', badge: 'revalidated', note: 'fresh for 24 h' }, rohan: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['edge', 'rohan'], label: '200 + image', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Simplified',
      text: 'Each edge location has its own cache, so a user in Delhi would cause a separate miss at the Delhi edge. Many CDNs add a middle layer, often called an **origin shield** or tiered cache. Edges that miss ask a regional cache first. So a file requested in fifty cities is fetched from your origin once, not fifty times.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Netflix Open Connect',
      text: 'The diagram shows a **demand-driven** CDN: an edge fetches a file only after someone asks for it. Netflix works more like the newspaper. It started its own CDN effort, Open Connect, in 2011. Its [Open Connect Overview](https://openconnect.netflix.com/Open-Connect-Overview.pdf) describes cache servers that sit at internet exchange points, buildings where many networks connect to each other. Qualifying internet providers can also host them inside their own networks, free of charge. Netflix can predict with high accuracy what its members will watch. So it downloads the vast majority of content updates onto these servers in advance, during off-peak *fill windows*, instead of waiting for the first viewer to ask.',
    },
    { kind: 'heading', text: 'Telling caches what to do: Cache-Control' },
    {
      kind: 'text',
      text: 'How did the edge know to keep the image for 24 hours? The origin told it, in the `Cache-Control` response header. Two kinds of cache read that same header. Browsers are **private** caches that belong to one user. CDNs and proxies are **shared** caches that serve many users. Some directives target only one kind.',
    },
    {
      kind: 'table',
      columns: ['Directive', 'Meaning'],
      rows: [
        ['`max-age=N`', 'The response is fresh for N seconds. Within that time a cache can reuse it without asking the origin.'],
        ['`s-maxage=N`', 'Like `max-age`, but only for **shared** caches such as CDNs, where it overrides `max-age`. Lets the CDN keep a copy longer (or shorter) than browsers do.'],
        ['`public`', 'Any cache may store the response, including shared ones. Mostly needed for responses that shared caches wouldn’t store by default, such as replies to requests with an `Authorization` header.'],
        ['`private`', 'Only the user’s own browser may store it. CDNs and proxies must not. Use it for responses meant for one user.'],
        ['`no-cache`', 'Caches **may** store it, but must revalidate with the origin before every reuse. Despite the name, it doesn’t mean "do not cache".'],
        ['`no-store`', 'Don’t store the response anywhere. Use it for sensitive data.'],
        ['`immutable`', 'The content will never change while it’s fresh, so browsers needn’t revalidate it even when the user reloads the page.'],
      ],
    },
    {
      kind: 'table',
      caption: 'Typical choices. The HTML is the one file that must always be current, because it points to everything else.',
      columns: ['Content', 'Header', 'Why'],
      rows: [
        ['Versioned script `app.3f9a1c.js`', '`Cache-Control: public, max-age=31536000, immutable`', 'Its name changes whenever its content does, so a copy can be kept for a year.'],
        ['HTML page `index.html`', '`Cache-Control: no-cache` plus an `ETag`', 'Always checked, so users pick up new deploys; usually answered with a cheap `304`.'],
        ['Public API list, e.g. top products', '`Cache-Control: public, max-age=0, s-maxage=60`', 'The CDN shares one copy for 60 seconds; browsers always ask again.'],
        ['A user’s account page', '`Cache-Control: private, max-age=0` or `no-store`', 'Personal data must never be stored by a shared cache.'],
      ],
    },
    {
      kind: 'text',
      text: '**The origin writes the rules. Every cache along the way follows them.**',
    },
    { kind: 'heading', text: 'Cache keys' },
    {
      kind: 'text',
      text: 'The cache key decides which requests share a cached copy. By default, many CDNs build it from the host, path and query string, and most let you configure it. Get it wrong, and you get one of two problems:',
    },
    {
      kind: 'list',
      items: [
        '**Too specific: a low hit ratio.** Marketing tools add tracking tags to links, such as `?utm_source=newsletter` or `?utm_source=whatsapp`, which don’t change the file at all. If those tags are part of the key, the same image is cached once per campaign. Configure the CDN to ignore query parameters that don’t change the response.',
        '**Too broad: wrong content for users.** If the response depends on something that’s **not** in the key, such as a cookie or a language preference, the CDN will hand one user’s version to everyone else.',
        '**The `Vary` header** tells caches that the response depends on certain request headers. The cache then keeps a separate copy for each value. A common, harmless example is `Vary: Accept-Encoding`. The browser’s `Accept-Encoding` header lists the compression formats it understands, such as gzip, so the cache keeps one copy per format. By contrast, `Vary: Cookie` effectively gives every user their own copy, which usually means almost no hits.',
      ],
    },
    {
      kind: 'think',
      question: 'An online shop caches its product pages at the CDN for 5 minutes. A customer complains that the page greeted them with "Hi, Rohan", but their name is Neha. What went wrong, and how would you fix it?',
      answer:
        'The page included **personalized** content, the greeting, but was cached as if it were the same for everyone. Rohan asked for it first. The CDN cached his version under a key that didn’t include who he was, and then served it to Neha.\n\nThere are two fixes. Serve the shared part of the page as cacheable, and load the personal parts separately, for example with a small `private` API call for the greeting. Or mark the whole personalized response `private`, so shared caches never store it. Never solve it by adding the session cookie to the key: every user gets their own copy, and the cache stops helping.',
    },
    { kind: 'heading', text: 'Purging versus versioned file names' },
    {
      kind: 'text',
      text: 'You deploy a new `app.js`, but cached copies of the old one are still out there. You have two options.\n\n**Purge**: call the CDN’s API to drop cached copies of that URL. It’s like asking every press to pull today’s paper off the newsstands. It works, but it has limits. It takes time to reach every edge, and it’s easy to forget a file. Most important, it can’t reach copies already stored in users’ **browsers**, just as no newspaper can take back the copies already lying on people’s tables.\n\n**Versioned file names**: put a hash of the file’s content in its name, so every change produces a new URL, the way tomorrow’s paper carries a new date. The hash is a short fingerprint calculated from the file’s bytes. Change a single byte and the fingerprint changes. Leave the file alone and it stays the same. Your build step can do this for you. That’s the tool that bundles your code for a deploy, such as Vite or webpack.',
    },
    {
      kind: 'code',
      language: 'html',
      caption: 'index.html references files by content hash. The HTML itself is served with no-cache, so browsers always fetch the latest list of file names.',
      code: '<!-- Deploy 1 -->\n<link rel="stylesheet" href="/assets/app.9b2e7d.css">\n<script src="/assets/app.3f9a1c.js"></script>\n\n<!-- Deploy 2: only the script changed -->\n<link rel="stylesheet" href="/assets/app.9b2e7d.css">\n<script src="/assets/app.d41e07.js"></script>',
    },
    {
      kind: 'list',
      items: [
        '**No purge needed.** `app.d41e07.js` is a URL no cache has ever seen, so every cache fetches it fresh. The unchanged stylesheet keeps its name and stays cached.',
        '**Cache forever.** Because a given name always means the same bytes, versioned files can use `max-age=31536000, immutable` (31,536,000 seconds is one year).',
        '**No mixed versions.** A page loaded from the old HTML keeps getting the old script it was built for, and new pages get the new one. Keep old files available for a while after a deploy for exactly this reason.',
      ],
    },
    {
      kind: 'think',
      question: 'You fix a bug in `app.js`, deploy it under the same file name, and purge it from the CDN. Most users get the fix, but some still run the old code for days. Why?',
      answer:
        'Their **browsers** cached the old `app.js`, probably with a long `max-age`. A CDN purge only clears the CDN’s copies. It has no way to reach a file already stored on someone’s laptop, and the browser won’t ask again until its copy expires. A versioned file name avoids the problem completely: the new HTML references a new URL, which no browser has cached.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Shipping a fix: purge versus a new name',
        width: 800,
        height: 340,
        nodes: [nehaBrowser, chennaiEdge, originServer, deployScript],
        edges: [
          { id: 'b-e', from: 'browser', to: 'edge' },
          { id: 'e-o', from: 'edge', to: 'origin' },
          { id: 'd-o', from: 'deploy', to: 'origin' },
          { id: 'd-e', from: 'deploy', to: 'edge' },
        ],
        steps: [
          {
            title: 'Yesterday: two cached copies',
            caption: 'Yesterday, Neha opened the shop. The old `app.js` was served with `max-age=604800`, one week, so her browser kept a copy, and so did the Chennai edge. Today a bug fix in that file has to reach her.',
            focus: ['browser', 'edge'],
            nodeState: {
              browser: { badge: 'old app.js', note: 'fresh for 6 more days' },
              edge: { badge: 'old app.js' },
            },
            inspect: [{ label: 'The response both caches stored', content: 'HTTP/1.1 200 OK\nContent-Type: text/javascript\nCache-Control: public, max-age=604800\n\n(604,800 seconds is one week)' }],
          },
          {
            title: 'A fix ships under the same name',
            caption: 'Today the team fixes a bug in `app.js`. The deploy script uploads the fixed file to the origin under the same name.',
            focus: ['deploy', 'origin'],
            activeEdges: ['d-o'],
            nodeState: { origin: { tone: 'ok', badge: 'fixed app.js' }, browser: { badge: 'old app.js' }, edge: { badge: 'old app.js' } },
            packets: [{ path: ['deploy', 'origin'], label: 'upload app.js', tone: 'data' }],
          },
          {
            title: 'Purge the CDN',
            caption: 'Then it asks the CDN to purge `app.js`. The Chennai edge drops its copy, so the next request there will fetch the fixed file from the origin.',
            focus: ['deploy', 'edge'],
            activeEdges: ['d-e'],
            nodeState: { edge: { tone: 'ok', badge: 'purged', note: 'no copy now' }, browser: { badge: 'old app.js' } },
            packets: [
              { path: ['deploy', 'edge'], label: 'purge app.js' },
              { path: ['edge', 'deploy'], label: 'done', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Purge request (example API)', content: 'POST /purge HTTP/1.1\nHost: api.cdnprovider.net\nContent-Type: application/json\n\n{ "urls": ["https://static.example.com/assets/app.js"] }' }],
          },
          {
            title: 'Neha’s browser never asks',
            caption: 'Neha opens the shop again. Her browser’s copy of `app.js` is still fresh for days, so it uses that copy without sending any request. The purge never reached her laptop, and she keeps running the buggy code.',
            focus: ['browser'],
            nodeState: { browser: { tone: 'error', badge: 'old code', note: 'copy still fresh' }, edge: { note: 'no copy now' } },
          },
          {
            title: 'The better way: a new name',
            caption: 'Now ship the same fix with a versioned name. The build names the script after a hash of its content, `app.d41e07.js`, and writes a new `index.html` that points to it. The deploy uploads both, and nothing is purged.',
            focus: ['deploy', 'origin'],
            activeEdges: ['d-o'],
            nodeState: { origin: { tone: 'ok', badge: 'app.d41e07.js' }, browser: { badge: 'old app.js' } },
            packets: [{ path: ['deploy', 'origin'], label: 'upload new files', tone: 'data' }],
            inspect: [{ label: 'The new index.html', content: '<script src="/assets/app.d41e07.js"></script>' }],
          },
          {
            title: 'The HTML is always checked',
            caption: 'The HTML is served with `no-cache`, so Neha’s browser checks it on every visit. It has changed, so she gets the new version, which asks for `app.d41e07.js`.',
            focus: ['browser', 'edge', 'origin'],
            activeEdges: ['b-e', 'e-o'],
            packets: [
              { path: ['browser', 'edge', 'origin'], label: 'GET /index.html' },
              { path: ['origin', 'edge', 'browser'], label: '200 + new HTML', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Response', content: 'HTTP/1.1 200 OK\nContent-Type: text/html\nCache-Control: no-cache\nETag: "b7e4"' }],
          },
          {
            title: 'A name no cache has seen',
            caption: 'Neither her browser nor the edge has ever seen this URL, so both miss and the file comes from the origin. Both can keep it for a year, because a versioned name never changes its content. Neha runs the fixed code, with no purge at all.',
            focus: ['browser', 'edge', 'origin'],
            activeEdges: ['b-e', 'e-o'],
            nodeState: { browser: { tone: 'ok', badge: 'fixed code' }, edge: { tone: 'ok', badge: 'cached 1 year' } },
            packets: [
              { path: ['browser', 'edge', 'origin'], label: 'GET app.d41e07.js' },
              { path: ['origin', 'edge', 'browser'], label: '200 + script', tone: 'response', delay: 2 },
            ],
            inspect: [{ label: 'Response', content: 'HTTP/1.1 200 OK\nContent-Type: text/javascript\nCache-Control: public, max-age=31536000, immutable' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Don’t chase old copies. Give new content a new name.**',
    },
    { kind: 'heading', text: 'What else CDNs do' },
    {
      kind: 'list',
      items: [
        '**TLS termination at the edge.** Users complete the TCP and TLS handshakes with a nearby edge, and the edge keeps already-open connections to your origin. This speeds up even responses that can’t be cached.',
        '**DDoS absorption.** In a distributed denial-of-service (DDoS) attack, many machines flood a site with traffic. A CDN’s capacity is spread across many locations, so it can absorb and filter that traffic before it reaches your origin.',
        '**Edge compute.** Small functions that run on edge servers, with no trip to the origin. Examples are redirects, header changes, simple authentication checks and A/B test assignment: deciding which version of a page each user sees in an experiment.',
        '**Compression and optimization.** Compressing text responses and, with some providers, resizing or re-encoding images for each device.',
      ],
    },
    { kind: 'heading', text: 'What shouldn’t be cached' },
    {
      kind: 'list',
      items: [
        '**Personalized responses**, unless they’re marked `private` or the cache key truly captures what varies.',
        '**Responses that set cookies or contain secrets**, such as login responses and pages with account details.',
        '**Writes.** `POST`, `PUT` and `DELETE` requests pass through to the origin.',
        '**Data that must be current to the second**, such as stock levels at checkout. A short `s-maxage` of a few seconds can still help popular, slightly stale data such as a live score.',
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Measure the CDN’s **hit ratio**, as you would for any cache. A low hit ratio usually means a cache key that’s too specific, TTLs that are too short, or responses the CDN isn’t allowed to store.',
    },
  ],
  takeaways: [
    'Distance costs time: roughly 1 ms of round trip per 100 km in fiber, and a new HTTPS connection needs several round trips.',
    'A **CDN** caches content at edge locations near users. DNS-based routing and anycast send each user to a nearby edge.',
    'On an edge miss, the edge fetches from the **origin** and caches the response; nearby users then get fast hits.',
    '`Cache-Control` sets the rules: `max-age`, `s-maxage` for shared caches, `public` or `private`, `no-cache` (revalidate) and `no-store`. `ETag` plus `If-None-Match` allows cheap `304` revalidation.',
    'Prefer **versioned file names** to purging for static assets: no purge, cache forever, and browsers get the new file too.',
    'Never let a shared cache store personalized responses unless the cache key truly covers what varies.',
  ],
  explainIt:
    'A CDN is a cache spread across the world. Users reach a nearby edge through DNS-based routing or anycast. On a miss, the edge fetches the file from our origin and stores it according to the `Cache-Control` header. Later users nearby are served straight from the edge, which cuts round trips from a hundred milliseconds or more to a few. When a copy goes stale, the edge revalidates with an `ETag` and usually gets a cheap `304`. For static assets I use content-hashed file names with a one-year `max-age`, so deploys never need a purge. I also make sure personalized responses are `private`, so a shared cache never serves one user’s page to another.',
  references: [
    {
      title: 'RFC 9111: HTTP Caching',
      url: 'https://www.rfc-editor.org/rfc/rfc9111.html',
      source: 'IETF',
      note: 'The standard that defines Cache-Control directives, freshness, Age and revalidation. Dense but authoritative.',
    },
    {
      title: 'HTTP caching',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching',
      source: 'MDN Web Docs',
      note: 'A friendly tour of private and shared caches, ETag revalidation and cache busting with versioned URLs. Beginner friendly.',
    },
    {
      title: 'A Brief Primer on Anycast',
      url: 'https://blog.cloudflare.com/a-brief-anycast-primer/',
      source: 'Cloudflare blog',
      note: 'A short 2011 explanation of how one IP address can be served from many data centers. Beginner friendly.',
    },
    {
      title: 'Open Connect Overview',
      url: 'https://openconnect.netflix.com/Open-Connect-Overview.pdf',
      source: 'Netflix',
      note: 'How Netflix places cache servers inside internet providers and fills them ahead of demand. Short read.',
    },
  ],
});
