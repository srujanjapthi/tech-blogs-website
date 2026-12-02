import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Shared nodes (diagrams 1 and 2) ---------- */

const sBrowser: DiagramNode = {
  id: 'browser',
  label: 'Browser',
  kind: 'browser',
  x: 100,
  y: 170,
  w: 120,
  info: 'Asha’s browser. It stores cookies and automatically sends them back to the site that set them.',
};

const sApp: DiagramNode = {
  id: 'app',
  label: 'App server',
  kind: 'server',
  x: 370,
  y: 170,
  w: 140,
  info: 'Checks the password at login and creates a session. On every later request, it looks the session up to find out who is calling.',
};

const sDb: DiagramNode = {
  id: 'db',
  label: 'Database',
  sublabel: 'users, orders, carts',
  kind: 'database',
  x: 660,
  y: 80,
  w: 180,
  info: 'The main database. It stores each user’s email and a slow, salted **hash** of their password (never the password itself), plus orders and saved carts.',
};

const sSessions: DiagramNode = {
  id: 'sessions',
  label: 'Session store',
  sublabel: 'Redis',
  kind: 'cache',
  x: 660,
  y: 260,
  w: 180,
  info: 'Maps random session IDs to session data, such as the user ID, with an expiry. Every app server shares it, so any of them can recognize the user (see [Stateless services and sessions](lesson:stateless-services-and-sessions)).',
};

/* ---------- Diagram 3: logout ---------- */

const lLaptop: DiagramNode = {
  id: 'laptop',
  label: 'Laptop',
  sublabel: 'browser',
  kind: 'browser',
  x: 100,
  y: 90,
  w: 130,
  info: 'Asha’s laptop browser. It holds the cookie for one of her sessions.',
};

const lPhone: DiagramNode = {
  id: 'phone',
  label: 'Phone',
  sublabel: 'browser',
  kind: 'mobile',
  x: 100,
  y: 260,
  w: 130,
  info: 'Asha’s phone browser. It holds the cookie for a different session. Each device that logs in gets its own session.',
};

const lApp: DiagramNode = {
  id: 'app',
  label: 'App server',
  kind: 'server',
  x: 380,
  y: 175,
  w: 140,
  info: 'Handles logout by deleting sessions from the store. Once a session is gone, its cookie no longer identifies anyone.',
};

const lSessions: DiagramNode = {
  id: 'sessions',
  label: 'Session store',
  sublabel: 'Redis',
  kind: 'cache',
  x: 660,
  y: 175,
  w: 180,
  info: 'Holds one entry per session, plus a set per user listing that user’s session IDs, so the server can find all of them at once.',
};

