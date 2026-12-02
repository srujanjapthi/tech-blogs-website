import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ------------------------------------------------------------------ */
/* Build and deploy pipeline                                           */
/* ------------------------------------------------------------------ */

const author: DiagramNode = {
  id: 'author',
  label: 'Author',
  sublabel: 'writes data',
  kind: 'user',
  x: 90,
  y: 90,
  w: 130,
  info: 'A person writing a lesson. They write structured data (blocks, diagram nodes, steps), not HTML or animation code.',
};
const lessonFile: DiagramNode = {
  id: 'lessonFile',
  label: 'Lesson file',
  sublabel: 'typed TypeScript',
  kind: 'file',
  x: 270,
  y: 90,
  w: 150,
  info: 'One `.ts` file per lesson, exporting `defineLesson({ blocks, takeaways, explainIt })`. Its title and summary live in the module’s `index.ts` manifest.',
};
const checks: DiagramNode = {
  id: 'checks',
  label: 'Checks',
  sublabel: 'tsc + validator',
  kind: 'worker',
  x: 460,
  y: 90,
  w: 150,
  info: 'The TypeScript compiler checks every lesson against the content types. The tests behind `npm run validate` catch what types can’t: overlapping boxes, labels that don’t fit, broken links, sentences that run too long, and code samples that don’t compile.',
};
const viteBuild: DiagramNode = {
  id: 'viteBuild',
  label: 'Vite build',
  sublabel: 'hashed chunks',
  kind: 'function',
  x: 650,
  y: 90,
  w: 150,
  info: '`npm run build` type-checks, then Vite bundles the app into static files in `dist/`. Each lesson and lab becomes its own file, named with a hash of its contents.',
};
const staticHost: DiagramNode = {
  id: 'staticHost',
  label: 'Static host',
  sublabel: 'dist/ files',
  kind: 'storage',
  x: 650,
  y: 230,
  w: 150,
  info: 'Any host that serves files: the repository ships configuration for Vercel (`vercel.json`) and for hosts that read `_headers` and `_redirects` files. There is no application server.',
};
const cdn: DiagramNode = {
  id: 'cdn',
  label: 'CDN edge',
  sublabel: 'cached copies',
  kind: 'cdn',
  x: 460,
  y: 230,
  w: 150,
  info: 'A server near the learner that keeps copies of the static files. See [Content Delivery Networks](lesson:content-delivery-networks).',
};
const learner: DiagramNode = {
  id: 'learner',
  label: 'Browser',
  sublabel: 'the learner',
  kind: 'browser',
  x: 270,
  y: 230,
  w: 150,
  info: 'Your browser. It downloads the app once, then runs everything locally: routing, rendering, diagrams and labs.',
};

/* ------------------------------------------------------------------ */
/* Runtime: opening a lesson                                           */
/* ------------------------------------------------------------------ */

const app: DiagramNode = {
  id: 'app',
  label: 'React app',
  sublabel: 'router + engine',
  kind: 'browser',
  x: 150,
  y: 215,
  w: 150,
  info: 'The single-page app: React, React Router, the lesson renderer and the diagram engine. It turns lesson data into pages without asking any server.',
};
const httpCache: DiagramNode = {
  id: 'httpCache',
  label: 'HTTP cache',
  sublabel: 'hashed assets',
  kind: 'cache',
  x: 150,
  y: 110,
  w: 150,
  info: 'The browser’s own cache. Files under `/assets/` are marked `immutable` for a year, so on later visits they load from disk with no network request.',
};
const store: DiagramNode = {
  id: 'store',
  label: 'localStorage',
  sublabel: 'progress, theme',
  kind: 'database',
  x: 150,
  y: 320,
  w: 150,
  info: 'The browser’s own key-value storage for this site: the bookmarks in your bag. Progress lives under `bp:progress:v1` and the theme under `bp:theme`. A few small settings sit beside them, such as your code language and the section you were reading. None of it leaves this browser.',
};
const rtCdn: DiagramNode = { ...cdn, x: 470, y: 215 };
const rtHost: DiagramNode = { ...staticHost, x: 690, y: 215 };

/* ------------------------------------------------------------------ */
/* Future architecture (proposal)                                      */
/* ------------------------------------------------------------------ */

const fBrowser: DiagramNode = { ...learner, x: 80, y: 210, w: 130 };
const fCdn: DiagramNode = { ...cdn, x: 270, y: 90 };
const fHost: DiagramNode = { ...staticHost, x: 480, y: 90 };
const searchIndex: DiagramNode = {
  id: 'searchIndex',
  label: 'Search index',
  sublabel: 'built at deploy',
  kind: 'search',
  x: 690,
  y: 90,
  w: 150,
  hidden: true,
  info: 'Proposal: a full-text index generated during the build from every paragraph of every lesson. It’s just one more static file, fetched on the first search. No search server.',
};
const authProvider: DiagramNode = {
  id: 'authProvider',
  label: 'Auth provider',
  sublabel: 'sign-in (OIDC)',
  kind: 'auth',
  x: 270,
  y: 330,
  w: 160,
  hidden: true,
  info: 'Proposal: a hosted identity provider that handles sign-in, passwords or social login, and issues signed tokens. Building this yourself is costly and risky. See [Authentication and Authorization](lesson:authentication-and-authorization).',
};
const progressApi: DiagramNode = {
  id: 'progressApi',
  label: 'Progress API',
  sublabel: 'serverless',
  kind: 'function',
  x: 480,
  y: 250,
  w: 150,
  hidden: true,
  info: 'Proposal: a handful of serverless functions behind a rate limiter: read progress, merge progress, delete my data. They scale to zero when nobody is using them.',
};
const progressDb: DiagramNode = {
  id: 'progressDb',
  label: 'Progress DB',
  sublabel: 'one row per user',
  kind: 'database',
  x: 690,
  y: 250,
  w: 150,
  hidden: true,
  info: 'Proposal: a small managed database. Even 100,000 users who have completed every lesson add up to only a few hundred megabytes.',
};
const analytics: DiagramNode = {
  id: 'analytics',
  label: 'Analytics',
  sublabel: 'aggregate only',
  kind: 'monitor',
  x: 480,
  y: 370,
  w: 150,
  hidden: true,
  info: 'Proposal: daily counts such as lesson views and completions, stored without cookies, user ids or IP addresses.',
};

/* ------------------------------------------------------------------ */
/* Future flow: syncing progress (proposal)                            */
/* ------------------------------------------------------------------ */

