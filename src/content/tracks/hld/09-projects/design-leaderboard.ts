import { defineLesson } from '@/content/types';
import type { DiagramEdge, DiagramNode } from '@/engine/diagram/types';

const lines = (...l: string[]) => l.join('\n');

// ---------------------------------------------------------------------------
// Architecture nodes (800 x 440)
// ---------------------------------------------------------------------------

const players: DiagramNode = {
  id: 'players',
  label: 'Players',
  sublabel: 'quiz app',
  kind: 'mobile',
  x: 70,
  y: 230,
  w: 110,
  info: 'Phones running the quiz app. During the 9 pm quiz, about 2 million of them answer the same question within the same few seconds.',
};

const game: DiagramNode = {
  id: 'game',
  label: 'Game servers',
  sublabel: 'run the quiz',
  kind: 'server',
  x: 250,
  y: 230,
  w: 140,
  info: 'Send out questions, receive answers and decide how many points each answer earns. They know nothing about ranks.',
};

const scoreSvc: DiagramNode = {
  id: 'scoresvc',
  label: 'Score service',
  sublabel: 'owns points',
  kind: 'service',
  x: 440,
  y: 230,
  w: 148,
  info: 'The only writer of points. It records each answer once, keeps each player’s total in the score database, and announces every new total as an event.',
};

const scoreDb: DiagramNode = {
  id: 'scoredb',
  label: 'Score DB',
  sublabel: 'source of truth',
  kind: 'database',
  x: 440,
  y: 80,
  w: 146,
  info: 'Every answer and every total, stored durably. If all the leaderboards vanished, they could be rebuilt from here.',
};

const events: DiagramNode = {
  id: 'events',
  label: 'Score events',
  sublabel: 'log, by player',
  kind: 'queue',
  x: 640,
  y: 230,
  w: 140,
  info: 'A durable, partitioned log of "player X now has Y points" events ([event streaming](lesson:pub-sub-and-event-streaming)). It absorbs the 9 pm burst so the leaderboard can catch up a second later.',
};

const updater: DiagramNode = {
  id: 'updater',
  label: 'LB updater',
  sublabel: 'applies events',
  kind: 'worker',
  x: 640,
  y: 380,
  w: 140,
  info: 'Reads score events in batches and writes the new totals into the sorted sets, many commands per round trip.',
};

const zsets: DiagramNode = {
  id: 'zsets',
  label: 'Sorted sets',
  sublabel: 'Redis',
  kind: 'cache',
  x: 440,
  y: 380,
  w: 132,
  info: 'One Redis sorted set per leaderboard: the live quiz, today and this week. Each keeps players ordered by score, so rank and top-10 questions take microseconds.',
};

const lbApi: DiagramNode = {
  id: 'lbapi',
  label: 'Leaderboard API',
  sublabel: 'reads only',
  kind: 'service',
  x: 250,
  y: 380,
  w: 162,
  info: 'Answers "top 10" and "where am I?". It keeps the top 10 of each board in its own memory, refreshed every second, because everyone asks for the same list.',
};

const archEdges: DiagramEdge[] = [
  { id: 'p-g', from: 'players', to: 'game', both: true },
  { id: 'g-db', from: 'game', to: 'scoredb' },
  { id: 'g-s', from: 'game', to: 'scoresvc' },
  { id: 's-db', from: 'scoresvc', to: 'scoredb' },
  { id: 's-e', from: 'scoresvc', to: 'events' },
  { id: 'e-u', from: 'events', to: 'updater' },
  { id: 'u-z', from: 'updater', to: 'zsets' },
  { id: 'a-z', from: 'lbapi', to: 'zsets', both: true },
  { id: 'p-a', from: 'players', to: 'lbapi', both: true },
  { id: 's-z', from: 'scoresvc', to: 'zsets' },
];

// ---------------------------------------------------------------------------
// Score update flow (800 x 330)
// ---------------------------------------------------------------------------

const asha: DiagramNode = {
  id: 'asha',
  label: 'Asha',
  sublabel: 'player',
  kind: 'mobile',
  x: 70,
  y: 160,
  w: 110,
  info: 'Asha is playing tonight’s quiz, `q1202`. She has 4,000 points after seven questions.',
};

const upGame: DiagramNode = { ...game, y: 160 };
const upSvc: DiagramNode = { ...scoreSvc, y: 160 };
const upDb: DiagramNode = { ...scoreDb, y: 50 };
const upEvents: DiagramNode = { ...events, y: 160 };
const upUpdater: DiagramNode = { ...updater, y: 280 };
const upZsets: DiagramNode = { ...zsets, y: 280 };

const updateEdges: DiagramEdge[] = [
  { id: 'a-g', from: 'asha', to: 'game', both: true },
  { id: 'g-s', from: 'game', to: 'scoresvc', both: true },
  { id: 's-db', from: 'scoresvc', to: 'scoredb', both: true },
  { id: 's-e', from: 'scoresvc', to: 'events' },
  { id: 'e-u', from: 'events', to: 'updater' },
  { id: 'u-z', from: 'updater', to: 'zsets', both: true },
];

// ---------------------------------------------------------------------------
// Read flow (800 x 300)
// ---------------------------------------------------------------------------

const rdAsha: DiagramNode = { ...asha, y: 90, info: 'Asha has just answered question 8. Her app asks where she stands.' };
const neha: DiagramNode = {
  id: 'neha',
  label: 'Neha',
  sublabel: 'joined late',
  kind: 'mobile',
  x: 70,
  y: 230,
  w: 120,
  info: 'Neha opened the app at 9:03 pm and hasn’t answered a question yet.',
};
const rdApi: DiagramNode = { ...lbApi, x: 330, y: 160 };
const rdZsets: DiagramNode = { ...zsets, x: 620, y: 160 };

const readEdges: DiagramEdge[] = [
  { id: 'a-api', from: 'asha', to: 'lbapi', both: true },
  { id: 'n-api', from: 'neha', to: 'lbapi', both: true },
  { id: 'api-z', from: 'lbapi', to: 'zsets', both: true },
];

// ---------------------------------------------------------------------------
// Sharded board (800 x 420)
// ---------------------------------------------------------------------------

const shAsha: DiagramNode = { ...asha, y: 210, info: 'Asha, asking for the top 10 and her own rank.' };
const shApi: DiagramNode = { ...lbApi, x: 290, y: 210 };
const shard = (n: number, y: number): DiagramNode => ({
  id: `s${n}`,
  label: `Shard ${n}`,
  sublabel: 'about 500,000',
  kind: 'cache',
  x: 600,
  y,
  w: 140,
  info: `A Redis node holding the players whose id hashes to shard ${n}: about a quarter of tonight’s 2 million players, in its own sorted set.`,
});
const shards = [shard(0, 60), shard(1, 160), shard(2, 260), shard(3, 360)];
const shardIds = shards.map((s) => s.id);

const shardEdges: DiagramEdge[] = [
  { id: 'a-api', from: 'asha', to: 'lbapi', both: true },
  ...shardIds.map((id) => ({ id: `api-${id}`, from: 'lbapi', to: id, both: true })),
];

// ---------------------------------------------------------------------------
// Recovery (800 x 400)
// ---------------------------------------------------------------------------