const SID = 'Vt3mQ8xL2pR7kW9zN4bJ6cY1';
const GUEST = 'G7kP2vQ9xW4mT8rB1nL5sD3h';
const NEW_SID = 'Rk9wT3yH6uJ2nM5qA8cE4fX7';
const PHONE_SID = 'Pq7nZ2kD5sW8hL3vB6mR9tC4';
const LIB_SID = 'Hy4cN7rF2jQ9wK6pT3xV8bM5';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Asha buys a pressure cooker for ₹1,250 on a shopping site and opens her invoice. The address bar shows `/invoices/1043`. Out of curiosity, she changes it to `1044`. The page loads someone else’s invoice: a stranger’s name, home address and phone number.\n\nThe site knew exactly who Asha was, because she had logged in with her password. What it never asked was whether *this* invoice was hers to see. That gap is one of the most common security bugs on the web.\n\nEvery request raises two questions. **Who is making it?** And **are they allowed to do this?** The first is **authentication**, often shortened to *authn*: proving who you are. The second is **authorization**, or *authz*: deciding what you may do. They’re different steps, and they fail in different ways.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The security desk and the access card',
      text: 'Think of walking into a large office building. At the security desk, you show your ID, and the guard checks it against the list of people allowed in. That’s authentication. In return, you get an access card.\n\nThe card has no name on it, just a number. The building’s system knows whose card it is and which floors it opens. Yours opens floors 3 and 4, not the server room on 7. A reader at every door checks the card before it opens. That’s authorization.\n\nIf you lose the card, the desk switches it off in the system. From that moment it opens nothing, whoever holds it.',
    },
    {
      kind: 'table',
      caption: 'Each part of the office entry has a partner on a website.',
      columns: ['At the office', 'On a website', 'Name'],
      rows: [
        ['The desk checks your ID once', 'The server checks your password at login', 'Authentication'],
        ['The access card: just a number', 'A random session ID, kept in a cookie', 'Session ID'],
        ['The building system’s record for each card', 'The server’s record for each session', 'Session'],
        ['A card reader at every door', 'A server-side check on every request', 'Authorization'],
        ['Your card opens floors 3 and 4 only', 'You may open your own invoices only', 'Permissions'],
        ['The desk switches the card off', 'The server deletes the session', 'Logout'],
        ['A visitor pass, taken back when you get your own card', 'A guest session, replaced at login', 'Guest session'],
      ],
    },
    {
      kind: 'text',
      text: 'Asha’s invoice bug is a building where every door checks that you have *a* card, but never which floors it opens.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Authentication', meaning: 'Checking who the caller is: a password, a passkey (a key pair stored on your phone or laptop and unlocked with a fingerprint or PIN), or a one-time code.' },
        { term: 'Authorization', meaning: 'Deciding whether an authenticated caller may perform a specific action on a specific resource.' },
        { term: 'Session', meaning: 'A record on the server that remembers a visitor between requests: who they are once logged in, and small items such as a cart.' },
        { term: 'Session ID', meaning: 'A long random string that names one session. The browser keeps it in a cookie and sends it with every request.' },
        { term: 'Guest session', meaning: 'A session for a visitor who hasn’t logged in yet, often used to hold a shopping cart.' },
        { term: 'Session fixation', meaning: 'An attack where someone plants a session ID they know in a victim’s browser, then waits for the victim to log in with it.' },
      ],
    },
    {
      kind: 'table',
      caption: 'The two HTTP status codes that match these two questions.',
      columns: ['Status', 'Meaning', 'Example'],
      rows: [
        ['`401 Unauthorized`', 'Not authenticated: credentials are missing, invalid or expired. (The name is historical; it really means "unauthenticated".)', 'No session cookie, or a session that has expired'],
        ['`403 Forbidden`', 'Authenticated, but not allowed to do this', 'A viewer tries to delete a document'],
      ],
    },
    {
      kind: 'text',
      text: '**401 means “who are you?” 403 means “I know who you are, and no.”**',
    },
    { kind: 'heading', text: 'Storing passwords correctly' },
    {
      kind: 'text',
      text: 'Before anyone can log in, the server has to store passwords somewhere. Plan for the worst: one day the database will leak. What should the attacker find?\n\nNot the passwords. The tool for this is a **cryptographic hash function**. You met hash functions in [Consistent hashing](lesson:consistent-hashing): they turn any input into a fixed-size number. A *cryptographic* hash adds one more property: it’s **one-way**. Computing the hash of `correct-horse-42` is easy. Going from the hash back to the password is practically impossible.\n\nSo the server stores only the hash. At login, it hashes whatever the user typed and compares the two hashes. If they match, the password was right, and the server never had to keep the password itself. It’s like a paper shredder that always shreds the same page into the same pattern. You can check whether a new page matches the shreds, but you can’t rebuild the page from them.\n\nAttackers who steal the hashes can still **guess**. They hash `password1`, `123456` and millions of other likely passwords, and look for matches. So good password storage is about making every guess slow and expensive.',
    },
    {
      kind: 'list',
      items: [
        '**Never store plaintext**, and never use reversible encryption: whoever gets the key gets every password.',
        '**Never use a fast hash alone** (MD5, SHA-1, SHA-256). These were designed to be fast, which helps attackers. GPUs are graphics cards that can run thousands of small calculations in parallel. With them, attackers can try billions of guesses per second.',
        '**Use a slow, salted password hashing function**: **Argon2id**, **scrypt** or **bcrypt**. Argon2id is the first choice in the guidance from OWASP, a nonprofit that publishes widely used web security advice. These functions are expensive to compute on purpose, and their cost can be raised as hardware gets faster. A delay nobody notices during one login adds up to an impractical amount of work across billions of guesses.',
        '**Salt** every hash. A salt is a random value generated per user and stored with the hash, so identical passwords produce different hashes. Salts also make precomputed tables useless: lists of the hashes of millions of common passwords, worked out in advance. Password hashing functions generate and store the salt for you.',
      ],
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'An Argon2id hash as stored in the database (hash part shortened). The settings and salt live in the string itself, so the server can verify a password later. Base64 is a way of writing raw bytes using only letters, digits and a few symbols.',
      code: `$argon2id$v=19$m=19456,t=2,p=1$c29tZXNhbHQxMjM0NTY3OA$Hq3b8…

argon2id                 the algorithm
v=19                     algorithm version
m=19456,t=2,p=1          memory (KiB), iterations, parallelism
c29tZXNhbHQxMjM0NTY3OA   the salt (Base64 text)
Hq3b8…                   the hash itself`,
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Where the Argon2id numbers come from',
      text: 'The settings in the hash above aren’t arbitrary. OWASP’s [Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), as published in 2026, says: "Use Argon2id with a minimum configuration of 19 MiB of memory, an iteration count of 2, and 1 degree of parallelism." That’s `m=19456` (KiB), `t=2`, `p=1`. For older systems still on bcrypt, it recommends a work factor of at least 10.',
    },
    {
      kind: 'text',
      text: '**Store a slow, salted hash. Never the password.**',
    },
    { kind: 'heading', text: 'Session-based login, step by step' },
    {
      kind: 'text',
      text: 'HTTP forgets everything between requests. So once Asha has proved who she is, how does the server recognize her next click? For websites, the classic answer is a **server-side session**, and it works just like the office access card.\n\nAt login, the server creates a session record in a shared store and gives the browser only a random **session ID** in a cookie. The browser sends that cookie with every request. The server looks the ID up and finds out who’s calling. Like the card, the ID itself means nothing. All the facts stay on the server.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Logging in with a session, then making a request',
        width: 800,
        height: 330,
        nodes: [sBrowser, sApp, sDb, sSessions],
        edges: [
          { id: 'b-a', from: 'browser', to: 'app' },
          { id: 'a-d', from: 'app', to: 'db' },
          { id: 'a-s', from: 'app', to: 'sessions' },
        ],
        steps: [
          {
            title: 'Asha submits the login form',
            caption: 'The browser sends her email and password to the server. This must happen over HTTPS, so nobody on the network can read the password. We’ll follow the login, then one ordinary request after it.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            packets: [{ path: ['browser', 'app'], label: 'POST /login' }],
            inspect: [{ label: 'HTTP request (inside TLS)', content: 'POST /login HTTP/1.1\nHost: shop.example.com\nContent-Type: application/x-www-form-urlencoded\n\nemail=asha%40example.com&password=correct-horse-42' }],
          },
          {
            title: 'Look up the user',
            caption: 'The server fetches the stored password hash for that email.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            packets: [{ path: ['app', 'db'], label: 'SELECT …' }],
            inspect: [{ label: 'SQL query', content: 'SELECT id, password_hash\nFROM users\nWHERE email = $1;   -- $1 = asha@example.com' }],
          },
          {
            title: 'The stored hash comes back',
            caption: 'The database returns her user ID and the Argon2id hash. The password itself was never stored, so it can’t be returned.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { badge: '1 row' } },
            packets: [{ path: ['db', 'app'], label: '1 row', tone: 'data' }],
            inspect: [{ label: 'Row returned', content: 'id:            42\npassword_hash: $argon2id$v=19$m=19456,t=2,p=1$\n               c29tZXNhbHQxMjM0NTY3OA$Hq3b8…' }],
          },
          {
            title: 'Verify the password',
            caption: 'The server hashes the submitted password with the same salt and settings, then compares. They match. A wrong password and an unknown email get the same generic message, so attackers can’t tell which accounts exist.',
            focus: ['app'],
            nodeState: { app: { tone: 'ok', badge: 'password OK' } },
            inspect: [{ label: 'Pseudocode', content: 'ok = argon2id.verify(row.password_hash,\n                     form.password)\nif (!ok) return 401 "invalid email or password"' }],
          },
          {
            title: 'Create a session in the store',
            caption: 'The server generates a new random session ID that nobody can guess. It stores the user ID and the login time under that ID. `EX 1800` gives the key a 30-minute time to live (TTL), after which Redis deletes it.',
            focus: ['app', 'sessions'],
            activeEdges: ['a-s'],
            nodeState: { sessions: { tone: 'ok', badge: 'new session' } },
            packets: [{ path: ['app', 'sessions'], label: 'SET session', tone: 'data' }],
            inspect: [{ label: 'Redis command', content: `SET session:${SID}\n    '{"user_id":42,\n      "created_at":"2026-11-30T09:00:00Z"}'\n    EX 1800\n\n(the key expires after 30 minutes)` }],
          },
          {
            title: 'Send the session cookie',
            caption: 'The cookie holds only the random ID. `HttpOnly` hides it from JavaScript. `Secure` sends it only over HTTPS. `SameSite=Lax` keeps it off most requests that another website triggers. `Path=/` sends it for every page on the site.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            nodeState: { browser: { tone: 'ok', badge: 'cookie stored' } },
            packets: [{ path: ['app', 'browser'], label: '303 + Set-Cookie', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: `HTTP/1.1 303 See Other\nLocation: /orders\nSet-Cookie: session=${SID};\n  HttpOnly; Secure; SameSite=Lax; Path=/` }],
          },
          {
            title: 'The next request carries the cookie',
            caption: 'When Asha opens her orders page, the browser attaches the cookie automatically. No password is sent again.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            packets: [{ path: ['browser', 'app'], label: 'GET /orders' }],
            inspect: [{ label: 'HTTP request', content: `GET /orders HTTP/1.1\nHost: shop.example.com\nCookie: session=${SID}` }],
          },
          {
            title: 'Look up the session',
            caption: 'The server finds the ID in the store and learns this is user 42. It also resets the 30-minute timer, because Asha is active. A missing or expired session would get `401`, or a redirect to the login page.',
            focus: ['app', 'sessions'],
            activeEdges: ['a-s'],
            nodeState: { sessions: { tone: 'ok', badge: 'user 42' } },
            packets: [
              { path: ['app', 'sessions'], label: 'GET session' },
              { path: ['sessions', 'app'], label: 'user_id 42', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Redis commands', content: `GET session:${SID}\n-> '{"user_id":42,"created_at":"2026-11-30T09:00:00Z"}'\n\nEXPIRE session:${SID} 1800\n(idle timer restarts)` }],
          },
          {
            title: 'Load only Asha’s orders',
            caption: 'Now the server knows **who** is asking. It still has to decide **what** she may see. The query is scoped to user 42, taken from the session and never from the request, so only her rows come back.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { badge: '3 rows' } },
            packets: [
              { path: ['app', 'db'], label: 'SELECT orders' },
              { path: ['db', 'app'], label: '3 rows', tone: 'data', delay: 1 },
            ],
            inspect: [
              { label: 'SQL query', content: 'SELECT id, total, status\nFROM orders\nWHERE user_id = $1;   -- $1 = 42, from the session' },
              { label: 'Rows returned', content: 'id    total     status\n1043  1250.00   delivered\n1051   499.00   shipped\n1066  1899.00   placed' },
            ],
          },
          {
            title: 'Respond with her orders',
            caption: 'The server sends back Asha’s orders and nobody else’s. Every later request repeats steps 7 to 10: cookie, lookup, scoped query, response.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            nodeState: { browser: { tone: 'ok', badge: '200 OK' } },
            packets: [{ path: ['app', 'browser'], label: '200 OK', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The session ID must be impossible to guess, because anyone who has it is treated as Asha. OWASP’s [Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) says session IDs "must have at least 64 bits of entropy". Entropy here means unpredictable randomness. The 24-character ID above, built from a cryptographically secure random generator, has well over that.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Why SameSite matters',
      text: 'Browsers attach cookies automatically, even when another website triggered the request. A malicious page could submit a hidden form to your bank, and the browser would add your bank cookie. This attack is called **[cross-site request forgery (CSRF)](lesson:web-security-essentials)**. `SameSite=Lax` keeps cookies off cross-site form posts and background requests, but still sends them when you follow a link to the site. `SameSite=Strict` never sends them cross-site. Browsers don’t all apply the same default when the attribute is missing, so always set it explicitly. Sites often add CSRF tokens as well.',
    },
    { kind: 'heading', text: 'How long a session lives: idle and absolute timeouts' },
    {
      kind: 'text',
      text: 'An access card that works forever is a gift to whoever finds a lost one. Sessions are the same: a forgotten laptop at a café, or a stolen cookie, stays dangerous for as long as the session lives. So sessions end on their own, in two ways.\n\nAn **idle timeout** ends a session after a stretch with no requests. The diagram did this by resetting the key’s TTL on each request. If Asha walks away for 30 minutes, the key expires and she must log in again.\n\nAn **absolute timeout** ends a session a fixed time after login, however active the user is. This caps how long a stolen session ID stays useful. The server checks it by comparing `created_at` with the current time on each request.\n\nOWASP suggests idle timeouts of "2-5 minutes for high-value applications and 15-30 minutes for low risk applications". For absolute timeouts it gives "between 4 and 8 hours" for an office worker using an app all day. A bank picks the short end; a shop can be more relaxed.',
    },
    {
      kind: 'code',
      language: 'ts',
      caption: 'Checking both timeouts on every request (simplified). The store’s TTL handles the idle timeout; the code handles the absolute one.',
      code: `const IDLE_SECONDS = 30 * 60;          // 30 minutes without activity
const ABSOLUTE_MS = 8 * 60 * 60 * 1000;  // 8 hours after login

const raw = await redis.get(\`session:\${sessionId}\`);
if (!raw) return res.status(401).end();          // expired or logged out

const session = JSON.parse(raw);
if (Date.now() - Date.parse(session.created_at) > ABSOLUTE_MS) {
  await redis.del(\`session:\${sessionId}\`);
  return res.status(401).end();                  // too old: log in again
}
await redis.expire(\`session:\${sessionId}\`, IDLE_SECONDS); // still active`,
    },
    {
      kind: 'text',
      text: 'Two timeouts, two places. Redis handles the idle one by itself: the key disappears 30 minutes after the last `EXPIRE`. The absolute one needs code, because Redis doesn’t know when Asha logged in. That’s what `created_at` remembers.',
    },
    { kind: 'heading', text: 'Guest sessions: before the user logs in' },
    {
      kind: 'text',
      text: 'Many sites need to remember visitors who haven’t logged in. A shop lets you fill a cart first and log in at checkout. The answer is a **guest session**, also called an anonymous session: an ordinary session with no user ID, created the first time the site has something to remember. It’s the office visitor pass.\n\nThe interesting moment is login. The server must not simply write the user ID into the guest session and keep its ID. Instead it creates a **brand-new session ID**, moves over anything worth keeping, and deletes the old session. Let’s watch Asha shop as a guest, then log in.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A guest cart, then login with a new session ID',
        width: 800,
        height: 330,
        nodes: [sBrowser, sApp, sDb, sSessions],
        edges: [
          { id: 'b-a', from: 'browser', to: 'app' },
          { id: 'a-d', from: 'app', to: 'db' },
          { id: 'a-s', from: 'app', to: 'sessions' },
        ],
        steps: [
          {
            title: 'A visitor adds an item to the cart',
            caption: 'Asha hasn’t logged in. She adds two of item `SKU-1001` to her cart. Her browser has no cookie for this site yet.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            packets: [{ path: ['browser', 'app'], label: 'POST /cart/items' }],
            inspect: [{ label: 'HTTP request', content: 'POST /cart/items HTTP/1.1\nHost: shop.example.com\nContent-Type: application/json\n(no Cookie header yet)\n\n{"sku":"SKU-1001","qty":2}' }],
          },
          {
            title: 'The server creates a guest session',
            caption: 'It stores the cart under a new random ID, with `user_id` set to null. A guest session grants no special rights, so it can live longer: here 7 days (604,800 seconds) since the last activity.',
            focus: ['app', 'sessions'],
            activeEdges: ['a-s'],
            nodeState: { sessions: { tone: 'ok', badge: 'guest session' } },
            packets: [{ path: ['app', 'sessions'], label: 'SET session', tone: 'data' }],
            inspect: [{ label: 'Redis command', content: `SET session:${GUEST}\n    '{"user_id":null,\n      "cart":[{"sku":"SKU-1001","qty":2}]}'\n    EX 604800` }],
          },
          {
            title: 'The browser gets a guest cookie',
            caption: 'The cookie has the same protective attributes as a logged-in one. Asha can now browse, leave and come back, and her cart is still there.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            nodeState: { browser: { tone: 'ok', badge: 'guest cookie' } },
            packets: [{ path: ['app', 'browser'], label: '201 + Set-Cookie', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: `HTTP/1.1 201 Created\nSet-Cookie: session=${GUEST};\n  HttpOnly; Secure; SameSite=Lax; Path=/` }],
          },
          {
            title: 'At checkout, Asha logs in',
            caption: 'The login form is posted with the guest cookie attached, as the browser always does.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            packets: [{ path: ['browser', 'app'], label: 'POST /login' }],
            inspect: [{ label: 'HTTP request (inside TLS)', content: `POST /login HTTP/1.1\nHost: shop.example.com\nCookie: session=${GUEST}\nContent-Type: application/x-www-form-urlencoded\n\nemail=asha%40example.com&password=correct-horse-42` }],
          },
          {
            title: 'Check the password',
            caption: 'The server loads the password hash and verifies it, exactly as in the first diagram. Asha is user 42.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { app: { tone: 'ok', badge: 'password OK' } },
            packets: [
              { path: ['app', 'db'], label: 'SELECT …' },
              { path: ['db', 'app'], label: 'hash', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Read the guest session',
            caption: 'The server loads the guest session to see what Asha collected before logging in.',
            focus: ['app', 'sessions'],
            activeEdges: ['a-s'],
            packets: [
              { path: ['app', 'sessions'], label: 'GET session' },
              { path: ['sessions', 'app'], label: 'guest cart', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Redis command', content: `GET session:${GUEST}\n-> '{"user_id":null,\n     "cart":[{"sku":"SKU-1001","qty":2}]}'` }],
          },
          {
            title: 'Create a brand-new session ID',
            caption: 'The logged-in session gets a fresh random ID and the shorter logged-in timeout. The guest ID is never promoted to a logged-in one, for a reason we’ll see right after this login.',
            focus: ['app', 'sessions'],
            activeEdges: ['a-s'],
            nodeState: { sessions: { tone: 'ok', badge: 'new ID' } },
            packets: [{ path: ['app', 'sessions'], label: 'SET session', tone: 'data' }],
            inspect: [{ label: 'Redis command', content: `SET session:${NEW_SID}\n    '{"user_id":42,\n      "created_at":"2026-11-30T09:12:00Z"}'\n    EX 1800` }],
          },
          {
            title: 'Merge the guest cart into her saved cart',
            caption: 'Asha may already have a saved cart from an earlier visit. The server adds the guest items to it. If the same item is in both, the quantities are added together.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            packets: [{ path: ['app', 'db'], label: 'merge cart', tone: 'data' }],
            inspect: [{ label: 'SQL (PostgreSQL)', content: "INSERT INTO cart_items (user_id, sku, qty)\nVALUES (42, 'SKU-1001', 2)\nON CONFLICT (user_id, sku)\nDO UPDATE SET qty = cart_items.qty + EXCLUDED.qty;" }],
          },
          {
            title: 'Delete the old guest session',
            caption: 'The guest session has done its job. Deleting it means the old ID now points to nothing.',
            focus: ['app', 'sessions'],
            activeEdges: ['a-s'],
            nodeState: { sessions: { tone: 'warn', badge: 'guest deleted' } },
            packets: [{ path: ['app', 'sessions'], label: 'DEL session', tone: 'data' }],
            inspect: [{ label: 'Redis command', content: `DEL session:${GUEST}` }],
          },
          {
            title: 'Send the new cookie',
            caption: 'The response replaces the cookie with the new ID. Asha sees her merged cart at checkout. Anyone holding the old guest ID holds nothing.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            nodeState: { browser: { tone: 'ok', badge: 'new cookie' } },
            packets: [{ path: ['app', 'browser'], label: '303 + Set-Cookie', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: `HTTP/1.1 303 See Other\nLocation: /checkout\nSet-Cookie: session=${NEW_SID};\n  HttpOnly; Secure; SameSite=Lax; Path=/` }],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Why a new ID at login: session fixation',
      text: 'Suppose the server kept the guest ID and just added `user_id: 42` to it. An attacker could visit the shop, get a guest ID, and find a way to plant that cookie in Asha’s browser. When Asha logs in, the attacker’s copy of the same ID is now logged in as Asha. This is **session fixation**.\n\nIssuing a new ID at login defeats it. The attacker still knows only the old ID, which no longer exists. It’s why the office desk takes back your visitor pass and hands you a new card, instead of upgrading a pass someone might have copied.\n\nOWASP’s session cheat sheet says the ID "must be renewed or regenerated by the web application after any privilege level change". Logging in is the most common privilege change. Becoming an admin is another.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'How Django handles this',
      text: 'The Django web framework does both steps for you. Its [sessions documentation](https://docs.djangoproject.com/en/stable/topics/http/sessions/) says its `login()` function calls `cycle_key()`, which "Creates a new session key while retaining the current session data", "to mitigate against session fixation". Its [authentication documentation](https://docs.djangoproject.com/en/stable/topics/auth/default/) adds that "any data set during the anonymous session is retained in the session after a user logs in". The diagram goes one step further and saves the cart in a database table, so it also follows the user to other devices.',
    },
    {
      kind: 'list',
      items: [
        '**Create guest sessions lazily.** Make one only when there’s something to remember, such as the first cart item. Bots and one-page visitors then create no records at all.',
        '**Give guest sessions their own expiry.** A cart can reasonably live for days. A logged-in session should be much shorter, because it carries more power.',
        '**Limit abuse.** A script can create millions of guest sessions and fill your store. Cap the size of a guest cart, [rate limit](lesson:rate-limiting) session creation per IP address, and let the TTL clean up the rest.',
        '**Treat guest data as untrusted.** Prices and stock come from the database at checkout, never from the cart stored in the session.',
      ],
    },
    {
      kind: 'think',
      question: 'A shop rotates the session ID at login but forgets to delete the old guest session. Is that a problem?',
      answer: 'Yes, a small one. The old guest session still holds the cart, and it stays usable until its 7-day TTL runs out. It isn’t logged in, so an attacker who planted it gains no access to Asha’s account. But it’s leftover state: the guest cart could later be merged a second time, or confuse support staff. Deleting it at login keeps the rule simple: one browser, one live session.',
    },
    { kind: 'heading', text: 'Logging out, and logging out everywhere' },
    {
      kind: 'text',
      text: 'Because the session lives on the server, ending it is easy and instant: delete the record, the way the desk switches off a lost card. The cookie in the browser may still exist, but it now points to nothing. OWASP puts it plainly: the app "must invalidate the session at least on server side". Clearing the cookie alone isn’t a logout.\n\nTo support "log out of all devices", the server also keeps a list of each user’s session IDs. In Redis this can be a set, one per user. Asha has three sessions: her laptop, her phone, and a library computer she forgot to log out of.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Logout, then logout everywhere',
        width: 800,
        height: 330,
        nodes: [lLaptop, lPhone, lApp, lSessions],
        edges: [
          { id: 'l-a', from: 'laptop', to: 'app' },
          { id: 'p-a', from: 'phone', to: 'app' },
          { id: 'a-s', from: 'app', to: 'sessions' },
        ],
        steps: [
          {
            title: 'Three devices, three sessions',
            caption: 'Each login created its own session. At each login the server also added the new ID to a set named after the user, so it can find all of her sessions later. First Asha logs out of one device, then out of all of them.',
            focus: ['sessions'],
            nodeState: { sessions: { badge: '3 sessions' } },
            inspect: [{ label: 'Session store contents', content: `session:${SID}  laptop\nsession:${PHONE_SID}  phone\nsession:${LIB_SID}  library\n\nuser_sessions:42 = { ${SID.slice(0, 6)}…,\n                     ${PHONE_SID.slice(0, 6)}…,\n                     ${LIB_SID.slice(0, 6)}… }` }],
          },
          {
            title: 'Asha logs out on her laptop',
            caption: 'She clicks "Log out". The request carries the laptop’s cookie, so the server knows which session to end.',
            focus: ['laptop', 'app'],
            activeEdges: ['l-a'],
            packets: [{ path: ['laptop', 'app'], label: 'POST /logout' }],
            inspect: [{ label: 'HTTP request', content: `POST /logout HTTP/1.1\nHost: shop.example.com\nCookie: session=${SID}` }],
          },
          {
            title: 'Delete that session',
            caption: 'The server deletes the laptop session and removes its ID from Asha’s set. This is the real logout. It takes effect at once, on every app server, because they all share the store.',
            focus: ['app', 'sessions'],
            activeEdges: ['a-s'],
            nodeState: { sessions: { tone: 'warn', badge: '2 sessions' } },
            packets: [{ path: ['app', 'sessions'], label: 'DEL session', tone: 'data' }],
            inspect: [{ label: 'Redis commands', content: `DEL session:${SID}\nSREM user_sessions:42 ${SID}` }],
          },
          {
            title: 'Clear the cookie',
            caption: 'The response tells the browser to drop the cookie. `Max-Age=0` expires it immediately. That’s tidy, but it isn’t what protects Asha. Step 3 already made the ID worthless.',
            focus: ['laptop', 'app'],
            activeEdges: ['l-a'],
            nodeState: { laptop: { badge: 'cookie cleared' } },
            packets: [{ path: ['app', 'laptop'], label: '303 + clear', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 303 See Other\nLocation: /\nSet-Cookie: session=; Max-Age=0;\n  HttpOnly; Secure; SameSite=Lax; Path=/' }],
          },
          {
            title: 'An old copy of the cookie is replayed',
            caption: 'Suppose malware had copied the laptop cookie earlier. The attacker sends a request with it, hoping to act as Asha.',
            focus: ['laptop', 'app'],
            activeEdges: ['l-a'],
            packets: [{ path: ['laptop', 'app'], label: 'GET /orders', tone: 'error' }],
            inspect: [{ label: 'HTTP request', content: `GET /orders HTTP/1.1\nHost: shop.example.com\nCookie: session=${SID}` }],
          },
          {
            title: 'The session is gone',
            caption: 'The server looks the ID up, and the store finds nothing. To the server, this request now comes from nobody in particular.',
            focus: ['app', 'sessions'],
            activeEdges: ['a-s'],
            nodeState: { app: { tone: 'warn', badge: 'no session' } },
            packets: [
              { path: ['app', 'sessions'], label: 'GET session' },
              { path: ['sessions', 'app'], label: '(nil)', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Redis command', content: `GET session:${SID}\n-> (nil)` }],
          },
          {
            title: 'The replay gets 401',
            caption: 'An anonymous request for a private page gets `401`. Holding the ID of a deleted session gets you nowhere.',
            focus: ['laptop', 'app'],
            activeEdges: ['l-a'],
            nodeState: { app: { tone: 'error', badge: '401' } },
            packets: [{ path: ['app', 'laptop'], label: '401', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 401 Unauthorized\nContent-Type: application/json\n\n{ "error": "not logged in" }' }],
          },
          {
            title: 'Log out everywhere, from the phone',
            caption: 'Asha remembers the library computer. On her phone she chooses "Log out of all devices". Many apps also do this automatically after a password change.',
            focus: ['phone', 'app'],
            activeEdges: ['p-a'],
            packets: [{ path: ['phone', 'app'], label: 'POST /logout-all' }],
            inspect: [{ label: 'HTTP request', content: `POST /logout-all HTTP/1.1\nHost: shop.example.com\nCookie: session=${PHONE_SID}` }],
          },
          {
            title: 'Who is asking?',
            caption: 'First the server looks up the phone’s session, as for any request. It belongs to user 42, so this is Asha.',
            focus: ['app', 'sessions'],
            activeEdges: ['a-s'],
            nodeState: { sessions: { tone: 'ok', badge: 'user 42' } },
            packets: [
              { path: ['app', 'sessions'], label: 'GET session' },
              { path: ['sessions', 'app'], label: 'user_id 42', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Redis command', content: `GET session:${PHONE_SID}\n-> '{"user_id":42, …}'` }],
          },
          {
            title: 'Find all of Asha’s sessions',
            caption: 'Then it reads her set to get every session ID she still has: the phone and the forgotten library computer.',
            focus: ['app', 'sessions'],
            activeEdges: ['a-s'],
            packets: [
              { path: ['app', 'sessions'], label: 'SMEMBERS' },
              { path: ['sessions', 'app'], label: '2 IDs', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Redis command', content: `SMEMBERS user_sessions:42\n-> ${PHONE_SID}\n   ${LIB_SID}` }],
          },
          {
            title: 'Delete them all',
            caption: 'One command deletes both sessions and the set. The library computer is logged out, even though nobody touched it.',
            focus: ['app', 'sessions'],
            activeEdges: ['a-s'],
            nodeState: { sessions: { tone: 'warn', badge: '0 sessions' } },
            packets: [{ path: ['app', 'sessions'], label: 'DEL all', tone: 'data' }],
            inspect: [{ label: 'Redis command', content: `DEL session:${PHONE_SID}\n    session:${LIB_SID}\n    user_sessions:42` }],
          },
          {
            title: 'The phone is sent to the login page',
            caption: 'The phone gets a cleared cookie and a redirect to log in. Every device must now log in again.',
            focus: ['phone', 'app'],
            activeEdges: ['p-a'],
            nodeState: { phone: { badge: 'logged out' } },
            packets: [{ path: ['app', 'phone'], label: '303 /login', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 303 See Other\nLocation: /login\nSet-Cookie: session=; Max-Age=0;\n  HttpOnly; Secure; SameSite=Lax; Path=/' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Delete the session, and every copy of its cookie stops working.** Compare that with a self-contained token, which the server doesn’t look up: it stays valid until it expires, unless you add extra machinery. That trade-off is covered in [access tokens, refresh tokens and JWT](lesson:access-and-refresh-tokens).',
    },
    { kind: 'heading', text: 'Scaling sessions' },
    {
      kind: 'text',
      text: 'With many app servers behind a load balancer, every server must be able to find every session. That’s why the store is shared rather than kept in each server’s memory. [Stateless services and sessions](lesson:stateless-services-and-sessions) walks through this choice.\n\nThe store is now on the path of every request. A lookup in an in-memory store like Redis is fast: roughly a millisecond or less inside one data center, mostly network time. But if the store goes down, nobody is logged in. So production session stores are replicated, and sessions are kept small: an ID, a user ID, a few timestamps. Larger data, such as a saved cart, belongs in the main database.',
    },
    {
      kind: 'table',
      caption: 'Server-side sessions: strengths and costs.',
      columns: ['Aspect', 'Strength', 'Cost'],
      rows: [
        ['Revocation', 'Instant: delete the record, for one device or all of them', 'You must build the per-user index to log out everywhere'],
        ['What the client holds', 'A random ID that reveals nothing and is a few dozen characters long', 'Nothing useful offline: every request needs the server'],
        ['Per-request work', 'One fast key lookup', 'The session store must stay up and be replicated'],
        ['Changing permissions', 'Takes effect on the next request, because data is read fresh', 'The role must be read from the database on each request, or updated in every session when it changes'],
        ['Cookies', '`HttpOnly` keeps the ID away from scripts', 'Sent automatically, so you need `SameSite` and CSRF defenses'],
        ['Reach', 'A natural fit for one website and its own backend', 'Awkward for mobile apps, third-party apps and APIs on other domains'],
      ],
    },
    {
      kind: 'text',
      text: 'For a typical website that talks only to its own backend, server-side sessions are a strong default. The last row is where tokens come in. Mobile apps, third-party apps and services calling each other often use access tokens instead. That’s the subject of the [next lesson](lesson:access-and-refresh-tokens).',
    },
    { kind: 'heading', text: 'Authorization: deciding what is allowed' },
    {
      kind: 'text',
      text: 'Once you know who the caller is, every request needs a decision about what they may do. This is the card reader at each door. There are three common models, and real systems often combine them:',
    },
    {
      kind: 'table',
      columns: ['Model', 'How it decides', 'Example'],
      rows: [
        ['**RBAC** (role-based)', 'Users get roles; roles grant permissions', '`admin` can delete users, `editor` can edit documents, `viewer` can read'],
        ['**ABAC** (attribute-based)', 'Rules over attributes of the user, the resource and the context', 'Managers may approve expenses under ₹5,000 for their own department'],
        ['**Ownership / relationship checks**', 'Is this user the owner, or related to the resource in an allowed way?', 'You may edit an invoice only if you created it, or are a member of its workspace'],
      ],
    },
    {
      kind: 'text',
      text: 'Whatever the model, follow the principle of **least privilege**: give every user, service and credential only the permissions it needs, for only as long as it needs them. A reporting service gets read-only database credentials. A support agent can view orders but not refund them. **Every card opens only the floors its holder needs.**',
    },
    { kind: 'heading', text: 'Common mistakes' },
    {
      kind: 'list',
      items: [
        '**Checking only in the UI.** Hiding the "Delete" button does nothing. Anyone can send `DELETE /documents/9` with `curl`, a command-line tool for sending HTTP requests. Every check must be enforced on the server.',
        '**Insecure direct object references (IDOR).** The server checks that the user is logged in, then returns `/invoices/1043` without checking that invoice 1043 belongs to them. Changing the number in the URL exposes other people’s data, exactly as it did for Asha. [Hard-to-guess ids](lesson:unique-id-generation) help, but they never replace the check.',
        '**Trusting identity from the request.** Never take the user ID or role from a form field, query parameter or unverified header. Take it from the verified session.',
        '**Keeping the session ID at login.** Always issue a new one, as in the guest-session diagram.',
        '**Sessions that never end, or credentials with too much power.** A session with no timeout, or an admin account used by a reporting job, turns a small leak into a big breach.',
      ],
    },
    {
      kind: 'code',
      language: 'ts',
      caption: 'Fixing an IDOR: the lookup itself is scoped to the authenticated user.',
      code: `// Vulnerable: any logged-in user can read any invoice by changing the id
// const invoice = await db.invoices.findById(req.params.id);

// Fixed: only find invoices owned by the caller (user id from the verified session)
const invoice = await db.invoices.findOne({
  id: req.params.id,
  ownerId: req.session.userId,
});
if (!invoice) return res.status(404).end(); // do not reveal whether it exists`,
    },
    {
      kind: 'text',
      text: 'The fix moves the ownership check into the query itself, so there’s no separate step to forget. And someone else’s invoice looks exactly like a missing one: `404`. Asha learns nothing about invoice 1044, not even that it exists.\n\nHere’s Asha’s request for invoice 1044, first against the buggy code, then against the fix.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Asha asks for someone else’s invoice',
        width: 800,
        height: 330,
        nodes: [sBrowser, sApp, sDb, sSessions],
        edges: [
          { id: 'b-a', from: 'browser', to: 'app' },
          { id: 'a-d', from: 'app', to: 'db' },
          { id: 'a-s', from: 'app', to: 'sessions' },
        ],
        steps: [
          {
            title: 'Asha changes the number',
            caption: 'Asha edits the address bar from `1043` to `1044`. Her browser sends the request with her session cookie, as always.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            packets: [{ path: ['browser', 'app'], label: 'GET /invoices/1044' }],
            inspect: [{ label: 'HTTP request', content: `GET /invoices/1044 HTTP/1.1\nHost: shop.example.com\nCookie: session=${SID}` }],
          },
          {
            title: 'Authentication works',
            caption: 'The server looks up the session and learns this is user 42. So far, so good: it knows exactly **who** is asking.',
            focus: ['app', 'sessions'],
            activeEdges: ['a-s'],
            nodeState: { sessions: { tone: 'ok', badge: 'user 42' } },
            packets: [
              { path: ['app', 'sessions'], label: 'GET session' },
              { path: ['sessions', 'app'], label: 'user_id 42', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The buggy query: by ID only',
            caption: 'The vulnerable code fetches invoice 1044 by its ID and nothing else. The row that comes back belongs to user 57.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { tone: 'warn', badge: 'owner: user 57' } },
            packets: [
              { path: ['app', 'db'], label: 'SELECT …' },
              { path: ['db', 'app'], label: '1 row', tone: 'data', delay: 1 },
            ],
            inspect: [
              { label: 'SQL query', content: 'SELECT * FROM invoices\nWHERE id = $1;   -- $1 = 1044' },
              { label: 'Row returned', content: 'id:        1044\nowner_id:  57\nname:      Imran Shaikh\naddress:   Flat 12, Kothrud, Pune\nphone:     98765 43210' },
            ],
          },
          {
            title: 'A stranger’s invoice is sent',
            caption: 'Nobody asked whether invoice 1044 is Asha’s. The server sends a stranger’s name, address and phone number. This is an **insecure direct object reference** (IDOR).',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            nodeState: { browser: { tone: 'error', badge: 'not her invoice' } },
            packets: [{ path: ['app', 'browser'], label: '200 + invoice', tone: 'error' }],
          },
          {
            title: 'The fix: scope the query to the caller',
            caption: 'Rewind and run the fixed code. It looks for invoice 1044 **owned by user 42**, with the user ID taken from the session. There is no such row.',
            focus: ['app', 'db'],
            activeEdges: ['a-d'],
            nodeState: { db: { badge: '0 rows' } },
            packets: [
              { path: ['app', 'db'], label: 'SELECT …' },
              { path: ['db', 'app'], label: '0 rows', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'SQL query', content: 'SELECT * FROM invoices\nWHERE id = $1 AND owner_id = $2;\n-- $1 = 1044, $2 = 42 (from the session)\n\n(0 rows)' }],
          },
          {
            title: 'Not found',
            caption: 'The server answers `404`. To Asha, someone else’s invoice looks exactly like one that doesn’t exist, so she learns nothing. The door checked which floors her card opens.',
            focus: ['browser', 'app'],
            activeEdges: ['b-a'],
            nodeState: { browser: { tone: 'ok', badge: '404' } },
            packets: [{ path: ['app', 'browser'], label: '404 Not Found', tone: 'error' }],
            inspect: [{ label: 'HTTP response', content: 'HTTP/1.1 404 Not Found\nContent-Type: application/json\n\n{ "error": "invoice not found" }' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'An admin demotes Ravi from `editor` to `viewer` while Ravi is logged in. With server-side sessions, when does the change take effect?',
      answer: 'On Ravi’s very next request, as long as the server reads his role fresh from the database on each request. If his role was copied into the session at login, the server must update his sessions too. Nothing about his role lives in his browser: he holds only a random ID. This is one of the quiet strengths of sessions. With self-contained tokens that carry the role inside them, Ravi could keep acting as an editor until his token expires.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Buy the login, build the rules',
      text: 'Most teams don’t build login, password storage, multi-factor authentication and "Sign in with…" from scratch. Multi-factor authentication means asking for a second proof, such as a code from an app on your phone. Instead, teams use an identity provider: a managed service or an open-source server that handles all of this. Teams keep authorization rules, which are specific to their product, in their own code. And rate limit login endpoints to slow down password guessing (see [Rate limiting](lesson:rate-limiting)).',
    },
  ],
  takeaways: [
    '**Authentication** proves who the caller is (`401` when it fails). **Authorization** decides what they may do (`403` when it fails). Check both on the server, on every request.',
    'Store passwords only as slow, salted hashes: Argon2id, scrypt or bcrypt. Never plaintext, never a fast hash.',
    'A server-side session keeps the facts in a shared store and gives the browser only a random ID in an `HttpOnly; Secure; SameSite` cookie. End sessions with both an idle and an absolute timeout.',
    'Guest sessions remember visitors before login. At login, always issue a new session ID, merge what matters and delete the old session. This prevents session fixation.',
    'Logout means deleting the session on the server, which takes effect instantly. A per-user list of session IDs makes "log out everywhere" possible.',
    'Apply least privilege, and guard against UI-only checks and insecure direct object references by scoping every lookup to the caller.',
  ],
  explainIt:
    'Authentication answers who you are, and authorization answers what you may do, and both are enforced on the server for every request. Passwords are stored only as slow, salted hashes like Argon2id. For a web app I use server-side sessions: a random session ID in an HttpOnly, Secure, SameSite cookie, with the session data in a shared store like Redis. Sessions have an idle timeout and an absolute timeout.\n\nVisitors can get a guest session for their cart, and at login I issue a new session ID, merge the cart and delete the old session to prevent session fixation. Logout deletes the session, so it takes effect instantly, and a per-user index lets me log out every device. Every data lookup is scoped to the caller to avoid insecure direct object references.',
  references: [
    {
      title: 'Session Management - OWASP Cheat Sheet Series',
      url: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html',
      source: 'OWASP',
      note: 'Session ID strength, cookie attributes, timeouts, renewal at login and logout, in one checklist.',
    },
    {
      title: 'Password Storage - OWASP Cheat Sheet Series',
      url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
      source: 'OWASP',
      note: 'Current recommended algorithms and settings for hashing passwords.',
    },
    {
      title: 'Set-Cookie header',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie',
      source: 'MDN Web Docs',
      note: 'Exactly what HttpOnly, Secure, SameSite, Max-Age and Path do. Beginner friendly.',
    },
    {
      title: 'How to use sessions',
      url: 'https://docs.djangoproject.com/en/stable/topics/http/sessions/',
      source: 'Django documentation',
      note: 'A real framework’s session system: storage backends, expiry, cleanup and key rotation at login.',
    },
  ],
});
