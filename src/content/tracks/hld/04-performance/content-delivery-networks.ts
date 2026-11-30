import { defineLesson } from '@/content/types';

const ORIGIN_HEADERS =
  'HTTP/1.1 200 OK\nContent-Type: image/jpeg\nContent-Length: 284133\nCache-Control: public, max-age=86400\nETag: "a1b2c3"';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Your servers are in Virginia. A user in Paris opens your site. Every request has to cross the Atlantic and come back. No amount of server tuning can make that trip shorter, because the limit is physics. A typical page needs dozens of files. A brand-new connection needs several round trips before the first byte arrives.\n\nA **content delivery network (CDN)** solves this by keeping copies of your content on servers in many cities, so each user is served from somewhere nearby. It is caching, applied to geography.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'A publisher does not ship every book from one central warehouse. It stocks local bookshops with copies of popular titles, so readers can pick one up across the street. A rare book still has to be ordered from the warehouse. Once the shop has it, the next reader who wants it gets it at once.',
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
      caption: 'Approximate straight-line distances and the theoretical best round trip in fiber. Real round trips are higher, because cables do not follow straight lines and every router adds a little delay.',
      columns: ['Route', 'Distance (approx.)', 'Minimum round trip'],
      rows: [
        ['Paris to Frankfurt', '~480 km', '~5 ms'],
        ['Paris to Virginia (US East)', '~6,200 km', '~62 ms'],
        ['Paris to Sydney', '~17,000 km', '~170 ms'],
      ],
    },
    {
      kind: 'text',
      text: 'Round trips multiply. Opening a new HTTPS connection takes one round trip for the TCP handshake and one for the TLS 1.3 handshake. Then the request itself needs another before the first byte of the response arrives. From Paris to Sydney that is at least three round trips, over half a second, before anything appears. To an edge server 5 ms away, the same three round trips take about 15 ms.',
    },
    { kind: 'heading', text: 'How a user reaches the nearest edge' },
    {
      kind: 'text',
      text: 'A CDN has hundreds of edge locations, but your site has one hostname. Two techniques, often combined, send each user to a nearby edge:',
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
      text: 'Cloudflare explained its use of anycast in [A Brief Primer on Anycast](https://blog.cloudflare.com/a-brief-anycast-primer/) in October 2011. Wherever you are, you get the same IP addresses for a site on its network. But machines in every one of its data centers, 12 at the time, listen on those addresses. As the post puts it, "the network itself will direct traffic to the nearest CloudFlare data center". It also points out a side benefit: an attack from machines spread around the world is split up, and each data center absorbs only its share.',
    },
    {
      kind: 'callout',
      tone: 'note',
      text: '"Nearest" means nearest in network terms, which usually but not always matches geography. CDNs also steer traffic away from edges that are overloaded or down. See [IP Addresses and DNS](lesson:ip-addresses-and-dns) for how lookups work.',
    },
    { kind: 'heading', text: 'A miss, a hit, and a revalidation' },
    {
      kind: 'text',
      text: 'Follow one image through a CDN. Ana in Paris is the first person in her area to request it today. A little later Ben, also in Paris, requests the same image. A day later, the copy expires and the edge checks whether it is still valid. Watch the HTTP headers in the inspect panels: they carry all the instructions.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Serving an image through a CDN edge',
        width: 800,
        height: 360,
        groups: [
          { id: 'europe', label: 'Europe', x: 16, y: 12, w: 452, h: 336 },
          { id: 'useast', label: 'US East', x: 584, y: 110, w: 200, h: 196 },
        ],
        nodes: [
          {
            id: 'ana',
            label: 'Ana · Paris',
            sublabel: 'first visitor',
            kind: 'user',
            x: 110,
            y: 120,
            info: 'A user in Paris. She is the first person near this edge to request the image today, so the edge does not have it yet.',
          },
          {
            id: 'ben',
            label: 'Ben · Paris',
            sublabel: 'arrives later',
            kind: 'user',
            x: 110,
            y: 280,
            info: 'Another user in Paris who requests the same image half an hour later.',
          },
          {
            id: 'dns',
            label: 'CDN DNS',
            sublabel: 'picks an edge',
            kind: 'dns',
            x: 360,
            y: 70,
            w: 140,
            info: 'The CDN’s authoritative DNS servers. When asked for your hostname, they answer with the address of an edge near the person asking.',
          },
          {
            id: 'edge',
            label: 'Paris edge',
            sublabel: 'point of presence',
            kind: 'cdn',
            x: 360,
            y: 220,
            w: 160,
            info: 'A CDN **edge server** in a Paris point of presence. The user’s connection ends here, not at the origin. It keeps a cache of popular files and fetches from the origin on a miss.',
          },
          {
            id: 'origin',
            label: 'Origin',
            sublabel: 'Virginia, US',
            kind: 'server',
            x: 684,
            y: 220,
            w: 150,
            info: 'Your own server, which holds the real files. Thousands of kilometers from Paris, so every trip to it is slow.',
          },
        ],
        edges: [
          { id: 'ana-dns', from: 'ana', to: 'dns' },
          { id: 'ana-edge', from: 'ana', to: 'edge' },
          { id: 'ben-edge', from: 'ben', to: 'edge' },
          { id: 'edge-origin', from: 'edge', to: 'origin', label: '~6,200 km' },
        ],
        steps: [
          {
            title: 'Ana’s lookup returns the Paris edge',
            caption: 'Ana’s browser looks up `static.example.com` through her DNS resolver (not shown). The site has pointed that name at the CDN, so the CDN’s DNS answers. It picks an edge near Ana: the Paris one.',
            focus: ['ana', 'dns'],
            activeEdges: ['ana-dns'],
            nodeState: { dns: { tone: 'ok', note: 'answer: Paris edge' } },
            packets: [{ path: ['ana', 'dns'], label: 'static.example.com' }],
            inspect: [
              {
                label: 'DNS answer (simplified)',
                content: 'static.example.com.   CNAME  ex1.cdnprovider.net.\nex1.cdnprovider.net.  A      198.51.100.20',
              },
            ],
          },
          {
            title: 'Ana asks the edge for the image',
            caption: 'Ana’s browser connects to the Paris edge, a few milliseconds away, and sends the request there. Her TCP and TLS handshakes are with the edge, not with Virginia.',
            focus: ['ana', 'edge'],
            activeEdges: ['ana-edge'],
            packets: [{ path: ['ana', 'edge'], label: 'GET /img/hero.jpg' }],
            inspect: [{ label: 'HTTP request', content: 'GET /img/hero.jpg HTTP/1.1\nHost: static.example.com\nAccept-Encoding: gzip, br' }],
          },
          {
            title: 'Edge miss',
            caption: 'The edge builds a **cache key** from the request and looks it up. The Paris edge has no copy of this image yet, so it is a miss.',
            focus: ['edge'],
            nodeState: { edge: { tone: 'warn', badge: 'MISS' }, ana: { note: 'waiting…' } },
            inspect: [
              { label: 'Cache key', content: 'static.example.com/img/hero.jpg' },
              { label: 'Edge cache lookup', content: 'static.example.com/img/hero.jpg  →  not found' },
            ],
          },
          {
            title: 'The edge fetches from the origin',
            caption: 'The edge forwards the request across the Atlantic to the origin. This is the slow trip the CDN exists to avoid, and Ana pays for it this time.',
            focus: ['edge', 'origin'],
            activeEdges: ['edge-origin'],
            nodeState: { ana: { note: 'waiting…' }, edge: { badge: 'fetching' } },
            packets: [{ path: ['edge', 'origin'], label: 'GET /img/hero.jpg' }],
          },
          {
            title: 'The origin answers with caching rules',
            caption: 'The origin returns the image plus instructions. `public, max-age=86400` says any cache, including the CDN, may reuse it for 24 hours without checking back. The `ETag` is a version tag for this exact file, used later to check whether it changed.',
            focus: ['edge', 'origin'],
            activeEdges: ['edge-origin'],
            nodeState: { ana: { note: 'waiting…' }, origin: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['origin', 'edge'], label: '200 + image', tone: 'data' }],
            inspect: [{ label: 'Response from origin', content: ORIGIN_HEADERS }],
          },
          {
            title: 'The edge stores a copy and serves Ana',
            caption: 'The edge saves the image under its cache key, fresh for 24 hours, and sends it on to Ana.',
            focus: ['ana', 'edge'],
            activeEdges: ['ana-edge'],
            nodeState: { edge: { tone: 'ok', badge: 'cached', note: 'fresh for 24 h' }, ana: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['edge', 'ana'], label: '200 + image', tone: 'response' }],
            inspect: [
              {
                label: 'Edge cache entry',
                content: 'key:      static.example.com/img/hero.jpg\nstored:   10:00:00\nfresh to: 10:00:00 tomorrow (max-age=86400)\netag:     "a1b2c3"',
              },
            ],
          },
          {
            title: 'Ben gets an edge hit',
            caption: 'Thirty minutes later Ben requests the same image. His lookup also returns the Paris edge, which has a fresh copy, so it answers in a few milliseconds. The origin is not contacted. `Age: 1800` says the copy is 30 minutes old.',
            focus: ['ben', 'edge'],
            activeEdges: ['ben-edge'],
            nodeState: { edge: { tone: 'ok', badge: 'HIT', note: 'fresh for 23.5 h' }, origin: { note: 'not contacted' } },
            packets: [
              { path: ['ben', 'edge'], label: 'GET /img/hero.jpg' },
              { path: ['edge', 'ben'], label: '200 + image', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Response from edge', content: 'HTTP/1.1 200 OK\nContent-Type: image/jpeg\nCache-Control: public, max-age=86400\nETag: "a1b2c3"\nAge: 1800' }],
          },
          {
            title: 'A day later, Ben asks again',
            caption: 'The next day, Ben opens the page again, and his browser asks the Paris edge for the image. The edge’s copy is now 24 hours old. It is no longer fresh, but it may still be correct.',
            focus: ['ben', 'edge'],
            activeEdges: ['ben-edge'],
            nodeState: { edge: { tone: 'warn', badge: 'stale', note: 'stored 24 h ago' } },
            packets: [{ path: ['ben', 'edge'], label: 'GET /img/hero.jpg' }],
          },
          {
            title: 'The edge asks: has it changed?',
            caption: 'Instead of downloading the whole image again, the edge sends a **conditional request**. Its `If-None-Match` header carries the ETag of the edge’s copy. It means "send the file only if your version is no longer a1b2c3".',
            focus: ['edge', 'origin'],
            activeEdges: ['edge-origin'],
            nodeState: { edge: { tone: 'warn', badge: 'revalidating' }, ben: { note: 'waiting…' } },
            packets: [{ path: ['edge', 'origin'], label: 'If-None-Match' }],
            inspect: [{ label: 'Revalidation request', content: 'GET /img/hero.jpg HTTP/1.1\nHost: static.example.com\nIf-None-Match: "a1b2c3"' }],
          },
          {
            title: '304 Not Modified',
            caption: 'The file has not changed, so the origin replies `304 Not Modified` with no body: a few hundred bytes instead of 284 KB. If the file had changed, the origin would have sent `200` with the new version and a new ETag.',
            focus: ['edge', 'origin'],
            activeEdges: ['edge-origin'],
            nodeState: { origin: { tone: 'ok', badge: '304' }, ben: { note: 'waiting…' } },
            packets: [{ path: ['origin', 'edge'], label: '304 Not Modified', tone: 'data' }],
            inspect: [{ label: 'Response from origin', content: 'HTTP/1.1 304 Not Modified\nCache-Control: public, max-age=86400\nETag: "a1b2c3"' }],
          },
          {
            title: 'Reuse the copy and serve Ben',
            caption: 'The edge marks its copy fresh for another 24 hours and sends the image to Ben. The slow trip to Virginia happened again, but it carried almost no data.',
            focus: ['ben', 'edge'],
            activeEdges: ['ben-edge'],
            nodeState: { edge: { tone: 'ok', badge: 'revalidated', note: 'fresh for 24 h' }, ben: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['edge', 'ben'], label: '200 + image', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Simplified',
      text: 'Each edge location has its own cache, so a user in Tokyo would cause a separate miss at the Tokyo edge. Many CDNs add a middle layer, often called an **origin shield** or tiered cache. Edges that miss ask a regional cache first. So a file requested in fifty cities is fetched from your origin once, not fifty times.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Netflix Open Connect',
      text: 'The diagram shows a **demand-driven** CDN: an edge fetches a file only after someone asks for it. Netflix started its own CDN effort, Open Connect, in 2011. Its [Open Connect Overview](https://openconnect.netflix.com/Open-Connect-Overview.pdf) describes a different approach. Its cache servers sit at internet exchange points, buildings where many networks connect to each other. Qualifying internet providers can also host them inside their own networks, free of charge. Netflix can predict with high accuracy what its members will watch. So it downloads the vast majority of content updates onto these servers in advance, during off-peak *fill windows*, instead of waiting for the first viewer to ask.',
    },
    { kind: 'heading', text: 'Telling caches what to do: Cache-Control' },
    {
      kind: 'text',
      text: 'The origin controls caching through the `Cache-Control` response header. Two kinds of cache read the same header. Browsers are **private** caches that belong to one user. CDNs and proxies are **shared** caches that serve many users. Some directives target only one kind.',
    },
    {
      kind: 'table',
      columns: ['Directive', 'Meaning'],
      rows: [
        ['`max-age=N`', 'The response is fresh for N seconds. Within that time a cache can reuse it without asking the origin.'],
        ['`s-maxage=N`', 'Like `max-age`, but only for **shared** caches such as CDNs, where it overrides `max-age`. Lets the CDN keep a copy longer (or shorter) than browsers do.'],
        ['`public`', 'Any cache may store the response, including shared ones. Mostly needed for responses that shared caches would not store by default, such as replies to requests with an `Authorization` header.'],
        ['`private`', 'Only the user’s own browser may store it. CDNs and proxies must not. Use for responses meant for one user.'],
        ['`no-cache`', 'Caches **may** store it, but must revalidate with the origin before every reuse. Despite the name, it does not mean "do not cache".'],
        ['`no-store`', 'Do not store the response anywhere. Use for sensitive data.'],
        ['`immutable`', 'The content will never change while it is fresh, so browsers need not revalidate it even when the user reloads the page.'],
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
    { kind: 'heading', text: 'Cache keys' },
    {
      kind: 'text',
      text: 'The cache key decides which requests share a cached copy. By default many CDNs build it from the host, path and query string, and most let you configure it. Getting it wrong causes one of two problems:',
    },
    {
      kind: 'list',
      items: [
        '**Too specific: a low hit ratio.** Marketing tools add tracking tags to links, such as `?utm_source=newsletter` or `?utm_source=twitter`, which do not change the file at all. If those tags are part of the key, the same image is cached once per campaign. Configure the CDN to ignore query parameters that do not change the response.',
        '**Too broad: wrong content for users.** If the response depends on something that is **not** in the key, such as a cookie or language preference, the CDN will hand one user’s version to everyone else.',
        '**The `Vary` header** tells caches that the response depends on certain request headers. The cache then keeps a separate copy for each value. A common, harmless example is `Vary: Accept-Encoding`. The browser’s `Accept-Encoding` header lists the compression formats it understands, such as gzip, so the cache keeps one copy per format. By contrast, `Vary: Cookie` effectively gives every user their own copy, which usually means almost no hits.',
      ],
    },
    {
      kind: 'think',
      question: 'An online shop caches its product pages at the CDN for 5 minutes. A customer complains that the page greeted them with "Hi, Ben", but their name is Ana. What went wrong, and how would you fix it?',
      answer:
        'The page included **personalized** content, the greeting, but was cached as if it were the same for everyone. Ben requested it first. The CDN cached his version under a key that did not include who he was, and then served it to Ana.\n\nThere are two fixes. Serve the shared part of the page as cacheable, and load the personal parts separately, for example with a small `private` API call for the greeting. Or mark the whole personalized response `private`, so shared caches never store it. Never solve it by adding the session cookie to the key: every user gets their own copy, and the cache stops helping.',
    },
    { kind: 'heading', text: 'Purging versus versioned file names' },
    {
      kind: 'text',
      text: 'When you deploy a new `app.js`, cached copies of the old one are still out there. You have two options.\n\n**Purge**: call the CDN’s API to drop cached copies of that URL. It works, but it has limits. It takes time to reach every edge, and it is easy to forget a file. Most important, it cannot reach copies already stored in users’ **browsers**.\n\n**Versioned file names**: put a hash of the file’s content in its name, so every change produces a new URL. The hash is a short fingerprint calculated from the file’s bytes. Change a single byte and the fingerprint changes. Leave the file alone and it stays the same. Your build step can do this for you. That is the tool that bundles your code for a deploy, such as Vite or webpack.',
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
        'Their **browsers** cached the old `app.js`, probably with a long `max-age`. A CDN purge only clears the CDN’s copies. It has no way to reach a file already stored on someone’s laptop. And the browser will not ask again until its copy expires. A versioned file name avoids the problem completely: the new HTML references a new URL, which no browser has cached.',
    },
    { kind: 'heading', text: 'What else CDNs do' },
    {
      kind: 'list',
      items: [
        '**TLS termination at the edge.** Users complete the TCP and TLS handshakes with a nearby edge, and the edge keeps already-open connections to your origin. This speeds up even responses that cannot be cached.',
        '**DDoS absorption.** In a distributed denial-of-service (DDoS) attack, many machines flood a site with traffic. A CDN’s capacity is spread across many locations, so it can absorb and filter that traffic before it reaches your origin.',
        '**Edge compute.** Small functions that run on edge servers, with no trip to the origin. Examples are redirects, header changes, simple authentication checks and A/B test assignment: deciding which version of a page each user sees in an experiment.',
        '**Compression and optimization.** Compressing text responses and, with some providers, resizing or re-encoding images per device.',
      ],
    },
    { kind: 'heading', text: 'What should not be cached' },
    {
      kind: 'list',
      items: [
        '**Personalized responses**, unless they are marked `private` or the cache key truly captures what varies.',
        '**Responses that set cookies or contain secrets**, such as login responses and pages with account details.',
        '**Writes.** `POST`, `PUT` and `DELETE` requests pass through to the origin.',
        '**Data that must be current to the second**, such as stock levels at checkout. A short `s-maxage` of a few seconds can still help popular, slightly stale data such as a live score.',
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Measure the CDN’s **hit ratio**, as you would for any cache. A low hit ratio usually means a cache key that is too specific, TTLs that are too short, or responses the CDN is not allowed to store.',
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
