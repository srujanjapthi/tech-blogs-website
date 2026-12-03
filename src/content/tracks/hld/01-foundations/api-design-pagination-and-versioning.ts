import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: paging an export with a page token ---------- */

const tool: DiagramNode = {
  id: 'tool',
  label: 'Meera’s tool',
  sublabel: 'nightly export',
  kind: 'server',
  x: 110,
  y: 150,
  w: 150,
  info: 'Meera’s accounting tool. Every night it downloads the day’s delivered orders from the grocery app’s API, one page at a time, and adds them to her books.',
};

const ordersApi: DiagramNode = {
  id: 'api',
  label: 'Orders API',
  sublabel: 'api.grocer.example',
  kind: 'server',
  x: 400,
  y: 150,
  w: 172,
  info: 'Kabir’s team’s public API. It turns query parameters into a database query, and hands out an opaque page token that marks where the next page starts.',
};

const ordersDb: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'orders table',
  kind: 'database',
  x: 690,
  y: 150,
  w: 150,
  info: 'Holds the `orders` table, with an index on `(status, created_at, id)`. That index keeps the rows in exactly the order the pages need, so the database can jump straight to a bookmark.',
};

const page2Request =
  'GET /v1/orders?status=delivered&day=2026-11-30&limit=100\n    &pageToken=eyJjIjoiMjAyNi0xMS0zMFQyMToxNDowNVoi… HTTP/1.1\nHost: api.grocer.example\nAuthorization: Bearer sk_meera_…';

/* ---------- Diagram 2: retiring v1 ---------- */

const toolV: DiagramNode = {
  id: 'tool',
  label: 'Meera’s tool',
  sublabel: 'built on v1',
  kind: 'server',
  x: 110,
  y: 110,
  w: 150,
  info: 'Meera’s accounting tool. It was written two years ago against version 1 of the Orders API, and reads the `total` field from every order.',
};

const oldJob: DiagramNode = {
  id: 'job',
  label: 'Old backup job',
  sublabel: 'forgotten script',
  kind: 'worker',
  x: 110,
  y: 222,
  w: 160,
  info: 'A small script Meera wrote years ago that copies orders to a spreadsheet every Sunday. Nobody remembered it during the move to v2.',
};

const versionedApi: DiagramNode = {
  id: 'api',
  label: 'Orders API',
  sublabel: 'v1 and v2',
  kind: 'server',
  x: 410,
  y: 165,
  w: 150,
  info: 'Serves both versions side by side. v1 answers with warnings until its sunset date. v2 is the version everyone should move to.',
};

