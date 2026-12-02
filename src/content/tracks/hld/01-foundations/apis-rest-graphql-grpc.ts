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
  info: 'The photo app on Asha’s phone, showing her profile: her name and avatar, her three latest posts, and three of her followers.',
};

const restApi: DiagramNode = {
  id: 'api',
  label: 'REST API',
  sublabel: 'api.example.com',
  kind: 'server',
  x: 520,
  y: 140,
  w: 150,
  info: 'A REST API with one URL per resource: `/users/42`, `/users/42/posts`, `/users/42/followers`. Each one returns a fixed shape that the server decides.',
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
      text: 'Asha opens a photo-sharing app on the metro and taps her profile. In under a second the screen fills: her name and picture, her three latest posts, and three small circles for her followers. But the app on her phone had none of that. It had to ask a program on the company’s servers, and get the answers back in a shape it could draw.\n\nA lot of traffic looks like this: programs talking to programs. A mobile app asks for data, a web page loads JSON, one backend service calls another. A backend service is a program that runs on the company’s servers, behind the app. For any of this to work, both sides must agree exactly what can be asked and what comes back. That agreement is an **API**, and three styles of it come up again and again: REST, GraphQL and gRPC.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A menu or a buffet',
      text: 'An API is like a restaurant’s menu card. It lists what you can order and what you’ll get, without showing how the kitchen works.\n\nOrdering comes in two styles. Order the thali and it arrives the way the kitchen plates it: rice, dal, two sabzis, roti, curd and a sweet, even if you only wanted dal and roti. Want a lassi too? That’s another order and another wait. At a buffet, you fill one plate with exactly what you want. REST works like the fixed menu, GraphQL like the buffet.',
    },
    {
      kind: 'table',
      columns: ['At the restaurant', 'In an API'],
      rows: [
        ['A fixed dish, plated the kitchen’s way', 'A REST endpoint that always returns the same shape'],
        ['The whole thali when you wanted dal and roti', 'Over-fetching: more data than the screen needs'],
        ['A second order for a lassi, and a second wait', 'Under-fetching: another request, another round trip'],
        ['One buffet plate with exactly what you picked', 'One GraphQL query that names exactly the fields it wants'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'API', meaning: 'Application Programming Interface: the contract that says which requests a program accepts and what it returns.' },
        { term: 'Endpoint', meaning: 'One address you can call, such as `GET /users/42`.' },
        { term: 'Resource', meaning: 'A thing the API exposes, identified by a URL: a user, a post, an order.' },
        { term: 'Schema', meaning: 'A formal description of the data types and operations an API offers, which tools can check and generate code from.' },
      ],
    },
    { kind: 'heading', text: 'An API is a contract' },
    {
      kind: 'text',
      text: 'Say a developer renames the `avatarUrl` field to `photoUrl` on the server one Friday evening. On Saturday, every phone still running last month’s app asks for `avatarUrl`, finds nothing, and shows an empty circle or crashes. Thousands of people have that version installed, and many won’t update for weeks.\n\nAdding a new optional field is usually safe, because old apps simply ignore it. So good APIs are designed deliberately, documented, and changed with care. **Once someone depends on your API, every field in it is a promise.**',
    },
    { kind: 'heading', text: 'REST: resources and HTTP verbs' },
    {
      kind: 'text',
      text: 'REST is the fixed menu. Every kind of thing the app cares about, such as a user, a post or a list of followers, gets its own address, the way each dish has a fixed name. Then you use the HTTP methods you already know as the verbs: `GET` to read, `POST` to create, and so on.\n\nThis style is called **REST** (Representational State Transfer), and it’s built directly on HTTP. Each thing is a **resource** with its own URL, status codes report the outcome, and data usually travels as JSON.',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'A REST API for posts: nouns in the URL, the method says what to do',
      code: 'GET    /users/42/posts?limit=3   list a user’s latest posts   -> 200\nPOST   /users/42/posts           create a post                -> 201\nGET    /posts/901                read one post                -> 200\nPATCH  /posts/901                change part of a post        -> 200\nDELETE /posts/901                delete a post                -> 204',
    },
    {
      kind: 'text',
      text: 'In the last three lines, the URL `/posts/901` stays the same. Only the method changes, and it decides whether the post is read, edited or deleted. A few habits make REST APIs pleasant to use:',
    },
    {
      kind: 'list',
      items: [
        '**Nouns, not verbs, in URLs.** `POST /posts`, not `POST /createPost`. The method already says what happens.',
        '**Stateless.** Each request carries everything the server needs, including credentials in a header such as `Authorization`. The server doesn’t rely on remembering earlier requests from that client, so any server can answer any request. This matters for scaling: see [Stateless Services and Sessions](lesson:stateless-services-and-sessions).',
        '**Status codes mean what HTTP says.** `201` for created, `404` for missing, `409` for a conflict, so clients and tools can react without reading the body.',
        '**Cacheable reads.** A `GET` to a URL can be cached by browsers and other HTTP caches using headers like `Cache-Control`.',
        '**Versioning.** When a change would break clients, publish a new version and keep the old one running while clients move over. The version most often goes in the path (`/v2/users/42`), or in a header. For example, GitHub’s REST API reads the version from an `X-GitHub-Api-Version` header holding a date such as `2022-11-28`. GitHub says each previous version stays supported for at least 24 months after a new one is released ([GitHub docs](https://docs.github.com/en/rest/about-the-rest-api/api-versions)).',
      ],
    },
    { kind: 'heading', text: 'Pagination: offset or cursor' },
    {
      kind: 'text',
      text: 'Asha scrolls her feed. The app shows 20 posts, and as she nears the bottom, it quietly fetches 20 more. A list endpoint can’t return a million posts at once, so it returns one page at a time.\n\nThere are two common ways to ask for the next page. Both use the **query string**: the part of the URL after `?`, which carries extra options as `name=value` pairs joined by `&`.',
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
      kind: 'text',
      text: 'Picture Ravi posting a new photo while Asha is on page two. With offsets, everything shifts down by one, and she sees a post she has already seen. With a cursor, nothing moves. **An offset says "skip 40". A cursor says "after this one", and that bookmark stays put.**',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A new post arrives while Asha scrolls',
        width: 800,
        height: 280,
        nodes: [
          {
            id: 'feed',
            label: 'Asha’s app',
            sublabel: 'feed screen',
            kind: 'mobile',
            x: 110,
            y: 140,
            w: 150,
            info: 'Asha’s phone, loading her feed 20 posts at a time as she scrolls down.',
          },
          {
            id: 'posts',
            label: 'Posts API',
            sublabel: 'api.example.com',
            kind: 'server',
            x: 400,
            y: 140,
            w: 150,
            info: 'Serves the feed newest first, one page at a time, and accepts new posts.',
          },
          {
            id: 'ravi',
            label: 'Ravi’s phone',
            sublabel: 'posts a photo',
            kind: 'mobile',
            x: 690,
            y: 140,
            w: 150,
            info: 'Ravi, posting a new photo at just the wrong moment for offset pagination.',
          },
        ],
        edges: [
          { id: 'f-p', from: 'feed', to: 'posts' },
          { id: 'r-p', from: 'ravi', to: 'posts' },
        ],
        steps: [
          {
            title: 'Asha is on page two',
            caption: 'Posts are numbered in the order they were made, and the feed shows the newest first. Asha has loaded two pages of 20, so she has seen posts 950 down to 911. Now watch what one new post does to her next page.',
            focus: ['feed'],
            nodeState: { feed: { badge: 'seen 40 posts' } },
            inspect: [{ label: 'What Asha has seen', content: 'page 1:  posts 950 … 931\npage 2:  posts 930 … 911' }],
          },
          {
            title: 'Ravi posts a photo',
            caption: 'Ravi’s new post, number 951, goes to the top of the feed. Every older post moves down one place. Post 911, the last one Asha saw, is now in position 41.',
            focus: ['ravi', 'posts'],
            activeEdges: ['r-p'],
            nodeState: { feed: { badge: 'seen 40 posts' } },
            packets: [
              { path: ['ravi', 'posts'], label: 'POST /posts' },
              { path: ['posts', 'ravi'], label: '201 Created', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'The feed now', content: 'position 1:   post 951   (new)\nposition 2:   post 950\n…\nposition 41:  post 911   (was 40)' }],
          },
          {
            title: 'Page three, by offset',
            caption: 'Asha scrolls on, and the app asks for the next page the offset way: skip the first 40 posts, give me the next 20.',
            focus: ['feed', 'posts'],
            activeEdges: ['f-p'],
            nodeState: { feed: { badge: 'seen 40 posts', note: 'waiting…' } },
            packets: [{ path: ['feed', 'posts'], label: 'GET offset=40' }],
            inspect: [{ label: 'HTTP request', content: 'GET /posts?limit=20&offset=40 HTTP/1.1\nHost: api.example.com' }],
          },
          {
            title: 'A post she has already seen',
            caption: 'The server skips 40 posts, but the first 40 now include Ravi’s. So the page starts at position 41: post 911, which Asha already saw at the bottom of page two.',
            focus: ['feed', 'posts'],
            activeEdges: ['f-p'],
            nodeState: { feed: { tone: 'warn', badge: '911 twice' } },
            packets: [{ path: ['posts', 'feed'], label: '20 posts', tone: 'response' }],
            inspect: [{ label: 'Page three (offset)', content: 'post 911   already on page 2\npost 910\npost 909\n…\npost 892' }],
          },
          {
            title: 'Page three, by cursor',
            caption: 'Now replay that same moment with a cursor. The app asks for the 20 posts after post 911, the last one it saw. The cursor is just that bookmark, encoded as URL-safe text.',
            focus: ['feed', 'posts'],
            activeEdges: ['f-p'],
            nodeState: { feed: { badge: 'seen 40 posts', note: 'waiting…' } },
            packets: [{ path: ['feed', 'posts'], label: 'GET after=cursor' }],
            inspect: [
              { label: 'HTTP request', content: 'GET /posts?limit=20&after=eyJpZCI6OTExfQ HTTP/1.1\nHost: api.example.com' },
              { label: 'The cursor, decoded', content: '{"id":911}' },
            ],
          },
          {
            title: 'Exactly the next 20',
            caption: 'The server returns the posts older than 911, so nothing repeats and nothing is skipped. Ravi’s post doesn’t move the bookmark, and Asha will see it when she refreshes the top of her feed.',
            focus: ['feed', 'posts'],
            activeEdges: ['f-p'],
            nodeState: { feed: { tone: 'ok', badge: 'no repeats' } },
            packets: [{ path: ['posts', 'feed'], label: '20 posts', tone: 'response' }],
            inspect: [{ label: 'Page three (cursor)', content: 'post 910\npost 909\n…\npost 891\n\nnextCursor: eyJpZCI6ODkxfQ   ({"id":891})' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Stripe’s API uses cursor pagination for its list endpoints. You pass `limit` (1 to 100) and `starting_after`, set to the ID of the last object you received. Each response includes `has_more`, which says whether another page exists ([Stripe docs](https://docs.stripe.com/api/pagination)).',
    },
    { kind: 'heading', text: 'The cost of fixed endpoints' },
    {
      kind: 'text',
      text: 'Back to Asha’s profile screen. In REST, the server decides what each endpoint returns. That’s simple and predictable, but her screen needs pieces of three different resources. Here’s what the app has to do.',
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
            caption: 'Asha’s profile screen shows her name and avatar, the titles of her three latest posts, and three follower avatars. Each lives behind a different REST endpoint. Count the trips the app has to make.',
            focus: ['app'],
            inspect: [{ label: 'What the screen needs', content: 'user 42:    name, avatar\nposts:      latest 3, title only\nfollowers:  3, avatar only' }],
          },
          {
            title: 'Request 1: the user',
            caption: 'The app asks for the user resource first.',
            activeEdges: ['a-api'],
            nodeState: { app: { badge: 'round trip 1' } },
            packets: [{ path: ['app', 'api'], label: 'GET /users/42' }],
            inspect: [{ label: 'Request', content: 'GET /users/42 HTTP/1.1\nHost: api.example.com\nAccept: application/json' }],
          },
          {
            title: 'Response 1: more than needed',
            caption: 'The server sends the full user object, because that’s what this endpoint always returns. The screen needed two fields and got many more. This is **over-fetching**: the whole thali when you wanted dal and roti, paid for in mobile data.',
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
            caption: 'The user resource didn’t include posts, so the app makes a second request, to another endpoint.',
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
            caption: 'The followers arrive, each as a full user object again, although the screen draws only their avatars.',
            activeEdges: ['a-api'],
            nodeState: { app: { badge: 'round trip 3' } },
            packets: [{ path: ['api', 'app'], label: '200 OK', tone: 'response' }],
            inspect: [{ label: 'Response body (shortened)', content: '[\n  { "id": 7, "name": "Ravi", "avatarUrl": "…/7.jpg",\n    "bio": "…", "createdAt": "…", … },\n  { "id": 19, "name": "Meera", "avatarUrl": "…/19.jpg", … },\n  { "id": 23, "name": "Kabir", "avatarUrl": "…/23.jpg", … }\n]' }],
          },
          {
            title: 'Three round trips to draw one screen',
            caption: 'Needing several calls because no single endpoint returns enough is **under-fetching**. Here the app could send all three requests at once. But when one call needs data from another, such as post IDs to fetch comments, it must wait. On a mobile network, each extra round trip can add 100 ms or more.',
            focus: ['app'],
            nodeState: { app: { tone: 'ok', badge: 'rendered', note: '3 requests, many unused fields' } },
          },
        ],
      },
    },
    { kind: 'heading', text: 'GraphQL: the client chooses the fields' },
    {
      kind: 'text',
      text: 'Now imagine the app could hand the server one list: "Asha’s name and avatar, the titles of her three latest posts, three follower avatars, and nothing else." The server gathers it all and sends back one plate with exactly that. That’s the buffet.\n\nThis is the idea behind **GraphQL**, a query language for APIs created at Facebook and released publicly in 2015. The server publishes a **schema** of types and how they connect. The client sends a **query** to a single endpoint, usually `POST /graphql`, naming exactly the fields it wants, nested as deep as it needs. Writes are called **mutations**. Live updates are called **subscriptions**: the server pushes changes over a connection that stays open, such as a WebSocket (see [Real-Time](lesson:real-time-communication)).',
    },
    {
      kind: 'code',
      language: 'graphql',
      caption: 'One query for the whole profile screen',
      code: 'query ProfileScreen {\n  user(id: 42) {\n    name\n    avatarUrl\n    posts(limit: 3) {\n      title\n    }\n    followers(limit: 3) {\n      avatarUrl\n    }\n  }\n}',
    },
    {
      kind: 'text',
      text: 'The query has the same shape as the screen: a user, and inside it their posts and followers, each with only the fields the screen draws. Here it is on its way.',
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
            caption: 'The app writes a single query that lists every field the screen needs, and nothing else. This time, count the trips from the phone.',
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
            title: 'The user resolver runs first',
            caption: 'For each field in the query, the server runs a **resolver**: a function that knows how to fetch that field. (It has nothing to do with DNS resolvers.) It starts at the top of the query, with `user(id: 42)`, and asks the database for that user.',
            focus: ['gql', 'db'],
            activeEdges: ['g-d'],
            nodeState: { gql: { tone: 'busy', badge: 'resolving' }, app: { badge: 'round trip 1' } },
            packets: [{ path: ['gql', 'db'], label: 'user 42', tone: 'data' }],
            inspect: [{ label: 'SQL query', content: 'SELECT id, name, avatar_url\nFROM users\nWHERE id = 42;' }],
          },
          {
            title: 'The user comes back',
            caption: 'The database returns Asha’s row. This trip stays inside the data center, where a round trip takes about half a millisecond, not the 100 ms or more of a mobile network.',
            focus: ['gql', 'db'],
            activeEdges: ['g-d'],
            nodeState: { gql: { tone: 'busy', badge: 'resolving' }, app: { badge: 'round trip 1' }, db: { badge: '1 row' } },
            packets: [{ path: ['db', 'gql'], label: '1 row', tone: 'data' }],
          },
          {
            title: 'Then posts and followers, together',
            caption: '`posts` and `followers` sit inside `user` in the query, so their resolvers run once the user is known. They don’t depend on each other, so the server can run both at the same time.',
            focus: ['gql', 'db'],
            activeEdges: ['g-d'],
            nodeState: { gql: { tone: 'busy', badge: 'resolving' }, app: { badge: 'round trip 1' } },
            packets: [
              { path: ['gql', 'db'], label: 'posts', tone: 'data' },
              { path: ['gql', 'db'], label: 'followers', tone: 'data', delay: 0.3 },
            ],
            inspect: [
              {
                label: 'Two SQL queries',
                content: 'SELECT title FROM posts\nWHERE user_id = 42\nORDER BY created_at DESC LIMIT 3;\n\nSELECT u.avatar_url FROM follows f\nJOIN users u ON u.id = f.follower_id\nWHERE f.user_id = 42 LIMIT 3;',
              },
            ],
          },
          {
            title: 'Their rows come back',
            caption: 'Rows arrive for both. The server fills in the answer with only the fields the query named, and drops everything else.',
            focus: ['gql', 'db'],
            activeEdges: ['g-d'],
            nodeState: { gql: { tone: 'busy', badge: 'shaping' }, app: { badge: 'round trip 1' }, db: { badge: '3 + 3 rows' } },
            packets: [
              { path: ['db', 'gql'], label: '3 posts', tone: 'data' },
              { path: ['db', 'gql'], label: '3 followers', tone: 'data', delay: 0.3 },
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
            caption: 'The screen is drawn after a single round trip from the phone. The fetching still happened, three database trips in all, but on the server, close to the data. That’s the core idea of GraphQL.',
            focus: ['app'],
            nodeState: { app: { tone: 'ok', badge: 'rendered', note: '1 request, only needed fields' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'REST APIs can soften these problems with extras, such as a `fields` parameter or a custom endpoint for one screen. GraphQL makes asking for exactly what you need the normal way of working. Each client (web, iOS, Android) asks for what its own screens need, without new endpoints. **The phone makes one trip, and the server does the running around.**\n\nBut buffets have their own problems, and so does GraphQL:',
    },
    {
      kind: 'list',
      items: [
        '**HTTP caching gets harder.** Nobody can pre-fill buffet plates, because every plate is different. Most queries are `POST` requests to one URL. A shared HTTP cache is a caching server between users and the API, such as a [CDN](lesson:content-delivery-networks). Browsers and shared caches can’t cache these queries the way they cache `GET /users/42`. Clients usually keep their own cache instead.',
        '**The N+1 query problem.** Ask for 20 posts and each post’s author, and a naive server runs 1 query for the posts plus 20 more, one per author. The usual fix is batching: collect the 20 author IDs and load them in one query.',
        '**Expensive queries.** A guest who piles up ten plates holds up the whole line. A client can ask for deeply nested data (followers of followers of followers…) in one request. Servers need limits on query depth and complexity, timeouts, or a list of pre-approved queries. GitHub’s public GraphQL API, for example, gives every query a cost in points and allows 5,000 points per hour per user. It rejects any call that requests more than 500,000 nodes (objects) in total. It also stops any request that takes longer than 10 seconds ([GitHub docs](https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api)).',
        '**Errors look different.** A GraphQL server often replies `200 OK` even when part of the query failed. It lists the problems in an `errors` field in the body. Monitoring that only counts HTTP status codes will miss them.',
      ],
    },
    { kind: 'heading', text: 'gRPC: calling functions on another service' },
    {
      kind: 'text',
      text: 'Now step into the kitchen. The waiter doesn’t read the menu aloud to the cook. He pins up a slip: "T4: 12 x2, 31 x1". The cook knows dish 12 is masala dosa. Short codes and a fixed format work because both sides learned the codes in advance.\n\nServices inside a backend often talk like that kitchen. **gRPC** is an open-source framework, first developed at Google, for **remote procedure calls** (RPC). An RPC calls a function that runs on another machine as if it were local. **Protocol Buffers** is Google’s format for describing structured messages and encoding them compactly. You describe services and messages in a `.proto` file. A code generator then produces client and server code in many languages. Messages travel in a compact binary format over **HTTP/2**.\n\nAccording to the project’s own site, Google had used an internal RPC system called Stubby to connect its services for over a decade. In March 2015, it decided to build the next version of Stubby as open source, and that became gRPC ([About gRPC](https://grpc.io/about/)).',
    },
    {
      kind: 'code',
      language: 'protobuf',
      caption: 'profile.proto: the contract both sides are generated from',
      code: 'syntax = "proto3";\n\npackage profile.v1;\n\nservice ProfileService {\n  rpc GetProfile (GetProfileRequest) returns (Profile);\n  rpc WatchFollowers (GetProfileRequest) returns (stream FollowerEvent);\n}\n\nmessage GetProfileRequest {\n  int64 user_id = 1;\n}\n\nmessage Profile {\n  int64 id = 1;\n  string name = 2;\n  string avatar_url = 3;\n}\n\nmessage FollowerEvent {\n  int64 follower_id = 1;\n  string name = 2;\n}',
    },
    {
      kind: 'text',
      text: 'Read it from the top. `ProfileService` offers two functions. `GetProfile` takes a request holding a user ID and returns one `Profile`. `WatchFollowers` returns a `stream`: `FollowerEvent` messages that keep arriving as people follow. The numbers after each field (`= 1`, `= 2`) are the kitchen codes. On the wire, they stand in for the field names.',
    },
    {
      kind: 'list',
      items: [
        '**Compact and fast to parse.** Fields travel as numbers, not names, so messages are smaller than the same data in JSON.',
        '**Generated, typed clients.** Calling another service looks like calling a local function, such as `client.GetProfile({ user_id: 42 })`. Some languages, such as Go or Java, are statically typed: every value’s type is declared and checked before the program runs. In those languages, mismatches are caught when the code is compiled, not later when real users hit them.',
        '**Streaming built in.** Besides one request and one response, a call can stream many messages from the server (`WatchFollowers` above), from the client, or in both directions at once.',
        '**Built for service-to-service traffic.** A deadline says how long the caller is willing to wait. Features like deadlines make it a popular choice inside a backend.',
        '**Limited browser support.** Browsers don’t give web pages the low-level control over HTTP/2 that gRPC needs. So web apps use a variant called **gRPC-Web**. A proxy, which is a server in the middle, translates between the two. The binary messages are also harder to inspect by hand than JSON.',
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
        '**Choose REST** as the default, especially for public APIs. Every language and tool can call it, it’s easy to debug with `curl`, and HTTP caching works out of the box.',
        '**Choose GraphQL** when many different clients need different slices of related data, and round trips or over-fetching are hurting. This is typical for mobile apps and rich web front ends. Budget for query limits, batching and client-side caching.',
        '**Choose gRPC** for traffic between your own backend services, where speed, strict contracts and streaming matter and you control both ends.',
        'Mixing is normal: a system can expose REST or GraphQL to the outside world and use gRPC internally. Splitting a backend into services is covered in [Monoliths and Microservices](lesson:monoliths-and-microservices).',
      ],
    },
    {
      kind: 'text',
      text: '**REST for strangers, GraphQL for many different screens, gRPC between your own services.**',
    },
    {
      kind: 'think',
      question: 'You’re building an API that thousands of outside developers will use from all kinds of languages, scripts and browsers. Would you pick REST, GraphQL or gRPC?',
      answer:
        'REST is usually the safest choice. Outside developers can call it from any language with a plain HTTP library or `curl`. They can read the JSON responses directly and benefit from HTTP caching, and the familiar status codes make errors easy to handle. gRPC would force every developer to use generated code, plus a proxy in browsers. GraphQL is a reasonable option if the data is highly connected and clients need very different views of it. But then you must protect the server against expensive queries from people you don’t control.',
    },
  ],
  takeaways: [
    'An API is a contract between programs. Breaking changes break clients, so change it deliberately and version it when needed.',
    '**REST** models resources as URLs and uses HTTP methods and status codes. It’s stateless, simple and cache-friendly, but fixed endpoints can over-fetch or need several round trips.',
    'For lists, **cursor pagination** stays fast and stable on large or changing data. **Offset pagination** is simpler and allows jumping to a page.',
    '**GraphQL** lets the client request exactly the fields it needs from one endpoint, at the cost of harder caching, N+1 queries and the need for query limits.',
    '**gRPC** uses Protocol Buffers over HTTP/2 with generated clients and streaming. It works best between internal services but needs gRPC-Web and a proxy in browsers.',
  ],
  explainIt:
    'An API is the contract that says what a program accepts and returns. REST exposes resources as URLs and uses HTTP methods and status codes. That makes it simple, stateless and easy to cache, so it’s my default for public APIs. When a screen needs data from several resources, REST can mean several round trips and extra fields. GraphQL solves this by letting the client ask for exactly the fields it needs in one query. The cost is harder caching, N+1 queries and the need to limit expensive queries. Between internal services I’d consider gRPC. It uses compact Protocol Buffers over HTTP/2 with generated clients and streaming, but needs a gRPC-Web proxy for browsers.',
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