const rcEvents: DiagramNode = { ...events, x: 90, y: 190 };
const rcUpdater: DiagramNode = { ...updater, x: 320, y: 190 };
const rcDb: DiagramNode = { ...scoreDb, x: 320, y: 340 };
const primary: DiagramNode = {
  id: 'primary',
  label: 'Redis primary',
  sublabel: 'takes writes',
  kind: 'cache',
  x: 600,
  y: 90,
  w: 152,
  info: 'The Redis node that receives every write for the quiz board. It sends each change on to its replica, without waiting for the replica to confirm.',
};
const replica: DiagramNode = {
  id: 'replica',
  label: 'Redis replica',
  sublabel: 'standby copy',
  kind: 'cache',
  x: 600,
  y: 290,
  w: 152,
  info: 'A copy of the primary, a fraction of a second behind. If the primary dies, it is promoted to take its place ([replication](lesson:database-replication)).',
};

const recoveryEdges: DiagramEdge[] = [
  { id: 'e-u', from: 'events', to: 'updater' },
  { id: 'u-p', from: 'updater', to: 'primary' },
  { id: 'u-r', from: 'updater', to: 'replica' },
  { id: 'p-r', from: 'primary', to: 'replica' },
  { id: 'db-u', from: 'scoredb', to: 'updater' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 9 pm, and 2 million people are playing Kabir’s live quiz show on their phones. Ten questions, ten seconds each, and a top-10 board after every question. Asha gets question 8 right in two seconds flat. Her screen says +250 points, and then the part everyone waits for: "You’re #48,213. Up 3,105 places."\n\nThe first version of that rank screen ran one query per player: count the players with more points than me. At 9:01 pm, 2 million of those queries arrived within ten seconds. Each one had to look through a big slice of the scores table, and the database fell over. The rank screen showed a spinner until the quiz was over.\n\nA leaderboard looks like `ORDER BY points DESC`. At this scale it’s a lesson in choosing the right data structure, then splitting it when one machine isn’t enough. Let’s design it with the [nine-step framework](lesson:system-design-framework).',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The results board at school',
      text: 'Think of exam results pinned on the school notice board, every student sorted from the highest marks down. The top ten are at the top, where everyone crowds. To find your own rank, you don’t read from the top: the office keeps a register by roll number that tells you which line you’re on. Your neighbors on the board are the students just above and below that line. Two students with equal marks are ordered by a rule announced in advance.\n\nFor the state merit list, each exam center sends only its own top ten to the head office. The head office merges those lists, and the state’s top ten is guaranteed to be among them.',
    },
    {
      kind: 'table',
      caption: 'Each part of the results board has a partner in the design.',
      columns: ['At school', 'In the leaderboard'],
      rows: [
        ['The board, sorted by marks', 'A sorted set, ordered by score'],
        ['The register by roll number', 'The sorted set’s index from player to score'],
        ['Finding your line on the board', '`ZREVRANK`: your position'],
        ['The top ten everyone crowds around', '`ZREVRANGE 0 9`: the top 10'],
        ['The tie-break rule announced in advance', 'A tie-break built into the score'],
        ['Each center’s top ten, merged at head office', 'Per-shard top 10, merged into the global top 10'],
      ],
    },
    {
      kind: 'text',
      text: '**A leaderboard is a list that stays sorted as scores change, plus a quick way to find your own line.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Leaderboard', meaning: 'Players ranked by score, from the highest down.' },
        { term: 'Rank', meaning: 'A player’s position on the board. Redis counts from 0 for the top player; apps show it counting from 1.' },
        { term: 'Sorted set', meaning: 'A Redis data type: unique members, each with a numeric score, always kept in score order.' },
        { term: 'Top-K', meaning: 'The K highest entries, such as the top 10 players or the 100 most played quizzes.' },
        { term: 'Tie-break', meaning: 'The rule that orders two players with equal points.' },
        { term: 'Time window', meaning: 'The period a board covers: one quiz, today, this week.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'table',
      caption: 'Out of scope: friends-only boards, prizes and payments, and the details of catching cheaters.',
      columns: ['Type', 'Requirement'],
      rows: [
        ['Functional', 'Update a player’s points after every answer in the live quiz and in practice rounds.'],
        ['Functional', 'Show the **top 10** of a board: tonight’s quiz, today, this week.'],
        ['Functional', 'Show **my rank and points**, and the players **just above and below me**.'],
        ['Scale', '10 million players a day. **2 million** play the 9 pm quiz at the same time.'],
        ['Freshness', 'A new score shows up on the boards within about **1 second**.'],
        ['Latency', 'Rank and top-10 reads under 50 ms at p99 inside our servers ([percentiles](lesson:latency-and-throughput)).'],
        ['Correctness', 'Ranks are exact. Equal points are ordered by a published rule: **whoever got there first ranks higher**.'],
        ['Durability', 'Points are never lost. The boards themselves may be rebuilt after a failure.'],
      ],
    },
    { kind: 'heading', text: 'Estimates' },
    {
      kind: 'text',
      text: 'These numbers are assumptions for this exercise, not facts about any real game. The method comes from [back-of-the-envelope estimation](lesson:back-of-the-envelope).',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Assumptions first, then the arithmetic. All results are rounded.',
      code: `Assumptions
  Players per day      10 million, 10 practice rounds each
  Live quiz            2 million players, 10 questions,
                       answers arrive within ~10 seconds
  Boards per update    3 (quiz, today, this week)
  Weekly players       30 million
  Memory per entry     ~100 bytes (check with MEMORY USAGE)
  One Redis node       ~100,000 commands per second (measure it)

Practice    10M × 10 = 100M updates per day ÷ 86,400 ≈ 1,200/s
Quiz burst  2M answers in 10 s = 200,000 updates/s
            × 3 boards = 600,000 writes/s
Rank reads  2M players after every question = 200,000/s
            × 2 commands (rank + neighbors) = 400,000/s
Top-10      everyone sees the same list: computed once a second
Memory      week:  30M × 100 B = 3 GB
            today: 10M × 100 B = 1 GB
            quiz:   2M × 100 B = 200 MB`,
    },
    {
      kind: 'list',
      items: [
        '**Memory is easy.** Every board fits in one machine’s RAM with room to spare.',
        '**The 9 pm burst is the problem.** About a million commands a second for ten seconds, ten times a night, is roughly ten times what we assumed one node handles.',
        '**The rest of the day is quiet.** 1,200 updates a second is nothing. Whatever we build for 9 pm sits mostly idle.',
        '**Top 10 is the same for everyone**, so it should be computed once and shared, never asked for 2 million times.',
      ],
    },
    {
      kind: 'text',
      text: '**A leaderboard fits in memory. The trouble is everyone asking at the same second.**',
    },
    { kind: 'heading', text: 'API' },
    {
      kind: 'text',
      text: 'Answers go to the game servers, which already exist. The leaderboard adds read endpoints, plain authenticated REST ([APIs](lesson:apis-rest-graphql-grpc)). A board is named by its window: `quiz:q1202`, `daily:2026-12-02` or `weekly:2026-W49`.',
    },
    {
      kind: 'code',
      language: 'http',
      caption: 'My rank, with two players on each side.',
      code: `GET /v1/leaderboards/quiz:q1202/players/u_asha?around=2 HTTP/1.1
Host: api.quiz.example
Authorization: Bearer <token>

HTTP/1.1 200 OK
Content-Type: application/json

{
  "board": "quiz:q1202",
  "me": { "player": "u_asha", "rank": 48213, "points": 4250 },
  "around": [
    { "rank": 48211, "player": "u_kabir", "points": 4250 },
    { "rank": 48212, "player": "u_meera", "points": 4250 },
    { "rank": 48213, "player": "u_asha",  "points": 4250 },
    { "rank": 48214, "player": "u_ravi",  "points": 4250 },
    { "rank": 48215, "player": "u_imran", "points": 4200 }
  ]
}`,
    },
    {
      kind: 'text',
      text: 'Four players have exactly 4,250 points, yet they have four different ranks. The tie-break decides their order, and we’ll build it into the score itself. The other endpoint, `GET /v1/leaderboards/{board}/top?limit=10`, returns the top of a board in the same shape.',
    },
    { kind: 'heading', text: 'Data model' },
    {
      kind: 'text',
      text: 'Two kinds of storage, with different jobs. The **score database** is the source of truth: every answer and every total, written once and kept. The **sorted sets** are a fast view built from it, one per board. If Redis loses them, we rebuild them from the database.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'The source of truth. Sorted sets hold only player ids and scores.',
      code: `CREATE TABLE answers (
  player_id    TEXT,
  quiz_id      TEXT,
  question_no  SMALLINT,
  points       INT NOT NULL,
  answered_ms  INT NOT NULL,           -- ms after the quiz started
  PRIMARY KEY (player_id, quiz_id, question_no)  -- one answer each
);

CREATE TABLE totals (
  board_id     TEXT,                   -- 'quiz:q1202', 'weekly:2026-W49'
  player_id    TEXT,
  points       INT NOT NULL,
  reached_at   INT NOT NULL,           -- when this total was reached
  PRIMARY KEY (board_id, player_id)
);`,
    },
    {
      kind: 'text',
      text: 'The primary key on `answers` means an answer counts once, even if the game server sends it twice after a timeout ([idempotency](lesson:delivery-guarantees-and-idempotency)). In Redis, each board is one key, such as `lb:quiz:q1202`, holding one member per player.',
    },
    { kind: 'heading', text: 'Sorted sets, and why they fit' },
    {
      kind: 'text',
      text: 'A Redis **sorted set** keeps members in score order all the time. Redis documents it as two structures working together: a **skip list**, which keeps members in order and finds any position in about log N steps, and a **hash table**, which finds a member’s score directly. That’s the notice board and the register by roll number.\n\nFor 2 million players, log₂ N is about 21. So changing a score, finding a rank or reading a range takes a few dozen steps, not a scan of 2 million rows. Here are the four commands this design uses, with the costs Redis documents.',
    },
    {
      kind: 'table',
      columns: ['Command', 'What it does', 'Cost'],
      rows: [
        ['`ZADD key score member`', 'Adds the member, or updates its score and moves it to the right place.', 'O(log N) per member'],
        ['`ZINCRBY key delta member`', 'Adds delta to the score. A missing member starts at 0.', 'O(log N)'],
        ['`ZREVRANK key member`', 'Position counting from the highest score, starting at 0. Nil if the member isn’t there.', 'O(log N)'],
        ['`ZREVRANGE key start stop`', 'Members by position, highest first, both ends included. Deprecated since Redis 6.2 in favor of `ZRANGE key start stop REV`, but it still works.', 'O(log N + M) for M members returned'],
      ],
    },
    {
      kind: 'code',
      language: 'redis',
      caption: 'A small practice-round board in redis-cli. Scores here are plain points; the tie-break comes next.',
      code: `> ZADD lb:practice:p77 4250 u_asha 4300 u_neha 3900 u_rohan
(integer) 3
> ZINCRBY lb:practice:p77 250 u_rohan
"4150"
> ZREVRANK lb:practice:p77 u_asha
(integer) 1
> ZREVRANGE lb:practice:p77 0 1 WITHSCORES
1) "u_neha"
2) "4300"
3) "u_asha"
4) "4250"`,
    },
    {
      kind: 'text',
      text: '`ZADD` returned 3 because three new members were added. `ZINCRBY` returned Rohan’s new score. Asha’s rank is 1, so the app shows #2. `ZREVRANGE 0 1` returned the top two, highest first, each followed by its score.\n\n**A sorted set answers "who’s on top?" and "where am I?" in a few dozen steps, at any size.**',
    },
    { kind: 'heading', text: 'Ties: build the rule into the score' },
    {
      kind: 'text',
      text: 'Thousands of players end up on 4,250 points. With plain points as the score, Redis orders equal scores by comparing the member names byte by byte. On a highest-first board that order is reversed, so `u_asha` would beat `u_arjun` forever, just because s comes after r. That isn’t a rule anyone would publish.\n\nOur rule is "whoever got there first ranks higher". The trick is to pack both numbers into one score. Points go in the high digits. The low seven digits hold a time value, flipped so that earlier means bigger. In the quiz, the time is the milliseconds after the start when the player reached their current points. A quiz lasts about five minutes, about 300,000 ms, so seven digits are plenty.\n\nTwo players can still reach the same points in the same millisecond. Then Redis falls back to member order, so publish that as the last tie-break too.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'One score that sorts by points first, then by who got there first.',
      code: `score  = points × 10,000,000 + (9,999,999 − reached_ms)
points = floor(score ÷ 10,000,000)

Asha   4,250 points, reached at 241,320 ms
       42,500,000,000 + 9,758,679 = 42,509,758,679
Ravi   4,250 points, reached at 247,900 ms
       42,500,000,000 + 9,752,099 = 42,509,752,099

Asha's score is bigger, so she ranks above Ravi.`,
    },
    {
      kind: 'text',
      text: 'Is it safe to pack numbers like this? Redis stores scores as 64-bit floating-point numbers, which represent every whole number up to 2^53 (about 9 × 10^15) exactly. Our largest score stays far below that as long as points stay under about 900 million. The weekly board uses the same formula, with the seconds since the week began as its time value.\n\nThere’s one catch. `ZINCRBY` adds to the score, so it can add 250 points but can’t move the time digits to "now". So the score service computes the full new score and the updater writes it with `ZADD`. That turns out to help with failures too, as we’ll see.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'If equal points should share a rank',
      text: 'Some games show every player on 4,250 points as joint #48,211. Then a player’s rank is 1 plus the number of players with **more points**. With the packed score, everyone with 4,251 points or more has a score of at least 42,510,000,000, so `ZCOUNT lb:quiz:q1202 42510000000 +inf` counts them in O(log N).',
    },
    {
      kind: 'think',
      question: 'Why not keep a separate tie-break table and sort ties in the app?',
      answer:
        'Because then neither the rank nor a range from Redis would be right on its own. To place Asha, the app would have to fetch every player on 4,250 points, possibly tens of thousands, and sort them on every request. Packing the tie-break into the score keeps Redis’s order equal to the published order, so `ZREVRANK` and `ZREVRANGE` stay single, O(log N) calls.',
    },
    { kind: 'heading', text: 'Architecture, built up step by step' },
    {
      kind: 'text',
      text: 'We start with the version that fell over at 9:01 and fix one problem at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building the leaderboard',
        width: 800,
        height: 440,
        nodes: [
          players,
          game,
          { ...scoreSvc, hidden: true },
          scoreDb,
          { ...events, hidden: true },
          { ...updater, hidden: true },
          { ...zsets, hidden: true },
          { ...lbApi, hidden: true },
        ],
        edges: archEdges,
        steps: [
          {
            title: 'Start with the database',
            caption: 'Game servers write points to the database, and the rank screen asks it to count the players ahead. Writes are fine. Counting is the problem: each count looks through a big slice of 2 million rows, and 2 million players ask at once.',
            hide: ['g-s', 's-db', 's-e', 'e-u', 'u-z', 'a-z', 'p-a', 's-z'],
            focus: ['players', 'game', 'scoredb'],
            activeEdges: ['p-g', 'g-db'],
            nodeState: { scoredb: { tone: 'error', badge: 'CPU 100%' } },
            inspect: [{ label: 'The rank query', content: lines('SELECT COUNT(*) + 1 FROM totals', "WHERE board_id = 'quiz:q1202'", '  AND points > 4250;') }],
          },
          {
            title: 'Give points one owner',
            caption: 'A score service becomes the only writer of points. It records each answer once and keeps each player’s total. Game servers only decide how many points an answer is worth.',
            show: ['scoresvc', 'g-s', 's-db'],
            hide: ['g-db'],
            focus: ['game', 'scoresvc', 'scoredb'],
            activeEdges: ['g-s', 's-db'],
          },
          {
            title: 'Keep the order in sorted sets',
            caption: 'The score service also writes each new total into a Redis sorted set per board. Now a rank is one O(log N) lookup in memory instead of a count over the table.',
            show: ['zsets', 's-z'],
            focus: ['scoresvc', 'zsets'],
            activeEdges: ['s-z'],
            nodeState: { scoredb: { tone: 'ok', badge: 'writes only' } },
          },
          {
            title: 'Serve reads from a leaderboard API',
            caption: 'Rank and top-10 requests go to a small read service that talks only to Redis. It keeps each board’s top 10 in memory for one second, so 2 million requests for the same list cost Redis one read a second per API server.',
            show: ['lbapi', 'p-a', 'a-z'],
            focus: ['players', 'lbapi', 'zsets'],
            activeEdges: ['p-a', 'a-z'],
          },
          {
            title: 'Absorb the burst with an event log',
            caption: 'At 9 pm, writing three sorted sets for every answer would hit Redis with 600,000 writes a second. Instead, the score service appends one event per new total to a durable log and moves on.',
            show: ['events', 's-e'],
            hide: ['s-z'],
            focus: ['scoresvc', 'events'],
            activeEdges: ['s-e'],
          },
          {
            title: 'Apply events in batches',
            caption: 'Updaters read the log in batches and send many `ZADD` commands per round trip. A burst becomes a queue that drains within a second or so, which the freshness requirement allows ([backpressure](lesson:backpressure-and-load-shedding)).',
            show: ['updater', 'e-u', 'u-z'],
            focus: ['events', 'updater', 'zsets'],
            activeEdges: ['e-u', 'u-z'],
          },
          {
            title: 'The complete design',
            caption: 'Writes flow left to right: answer, points in the database, an event, a batch into Redis. Reads take the short path through the API. The database stays the truth, and the sorted sets are a fast view that may trail it by about a second.',
            focus: ['players', 'game', 'scoresvc', 'scoredb', 'events', 'updater', 'zsets', 'lbapi'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Points live in the database. Order lives in Redis. An event log connects them and soaks up the burst.**',
    },
    { kind: 'heading', text: 'Key flow: a score update' },
    {
      kind: 'text',
      text: 'Asha has 4,000 points and answers question 8 correctly, 241,320 ms into the quiz. Let’s follow her 250 points from her thumb to the boards.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'From an answer to three boards',
        width: 800,
        height: 330,
        nodes: [asha, upGame, upSvc, upDb, upEvents, upUpdater, upZsets],
        edges: updateEdges,
        steps: [
          {
            title: 'Asha answers',
            caption: 'Asha taps option B for question 8. Her app sends the answer to the game server running tonight’s quiz.',
            focus: ['asha', 'game'],
            activeEdges: ['a-g'],
            nodeState: { asha: { badge: '4,000 points' } },
            packets: [{ path: ['asha', 'game'], label: 'Q8: B' }],
          },
          {
            title: 'The game scores it',
            caption: 'B is correct and she was fast, so the answer earns 250 points. The game server passes that to the score service with the answer’s identity: player, quiz and question.',
            focus: ['game', 'scoresvc'],
            activeEdges: ['g-s'],
            packets: [{ path: ['game', 'scoresvc'], label: '+250, Q8' }],
          },
          {
            title: 'Record the answer and the total',
            caption: 'One transaction stores the answer and adds the points to her totals for tonight’s quiz, today and this week. If this answer was already recorded, the insert does nothing and no total is touched, so a resend can never count twice.',
            focus: ['scoresvc', 'scoredb'],
            activeEdges: ['s-db'],
            packets: [{ path: ['scoresvc', 'scoredb'], label: 'INSERT + UPDATE' }],
            inspect: [
              {
                label: 'SQL (one transaction)',
                content: lines(
                  'INSERT INTO answers VALUES',
                  "  ('u_asha', 'q1202', 8, 250, 241320)",
                  'ON CONFLICT DO NOTHING;  -- 0 rows = a resend: stop',
                  '',
                  'UPDATE totals SET points = points + 250,',
                  '                  reached_at = 241320',
                  "WHERE board_id = 'quiz:q1202' AND player_id = 'u_asha'",
                  'RETURNING points;',
                  '-- the same for the daily and weekly rows',
                ),
              },
            ],
          },
          {
            title: 'The new total is safe',
            caption: 'The database commits and returns her new totals: 4,250 for the quiz, 6,120 today and 18,310 this week. From this moment her points can’t be lost, whatever happens to Redis.',
            focus: ['scoresvc', 'scoredb'],
            activeEdges: ['s-db'],
            nodeState: { scoredb: { tone: 'ok', badge: 'committed' } },
            packets: [{ path: ['scoredb', 'scoresvc'], label: 'points = 4,250', tone: 'data' }],
          },
          {
            title: 'Asha sees +250',
            caption: 'The score service answers straight away, and Asha’s screen shows +250 and her new total. It doesn’t wait for any leaderboard.',
            focus: ['scoresvc', 'game', 'asha'],
            activeEdges: ['g-s', 'a-g'],
            nodeState: { asha: { tone: 'ok', badge: '4,250 points' } },
            packets: [{ path: ['scoresvc', 'game', 'asha'], label: '+250 = 4,250', tone: 'response' }],
          },
          {
            title: 'Announce the new total',
            caption: 'The score service appends one event to the log, keyed by player so each player’s events stay in order. It carries each board’s new total and time value, not the 250, for a reason we’ll see in the failure flow.',
            focus: ['scoresvc', 'events'],
            activeEdges: ['s-e'],
            packets: [{ path: ['scoresvc', 'events'], label: 'u_asha = 4,250', tone: 'event' }],
            inspect: [
              {
                label: 'Score event',
                content: lines(
                  '{ "player": "u_asha",',
                  '  "totals": {',
                  '    "quiz:q1202":       [4250, 241320],',
                  '    "daily:2026-12-02": [6120, 75841],',
                  '    "weekly:2026-W49":  [18310, 248641] } }',
                ),
              },
            ],
          },
          {
            title: 'An updater takes a batch',
            caption: 'An updater pulls the next few thousand events from its partition of the log. During the burst, events wait here for a moment instead of piling onto Redis.',
            focus: ['events', 'updater'],
            activeEdges: ['e-u'],
            nodeState: { updater: { tone: 'busy', badge: '5,000 events' } },
            packets: [{ path: ['events', 'updater'], label: 'batch', tone: 'event' }],
          },
          {
            title: 'Write three boards in one trip',
            caption: 'For each event, the updater computes the packed score and sends `ZADD` with the `GT` option for every board. `GT` only updates a member if the new score is greater, so an old or repeated event can’t lower anyone. Thousands of commands travel in one pipelined round trip.',
            focus: ['updater', 'zsets'],
            activeEdges: ['u-z'],
            packets: [{ path: ['updater', 'zsets'], label: 'ZADD GT × 3', tone: 'data' }],
            inspect: [
              {
                label: 'Pipelined commands (for Asha)',
                content: lines(
                  'ZADD lb:quiz:q1202 GT 42509758679 u_asha',
                  'ZADD lb:daily:2026-12-02 GT 61209924158 u_asha',
                  'ZADD lb:weekly:2026-W49 GT 183109751358 u_asha',
                ),
              },
            ],
          },
          {
            title: 'The boards have moved',
            caption: 'Redis replies 0 for each command: no new members, three updated scores. Asha moved up 3,105 places, about a second after she tapped B. Her next rank request will show it.',
            focus: ['updater', 'zsets'],
            activeEdges: ['u-z'],
            nodeState: { zsets: { tone: 'ok', badge: 'Asha #48,213' } },
            packets: [{ path: ['zsets', 'updater'], label: '0, 0, 0', tone: 'data' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Each board packs its own total with its own clock: milliseconds into the quiz, seconds since midnight for today, seconds since Monday for the week. That’s why the three scores in the panel differ. Each board key also gets an expiry, so a daily board removes itself a week later.\n\n**Write the new total, not the change, and use `GT` so late or repeated events can’t move anyone backwards.**',
    },
    { kind: 'heading', text: 'Key flow: top 10 and rank around me' },
    {
      kind: 'text',
      text: 'Reads are where the 9:01 pm crowd hits. Asha wants her rank and her neighbors; everyone wants the top 10. And Neha, who joined late, has no score at all yet.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Reading the quiz board',
        width: 800,
        height: 300,
        nodes: [rdAsha, neha, rdApi, rdZsets],
        edges: readEdges,
        steps: [
          {
            title: 'Asha asks where she stands',
            caption: 'After question 8, Asha’s app asks the leaderboard API for her rank on tonight’s board, with two players on each side.',
            focus: ['asha', 'lbapi'],
            activeEdges: ['a-api'],
            packets: [{ path: ['asha', 'lbapi'], label: 'GET my rank' }],
            inspect: [{ label: 'HTTP request', content: 'GET /v1/leaderboards/quiz:q1202/players/u_asha?around=2' }],
          },
          {
            title: 'Find her position',
            caption: 'One `ZREVRANK` call. Redis finds Asha’s score through the hash table, then her position through the skip list: 48,212, counting from 0.',
            focus: ['lbapi', 'zsets'],
            activeEdges: ['api-z'],
            packets: [
              { path: ['lbapi', 'zsets'], label: 'ZREVRANK' },
              { path: ['zsets', 'lbapi'], label: '48212', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'Redis', content: lines('> ZREVRANK lb:quiz:q1202 u_asha', '(integer) 48212'), language: 'text' }],
          },
          {
            title: 'Fetch her neighbors',
            caption: 'A second call reads positions 48,210 to 48,214, two on each side of hers, with their scores. Kabir and Meera reached 4,250 before Asha, so they sit above her; Ravi got there after.',
            focus: ['lbapi', 'zsets'],
            activeEdges: ['api-z'],
            packets: [
              { path: ['lbapi', 'zsets'], label: 'ZREVRANGE ±2' },
              { path: ['zsets', 'lbapi'], label: '5 players', tone: 'data', delay: 1 },
            ],
            inspect: [
              {
                label: 'Redis',
                language: 'text',
                content: lines(
                  '> ZREVRANGE lb:quiz:q1202 48210 48214 WITHSCORES',
                  ' 1) "u_kabir"    2) "42509769995"',
                  ' 3) "u_meera"    4) "42509761499"',
                  ' 5) "u_asha"     6) "42509758679"',
                  ' 7) "u_ravi"     8) "42509752099"',
                  ' 9) "u_imran"   10) "42009749999"',
                ),
              },
            ],
          },
          {
            title: 'Decode and answer',
            caption: 'The API turns each packed score back into points, adds 1 to each position for display, looks up display names in its cache and answers. Two O(log N) calls, well under a millisecond inside Redis.',
            focus: ['lbapi', 'asha'],
            activeEdges: ['a-api'],
            nodeState: { asha: { tone: 'ok', badge: '#48,213' } },
            packets: [{ path: ['lbapi', 'asha'], label: 'rank 48,213', tone: 'response' }],
            inspect: [{ label: 'Decoding one score', content: lines('42509758679 ÷ 10,000,000 = 4250.9…', 'points = 4,250        rank = 48212 + 1 = 48,213') }],
          },
          {
            title: 'Refresh the top 10, once a second',
            caption: 'Every API server keeps the top 10 of each live board in memory and refreshes it once a second with one `ZREVRANGE 0 9`. With 50 API servers, that’s 50 reads a second for a list 2 million people want.',
            focus: ['lbapi', 'zsets'],
            activeEdges: ['api-z'],
            nodeState: { lbapi: { badge: 'top 10 cached' } },
            packets: [
              { path: ['lbapi', 'zsets'], label: 'ZREVRANGE 0 9' },
              { path: ['zsets', 'lbapi'], label: 'top 10', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'Top 10 from memory',
            caption: 'When Asha’s app asks for the top 10, the API answers from its own memory without touching Redis. The list may be up to a second old, which nobody can notice during a ten-second question.',
            focus: ['asha', 'lbapi'],
            activeEdges: ['a-api'],
            packets: [
              { path: ['asha', 'lbapi'], label: 'GET top 10' },
              { path: ['lbapi', 'asha'], label: 'top 10', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Neha has no score yet',
            caption: 'Neha joined at 9:03 and hasn’t answered anything. Her app asks for her rank, and `ZREVRANK` returns nil: she isn’t on the board.',
            focus: ['neha', 'lbapi', 'zsets'],
            activeEdges: ['n-api', 'api-z'],
            nodeState: { zsets: { tone: 'warn', badge: 'nil' } },
            packets: [
              { path: ['neha', 'lbapi', 'zsets'], label: 'rank of u_neha?' },
              { path: ['zsets', 'lbapi'], label: '(nil)', tone: 'data', delay: 2 },
            ],
          },
          {
            title: 'Not an error, just not ranked',
            caption: 'The API answers `200 OK` with no rank, and the app shows "Answer a question to join the board". A missing member is a normal state, not a failure.',
            focus: ['lbapi', 'neha'],
            activeEdges: ['n-api'],
            nodeState: { neha: { badge: 'not ranked yet' } },
            packets: [{ path: ['lbapi', 'neha'], label: 'rank: null', tone: 'response' }],
            inspect: [{ label: 'HTTP response', content: lines('HTTP/1.1 200 OK', 'Content-Type: application/json', '', '{ "board": "quiz:q1202", "me": { "player": "u_neha",', '  "rank": null, "points": 0 }, "around": [] }') }],
          },
          {
            title: 'Two kinds of reads, two strategies',
            caption: 'Personal reads ("where am I?") go to Redis, at two O(log N) calls each. The shared read ("who’s on top?") is computed once a second and served from memory. That split is what keeps 9:01 pm calm.',
            focus: ['asha', 'neha', 'lbapi', 'zsets'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Cache what everyone asks for. Compute what only you ask for.**',
    },
    { kind: 'heading', text: 'Daily and weekly windows' },
    {
      kind: 'text',
      text: 'Each window gets its own key: `lb:daily:2026-12-02`, `lb:weekly:2026-W49`. The updater writes every relevant key for each event, so a board is ready the moment its window starts, with nothing to compute at midnight. When a window ends, its key simply stops changing. An expiry (`EXPIRE`) removes it later, after the final results have been copied to the database.\n\nWhat about a rolling "last 7 days" board? Redis can add seven daily boards together with `ZUNIONSTORE`, which by default sums each member’s scores. That only works with plain points: summing packed scores would also add up the time digits. In a Redis Cluster, where keys are spread across nodes, all the keys in one `ZUNIONSTORE` must also live in the same hash slot. So rolling windows are usually built from the database on a schedule, not live.',
    },
    { kind: 'heading', text: 'When one Redis node isn’t enough' },
    {
      kind: 'text',
      text: 'Memory fits on one node, but the 9 pm burst doesn’t: about a million commands a second against our assumed 100,000. The event log and pipelining smooth the peaks, but tonight’s quiz board still has to take 200,000 writes a second. A sorted set is one key, and one key lives on one node. So we split the board itself. There are two ways.\n\n**Split by player.** Hash each player id to one of N shards, each holding its own sorted set ([sharding](lesson:sharding)). Writes spread evenly. The top 10 is the school merit list again: ask every shard for its top 10 and merge them. The global top 10 must be among those lists, because a player outside their own shard’s top 10 has ten players above them. A rank is the sum of "players ahead of me" from every shard.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'One board on four shards',
        width: 800,
        height: 420,
        nodes: [shAsha, shApi, ...shards],
        edges: shardEdges,
        steps: [
          {
            title: 'Tonight’s board, split four ways',
            caption: 'Each player’s id is hashed to one of four Redis nodes, so each holds about 500,000 players in its own sorted set. Each shard takes a quarter of the writes. Reads now have to ask all four.',
            focus: ['lbapi', ...shardIds],
            nodeState: { s0: { badge: '~500k' }, s1: { badge: '~500k' }, s2: { badge: '~500k' }, s3: { badge: '~500k' } },
          },
          {
            title: 'Refreshing the top 10',
            caption: 'Asha’s app asks for her rank. At the same moment, the API’s once-a-second top-10 refresh is due, so we’ll follow that first.',
            focus: ['asha', 'lbapi'],
            activeEdges: ['a-api'],
            packets: [{ path: ['asha', 'lbapi'], label: 'GET my rank' }],
          },
          {
            title: 'Ask every shard for its top 10',
            caption: 'The API sends `ZREVRANGE 0 9 WITHSCORES` to all four shards at the same time. Each call is O(log N + 10) on a quarter of the data.',
            focus: ['lbapi', ...shardIds],
            activeEdges: shardIds.map((id) => `api-${id}`),
            packets: shardIds.map((id) => ({ path: ['lbapi', id], label: 'top 10?' })),
          },
          {
            title: 'Four lists of 10 come back',
            caption: 'Each shard returns its own 10 best players with their packed scores.',
            focus: ['lbapi', ...shardIds],
            activeEdges: shardIds.map((id) => `api-${id}`),
            packets: shardIds.map((id) => ({ path: [id, 'lbapi'], label: '10 players', tone: 'data' as const })),
          },
          {
            title: 'Merge 40 into 10',
            caption: 'The API sorts the 40 entries by score, breaking exact ties by member the way Redis does, and keeps the first 10. The result is exact, not an estimate, and it’s cached for the next second.',
            focus: ['lbapi'],
            nodeState: { lbapi: { tone: 'ok', badge: 'top 10 merged' } },
            inspect: [
              {
                label: 'Merge (simplified)',
                content: lines(
                  'shard 0: u_lakshmi 4,610   u_7712 4,560   ...',
                  'shard 1: u_priya   4,600   u_3105 4,570   ...',
                  'shard 2: u_fatima  4,620   u_9020 4,550   ...',
                  'shard 3: u_joseph  4,590   u_4471 4,580   ...',
                  '',
                  'global: fatima, lakshmi, priya, joseph, u_4471, ...',
                ),
              },
            ],
          },
          {
            title: 'Count who is ahead of Asha, everywhere',
            caption: 'For her rank, the API asks every shard how many players have a higher score than hers. The `(` before her score makes the lower bound exclusive.',
            focus: ['lbapi', ...shardIds],
            activeEdges: shardIds.map((id) => `api-${id}`),
            packets: shardIds.map((id) => ({ path: ['lbapi', id], label: 'ZCOUNT' })),
            inspect: [{ label: 'Sent to every shard', content: 'ZCOUNT lb:quiz:q1202 (42509758679 +inf', language: 'text' }],
          },
          {
            title: 'Add up the counts',
            caption: 'The four counts come back and add up to 48,212 players ahead of Asha, so she is #48,213: the same answer as on one node.',
            focus: ['lbapi', ...shardIds],
            activeEdges: shardIds.map((id) => `api-${id}`),
            nodeState: { s0: { badge: '12,031' }, s1: { badge: '12,118' }, s2: { badge: '11,990' }, s3: { badge: '12,073' } },
            packets: shardIds.map((id) => ({ path: [id, 'lbapi'], label: 'count', tone: 'data' as const })),
            inspect: [{ label: 'Sum', content: '12,031 + 12,118 + 11,990 + 12,073 = 48,212 ahead\nrank = 48,212 + 1 = #48,213' }],
          },
          {
            title: 'Asha gets her rank',
            caption: 'The API answers as before. The price of sharding: every rank costs four calls instead of one, the slowest shard sets the response time, and a dead shard means a partial board until it’s replaced.',
            focus: ['lbapi', 'asha'],
            activeEdges: ['a-api'],
            nodeState: { asha: { tone: 'ok', badge: '#48,213' } },
            packets: [{ path: ['lbapi', 'asha'], label: 'rank 48,213', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '"Rank around me" on a sharded board takes one more trick. Ask each shard for the two players just above and just below Asha’s score (`ZRANGE` with `BYSCORE`, `REV` and `LIMIT`), merge, and keep the nearest two on each side.\n\n**Split by score range.** The other option puts scores 0 to 999 on shard 0, 1,000 to 2,999 on shard 1, and so on. The top 10 then comes from the top shard alone. A rank is the rank inside your own shard plus the sizes of every shard above, which can be cached. The catch: when a score crosses a boundary, the player must move between nodes, a delete on one and an add on another. Worse, at the start of a quiz everyone has 0 points, so every write lands on shard 0. That is a [hot partition](lesson:hot-keys-and-hot-partitions) by design.\n\n**For a live board where everyone climbs together, split by player and merge the tops.**',
    },
    {
      kind: 'think',
      question: 'On the player-sharded board, why is merging each shard’s top 10 guaranteed to give the exact global top 10?',
      answer:
        'Take any player in the true global top 10. Fewer than 10 players in the whole game are above them, so fewer than 10 players on their own shard are above them. That puts them in their shard’s top 10, so they are in the merged list. The merge can only miss someone who has at least 10 players above them on their own shard, and such a player can’t be in the global top 10. The same argument works for any K: ask each shard for its top K.',
    },
    { kind: 'heading', text: 'Top-K over a stream: trending quizzes' },
    {
      kind: 'text',
      text: 'Players can also make their own quizzes, and the home screen shows "Trending now": the 10 most played this hour. Is that another sorted set? For a few million quizzes, yes. `ZINCRBY trending:2026-12-02T21 1 quiz_8812` on every play, then read the top 10.\n\nBut some top-K questions have no limit on the number of keys. Which search phrases are most typed? Which IP addresses send the most score submissions, a classic sign of cheating? Counting every distinct phrase or address exactly takes memory that grows without end. Here the [probabilistic data structures](lesson:probabilistic-data-structures) lesson’s **Count-Min sketch** fits: a fixed grid of counters that estimates how often each key appeared, never underestimating. Paired with a small heap of the current leaders, it finds the **heavy hitters**, the most frequent keys, in fixed memory.',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Sketch of heavy hitters over one hour of score submissions, keyed by IP address.',
      code: `sketch = CountMin(width = 2,000,000, depth = 4)   # 8M counters × 4 B = 32 MB
leaders = MinHeap(capacity = 100)                  # the current top 100

on each submission from ip:
    sketch.add(ip)
    estimate = sketch.estimate(ip)                 # never below the true count
    if ip in leaders:
        leaders.update(ip, estimate)
    else if leaders.size < 100:
        leaders.add(ip, estimate)
    else if estimate > leaders.min().count:
        leaders.replace_min(ip, estimate)

every hour: report leaders, start a new sketch and heap`,
    },
    {
      kind: 'text',
      text: 'Each submission updates four counters, and the heap keeps only the 100 biggest estimates, so memory stays at about 32 MB however many addresses appear. The counts can be slightly too high when keys collide in the grid, which matters little when you’re looking for addresses with ten thousand submissions an hour. Sketches with the same width, depth and hash functions can be added cell by cell, so per-minute sketches combine into an hour.\n\n**Exact top-K when you can list every key. A sketch and a heap when you can’t.**',
    },
    { kind: 'heading', text: 'Persistence and recovery' },
    {
      kind: 'text',
      text: 'Redis keeps data in memory, and it can save it to disk in two ways. An **RDB snapshot** writes the whole dataset to one file every few minutes. Restarts are fast, but whatever changed since the last snapshot is lost. The **append-only file** (AOF) logs every write. With its default setting, `appendfsync everysec`, Redis flushes it to disk once a second, so a crash loses about one second of writes. The Redis docs recommend using both if you want data safety close to what PostgreSQL gives.\n\nA replica helps too, but it doesn’t close the gap. Redis copies writes to replicas asynchronously: the primary confirms a write before the replica has it. If the primary dies, the newest writes may be missing on the replica that takes over.\n\nThis design doesn’t rely on Redis for durability at all. The score database and the event log hold the truth, so after any failure the boards can be repaired by replaying events. That only works because of two choices we already made: events carry **totals**, and the updater writes with **`ZADD GT`**.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The primary dies mid-quiz',
        width: 800,
        height: 400,
        nodes: [rcEvents, rcUpdater, rcDb, primary, replica],
        edges: recoveryEdges,
        steps: [
          {
            title: 'Normal operation',
            caption: 'The updater writes a batch of `ZADD GT` commands to the Redis primary. Once Redis confirms a batch, the updater records how far it has read in the log, its offset.',
            focus: ['events', 'updater', 'primary'],
            activeEdges: ['e-u', 'u-p'],
            nodeState: { updater: { badge: 'offset 9,410,020' } },
            packets: [
              { path: ['events', 'updater'], label: 'batch', tone: 'event' },
              { path: ['updater', 'primary'], label: 'ZADD GT ×5,000', tone: 'data', delay: 1 },
            ],
          },
          {
            title: 'The replica copies, a moment later',
            caption: 'The primary has already confirmed the batch. It sends the same changes to its replica in the background, usually a fraction of a second behind.',
            focus: ['primary', 'replica'],
            activeEdges: ['p-r'],
            packets: [{ path: ['primary', 'replica'], label: 'copy (async)', tone: 'data' }],
          },
          {
            title: 'The primary crashes',
            caption: 'At 9:04:02 pm the primary’s machine fails. Its last 0.3 seconds of writes were confirmed to the updater but never reached the replica. Asha’s 4,250 was one of them.',
            focus: ['primary', 'replica'],
            nodeState: { primary: { tone: 'error', badge: 'down' }, replica: { tone: 'warn', badge: 'missing 0.3 s' } },
            inspect: [
              {
                label: 'Asha, in three places',
                content: lines(
                  'score DB        4,250 points   (committed)',
                  'event log       u_asha = 4,250 (stored)',
                  'replica         4,000 points   (stale)',
                ),
              },
            ],
          },
          {
            title: 'The replica takes over',
            caption: 'Automatic failover, by Redis Sentinel or Redis Cluster, promotes the replica to primary, within seconds to tens of seconds depending on its timeouts. Reads and writes resume, but the board is a little behind.',
            focus: ['replica'],
            nodeState: { primary: { tone: 'error', badge: 'down' }, replica: { tone: 'ok', badge: 'now primary' } },
          },
          {
            title: 'Rewind the log',
            caption: 'The updater can’t know exactly which confirmed writes were lost. So it rewinds its log position by 60 seconds, far more than any replication delay, and reads those events again.',
            focus: ['events', 'updater'],
            activeEdges: ['e-u'],
            nodeState: { primary: { tone: 'error', badge: 'down' }, updater: { tone: 'busy', badge: 'replay 60 s' } },
            packets: [{ path: ['events', 'updater'], label: 'replay 60 s', tone: 'event' }],
          },
          {
            title: 'Replaying is harmless',
            caption: 'Each replayed event sets a total with `GT`. Where the board already has that total or a newer one, nothing changes. Where it’s behind, like Asha’s 4,000, the event fixes it. With `ZINCRBY`, the replay would have added every one of those points a second time.',
            focus: ['updater', 'replica'],
            activeEdges: ['u-r'],
            nodeState: { primary: { tone: 'error', badge: 'down' }, replica: { tone: 'ok', badge: 'caught up' } },
            packets: [{ path: ['updater', 'replica'], label: 'ZADD GT (again)', tone: 'data' }],
            inspect: [
              {
                label: 'Replay results',
                content: lines(
                  'ZADD lb:quiz:q1202 GT 42509758679 u_asha',
                  '-> updated: 4,000 becomes 4,250',
                  'ZADD lb:quiz:q1202 GT 42009749999 u_imran',
                  '-> no change: already has this score',
                ),
              },
            ],
          },
          {
            title: 'Worst case: rebuild from the database',
            caption: 'If both copies were lost, the updater rebuilds the board from the score database, reading totals 1,000 rows at a time.',
            focus: ['scoredb', 'updater'],
            activeEdges: ['db-u'],
            nodeState: { primary: { tone: 'error', badge: 'down' } },
            packets: [{ path: ['scoredb', 'updater'], label: '1,000 totals', tone: 'data' }],
            inspect: [
              {
                label: 'SQL',
                content: lines(
                  'SELECT player_id, points, reached_at',
                  'FROM totals',
                  "WHERE board_id = 'quiz:q1202'",
                  "  AND player_id > 'u_4471'   -- after the last batch",
                  'ORDER BY player_id',
                  'LIMIT 1000;',
                ),
              },
            ],
          },
          {
            title: 'Write the batches back',
            caption: 'Each batch becomes one pipelined round trip of 1,000 `ZADD GT` commands. Two million players is 2,000 round trips: seconds of work, not hours.',
            focus: ['updater', 'replica'],
            activeEdges: ['u-r'],
            nodeState: { primary: { tone: 'error', badge: 'down' }, replica: { tone: 'ok', badge: 'rebuilt' } },
            packets: [{ path: ['updater', 'replica'], label: 'ZADD GT ×1,000', tone: 'data' }],
          },
          {
            title: 'A view can always be rebuilt',
            caption: 'The boards lost a few hundred milliseconds of updates and got them back within seconds, and no player lost a point. Totals plus `GT` make every replay safe, whether it covers one minute or the whole board.',
            focus: ['events', 'updater', 'scoredb', 'replica'],
            nodeState: { primary: { tone: 'error', badge: 'down' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Treat the sorted sets as a view. Keep the truth somewhere that can replay it.**',
    },
    {
      kind: 'think',
      question: 'Why can’t we just use `ZINCRBY lb:quiz:q1202 250 u_asha` and skip carrying totals in events?',
      answer:
        'Increments are only correct if each one is applied exactly once. Logs and queues deliver at least once, and replays after a failover deliver some events twice on purpose. Each extra `ZINCRBY` adds points that were never earned. A total is idempotent: setting 4,250 twice still gives 4,250. `GT` covers the other half, events that arrive late or out of order, by refusing to lower a score.',
    },
    { kind: 'heading', text: 'Bottlenecks and optimizations' },
    {
      kind: 'list',
      items: [
        '**The burst after each question.** The event log queues the writes, pipelining sends thousands of commands per round trip, and the quiz board is sharded by player. Daily and weekly boards don’t need second-by-second freshness, so the updater can merge a minute of a player’s events into one write for those.',
        '**Rank reads.** "Where am I?" can be served by Redis replicas, which may be a fraction of a second behind. Nobody can tell whether a rank is 200 ms old.',
        '**Only the score service writes points.** Phones never send scores, only answers, and the server decides what they’re worth. A leaderboard that accepts scores from clients will be topped by cheaters within a day.',
        '**Display names.** Sorted sets hold short player ids, not names, which keeps each entry small. The API looks names up in a separate cache.',
        '**End of a window.** When the week ends, copy the final board to the database, award any prizes from that copy, and let the Redis key expire.',
      ],
    },
    { kind: 'heading', text: 'Trade-offs' },
    {
      kind: 'table',
      columns: ['Decision', 'Chosen', 'Alternative', 'Why, and what it costs'],
      rows: [
        ['Ranking store', 'Redis sorted sets', '`ORDER BY` / `COUNT(*)` in the database', 'O(log N) rank and range at any size. Costs a second copy of the data that must be kept in sync.'],
        ['Ties', 'Tie-break packed into the score', 'Sort ties in the app', 'Redis order equals the published order. Scores must stay below 2^53, and a decode step is needed.'],
        ['Write path', 'Event log + batched `ZADD GT` with totals', 'Direct `ZINCRBY` from the score service', 'Absorbs bursts, and replays are safe. Boards trail the truth by about a second.'],
        ['Top 10', 'Cached in each API server for 1 s', 'Read from Redis per request', 'One read a second instead of millions. The list can be a second old.'],
        ['Sharding', 'By player, merge each shard’s top K', 'By score range', 'Even writes, even at 0 points. Every rank costs one call per shard.'],
        ['Durability', 'Score DB + event log as truth', 'Redis persistence only', 'Nothing is lost when Redis fails over. Costs a replay or rebuild path to build and test.'],
      ],
    },
  ],
  takeaways: [
    'A sorted set keeps players in score order with a skip list plus a hash table, so updates, ranks and ranges cost O(log N) even with millions of players.',
    'Pack the tie-break into the score: points in the high digits, a flipped time in the low ones, staying under 2^53.',
    'Personal reads (`ZREVRANK`, then `ZREVRANGE` around it) go to Redis. The shared top 10 is computed once a second and served from memory.',
    'When one node can’t keep up, shard by player: merge each shard’s top K for an exact top K, and sum `ZCOUNT` results for a rank.',
    'Write totals with `ZADD GT`, never increments, so replays and late events are harmless and the boards can be rebuilt from the database.',
    'For top-K over keys you can’t list, use a Count-Min sketch with a small heap of leaders.',
  ],
  references: [
    {
      title: 'Redis sorted sets',
      url: 'https://redis.io/docs/latest/develop/data-types/sorted-sets/',
      source: 'Redis documentation',
      note: 'How sorted sets work, with leaderboard examples and performance notes. Beginner.',
    },
    {
      title: 'ZADD',
      url: 'https://redis.io/docs/latest/commands/zadd/',
      source: 'Redis documentation',
      note: 'The NX, XX, GT, LT, CH and INCR options, ordering of equal scores and the exact integer range of scores. Reference.',
    },
    {
      title: 'ZREVRANK',
      url: 'https://redis.io/docs/latest/commands/zrevrank/',
      source: 'Redis documentation',
      note: 'Rank from the highest score, counting from 0, with the optional WITHSCORE argument. Reference.',
    },
    {
      title: 'Redis persistence',
      url: 'https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/',
      source: 'Redis documentation',
      note: 'RDB snapshots, the append-only file and how much data each can lose. Intermediate.',
    },
  ],
  explainIt:
    'Each board, such as tonight’s quiz, today or this week, is a Redis sorted set of player ids, so updates, ranks and ranges are O(log N). The score packs points in the high digits and a flipped "reached at" time in the low ones, so ties go to whoever got there first. The score service records each answer once in a database, which is the source of truth, and publishes new totals to an event log. Updaters apply them in batches with ZADD GT, so replays and late events are harmless. Reads use ZREVRANK and ZREVRANGE for "around me", and the shared top 10 is cached for a second. When one node can’t take the burst, I shard by player, merge each shard’s top K and sum ZCOUNT for ranks.',
});