const laptop: DiagramNode = { ...learner, id: 'laptop', label: 'Laptop', sublabel: 'browser', x: 85, y: 95, w: 140, info: 'Kabir’s laptop, with progress from before he created an account.' };
const phone: DiagramNode = { id: 'phone', label: 'Phone', sublabel: 'browser', kind: 'mobile', x: 85, y: 265, w: 140, info: 'Kabir’s phone, a week later.' };
const sAuth: DiagramNode = { ...authProvider, hidden: false, x: 330, y: 55 };
const sApi: DiagramNode = { ...progressApi, hidden: false, x: 420, y: 180 };
const sDb: DiagramNode = { ...progressDb, hidden: false, x: 660, y: 180 };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Kabir is on the metro home, reading on his phone. He finishes the previous lesson, taps **Next lesson**, reads half of this one and closes the tab at his station. That night he opens the same link on his laptop. The page loads in a blink, but the lesson he finished on the train has no tick in the sidebar.\n\nIs that a bug? No. It’s the design, and it’s the system we design last: Blueprint, the site you’re reading. Unlike the other projects, this one describes **real code**. Everything under "Architecture today" is how the site is actually built. Everything under "The growth path" is a proposal, and says so.\n\nThe projects before this needed GPU fleets and sync services because their requirements demanded them. This one’s best design has no servers at all. We’ll follow the steps of [A Framework for Any Design](lesson:system-design-framework) and watch the answer come out as "much less".',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A printed textbook and the bookmarks in your bag',
      text: 'Think of a printed textbook. Every student owns their own copy, so nobody queues at the library to read chapter 5. When the author fixes a mistake, the publisher prints a new edition. Each student keeps their bookmarks and notes in their own bag, not at the library. Kabir’s laptop and phone are two different bags.',
    },
    {
      kind: 'table',
      caption: 'How the textbook maps to the site.',
      columns: ['In the textbook', 'On the site'],
      rows: [
        ['The printed pages, the same for every student', 'Lessons, diagrams and labs: static files, identical for everyone'],
        ['Proofreading before the book goes to print', 'Type checks and validator tests before every build'],
        ['A new edition', 'A new build and deploy, with new file names'],
        ['Copies stocked in bookshops near each student', 'CDN edges that keep copies of the files near each learner'],
        ['Your copy on your own shelf', 'The browser’s HTTP cache: a return visit needs no download'],
        ['Bookmarks and notes in your own bag', 'Progress and settings in `localStorage`, in this browser only'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Single-page app (SPA)', meaning: 'A site that loads one HTML page, then draws every route with JavaScript in the browser instead of fetching a new HTML page per link.' },
        { term: 'Static hosting', meaning: 'Serving pre-built files exactly as they are. No code of ours runs per request.' },
        { term: 'Code splitting', meaning: 'Breaking the JavaScript into several files, so the browser downloads only what the current page needs.' },
        { term: 'Content hash', meaning: 'A short fingerprint of a file’s contents put into its name (`client-server-myyQR8Jg.js`). If the content changes, the name changes, so the old name can be cached forever (the versioned file names from [CDNs](lesson:content-delivery-networks)).' },
        { term: 'Content-Security-Policy (CSP)', meaning: 'A response header that tells the browser which sources of scripts, styles, images and connections a page may use.' },
      ],
    },

    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Functional requirements, as the site implements them today.',
      columns: ['Requirement', 'How it shows up'],
      rows: [
        ['Browse a curriculum', 'Four courses today (System Design, Low-Level Design, Docker, Kubernetes), each made of modules made of lessons. The sidebar shows a ring with the share of the course finished, a count per module, and a tick on each finished lesson.'],
        ['Step-through diagrams', 'Next and Back buttons (and arrow keys), a list of all steps, autoplay at an adjustable speed, a full-screen study mode, and components you can click for an explanation.'],
        ['Interactive labs', 'Small simulations, such as the load balancer, cache and rate limiter labs, that learners can push until they break.'],
        ['Code in more than one language', 'Low-Level Design shows Java with a TypeScript tab. Picking a tab switches every code block on the site, and the choice is remembered.'],
        ['Progress', 'Mark a lesson complete (moving to the next lesson also marks it). "Continue" goes back to the last lesson, and "Continue reading" to the section you were on.'],
        ['Reading comfort', 'The "On this page" outline shows how much of the lesson you’ve read and the minutes left. Light and dark themes, remembered per browser. Animations respect the "reduce motion" setting.'],
      ],
    },
    {
      kind: 'table',
      caption: 'Non-functional requirements.',
      columns: ['Quality', 'Target'],
      rows: [
        ['Fast', 'Quick first load, near-instant moves between lessons.'],
        ['Cheap', 'Close to zero cost at small scale; costs grow slowly with traffic.'],
        ['Secure', 'A very small attack surface; no way for content to inject scripts.'],
        ['Correct content', 'Nearly two hundred long lessons, written by several people, must not ship with broken diagrams, links or code.'],
        ['Easy to extend', 'Adding a lesson, a lab or a whole course shouldn’t need any change to the UI code.'],
      ],
    },
    {
      kind: 'think',
      question: 'Look at the requirements again. Is there any data that one learner creates and another learner needs to see?',
      answer: 'No. Authors write the lessons, and they’re identical for everyone. Progress belongs to one learner in one browser. Nothing is shared between users while the site runs, so there’s no need for a server that accepts writes, and no need for a shared database. That one observation is why the whole site can be static files: the same printed book for everyone, with each reader’s bookmarks in their own bag.',
    },

    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'In the other projects, this is where we counted servers. Here there are none to count. What costs money is **CDN bandwidth**: the bytes sent to browsers, like the paper in each printed copy. The sizes below come from a production build of the site as it is today, and they’ll drift as it grows. The traffic numbers are assumptions.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Bandwidth and requests for a static site (measured sizes, assumed traffic).',
      code: `Measured (gzip-compressed sizes)
  App shell: main JavaScript + CSS   ≈ 215 KB
  One lesson file                    ≈ 5-25 KB (about 11 KB typical)
  One lab file                       ≈ 4-8 KB, plus a ~6 KB shared lab kit

Assumptions
  Visits per month                   100,000
  First-time visitors                40% (they download the shell)
  Per visit                          5 lessons, 1 lab, ~12 requests

Bandwidth
  First visit:     215 + 5 x 11 + (6 + 6)  ≈ 282 KB, call it 280 KB
  Returning visit: shell and kit cached,
                   5 x 11 + 6              ≈ 61 KB, call it 60 KB
  Average:         0.4 x 280 + 0.6 x 60    = 148 KB, call it 150 KB
  100,000 visits x 150 KB                  ≈ 15 GB per month
  1,000,000 visits                         ≈ 150 GB per month

Requests
  100,000 x 12                             = 1.2M per month
  1.2M / 2.6M seconds in a month           ≈ 0.5 requests per second`,
    },
    {
      kind: 'text',
      text: 'A first-time visitor pays for the 215 KB shell once, about three quarters of their visit. A returning visitor already has the shell and lab kit on their shelf, so they fetch only lessons and a lab. Mix the two and the average visit is about 150 KB.',
    },
    {
      kind: 'list',
      items: [
        '**About 15 GB a month** (150 GB at ten times the traffic) is a small amount for a CDN. At this scale hosting is cheap, or covered by the free allowances many static hosts offer. We don’t quote vendor prices, because they change.',
        '**Half a request per second** needs no capacity planning at all. A traffic spike lands on the CDN, not on anything we run.',
        '**Caching does most of the work.** A returning visitor downloads about a fifth of what a new visitor does. (Simplified: a deploy that changes the main bundle makes every returning visitor download it once more.)',
      ],
    },

    { kind: 'heading', text: 'Architecture today' },
    {
      kind: 'text',
      text: 'The whole site in six lines. Notice there’s no line about a server.',
    },
    {
      kind: 'list',
      items: [
        '**A static single-page app** built with Vite, React 19, TypeScript in strict mode and React Router. Three runtime dependencies: `react`, `react-dom`, `react-router`. No backend, no database, no server-side rendering.',
        '**Content is typed data**: Track → Module → Lesson → blocks (`text`, `diagram`, `lab`, `code`, `think`…). A module’s `index.ts` holds lesson metadata; each lesson body is its own file, loaded on demand. A `code` block can carry `alternatives` in other languages, which is how Low-Level Design shows Java with a TypeScript tab.',
        '**A declarative diagram engine.** A diagram is nodes, edges, groups and an ordered list of steps that say what changes. The engine works out the scene for any step by replaying `show`/`hide` from the start, so jumping to step 7 or going Back needs no undo logic. Diagrams are plain SVG, animated with `requestAnimationFrame` (a browser API that calls your code once before each screen repaint).',
        '**Labs are models plus views.** The pattern for every lab is a pure TypeScript simulation, unit-tested and seeded for repeatable randomness, with a thin React view built from a shared kit. Labs load lazily through a registry.',
        '**Progress and settings live in the browser.** `localStorage` holds which lessons are complete and the last one visited, validated on every read. Small settings sit beside them: theme, code language, diagram speed, sidebar width, and the section you were reading in each lesson.',
        '**Served as static files from a CDN**, with [security headers](lesson:web-security-essentials) and long-lived caching for hashed assets.',
      ],
    },
    {
      kind: 'text',
      text: 'The sidebar ring and the "42% read · 3 min left" line in the outline look like they need a server. They don’t. The ring counts completed keys in `localStorage` against the course manifest. The reading line comes from the scroll position and is never stored. **When the data is in the reader’s bag, the reader’s browser does the counting.**',
    },

    { kind: 'heading', text: 'Key flow: from a lesson file to your screen' },
    {
      kind: 'text',
      text: 'Most of the "system" here runs before anyone visits. It’s the printing press: checks and a build that turn lesson data into small static files. Let’s follow one lesson from an author’s editor to a CDN edge near you.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Write, check, build, deploy',
        width: 800,
        height: 300,
        nodes: [author, lessonFile, checks, viteBuild, staticHost, cdn, learner],
        edges: [
          { id: 'b-a-l', from: 'author', to: 'lessonFile' },
          { id: 'b-l-c', from: 'lessonFile', to: 'checks' },
          { id: 'b-c-v', from: 'checks', to: 'viteBuild' },
          { id: 'b-v-h', from: 'viteBuild', to: 'staticHost' },
          { id: 'b-h-c', from: 'staticHost', to: 'cdn' },
          { id: 'b-c-b', from: 'cdn', to: 'learner' },
        ],
        steps: [
          {
            title: 'An author writes data',
            caption: 'An author writes a lesson as a TypeScript object: blocks of text, tables, questions, code and diagrams. A diagram is nodes, edges and steps. The author never writes HTML or animation code. The app draws everything from this data.',
            focus: ['author', 'lessonFile'],
            activeEdges: ['b-a-l'],
            packets: [{ path: ['author', 'lessonFile'], label: 'defineLesson', tone: 'data' }],
            inspect: [{ label: 'client-server.ts (abridged)', content: "export default defineLesson({\n  blocks: [\n    { kind: 'heading', text: 'One request, start to finish' },\n    { kind: 'diagram', diagram: {\n        width: 800, height: 300,\n        nodes: [browser, server, db],\n        steps: [ /* one interaction per step */ ] } },\n  ],\n  takeaways: [ /* 3-6 sentences */ ],\n});" }],
          },
          {
            title: 'TypeScript checks the shape',
            caption: 'The compiler is the first proofreader. The content types (`Block`, `DiagramSpec`, `LabId`…) make whole classes of mistakes impossible to ship: an unknown block kind, a misspelled callout tone, or a lab id that isn’t registered fails type checking.',
            focus: ['lessonFile', 'checks'],
            activeEdges: ['b-l-c'],
            packets: [{ path: ['lessonFile', 'checks'], label: 'tsc --noEmit' }],
            inspect: [{ label: 'A type error (abridged)', content: "{ kind: 'callout', tone: 'info', text: '...' }\n\nerror TS2322: Type '\"info\"' is not assignable\n  to type 'CalloutTone'." }],
          },
          {
            title: 'The validator checks the rest',
            caption: 'Types can’t see geometry or meaning. The validator tests load every lesson and check boxes that overlap or leave the canvas, labels too wide for their box, oversized captions, unbalanced formatting and links to lessons that don’t exist. Other tests flag long sentences and compile every code sample.',
            focus: ['checks'],
            nodeState: { checks: { tone: 'warn', badge: '1 issue' } },
            inspect: [{ label: 'npm run validate (one failure)', content: 'foundations › client-server block 5 (diagram):\n  node "server" label "Application server" is too\n  long for width 140 (widen with w or shorten)' }],
          },
          {
            title: 'The author fixes it',
            caption: 'The author shortens the label and runs the checks again. This time everything passes. The broken box never reached a learner: it was caught while the lesson was still just data.',
            focus: ['author', 'lessonFile', 'checks'],
            activeEdges: ['b-a-l', 'b-l-c'],
            packets: [
              { path: ['author', 'lessonFile'], label: 'shorter label', tone: 'data' },
              { path: ['lessonFile', 'checks'], label: 're-run checks', delay: 1 },
            ],
            nodeState: { checks: { tone: 'ok', badge: 'all pass' } },
            inspect: [{ label: 'The fix', content: "-  label: 'Application server',\n+  label: 'App server'," }],
          },
          {
            title: 'Vite builds static files',
            caption: 'With the checks green, `npm run build` type-checks and bundles. Each lesson body and each lab is loaded with a dynamic import: an `import()` call that runs only when needed. The bundler turns each one into its own small file, and every file name carries a hash of its contents.',
            focus: ['checks', 'viteBuild'],
            activeEdges: ['b-c-v'],
            packets: [{ path: ['checks', 'viteBuild'], label: 'vite build' }],
            nodeState: { checks: { tone: 'ok', badge: 'all pass' } },
            inspect: [{ label: 'dist/ (abridged)', content: 'index.html                          1.2 kB\nassets/index-et8-1g3Y.js          646.3 kB  gzip 196 kB\nassets/index-SxNbx1LP.css          95.1 kB  gzip 18 kB\nassets/client-server-myyQR8Jg.js   14.0 kB  gzip 5.2 kB\nassets/CacheLab-UBxEHtLy.js        11.1 kB  gzip 4.4 kB\n...one file per lesson and per lab' }],
          },
          {
            title: 'Deploy the files',
            caption: 'The new edition goes out. The `dist/` folder is uploaded to a static host with two kinds of rules: every path serves `index.html` (the app does the routing), and files under `/assets/` may be cached for a year.',
            focus: ['viteBuild', 'staticHost'],
            activeEdges: ['b-v-h'],
            packets: [{ path: ['viteBuild', 'staticHost'], label: 'upload dist/', tone: 'data' }],
            inspect: [{ label: 'public/_headers (excerpt)', content: '/assets/*\n  Cache-Control: public, max-age=31536000, immutable' }, { label: 'public/_redirects', content: '/*  /index.html  200' }],
          },
          {
            title: 'Edges copy files on demand',
            caption: 'The first request for a file in a region makes the CDN edge fetch it from the host and keep a copy, like a bookshop ordering its first copy of a new edition. Every later request in that region is served from the edge.',
            focus: ['staticHost', 'cdn'],
            activeEdges: ['b-h-c'],
            packets: [{ path: ['staticHost', 'cdn'], label: 'cache fill', tone: 'data' }],
          },
          {
            title: 'Learners download from nearby',
            caption: 'Learners get the files from the nearest edge. No code of ours runs per request, so there’s nothing to scale, patch or keep alive.',
            focus: ['cdn', 'learner'],
            activeEdges: ['b-c-b'],
            packets: [{ path: ['cdn', 'learner'], label: 'static files', tone: 'response' }],
            nodeState: { learner: { tone: 'ok', note: 'everything else runs here' } },
          },
        ],
      },
    },

    { kind: 'heading', text: 'Key flow: opening a lesson' },
    {
      kind: 'text',
      text: 'That was the printing. Now the reading. Kabir opens `/learn/system-design/client-server` for the first time, reads it, marks it complete, and comes back a week later. Watch how little travels over the network the second time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'First visit, then a return visit',
        width: 800,
        height: 400,
        nodes: [app, httpCache, store, rtCdn, rtHost],
        edges: [
          { id: 'r-a-c', from: 'app', to: 'cdn' },
          { id: 'r-c-h', from: 'cdn', to: 'staticHost' },
          { id: 'r-a-hc', from: 'app', to: 'httpCache' },
          { id: 'r-a-s', from: 'app', to: 'store' },
        ],
        groups: [{ id: 'browserGroup', label: 'Your browser', x: 20, y: 45, w: 270, h: 335 }],
        steps: [
          {
            title: 'Request the page',
            caption: 'Kabir’s browser asks the CDN for the lesson URL. There’s no file at that path, and there doesn’t need to be.',
            focus: ['app', 'cdn'],
            activeEdges: ['r-a-c'],
            packets: [{ path: ['app', 'cdn'], label: 'GET /learn/…' }],
            inspect: [{ label: 'HTTP request', content: 'GET /learn/system-design/client-server HTTP/2\nHost: blueprint.example\nAccept: text/html' }],
          },
          {
            title: 'Every path gets index.html',
            caption: 'A rewrite rule serves the same small `index.html` for every route, with status 200. The security headers come with it, including the Content-Security-Policy.',
            focus: ['cdn', 'app'],
            activeEdges: ['r-a-c'],
            packets: [{ path: ['cdn', 'app'], label: 'index.html', tone: 'response' }],
            inspect: [{ label: 'Response (abridged)', content: "HTTP/2 200\ncontent-type: text/html; charset=utf-8\ncache-control: no-cache\ncontent-security-policy: default-src 'self';\n  script-src 'self'; ... frame-ancestors 'none'\nx-content-type-options: nosniff\nstrict-transport-security: max-age=63072000;\n  includeSubDomains; preload" }],
          },
          {
            title: 'Fetch the app shell',
            caption: 'The HTML is almost empty: a root element, a few meta tags, an icon link and references to three files. The theme script is a separate file because the CSP forbids inline scripts. The main bundle and stylesheet have hashed names.',
            focus: ['app', 'cdn'],
            activeEdges: ['r-a-c'],
            packets: [
              { path: ['app', 'cdn'], label: '3 files' },
              { path: ['cdn', 'app'], label: '≈215 KB gzip', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'index.html (built)', content: '<script src="/theme-init.js"></script>\n<script type="module" crossorigin\n        src="/assets/index-et8-1g3Y.js"></script>\n<link rel="stylesheet" crossorigin\n      href="/assets/index-SxNbx1LP.css">\n...\n<div id="root"></div>' }],
          },
          {
            title: 'Keep the hashed files for a year',
            caption: 'A file under `/assets/` gets a new name whenever its content changes, so it’s sent as `immutable` with a one-year lifetime. The browser shelves its copy and won’t even ask for it again.',
            focus: ['app', 'httpCache'],
            activeEdges: ['r-a-hc'],
            packets: [{ path: ['app', 'httpCache'], label: 'store 1 year', tone: 'data' }],
            inspect: [{ label: 'Response header', content: 'cache-control: public, max-age=31536000, immutable' }],
          },
          {
            title: 'Route, then load just this lesson',
            caption: 'React Router matches `/learn/:trackId/:slug`. The lesson’s metadata is in the main bundle, but its body isn’t. The page calls `lesson.load()`, a dynamic import, which requests one small file.',
            focus: ['app', 'cdn'],
            activeEdges: ['r-a-c'],
            packets: [{ path: ['app', 'cdn'], label: 'lesson chunk' }],
            nodeState: { app: { tone: 'busy', badge: 'loading lesson' } },
            inspect: [{ label: 'Routing', content: "URL     /learn/system-design/client-server\nroute   /learn/:trackId/:slug\ntrack   'system-design'   (manifest: in main bundle)\nlesson  'client-server'   (title, summary, minutes)\nbody    lesson.load() -> import('./client-server')\n        GET /assets/client-server-myyQR8Jg.js" }],
          },
          {
            title: 'A cache miss at the edge',
            caption: 'Suppose nobody near Kabir has opened this lesson since the last deploy. The edge fetches it from the static host once and keeps a copy for everyone after him.',
            focus: ['cdn', 'staticHost'],
            activeEdges: ['r-c-h'],
            packets: [
              { path: ['cdn', 'staticHost'], label: 'miss' },
              { path: ['staticHost', 'cdn'], label: '5.2 KB', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The lesson renders',
            caption: 'The chunk arrives and the page renders the blocks. Diagrams are drawn as SVG from their data. Nothing else is downloaded unless Kabir opens a lab, which loads its own chunk the same way.',
            focus: ['cdn', 'app'],
            activeEdges: ['r-a-c'],
            packets: [{ path: ['cdn', 'app'], label: 'lesson body', tone: 'response' }],
            nodeState: { app: { tone: 'ok', badge: 'rendered' } },
          },
          {
            title: 'Remember the visit',
            caption: 'The page records this lesson as the last visited, so the course page can offer "Continue". The value goes into `localStorage`, the bag, and is never sent anywhere.',
            focus: ['app', 'store'],
            activeEdges: ['r-a-s'],
            packets: [{ path: ['app', 'store'], label: 'lastVisited', tone: 'data' }],
            inspect: [{ label: 'localStorage', content: 'bp:progress:v1 = {\n  "completed": ["system-design/what-is-system-design"],\n  "lastVisited": "system-design/client-server"\n}' }],
          },
          {
            title: 'Mark it complete',
            caption: 'Clicking **Mark as complete** (or **Next lesson**) adds the lesson key to `completed`. Other open tabs hear the browser’s `storage` event and update their sidebar ring and ticks too.',
            focus: ['app', 'store'],
            activeEdges: ['r-a-s'],
            packets: [{ path: ['app', 'store'], label: 'completed +1', tone: 'data' }],
            nodeState: { store: { tone: 'ok', badge: '2 complete' } },
            inspect: [{ label: 'localStorage', content: 'bp:progress:v1 = {\n  "completed": ["system-design/what-is-system-design",\n                "system-design/client-server"],\n  "lastVisited": "system-design/client-server"\n}' }],
          },
          {
            title: 'A week later',
            caption: 'Kabir returns. The browser revalidates `index.html` (it’s marked `no-cache`, see [CDNs](lesson:content-delivery-networks)). If no deploy changed them, the main bundle, stylesheet and lesson come straight from the HTTP cache with no request at all. The page is ready almost at once.',
            focus: ['app', 'httpCache', 'cdn'],
            activeEdges: ['r-a-c', 'r-a-hc'],
            packets: [
              { path: ['app', 'cdn'], label: 'index.html' },
              { path: ['cdn', 'app'], label: '304 Not Modified', tone: 'response', delay: 1 },
              { path: ['httpCache', 'app'], label: 'from disk', tone: 'data' },
            ],
            inspect: [{ label: 'Network panel', content: 'GET /learn/system-design/client-server   304 if unchanged\n/assets/index-et8-1g3Y.js           (disk cache)\n/assets/index-SxNbx1LP.css          (disk cache)\n/assets/client-server-myyQR8Jg.js   (disk cache)' }],
          },
          {
            title: 'The ticks are still there',
            caption: 'The page reads progress from `localStorage` and checks its shape before trusting it. Both ticks are back, because this is the same browser. A different browser, like Kabir’s laptop at the start of this lesson, has its own bag, and it’s empty.',
            focus: ['app', 'store'],
            activeEdges: ['r-a-s'],
            packets: [{ path: ['store', 'app'], label: '2 completed', tone: 'data' }],
            nodeState: { store: { tone: 'ok', badge: '2 complete' }, app: { tone: 'ok', badge: 'ticks shown' } },
            inspect: [{ label: 'Read and validated', content: 'bp:progress:v1\n  completed: 2 keys, each matches the key format\n  entries: 2 of at most 2,000\n  → trusted; sidebar ring and ticks drawn' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The one file that must not be cached for long',
      text: '`index.html` is the table of contents that points at the current edition. It keeps the same name on every deploy. If browsers kept an old copy, they’d keep loading an old version of the site. So the repository serves it with `Cache-Control: no-cache`, which means "revalidate every time". `public/_headers` sets this for `/index.html` and `/theme-init.js` (the other script without a hash in its name), and `vercel.json` sets it for every path outside `/assets/`.\n\nAlso keep the previous deploy’s assets around for a while. A learner with an old tab open will still ask for old lesson chunks. If one is missing, the app shows "This lesson couldn’t load" instead of crashing. **Hashed files can live forever; the one file without a hash must never go stale.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'What the documentation says',
      text: 'MDN’s [Cache-Control reference](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control) says `immutable` means the response "will not be updated while it’s fresh", and `no-cache` means it "must be validated with the origin server before each reuse". Vite’s [production build guide](https://vite.dev/guide/build) warns that after a deploy, an old open tab may try to load a chunk that has been deleted.',
    },

    { kind: 'heading', text: 'Security, even without a backend' },
    {
      kind: 'text',
      text: 'No servers means no database to breach and no server to break into. That removes most of the attack surface, but the browser side still matters.\n\nLesson text supports a small inline syntax (`**bold**`, links and so on). The formatter in `src/lib/inline.tsx` turns it **directly into React elements**, never into HTML strings, and there’s no `dangerouslySetInnerHTML` anywhere. External links must be `https://` and open with `rel="noopener noreferrer"`. Anything else, such as `javascript:`, renders as plain text.\n\nThe bag needs checking too. Anyone can edit their own `localStorage`, so values read from it are checked against the expected shape (key format, at most 2,000 entries). If they fail, the site falls back to an empty default instead of trusting them.',
    },
    {
      kind: 'table',
      caption: 'The response headers, from `vercel.json` and `public/_headers`.',
      columns: ['Header', 'What it does here'],
      rows: [
        ['`Content-Security-Policy`', '`script-src \'self\'`: only scripts from this site; no inline scripts, no third-party scripts. `connect-src \'self\'`: the page cannot send data to any other origin. `frame-ancestors \'none\'`: no other site can embed it in a frame (prevents clickjacking: tricking a learner into clicking this site inside an invisible frame). `object-src \'none\'`, `base-uri \'self\'`, `form-action \'none\'` close smaller gaps. `style-src \'self\'`: no inline `<style>` blocks or `style` attributes in the HTML either. Animation still works: diagrams move packets by updating SVG attributes, and the few `style` values React sets (the course progress ring, some labs) are applied through the DOM, which the policy allows.'],
        ['`X-Content-Type-Options: nosniff`', 'The browser must trust the declared content type and never guess, so a file cannot be reinterpreted as a script.'],
        ['`Referrer-Policy: strict-origin-when-cross-origin`', 'Other sites see only the origin, not the full URL, when a learner follows an external link.'],
        ['`Permissions-Policy`', 'Turns off camera, microphone, geolocation, payment, USB and `interest-cohort` for this site.'],
        ['`Cross-Origin-Opener-Policy: same-origin`', 'Pages from other origins that open this site, or that it opens, cannot keep a reference to its window.'],
        ['`Strict-Transport-Security`', 'HSTS ([HTTPS and TLS](lesson:https-and-tls)): browsers must use HTTPS for two years (`max-age=63072000`), including subdomains.'],
      ],
    },
    {
      kind: 'think',
      question: 'Nobody can post anything on this site. Why bother with a strict Content-Security-Policy?',
      answer: 'Defense in depth. The CSP limits the damage if something else goes wrong: a compromised dependency, a future feature that renders user input, or a formatting bug. With `script-src \'self\'` and `connect-src \'self\'`, an injected script can’t load more code from elsewhere or send stolen data to another server. It also forces good habits, such as keeping the theme script in an external file. The cost is that every new external service (analytics, an API on another domain) must be added to the policy on purpose. That’s exactly the kind of decision you want someone to make deliberately.',
    },

    { kind: 'heading', text: 'Deep dive: why content as data' },
    {
      kind: 'list',
      items: [
        '**One renderer, consistent pages.** Every lesson looks and behaves the same, because one set of components renders every block.',
        '**Machine-checkable.** Data can be checked in ways prose and markup can’t: geometry, label widths, link targets, step limits. The validator runs over every lesson in seconds.',
        '**Searchable without a server.** Each lesson’s terms and section headings are extracted ahead of time into a generated file (`npm run gen:search`), so the search box can match them and jump straight to a section. A test fails if that file falls behind the lessons.',
        '**Lazy by construction.** Metadata stays in the manifest; bodies are dynamic imports. Each new lesson adds only its metadata and search entry to the main bundle.',
        '**Extensible.** A new course is a new `Track` added to one registry; routing, navigation, progress and validation pick it up automatically.',
        '**The cost:** authors must be comfortable editing TypeScript, and every new kind of content (a video, say) needs a new block type and renderer, not just new text.',
      ],
    },

    { kind: 'heading', text: 'The growth path (proposals)' },
    {
      kind: 'text',
      text: 'None of this section exists today. Each item is a requirement the site might gain, and the smallest change that meets it. The rule: **keep the lessons static**, and add a backend only for features that truly need shared, server-side state.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Adding features without losing the static core (proposal)',
        width: 800,
        height: 420,
        nodes: [fBrowser, fCdn, fHost, searchIndex, authProvider, progressApi, progressDb, analytics],
        edges: [
          { id: 'f-b-c', from: 'learner', to: 'cdn' },
          { id: 'f-c-h', from: 'cdn', to: 'staticHost' },
          { id: 'f-h-s', from: 'staticHost', to: 'searchIndex', dashed: true, hidden: true },
          { id: 'f-b-a', from: 'learner', to: 'authProvider', hidden: true },
          { id: 'f-b-api', from: 'learner', to: 'progressApi', hidden: true },
          { id: 'f-api-db', from: 'progressApi', to: 'progressDb', hidden: true },
          { id: 'f-api-a', from: 'progressApi', to: 'authProvider', dashed: true, hidden: true },
          { id: 'f-api-an', from: 'progressApi', to: 'analytics', hidden: true },
        ],
        steps: [
          {
            title: 'Today',
            caption: 'Today: browser, CDN, static files. Each piece below arrives only when a requirement asks for it.',
            focus: ['learner', 'cdn', 'staticHost'],
            activeEdges: ['f-b-c', 'f-c-h'],
          },
          {
            title: 'Search, still without a server',
            caption: 'Today’s search matches titles, summaries, module names, terms and section headings, all shipped in the main bundle. Searching every paragraph would make that bundle far too big. Instead, generate a full-text index at build time and publish it as one more static file, downloaded on the first search.',
            show: ['searchIndex', 'f-h-s'],
            focus: ['staticHost', 'searchIndex'],
            activeEdges: ['f-h-s'],
          },
          {
            title: 'Accounts through a provider',
            caption: 'To carry Kabir’s bookmarks between his two bags, the site must first know it’s the same Kabir. A hosted identity provider handles sign-in using [OpenID Connect](lesson:access-and-refresh-tokens) and issues signed tokens, so the site never stores a password.',
            show: ['authProvider', 'f-b-a'],
            focus: ['learner', 'authProvider'],
            activeEdges: ['f-b-a'],
          },
          {
            title: 'A small API and database',
            caption: 'A few [serverless functions](lesson:containers-and-orchestration) read and merge progress, and delete it on request. They run only when a request arrives, as in the [deployment platform](lesson:design-deployment-platform). They check tokens with the provider’s public keys, apply per-user rate limits, and store one small row per user.',
            show: ['progressApi', 'progressDb', 'f-b-api', 'f-api-db', 'f-api-a'],
            focus: ['learner', 'progressApi', 'progressDb', 'authProvider'],
            activeEdges: ['f-b-api', 'f-api-db', 'f-api-a'],
          },
          {
            title: 'Privacy-friendly analytics',
            caption: 'To learn which lessons confuse people, count events (lesson opened, completed, lab used) through the same API into daily aggregates. No cookies, no user ids, no IP addresses stored, no third-party script.',
            show: ['analytics', 'f-api-an'],
            focus: ['progressApi', 'analytics'],
            activeEdges: ['f-api-an'],
          },
          {
            title: 'The static core is unchanged',
            caption: 'Lessons, diagrams and labs are still static files from the CDN. If the API is down, the site still works, and progress simply stays in the bag until it comes back. The backend is optional by design.',
            focus: ['learner', 'cdn', 'staticHost', 'searchIndex'],
            activeEdges: ['f-b-c', 'f-c-h'],
            nodeState: { progressApi: { tone: 'warn', badge: 'optional' } },
          },
        ],
      },
    },

    { kind: 'heading', text: 'Proposal: syncing progress across devices' },
    {
      kind: 'text',
      text: 'Now the fix for Kabir’s missing tick. Progress is a set of completed lesson keys plus one "last visited" key. Merge two copies of a set by taking their **union** (everything in either), in any order, any number of times, and the result is the same. So sync is simple, as long as completing is the only operation (see the question after the diagram).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Laptop, then phone (proposal)',
        width: 800,
        height: 340,
        nodes: [laptop, phone, sAuth, sApi, sDb],
        edges: [
          { id: 'p-l-a', from: 'laptop', to: 'authProvider' },
          { id: 'p-l-api', from: 'laptop', to: 'progressApi' },
          { id: 'p-p-api', from: 'phone', to: 'progressApi' },
          { id: 'p-p-a', from: 'phone', to: 'authProvider' },
          { id: 'p-api-db', from: 'progressApi', to: 'progressDb' },
        ],
        steps: [
          {
            title: 'Sign in',
            caption: 'Kabir signs in on the laptop. The site uses the OAuth 2.0 authorization code flow with **PKCE** (Proof Key for Code Exchange). A browser app can’t keep a secret. So for each sign-in it makes up a random one and sends only its SHA-256 hash. Later it shows the original when it swaps the code for a short-lived access token.',
            focus: ['laptop', 'authProvider'],
            activeEdges: ['p-l-a'],
            packets: [
              { path: ['laptop', 'authProvider'], label: 'authorize' },
              { path: ['authProvider', 'laptop'], label: 'code → token', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Authorization request', content: 'GET https://auth.example/authorize\n  ?response_type=code\n  &client_id=blueprint-web\n  &redirect_uri=https://blueprint.example/callback\n  &scope=openid%20email\n  &code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM\n  &code_challenge_method=S256\n  &state=af0ifjsldkj' }],
          },
          {
            title: 'Send local progress to merge',
            caption: 'The laptop already has progress from before the account existed. It sends its whole local state. The server merges instead of overwriting, so nothing is lost.',
            focus: ['laptop', 'progressApi'],
            activeEdges: ['p-l-api'],
            packets: [{ path: ['laptop', 'progressApi'], label: 'POST merge' }],
            inspect: [{ label: 'HTTP request', content: 'POST /api/progress/merge HTTP/1.1\nAuthorization: Bearer eyJhbGciOiJSUzI1NiIs...\nContent-Type: application/json\n\n{ "completed": ["system-design/what-is-system-design",\n                "system-design/client-server"],\n  "lastVisited": "system-design/client-server" }' }],
          },
          {
            title: 'Verify, limit, validate',
            caption: 'The function checks the token’s signature with the provider’s public keys ([tokens](lesson:access-and-refresh-tokens)). It also checks the expiry and the audience, which names the app the token was issued for. It applies a per-user rate limit, then validates the body with the same rules the browser uses: key format and at most 2,000 entries.',
            focus: ['progressApi'],
            nodeState: { progressApi: { tone: 'busy', badge: 'checking' } },
            inspect: [{ label: 'Checks', content: 'token signature (provider keys)   ok\nexpiry, audience, issuer          ok   sub = usr_8c1\nrate limit usr_8c1: 3 of 60/min   ok\nbody: 2 keys match ^[a-z0-9-]+/[a-z0-9-]+$   ok' }],
          },
          {
            title: 'Merge in the database',
            caption: 'An upsert (insert the row, or update it if it already exists) stores the union of what the server had and what the laptop sent. Merging inside one statement means two devices merging at the same moment cannot overwrite each other.',
            focus: ['progressApi', 'progressDb'],
            activeEdges: ['p-api-db'],
            packets: [{ path: ['progressApi', 'progressDb'], label: 'upsert union', tone: 'data' }],
            inspect: [{ label: 'SQL (PostgreSQL)', content: "INSERT INTO progress (user_id, completed, updated_at)\nVALUES ('usr_8c1', $1, now())\nON CONFLICT (user_id) DO UPDATE\nSET completed = ARRAY(\n      SELECT DISTINCT unnest(\n        progress.completed || EXCLUDED.completed)),\n    updated_at = now()\nRETURNING completed;" }],
          },
          {
            title: 'The laptop stores the merged set',
            caption: 'The API returns the merged progress, and the laptop writes it to `localStorage`. Local storage is still what the page reads; the server is a copy for other devices.',
            focus: ['progressApi', 'laptop'],
            activeEdges: ['p-l-api'],
            packets: [{ path: ['progressApi', 'laptop'], label: 'merged set', tone: 'response' }],
            nodeState: { laptop: { tone: 'ok', badge: 'synced' } },
          },
          {
            title: 'A week later, on the phone',
            caption: 'Kabir signs in on his phone with the same PKCE flow. The token names the same account, `usr_8c1`, so the phone and the laptop now share one row on the server.',
            focus: ['phone', 'authProvider'],
            activeEdges: ['p-p-a'],
            packets: [
              { path: ['phone', 'authProvider'], label: 'authorize' },
              { path: ['authProvider', 'phone'], label: 'code → token', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The phone gets every tick',
            caption: 'The phone sends its own progress (empty here). The API checks the token, merges by union as before and returns everything from the laptop. Both devices now show the same ticks, which is the fix for Kabir’s missing tick.',
            focus: ['phone', 'progressApi', 'progressDb'],
            activeEdges: ['p-p-api', 'p-api-db'],
            packets: [
              { path: ['phone', 'progressApi'], label: 'POST merge' },
              { path: ['progressApi', 'progressDb'], label: 'upsert union', tone: 'data', delay: 1 },
              { path: ['progressApi', 'phone'], label: '2 completed', tone: 'response', delay: 2 },
            ],
            nodeState: { phone: { tone: 'ok', badge: 'synced', note: 'same progress as laptop' } },
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Where PKCE comes from',
      text: 'PKCE is defined in [RFC 7636](https://www.rfc-editor.org/rfc/rfc7636), published in September 2015. It protects apps that can’t hold a secret: someone who steals the one-time code from the redirect still can’t use it without the original random value.',
    },
    {
      kind: 'think',
      question: 'The site lets learners un-mark a lesson (click **Completed** again, or **Mark as not done**). With union merging, what goes wrong, and how would you fix it?',
      answer: 'Kabir un-marks a lesson on his phone. The key is removed locally, but the next merge unions it back in from the server, and the tick reappears. A set merged by union can only grow. The fix is to store each key with a state and a timestamp (`{ key, completed: false, updated_at }`) and merge by keeping the newer entry per key. That’s a last-writer-wins set, a simple CRDT (see [Real-Time Collaboration: OT and CRDTs](lesson:real-time-collaboration-crdts)). Device clocks can be wrong, so use server-assigned times, or accept that a rare clash resolves arbitrarily. For lesson progress that’s fine (see [Time, Clocks and Ordering](lesson:time-clocks-and-ordering)).',
    },
    {
      kind: 'list',
      items: [
        '**Privacy.** Store the minimum: an opaque user id, the email the provider returns, progress keys. Offer export and delete. Say plainly what’s stored.',
        '**CSP changes deliberately.** An API on another origin must be added to `connect-src`, and the provider to whatever sign-in needs. Serving the API from the same origin (for example under `/api`) keeps the policy unchanged.',
        '**Rate limits and abuse.** Per-user and per-IP limits on the API (see [Rate Limiting](lesson:rate-limiting)); payload size limits; the validation rules above.',
        '**Search details.** A full-text index belongs in its own file, loaded on the first search, so readers who never search never pay for it.',
        '**More courses.** A new track is data plus one registry entry. The shared cost is a slightly larger manifest and search list in the main bundle; lesson bodies stay lazy.',
        '**Search engines.** Every page is rendered in the browser, so the initial HTML is an empty `<div id="root">`. Pre-rendering each lesson to static HTML at build time would help search engines and link previews without adding a server.',
        '**Costs near zero.** Static files stay on the CDN; serverless functions and a small managed database cost little at low traffic and grow with use. The expensive mistake would be running always-on servers for a site that mostly hands out files.',
      ],
    },

    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'table',
      columns: ['Bottleneck', 'Effect', 'Optimization'],
      rows: [
        ['One main bundle (React, router, engine, manifests, search list)', 'Any deploy changes its hash, so returning visitors download about 196 KB of JavaScript again.', 'Split rarely changing third-party code into its own chunk so it stays cached across deploys (proposal).'],
        ['Lesson loads on click', 'A short wait when jumping to a lesson that hasn’t been fetched yet, on a slow network.', 'Already in place: the next lesson’s chunk is prefetched when the browser is idle, and lesson links are prefetched on hover or focus.'],
        ['Unknown URLs return 200', 'The SPA rewrite serves `index.html` for any path, so a missing page is a "soft 404" with a success status.', 'The app shows a Not Found page; pre-rendering known routes would allow real 404 responses.'],
        ['Client-side rendering only', 'Crawlers and link previews see an empty page until JavaScript runs.', 'Pre-render lessons at build time (proposal).'],
        ['Progress tied to one browser', 'Clearing site data or switching devices loses progress.', 'Optional accounts with merge-based sync (proposal above).'],
      ],
    },

    { kind: 'heading', text: 'Trade-offs of being static-first' },
    {
      kind: 'table',
      columns: ['Aspect', 'Static-first (today)', 'With a backend'],
      rows: [
        ['Cost', 'CDN bandwidth only; near zero at small scale.', 'Plus compute, database and their operation.'],
        ['Reliability', 'Only the CDN must be up; no servers to fail.', 'More moving parts; needs monitoring and on-call.'],
        ['Security', 'Tiny attack surface: no database, no server code.', 'Auth, data protection and API abuse to handle.'],
        ['Speed', 'Files from the nearest edge; repeat visits from cache.', 'Same for content; API calls add round trips.'],
        ['Progress', 'One browser only, lost if site data is cleared.', 'Follows the learner across devices.'],
        ['Content updates', 'Every change needs a build and deploy.', 'Could be edited live, but loses the build-time validation.'],
        ['Search engines', 'Client-rendered pages need pre-rendering to be crawled well.', 'Server rendering is possible, at the cost of servers.'],
      ],
    },
    {
      kind: 'text',
      text: 'One row in the middle column is what Kabir noticed on his laptop: progress. That’s why the growth path starts there. **Add a server for the one thing that needs it, and keep printing the book.**',
    },
  ],
  takeaways: [
    'Fit the architecture to the requirements. When no learner needs another learner’s data, the whole site can be static files on a CDN: one printed book, each reader’s bookmarks in their own bag.',
    'Content is typed data (Track → Module → Lesson → blocks), checked by TypeScript and automated tests, and rendered by one engine. That’s what made adding three more courses a data change.',
    'Lesson bodies and labs are code-split and lazy-loaded. Hashed file names allow one-year immutable caching, while `index.html` must stay fresh.',
    'Progress, settings and reading position live in `localStorage`. The course ring and the reading percentage are computed in the browser, with no server.',
    'Security without a backend still matters: no HTML injection, https-only links, validated `localStorage`, and a strict CSP plus other headers.',
    'Grow by adding only what needs a server: a hosted auth provider and a small serverless progress API with merge-based sync. A full-text search index and aggregate analytics can stay small too.',
  ],
  references: [
    {
      title: 'Cache-Control header',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control',
      source: 'MDN Web Docs',
      note: 'Every directive this site relies on (immutable, no-cache, max-age), with examples. Beginner.',
    },
    {
      title: 'Content Security Policy (CSP)',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP',
      source: 'MDN Web Docs',
      note: 'What each CSP directive restricts and how it defends against cross-site scripting. Intermediate.',
    },
    {
      title: 'Building for Production',
      url: 'https://vite.dev/guide/build',
      source: 'Vite',
      note: 'How the build tool used here produces hashed, code-split files, and what happens to old chunks after a deploy. Intermediate.',
    },
    {
      title: 'Proof Key for Code Exchange by OAuth Public Clients',
      url: 'https://www.rfc-editor.org/rfc/rfc7636',
      source: 'IETF',
      note: 'The PKCE specification behind the proposed sign-in flow. Reference level.',
    },
  ],
  explainIt:
    'Blueprint is a static single-page app built with Vite, React and TypeScript, with no backend, because no data is shared between learners while the site runs. Lessons are typed data checked by TypeScript and automated tests, and a declarative engine renders diagrams by replaying steps, so authors write data, not UI code.\n\nThe build produces hashed, code-split files, one per lesson and lab, that a CDN serves with one-year immutable caching, while `index.html` stays fresh so deploys are picked up. Progress and settings live only in `localStorage`, checked on every read, and the browser computes the course ring and reading progress itself. Security comes from a React-only inline renderer, https-only links and a strict Content-Security-Policy. For cross-device progress, I’d add a hosted auth provider and a small serverless API that merges progress sets by union, keeping lessons static so the site still works when the API is down.',
});