const usageLogs: DiagramNode = {
  id: 'logs',
  label: 'Usage logs',
  sublabel: 'calls per version',
  kind: 'monitor',
  x: 680,
  y: 165,
  w: 164,
  info: 'Records which API key called which version. It’s how Kabir’s team knows who still depends on v1 before switching it off.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Meera runs a small accounting tool for restaurants and shops. Every night at 1 am it calls a grocery app’s Orders API and downloads the day’s delivered orders, so her clients’ books match their sales. For months it works. Then it all goes wrong in one week.\n\nOn Monday, the totals are off by one order. On Wednesday, she exports a whole year for a client’s audit, and each page comes back slower than the one before. On Friday, every order’s total reads ₹0, because the grocery team changed a field. On Saturday the export fails halfway with a `500` and the words "Something went wrong". Her tool can’t tell whether to try again.\n\nNone of these is a bug in Meera’s code or a hacked server. Each one is an API design decision: how lists are paged, how the API changes, and what an error tells the caller. Kabir leads the grocery team. Let’s walk through how his team could have spared Meera that week.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A good bank branch',
      text: 'Think of how a well-run bank branch treats you. Ask for your statement and the clerk prints 20 entries, then notes the last entry printed, so the next sheet carries on from exactly there. When the bank changes its account-opening form, the old form is still accepted until 31 March, and a notice on the wall says so.\n\nIf your cheque bounces, you get a return memo with a reason code: "funds insufficient" or "signature differs". You know what to fix. And the bank will never pay the same cheque twice, because each one carries a number.',
    },
    {
      kind: 'table',
      caption: 'Each habit of the branch has a partner in API design.',
      columns: ['At the bank', 'In an API'],
      rows: [
        ['The clerk notes the last entry printed', 'A **page token** that marks where the next page starts'],
        ['A new form, with the old one accepted until 31 March', 'A new API version, with the old one **deprecated** and given a **sunset** date'],
        ['The notice on the wall', '`Deprecation` and `Sunset` response headers'],
        ['A return memo with a reason code', 'An error body with a machine-readable type and a human-readable detail'],
        ['"Server down, please come back after 2 pm"', '`503` with a `Retry-After` header'],
        ['The cheque number', 'An **idempotency key**, so a repeated request does nothing twice'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Pagination', meaning: 'Returning a long list in pages, a limited number of items at a time, instead of all at once.' },
        { term: 'Page token', meaning: 'An opaque string the server returns with each page. The client sends it back to get the next page. Opaque means the client shouldn’t read or build it.' },
        { term: 'Keyset pagination', meaning: 'Finding the next page with a `WHERE` clause on the sort columns ("after this created time and id"), instead of skipping rows. Also called seek pagination.' },
        { term: 'Breaking change', meaning: 'A change to an API that makes existing, correct client code fail or misbehave, such as renaming a field.' },
        { term: 'Deprecation and sunset', meaning: 'Deprecated means "still works, but stop using it". The sunset is the date it stops working.' },
        { term: 'Problem Details', meaning: 'A standard JSON shape for HTTP error bodies (RFC 9457), with fields such as `type`, `title`, `status` and `detail`.' },
      ],
    },
    { kind: 'heading', text: 'Pages that stay correct' },
    {
      kind: 'text',
      text: 'In [APIs: REST, GraphQL and gRPC](lesson:apis-rest-graphql-grpc) you saw why a cursor beats an offset: a new post shifted every offset by one, while the cursor stayed put. That explains Monday. While Meera’s tool was paging with `offset`, a late order was marked delivered and joined a page she had already read. Every order after it moved down one place. So the last order of one page showed up again at the top of the next, and she counted it twice.\n\nWednesday has the same cause. A year of orders runs to tens of thousands of rows. To serve `offset=50000`, the database still walks past 50,000 rows and throws them away. Each page is slower than the last.\n\nSo Kabir’s team moves to cursors. But a cursor is only as good as what’s inside it, and that’s where most of the bugs hide.',
    },
    {
      kind: 'text',
      text: 'Three rules make a cursor correct:',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**Sort by something unique.** Orders are listed newest first, by `created_at`. But two orders can be created in the same second. If the bookmark says only "before 21:14:05", any other order from that second is skipped. So add the `id` as a tiebreaker: sort by `created_at, id`, and put both values in the bookmark.',
        '**Ask for one extra row.** To know whether another page exists, ask the database for `limit + 1` rows. If 101 come back, return 100 and a token. If fewer come back, this is the last page, and there’s no token.',
        '**Keep the token opaque.** The server encodes the bookmark, often as base64url text, which is safe to put in a URL. Clients just send it back. That leaves the server free to change what’s inside later. Base64 isn’t encryption, so the server must still check every token it receives and never trust it blindly.',
      ],
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'PostgreSQL. Page two: the 100 delivered orders that come after the bookmark, plus one extra row.',
      code: "SELECT id, created_at, total_paise\nFROM orders\nWHERE status = 'delivered'\n  AND created_at >= '2026-11-30 00:00+00'\n  AND created_at <  '2026-12-01 00:00+00'\n  AND (created_at, id) < ('2026-11-30 21:14:05+00', 88412)\nORDER BY created_at DESC, id DESC\nLIMIT 101;",
    },
    {
      kind: 'text',
      text: 'The interesting line is `(created_at, id) < (…, 88412)`. It compares the pair the way a dictionary compares words: first by time, and only when the times are equal, by id. So an order from 21:14:05 with a smaller id, such as 88407, still counts as "after" the bookmark. With an index on `(status, created_at, id)`, the database jumps straight to the bookmark. Page 500 costs about the same as page 1.\n\nHere is Meera’s export with all three rules, plus one bad moment along the way.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A nightly export, page by page',
        width: 800,
        height: 300,
        nodes: [tool, ordersApi, ordersDb],
        edges: [
          { id: 't-a', from: 'tool', to: 'api' },
          { id: 'a-d', from: 'api', to: 'db' },
        ],
        steps: [
          {
            title: 'Page one',
            caption: 'It’s 1 am. Meera’s tool asks for the delivered orders of 30 November, 100 at a time. There are 180 of them. Watch how the tool gets all 180, with none missed and none twice.',
            focus: ['tool', 'api'],
            activeEdges: ['t-a'],
            nodeState: { tool: { tone: 'busy', badge: 'page 1' } },
            packets: [{ path: ['tool', 'api'], label: 'GET /v1/orders' }],
            inspect: [{ label: 'HTTP request', content: 'GET /v1/orders?status=delivered&day=2026-11-30\n    &limit=100 HTTP/1.1\nHost: api.grocer.example\nAuthorization: Bearer sk_meera_…' }],
          },
          {
            title: 'One row more than asked',
            caption: 'There’s no bookmark yet, so the API starts at the newest order. It asks the database for 101 rows: the extra one tells it whether a second page exists.',
            focus: ['api', 'db'],
            activeEdges: ['a-d'],
            nodeState: { tool: { note: 'waiting…' } },
            packets: [{ path: ['api', 'db'], label: 'SELECT … 101', tone: 'data' }],
            inspect: [{ label: 'SQL', content: "SELECT id, created_at, total_paise\nFROM orders\nWHERE status = 'delivered'\n  AND created_at >= '2026-11-30 00:00+00'\n  AND created_at <  '2026-12-01 00:00+00'\nORDER BY created_at DESC, id DESC\nLIMIT 101;" }],
          },
          {
            title: 'Two orders share a second',
            caption: '101 rows come back, so there is more. Look at rows 100 and 101: both orders were created at 21:14:05. Row 100 ends this page. Row 101 must start the next one.',
            focus: ['api', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { badge: '101 rows' }, tool: { note: 'waiting…' } },
            packets: [{ path: ['db', 'api'], label: '101 rows', tone: 'data' }],
            inspect: [{ label: 'The last rows returned', content: 'row  id     created_at            total_paise\n 99  88415  2026-11-30 21:14:09   61000\n100  88412  2026-11-30 21:14:05   45000\n101  88407  2026-11-30 21:14:05   23000' }],
          },
          {
            title: 'Page one, with a bookmark',
            caption: 'The API returns 100 orders and keeps row 101 back. The token holds row 100’s time and id, plus a short fingerprint of the filters. To Meera’s tool it’s just a string to send back.',
            focus: ['tool', 'api'],
            activeEdges: ['t-a'],
            nodeState: { tool: { tone: 'ok', badge: '100 of 180' } },
            packets: [{ path: ['api', 'tool'], label: '200 + token', tone: 'response' }],
            inspect: [
              { label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "data": [ …100 orders… ],\n  "nextPageToken": "eyJjIjoiMjAyNi0xMS0zMFQyMToxNDowNVoi…" }' },
              { label: 'The token, decoded (server only)', content: '{ "c": "2026-11-30T21:14:05Z", "id": 88412,\n  "f": "a91c" }' },
            ],
          },
          {
            title: 'Page two',
            caption: 'The tool repeats the same request and adds the token. It doesn’t need to understand the token, only to send it back unchanged.',
            focus: ['tool', 'api'],
            activeEdges: ['t-a'],
            nodeState: { tool: { tone: 'busy', badge: 'page 2' } },
            packets: [{ path: ['tool', 'api'], label: 'GET + token' }],
            inspect: [{ label: 'HTTP request', content: page2Request }],
          },
          {
            title: 'The API is busy',
            caption: 'A database backup is running, and the API is turning work away for a moment. Instead of a vague `500`, it answers `503` with `Retry-After: 30` and an error body that says what happened.',
            focus: ['tool', 'api'],
            activeEdges: ['t-a'],
            nodeState: { api: { tone: 'warn', badge: 'busy' }, tool: { tone: 'warn', badge: '503', note: 'retry in 30 s' } },
            packets: [{ path: ['api', 'tool'], label: '503 Retry-After', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 503 Service Unavailable\nRetry-After: 30\nContent-Type: application/problem+json\n\n{ "type": "https://api.grocer.example/problems/busy",\n  "title": "Service temporarily overloaded",\n  "status": 503,\n  "detail": "Please retry after 30 seconds." }' }],
          },
          {
            title: 'Same token, 30 seconds later',
            caption: 'The tool waits 30 seconds and sends the very same request. The token still marks the same spot. Orders that arrived in the meantime can’t shift it, so the retry is safe.',
            focus: ['tool', 'api'],
            activeEdges: ['t-a'],
            nodeState: { tool: { tone: 'busy', badge: 'retry', note: 'waited 30 s' } },
            packets: [{ path: ['tool', 'api'], label: 'GET + token' }],
            inspect: [{ label: 'HTTP request (unchanged)', content: page2Request }],
          },
          {
            title: 'Check the token, then seek',
            caption: 'The API decodes the token and checks the fingerprint: same status, same day. Then it asks for the rows after the pair (21:14:05, 88412), again one more than needed.',
            focus: ['api', 'db'],
            activeEdges: ['a-d'],
            nodeState: { api: { tone: 'ok', badge: 'token valid' }, tool: { note: 'waiting…' } },
            packets: [{ path: ['api', 'db'], label: 'SELECT … 101', tone: 'data' }],
            inspect: [{ label: 'SQL', content: "SELECT id, created_at, total_paise\nFROM orders\nWHERE status = 'delivered'\n  AND created_at >= '2026-11-30 00:00+00'\n  AND (created_at, id) < ('2026-11-30 21:14:05+00', 88412)\nORDER BY created_at DESC, id DESC\nLIMIT 101;" }],
          },
          {
            title: 'The tie partner comes first',
            caption: 'The first row is order 88407, from the same second as the bookmark. A bookmark holding only the time would have skipped it. Only 80 rows come back, fewer than 101, so this is the last page.',
            focus: ['api', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { badge: '80 rows' }, tool: { note: 'waiting…' } },
            packets: [{ path: ['db', 'api'], label: '80 rows', tone: 'data' }],
            inspect: [{ label: 'The first rows returned', content: 'row  id     created_at            total_paise\n  1  88407  2026-11-30 21:14:05   23000\n  2  88401  2026-11-30 21:13:52   38000\n…\n 80  86120  2026-11-30 06:02:11   15000' }],
          },
          {
            title: 'No token means done',
            caption: 'The API returns the last 80 orders with no `nextPageToken`. The tool has 180 orders, each exactly once, and every page cost the database about the same.',
            focus: ['tool', 'api'],
            activeEdges: ['t-a'],
            nodeState: { tool: { tone: 'ok', badge: '180 of 180', note: 'export finished' }, api: { tone: 'ok' } },
            packets: [{ path: ['api', 'tool'], label: '200, last page', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "data": [ …80 orders… ],\n  "nextPageToken": null }' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Two details from that diagram are worth keeping. The fingerprint in the token lets the API catch a client that changes the filters halfway through and keeps the old token. Google’s API design guide, for example, says the server should reject that request with an error. And the `503` came with enough information for the tool to retry on its own, at the right time. More on errors below.\n\nOne honest limit: a cursor never goes back. If a late order joins the part of the list already read, the export misses it instead of counting it twice. Tools that must catch late changes usually re-read a recent window on their next run.\n\n**An offset counts rows. A good cursor remembers a row, and it’s unique.**',
    },
    {
      kind: 'think',
      question: 'A teammate suggests a simpler token: just the `created_at` of the last order, so page two asks for `created_at < 21:14:05`. Orders are rarely created in the same second. What could go wrong?',
      answer: 'Any order created in the same second as the last order on a page, but not on that page, is skipped forever. In the diagram that’s order 88407. Using `<=` instead doesn’t fix it: then order 88412 appears twice. "Rarely" also gets less rare as traffic grows. At 50 orders a second, with times stored to the second, nearly every page boundary has a tie. Finer timestamps don’t save you either: in PostgreSQL, rows written with `now()` in one transaction all get exactly the same time.\n\nThe fix is a sort key that is unique: `created_at` plus `id`, compared as a pair. The same rule applies to any sort the API offers, such as by total. Always add a unique column as the last tiebreaker.',
    },
    { kind: 'heading', text: 'Filters, sorting and limits' },
    {
      kind: 'text',
      text: 'List endpoints rarely return "everything". Meera wants delivered orders from one day. Another client wants the biggest orders first. The common way to offer this is through query parameters: one per filter, plus `sort` and `limit`.',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'Filters narrow the list, `sort` picks the order, and a leading minus sign means descending.',
      code: 'GET /v1/orders?status=delivered&day=2026-11-30&limit=100\nGET /v1/orders?status=delivered&minTotalPaise=50000&sort=-totalPaise\nGET /v1/orders?customerId=42&sort=-createdAt&limit=20',
    },
    {
      kind: 'text',
      text: 'Each line asks a different question, and each one is a different database query. A few rules keep this manageable:',
    },
    {
      kind: 'list',
      items: [
        '**Allow a fixed list of filters and sort fields.** Each one needs an index to stay fast, so don’t let clients sort by any column they like. Reject unknown parameters with a clear error instead of silently ignoring them. Otherwise a typo such as `stauts=delivered` returns every order.',
        '**Put the sort keys in the cursor.** Sorted by `-totalPaise`, the bookmark must hold the last total *and* the id, the same tiebreaker rule as before.',
        '**Tie the token to its query.** A token from one filter makes no sense with another. That’s what the fingerprint was for.',
        '**Give `limit` a default and a maximum.** Say a default of 20 and a maximum of 100. Google’s guide suggests quietly lowering a too-large value to the maximum instead of failing. Either way, document it, and expect pages to be shorter than asked.',
        '**Be careful with totals.** "Showing 1–100 of 48,213" looks friendly, but counting every match can cost more than fetching the page. Many APIs leave totals out, or return an estimate and say so.',
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Google publishes its API design rules as numbered guides called AIPs. [AIP-158](https://google.aip.dev/158) covers pagination. It names the fields `page_size`, `page_token` and `next_page_token`, and requires page tokens to be opaque, URL-safe strings that users can’t parse. An empty `next_page_token` is the only sign that the list has ended. Stripe’s list endpoints use a different style, `starting_after` with an object id and a `has_more` flag, as you saw in the previous lesson.',
    },
    { kind: 'heading', text: 'Changing an API without breaking anyone' },
    {
      kind: 'text',
      text: 'Now Friday. Version 1 returned each order’s total as rupees in a string: `"total": "450.00"`. Kabir’s team wanted whole paise instead, which avoids rounding errors. So they replaced the field with `"totalPaise": 45000`. Their own app was updated the same day. Meera’s tool still looked for `total`, found nothing, and wrote ₹0 for every order.\n\nThe new field was a good idea. Replacing the old one in place was the mistake. Some changes are safe for clients that already exist, and some aren’t. The trick is knowing which is which.',
    },
    {
      kind: 'table',
      caption: 'Additive changes are usually safe. Changes to what already exists usually aren’t.',
      columns: ['Usually safe (additive)', 'Breaking'],
      rows: [
        ['Adding a new endpoint', 'Removing an endpoint, or a field from a response'],
        ['Adding an optional request parameter', 'Making an optional parameter required'],
        ['Adding a field to a response', 'Renaming a field, or changing its type: `"450.00"` to `45000`'],
        ['Changing the order of fields in a response', 'Changing what a field means, or a default (say, the default sort order)'],
        ['Changing the length or format of opaque ids', 'Rejecting input that used to be accepted'],
      ],
    },
    {
      kind: 'text',
      text: 'The left column only works if clients play along. A client should ignore fields it doesn’t recognize, and treat ids as opaque strings of any length. One change sits in between: adding a new value to a list of allowed values, such as a new order status `refunded`. A client that handles only the statuses it knew about may crash on the new one. So say in the docs, from the first day, that new values can appear.\n\nThe safe way to make Friday’s change was to **add** `totalPaise` next to `total`, and keep both. Removing `total` is a breaking change. It waits for a new version.\n\n**Add freely. Remove, rename and redefine only in a new version.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Stripe’s versions',
      text: 'Stripe’s documentation lists what it considers backward-compatible. The list includes adding resources, optional request parameters and response properties, and changing the order of properties and the format of opaque strings such as ids. Versions are named by date, such as `2024-09-30.acacia`. Each account gets a default version the first time it makes a request. A request can ask for another version with the `Stripe-Version` header.\n\nSince the `2024-09-30.acacia` release, Stripe ships a new version every month with no breaking changes. Breaking changes are saved for two major releases a year.',
    },
    {
      kind: 'text',
      text: 'When a breaking change can’t be avoided, you publish a new version and run both for a while. The version number has to travel with each request somehow. There are three common places for it.',
    },
    {
      kind: 'table',
      columns: ['Where the version goes', 'Example', 'Good', 'Costs'],
      rows: [
        ['URL path', '`GET /v2/orders`', 'Visible in every link and log. Easy to route at a gateway and to try with `curl`.', 'The same order now has two URLs. Versions tend to be large and rare.'],
        ['Request header', '`Stripe-Version: 2024-09-30.acacia`', 'URLs stay the same. Each request, or each account, can pick its own version.', 'Invisible in a plain link. Shared caches must be told the response depends on the header, with `Vary`.'],
        ['Media type', '`Accept: application/vnd.grocer.v2+json`', 'Uses HTTP’s own way of asking for a format, so the version describes the data shape.', 'Less familiar, and harder to try in a browser. Also needs `Vary: Accept` for caches.'],
      ],
    },
    {
      kind: 'text',
      text: 'There’s no single right answer. The URL path is very common and the easiest to see. Whichever you choose, the harder part is ending a version politely.',
    },
    { kind: 'heading', text: 'Deprecation and sunset' },
    {
      kind: 'text',
      text: 'Kabir’s team now does Friday’s change properly. v2 goes live with `totalPaise`. v1 keeps working, but it’s **deprecated**: still working, but you should move. It gets a **sunset** date, after which it stops answering. Every v1 response now carries the notice on the wall:',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'A v1 response after deprecation. The body is unchanged; only the headers are new.',
      code: 'HTTP/1.1 200 OK\nContent-Type: application/json\nDeprecation: @1796083200\nSunset: Wed, 31 Mar 2027 23:59:59 GMT\nLink: <https://developer.grocer.example/v2-migration>; rel="deprecation"; type="text/html"\n\n{ "data": [ { "id": 88412, "total": "450.00", … } ] }',
    },
    {
      kind: 'text',
      text: 'Read the three headers from the top. `Deprecation` is standardized in RFC 9745 (2025). Its value is a date written as seconds since 1 January 1970 with an `@` in front: here, 1 December 2026, 00:00 UTC. The date can be in the past (already deprecated) or the future (deprecation coming). The `Link` with `rel="deprecation"` points to a human-readable page about the change.\n\n`Sunset` comes from RFC 8594 (2019). It gives the date the endpoint is likely to stop answering, in the usual HTTP date format. RFC 9745 adds one rule: the sunset can’t be earlier than the deprecation.\n\nHeaders are a hint for tools and careful developers. They don’t replace an email, a changelog entry and a migration guide. Here’s the whole retirement of v1.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Retiring v1 without surprising anyone',
        width: 800,
        height: 300,
        nodes: [toolV, oldJob, versionedApi, usageLogs],
        edges: [
          { id: 't-a', from: 'tool', to: 'api' },
          { id: 'j-a', from: 'job', to: 'api' },
          { id: 'a-l', from: 'api', to: 'logs' },
        ],
        steps: [
          {
            title: 'Two versions, side by side',
            caption: 'It’s 1 December. v2, with `totalPaise`, is live. v1 still works, and is deprecated from today with a sunset on 31 March. Two of Meera’s programs still use v1. Let’s follow both.',
            focus: ['api'],
            nodeState: { api: { badge: 'v1 deprecated' } },
            inspect: [{ label: 'Plan', content: 'v2 live:          1 Dec 2026\nv1 deprecated:    1 Dec 2026\nv1 sunset:        31 Mar 2027' }],
          },
          {
            title: 'v1 still answers, with a warning',
            caption: 'Meera’s tool makes its nightly v1 call. It gets the same data as always, plus the `Deprecation`, `Sunset` and `Link` headers.',
            focus: ['tool', 'api'],
            activeEdges: ['t-a'],
            nodeState: { tool: { tone: 'warn', badge: 'on v1' } },
            packets: [
              { path: ['tool', 'api'], label: 'GET /v1/orders' },
              { path: ['api', 'tool'], label: '200 + warning', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'HTTP response headers', content: 'HTTP/1.1 200 OK\nDeprecation: @1796083200\nSunset: Wed, 31 Mar 2027 23:59:59 GMT\nLink: <https://developer.grocer.example/v2-migration>;\n      rel="deprecation"; type="text/html"' }],
          },
          {
            title: 'Every v1 call is counted',
            caption: 'The API records which key called which version. Now the team can see exactly who still depends on v1, and how much.',
            focus: ['api', 'logs'],
            activeEdges: ['a-l'],
            nodeState: { logs: { badge: 'v1: 2 keys' } },
            packets: [{ path: ['api', 'logs'], label: 'v1 call', tone: 'data' }],
            inspect: [{ label: 'v1 usage, first week of December', content: 'key               calls\nsk_meera_tool     7\nsk_meera_backup   1' }],
          },
          {
            title: 'Meera moves her tool to v2',
            caption: 'The team emails the owners of both keys a link to the migration guide. Meera changes her tool to call v2 and read `totalPaise`. The v2 response carries no warnings.',
            focus: ['tool', 'api'],
            activeEdges: ['t-a'],
            nodeState: { tool: { tone: 'ok', badge: 'on v2' } },
            packets: [
              { path: ['tool', 'api'], label: 'GET /v2/orders' },
              { path: ['api', 'tool'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'v2 response body', content: '{ "data": [ { "id": 88412, "totalPaise": 45000, … } ] }' }],
          },
          {
            title: 'One key is left',
            caption: 'In March, the logs still show one v1 caller: `sk_meera_backup`, a Sunday backup script Meera forgot about. The team reminds her, but the script keeps running as it is.',
            focus: ['logs'],
            nodeState: { logs: { tone: 'warn', badge: 'v1: 1 key' }, tool: { tone: 'ok', badge: 'on v2' } },
            inspect: [{ label: 'v1 usage, March', content: 'key               calls\nsk_meera_backup   4' }],
          },
          {
            title: 'After the sunset',
            caption: 'On Sunday 4 April, after the sunset, the script calls v1 once more. v1 now answers `410 Gone`, meaning it’s gone and isn’t expected back. The error body says why, and where the new version is.',
            focus: ['job', 'api'],
            activeEdges: ['j-a'],
            nodeState: { api: { badge: 'v1 sunset' }, job: { tone: 'error', badge: '410' } },
            packets: [
              { path: ['job', 'api'], label: 'GET /v1/orders' },
              { path: ['api', 'job'], label: '410 Gone', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 410 Gone\nContent-Type: application/problem+json\n\n{ "type": "https://api.grocer.example/problems/version-retired",\n  "title": "API version retired",\n  "status": 410,\n  "detail": "v1 was retired on 31 March 2027. Use /v2/orders.",\n  "docs": "https://developer.grocer.example/v2-migration" }' }],
          },
          {
            title: 'A clear failure, quickly fixed',
            caption: 'Meera sees the message in the script’s log and changes one URL. The failure was loud, clear and expected, instead of silent ₹0 totals. Once v1 calls stay at zero, the team deletes the v1 code.',
            focus: ['job', 'api', 'logs'],
            activeEdges: ['j-a', 'a-l'],
            nodeState: { job: { tone: 'ok', badge: 'on v2' }, logs: { tone: 'ok', badge: 'v1: 0 keys' } },
            packets: [
              { path: ['job', 'api'], label: 'GET /v2/orders' },
              { path: ['api', 'job'], label: '200 OK', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice what made this calm. The warning arrived months early, on every response. The logs showed who was left, so nobody had to guess. And the final failure explained itself. **A version should end with a date, a reminder and a clear error, never with silence.**',
    },
    {
      kind: 'think',
      question: 'GitHub says each previous REST API version stays supported for at least 24 months after a new one is released. Why would an API owner promise something so long, when keeping old versions costs real work?',
      answer: 'Because clients move slowly, and not out of laziness. A mobile app version stays on people’s phones for months. A partner’s integration may be owned by a team that’s busy with other work, or that has moved on. A long, published window lets everyone plan the move into normal work, instead of a rushed fix.\n\nThe cost is real: every supported version is code to test, run and secure. That’s why teams try to make most changes additive, so new versions are rare. It’s also why Stripe, as it described in 2017, writes its code for the current version only. Small modules then convert each response back to the older version a client is pinned to, instead of keeping separate copies of old code.',
    },
    { kind: 'heading', text: 'Errors a client can act on' },
    {
      kind: 'text',
      text: 'The last thing that hurt Meera was the message itself: `500`, "Something went wrong". Was it her fault or theirs? Should she retry now, later, or never? Her tool couldn’t tell, so it gave up.\n\nA useful error answers three questions. Whose problem is it? The status code’s first digit says that: `4xx` means the request, `5xx` means the server. What exactly went wrong? A stable, machine-readable type that code can check. And what should happen next? A sentence for the developer, plus hints such as how long to wait.',
    },
    {
      kind: 'text',
      text: 'You could invent your own error shape, and many APIs do. But there’s a standard one: **Problem Details**, RFC 9457 (2023), which replaced the older RFC 7807. Here’s Meera’s tool asking for a day that doesn’t exist:',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'A Problem Details error body. `errors` is an extension member added by this API.',
      code: 'GET /v2/orders?status=delivered&day=2026-11-31 HTTP/1.1\nHost: api.grocer.example\n\nHTTP/1.1 400 Bad Request\nContent-Type: application/problem+json\n\n{\n  "type": "https://api.grocer.example/problems/invalid-parameter",\n  "title": "A query parameter is invalid",\n  "status": 400,\n  "detail": "day must be a real calendar date; 2026-11-31 is not.",\n  "instance": "/requests/req_7f3k2",\n  "errors": [ { "parameter": "day", "reason": "not_a_date" } ]\n}',
    },
    {
      kind: 'text',
      text: 'Go through the fields. `type` is a URI that names the kind of problem. It’s the stable value code checks: "if the type is invalid-parameter, show the field error". `title` is a short summary that stays the same for every problem of that type. `detail` explains this particular occurrence, in words that help the client fix it. `status` repeats the HTTP status code. `instance` identifies this occurrence, handy when Meera emails support.\n\nThe RFC allows extra members like `errors`, and says clients must ignore members they don’t recognize. The body uses its own media type, `application/problem+json`. And never put stack traces or SQL in an error body: they help attackers more than clients.',
    },
    {
      kind: 'text',
      text: 'The status code tells a client’s code what to do next, before it reads any body. A well-behaved client treats them roughly like this:',
    },
    {
      kind: 'table',
      columns: ['Status', 'What the client should do'],
      rows: [
        ['`400 Bad Request`, `422 Unprocessable Content`', 'Fix the request. Sending it again unchanged gives the same answer.'],
        ['`401 Unauthorized`', 'Get a fresh token or credentials, then try again.'],
        ['`403 Forbidden`', 'Stop. This caller isn’t allowed to do this.'],
        ['`404 Not Found`, `410 Gone`', 'Stop. `410` adds that it’s gone and likely won’t come back, as with a retired version.'],
        ['`409 Conflict`', 'Read the current state again, then decide whether to retry.'],
        ['`429 Too Many Requests`', 'This client is sending too fast. Wait as long as `Retry-After` says, if it’s there, then retry.'],
        ['`503 Service Unavailable`', 'The server is overloaded or down for maintenance, for a while. Wait as `Retry-After` says, if it’s there, then retry with backoff.'],
        ['`500 Internal Server Error`', 'Probably a bug. Retry at most once, and only if the request is safe to repeat.'],
      ],
    },
    {
      kind: 'text',
      text: '`Retry-After` holds either a number of seconds (`Retry-After: 30`) or an HTTP date. The header is optional on both, so a client needs a sensible wait of its own too. Note the difference between the last few rows. A `429` says "*you* are sending too much": the limit is about this caller. A `503` says "*we* can’t cope right now", whoever you are. Rate limits and their headers get a full lesson in [Rate Limiting](lesson:rate-limiting). Waiting between retries, called backoff, is in [Timeouts, Retries and Backoff](lesson:timeouts-retries-and-backoff).',
    },
    {
      kind: 'text',
      text: 'One question remains. Retrying a `GET` is harmless. But what if Meera’s tool sends `POST /v2/refunds`, times out, and can’t tell whether the refund was created? Retrying could refund the customer twice. The answer is the cheque number from the bank: an **idempotency key**. The client sends a unique key with the request, and the server remembers the result for that key. A retry with the same key gets the saved answer instead of a second refund.',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'The same key on every retry of this one refund.',
      code: 'POST /v2/refunds HTTP/1.1\nHost: api.grocer.example\nIdempotency-Key: 3b8f6c1e-2a4d-4f0b-9e7a-5c1d2e3f4a6b\nContent-Type: application/json\n\n{ "orderId": 88412, "amountPaise": 45000 }',
    },
    {
      kind: 'text',
      text: 'How the server stores the key, and what it does when a retry arrives early or with a different body, is the subject of [Delivery Guarantees and Idempotency](lesson:delivery-guarantees-and-idempotency).\n\n**A good error says whose fault it is, what went wrong, and what to do next.**',
    },
  ],
  takeaways: [
    'Page with an opaque **page token**, not an offset. Inside it, keep a **unique** sort key (such as `created_at` plus `id`), and fetch one extra row to know if there’s a next page.',
    'Offer a fixed set of filters and sorts backed by indexes, tie each token to its query, and give `limit` a default and a maximum.',
    '**Additive changes are safe; removing, renaming or redefining is breaking.** Clients should ignore fields they don’t know.',
    'Put the version in the path, a header or the media type. End old versions with `Deprecation` and `Sunset` headers, usage logs, reminders and finally a clear `410`.',
    'Return errors as **Problem Details** (`application/problem+json`) with the right status code, and `Retry-After` on `429` and `503`. Make unsafe requests retryable with an **idempotency key**.',
  ],
  explainIt:
    'For list endpoints I use cursor pagination with an opaque page token. Inside the token is the last item’s sort key plus its id as a tiebreaker, so no row is skipped or repeated. I fetch one extra row to know whether there’s another page, and I cap the page size. I keep changes additive where I can. A breaking change gets a new version, in the URL or a header. The old version is deprecated with Deprecation and Sunset headers, I watch usage logs and contact whoever is left, and after the sunset it returns 410. Errors use Problem Details with accurate status codes, and Retry-After on 429 and 503. For POST requests that clients may retry, I accept an Idempotency-Key.',
  references: [
    {
      title: 'RFC 9457: Problem Details for HTTP APIs',
      url: 'https://www.rfc-editor.org/rfc/rfc9457',
      source: 'IETF',
      note: 'The standard error body: type, title, status, detail, instance and extension members. Short and readable.',
    },
    {
      title: 'RFC 9745: The Deprecation HTTP Response Header Field',
      url: 'https://www.rfc-editor.org/rfc/rfc9745',
      source: 'IETF',
      note: 'How to announce that an endpoint is deprecated, and how it relates to the Sunset header (2025).',
    },
    {
      title: 'RFC 8594: The Sunset HTTP Header Field',
      url: 'https://www.rfc-editor.org/rfc/rfc8594',
      source: 'IETF',
      note: 'The header that tells clients when an endpoint is expected to stop answering.',
    },
    {
      title: 'AIP-158: Pagination',
      url: 'https://google.aip.dev/158',
      source: 'Google API Improvement Proposals',
      note: 'Google’s rules for page tokens, page sizes and changing filters between pages.',
    },
    {
      title: 'How API versioning works',
      url: 'https://docs.stripe.com/api-versions',
      source: 'Stripe documentation',
      note: 'A real versioning policy: date-based versions, a per-request header, and a list of backward-compatible changes.',
    },
  ],
});
