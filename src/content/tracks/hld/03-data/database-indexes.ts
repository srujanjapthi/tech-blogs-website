import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

const app: DiagramNode = {
  id: 'app',
  label: 'App server',
  sublabel: 'login handler',
  kind: 'server',
  x: 100,
  y: 170,
  w: 140,
  info: 'The food app’s backend. On every login it looks up a user by email.',
};

const engine: DiagramNode = {
  id: 'engine',
  label: 'Database',
  sublabel: 'query engine',
  kind: 'database',
  x: 360,
  y: 170,
  w: 140,
  info: 'The database server. It decides how to run each query: read the whole table, or use an index if a suitable one exists.',
};

const table: DiagramNode = {
  id: 'table',
  label: 'users table',
  sublabel: '10M rows',
  kind: 'file',
  x: 650,
  y: 90,
  w: 150,
  info: 'The table itself: 10 million rows stored in pages on disk, in no particular order of email.',
};

const index: DiagramNode = {
  id: 'index',
  label: 'email index',
  sublabel: 'B-tree',
  kind: 'search',
  x: 650,
  y: 260,
  w: 150,
  hidden: true,
  info: 'A separate structure that keeps every email in sorted order, each with the location of its row in the table. The index at the back of the book.',
};

const tree: DiagramNode[] = [
  { id: 'root', label: 'Root', sublabel: 'keys: g | p', kind: 'generic', x: 400, y: 50, w: 150, info: 'The top page of the index. Every lookup starts here. Its keys split the whole range of emails into three parts.' },
  { id: 'i1', label: 'Internal', sublabel: 'keys: c | e', kind: 'generic', x: 130, y: 150, w: 150, info: 'Guides lookups for emails before "g". Its children aren’t shown.' },
  { id: 'i2', label: 'Internal', sublabel: 'keys: j | m', kind: 'generic', x: 400, y: 150, w: 150, info: 'Guides lookups for emails from "g" up to (not including) "p".' },
  { id: 'i3', label: 'Internal', sublabel: 'keys: s | v', kind: 'generic', x: 670, y: 150, w: 150, info: 'Guides lookups for emails from "p" onwards. Its children aren’t shown.' },
  { id: 'l1', label: 'Leaf', sublabel: 'emails g… to i…', kind: 'file', x: 200, y: 260, w: 150, info: 'A leaf page: sorted emails, each with the location of its row.' },
  { id: 'l2', label: 'Leaf', sublabel: 'emails j… to l…', kind: 'file', x: 400, y: 260, w: 150, info: 'A leaf page: sorted emails, each with the location of its row. Leaves link to their neighbors.' },
  { id: 'l3', label: 'Leaf', sublabel: 'emails m… to o…', kind: 'file', x: 600, y: 260, w: 150, info: 'A leaf page: sorted emails, each with the location of its row.' },
  { id: 'row', label: 'users table', sublabel: 'page 4120', kind: 'database', x: 400, y: 360, w: 150, info: 'The table page that holds Kabir’s row. The index told the database exactly where to look.' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 1 pm, and Kabir opens his food app to order lunch. The login spinner turns, and turns. Behind it, the app’s `users` table has grown to 10 million rows, and every login runs `SELECT * FROM users WHERE email = ?`. The database isn’t broken. It simply has no faster way to find one email than to read all 10 million rows and check each one.\n\nTo see why that hurts, you need one fact about storage. A database keeps each table on disk in fixed-size blocks called **pages**. A page is 8 KB in PostgreSQL and holds dozens of rows. The database always reads whole pages, and one page read from an SSD takes about 100 µs. So a query’s cost is mostly the number of pages it touches.\n\nYou already know the fix from school.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The index at the back of a textbook',
      text: 'The night before a biology exam, you need the pages on photosynthesis. You don’t read the 400-page textbook from page 1. You flip to the index at the back, run down the P entries, find "Photosynthesis, 112", and turn straight to page 112. The index costs the book a few extra pages, and every new edition that moves pages around means redoing it.',
    },
    {
      kind: 'text',
      text: 'A database **index** is the same idea: a second, sorted structure that lets the database jump straight to the rows it needs.',
    },
    {
      kind: 'table',
      caption: 'Every part of a textbook index has a partner in a database index.',
      columns: ['Textbook', 'Database'],
      rows: [
        ['Reading the book from page 1', 'A **full table scan**: checking every row'],
        ['Topics in alphabetical order', 'The indexed column’s values, kept sorted'],
        ['The page number next to each topic', 'Each row’s location: its page and slot'],
        ['Sub-entries under one topic', 'A **composite index** on several columns'],
        ['The extra pages at the back', 'The storage the index takes'],
        ['Redoing the index for a new edition', 'Updating the index on every write'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Page', meaning: 'A fixed-size block of storage, such as 8 KB, that holds many rows. A row’s address is its page number plus its **slot**, its position in the page: "page 4120, slot 7".' },
        { term: 'Full table scan', meaning: 'Reading every row of a table to find the ones that match. Fine for small tables, slow for large ones.' },
        { term: 'Index', meaning: 'A separate data structure that keeps the values of one or more columns in sorted order, each pointing to its row.' },
        { term: 'B-tree', meaning: 'The balanced tree structure behind most database indexes. Lookups touch only a few pages, even for huge tables.' },
        { term: 'Composite index', meaning: 'An index on several columns, sorted by the first column, then by the second within it, and so on.' },
        { term: 'Covering index', meaning: 'An index that contains every column a query needs, so the database never has to visit the table.' },
        { term: 'Query plan', meaning: 'The steps the database chooses to run a query. `EXPLAIN` shows it.' },
      ],
    },
    { kind: 'heading', text: 'Without an index, then with one' },
    {
      kind: 'text',
      text: 'Let’s run Kabir’s login twice: first on a table with no index on `email`, then after adding one. Watch how many rows the database has to look at, and what the index costs afterwards.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Full table scan vs index lookup',
        width: 800,
        height: 340,
        nodes: [app, engine, table, index],
        edges: [
          { id: 'a-e', from: 'app', to: 'engine' },
          { id: 'e-t', from: 'engine', to: 'table' },
          { id: 'e-i', from: 'engine', to: 'index', hidden: true },
        ],
        steps: [
          {
            title: 'The login query arrives',
            caption: 'Kabir taps Log in, and the app asks for the user with his email. Nothing in the table is sorted by email, and there’s no index on that column yet.',
            focus: ['app', 'engine'],
            activeEdges: ['a-e'],
            packets: [{ path: ['app', 'engine'], label: 'WHERE email = …' }],
            inspect: [{ label: 'SQL query', content: "SELECT * FROM users\nWHERE email = 'kabir@example.com';" }],
          },
          {
            title: 'No index: read from the first row',
            caption: 'With no better option, the database starts a **full table scan**. It reads the table page by page and compares every row’s email with the one it wants: the textbook, read from page 1.',
            focus: ['engine', 'table'],
            activeEdges: ['e-t'],
            nodeState: { table: { tone: 'busy', badge: 'scanning' }, engine: { tone: 'busy', badge: 'comparing' } },
            packets: [{ path: ['engine', 'table'], label: 'read every row', tone: 'data' }],
            inspect: [
              {
                label: 'Rows examined so far',
                content: "row 1   asha@example.com    no\nrow 2   ravi@example.com    no\nrow 3   zoya@example.com    no\nrow 4   imran@example.com   no\n...",
              },
            ],
          },
          {
            title: 'A match, but it can’t stop',
            caption: 'Kabir’s row turns up about 6 million rows in. The database still can’t stop: nothing tells it that emails are unique, so another matching row could be anywhere in the rest of the table.',
            focus: ['engine', 'table'],
            activeEdges: ['e-t'],
            nodeState: { table: { tone: 'busy', badge: '6.1M read' }, engine: { tone: 'busy', badge: '1 match so far' } },
            inspect: [{ label: 'Rows examined so far', content: '...\nrow 6,108,233   kabir@example.com   MATCH\nrow 6,108,234   neha@example.com    no\n...' }],
          },
          {
            title: '10 million rows read, 1 returned',
            caption: 'After checking every row, the scan finishes and returns the single match. On a large table this can take seconds, and every login repeats all of it.',
            focus: ['engine', 'table', 'app'],
            activeEdges: ['e-t', 'a-e'],
            nodeState: { table: { tone: 'warn', badge: '10M rows read' } },
            packets: [
              { path: ['table', 'engine'], label: '1 match', tone: 'data' },
              { path: ['engine', 'app'], label: '1 row', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Add an index on email',
            caption: 'One statement builds an index: every email in sorted order, each with the location of its row. Building it reads the whole table once. After that, the database keeps it up to date on every write.',
            show: ['index', 'e-i'],
            focus: ['engine', 'index'],
            nodeState: { index: { tone: 'ok', badge: 'built' } },
            inspect: [{ label: 'SQL', content: 'CREATE INDEX idx_users_email ON users (email);' }],
          },
          {
            title: 'Kabir logs in again',
            caption: 'Next lunchtime, Kabir logs in again. The app sends exactly the same query as before. Nothing in the app’s code changed.',
            focus: ['app', 'engine'],
            activeEdges: ['a-e'],
            packets: [{ path: ['app', 'engine'], label: 'WHERE email = …' }],
            inspect: [{ label: 'SQL query', content: "SELECT * FROM users\nWHERE email = 'kabir@example.com';" }],
          },
          {
            title: 'Same query: walk the index',
            caption: 'This time the database sees the new index and searches it instead of the table. Because the entries are sorted, it reaches the right one by reading only a few index pages. You’ll see how in the next section.',
            focus: ['engine', 'index'],
            activeEdges: ['e-i'],
            nodeState: { index: { tone: 'busy', badge: '3 pages read' } },
            packets: [
              { path: ['engine', 'index'], label: 'kabir@…', tone: 'data' },
              { path: ['index', 'engine'], label: 'page 4120', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Index entry found', content: 'kabir@example.com  ->  row at (page 4120, slot 7)' }],
          },
          {
            title: 'Fetch exactly one row',
            caption: 'The index entry says where the row lives, so the database reads that one table page and nothing else.',
            focus: ['engine', 'table'],
            activeEdges: ['e-t'],
            nodeState: { table: { tone: 'ok', badge: '1 row read' } },
            packets: [
              { path: ['engine', 'table'], label: 'page 4120', tone: 'data' },
              { path: ['table', 'engine'], label: '1 row', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Row', content: 'id     | name  | email\n-------+-------+------------------\n913307 | Kabir | kabir@example.com' }],
          },
          {
            title: 'From millions of rows to a handful of pages',
            caption: 'The answer is the same, but the work dropped from 10 million rows to a few index pages plus one table page. That’s the difference between a spinning login and Kabir ordering his lunch.',
            focus: ['app', 'engine'],
            activeEdges: ['a-e'],
            packets: [{ path: ['engine', 'app'], label: '1 row', tone: 'response' }],
            nodeState: { app: { tone: 'ok', note: 'login is fast again' } },
          },
          {
            title: 'Fatima signs up',
            caption: 'Reads are fast now. But the index has a price, and the next sign-up pays it. Fatima creates an account, and the app inserts her row.',
            focus: ['app', 'engine'],
            activeEdges: ['a-e'],
            packets: [{ path: ['app', 'engine'], label: 'INSERT …' }],
            inspect: [{ label: 'SQL', content: "INSERT INTO users (name, email)\nVALUES ('Fatima', 'fatima@example.com');" }],
          },
          {
            title: 'One row, two writes',
            caption: 'The database adds her row to the table, and it must also add `fatima@example.com` to the index, in its sorted place. Only then does it confirm. Reads got far cheaper, and every write got a little dearer. That’s the deal every index makes.',
            focus: ['app', 'engine', 'table', 'index'],
            activeEdges: ['e-t', 'e-i', 'a-e'],
            nodeState: { table: { tone: 'ok', badge: '+1 row' }, index: { tone: 'busy', badge: '+1 entry' } },
            packets: [
              { path: ['engine', 'table'], label: 'new row', tone: 'data' },
              { path: ['engine', 'index'], label: 'fatima@…', tone: 'data' },
              { path: ['engine', 'app'], label: 'INSERT 0 1', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Without an index, the database reads everything. With one, it jumps straight there.**',
    },
    { kind: 'heading', text: 'Inside the index: a B-tree' },
    {
      kind: 'text',
      text: 'From 10 million rows to four page reads. What’s inside the index that makes that possible?\n\nMost relational databases build indexes as a **B-tree**, usually the variant called a **B+ tree**. It’s a tree of fixed-size pages (commonly 8 KB in PostgreSQL and 16 KB in MySQL’s InnoDB). Each page holds hundreds of sorted keys, so the tree is very wide and very shallow. Think of it as an index for the index: the top page tells you which section to open, and each page below narrows it down.',
    },
    {
      kind: 'list',
      items: [
        '**Internal pages** (including the **root** at the top) hold only keys that act as signposts: "emails before g go left, g up to p go in the middle".',
        '**Leaf pages** at the bottom hold every key in sorted order, each with the location of its row, and each leaf links to the next one.',
      ],
    },
    {
      kind: 'text',
      text: 'The tree stays **balanced**: every leaf is the same distance from the root, so every lookup costs the same few steps. Here’s the lookup for `kabir@example.com`, one page at a time, and then a range query.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Looking up one key in a B+ tree',
        width: 800,
        height: 400,
        nodes: tree,
        edges: [
          { id: 'r-i1', from: 'root', to: 'i1' },
          { id: 'r-i2', from: 'root', to: 'i2' },
          { id: 'r-i3', from: 'root', to: 'i3' },
          { id: 'i2-l1', from: 'i2', to: 'l1' },
          { id: 'i2-l2', from: 'i2', to: 'l2' },
          { id: 'i2-l3', from: 'i2', to: 'l3' },
          { id: 'l1-l2', from: 'l1', to: 'l2', dashed: true },
          { id: 'l2-l3', from: 'l2', to: 'l3', dashed: true },
          { id: 'l2-row', from: 'l2', to: 'row', dashed: true },
        ],
        steps: [
          {
            title: 'Start at the root',
            caption: 'Here’s the email index as a tree: a root page on top, internal pages below it, leaf pages at the bottom. Every lookup starts at the root. Its keys `g` and `p` split all emails into three ranges, one per child page. "kabir" sorts after "g" and before "p", so it belongs in the middle range.',
            focus: ['root', 'i1', 'i2', 'i3'],
            activeEdges: ['r-i1', 'r-i2', 'r-i3'],
            nodeState: {
              root: { tone: 'busy', badge: 'page read 1' },
              i1: { badge: 'before g' },
              i2: { tone: 'ok', badge: 'g up to p' },
              i3: { badge: 'p onwards' },
            },
            inspect: [
              {
                label: 'Root page',
                content: "  < 'g'      'g' to 'p'     >= 'p'\n    |            |             |\n  page 3       page 9       page 17\n\n'kabir' >= 'g' and < 'p'   ->  go to page 9",
              },
            ],
          },
          {
            title: 'One level down',
            caption: 'The database follows the middle pointer and reads internal page 9. Its keys `j` and `m` split this range again, into three leaves. "kabir" falls between them, so the middle leaf is next.',
            focus: ['root', 'i2', 'l1', 'l2', 'l3'],
            activeEdges: ['r-i2', 'i2-l1', 'i2-l2', 'i2-l3'],
            nodeState: { i2: { tone: 'busy', badge: 'page read 2' } },
            packets: [{ path: ['root', 'i2'], label: 'kabir', tone: 'data' }],
            inspect: [
              {
                label: 'Internal page 9',
                content: "  < 'j'      'j' to 'm'     >= 'm'\n    |            |             |\n  page 30      page 31      page 32\n\n'kabir' >= 'j' and < 'm'   ->  go to page 31",
              },
            ],
          },
          {
            title: 'Find the key in the leaf',
            caption: 'The leaf holds real entries in sorted order, each with the location of its row. The database searches within this one page and finds "kabir@example.com".',
            focus: ['i2', 'l2'],
            activeEdges: ['i2-l2'],
            nodeState: { l2: { tone: 'ok', badge: 'page read 3' } },
            packets: [{ path: ['i2', 'l2'], label: 'kabir', tone: 'data' }],
            inspect: [
              {
                label: 'Leaf page 31',
                content: 'joseph@example.com   -> (page 812,  slot 3)\nkabir@example.com    -> (page 4120, slot 7)   <- found\nkavya@example.com    -> (page 77,   slot 12)\nlakshmi@example.com  -> (page 950,  slot 1)',
              },
            ],
          },
          {
            title: 'Follow the pointer to the row',
            caption: 'The leaf entry points to page 4120 of the table. The database reads that page and returns Kabir’s row. (Simplified: in MySQL’s InnoDB the entry holds the row’s primary key instead, and a second lookup finds the row.)',
            focus: ['l2', 'row'],
            activeEdges: ['l2-row'],
            nodeState: { row: { tone: 'ok', badge: 'page read 4' } },
            packets: [{ path: ['l2', 'row'], label: 'page 4120', tone: 'data' }],
            inspect: [{ label: 'Row', content: 'id     | name  | email\n-------+-------+------------------\n913307 | Kabir | kabir@example.com' }],
          },
          {
            title: 'A range query descends once',
            caption: 'Now a range: every email from "h" up to, but not including, "n". The database descends exactly as before, looking for the first key at or after "h". It lands in the leftmost leaf under page 9.',
            focus: ['root', 'i2', 'l1'],
            activeEdges: ['r-i2', 'i2-l1'],
            nodeState: { l1: { tone: 'ok', badge: 'start here' } },
            packets: [{ path: ['root', 'i2', 'l1'], label: 'first key ≥ h', tone: 'data' }],
            inspect: [{ label: 'SQL', content: "SELECT * FROM users\nWHERE email >= 'h' AND email < 'n'\nORDER BY email;" }],
          },
          {
            title: 'Then it walks along the leaves',
            caption: 'From there it reads entries in order and follows each leaf’s link to the next one, with no trip back up the tree. It stops at the first email that sorts at or after "n". Each matching entry still points to its row, fetched as before.',
            focus: ['l1', 'l2', 'l3'],
            activeEdges: ['l1-l2', 'l2-l3'],
            nodeState: { l1: { tone: 'ok', badge: 'read' }, l2: { tone: 'ok', badge: 'read' }, l3: { tone: 'ok', badge: 'stop at n' } },
            packets: [{ path: ['l1', 'l2', 'l3'], label: 'next leaf', tone: 'data' }],
            inspect: [
              {
                label: 'Leaves read, in order',
                content: 'page 30: hari@…  imran@…  ...  -> next\npage 31: joseph@…  kabir@…  ...  -> next\npage 32: meera@…  mohan@…  neha@…  <- stop: past "n"',
              },
            ],
          },
          {
            title: 'Why this stays fast as data grows',
            caption: 'A lookup reads one page per level, plus the row. A range adds one leaf per few hundred matches. Each page points to hundreds of children, so growing the table 500 times adds only about one level. This slow growth is called **logarithmic**, written O(log n). Three or four levels can index hundreds of millions of rows.',
            focus: ['root', 'i2', 'l2', 'row'],
            activeEdges: ['r-i2', 'i2-l2', 'l2-row'],
            nodeState: { root: { badge: 'level 1' }, i2: { badge: 'level 2' }, l2: { badge: 'level 3' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Each level cuts the search down by hundreds. That’s how a few page reads find one row among millions.**',
    },
    { kind: 'heading', text: 'Primary and secondary indexes' },
    {
      kind: 'text',
      text: 'The **primary key** always gets an index automatically, because the database must check that every new key is unique. Any other index you create, like the one on `email`, is a **secondary index**. Declaring a column `UNIQUE` also creates an index behind the scenes.\n\nDatabases lay this out differently. In MySQL’s InnoDB, the table itself is stored as a B+ tree ordered by primary key. This is called a **clustered index**. A primary key lookup lands directly on the row, while a secondary index stores the primary key and needs a second lookup. In PostgreSQL, rows live in an unordered **heap**, and every index, primary or not, points to a row location.',
    },
    { kind: 'heading', text: 'Composite indexes and the leftmost-prefix rule' },
    {
      kind: 'text',
      text: 'An index can cover several columns. Take an index on `orders (user_id, created_at)`. Entries are sorted by `user_id` first, and **within each user** by `created_at`.\n\nYour textbook does this too. Under "Photosynthesis" you’ll find sub-entries in order: "definition, 110", "diagram, 113". Finding everything on photosynthesis is easy, and so is its diagram. But if you want every sub-entry called "diagram", under any topic, the index can’t help: they’re scattered across the whole thing.',
    },
    {
      kind: 'code',
      language: 'sql',
      code: `CREATE INDEX idx_orders_user_created ON orders (user_id, created_at);

-- Index entries, in order:
-- (7,  2026-03-01) (7,  2026-05-12)
-- (42, 2026-01-09) (42, 2026-02-14) (42, 2026-06-30)
-- (57, 2026-02-02) ...`,
    },
    {
      kind: 'text',
      text: 'Notice how user 42’s three orders sit side by side, already in date order. That’s why the first three queries below are cheap, and the last one isn’t.',
    },
    {
      kind: 'table',
      caption: 'The index helps when the query constrains a leftmost prefix of its columns.',
      columns: ['Query', 'Uses the index?', 'Why'],
      rows: [
        ['`WHERE user_id = 42`', 'Yes', '`user_id` is the first column, so all of user 42’s entries sit together'],
        ["`WHERE user_id = 42 AND created_at >= '2026-02-01'`", 'Yes, both columns', 'Jump to user 42, then to the first date in range, and read forwards'],
        ['`WHERE user_id = 42 ORDER BY created_at DESC LIMIT 20`', 'Yes, and no sort needed', 'User 42’s entries are already in date order; read the last 20'],
        ["`WHERE created_at >= '2026-02-01'`", 'Usually not', 'Matching dates are scattered across every user. Some engines can "skip scan" in special cases, but don’t rely on it'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Order the columns of a composite index to match your queries. Columns you test with `=` usually go first, and a column you filter by range or sort by goes after them.\n\n**A composite index works from the left. Skip its first column, and it usually can’t help.**',
    },
    { kind: 'heading', text: 'Covering indexes' },
    {
      kind: 'text',
      text: 'Sometimes all you want from the textbook is which pages mention photosynthesis. The index alone answers that, and you never open the chapter.\n\nDatabases do the same. If an index contains every column a query needs, the database answers from the index and skips the table. Such an index is said to **cover** the query, and the plan is often called an index-only scan. With the index above, `SELECT created_at FROM orders WHERE user_id = 42` never touches the table.\n\nPostgreSQL and SQL Server let you add extra, non-searchable columns to an index with `INCLUDE`, purely so it can cover more queries: `CREATE INDEX ON orders (user_id) INCLUDE (total);`. The cost is a bigger index. (Simplified: PostgreSQL sometimes still checks the table, to make sure a row wasn’t just deleted by work that hasn’t finished yet.)',
    },
    { kind: 'heading', text: 'Checking the plan with EXPLAIN' },
    {
      kind: 'text',
      text: 'You don’t have to guess whether a query uses an index. Put `EXPLAIN` in front of it, and the database shows the plan it chose.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'Illustrative output in PostgreSQL’s format. Exact numbers, wording and even the chosen plan vary by database, version and data.',
      code: `EXPLAIN SELECT * FROM users WHERE email = 'kabir@example.com';

-- Before the index:
Seq Scan on users  (cost=0.00..208334.00 rows=1 width=72)
  Filter: (email = 'kabir@example.com'::text)

-- After CREATE INDEX idx_users_email ON users (email):
Index Scan using idx_users_email on users  (cost=0.43..8.45 rows=1 width=72)
  Index Cond: (email = 'kabir@example.com'::text)`,
    },
    {
      kind: 'text',
      text: '`Seq Scan` is PostgreSQL’s name for a full table scan. The **planner** is the part of the database that chooses the plan, and the `cost` numbers are its estimates, in its own units, not milliseconds. Compare the two: the scan’s estimate ends at about 208,000, the index scan’s at under 9. `EXPLAIN ANALYZE` actually runs the query and adds real timings and row counts. In MySQL, `EXPLAIN` shows a `type` column: `ALL` means a full table scan, while values like `ref` or `const` mean an index was used.\n\n**Don’t guess whether a query is fast. Ask the database with `EXPLAIN`.**',
    },
    { kind: 'heading', text: 'Indexes aren’t free' },
    {
      kind: 'list',
      items: [
        '**Slower writes.** Every `INSERT`, and every `UPDATE` of an indexed column, must also update each affected index, and deleted rows must eventually be removed from every index too. That’s the new edition of the textbook, on every write. A table with ten indexes does much more work per write than one with two. Random primary keys make inserts costlier still, as [Unique ID generation](lesson:unique-id-generation) shows.',
        '**Extra storage.** An index is a copy of its columns plus pointers. Several indexes can together take as much space as the table itself.',
        '**Not always used.** Say a query filters on a `status` column where 90% of rows are `active`. When a query matches such a large share of the table, reading the whole table can be cheaper than jumping around via the index. The planner will then skip the index.',
        '**Maintenance.** Unused indexes still cost writes and storage. Most databases can report which indexes are never read, so you can drop them.',
      ],
    },
    {
      kind: 'think',
      question: 'If indexes make reads so much faster, why not index every column?',
      answer:
        'Because each index slows down every write that touches its columns and takes extra storage, and most of those indexes would never be used. A write-heavy table with many indexes can become slow to insert into. The usual practice is to index for the queries you actually run, especially frequent ones and those on large tables. Check them with `EXPLAIN`, and remove indexes nothing uses. Index for your real queries, not for every column you might one day search.',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'A different design: LSM trees',
      text: 'B-trees update pages in place, so each insert rewrites a page somewhere on disk. Some storage engines, such as RocksDB, LevelDB and Cassandra’s, use a **log-structured merge tree (LSM tree)** instead. New writes collect in a sorted structure in memory. When it fills up, it’s written to disk as a new sorted file that is never edited again.\n\nIn the background, **compaction** merges these files into fewer, larger ones. Writing whole files in order is much cheaper than rewriting scattered pages, so writes are fast. The cost is that a read may have to check several files. Engines speed this up with Bloom filters: small summaries that can say a key is definitely not in a file ([Probabilistic Data Structures](lesson:probabilistic-data-structures)).',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      text: 'Facebook wrote in 2016 that it was moving its main user database from MySQL’s usual B-tree engine, InnoDB, to MyRocks, an LSM-tree engine ([source](https://engineering.fb.com/2016/08/31/core-infra/myrocks-a-space-and-write-optimized-mysql-database/)). In one of its data center regions, the same data then took 50 percent less storage than with compressed InnoDB.',
    },
  ],
  takeaways: [
    'Without a suitable index, the database must do a **full table scan**: read every row to find the matches, like reading a textbook from page 1.',
    'An **index** keeps column values sorted with pointers to rows, like the index at the back of a book. Most databases use a **B+ tree**, so a lookup reads only a few pages: O(log n).',
    'A **composite index** helps queries that constrain a **leftmost prefix** of its columns; a **covering index** answers a query without touching the table.',
    'Indexes cost **slower writes and extra storage**. Index for the queries you actually run, and confirm with `EXPLAIN`.',
    '**LSM-tree** engines like RocksDB and Cassandra trade some read work for much cheaper writes.',
  ],
  explainIt:
    'Without an index, a query like "find the user with this email" makes the database scan every row. An index is a separate sorted structure, usually a B+ tree, like the index at the back of a textbook. Its root and internal pages act as signposts, and its leaves hold every key with a pointer to its row. So a lookup reads three or four pages instead of millions of rows, which is O(log n). Composite indexes work for queries that use a leftmost prefix of their columns, and a covering index can answer a query without visiting the table at all. The trade-off is that every index slows down writes and uses storage, so I add indexes for the real query patterns and check the plan with EXPLAIN.',
  references: [
    {
      title: 'SQL Indexing and Tuning e-Book for developers: Use The Index, Luke',
      url: 'https://use-the-index-luke.com/',
      source: 'Markus Winand',
      note: 'A free, developer-focused book on B-tree indexes, composite indexes and reading plans across major databases.',
    },
    {
      title: 'Chapter 11. Indexes',
      url: 'https://www.postgresql.org/docs/current/indexes.html',
      source: 'PostgreSQL documentation',
      note: 'Index types, multicolumn indexes and index-only scans, straight from the source.',
    },
    {
      title: '14.1. Using EXPLAIN',
      url: 'https://www.postgresql.org/docs/current/using-explain.html',
      source: 'PostgreSQL documentation',
      note: 'How to read query plans and costs, with worked examples. Intermediate.',
    },
    {
      title: 'MyRocks: A space- and write-optimized MySQL database',
      url: 'https://engineering.fb.com/2016/08/31/core-infra/myrocks-a-space-and-write-optimized-mysql-database/',
      source: 'Engineering at Meta',
      note: 'Why Facebook began moving a large MySQL tier from a B-tree engine to an LSM-tree engine.',
    },
  ],
});
