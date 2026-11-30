import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram A: three parties, two tokens ---------- */

const aClient: DiagramNode = {
  id: 'client',
  label: 'Client app',
  sublabel: 'mobile or web',
  kind: 'mobile',
  x: 110,
  y: 190,
  w: 140,
  info: 'The **client**: the app that calls APIs on the user’s behalf. It holds both tokens and decides which one to send where.',
};

const aAuth: DiagramNode = {
  id: 'auth',
  label: 'Auth server',
  sublabel: 'authorization server',
  kind: 'auth',
  x: 600,
  y: 80,
  w: 190,
  info: 'The **authorization server**: checks who the user is and issues tokens from its **token endpoint**. It is the only place a refresh token is ever sent.',
};

const aApi: DiagramNode = {
  id: 'api',
  label: 'Orders API',
  sublabel: 'resource server',
  kind: 'server',
  x: 600,
  y: 290,
  w: 190,
  info: 'The **resource server**: the API that holds the data. It accepts access tokens and never sees refresh tokens.',
};

/* ---------- Diagram: opaque token + introspection ---------- */

const iApp: DiagramNode = {
  id: 'app',
  label: 'Asha’s app',
  kind: 'mobile',
  x: 100,
  y: 170,
  w: 140,
  info: 'The client. It holds an opaque access token: a random string that reveals nothing about the user, to the app or to anyone who reads it.',
};

const iApi: DiagramNode = {
  id: 'api',
  label: 'Orders API',
  sublabel: 'resource server',
  kind: 'server',
  x: 400,
  y: 170,
  w: 170,
  info: 'Cannot read an opaque token, so it asks the authorization server about each one.',
};

const iAuth: DiagramNode = {
  id: 'auth',
  label: 'Auth server',
  sublabel: 'introspection',
  kind: 'auth',
  x: 670,
  y: 170,
  w: 170,
  info: 'Keeps a record of every token it issued. Its introspection endpoint answers "is this token active, and for whom?"',
};

/* ---------- Diagram B: full lifecycle ---------- */

const bApp: DiagramNode = {
  id: 'app',
  label: 'Asha’s app',
  sublabel: 'mobile client',
  kind: 'mobile',
  x: 100,
  y: 200,
  w: 140,
  info: 'Asha’s mobile app. It keeps both tokens in the secure storage the phone’s operating system provides.',
};

const bAuth: DiagramNode = {
  id: 'auth',
  label: 'Auth server',
  sublabel: 'token endpoint',
  kind: 'auth',
  x: 400,
  y: 90,
  w: 170,
  info: 'Issues access tokens and refresh tokens at `POST /token`. It rotates refresh tokens and watches for reuse.',
};

const bStore: DiagramNode = {
  id: 'store',
  label: 'Token store',
  sublabel: 'refresh tokens',
  kind: 'database',
  x: 680,
  y: 90,
  w: 160,
  info: 'Records every refresh token, grouped into a **family**: all the tokens descended from one login. A token can be active, used or revoked.',
};

const bApi: DiagramNode = {
  id: 'api',
  label: 'Orders API',
  sublabel: 'resource server',
  kind: 'server',
  x: 400,
  y: 310,
  w: 170,
  info: 'Accepts only access tokens. It verifies each one and rejects expired ones with `401`.',
};

const bAttacker: DiagramNode = {
  id: 'attacker',
  label: 'Attacker',
  sublabel: 'has old token',
  kind: 'user',
  x: 680,
  y: 310,
  w: 160,
  hidden: true,
  info: 'Someone who copied Asha’s first refresh token earlier, for example with malware on her phone. They try to use it to get access tokens of their own.',
};

/* ---------- Diagram C: JWT verification ---------- */

const cApp: DiagramNode = {
  id: 'app',
  label: 'Asha’s app',
  kind: 'mobile',
  x: 100,
  y: 240,
  w: 140,
  info: 'The client. It sends the JWT access token with each request and never needs to read it.',
};

const cAuth: DiagramNode = {
  id: 'auth',
  label: 'Auth server',
  sublabel: 'publishes keys',
  kind: 'auth',
  x: 420,
  y: 70,
  w: 170,
  info: 'Signs access tokens with a **private key** that never leaves it, and publishes the matching public keys for anyone to fetch.',
};

const cApi: DiagramNode = {
  id: 'api',
  label: 'Documents API',
  sublabel: 'verifies locally',
  kind: 'server',
  x: 420,
  y: 240,
  w: 170,
  info: 'Verifies each JWT with the cached public key and checks its claims. No call to the auth server is needed per request.',
};

const cAttacker: DiagramNode = {
  id: 'attacker',
  label: 'Attacker',
  sublabel: 'forged token',
  kind: 'user',
  x: 100,
  y: 70,
  w: 140,
  hidden: true,
  info: 'Someone who builds their own token claiming to be an admin, hoping the API skips the signature check.',
};

/* ---------- Diagram E: backend for frontend ---------- */

const eBrowser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  sublabel: 'web app',
  kind: 'browser',
  x: 100,
  y: 200,
  w: 120,
  info: 'Runs the web app’s JavaScript. It holds only a session cookie, and scripts cannot read even that because it is `HttpOnly`.',
};

const eBff: DiagramNode = {
  id: 'bff',
  label: 'BFF',
  sublabel: 'app.example.com',
  kind: 'server',
  x: 370,
  y: 200,
  w: 150,
  info: 'The **backend for frontend**: a small server that belongs to the web app and runs on the same site. It does the OAuth work, keeps the tokens, and calls APIs for the browser.',
};

const eStore: DiagramNode = {
  id: 'store',
  label: 'Session store',
  sublabel: 'holds the tokens',
  kind: 'cache',
  x: 370,
  y: 350,
  w: 170,
  info: 'The BFF’s session store. Each session entry holds the user’s access token and refresh token, so they never travel to the browser.',
};

const eAuth: DiagramNode = {
  id: 'auth',
  label: 'Auth server',
  kind: 'auth',
  x: 660,
  y: 90,
  w: 170,
  info: 'The authorization server. It sees the BFF as an ordinary server-side client with its own client secret.',
};

const eApi: DiagramNode = {
  id: 'api',
  label: 'Orders API',
  sublabel: 'resource server',
  kind: 'server',
  x: 660,
  y: 310,
  w: 170,
  info: 'The API that needs an access token. It cannot tell, and does not need to know, that a BFF is calling for a browser.',
};

/* ---------- Diagram F: OAuth 2.0 authorization code + PKCE ---------- */

const oUser: DiagramNode = {
  id: 'user',
  label: 'Your browser',
  kind: 'browser',
  x: 100,
  y: 200,
  w: 150,
  info: 'You, the **resource owner**. You own the photos and decide whether PrintShop may access them. The browser carries the redirects between the two sites.',
};

const oClient: DiagramNode = {
  id: 'client',
  label: 'PrintShop',
  sublabel: 'the client app',
  kind: 'server',
  x: 380,
  y: 200,
  w: 150,
  info: 'The **client**: a photo-printing website that wants to read your photos. It never sees your Photos password.',
};

const oAuth: DiagramNode = {
  id: 'auth',
  label: 'Auth server',
  sublabel: 'of the photos site',
  kind: 'auth',
  x: 670,
  y: 75,
  w: 170,
  info: 'The **authorization server**: where you log in to the photos site and approve access. It issues the authorization code and the tokens.',
};

const oPhotos: DiagramNode = {
  id: 'photos',
  label: 'Photos API',
  sublabel: 'resource server',
  kind: 'storage',
  x: 670,
  y: 320,
  w: 170,
  info: 'The **resource server**: the API that holds your photos. It accepts requests carrying a valid access token with the right scope.',
};

