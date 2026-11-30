import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const app: DiagramNode = {
  id: 'app',
  label: 'Mobile app',
  sublabel: 'profile screen',
  kind: 'mobile',
  x: 100,
  y: 140,
  w: 140,
  info: 'A phone app showing a user’s profile: their name and avatar, their three latest posts, and three of their followers.',
};

const restApi: DiagramNode = {
  id: 'api',
  label: 'REST API',
  sublabel: 'api.example.com',
  kind: 'server',
  x: 520,
  y: 140,
  w: 150,
  info: 'A REST API with one URL per resource: `/users/42`, `/users/42/posts`, `/users/42/followers`. Each returns a fixed shape decided by the server.',
};

const gqlApi: DiagramNode = {
  id: 'gql',
  label: 'GraphQL API',
  sublabel: 'POST /graphql',
  kind: 'server',
  x: 420,
  y: 140,
  w: 150,
  info: 'A GraphQL server with a single endpoint. It reads the query and runs a **resolver** function for each requested field. (These have nothing to do with DNS resolvers.) It returns exactly the fields asked for.',
};

const db: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'same data center',
  kind: 'database',
  x: 690,
  y: 140,
  w: 150,
  info: 'Where users, posts and follows are stored. It sits next to the API server, so each query is a short trip inside the data center.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'So far, the client has been a browser asking for web pages. But most traffic today is programs talking to programs: a mobile app asking for data, a web page loading JSON, or one backend service calling another. A backend service is a program that runs on the company’s servers, behind the app. For that to work, both sides must agree exactly what can be asked and what comes back.\n\nThat agreement is an **API**. This lesson covers the three styles you will meet most often (REST, GraphQL and gRPC), how they differ, and when each one fits.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'An API is like a restaurant menu. It lists what you can order and what you will get, without telling you how the kitchen works. The kitchen can change its recipes or staff, and as long as the menu stays the same, customers are unaffected.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'API', meaning: 'Application Programming Interface: the contract that says which requests a program accepts and what it returns.' },
        { term: 'Endpoint', meaning: 'One address you can call, such as `GET /users/42`.' },
        { term: 'Resource', meaning: 'A thing the API exposes, identified by a URL: a user, a post, an order.' },
        { term: 'Schema', meaning: 'A formal description of the data types and operations an API offers, which tools can check and generate code from.' },
        { term: 'Over-fetching / under-fetching', meaning: 'Getting more data than you need from an endpoint, or needing several calls because one endpoint does not return enough.' },
      ],
    },
    { kind: 'heading', text: 'An API is a contract' },
    {
      kind: 'text',
      text: 'Once other programs depend on an API, changing it carelessly breaks them. Removing a field or renaming an endpoint can crash an app that thousands of people have installed and will not update for weeks. Adding a new optional field is usually safe. So good APIs are designed deliberately, documented, and changed with care.',
    },
    { kind: 'heading', text: 'REST: resources and HTTP verbs' },
    {
      kind: 'text',
      text: '**REST** (Representational State Transfer) is a style built directly on HTTP. You model your data as **resources**, each with its own URL made of nouns, and use the HTTP methods you already know as the verbs. Status codes report the outcome, and data is usually sent as JSON.',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'A REST API for posts: nouns in the URL, the method says what to do',
      code: 'GET    /users/42/posts?limit=3   list a user’s latest posts   -> 200\nPOST   /users/42/posts           create a post                -> 201\nGET    /posts/901                read one post                -> 200\nPATCH  /posts/901                change part of a post        -> 200\nDELETE /posts/901                delete a post                -> 204',
    },
    {
      kind: 'list',
      items: [
        '**Nouns, not verbs, in URLs.** `POST /posts`, not `POST /createPost`. The method already says what happens.',
        '**Stateless.** Each request carries everything the server needs, including credentials in a header such as `Authorization`. The server does not rely on remembering earlier requests from that client, so any server can answer any request. This matters for scaling: see [Stateless Services and Sessions](lesson:stateless-services-and-sessions).',
        '**Status codes mean what HTTP says.** `201` for created, `404` for missing, `409` for a conflict, so clients and tools can react without reading the body.',
        '**Cacheable reads.** A `GET` to a URL can be cached by browsers and other HTTP caches using headers like `Cache-Control`.',
        '**Versioning.** When a change would break clients, publish a new version and keep the old one running while clients move over. The version most often goes in the path (`/v2/users/42`), or in a header. For example, GitHub’s REST API reads the version from an `X-GitHub-Api-Version` header holding a date such as `2022-11-28`. GitHub says each previous version stays supported for at least 24 months after a new one is released ([GitHub docs](https://docs.github.com/en/rest/about-the-rest-api/api-versions)).',
      ],
    },
    { kind: 'heading', text: 'Pagination: offset or cursor' },
    {
      kind: 'text',
      text: 'A list endpoint cannot return a million posts at once, so it returns one page at a time, like a feed that loads 20 posts and fetches more as you scroll. There are two common ways to ask for the next page. Both use the **query string**. That is the part of the URL after `?`, which carries extra options as `name=value` pairs joined by `&`.',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'Offset pagination (top) and cursor pagination (bottom). The cursor is a token chosen by the server. This one is just `{"id":901}`, the last post seen, encoded as URL-safe text.',
      code: 'GET /posts?limit=20&offset=40\n  -> posts 41 to 60\n\nGET /posts?limit=20&after=eyJpZCI6OTAxfQ\n  -> the 20 posts after the last one you saw\n  -> response includes "nextCursor" for the following page',
    },
    {
      kind: 'table',
      columns: ['Aspect', 'Offset (`?offset=40`)', 'Cursor (`?after=…`)'],
      rows: [
        ['How it works', 'Skip the first N items, return the next page', 'Return items after a bookmark (the cursor) that points at the last item seen'],
        ['Jump to page 50', 'Easy', 'Not possible; you can only go forward (or back) from a cursor'],
        ['New items added while paging', 'Items shift, so you can see one twice or miss one', 'Stable: the bookmark stays put'],
        ['Deep pages', 'Get slower: the database still has to step over all the skipped rows', 'Stay fast when the cursor column is indexed (an index is a sorted lookup structure, like the index at the back of a book; see [Database Indexes](lesson:database-indexes))'],
        ['Good for', 'Small, fairly static lists; admin tables with page numbers', 'Feeds, timelines and large or fast-changing lists'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Stripe’s API uses cursor pagination for its list endpoints. You pass `limit` (1 to 100) and `starting_after`, set to the ID of the last object you received. Each response includes `has_more`, which says whether another page exists ([Stripe docs](https://docs.stripe.com/api/pagination)).',
    },
    { kind: 'heading', text: 'The cost of fixed endpoints' },
    {
      kind: 'text',
      text: 'In REST, the server decides what each endpoint returns. That is simple and predictable, but a screen often needs data from several resources. Step through what the profile screen of a mobile app has to do.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Loading a profile screen with REST',
        width: 800,
        height: 280,
        nodes: [app, restApi],
        edges: [{ id: 'a-api', from: 'app', to: 'api' }],
        steps: [
          {
            title: 'The screen needs three things',
            caption: 'The profile screen shows the user’s name and avatar, their three latest post titles, and three follower avatars. Each lives behind a different REST endpoint.',
            focus: ['app'],
            inspect: [{ label: 'What the screen needs', content: 'user 42:    name, avatar\nposts:      latest 3, title only\nfollowers:  3, avatar only' }],
          },
          {
            title: 'Request 1: the user',
            caption: 'The app asks for the user resource.',
            activeEdges: ['a-api'],
            nodeState: { app: { badge: 'round trip 1' } },
            packets: [{ path: ['app', 'api'], label: 'GET /users/42' }],
            inspect: [{ label: 'Request', content: 'GET /users/42 HTTP/1.1\nHost: api.example.com\nAccept: application/json' }],
          },
          {
            title: 'Response 1: more than needed',
            caption: 'The server returns the full user object, because that is what this endpoint always returns. The screen needed two fields and received many more. This is **over-fetching**: wasted bytes on a mobile connection.',
            activeEdges: ['a-api'],
            nodeState: { app: { tone: 'warn', badge: 'over-fetched' } },
            packets: [{ path: ['api', 'app'], label: '200 OK', tone: 'response' }],
            inspect: [
              {
                label: 'Response body',
                content: '{\n  "id": 42,\n  "name": "Asha",\n  "avatarUrl": "https://img.example.com/42.jpg",\n  "email": "asha@example.com",\n  "bio": "Climber, coffee, maps.",\n  "createdAt": "2024-03-01T09:12:00Z",\n  "settings": { … },\n  … 9 more fields\n}',
              },
            ],
          },
          {
            title: 'Request 2: the posts',
            caption: 'The user resource did not include posts, so the app makes a second request to another endpoint.',
            activeEdges: ['a-api'],
            nodeState: { app: { badge: 'round trip 2' } },
            packets: [{ path: ['app', 'api'], label: 'GET …/posts' }],
            inspect: [{ label: 'Request', content: 'GET /users/42/posts?limit=3 HTTP/1.1\nHost: api.example.com' }],
          },
          {
            title: 'Response 2',
            caption: 'Three posts arrive, each with its full body text, image list and counts, although the screen shows only the titles.',
            activeEdges: ['a-api'],
            nodeState: { app: { badge: 'round trip 2' } },
            packets: [{ path: ['api', 'app'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'Response body (shortened)', content: '[\n  { "id": 903, "title": "Sunrise climb", "body": "…" },\n  { "id": 902, "title": "New boots", "body": "…" },\n  { "id": 901, "title": "Map of the crag", "body": "…" }\n]' }],
          },
          {
            title: 'Request 3: the followers',
            caption: 'Still missing: the follower avatars. A third request.',
            activeEdges: ['a-api'],
            nodeState: { app: { badge: 'round trip 3' } },
            packets: [{ path: ['app', 'api'], label: 'GET …/followers' }],
            inspect: [{ label: 'Request', content: 'GET /users/42/followers?limit=3 HTTP/1.1\nHost: api.example.com' }],
          },
          {
            title: 'Response 3',
            caption: 'The followers arrive, each as a full user object again.',
            activeEdges: ['a-api'],
            nodeState: { app: { badge: 'round trip 3' } },
            packets: [{ path: ['api', 'app'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'Three round trips to draw one screen',
            caption: 'Needing several calls because no single endpoint returns enough is **under-fetching**. Here the app could send the three requests at the same time. But when one call needs data from another, such as post IDs to fetch comments, it must wait. On a mobile network, each extra round trip can add 100 ms or more.',
            focus: ['app'],
            nodeState: { app: { tone: 'ok', badge: 'rendered', note: '3 requests, many unused fields' } },
          },
        ],
      },
    },
    { kind: 'heading', text: 'GraphQL: the client chooses the fields' },
    {
      kind: 'text',
      text: '**GraphQL** is a query language for APIs, created at Facebook and released publicly in 2015. The server publishes a **schema** of types and how they connect. The client sends a **query** to a single endpoint, usually `POST /graphql`, naming exactly the fields it wants, nested as deep as it needs. Writes are called **mutations**. Live updates are called **subscriptions**: the server pushes changes over a connection that stays open, such as a WebSocket (see [Real-Time](lesson:real-time-communication)).',
    },
    {
      kind: 'code',
      language: 'graphql',
      caption: 'One query for the whole profile screen',
      code: 'query ProfileScreen {\n  user(id: 42) {\n    name\n    avatarUrl\n    posts(limit: 3) {\n      title\n    }\n    followers(limit: 3) {\n      avatarUrl\n    }\n  }\n}',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Loading the same screen with GraphQL',
        width: 800,
        height: 280,
        nodes: [app, gqlApi, db],
        edges: [
          { id: 'a-g', from: 'app', to: 'gql' },
          { id: 'g-d', from: 'gql', to: 'db' },
        ],
        steps: [
          {
            title: 'One query describes the screen',
            caption: 'The app writes a single query that lists every field the screen needs, and nothing else.',
            focus: ['app'],
            inspect: [{ label: 'Query', content: 'user(id: 42) {\n  name  avatarUrl\n  posts(limit: 3) { title }\n  followers(limit: 3) { avatarUrl }\n}' }],
          },
          {
            title: 'Send it to the one endpoint',
            caption: 'The query travels in the body of a `POST` to `/graphql`. Every query, for every screen, goes to this same URL.',
            focus: ['app', 'gql'],
            activeEdges: ['a-g'],
            nodeState: { app: { badge: 'round trip 1' } },
            packets: [{ path: ['app', 'gql'], label: 'POST /graphql' }],
          },
          {
            title: 'The server resolves each field',
            caption: 'For each field in the query, the server runs a **resolver**, a function that knows how to fetch that field. (It has nothing to do with DNS resolvers.) Here three resolvers query the database. These trips stay inside the data center, where a round trip takes around half a millisecond rather than 100 ms.',
            focus: ['gql', 'db'],
            activeEdges: ['g-d'],
            nodeState: { gql: { tone: 'busy', badge: 'resolving' }, app: { badge: 'round trip 1' } },
            packets: [
              { path: ['gql', 'db'], label: 'user', tone: 'data' },
              { path: ['gql', 'db'], label: 'posts', tone: 'data', delay: 0.4 },
              { path: ['gql', 'db'], label: 'followers', tone: 'data', delay: 0.8 },
            ],
          },
          {
            title: 'The database answers',
            caption: 'Rows come back for each resolver. The server keeps only the fields the query asked for.',
            focus: ['gql', 'db'],
            activeEdges: ['g-d'],
            nodeState: { gql: { tone: 'busy', badge: 'resolving' }, app: { badge: 'round trip 1' } },
            packets: [
              { path: ['db', 'gql'], label: 'rows', tone: 'data' },
              { path: ['db', 'gql'], label: 'rows', tone: 'data', delay: 0.4 },
              { path: ['db', 'gql'], label: 'rows', tone: 'data', delay: 0.8 },
            ],
          },
          {
            title: 'One response in exactly that shape',
            caption: 'The response mirrors the query: same nesting, same fields, nothing extra.',
            focus: ['app', 'gql'],
            activeEdges: ['a-g'],
            packets: [{ path: ['gql', 'app'], label: '200 OK', tone: 'response' }],
            inspect: [
              {
                label: 'Response body',
                content: '{ "data": { "user": {\n  "name": "Asha",\n  "avatarUrl": "https://img.example.com/42.jpg",\n  "posts": [ { "title": "Sunrise climb" },\n             { "title": "New boots" },\n             { "title": "Map of the crag" } ],\n  "followers": [ { "avatarUrl": "…/7.jpg" },\n                 { "avatarUrl": "…/19.jpg" },\n                 { "avatarUrl": "…/23.jpg" } ]\n} } }',
              },
            ],
          },
          {
            title: 'One round trip, no wasted fields',
            caption: 'The screen is drawn after a single round trip from the phone. The multiple fetches still happen, but on the server, close to the data. That is the core idea of GraphQL.',
            focus: ['app'],
            nodeState: { app: { tone: 'ok', badge: 'rendered', note: '1 request, only needed fields' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'REST APIs can soften these problems with extras, such as a `fields` parameter or a custom endpoint for one screen. GraphQL makes asking for exactly what you need the normal way of working. It solves over- and under-fetching, and lets each client (web, iOS, Android) ask for what its own screens need without new endpoints. The flexibility has costs:',
    },
    {
      kind: 'list',
      items: [
        '**HTTP caching gets harder.** Most queries are `POST` requests to one URL. A shared HTTP cache is a caching server between users and the API, such as a [CDN](lesson:content-delivery-networks). Browsers and shared caches cannot cache these queries the way they cache `GET /users/42`. Clients usually keep their own cache instead.',
        '**The N+1 query problem.** Ask for 20 posts and each post’s author, and a naive server runs 1 query for the posts plus 20 more, one per author. The usual fix is batching: collect the 20 author IDs and load them in one query.',
        '**Expensive queries.** A client can ask for deeply nested data (followers of followers of followers…) in one request. Servers need limits on query depth and complexity, timeouts, or a list of pre-approved queries. GitHub’s public GraphQL API, for example, gives every query a cost in points and allows 5,000 points per hour per user. It rejects any call that requests more than 500,000 nodes (objects) in total. It also stops any request that takes longer than 10 seconds ([GitHub docs](https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api)).',
        '**Errors look different.** A GraphQL server often replies `200 OK` even when part of the query failed. It lists the problems in an `errors` field in the body. Monitoring that only counts HTTP status codes will miss them.',
      ],
    },
    { kind: 'heading', text: 'gRPC: calling functions on another service' },
    {
      kind: 'text',
      text: '**gRPC** is an open-source framework, first developed at Google, for **remote procedure calls** (RPC). An RPC calls a function that runs on another machine as if it were local. **Protocol Buffers** is Google’s format for describing structured messages and encoding them compactly. You describe services and messages in a `.proto` file using Protocol Buffers. A code generator then produces client and server code in many languages. Messages are sent in a compact binary format over **HTTP/2**.\n\nAccording to the project’s own site, Google had used an internal RPC system called Stubby to connect its services for over a decade. In March 2015, it decided to build the next version of Stubby as open source, and that became gRPC ([About gRPC](https://grpc.io/about/)).',
    },
    {
      kind: 'code',
      language: 'protobuf',
      caption: 'profile.proto: the contract both sides are generated from',
      code: 'syntax = "proto3";\n\npackage profile.v1;\n\nservice ProfileService {\n  rpc GetProfile (GetProfileRequest) returns (Profile);\n  rpc WatchFollowers (GetProfileRequest) returns (stream FollowerEvent);\n}\n\nmessage GetProfileRequest {\n  int64 user_id = 1;\n}\n\nmessage Profile {\n  int64 id = 1;\n  string name = 2;\n  string avatar_url = 3;\n}\n\nmessage FollowerEvent {\n  int64 follower_id = 1;\n  string name = 2;\n}',
    },
    {
      kind: 'list',
      items: [
        '**Compact and fast to parse.** On the wire, fields are identified by their numbers (`= 1`, `= 2`), not their names, so messages are smaller than the equivalent JSON.',
        '**Generated, typed clients.** Calling another service looks like calling a local function, such as `client.GetProfile({ user_id: 42 })`. Some languages, such as Go or Java, are statically typed: every value’s type is declared and checked before the program runs. In those languages, mismatches are caught when the code is compiled, not in production, the live system that real users depend on.',
        '**Streaming built in.** Besides one request and one response, a call can stream many messages from the server (`WatchFollowers` above), from the client, or in both directions at once.',
        '**Built for service-to-service traffic.** A deadline says how long the caller is willing to wait. Features like deadlines make it a popular choice inside a backend.',
        '**Limited browser support.** Browsers do not give web pages the low-level control over HTTP/2 that gRPC needs. So web apps use a variant called **gRPC-Web**. A proxy, which is a server in the middle, translates between the two. The binary messages are also harder to inspect by hand than JSON.',
      ],
    },
    { kind: 'heading', text: 'Side by side' },
    {
      kind: 'table',
      columns: ['Aspect', 'REST', 'GraphQL', 'gRPC'],
      rows: [
        ['Model', 'Resources with URLs, HTTP methods as verbs', 'A typed schema; clients send queries', 'Services with functions, defined in `.proto` files'],
        ['Data format', 'Usually JSON', 'JSON', 'Protocol Buffers (binary)'],
        ['Transport', 'HTTP (any version)', 'HTTP, usually `POST` to one endpoint', 'HTTP/2'],
        ['Response shape decided by', 'The server, per endpoint', 'The client, per query', 'The `.proto` contract'],
        ['HTTP caching', 'Works naturally for `GET`', 'Harder; usually done in the client', 'Not through standard HTTP caches'],
        ['Streaming', 'Not built in (see [Real-Time](lesson:real-time-communication))', 'Subscriptions, usually over WebSockets', 'Built in, in both directions'],
        ['Browser support', 'Native', 'Native', 'Needs gRPC-Web and a proxy'],
        ['Typical fit', 'Public APIs, simple create/read/update/delete', 'Apps with many varied screens or client types', 'Internal calls between backend services'],
      ],
    },
    { kind: 'heading', text: 'When to use each' },
    {
      kind: 'list',
      items: [
        '**Choose REST** as the default, especially for public APIs. Every language and tool can call it, it is easy to debug with `curl`, and HTTP caching works out of the box.',
        '**Choose GraphQL** when many different clients need different slices of related data, and round trips or over-fetching are hurting. This is typical for mobile apps and rich web front ends. Budget for query limits, batching and client-side caching.',
        '**Choose gRPC** for traffic between your own backend services, where speed, strict contracts and streaming matter and you control both ends.',
        'Mixing is normal: a system can expose REST or GraphQL to the outside world and use gRPC internally. Splitting a backend into services is covered in [Monoliths and Microservices](lesson:monoliths-and-microservices).',
      ],
    },
    {
      kind: 'think',
      question: 'You are building an API that thousands of outside developers will use from all kinds of languages, scripts and browsers. Would you pick REST, GraphQL or gRPC?',
      answer:
        'REST is usually the safest choice. Outside developers can call it from any language with a plain HTTP library or `curl`. They can read the JSON responses directly and benefit from HTTP caching. The familiar status codes make errors easy to handle. gRPC would force every developer to use generated code and a proxy in browsers. GraphQL is a reasonable option if the data is highly connected and clients need very different views of it. But then you must protect the server against expensive queries from people you do not control.',
    },
  ],
  takeaways: [
    'An API is a contract between programs. Breaking changes break clients, so change it deliberately and version it when needed.',
    '**REST** models resources as URLs and uses HTTP methods and status codes. It is stateless, simple and cache-friendly, but fixed endpoints can over-fetch or need several round trips.',
    'For lists, **cursor pagination** stays fast and stable on large or changing data. **Offset pagination** is simpler and allows jumping to a page.',
    '**GraphQL** lets the client request exactly the fields it needs from one endpoint, at the cost of harder caching, N+1 queries and the need for query limits.',
    '**gRPC** uses Protocol Buffers over HTTP/2 with generated clients and streaming. It works best between internal services but needs gRPC-Web and a proxy in browsers.',
  ],
  explainIt:
    'An API is the contract that says what a program accepts and returns. REST exposes resources as URLs and uses HTTP methods and status codes. That makes it simple, stateless and easy to cache, so it is my default for public APIs. When a screen needs data from several resources, REST can mean several round trips and extra fields. GraphQL solves this by letting the client ask for exactly the fields it needs in one query. The cost is harder caching, N+1 queries and the need to limit expensive queries. Between internal services I would consider gRPC. It uses compact Protocol Buffers over HTTP/2 with generated clients and streaming, but needs a gRPC-Web proxy for browsers.',
  references: [
    {
      title: 'Representational State Transfer (REST)',
      url: 'https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm',
      source: 'Roy Fielding, doctoral dissertation (2000), chapter 5',
      note: 'Where the term REST comes from. Academic, but short and readable.',
    },
    {
      title: 'Learn',
      url: 'https://graphql.org/learn/',
      source: 'graphql.org',
      note: 'The official introduction to schemas, queries and mutations.',
    },
    {
      title: 'About gRPC',
      url: 'https://grpc.io/about/',
      source: 'grpc.io',
      note: 'The project’s own account of where gRPC came from and what it is for.',
    },
    {
      title: 'Pagination',
      url: 'https://docs.stripe.com/api/pagination',
      source: 'Stripe API reference',
      note: 'A clean, real example of cursor pagination in a public REST API.',
    },
    {
      title: 'Rate limits and query limits for the GraphQL API',
      url: 'https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api',
      source: 'GitHub Docs',
      note: 'How a large public GraphQL API protects itself from expensive queries.',
    },
  ],
});
