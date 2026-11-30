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
  info: 'The TypeScript compiler checks every lesson against the content types; the validator tests (`npm run validate`) check what types cannot: overlapping boxes, labels that do not fit, broken links.',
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
  info: 'Per-site key-value storage in the browser. Progress lives under `bp:progress:v1` and the theme under `bp:theme`. It never leaves this browser.',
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
  info: 'Proposal: a JSON file generated during the build from lesson titles, summaries, headings and terms. It is just another static file; no search server.',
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

const laptop: DiagramNode = { ...learner, id: 'laptop', label: 'Laptop', sublabel: 'browser', x: 85, y: 95, w: 140, info: 'The learner’s laptop, with progress from before they created an account.' };
const phone: DiagramNode = { id: 'phone', label: 'Phone', sublabel: 'browser', kind: 'mobile', x: 85, y: 265, w: 140, info: 'The same learner on their phone, a week later.' };
const sAuth: DiagramNode = { ...authProvider, hidden: false, x: 330, y: 55 };
const sApi: DiagramNode = { ...progressApi, hidden: false, x: 420, y: 180 };
const sDb: DiagramNode = { ...progressDb, hidden: false, x: 660, y: 180 };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'For the last project, we design the system you are using right now: Blueprint, this learning site. Unlike the other projects, this one describes **real code**. Everything under "Architecture today" is how the site is actually built; everything under "The growth path" is a proposal and is labeled as one.\n\nIt is a useful contrast to the projects before it. Those needed GPU fleets, schedulers and sync services because their requirements demanded them. This site’s requirements are different, and the best design for it has no servers at all. Good system design means fitting the architecture to the problem, including when the answer is "much less".',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'How this lesson is organized',
      text: 'Requirements and estimates first, as in [A Framework for Any Design](lesson:system-design-framework). Then the architecture as it is, two flows step by step (how a lesson gets built and how it reaches you), security, and finally how the design would change as the site grows.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Single-page app (SPA)', meaning: 'A site that loads one HTML page and then renders every route with JavaScript in the browser, instead of fetching a new HTML page per link.' },
        { term: 'Static hosting', meaning: 'Serving pre-built files exactly as they are, with no code running per request.' },
        { term: 'Code splitting', meaning: 'Breaking the JavaScript into several files so the browser downloads only what the current page needs.' },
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
        ['Browse a curriculum', 'Courses (tracks) made of modules made of lessons, with a sidebar showing progress per module.'],
        ['Step-through diagrams', 'Next and Back buttons (and arrow keys), a step outline, autoplay, and clickable components with explanations.'],
        ['Interactive labs', 'Small simulations, such as the load balancer and cache labs, that learners can push until they break.'],
        ['Progress', 'Mark a lesson complete (moving to the next lesson also marks it), and continue where you left off.'],
        ['Comfort', 'Light and dark themes, remembered per browser; animations respect the "reduce motion" setting.'],
      ],
    },
    {
      kind: 'table',
      caption: 'Non-functional requirements.',
      columns: ['Quality', 'Target'],
      rows: [
        ['Fast', 'Quick first load, near-instant navigation between lessons.'],
        ['Cheap', 'Close to zero cost at small scale; costs grow slowly with traffic.'],
        ['Secure', 'Very small attack surface; no way for content to inject scripts.'],
        ['Correct content', 'Dozens of long lessons, written by several people, must not ship with broken diagrams or links.'],
        ['Easy to extend', 'Adding a lesson, a lab or a whole course should not require touching the UI code.'],
      ],
    },
    {
      kind: 'think',
      question: 'Look at the requirements. Is there any data that one learner creates and another learner needs to see?',
      answer: 'No. Lessons are written by authors and identical for everyone. Progress belongs to one learner on one device. Nothing is shared between users at runtime, so there is no need for a server that accepts writes, and no need for a shared database. That single observation is why the whole site can be static files.',
    },

    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'With static hosting there are no servers to size. The cost driver is **CDN bandwidth**: bytes sent to browsers. The sizes below were measured from a production build at the time of writing and will drift as the site grows; the traffic numbers are assumptions.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Bandwidth and requests for a static site (measured sizes, assumed traffic).',
      code: `Measured (gzip-compressed sizes)
  App shell: main JavaScript + CSS   ≈ 125 KB
  One lesson file                    ≈ 4-20 KB (about 8 KB typical)
  One lab file                       ≈ 4-8 KB, plus a ~5 KB shared lab kit

Assumptions
  Visits per month                   100,000
  First-time visitors                40% (they download the shell)
  Per visit                          5 lessons, 1 lab, ~12 requests

Bandwidth
  First visit:     125 + 5 x 8 + (6 + 5)   ≈ 176 KB, call it 180 KB
  Returning visit: shell and kit cached,
                   5 x 8 + 6               ≈ 46 KB, call it 50 KB
  Average:         0.4 x 180 + 0.6 x 50    = 102 KB, call it 100 KB
  100,000 visits x 100 KB                  ≈ 10 GB per month
  1,000,000 visits                         ≈ 100 GB per month

Requests
  100,000 x 12                             = 1.2M per month
  1.2M / 2.6M seconds in a month           ≈ 0.5 requests per second`,
    },
    {
      kind: 'list',
      items: [
        '**About 10 GB a month** (100 GB at ten times the traffic) is a small amount for a CDN. At this scale hosting is cheap or covered by the free allowances many static hosts offer; we deliberately do not quote vendor prices, which change.',
        '**Half a request per second** needs no capacity planning at all. A traffic spike is absorbed by the CDN, not by anything we run.',
        '**Caching does most of the work.** Returning visitors download less than a third of what new visitors do. (Simplified: a deploy that changes the main bundle makes every returning visitor download it once more.)',
      ],
    },

    { kind: 'heading', text: 'Architecture today' },
    {
      kind: 'list',
      items: [
        '**A static single-page app** built with Vite, React 19, TypeScript in strict mode and React Router. Three runtime dependencies: `react`, `react-dom`, `react-router`. No backend, no database, no server-side rendering.',
        '**Content is typed data**: Track → Module → Lesson → blocks (`text`, `diagram`, `lab`, `table`, `think`…). A module’s `index.ts` holds lesson metadata; each lesson body is its own file, loaded on demand.',
        '**A declarative diagram engine.** A diagram is nodes, edges, groups and an ordered list of steps that describe what changes. The engine computes the scene for any step by replaying `show`/`hide` from the start, so jumping to step 7 or going Back needs no undo logic. Diagrams are plain SVG, animated with `requestAnimationFrame` (a browser API that calls your code once before each screen repaint).',
        '**Labs are models plus views.** The intended pattern for every lab is a pure TypeScript simulation, unit-tested and seeded for repeatable randomness, with a thin React view built from a shared kit. Labs are lazy-loaded through a registry.',
        '**Progress lives in the browser.** `localStorage` holds which lessons are complete and the last one visited, validated on every read.',
        '**Served as static files from a CDN**, with [security headers](lesson:web-security-essentials) and long-lived caching for hashed assets.',
      ],
    },

    { kind: 'heading', text: 'Key flow: from a lesson file to your screen' },
    {
      kind: 'text',
      text: 'Most of the "system" in this design runs before anyone visits: checks and a build that turn lesson data into small static files. Step through how one lesson gets from an author’s editor to a CDN edge near you.',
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
            caption: 'A lesson is a TypeScript object: blocks of text, tables, questions and diagrams. Diagrams are nodes, edges and steps. The author never writes HTML or animation code; the app renders everything from this data.',
            focus: ['author', 'lessonFile'],
            activeEdges: ['b-a-l'],
            packets: [{ path: ['author', 'lessonFile'], label: 'defineLesson', tone: 'data' }],
            inspect: [{ label: 'client-server.ts (abridged)', content: "export default defineLesson({\n  blocks: [\n    { kind: 'heading', text: 'One request, start to finish' },\n    { kind: 'diagram', diagram: {\n        width: 800, height: 300,\n        nodes: [browser, server, db],\n        steps: [ /* one interaction per step */ ] } },\n  ],\n  takeaways: [ /* 3-6 sentences */ ],\n});" }],
          },
          {
            title: 'TypeScript checks the shape',
            caption: 'The content types (`Block`, `DiagramSpec`, `LabId`…) make whole classes of mistakes impossible to ship: an unknown block kind, a misspelled callout tone, or a lab id that is not registered fails type checking.',
            focus: ['lessonFile', 'checks'],
            activeEdges: ['b-l-c'],
            packets: [{ path: ['lessonFile', 'checks'], label: 'tsc --noEmit' }],
            inspect: [{ label: 'A type error (abridged)', content: "{ kind: 'callout', tone: 'info', text: '...' }\n\nerror TS2322: Type '\"info\"' is not assignable\n  to type 'CalloutTone'." }],
          },
          {
            title: 'The validator checks the rest',
            caption: 'Types cannot see geometry or meaning. The validator tests load every lesson and check diagrams and text: boxes that overlap or leave the canvas, labels too wide for their box, oversized captions, unbalanced formatting, links to lessons that do not exist.',
            focus: ['checks'],
            nodeState: { checks: { tone: 'warn', badge: '1 issue' } },
            inspect: [{ label: 'npm run validate (one failure)', content: 'foundations › client-server block 5 (diagram):\n  node "server" label "Application server" is too\n  long for width 140 (widen with w or shorten)' }],
          },
          {
            title: 'Vite builds static files',
            caption: 'Once the checks pass, `npm run build` type-checks and bundles. Each lesson body and each lab is loaded with a dynamic import: an `import()` call that runs only when needed. The bundler turns each one into its own small file. Every file name carries a hash of its contents.',
            focus: ['checks', 'viteBuild'],
            activeEdges: ['b-c-v'],
            packets: [{ path: ['checks', 'viteBuild'], label: 'vite build' }],
            nodeState: { checks: { tone: 'ok', badge: 'all pass' } },
            inspect: [{ label: 'dist/ (abridged)', content: 'index.html                          0.8 kB\nassets/index-et8-1g3Y.js          388.7 kB  gzip 122 kB\nassets/index-SxNbx1LP.css          31.5 kB\nassets/client-server-myyQR8Jg.js   10.3 kB  gzip 3.8 kB\nassets/CacheLab-UBxEHtLy.js         9.0 kB  gzip 3.7 kB\n...one file per lesson and per lab' }],
          },
          {
            title: 'Deploy the files',
            caption: 'The `dist/` folder is uploaded to a static host, together with routing and header rules: every path serves `index.html` (the app does the routing), and files under `/assets/` may be cached for a year.',
            focus: ['viteBuild', 'staticHost'],
            activeEdges: ['b-v-h'],
            packets: [{ path: ['viteBuild', 'staticHost'], label: 'upload dist/', tone: 'data' }],
            inspect: [{ label: 'public/_headers (excerpt)', content: '/assets/*\n  Cache-Control: public, max-age=31536000, immutable' }, { label: 'public/_redirects', content: '/*  /index.html  200' }],
          },
          {
            title: 'Edges copy files on demand',
            caption: 'The first request for a file in a region makes the CDN edge fetch it from the host and keep a copy. Every later request in that region is served from the edge.',
            focus: ['staticHost', 'cdn'],
            activeEdges: ['b-h-c'],
            packets: [{ path: ['staticHost', 'cdn'], label: 'cache fill', tone: 'data' }],
          },
          {
            title: 'Learners download from nearby',
            caption: 'Learners receive files from the nearest edge. No code of ours runs per request: there is nothing to scale, patch or keep alive.',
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
      text: 'Now the runtime. A first-time visitor opens `/learn/system-design/client-server`, reads it, marks it complete, and comes back a week later.',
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
            caption: 'The browser asks the CDN for the lesson URL. There is no file at that path, and there does not need to be.',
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
            caption: 'The HTML is almost empty: a root element, an icon link and references to three files. The theme script is a separate file because the CSP forbids inline scripts. The main bundle and stylesheet have hashed names.',
            focus: ['app', 'cdn'],
            activeEdges: ['r-a-c'],
            packets: [
              { path: ['app', 'cdn'], label: '3 files' },
              { path: ['cdn', 'app'], label: '≈125 KB gzip', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'index.html (built)', content: '<script src="/theme-init.js"></script>\n<script type="module" crossorigin\n        src="/assets/index-et8-1g3Y.js"></script>\n<link rel="stylesheet" crossorigin\n      href="/assets/index-SxNbx1LP.css">\n...\n<div id="root"></div>' }],
          },
          {
            title: 'Keep the hashed files for a year',
            caption: 'Because their names change whenever their content changes, files under `/assets/` are sent as `immutable` with a one-year lifetime. The browser stores them and will not even ask for them again.',
            focus: ['app', 'httpCache'],
            activeEdges: ['r-a-hc'],
            packets: [{ path: ['app', 'httpCache'], label: 'store 1 year', tone: 'data' }],
            inspect: [{ label: 'Response header', content: 'cache-control: public, max-age=31536000, immutable' }],
          },
          {
            title: 'Route, then load just this lesson',
            caption: 'React Router matches `/learn/:trackId/:slug`. The lesson’s metadata is in the main bundle, but its body is not: the page calls `lesson.load()`, a dynamic import, which requests one small file.',
            focus: ['app', 'cdn'],
            activeEdges: ['r-a-c'],
            packets: [{ path: ['app', 'cdn'], label: 'lesson chunk' }],
            nodeState: { app: { tone: 'busy', badge: 'loading lesson' } },
            inspect: [{ label: 'Routing', content: "URL     /learn/system-design/client-server\nroute   /learn/:trackId/:slug\ntrack   'system-design'   (manifest: in main bundle)\nlesson  'client-server'   (title, summary, minutes)\nbody    lesson.load() -> import('./client-server')\n        GET /assets/client-server-myyQR8Jg.js" }],
          },
          {
            title: 'A cache miss at the edge',
            caption: 'Suppose nobody in this region has opened this lesson since the last deploy. The edge fetches it from the static host once and keeps a copy for everyone after.',
            focus: ['cdn', 'staticHost'],
            activeEdges: ['r-c-h'],
            packets: [
              { path: ['cdn', 'staticHost'], label: 'miss' },
              { path: ['staticHost', 'cdn'], label: '3.8 KB', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The lesson renders',
            caption: 'The chunk arrives and the page renders the blocks. Diagrams are drawn as SVG from their data. Nothing else is downloaded unless the learner opens a lab, which loads its own chunk the same way.',
            focus: ['cdn', 'app'],
            activeEdges: ['r-a-c'],
            packets: [{ path: ['cdn', 'app'], label: 'lesson body', tone: 'response' }],
            nodeState: { app: { tone: 'ok', badge: 'rendered' } },
          },
          {
            title: 'Remember the visit',
            caption: 'The page records this lesson as the last visited, so the course page can offer "Continue". The value is written to `localStorage` and never sent anywhere.',
            focus: ['app', 'store'],
            activeEdges: ['r-a-s'],
            packets: [{ path: ['app', 'store'], label: 'lastVisited', tone: 'data' }],
            inspect: [{ label: 'localStorage', content: 'bp:progress:v1 = {\n  "completed": ["system-design/what-is-system-design"],\n  "lastVisited": "system-design/client-server"\n}' }],
          },
          {
            title: 'Mark it complete',
            caption: 'Clicking **Mark as complete** (or **Next lesson**) adds the lesson key to `completed`. Other open tabs hear the browser’s `storage` event and update their sidebar too.',
            focus: ['app', 'store'],
            activeEdges: ['r-a-s'],
            packets: [{ path: ['app', 'store'], label: 'completed +1', tone: 'data' }],
            nodeState: { store: { tone: 'ok', badge: '2 complete' } },
            inspect: [{ label: 'localStorage', content: 'bp:progress:v1 = {\n  "completed": ["system-design/what-is-system-design",\n                "system-design/client-server"],\n  "lastVisited": "system-design/client-server"\n}' }],
          },
          {
            title: 'A week later',
            caption: 'The learner returns. The browser revalidates `index.html` (it is marked `no-cache`, see [CDNs](lesson:content-delivery-networks)), but if no deploy changed them, the main bundle, stylesheet and lesson come straight from the HTTP cache with no request at all. The page is interactive almost immediately.',
            focus: ['app', 'httpCache', 'cdn'],
            activeEdges: ['r-a-c', 'r-a-hc'],
            packets: [
              { path: ['app', 'cdn'], label: 'index.html' },
              { path: ['httpCache', 'app'], label: 'from disk', tone: 'data' },
            ],
            inspect: [{ label: 'Network panel', content: 'GET /learn/system-design/client-server   304 if unchanged\n/assets/index-et8-1g3Y.js           (disk cache)\n/assets/index-SxNbx1LP.css          (disk cache)\n/assets/client-server-myyQR8Jg.js   (disk cache)' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The one file that must not be cached for long',
      text: '`index.html` keeps the same name on every deploy, and it points at the current hashed files. If browsers kept an old copy, they would keep loading an old version of the site. So the repository serves it with `Cache-Control: no-cache`, which means "revalidate every time": `public/_headers` sets this for `/index.html` and `/theme-init.js` (the other script without a hash in its name), and `vercel.json` sets it for every path outside `/assets/`. Also keep the previous deploy’s assets available for a while: a learner with an old tab open will still request old lesson chunks, and the app shows a "couldn’t load" message rather than crashing if one is missing.',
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
      text: 'No backend removes most attack surface (no database to breach, no server to compromise), but the browser side still matters. Lesson text supports a small inline syntax (`**bold**`, links and so on). The formatter in `src/lib/inline.tsx` turns it **directly into React elements**, never into HTML strings, and there is no `dangerouslySetInnerHTML` anywhere. External links must be `https://` and open with `rel="noopener noreferrer"`; anything else, such as `javascript:`, renders as plain text. Values read from `localStorage` are validated against the expected shape (key format, at most 2,000 entries) and replaced with an empty default if they fail, because anyone can edit their own storage.',
    },
    {
      kind: 'table',
      caption: 'The response headers, from `vercel.json` and `public/_headers`.',
      columns: ['Header', 'What it does here'],
      rows: [
        ['`Content-Security-Policy`', '`script-src \'self\'`: only scripts from this site; no inline scripts, no third-party scripts. `connect-src \'self\'`: the page cannot send data to any other origin. `frame-ancestors \'none\'`: no other site can embed it in a frame (prevents clickjacking: tricking a learner into clicking this site inside an invisible frame). `object-src \'none\'`, `base-uri \'self\'`, `form-action \'none\'` close smaller gaps. `style-src \'self\'`: no inline `<style>` blocks or `style` attributes in the HTML either. Animation still works: diagrams move packets by updating SVG attributes, and the few `style` values React sets (progress bars, some labs) are applied through the DOM, which the policy allows.'],
        ['`X-Content-Type-Options: nosniff`', 'The browser must trust the declared content type and never guess, so a file cannot be reinterpreted as a script.'],
        ['`Referrer-Policy: strict-origin-when-cross-origin`', 'Other sites see only the origin, not the full URL, when a learner follows an external link.'],
        ['`Permissions-Policy`', 'Turns off camera, microphone, geolocation, payment, USB and `interest-cohort` for this site.'],
        ['`Cross-Origin-Opener-Policy: same-origin`', 'Pages from other origins that open this site, or that it opens, cannot keep a reference to its window.'],
        ['`Strict-Transport-Security`', 'HSTS ([HTTPS and TLS](lesson:https-and-tls)): browsers must use HTTPS for two years (`max-age=63072000`), including subdomains.'],
      ],
    },
    {
      kind: 'think',
      question: 'The site has no user-generated content. Why bother with a strict Content-Security-Policy?',
      answer: 'Defense in depth. The CSP limits the damage if something else goes wrong: a compromised dependency, a future feature that renders user input, or a formatting bug. With `script-src \'self\'` and `connect-src \'self\'`, an injected script cannot load more code from elsewhere or send stolen data to another server. It also forces good habits, such as keeping the theme script in an external file. The cost is that every new external service (analytics, an API on another domain) must be added to the policy deliberately, which is exactly the kind of decision you want to be explicit.',
    },

    { kind: 'heading', text: 'Deep dive: why content as data' },
    {
      kind: 'list',
      items: [
        '**One renderer, consistent pages.** Every lesson looks and behaves the same because one set of components renders every block.',
        '**Machine-checkable.** Data can be validated in ways prose and markup cannot: geometry, label widths, link targets, step limits. The validator runs over every lesson in seconds.',
        '**Lazy by construction.** Metadata stays in the manifest; bodies are dynamic imports. The main bundle grows with the number of lessons only by a few lines of metadata each.',
        '**Extensible.** A new course is a new `Track` added to one registry; routing, navigation, progress and validation pick it up automatically.',
        '**The cost:** authors need to be comfortable editing TypeScript, and every new kind of content (a quiz, a video) needs a new block type and renderer, not just new text.',
      ],
    },

    { kind: 'heading', text: 'The growth path (proposals)' },
    {
      kind: 'text',
      text: 'None of the following exists today. Each is a requirement the site might gain, and the smallest change that would meet it. The principle: **keep the lessons static**, and add a backend only for the features that truly need shared, server-side state.',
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
            caption: 'Browser, CDN, static files. Everything below is added only when a requirement demands it.',
            focus: ['learner', 'cdn', 'staticHost'],
            activeEdges: ['f-b-c', 'f-c-h'],
          },
          {
            title: 'Search, still without a server',
            caption: 'Today’s search dialog matches lesson titles, summaries and module names from the manifests already in the main bundle. To also search headings and terms inside lesson bodies, generate an index at build time and publish it as one more static file, downloaded on the first search.',
            show: ['searchIndex', 'f-h-s'],
            focus: ['staticHost', 'searchIndex'],
            activeEdges: ['f-h-s'],
          },
          {
            title: 'Accounts through a provider',
            caption: 'Cross-device progress needs to know who the learner is. A hosted identity provider handles sign-in using [OpenID Connect](lesson:access-and-refresh-tokens) and issues signed tokens, so the site never stores a password.',
            show: ['authProvider', 'f-b-a'],
            focus: ['learner', 'authProvider'],
            activeEdges: ['f-b-a'],
          },
          {
            title: 'A small API and database',
            caption: 'A few [serverless functions](lesson:containers-and-orchestration) read and merge progress, and delete it on request. They run only when a request arrives, as in the [deployment platform](lesson:design-deployment-platform). They verify tokens with the provider’s public keys, apply per-user rate limits, and store one small row per user.',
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
            caption: 'Lessons, diagrams and labs are still static files from the CDN. If the API is down, the site still works; progress simply stays local until it comes back. The backend is optional by design.',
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
      text: 'Progress is a set of completed lesson keys plus one "last visited" key. A set has a convenient property: two copies can be merged by taking their **union**, in any order, any number of times, and the result is the same. That makes sync simple, as long as completing is the only operation (see the question after the diagram).',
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
          { id: 'p-api-db', from: 'progressApi', to: 'progressDb' },
        ],
        steps: [
          {
            title: 'Sign in',
            caption: 'The learner signs in on the laptop. The site uses the OAuth 2.0 authorization code flow with **PKCE** (Proof Key for Code Exchange). A browser app cannot keep a secret. So for each sign-in it makes up a random one and sends only its SHA-256 hash. Later it shows the original when it swaps the code for a short-lived access token.',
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
            caption: 'The laptop already has progress from before the account existed. It sends its whole local state; the server merges instead of overwriting, so nothing is lost.',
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
            caption: 'The learner signs in on the phone, which merges its own (empty) progress and receives everything from the laptop. Both devices now show the same completed lessons.',
            focus: ['phone', 'progressApi', 'progressDb'],
            activeEdges: ['p-p-api', 'p-api-db'],
            packets: [
              { path: ['phone', 'progressApi'], label: 'POST merge' },
              { path: ['progressApi', 'phone'], label: '2 completed', tone: 'response', delay: 1 },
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
      text: 'PKCE is defined in [RFC 7636](https://www.rfc-editor.org/rfc/rfc7636), published in September 2015. It protects apps that cannot hold a secret: someone who steals the one-time code from the redirect still cannot use it without the original random value.',
    },
    {
      kind: 'think',
      question: 'The site lets learners un-mark a lesson. With union merging, what goes wrong, and how would you fix it?',
      answer: 'Un-marking on the phone removes the key locally, but the next merge unions it back in from the server, so the lesson reappears as complete. A set merged by union can only grow. The fix is to store each key with a state and a timestamp (`{ key, completed: false, updated_at }`) and merge by keeping the newer entry per key, a last-writer-wins set, which is a simple CRDT (see [Real-Time Collaboration: OT and CRDTs](lesson:real-time-collaboration-crdts)). Device clocks can be wrong, so use server-assigned times or accept that the rare clash resolves arbitrarily; for lesson progress that is fine (see [Time, Clocks and Ordering](lesson:time-clocks-and-ordering)).',
    },
    {
      kind: 'list',
      items: [
        '**Privacy.** Store the minimum (an opaque user id, the email the provider returns, progress keys). Offer export and delete. Say plainly what is stored.',
        '**CSP changes deliberately.** An API on another origin must be added to `connect-src`, and the provider to whatever sign-in needs. Serving the API from the same origin (for example under `/api`) keeps the policy unchanged.',
        '**Rate limits and abuse.** Per-user and per-IP limits on the API (see [Rate Limiting](lesson:rate-limiting)); payload size limits; the validation rules above.',
        '**Search details.** Index titles, summaries, headings and terms rather than full text, so the index stays small, and load it only on the first search. Full text is possible later at the cost of a larger download.',
        '**More courses.** A new track is data plus one registry entry. The only shared cost is a slightly larger manifest in the main bundle; lesson bodies stay lazy.',
        '**Search engines.** Every page is rendered in the browser, so the initial HTML is an empty `<div id="root">`. Pre-rendering each lesson to static HTML at build time would help search engines and link previews without adding a server.',
        '**Costs near zero.** Static files stay on the CDN; serverless functions and a small managed database cost little at low traffic and scale with use. The expensive mistake would be running always-on servers for a site that mostly serves files.',
      ],
    },

    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'table',
      columns: ['Bottleneck', 'Effect', 'Optimization'],
      rows: [
        ['One main bundle (React, router, engine, manifests)', 'Any deploy changes its hash, so returning visitors download ~120 KB again.', 'Split rarely changing third-party code into its own chunk so it stays cached across deploys (proposal).'],
        ['Lesson loads on click', 'A short wait when jumping to a lesson that has not been fetched yet, on a slow network.', 'Already in place: the next lesson’s chunk is prefetched when the browser is idle, and lesson links are prefetched on hover or focus.'],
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
  ],
  takeaways: [
    'Fit the architecture to the requirements: with no data shared between users at runtime, the whole site can be static files on a CDN.',
    'Content is typed data (Track → Module → Lesson → blocks), checked by TypeScript and an automated validator, and rendered by one engine.',
    'Lesson bodies and labs are code-split and lazy-loaded; hashed file names allow one-year immutable caching, while `index.html` must stay fresh.',
    'Security without a backend still matters: no HTML injection, https-only links, validated `localStorage`, and a strict CSP plus other headers.',
    'Grow by adding only what needs a server: a build-time search index, a hosted auth provider, a small serverless progress API with merge-based sync, and aggregate analytics.',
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
    'Blueprint is a static single-page app built with Vite, React and TypeScript, with no backend, because no data is shared between learners at runtime. Lessons are typed data validated by TypeScript and automated tests, and a declarative engine renders diagrams by replaying steps, so authors write data, not UI code.\n\nThe build produces hashed, code-split files, one per lesson and lab, that a CDN serves with one-year immutable caching, while `index.html` stays fresh so deploys are picked up. Progress lives only in `localStorage`, validated on read, and security comes from a React-only inline renderer, https-only links and a strict Content-Security-Policy. If we needed cross-device progress, I would add a hosted auth provider and a small serverless API that merges progress sets, keeping lessons static so the site still works when the API is down.',
});