const RT1 = 'rt_9Kq2vXw8LmZ4pT1bH7sD3f';
const RT2 = 'rt_Hk27nQ4wLp8sV3xB6mT1zY';
const AT = 'eyJhbGciOiJSUzI1NiIs…';

const JWT_HEADER_B64 = 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImtleS0yMDI2LTExIn0';
const JWT_PAYLOAD_B64 =
  'eyJpc3MiOiJodHRwczovL2F1dGguZXhhbXBsZS5jb20iLCJzdWIiOiI0MiIsImF1ZCI6ImFwaS5leGFtcGxlLmNvbSIsInJvbGUiOiJlZGl0b3IiLCJpYXQiOjE3OTU5NDY0MDAsImV4cCI6MTc5NTk0NzMwMH0';
const JWT_SIG_B64 = 'dmaCnJ4Dla5WDUCZ6q7XEAl4OINOVUNvftQfvhrV…';

const authorizeRequest =
  'GET /authorize?response_type=code\n  &client_id=printshop\n  &redirect_uri=https%3A%2F%2Fprintshop.example%2Fcallback\n  &scope=photos.read\n  &state=af0ifjsldkj\n  &code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM\n  &code_challenge_method=S256 HTTP/1.1\nHost: auth.photos.example';

const tokenRequest =
  'POST /token HTTP/1.1\nHost: auth.photos.example\nContent-Type: application/x-www-form-urlencoded\nAuthorization: Basic <base64(client_id:client_secret)>\n\ngrant_type=authorization_code\n&code=SplxlOBeZQQYbYS6WxSbIA\n&redirect_uri=https%3A%2F%2Fprintshop.example%2Fcallback\n&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'In [Authentication and authorization](lesson:authentication-and-authorization), a browser logged in to one website and got a session cookie. That works well because the browser stores the cookie and sends it back to the same site on its own.\n\nMany callers do not fit that picture. A mobile app is not a browser, and it calls an API directly. A web app may call APIs that live on other domains, where its own site’s cookie does not belong. Back-end services call each other with no user at a keyboard. And sometimes a user wants a third-party app to act for them without handing over their password. For example, a printing site may need to read their photos. That last case is called **delegated access**.\n\nFor these callers, the usual tool is a **token**: a string the client keeps and attaches to each request itself, in an HTTP header. This lesson covers the two tokens you will meet everywhere, the JWT format, and how OAuth 2.0 hands them out.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      text: 'Think of a club with many rooms. Each morning you show your **membership card** at the front desk, and the desk gives you a **day pass**. You show the day pass at every door. It expires tonight, and door staff accept it from whoever holds it. The membership card is shown only at the front desk, never at the doors, and the desk can cancel it at any time.\n\nThe **access token** is the day pass. The **refresh token** is the membership card.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Authorization server', meaning: 'The server that checks who the user is and issues tokens. Clients get tokens from its **token endpoint**, usually `POST /token`.' },
        { term: 'Resource server', meaning: 'The API that holds the data, such as an orders API. It accepts access tokens.' },
        { term: 'Access token', meaning: 'A short-lived credential, often valid for minutes, that the client sends with each API call.' },
        { term: 'Refresh token', meaning: 'A long-lived credential the client sends only to the authorization server, to get new access tokens.' },
        { term: 'Bearer token', meaning: 'A token that works for whoever holds ("bears") it, with no other proof. Most access tokens are bearer tokens.' },
        { term: 'JWT', meaning: 'JSON Web Token: a common token format that carries signed facts about the user, so an API can check it without asking anyone.' },
      ],
    },
    { kind: 'heading', text: 'Three parties, two tokens' },
    {
      kind: 'text',
      text: 'OAuth 2.0, the standard most token systems follow, names the parties. The **client** is the app making calls. The **authorization server** issues tokens. The **resource server** is the API with the data. In a small system the authorization server may be a module of your own backend. In a large one it is often a separate identity service.\n\nThe key rule fits in one sentence: **access tokens go to APIs, refresh tokens go only to the authorization server.**',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Which token goes where',
        width: 800,
        height: 360,
        nodes: [aClient, aAuth, aApi],
        edges: [
          { id: 'c-a', from: 'client', to: 'auth' },
          { id: 'c-api', from: 'client', to: 'api' },
        ],
        steps: [
          {
            title: 'The user signs in at the authorization server',
            caption: 'The client sends the user to the authorization server to prove who they are. How that works is shown at the end of this lesson. Here we only follow the tokens.',
            focus: ['client', 'auth'],
            activeEdges: ['c-a'],
            packets: [{ path: ['client', 'auth'], label: 'sign in' }],
          },
          {
            title: 'Two tokens come back',
            caption: 'The authorization server returns a short-lived access token and a long-lived refresh token. The client keeps both.',
            focus: ['client', 'auth'],
            activeEdges: ['c-a'],
            nodeState: { client: { tone: 'ok', badge: '2 tokens' } },
            packets: [{ path: ['auth', 'client'], label: 'access + refresh', tone: 'response' }],
            inspect: [{ label: 'Token response (simplified)', content: `{ "access_token": "${AT}",\n  "token_type": "Bearer",\n  "expires_in": 900,\n  "refresh_token": "${RT1}" }` }],
          },
          {
            title: 'The access token goes to the API',
            caption: 'Every API call carries the access token in the `Authorization` header. The refresh token stays behind.',
            focus: ['client', 'api'],
            activeEdges: ['c-api'],
            packets: [{ path: ['client', 'api'], label: 'access token' }],
            inspect: [{ label: 'HTTP request', content: `GET /orders HTTP/1.1\nHost: api.example.com\nAuthorization: Bearer ${AT}` }],
          },
          {
            title: 'The API answers',
            caption: 'The API checks the access token and returns the data. It never sees a refresh token, so a breach of the API cannot leak one.',
            focus: ['client', 'api'],
            activeEdges: ['c-api'],
            nodeState: { api: { tone: 'ok', badge: 'token valid' } },
            packets: [{ path: ['api', 'client'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'The refresh token goes only to the authorization server',
            caption: 'When the access token runs out, the client sends the refresh token to the token endpoint. This is the only place it is ever sent.',
            focus: ['client', 'auth'],
            activeEdges: ['c-a'],
            packets: [{ path: ['client', 'auth'], label: 'refresh token' }],
          },
          {
            title: 'A fresh access token',
            caption: 'The authorization server checks the refresh token against its records and returns a new access token. Good setups also return a new refresh token, as you will see.',
            focus: ['client', 'auth'],
            activeEdges: ['c-a'],
            nodeState: { client: { tone: 'ok', badge: 'new token' } },
            packets: [{ path: ['auth', 'client'], label: 'new access token', tone: 'response' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The access token' },
    {
      kind: 'text',
      text: 'An access token is a credential for calling APIs. It is short-lived: minutes, sometimes up to an hour. The client sends it with every API request in the `Authorization` header, using the word `Bearer`, as defined in [RFC 6750](https://www.rfc-editor.org/rfc/rfc6750).\n\n"Bearer" is the important word. The RFC says that "any party in possession of a bearer token (a "bearer") can use it to get access to the associated resources". There is no second check. A stolen access token works for the thief until it expires. That is why access tokens are short-lived, always sent over HTTPS, and limited to specific APIs and actions. RFC 6750 also says token servers "SHOULD issue short-lived (one hour or less) bearer tokens".',
    },
    {
      kind: 'text',
      text: 'An access token comes in one of two shapes.\n\nAn **opaque token** is a random string, like a session ID. It means nothing by itself. To check it, the API asks the authorization server. This is called **token introspection**, defined in [RFC 7662](https://www.rfc-editor.org/rfc/rfc7662).\n\nA **self-contained token** carries its own facts, such as the user ID and expiry, plus a signature. The API verifies the signature and reads the facts locally, with no call. The common format is the JWT, covered below.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'An opaque access token, checked by introspection',
        width: 800,
        height: 280,
        nodes: [iApp, iApi, iAuth],
        edges: [
          { id: 'a-api', from: 'app', to: 'api' },
          { id: 'api-auth', from: 'api', to: 'auth' },
        ],
        steps: [
          {
            title: 'A request with an opaque token',
            caption: 'The token is just a random string. The API cannot tell from looking at it who sent it or whether it is still valid.',
            focus: ['app', 'api'],
            activeEdges: ['a-api'],
            packets: [{ path: ['app', 'api'], label: 'GET /orders' }],
            inspect: [{ label: 'HTTP request', content: 'GET /orders HTTP/1.1\nHost: api.example.com\nAuthorization: Bearer 2YotnFZFEjr1zCsicMWpAA' }],
          },
          {
            title: 'The API asks the authorization server',
            caption: 'The API posts the token to the introspection endpoint. It proves its own identity too, so strangers cannot use the endpoint to test stolen tokens.',
            focus: ['api', 'auth'],
            activeEdges: ['api-auth'],
            packets: [{ path: ['api', 'auth'], label: 'POST /introspect' }],
            inspect: [{ label: 'Introspection request', content: 'POST /introspect HTTP/1.1\nHost: auth.example.com\nAuthorization: Basic <orders-api credentials>\nContent-Type: application/x-www-form-urlencoded\n\ntoken=2YotnFZFEjr1zCsicMWpAA' }],
          },
          {
            title: 'The token is active',
            caption: 'The authorization server finds the token in its records. It answers that the token is active and says whom it belongs to and what it allows.',
            focus: ['api', 'auth'],
            activeEdges: ['api-auth'],
            nodeState: { auth: { tone: 'ok', badge: 'active' } },
            packets: [{ path: ['auth', 'api'], label: 'active: true', tone: 'data' }],
            inspect: [{ label: 'Introspection response', content: '{ "active": true,\n  "sub": "42",\n  "client_id": "orders-mobile",\n  "scope": "orders.read",\n  "exp": 1795947300 }' }],
          },
          {
            title: 'The API responds',
            caption: 'Now the API knows the caller is user 42 with `orders.read`. It applies its own rules and returns her orders.',
            focus: ['app', 'api'],
            activeEdges: ['a-api'],
            nodeState: { api: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['api', 'app'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'After logout, the same token is inactive',
            caption: 'Asha logs out, and the authorization server revokes her token. The next time the API asks, the answer is simply "not active", with no details.',
            focus: ['api', 'auth'],
            activeEdges: ['api-auth'],
            nodeState: { auth: { tone: 'warn', badge: 'revoked' } },
            packets: [
              { path: ['api', 'auth'], label: 'POST /introspect' },
              { path: ['auth', 'api'], label: 'active: false', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Introspection response', content: '{ "active": false }' }],
          },
          {
            title: 'The API refuses',
            caption: 'The token stopped working the moment it was revoked, just like a deleted session. The cost is one extra call per request, which APIs often reduce by caching answers for a short time.',
            focus: ['app', 'api'],
            activeEdges: ['a-api'],
            nodeState: { api: { tone: 'error', badge: '401' } },
            packets: [{ path: ['api', 'app'], label: '401', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 401 Unauthorized\nWWW-Authenticate: Bearer error="invalid_token"' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The refresh token' },
    {
      kind: 'text',
      text: 'Short-lived access tokens create a problem: nobody wants to type a password every 15 minutes. The **refresh token** solves it. It is long-lived, often days or weeks, and it has exactly one use: getting new access tokens from the token endpoint.\n\n[RFC 6749](https://www.rfc-editor.org/rfc/rfc6749), the OAuth 2.0 standard, is clear about where it goes. Refresh tokens "are intended for use only with authorization servers" and "are never sent to resource servers". They "MUST be kept confidential in transit and storage". Because the authorization server keeps a record of each one, it can revoke a refresh token at any time, for example at logout or after a password change.',
    },
    {
      kind: 'text',
      text: 'A long-lived secret is a valuable target, so good systems add two protections.\n\n**Rotation** means every refresh returns a new refresh token and invalidates the old one. Each refresh token works once.\n\n**Reuse detection** follows from rotation. If an old, already-used refresh token shows up again, someone has a copy. The server cannot tell whether the thief or the real app sent it. So it revokes the whole **token family**: every refresh token descended from that login. The OAuth security best practice, [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700), describes this check. When an invalidated refresh token shows up, the server "will revoke the active refresh token". RFC 9700 also requires refresh tokens for public clients, such as mobile apps, to be either rotated or bound to the client with cryptography.',
    },
    { kind: 'heading', text: 'What each token is, and what it is not' },
    {
      kind: 'table',
      caption: 'The access token.',
      columns: ['It is', 'It is not'],
      rows: [
        ['A short-lived credential: minutes, up to about an hour', 'Proof of who you are forever. It expires soon on purpose.'],
        ['Sent with every API call, in `Authorization: Bearer …`', 'A login session. Logging out does not stop an already-issued self-contained token; it runs until it expires.'],
        ['Limited to certain APIs and actions, through its audience and scopes', 'A master key to the whole account.'],
        ['A bearer credential: whoever holds it can use it', 'Something to keep for a long time in browser storage that scripts can read.'],
        ['Either an opaque string or a JWT', 'Always a JWT.'],
        ['Meant for the API to check', 'Meant for the client to read. To the client it is "usually opaque", as RFC 6749 puts it.'],
      ],
    },
    {
      kind: 'table',
      caption: 'The refresh token.',
      columns: ['It is', 'It is not'],
      rows: [
        ['Long-lived: days or weeks, often ending early after a period of inactivity', 'Sent to APIs. It goes only to the authorization server’s token endpoint.'],
        ['Used for one thing: getting new access tokens', 'Accepted by any API as a way to call it directly.'],
        ['A secret, kept confidential in transit and in storage', 'A password. It works only for the one client app it was issued to, and revoking it leaves the password untouched.'],
        ['Recorded by the authorization server, so it can be revoked', 'Necessarily a JWT. It is often an opaque random string that the server looks up.'],
        ['Rotated on every use, in a well-built system', 'Reusable forever. A reused old token is a sign of theft.'],
      ],
    },
    { kind: 'heading', text: 'The whole lifecycle, step by step' },
    {
      kind: 'text',
      text: 'Now follow both tokens through a full life: sign-in, normal calls, expiry, refresh with rotation, and a theft that reuse detection catches. The values are illustrative.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Access and refresh tokens, from sign-in to a detected theft',
        width: 800,
        height: 380,
        nodes: [bApp, bAuth, bStore, bApi, bAttacker],
        edges: [
          { id: 'app-auth', from: 'app', to: 'auth' },
          { id: 'app-api', from: 'app', to: 'api' },
          { id: 'auth-store', from: 'auth', to: 'store' },
          { id: 'att-auth', from: 'attacker', to: 'auth', hidden: true },
        ],
        steps: [
          {
            title: 'Asha signs in',
            caption: 'Asha proves who she is to the authorization server. Simplified: in a real app this is the authorization code flow shown at the end of the lesson.',
            focus: ['app', 'auth'],
            activeEdges: ['app-auth'],
            packets: [{ path: ['app', 'auth'], label: 'sign in' }],
          },
          {
            title: 'The server records the refresh token',
            caption: 'It creates a new token family for this login and stores refresh token 1 as active. Here a family expires after 30 days without use.',
            focus: ['auth', 'store'],
            activeEdges: ['auth-store'],
            nodeState: { store: { tone: 'ok', badge: 'token 1 active' } },
            packets: [{ path: ['auth', 'store'], label: 'save token 1', tone: 'data' }],
            inspect: [{ label: 'Token store', content: `family fam_81  user 42  client orders-mobile\n  ${RT1.slice(0, 11)}…  active   (token 1)\n\nfamily expires after 30 days without use` }],
          },
          {
            title: 'Two tokens come back',
            caption: 'The access token lasts 900 seconds, which is 15 minutes. `Cache-Control: no-store` tells every cache not to keep this response, as the OAuth standard requires.',
            focus: ['app', 'auth'],
            activeEdges: ['app-auth'],
            nodeState: { app: { tone: 'ok', badge: 'tokens stored' } },
            packets: [{ path: ['auth', 'app'], label: 'tokens', tone: 'response' }],
            inspect: [{ label: 'Token response', content: `HTTP/1.1 200 OK\nContent-Type: application/json\nCache-Control: no-store\n\n{ "access_token": "${AT}",\n  "token_type": "Bearer",\n  "expires_in": 900,\n  "refresh_token": "${RT1}" }` }],
          },
          {
            title: 'An API call succeeds',
            caption: 'The app sends the access token to the Orders API, which verifies it and returns Asha’s orders.',
            focus: ['app', 'api'],
            activeEdges: ['app-api'],
            nodeState: { api: { tone: 'ok', badge: '200 OK' } },
            packets: [
              { path: ['app', 'api'], label: 'GET /orders' },
              { path: ['api', 'app'], label: '200 OK', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'HTTP request', content: `GET /orders HTTP/1.1\nHost: api.example.com\nAuthorization: Bearer ${AT}` }],
          },
          {
            title: '15 minutes later: 401',
            caption: 'The access token has expired, so the API rejects it with `401` and says why. This is normal, not an error the user should see.',
            focus: ['app', 'api'],
            activeEdges: ['app-api'],
            nodeState: { api: { tone: 'warn', badge: 'expired' } },
            packets: [
              { path: ['app', 'api'], label: 'GET /orders' },
              { path: ['api', 'app'], label: '401', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 401 Unauthorized\nWWW-Authenticate: Bearer error="invalid_token",\n  error_description="The access token expired"' }],
          },
          {
            title: 'The app sends the refresh token',
            caption: 'Quietly, without asking Asha, the app sends refresh token 1 to the token endpoint. A mobile app cannot keep a secret, so it identifies itself only by its `client_id`.',
            focus: ['app', 'auth'],
            activeEdges: ['app-auth'],
            packets: [{ path: ['app', 'auth'], label: 'refresh token 1' }],
            inspect: [{ label: 'HTTP request', content: `POST /token HTTP/1.1\nHost: auth.example.com\nContent-Type: application/x-www-form-urlencoded\n\ngrant_type=refresh_token\n&refresh_token=${RT1}\n&client_id=orders-mobile` }],
          },
          {
            title: 'Check, then rotate',
            caption: 'Token 1 is active and belongs to this client. The server marks it as used and stores a new refresh token 2 in the same family.',
            focus: ['auth', 'store'],
            activeEdges: ['auth-store'],
            nodeState: { store: { tone: 'ok', badge: 'rotated' } },
            packets: [{ path: ['auth', 'store'], label: 'rotate', tone: 'data' }],
            inspect: [{ label: 'Token store', content: `family fam_81  user 42  client orders-mobile\n  ${RT1.slice(0, 11)}…  used     (token 1)\n  ${RT2.slice(0, 11)}…  active   (token 2)` }],
          },
          {
            title: 'A new access token and a new refresh token',
            caption: 'The app replaces both tokens and retries the API call, which now succeeds. Token 1 is now useless to everyone.',
            focus: ['app', 'auth'],
            activeEdges: ['app-auth'],
            nodeState: { app: { tone: 'ok', badge: 'new tokens' } },
            packets: [{ path: ['auth', 'app'], label: 'new tokens', tone: 'response' }],
            inspect: [{ label: 'Token response body', content: `{ "access_token": "eyJhbGciOiJSUzI1NiIs…(new)",\n  "token_type": "Bearer",\n  "expires_in": 900,\n  "refresh_token": "${RT2}" }` }],
          },
          {
            title: 'An attacker replays the old refresh token',
            caption: 'Malware copied refresh token 1 from Asha’s phone before it was used. The attacker now sends it to the token endpoint, hoping for fresh access tokens.',
            show: ['attacker', 'att-auth'],
            focus: ['attacker', 'auth'],
            activeEdges: ['att-auth'],
            packets: [{ path: ['attacker', 'auth'], label: 'refresh token 1', tone: 'error' }],
            inspect: [{ label: 'HTTP request', content: `POST /token HTTP/1.1\nHost: auth.example.com\nContent-Type: application/x-www-form-urlencoded\n\ngrant_type=refresh_token\n&refresh_token=${RT1}\n&client_id=orders-mobile` }],
          },
          {
            title: 'Reuse detected: revoke the family',
            caption: 'Token 1 was already used, so two parties have it. The server cannot tell which one is the real app. It revokes the whole family, including token 2.',
            focus: ['auth', 'store'],
            activeEdges: ['auth-store'],
            nodeState: { store: { tone: 'error', badge: 'family revoked' } },
            packets: [{ path: ['auth', 'store'], label: 'revoke family', tone: 'data' }],
            inspect: [{ label: 'Token store', content: `token 1 was already used: reuse detected\n\nfamily fam_81  REVOKED\n  ${RT1.slice(0, 11)}…  revoked\n  ${RT2.slice(0, 11)}…  revoked` }],
          },
          {
            title: 'The attacker gets nothing',
            caption: 'The token endpoint answers with the standard OAuth error for a bad refresh token: `400` with `invalid_grant`. No access token is issued.',
            focus: ['attacker', 'auth'],
            activeEdges: ['att-auth'],
            nodeState: { attacker: { tone: 'error', badge: 'refused' } },
            packets: [{ path: ['auth', 'attacker'], label: '400 invalid_grant', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 400 Bad Request\nContent-Type: application/json\nCache-Control: no-store\n\n{ "error": "invalid_grant" }' }],
          },
          {
            title: 'Asha must sign in again',
            caption: 'At her next refresh, token 2 is refused too, and the app asks Asha to sign in. Her current access token still works until it expires, within 15 minutes. That gap is the price of tokens the API does not look up.',
            focus: ['app', 'auth'],
            activeEdges: ['app-auth'],
            nodeState: { app: { tone: 'warn', badge: 'sign in again' } },
            packets: [
              { path: ['app', 'auth'], label: 'refresh token 2' },
              { path: ['auth', 'app'], label: '400 invalid_grant', tone: 'error', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Rotation and reuse detection in a real product',
      text: 'Auth0, a widely used identity service, documents this behavior in [Refresh Token Rotation](https://auth0.com/docs/secure/tokens/refresh-tokens/refresh-token-rotation). Each exchange returns a new refresh token and invalidates the one that was used. If an invalidated token is used again, Auth0 invalidates the whole family, which it defines as "all refresh tokens descending from the original refresh token issued for the client". The user must then sign in again.',
    },
    {
      kind: 'think',
      question: 'Why not skip refresh tokens and just give the app a 30-day access token?',
      answer: 'Because the access token is sent to every API on every call, it is the token most likely to leak, through logs, a compromised API or a bug. A 30-day bearer token would give a thief 30 days of access. If it is self-contained, nobody can cancel it early. With a 15-minute access token, a leak is worth 15 minutes. The long-lived secret is the refresh token, which travels only to one place, is checked against a database on every use, and can be revoked or caught by reuse detection.',
    },
    { kind: 'heading', text: 'JWT, honestly' },
    {
      kind: 'text',
      text: 'A **JSON Web Token (JWT)**, defined in [RFC 7519](https://www.rfc-editor.org/rfc/rfc7519), is the most common self-contained token. The issuer puts facts, called **claims**, into the token and **signs** it.\n\nSigning works as in [HTTPS and TLS](lesson:https-and-tls). The issuer uses a **private key** to produce a signature over the data. Anyone with the matching **public key** can check that the signature is genuine and that not a single byte was changed. Only the private key can produce a valid signature.\n\nA JWT has three parts separated by dots: `header.payload.signature`. The header and payload are JSON, **Base64URL-encoded**. Base64URL is Base64 with a few characters swapped so the result is safe inside a URL. The signature is computed over the first two parts.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'An example JWT (one string, split at the dots here; signature shortened), and what its first two parts decode to.',
      code: `${JWT_HEADER_B64}
.${JWT_PAYLOAD_B64}
.${JWT_SIG_B64}

header  -> { "alg": "RS256", "typ": "JWT", "kid": "key-2026-11" }
payload -> { "iss": "https://auth.example.com", "sub": "42",
             "aud": "api.example.com", "role": "editor",
             "iat": 1795946400, "exp": 1795947300 }`,
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Signed, not encrypted',
      text: 'Base64URL is an encoding, not encryption. OWASP’s JWT cheat sheet puts it plainly: "The payload is only base64url encoded, not encrypted, so anyone who obtains the token can read every claim." The signature only proves who issued the token and that it was not changed. **Never put secrets or sensitive personal data in a JWT payload.** Encrypted tokens exist, using a format called JWE, but the common signed JWT is readable by anyone.',
    },
    {
      kind: 'text',
      text: 'The claims have standard names. The issuer, `iss`, says who created the token. The subject, `sub`, is usually the user ID. The audience, `aud`, says which service the token is for. Finally, `iat` is when it was issued and `exp` is when it expires. Both times are **Unix timestamps**: the number of seconds since January 1, 1970, UTC. The token above expires 1795947300 − 1795946400 = 900 seconds after it was issued. That is 15 minutes.\n\nThe header has two fields worth knowing. The `alg` field names the signing algorithm. Here `RS256` means an RSA signature over a SHA-256 hash, using a key pair. The `kid` field (key ID) names which key signed the token. With it, the issuer can switch to a new key pair, and APIs know which public key to use.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Verifying a JWT locally',
        width: 800,
        height: 300,
        nodes: [cApp, cAuth, cApi, cAttacker],
        edges: [
          { id: 'app-api', from: 'app', to: 'api' },
          { id: 'auth-api', from: 'auth', to: 'api', label: 'public keys', dashed: true },
          { id: 'att-api', from: 'attacker', to: 'api', hidden: true },
        ],
        steps: [
          {
            title: 'The API fetches the public keys once',
            caption: 'At startup the API downloads the issuer’s public keys and caches them. The address varies by provider. OpenID Connect providers (covered at the end of this lesson) list it as `jwks_uri` in their published settings.',
            focus: ['api', 'auth'],
            activeEdges: ['auth-api'],
            packets: [
              { path: ['api', 'auth'], label: 'GET jwks.json' },
              { path: ['auth', 'api'], label: 'public keys', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Key set (JWKS), shortened', content: '{ "keys": [ {\n    "kty": "RSA",\n    "kid": "key-2026-11",\n    "alg": "RS256",\n    "use": "sig",\n    "n": "0vx7agoebGcQSuuPiLJXZptN9…",\n    "e": "AQAB" } ] }' }],
          },
          {
            title: 'A request arrives with a JWT',
            caption: 'The app sends its access token in the `Authorization` header, as with any bearer token.',
            focus: ['app', 'api'],
            activeEdges: ['app-api'],
            packets: [{ path: ['app', 'api'], label: 'GET /documents' }],
            inspect: [{ label: 'HTTP request', content: `GET /documents HTTP/1.1\nHost: api.example.com\nAuthorization: Bearer ${AT}` }],
          },
          {
            title: 'Check the algorithm first',
            caption: 'The API accepts only the algorithm it expects from this issuer, here `RS256`. It never lets the token’s own header choose. This one rule blocks the worst JWT attacks, shown in the last step.',
            focus: ['api'],
            nodeState: { api: { tone: 'busy', badge: 'alg RS256 OK' } },
            inspect: [{ label: 'Header check', content: 'header: { "alg": "RS256", "kid": "key-2026-11" }\n\nallowed algorithms for this issuer: [ "RS256" ]\n-> OK' }],
          },
          {
            title: 'Verify the signature',
            caption: 'The API finds the cached public key named by `kid` and checks the signature over the header and payload. A single changed byte would make it fail.',
            focus: ['api'],
            nodeState: { api: { tone: 'busy', badge: 'signature OK' } },
            inspect: [{ label: 'Signature check', content: 'key:  "key-2026-11" (RSA public key, cached)\ndata: header.payload\nRS256 signature valid -> token is genuine' }],
          },
          {
            title: 'Check the claims',
            caption: 'A genuine token can still be expired or meant for another service. The API checks expiry, issuer and audience.',
            focus: ['api'],
            nodeState: { api: { tone: 'ok', badge: 'claims OK' } },
            inspect: [{ label: 'Claim checks', content: '✓ exp 1795947300 is in the future\n✓ iss is https://auth.example.com\n✓ aud is api.example.com\n-> caller is user 42, role editor' }],
          },
          {
            title: 'Authorize and respond',
            caption: 'Authentication is done, with no network call. The API now applies its own rules, such as "editors may list documents in their workspace", and responds.',
            focus: ['app', 'api'],
            activeEdges: ['app-api'],
            nodeState: { api: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['api', 'app'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'A forged token is rejected',
            caption: 'An attacker sends a token with `"alg": "none"`, no signature, and `role: admin`. Some old libraries trusted the header and skipped the check. Because this API allows only `RS256`, it rejects the token.',
            show: ['attacker', 'att-api'],
            focus: ['attacker', 'api'],
            activeEdges: ['att-api'],
            nodeState: { api: { tone: 'error', badge: '401' } },
            packets: [
              { path: ['attacker', 'api'], label: 'forged JWT', tone: 'error' },
              { path: ['api', 'attacker'], label: '401', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Forged token, decoded', content: 'header:    { "alg": "none" }\npayload:   { "sub": "1", "role": "admin", ... }\nsignature: (empty)\n\n"none" is not in [ "RS256" ] -> reject' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'This is why teams like JWTs. The API needs no database or network call per request. Any number of services can verify the same token with one public key, even across organizations. And the format is standard, with libraries in every language. [RFC 9068](https://www.rfc-editor.org/rfc/rfc9068), which defines a JWT profile for access tokens, notes that "many commercial OAuth 2.0 implementations" issue access tokens that APIs can check on their own, and that many of them use the JWT format. OpenID Connect, covered at the end of this lesson, requires its ID token to be a JWT.\n\nThe same properties cause the problems. Because nobody is asked, nobody can say "stop".',
    },
    {
      kind: 'table',
      caption: 'Real JWT pitfalls and how to handle each one.',
      columns: ['Pitfall', 'Why it happens', 'Mitigation'],
      rows: [
        ['**No revocation before expiry**', 'Verification is local, so logout or a ban changes nothing until `exp`', 'Keep lifetimes to minutes. For emergencies, keep a denylist of revoked token IDs (the `jti` claim), which brings back a lookup.'],
        ['**Theft through XSS**', 'Cross-site scripting (XSS), explained below, lets an attacker run a script in your page. Any script can read tokens kept in `localStorage`, the browser’s script-readable storage.','Keep tokens out of browser JavaScript, for example with the BFF pattern below'],
        ['**Stale claims**', 'A role written into the token at issue time stays there; a demoted admin is still "admin" until `exp`', 'Short lifetimes; check sensitive permissions against current data'],
        ['**Size**', 'Every claim travels on every request. The RS256 token above is about 570 characters, against 24 for a session ID.', 'Keep claims few; put large data behind an API, not in the token'],
        ['**`alg: none` and algorithm confusion**', 'Misused libraries let the token’s header pick the algorithm, or treat a public key as a shared secret', 'Allow only the expected algorithm and key for each issuer, as RFC 8725 requires'],
        ['**Skipped claim checks**', 'A genuine token for another service, or from another issuer, is accepted', 'Always check `exp`, `iss` and `aud`'],
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'The algorithm-confusion attack',
      text: 'With `RS256`, the API verifies with a public key that anyone can download. An attacker changes the header to `HS256`, a shared-secret algorithm, and signs a forged token using that public key as the secret. A library that lets the header choose will run `HS256` with the same key, and the forgery passes. [RFC 8725](https://www.rfc-editor.org/rfc/rfc8725), the JWT best-practices document, describes both this attack and the `none` attack. Its fix is that libraries "MUST enable the caller to specify a supported set of algorithms".',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'The common mistake: a JWT as a long-lived browser session',
      text: 'Many tutorials log a user in by handing the browser a JWT that lasts days, kept in `localStorage`. That combines every pitfall above: it cannot be revoked, any XSS bug can steal it, and its claims go stale. OWASP’s [JSON Web Token Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html) says: "A JWT is often suggested for “stateless” user sessions. However, this usage is frowned upon." It adds that "You might want to consider using a plain session system".',
    },
    {
      kind: 'table',
      caption: 'Where JWTs fit, and where they do not.',
      columns: ['Use', 'Verdict', 'Why'],
      rows: [
        ['Short-lived access tokens for APIs', 'Good fit', 'Many APIs verify without a central lookup, and a leak expires in minutes'],
        ['Calls between your own back-end services', 'Good fit', 'Each service verifies the caller with a public key, with no shared session store'],
        ['OpenID Connect ID tokens', 'Required', 'The standard defines the ID token as a JWT'],
        ['Login sessions for your own website', 'Avoid', 'Server-side sessions revoke instantly and keep nothing readable in the browser'],
        ['Long-lived tokens in `localStorage`', 'Avoid', 'Cannot be revoked, and any XSS bug can steal them'],
        ['Refresh tokens', 'Rarely needed', 'The server looks refresh tokens up anyway, so an opaque random string works'],
      ],
    },
    {
      kind: 'text',
      text: 'The alternative is the opaque token with introspection you saw earlier. It gives session-like control: instant revocation and claims that are always current. The cost is a call to the authorization server per request, or a short cache. Many systems mix the two. They use JWT access tokens that live for minutes, plus opaque refresh tokens that the server records and can revoke.',
    },
    { kind: 'heading', text: 'Tokens in the browser' },
    {
      kind: 'text',
      text: 'A mobile app can keep tokens in the secure storage its operating system provides. A browser has no equally safe place that JavaScript can use. Every option has a weakness, and the common one is **cross-site scripting (XSS)**. XSS is a bug that lets an attacker run their own script inside your page (covered in [Web security essentials](lesson:web-security-essentials)).',
    },
    {
      kind: 'list',
      items: [
        '**`localStorage`**: any script on the page can read it, so one XSS bug can copy the tokens and send them anywhere.',
        '**A JavaScript variable in memory**: lost on every reload, and an injected script still runs with your code’s powers. The IETF puts it this way: "the malicious JavaScript code has the same privileges as the legitimate application code."',
        '**An `HttpOnly` cookie holding the token**: scripts cannot read it, but the browser now sends it automatically. That brings back the CSRF concerns of session cookies, and a JWT in the cookie still cannot be revoked early.',
      ],
    },
    {
      kind: 'text',
      text: 'The pattern that avoids all of this is the **backend for frontend (BFF)**. You met the BFF in [Reverse proxies and API gateways](lesson:reverse-proxies-and-api-gateways) as a backend built for one kind of client. Here it has one more job: it holds the tokens. The browser gets only an ordinary session cookie. The BFF acts as the OAuth client, keeps the tokens on the server, and attaches the access token when it calls APIs for the browser. The browser ends up with a classic session, and the APIs still get tokens.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A backend for frontend keeps tokens out of the browser',
        width: 800,
        height: 410,
        nodes: [eBrowser, eBff, eStore, eAuth, eApi],
        edges: [
          { id: 'b-bff', from: 'browser', to: 'bff' },
          { id: 'bff-store', from: 'bff', to: 'store' },
          { id: 'bff-auth', from: 'bff', to: 'auth' },
          { id: 'bff-api', from: 'bff', to: 'api' },
        ],
        steps: [
          {
            title: 'The user starts signing in',
            caption: 'Asha clicks "Sign in" in the web app. The request goes to the BFF, which runs on the same site as the app.',
            focus: ['browser', 'bff'],
            activeEdges: ['b-bff'],
            packets: [{ path: ['browser', 'bff'], label: 'GET /login' }],
          },
          {
            title: 'The BFF gets tokens from the authorization server',
            caption: 'The BFF runs the authorization code flow with PKCE, shown in full at the end of this lesson. As a server, it can keep a client secret. It receives an access token and a refresh token.',
            focus: ['bff', 'auth'],
            activeEdges: ['bff-auth'],
            packets: [
              { path: ['bff', 'auth'], label: 'code + verifier' },
              { path: ['auth', 'bff'], label: 'tokens', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The tokens stay on the server',
            caption: 'The BFF stores both tokens in a server-side session under a new random session ID.',
            focus: ['bff', 'store'],
            activeEdges: ['bff-store'],
            nodeState: { store: { tone: 'ok', badge: 'tokens saved' } },
            packets: [{ path: ['bff', 'store'], label: 'save tokens', tone: 'data' }],
            inspect: [{ label: 'Session store', content: `SET session:Kd8wP3nR6tY9mQ2vL5xZ7bC4\n    '{"user_id":"42",\n      "access_token":"${AT}",\n      "refresh_token":"${RT1.slice(0, 11)}…",\n      "expires_at":1795947300}'\n    EX 1800` }],
          },
          {
            title: 'The browser gets only a cookie',
            caption: 'The response sets an ordinary session cookie, protected as in the previous lesson. No token reaches the browser.',
            focus: ['browser', 'bff'],
            activeEdges: ['b-bff'],
            nodeState: { browser: { tone: 'ok', badge: 'cookie only' } },
            packets: [{ path: ['bff', 'browser'], label: '303 + Set-Cookie', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 303 See Other\nLocation: /\nSet-Cookie: session=Kd8wP3nR6tY9mQ2vL5xZ7bC4;\n  HttpOnly; Secure; SameSite=Lax; Path=/' }],
          },
          {
            title: 'The web app asks the BFF for data',
            caption: 'The app’s JavaScript calls the BFF on its own site. The browser attaches the cookie.',
            focus: ['browser', 'bff'],
            activeEdges: ['b-bff'],
            packets: [{ path: ['browser', 'bff'], label: 'GET /api/orders' }],
            inspect: [{ label: 'HTTP request', content: 'GET /api/orders HTTP/1.1\nHost: app.example.com\nCookie: session=Kd8wP3nR6tY9mQ2vL5xZ7bC4' }],
          },
          {
            title: 'Find the tokens for this session',
            caption: 'The BFF looks up the session and finds Asha’s access token. If it had expired, the BFF would use the refresh token itself at this point.',
            focus: ['bff', 'store'],
            activeEdges: ['bff-store'],
            packets: [
              { path: ['bff', 'store'], label: 'GET session' },
              { path: ['store', 'bff'], label: 'tokens', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The BFF calls the API with the access token',
            caption: 'The BFF removes the cookie and attaches the access token, then forwards the call to the Orders API.',
            focus: ['bff', 'api'],
            activeEdges: ['bff-api'],
            packets: [{ path: ['bff', 'api'], label: 'Bearer token' }],
            inspect: [{ label: 'HTTP request', content: `GET /orders HTTP/1.1\nHost: api.example.com\nAuthorization: Bearer ${AT}` }],
          },
          {
            title: 'The API answers the BFF',
            caption: 'The API verifies the access token as usual and returns Asha’s orders.',
            focus: ['bff', 'api'],
            activeEdges: ['bff-api'],
            nodeState: { api: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['api', 'bff'], label: '200 OK', tone: 'response' }],
          },
          {
            title: 'The BFF passes the data on',
            caption: 'The browser gets the orders. Even if an XSS bug ran on the page, there would be no token for it to steal. Logging out deletes the BFF session and revokes the refresh token.',
            focus: ['browser', 'bff'],
            activeEdges: ['b-bff'],
            nodeState: { browser: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['bff', 'browser'], label: '200 JSON', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'What the IETF recommends for browser apps',
      text: 'The IETF published [RFC 10017: OAuth 2.0 for Browser-Based Applications](https://www.rfc-editor.org/rfc/rfc10017) in August 2026 as a Best Current Practice. It describes several patterns "in decreasing order of security", and the BFF comes first. The BFF "manages OAuth access and refresh tokens in the context of a cookie-based session", and "there are no tokens available to extract from the browser". The RFC says this design is "strongly recommended for business applications, sensitive applications, and applications that handle personal data".',
    },
    {
      kind: 'text',
      text: 'So for a typical first-party web app, the advice is simple. If it talks only to its own backend, use the server-side sessions from the previous lesson. If it must call token-protected APIs, put a BFF in front of them so the browser still holds only a session cookie.',
    },
    { kind: 'heading', text: 'OAuth 2.0: letting one app act on your behalf' },
    {
      kind: 'text',
      text: 'So far, tokens simply "came back" after sign-in. **OAuth 2.0** is the standard that defines how. Its original job is **delegated authorization**. Suppose a photo-printing site, PrintShop, wants to read your photos from a photo service. The bad old way was to give PrintShop your photo-service password.\n\nWith OAuth, you log in at the photo service itself and approve a specific, limited permission. That permission is called a **scope**, like `photos.read`. PrintShop then receives an access token for just that.\n\nThe recommended flow for almost every kind of app is the **authorization code flow with PKCE**. PKCE stands for Proof Key for Code Exchange, defined in [RFC 7636](https://www.rfc-editor.org/rfc/rfc7636), and it is pronounced "pixy". Step through it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Authorization code flow with PKCE',
        width: 800,
        height: 380,
        nodes: [oUser, oClient, oAuth, oPhotos],
        edges: [
          { id: 'u-c', from: 'user', to: 'client' },
          { id: 'u-a', from: 'user', to: 'auth' },
          { id: 'c-a', from: 'client', to: 'auth', label: 'back channel', curve: 20 },
          { id: 'c-p', from: 'client', to: 'photos' },
        ],
        steps: [
          {
            title: 'You ask PrintShop to import photos',
            caption: 'You click "Import from Photos" on PrintShop. PrintShop needs your permission, which only the photo service can grant.',
            focus: ['user', 'client'],
            activeEdges: ['u-c'],
            packets: [{ path: ['user', 'client'], label: 'Import photos' }],
          },
          {
            title: 'PrintShop prepares PKCE and state',
            caption: 'PrintShop generates a random secret, the `code_verifier`, and its SHA-256 hash, the `code_challenge`. Because a hash is one-way, the challenge can be shown to anyone without revealing the verifier. It also generates a random `state`. It keeps both the verifier and the state in your session.',
            focus: ['client'],
            nodeState: { client: { tone: 'busy', badge: 'verifier kept' } },
            inspect: [{ label: 'PKCE values', content: 'code_verifier  (secret, stays in PrintShop)\n  dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk\n\ncode_challenge = BASE64URL(SHA256(verifier))\n  E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM\n\nstate = af0ifjsldkj' }],
          },
          {
            title: 'Redirect to the authorization server',
            caption: 'PrintShop redirects your browser to the photo service’s authorization server. The request says who PrintShop is, what it wants, where to send you back, and the code challenge. Only the hash travels. The verifier stays behind.',
            focus: ['user', 'client', 'auth'],
            activeEdges: ['u-c', 'u-a'],
            packets: [
              { path: ['client', 'user'], label: '302 redirect', tone: 'response' },
              { path: ['user', 'auth'], label: 'GET /authorize', delay: 1 },
            ],
            inspect: [{ label: 'Request your browser sends', content: authorizeRequest }],
          },
          {
            title: 'You log in at the photo service',
            caption: 'You type your password into the **photo service’s** own login page. PrintShop never sees it. If you are already logged in there, this step is skipped.',
            focus: ['user', 'auth'],
            activeEdges: ['u-a'],
            nodeState: { auth: { tone: 'ok', badge: 'logged in' } },
            packets: [{ path: ['user', 'auth'], label: 'password' }],
          },
          {
            title: 'You approve the request',
            caption: 'The authorization server shows a consent screen listing exactly what PrintShop asked for. You click **Allow**.',
            focus: ['user', 'auth'],
            activeEdges: ['u-a'],
            nodeState: { user: { tone: 'ok', badge: 'Allow' } },
            inspect: [{ label: 'Consent screen', content: 'PrintShop wants to:\n  • View your photos (read-only)\n\n[ Cancel ]   [ Allow ]' }],
          },
          {
            title: 'Redirect back with a one-time code',
            caption: 'The authorization server sends your browser back to PrintShop’s registered redirect URI, the callback address PrintShop registered in advance. The redirect carries a short-lived, single-use **authorization code** and the same `state`. PrintShop checks that the state matches, so it knows this is the flow it started.',
            focus: ['user', 'client', 'auth'],
            activeEdges: ['u-a', 'u-c'],
            packets: [
              { path: ['auth', 'user'], label: '302 + code', tone: 'response' },
              { path: ['user', 'client'], label: 'GET /callback', delay: 1 },
            ],
            inspect: [{ label: 'Redirect response', content: 'HTTP/1.1 302 Found\nLocation: https://printshop.example/callback\n  ?code=SplxlOBeZQQYbYS6WxSbIA\n  &state=af0ifjsldkj' }],
          },
          {
            title: 'Exchange the code and verifier for tokens',
            caption: 'PrintShop’s server calls the authorization server directly over the **back channel**, not through the browser. It sends the code **plus the original code_verifier**, and proves who it is with its client secret. A mobile app cannot keep a secret and relies on PKCE alone.',
            focus: ['client', 'auth'],
            activeEdges: ['c-a'],
            packets: [{ path: ['client', 'auth'], label: 'POST /token' }],
            inspect: [{ label: 'Back-channel request', content: tokenRequest }],
          },
          {
            title: 'The authorization server checks and issues tokens',
            caption: 'It checks that the code is valid, unused, and issued to PrintShop for this redirect URI. It also hashes the verifier with SHA-256, encodes it as Base64URL, and checks that the result equals the challenge from step 3. A stolen code is useless without the verifier.',
            focus: ['client', 'auth'],
            activeEdges: ['c-a'],
            nodeState: { auth: { tone: 'ok', badge: 'PKCE OK' }, client: { tone: 'ok', badge: 'has token' } },
            packets: [{ path: ['auth', 'client'], label: 'access token', tone: 'response' }],
            inspect: [{ label: 'Token response', content: '{ "access_token": "eyJhbGciOiJSUzI1NiIs…",\n  "token_type": "Bearer",\n  "expires_in": 3600,\n  "refresh_token": "rt_Hk27…",\n  "scope": "photos.read" }' }],
          },
          {
            title: 'PrintShop calls the Photos API',
            caption: 'PrintShop sends the access token to the resource server, the API that actually holds your photos.',
            focus: ['client', 'photos'],
            activeEdges: ['c-p'],
            packets: [{ path: ['client', 'photos'], label: 'GET /v1/photos' }],
            inspect: [{ label: 'HTTP request', content: 'GET /v1/photos HTTP/1.1\nHost: api.photos.example\nAuthorization: Bearer eyJhbGciOiJSUzI1NiIs…' }],
          },
          {
            title: 'Access within the granted scope',
            caption: 'The Photos API validates the token and sees scope `photos.read`, so it returns your photos. A request to delete a photo would get `403`: you never granted that.',
            focus: ['client', 'photos'],
            activeEdges: ['c-p'],
            nodeState: { photos: { tone: 'ok', badge: 'scope OK' } },
            packets: [{ path: ['photos', 'client'], label: '200 OK', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Why the code and the PKCE dance?',
      text: 'Redirects pass through the browser, where URLs can leak. They can leak through history, logs or a malicious app on a phone registered for the same link. So the redirect only carries a short-lived **code**. The real tokens are fetched over a direct server-to-server call. PKCE closes the remaining gap. Even if an attacker steals the code, they cannot exchange it without the verifier, which never left the client.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'The same flow at Google, and the current security rules',
      text: 'Google’s developer guide [Using OAuth 2.0 to Access Google APIs](https://developers.google.com/identity/protocols/oauth2) lists the same basic steps you just stepped through. First, obtain credentials by registering the app. Then: "Obtain an access token from the Google Authorization Server", "Examine scopes of access granted by the user", "Send the access token to an API", and "Refresh the access token, if necessary."\n\nRFC 9700 (January 2025), the current OAuth security best practice, states "Public clients MUST use PKCE". Public clients are apps that cannot keep a secret, such as mobile apps. The RFC recommends PKCE for all other clients too. It also says clients "SHOULD NOT use the implicit grant", an older flow that returned tokens directly in the redirect URL.',
    },
    {
      kind: 'text',
      text: '**OAuth 2.0 is about authorization, not login.** The access token says "the bearer may read these photos". It is meant for the API, and it does not reliably tell PrintShop *who you are*.\n\n[OpenID Connect (OIDC)](https://openid.net/specs/openid-connect-core-1_0.html) adds identity. Its specification calls it "a simple identity layer on top of the OAuth 2.0 protocol". The client asks for the `openid` scope, often with `profile` and `email`. The token response then also includes an **ID token**. This is a JWT whose audience is the client app. It states who the user is, who issued it, which app it is for and when it expires, using the `sub`, `iss`, `aud` and `exp` claims.\n\nThis is what "Sign in with…" buttons use. The client validates the ID token to log you in, and uses the access token only for calling APIs. Never send an ID token to an API as if it were an access token.',
    },
    {
      kind: 'think',
      question: 'An attacker intercepts the authorization code in the redirect. The client app uses PKCE. Can the attacker get an access token?',
      answer: 'No. To exchange the code, the token endpoint requires the `code_verifier` whose SHA-256 hash matches the `code_challenge` sent at the start. The verifier was generated by the real client and never left it. Only its hash traveled through the browser, and a hash cannot be reversed. The code is also single-use and expires within minutes. So the attacker is left with nothing useful.',
    },
  ],
  takeaways: [
    'Tokens serve callers that cookie sessions fit poorly: mobile apps, APIs on other domains, service-to-service calls, and delegated access for third-party apps.',
    'An **access token** is a short-lived bearer credential sent to APIs in `Authorization: Bearer …`. It is either opaque (checked by introspection) or self-contained (a JWT checked locally).',
    'A **refresh token** is a long-lived secret sent only to the authorization server’s token endpoint. Rotate it on every use; if an old one is reused, revoke the whole family.',
    'A JWT is `header.payload.signature`, **signed, not encrypted**. Verify it against an allowed algorithm and key, then check `exp`, `iss` and `aud`. It suits short-lived access tokens, service calls and ID tokens, not long-lived browser sessions.',
    'In the browser, keep tokens away from JavaScript: a backend for frontend holds them and gives the browser only a session cookie.',
    '**OAuth 2.0** (authorization code + PKCE) delegates limited access without sharing passwords. **OpenID Connect** adds an ID token for login.',
  ],
  explainIt:
    'Access tokens and refresh tokens split one job in two. The access token is a short-lived bearer credential, say 15 minutes, sent to APIs in the Authorization header. It can be opaque and checked by introspection, or a signed JWT that APIs verify locally with a public key, checking the algorithm, expiry, issuer and audience. The refresh token is long-lived and goes only to the authorization server to get new access tokens. I rotate it on every use and revoke the whole family if an old one is replayed.\n\nJWTs are signed, not encrypted, and cannot be revoked before they expire, so I keep them short-lived and never use them as long-lived browser sessions. For a browser app that calls token-protected APIs, a backend for frontend holds the tokens and the browser gets only a session cookie. OAuth 2.0 with the authorization code flow and PKCE issues the tokens, and OpenID Connect adds an ID token for login.',
  references: [
    {
      title: 'RFC 6749: The OAuth 2.0 Authorization Framework',
      url: 'https://www.rfc-editor.org/rfc/rfc6749',
      source: 'IETF',
      note: 'The core standard: roles, access tokens, refresh tokens, the token endpoint and error codes like invalid_grant.',
    },
    {
      title: 'RFC 6750: The OAuth 2.0 Authorization Framework: Bearer Token Usage',
      url: 'https://www.rfc-editor.org/rfc/rfc6750',
      source: 'IETF',
      note: 'How access tokens travel in the Authorization header, and the 401 responses APIs send back.',
    },
    {
      title: 'RFC 7519: JSON Web Token (JWT)',
      url: 'https://www.rfc-editor.org/rfc/rfc7519',
      source: 'IETF',
      note: 'The JWT specification, including the standard claims iss, sub, aud, exp, iat and jti.',
    },
    {
      title: 'RFC 7662: OAuth 2.0 Token Introspection',
      url: 'https://www.rfc-editor.org/rfc/rfc7662',
      source: 'IETF',
      note: 'How an API asks the authorization server whether an opaque token is still active. Short and readable.',
    },
    {
      title: 'RFC 8725: JSON Web Token Best Current Practices',
      url: 'https://www.rfc-editor.org/rfc/rfc8725',
      source: 'IETF',
      note: 'The known JWT attacks, including alg none and algorithm confusion, and the rules that prevent them.',
    },
    {
      title: 'RFC 9700: Best Current Practice for OAuth 2.0 Security',
      url: 'https://www.rfc-editor.org/rfc/rfc9700',
      source: 'IETF',
      note: 'Today’s OAuth security rules: PKCE, refresh token rotation and reuse detection, and avoiding the implicit grant. Advanced.',
    },
    {
      title: 'RFC 10017: OAuth 2.0 for Browser-Based Applications',
      url: 'https://www.rfc-editor.org/rfc/rfc10017',
      source: 'IETF',
      note: 'Where browser apps should keep tokens, with the BFF pattern ranked as the most secure option.',
    },
    {
      title: 'JSON Web Token - OWASP Cheat Sheet Series',
      url: 'https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html',
      source: 'OWASP',
      note: 'Practical JWT threats and fixes, and why JWTs make poor stateless user sessions.',
    },
  ],
});
