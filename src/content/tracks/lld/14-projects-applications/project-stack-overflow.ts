import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: posts, votes and comments ---------- */

const cComment: DiagramNode = {
  id: 'comment',
  label: 'Comment',
  kind: 'class',
  stereotype: 'record',
  x: 100,
  y: 75,
  hidden: true,
  members: ['- author: User', '- text: String'],
  info: '**Comment**: a short note under a post, such as "Which Java version are you on?". It never changes once written, so in Java it’s a record.',
};

const cPost: DiagramNode = {
  id: 'post',
  label: 'Post',
  kind: 'class',
  stereotype: 'abstract',
  x: 400,
  y: 110,
  members: [
    '- id: String',
    '- author: User',
    '- votes: Map<String, VoteType>',
    '- comments: List<Comment>',
    '---',
    '+ voteOf(userId): Optional<VoteType>',
    '+ recordVote(userId, type): void',
    '+ score(): int',
  ],
  info: '**Post** is what questions and answers have in common: an author, a body, votes and comments. Nobody creates a plain `Post`, so the class is abstract.',
};

const cVoteType: DiagramNode = {
  id: 'votetype',
  label: 'VoteType',
  kind: 'class',
  stereotype: 'enum',
  x: 690,
  y: 70,
  hidden: true,
  members: ['UP', 'DOWN'],
  info: '**VoteType**: the two votes a user can give a post.',
};

const cUser: DiagramNode = {
  id: 'user',
  label: 'User',
  kind: 'class',
  x: 690,
  y: 205,
  hidden: true,
  members: ['- id: String', '- name: String', '- reputation: int'],
  info: '**User**: a person with an account. Their reputation decides what the site lets them do.',
};

const cQuestion: DiagramNode = {
  id: 'question',
  label: 'Question',
  kind: 'class',
  x: 210,
  y: 370,
  hidden: true,
  members: [
    '- title: String',
    '- tags: List<String>',
    '- answers: List<Answer>',
    '- accepted: Answer',
    '- closeVotes: Set<String>',
    '---',
    '+ accept(a: Answer): void',
    '+ addCloseVote(userId): int',
    '+ isClosed(): boolean',
  ],
  info: '**Question**: a post with a title and tags. It keeps its answers, the one the asker accepted, and the close votes it has collected.',
};

const cAnswer: DiagramNode = {
  id: 'answer',
  label: 'Answer',
  kind: 'class',
  x: 600,
  y: 370,
  hidden: true,
  members: ['- question: Question', '---', '+ getQuestion(): Question'],
  info: '**Answer**: a post that answers one question. It keeps a reference back to that question, so the site can find the asker.',
};

/* ---------- Diagram 2: the site and its rules ---------- */

const sSite: DiagramNode = {
  id: 'site',
  label: 'QaSite',
  kind: 'class',
  x: 250,
  y: 135,
  members: [
    '- users: Map<String, User>',
    '- posts: Map<String, Post>',
    '- questionsByTag: Map<String, List<Question>>',
    '---',
    '+ ask(userId, title, body, tags): Question',
    '+ answer(userId, questionId, body): Answer',
    '+ comment(userId, postId, text): void',
    '+ vote(userId, postId, type): boolean',
    '+ accept(userId, answerId): void',
    '+ voteToClose(userId, questionId): int',
    '+ questionsTagged(tag): List<Question>',
  ],
  info: '**QaSite** is the entry point the web pages call. It checks every rule, then changes posts and reputation in a fixed order.',
};

const sRules: DiagramNode = {
  id: 'rules',
  label: 'ReputationRules',
  kind: 'class',
  x: 640,
  y: 95,
  hidden: true,
  members: ['+ forAuthor(post, vote): int', '+ forVoter(vote): int', '+ forAcceptedAnswer(): int', '+ forAsker(): int'],
  info: '**ReputationRules** holds every number in one place: +5 for an upvoted question, +10 for an upvoted answer, −2 and −1 for a downvote, +15 and +2 for an accepted answer.',
};

const sPost: DiagramNode = {
  id: 'post',
  label: 'Post',
  kind: 'class',
  stereotype: 'abstract',
  x: 650,
  y: 300,
  hidden: true,
  members: ['- author: User', '---', '+ score(): int'],
  info: '**Post**, drawn small here. The first diagram shows it in full.',
};

const sUser: DiagramNode = {
  id: 'user',
  label: 'User',
  kind: 'class',
  x: 170,
  y: 405,
  hidden: true,
  members: ['- id: String', '- name: String', '- reputation: int', '---', '+ can(p: Permission): boolean', '+ changeReputation(delta: int): void'],
  info: '**User** answers "may I do this?" from its own reputation, and it never lets reputation fall below 1.',
};

const sPermission: DiagramNode = {
  id: 'permission',
  label: 'Permission',
  kind: 'class',
  stereotype: 'enum',
  x: 470,
  y: 410,
  hidden: true,
  members: ['VOTE_UP', 'COMMENT_ANYWHERE', 'VOTE_DOWN', 'VOTE_TO_CLOSE', '---', '- minReputation: int', '- action: String'],
  info: '**Permission**: each action that needs reputation, with the minimum it needs: 15 to vote up, 50 to comment anywhere, 125 to vote down, 500 to vote to close.',
};

/* ---------- Diagrams 3 and 4: a vote, and a changed vote ---------- */

const vCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the vote button',
  kind: 'generic',
  x: 90,
  y: 230,
  w: 150,
  info: 'The code behind the vote arrows on the page. Ravi taps an arrow, and this code calls the site with his user ID.',
};

const vSite: DiagramNode = {
  id: 'site',
  label: 'site: QaSite',
  kind: 'object',
  x: 330,
  y: 230,
  w: 170,
  info: 'The one `QaSite` object. It checks the rules first, then records the vote, then moves reputation.',
};

const vRavi: DiagramNode = {
  id: 'ravi',
  label: 'ravi: User',
  kind: 'object',
  x: 630,
  y: 60,
  w: 190,
  info: 'User `u3`, Ravi, with 200 reputation. Enough to vote up (15) and to vote down (125).',
};

const vA2: DiagramNode = {
  id: 'a2',
  label: 'a2: Answer',
  kind: 'object',
  x: 630,
  y: 175,
  w: 190,
  info: 'Arjun’s answer to Kabir’s question. Meera has already voted it up.',
};

const vRules: DiagramNode = {
  id: 'rules',
  label: 'rules: ReputationRules',
  kind: 'object',
  x: 630,
  y: 290,
  w: 230,
  info: 'The site’s reputation rules. The site asks them how many points a vote is worth instead of writing numbers into its own code.',
};

const vArjun: DiagramNode = {
  id: 'arjun',
  label: 'arjun: User',
  kind: 'object',
  x: 630,
  y: 405,
  w: 190,
  info: 'User `u4`, Arjun, the author of `a2`. He joined today with 1 reputation, and Meera’s upvote took him to 11.',
};

/* ---------- Diagram 5: permission checks ---------- */

const pCode: DiagramNode = { ...vCode, sublabel: 'the web page', info: 'The code behind the page. It passes each click to the site with the user’s ID, and shows the reason when the site says no.' };

const pArjun: DiagramNode = {
  ...vArjun,
  x: 630,
  y: 70,
  info: 'Arjun, now at 9 reputation after Ravi’s downvote. That’s enough to ask and answer, but not much else.',
};

const pKabir: DiagramNode = {
  id: 'kabir',
  label: 'kabir: User',
  kind: 'object',
  x: 630,
  y: 230,
  w: 190,
  info: 'User `u1`, Kabir, who asked `q1`. He has 6 reputation: his question got one upvote.',
};

const pA1: DiagramNode = {
  id: 'a1',
  label: 'a1: Answer',
  kind: 'object',
  x: 630,
  y: 390,
  w: 190,
  info: 'Priya’s answer to Kabir’s question `q1`. It’s the correct one.',
};

/* ---------- Diagram 6: accepting an answer, closing a question ---------- */

const aQ1: DiagramNode = {
  id: 'q1',
  label: 'q1: Question',
  kind: 'object',
  x: 630,
  y: 50,
  w: 190,
  info: 'Kabir’s question about the `HashMap` that returns null. It has two answers, `a1` by Priya and `a2` by Arjun.',
};

const aPriya: DiagramNode = {
  id: 'priya',
  label: 'priya: User',
  kind: 'object',
  x: 630,
  y: 160,
  w: 190,
  info: 'User `u2`, Priya, a long-time member with 2,410 reputation.',
};

const aKabir: DiagramNode = { ...pKabir, x: 630, y: 270 };

const aQ2: DiagramNode = {
  id: 'q2',
  label: 'q2: Question',
  kind: 'object',
  x: 630,
  y: 380,
  w: 190,
  info: 'Arjun’s second question: "Best laptop under ₹60,000?" It asks for shopping advice, not help with code, so members vote to close it.',
};

/* ---------- Diagram 7: a double tap ---------- */

const dT1: DiagramNode = {
  id: 't1',
  label: 'tap 1: thread',
  kind: 'worker',
  x: 120,
  y: 110,
  w: 160,
  info: 'The server thread handling Ravi’s first tap on the up arrow. It runs `site.vote("u3", "a1", UP)`.',
};

const dT2: DiagramNode = {
  id: 't2',
  label: 'tap 2: thread',
  kind: 'worker',
  x: 120,
  y: 330,
  w: 160,
  info: 'Another server thread, handling Ravi’s second tap a few milliseconds later. It runs the very same call.',
};

const dA1: DiagramNode = {
  id: 'a1',
  label: 'a1: Answer',
  kind: 'object',
  x: 580,
  y: 110,
  w: 190,
  info: 'Priya’s answer. Its `votes` map holds at most one vote per user ID.',
};

const dPriya: DiagramNode = {
  id: 'priya',
  label: 'priya: User',
  kind: 'object',
  x: 580,
  y: 330,
  w: 190,
  info: 'Priya, starting at 2,400 reputation. One upvote on her answer is worth +10.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s 11 pm and Kabir is stuck. His Java code uses a customer object as a `HashMap` key, changes the customer’s phone number, and then `get` returns null. He posts the question on a programming Q&A site and goes to make chai.\n\nTen minutes later there are two answers. Priya’s is right: changing the key changed its hash code, so the map looks in the wrong place. Arjun, who joined today, says to use `Hashtable`, which has nothing to do with it. Ravi votes Priya’s answer up and Arjun’s down. Arjun, annoyed, tries to vote Priya’s answer down too. The site says no.\n\nWhy no? Because Arjun hasn’t earned that yet. Behind those arrows sit a lot of rules: one vote per person, points that move with every vote, and actions you unlock as you earn trust. Let’s design them.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The notice board in your society lobby',
      text: 'Picture the notice board in your apartment lobby. Anyone can pin a question ("Does anyone know a good plumber?"), and neighbors pin replies under it. Every slip has a small grid with one box per flat: a tick for "helpful", a cross for "not helpful". A flat can mark only its own box, so it can change its mark but never add a second one.\n\nThe society secretary sits at a desk beside the board. She keeps a ledger of points for each resident and a rule card on the wall that says what each tick is worth. Before anyone may cross out a reply or vote to take a slip down, she checks their points.',
    },
    {
      kind: 'table',
      caption: 'The notice board, mapped to the design.',
      columns: ['At the notice board', 'In the design'],
      rows: [
        ['A slip with a question or a reply', '`Post`: a `Question` or an `Answer`'],
        ['One box per flat on each slip', 'The `votes` map, keyed by user ID'],
        ['The secretary’s ledger of points', '`reputation` on each `User`'],
        ['The rule card on the wall', '`ReputationRules`'],
        ['"You need more points to do that"', '`Permission` and `User.can`'],
        ['The secretary checking, then writing', '`QaSite`'],
      ],
    },
    {
      kind: 'terms',
      items: [
        { term: 'Post', meaning: 'A question or an answer. Both have an author, a body, votes and comments.' },
        { term: 'Score', meaning: 'Upvotes minus downvotes on one post.' },
        { term: 'Reputation', meaning: 'Points a user earns when others vote up their posts. It goes down a little for downvotes.' },
        { term: 'Accepted answer', meaning: 'The one answer the asker marks as the one that solved their problem.' },
        { term: 'Close vote', meaning: 'A vote by a trusted user to stop new answers on a question that doesn’t belong on the site.' },
        { term: 'Tag', meaning: 'A short topic label on a question, such as `java` or `hashmap`, used to find related questions.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'text',
      text: '"Design a Q&A site" sounds huge. Most of it is a web page. The interesting part is the rules, so the questions go there.',
    },
    {
      kind: 'table',
      caption: 'Clarifying questions and the answers this project designs for.',
      columns: ['Question', 'Answer for this project'],
      rows: [
        ['Who can ask and answer?', 'Anyone with an account, from day one.'],
        ['How many votes can one user give one post?', 'One. They can change it from up to down or back. Voting the same way twice changes nothing.'],
        ['Can you vote on your own post?', 'No.'],
        ['How does reputation change?', 'By the rules in the next table. It never falls below 1.'],
        ['Who may comment, vote down or close?', 'Users with enough reputation (the permissions table below). Anyone may comment on their own posts and on answers to their own question.'],
        ['Who accepts an answer?', 'Only the asker, one answer at a time. They can switch to another answer later. Accepting your own answer earns no points.'],
        ['How does a question get closed?', 'Three users with at least 500 reputation vote to close it. A closed question takes no new answers.'],
        ['What about tags?', 'One to five per question, stored in lowercase, and you can list the questions with a tag.'],
      ],
    },
    {
      kind: 'table',
      caption: 'Reputation rules for this project. Real sites pick their own numbers.',
      columns: ['Event', 'Post author', 'The other person'],
      rows: [
        ['Your question is voted up', '+5', 'voter: 0'],
        ['Your answer is voted up', '+10', 'voter: 0'],
        ['Your post is voted down', '−2', 'voter: −1'],
        ['Your answer is accepted', '+15', 'asker: +2'],
      ],
    },
    {
      kind: 'text',
      text: 'Why does a downvote cost the voter a point? It makes people think before using one. It’s cheap enough to use on a wrong answer, but nobody downvotes everything for fun.',
    },
    {
      kind: 'table',
      caption: 'What each level of reputation unlocks.',
      columns: ['Action', 'Reputation needed'],
      rows: [
        ['Ask, answer, comment on your own posts and on answers to your question', '1'],
        ['Vote up', '15'],
        ['Comment on anyone’s post', '50'],
        ['Vote down', '125'],
        ['Vote to close a question', '500'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** users, questions, answers, comments, tags, one vote per user per post with changes, accepting an answer, reputation, permissions by reputation, closing by vote, listing questions by tag.',
        '**Out of scope:** editing posts, bounties, badges, full-text search, moderators, spam detection and storing data in a database. The extensions section shows where some of them plug in.',
      ],
    },
    {
      kind: 'text',
      text: 'One rule shapes the whole design: **reputation is earned from other people’s votes, and every vote must be counted exactly once.**',
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'text',
      text: 'Pick the nouns from the requirements: user, question, answer, comment, vote, tag, reputation, permission. Questions and answers share a lot, so they get a common parent, `Post`. A vote needs only "who" and "which way", so it lives inside the post as a map entry instead of a class. Reputation is a number on the user. The *rules* that move it get their own class, because those numbers are what product teams keep tuning.',
    },
    {
      kind: 'table',
      caption: 'Each class and what it is responsible for.',
      columns: ['Class', 'Responsibility'],
      rows: [
        ['`User`', 'Name and reputation. Answers "may I do this?" and keeps reputation at 1 or more.'],
        ['`Permission` (enum)', 'Each action that needs reputation, with its minimum.'],
        ['`Post` (abstract)', 'What questions and answers share: author, body, one vote per user, comments, score.'],
        ['`Question`', 'Title, tags, answers, the accepted answer and close votes.'],
        ['`Answer`', 'A post that answers one question, with a link back to it.'],
        ['`Comment` (record)', 'Who wrote it and what it says.'],
        ['`VoteType` (enum)', 'UP or DOWN.'],
        ['`ReputationRules`', 'How many points each event is worth.'],
        ['`QaSite`', 'The entry point: checks permissions, records votes, moves reputation, closes questions, keeps the tag index.'],
      ],
    },
    { kind: 'heading', text: 'The class diagram' },
    {
      kind: 'text',
      text: 'We draw it in two halves. First the content: posts, votes and comments. A hollow triangle means "inherits from", a filled diamond means "owns", and a plain arrow means "keeps a reference to", as in [Relationships between classes](lesson:class-relationships).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Posts, votes and comments',
        width: 800,
        height: 480,
        nodes: [cComment, cPost, cVoteType, cUser, cQuestion, cAnswer],
        edges: [
          { id: 'q-post', from: 'question', to: 'post', relation: 'inherits', hidden: true },
          { id: 'a-post', from: 'answer', to: 'post', relation: 'inherits', hidden: true },
          { id: 'q-a', from: 'question', to: 'answer', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'post-comment', from: 'post', to: 'comment', relation: 'composition', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'post-vote', from: 'post', to: 'votetype', relation: 'association', hidden: true },
          { id: 'post-user', from: 'post', to: 'user', relation: 'association', fromLabel: '*', toLabel: '1', hidden: true },
        ],
        steps: [
          {
            title: 'What every post has',
            caption: '`Post` holds what questions and answers share. The name is in italics because the class is abstract: you only ever create a question or an answer.',
            focus: ['post'],
          },
          {
            title: 'A question is a post',
            caption: '`Question` inherits everything from `Post` and adds a title, tags, its answers, the accepted answer and the close votes collected so far.',
            show: ['question', 'q-post'],
            focus: ['question', 'post'],
            activeEdges: ['q-post'],
          },
          {
            title: 'So is an answer',
            caption: '`Answer` inherits from `Post` too, and keeps a reference to its question. That’s how the site finds the asker when someone accepts or comments on an answer.',
            show: ['answer', 'a-post'],
            focus: ['answer', 'post'],
            activeEdges: ['a-post'],
          },
          {
            title: 'A question owns its answers',
            caption: 'A new question has no answers, so the count is `0..*`. An answer makes no sense without its question, so the diamond is filled.',
            show: ['q-a'],
            focus: ['question', 'answer'],
            activeEdges: ['q-a'],
          },
          {
            title: 'Comments live under a post',
            caption: 'Any post can collect comments. A comment belongs to one post and is never moved, so this is composition too.',
            show: ['comment', 'post-comment'],
            focus: ['post', 'comment'],
            activeEdges: ['post-comment'],
          },
          {
            title: 'One vote per user',
            caption: '`votes` maps a user ID to that user’s vote. A map can hold only one entry per key, so "one vote per user per post" is built into the data. Changing a vote replaces the entry.',
            show: ['votetype', 'post-vote'],
            focus: ['post', 'votetype'],
            activeEdges: ['post-vote'],
            inspect: [{ label: 'a2.votes after two votes', content: 'u5 (Meera) -> UP\nu3 (Ravi)  -> DOWN\nscore = 1 - 1 = 0', language: 'text' }],
          },
          {
            title: 'Every post has one author',
            caption: 'A user writes any number of posts, and each post has exactly one author. Votes on a post move the author’s reputation.',
            show: ['user', 'post-user'],
            focus: ['post', 'user'],
            activeEdges: ['post-user'],
          },
          {
            title: 'The content side, whole',
            caption: 'Questions and answers share one parent, so votes and comments are written once. The vote map makes a second vote from the same person impossible to store.',
            focus: ['comment', 'post', 'votetype', 'user', 'question', 'answer'],
            activeEdges: ['q-post', 'a-post', 'q-a', 'post-comment', 'post-vote', 'post-user'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now the rules side: the site that every page calls, the permissions, and the reputation numbers.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The site, permissions and reputation rules',
        width: 800,
        height: 510,
        nodes: [sSite, sRules, sPost, sUser, sPermission],
        edges: [
          { id: 'site-user', from: 'site', to: 'user', relation: 'association', toLabel: '*', hidden: true },
          { id: 'site-post', from: 'site', to: 'post', relation: 'association', toLabel: '*', hidden: true },
          { id: 'user-perm', from: 'user', to: 'permission', relation: 'dependency', hidden: true },
          { id: 'site-rules', from: 'site', to: 'rules', relation: 'association', hidden: true },
          { id: 'rules-post', from: 'rules', to: 'post', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'One entry point',
            caption: '`QaSite` has one method per thing a user can do. Each takes the acting user’s ID, so every rule can be checked against that user. `questionsByTag` maps each tag to its questions.',
            focus: ['site'],
          },
          {
            title: 'The site knows its users',
            caption: 'Users are kept in a map by user ID. Every method starts by looking up the user who is acting.',
            show: ['user', 'site-user'],
            focus: ['site', 'user'],
            activeEdges: ['site-user'],
          },
          {
            title: 'And every post',
            caption: '`posts` maps IDs such as `q1` and `a2` to posts. Voting and commenting work on any post, so one map serves both kinds.',
            show: ['post', 'site-post'],
            focus: ['site', 'post'],
            activeEdges: ['site-post'],
          },
          {
            title: 'Permissions come from reputation',
            caption: '`Permission` lists each action with its minimum reputation. `user.can(VOTE_DOWN)` compares the two. The dashed arrow means `User` only uses a permission as a parameter.',
            show: ['permission', 'user-perm'],
            focus: ['user', 'permission'],
            activeEdges: ['user-perm'],
            inspect: [{ label: 'Permission', content: 'VOTE_UP           15\nCOMMENT_ANYWHERE  50\nVOTE_DOWN        125\nVOTE_TO_CLOSE    500', language: 'text' }],
          },
          {
            title: 'The numbers live in one class',
            caption: 'The site asks `ReputationRules` how many points each event is worth. Changing "+10 for an answer" to "+5" is one edit in one class.',
            show: ['rules', 'site-rules'],
            focus: ['site', 'rules'],
            activeEdges: ['site-rules'],
          },
          {
            title: 'Points depend on the kind of post',
            caption: '`forAuthor` takes the post, because an upvote is worth +5 on a question and +10 on an answer. It only reads the post; it keeps nothing.',
            show: ['rules-post'],
            focus: ['rules', 'post'],
            activeEdges: ['rules-post'],
          },
          {
            title: 'The rules side, whole',
            caption: 'The site checks and coordinates. The user knows what it may do, the rules know the numbers, and posts keep their own votes. Each rule has exactly one home.',
            focus: ['site', 'rules', 'post', 'user', 'permission'],
            activeEdges: ['site-user', 'site-post', 'user-perm', 'site-rules', 'rules-post'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Data in the posts, numbers in the rules, trust in the user. The site only puts them together.**',
    },
    { kind: 'heading', text: 'Key flow: a vote' },
    {
      kind: 'text',
      text: 'Back to that evening. Meera has already voted Arjun’s answer `a2` up, so Arjun has 11 reputation. Now Ravi, who hasn’t read it carefully yet, taps the up arrow too.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Ravi votes a2 up',
        width: 800,
        height: 460,
        nodes: [vCode, vSite, vRavi, vA2, vRules, vArjun],
        edges: [
          { id: 'c-s', from: 'code', to: 'site' },
          { id: 's-ravi', from: 'site', to: 'ravi' },
          { id: 's-a2', from: 'site', to: 'a2' },
          { id: 's-rules', from: 'site', to: 'rules' },
          { id: 's-arjun', from: 'site', to: 'arjun' },
        ],
        steps: [
          {
            title: 'Ravi taps the up arrow',
            caption: 'The page calls `site.vote("u3", "a2", UP)`. The site will check, record and then move points, in that order.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'site'], label: 'vote(u3, a2, UP)' }],
          },
          {
            title: 'May Ravi vote up?',
            caption: 'The answer isn’t Ravi’s own, so that check passes. Then the site asks Ravi’s user object whether he may vote up. He has 200, and voting up needs 15.',
            focus: ['site', 'ravi'],
            activeEdges: ['s-ravi'],
            packets: [
              { path: ['site', 'ravi'], label: 'can(VOTE_UP)' },
              { path: ['ravi', 'site'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Has he voted on a2 before?',
            caption: 'The site asks the answer for Ravi’s current vote. There is none, so this is a new vote, not a change.',
            focus: ['site', 'a2'],
            activeEdges: ['s-a2'],
            packets: [
              { path: ['site', 'a2'], label: 'voteOf(u3)' },
              { path: ['a2', 'site'], label: 'none', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The vote is recorded',
            caption: 'The answer puts Ravi’s vote in its map. The score is now 2.',
            focus: ['site', 'a2'],
            activeEdges: ['s-a2'],
            packets: [{ path: ['site', 'a2'], label: 'recordVote(UP)', tone: 'data' }],
            inspect: [{ label: 'a2.votes', content: 'u5 (Meera) -> UP\nu3 (Ravi)  -> UP\nscore = 2', language: 'text' }],
          },
          {
            title: 'What is it worth?',
            caption: 'The site asks the rules. An upvote on an answer gives the author 10 points and costs the voter nothing.',
            focus: ['site', 'rules'],
            activeEdges: ['s-rules'],
            packets: [
              { path: ['site', 'rules'], label: 'forAuthor(a2, UP)' },
              { path: ['rules', 'site'], label: '10', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'ReputationRules', content: 'forAuthor(answer, UP) = +10\nforVoter(UP)          =   0', language: 'text' }],
          },
          {
            title: 'Arjun gains 10',
            caption: 'The site adds the points to the author of the post. Arjun goes from 11 to 21.',
            focus: ['site', 'arjun'],
            activeEdges: ['s-arjun'],
            nodeState: { arjun: { tone: 'ok', badge: 'rep 21' } },
            packets: [{ path: ['site', 'arjun'], label: 'reputation +10' }],
          },
          {
            title: 'The arrow turns orange',
            caption: 'The site returns `true`: something changed. The page highlights Ravi’s arrow and shows the new score, 2.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            nodeState: { arjun: { tone: 'ok', badge: 'rep 21' } },
            packets: [{ path: ['site', 'code'], label: 'true', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Then Ravi reads `a2` properly. `Hashtable` won’t help Kabir at all. He taps the up arrow again by mistake, then taps the down arrow. A change of vote has to undo the old vote’s points before it adds the new ones, or Arjun keeps points he no longer deserves.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Ravi changes his vote on a2',
        width: 800,
        height: 460,
        nodes: [vCode, vSite, vRavi, vA2, vRules, vArjun],
        edges: [
          { id: 'c-s', from: 'code', to: 'site' },
          { id: 's-ravi', from: 'site', to: 'ravi' },
          { id: 's-a2', from: 'site', to: 'a2' },
          { id: 's-rules', from: 'site', to: 'rules' },
          { id: 's-arjun', from: 'site', to: 'arjun' },
        ],
        steps: [
          {
            title: 'The same vote again',
            caption: 'Ravi taps up a second time. The page calls `vote("u3", "a2", UP)` again, and the permission checks pass as before.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'site'], label: 'vote(u3, a2, UP)' }],
          },
          {
            title: 'He already voted up',
            caption: 'The answer says Ravi’s vote is already UP. Same direction, so there is nothing to do.',
            focus: ['site', 'a2'],
            activeEdges: ['s-a2'],
            packets: [
              { path: ['site', 'a2'], label: 'voteOf(u3)' },
              { path: ['a2', 'site'], label: 'UP', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Nothing changes',
            caption: 'The site returns `false`. No points move. A repeated tap is harmless, which matters on a slow phone where people tap twice.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            nodeState: { arjun: { badge: 'rep 21' } },
            packets: [{ path: ['site', 'code'], label: 'false', tone: 'response' }],
          },
          {
            title: 'Now the down arrow',
            caption: 'Ravi taps down. The page calls `vote("u3", "a2", DOWN)`.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'site'], label: 'vote(u3, a2, DOWN)' }],
          },
          {
            title: 'May Ravi vote down?',
            caption: 'Voting down needs 125 reputation. Ravi has 200, so yes.',
            focus: ['site', 'ravi'],
            activeEdges: ['s-ravi'],
            packets: [
              { path: ['site', 'ravi'], label: 'can(VOTE_DOWN)' },
              { path: ['ravi', 'site'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'This is a change',
            caption: 'Ravi’s current vote is UP, and he wants DOWN. Before adding anything, the site must take back what the UP vote gave.',
            focus: ['site', 'a2'],
            activeEdges: ['s-a2'],
            packets: [
              { path: ['site', 'a2'], label: 'voteOf(u3)' },
              { path: ['a2', 'site'], label: 'UP', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Undo the upvote',
            caption: 'The rules say an UP on an answer gave +10, so the site applies −10. Arjun drops from 21 back to 11.',
            focus: ['site', 'arjun'],
            activeEdges: ['s-arjun'],
            nodeState: { arjun: { tone: 'warn', badge: 'rep 11' } },
            packets: [{ path: ['site', 'arjun'], label: 'reputation -10' }],
          },
          {
            title: 'Replace the vote',
            caption: 'The answer’s map now holds DOWN for Ravi. Still one entry for him, and the score drops from 2 to 0.',
            focus: ['site', 'a2'],
            activeEdges: ['s-a2'],
            nodeState: { arjun: { tone: 'warn', badge: 'rep 11' } },
            packets: [{ path: ['site', 'a2'], label: 'recordVote(DOWN)', tone: 'data' }],
            inspect: [{ label: 'a2.votes', content: 'u5 (Meera) -> UP\nu3 (Ravi)  -> DOWN\nscore = 0', language: 'text' }],
          },
          {
            title: 'What does a downvote cost?',
            caption: 'The site asks the rules about the new vote: −2 for the author and −1 for the voter.',
            focus: ['site', 'rules'],
            activeEdges: ['s-rules'],
            packets: [
              { path: ['site', 'rules'], label: 'forAuthor(DOWN)' },
              { path: ['rules', 'site'], label: '-2', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'ReputationRules', content: 'forAuthor(answer, DOWN) = -2\nforVoter(DOWN)          = -1', language: 'text' }],
          },
          {
            title: 'Arjun loses 2',
            caption: 'Arjun goes from 11 to 9.',
            focus: ['site', 'arjun'],
            activeEdges: ['s-arjun'],
            nodeState: { arjun: { tone: 'warn', badge: 'rep 9' } },
            packets: [{ path: ['site', 'arjun'], label: 'reputation -2' }],
          },
          {
            title: 'Ravi pays 1',
            caption: 'The downvote costs Ravi one point: 200 becomes 199.',
            focus: ['site', 'ravi'],
            activeEdges: ['s-ravi'],
            nodeState: { arjun: { tone: 'warn', badge: 'rep 9' }, ravi: { badge: 'rep 199' } },
            packets: [{ path: ['site', 'ravi'], label: 'reputation -1' }],
          },
          {
            title: 'Done',
            caption: 'The site returns `true`. Arjun’s 9 is exactly what one upvote and one downvote should leave him: 1 + 10 − 2. Undo the old vote first, then apply the new one.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            nodeState: { arjun: { tone: 'warn', badge: 'rep 9' }, ravi: { badge: 'rep 199' } },
            packets: [{ path: ['site', 'code'], label: 'true', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A changed vote is two steps: take back the old vote’s points, then give the new vote’s points.**',
    },
    { kind: 'heading', text: 'Key flow: permissions say no' },
    {
      kind: 'text',
      text: 'Arjun, now at 9 reputation, wants to vote Priya’s answer `a1` down and leave a comment under it. Kabir, at 6, wants to thank Priya and vote up his own question. Watch which checks each request meets, and notice that every refusal happens before anything changes.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Four requests, three refusals',
        width: 800,
        height: 450,
        nodes: [pCode, vSite, pArjun, pKabir, pA1],
        edges: [
          { id: 'c-s', from: 'code', to: 'site' },
          { id: 's-arjun', from: 'site', to: 'arjun' },
          { id: 's-kabir', from: 'site', to: 'kabir' },
          { id: 's-a1', from: 'site', to: 'a1' },
        ],
        steps: [
          {
            title: 'Arjun taps down on a1',
            caption: 'The page calls `vote("u4", "a1", DOWN)`. The answer isn’t Arjun’s, so the own-post check passes.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'site'], label: 'vote(u4, a1, DOWN)' }],
          },
          {
            title: 'Not enough reputation',
            caption: 'Voting down needs 125. Arjun has 9.',
            focus: ['site', 'arjun'],
            activeEdges: ['s-arjun'],
            nodeState: { arjun: { tone: 'warn', badge: 'rep 9' } },
            packets: [
              { path: ['site', 'arjun'], label: 'can(VOTE_DOWN)' },
              { path: ['arjun', 'site'], label: 'false', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Refused, nothing touched',
            caption: 'The site throws before it reads or writes any vote. The page shows the reason, so Arjun knows what he needs.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            packets: [{ path: ['site', 'code'], label: 'needs 125', tone: 'error' }],
            inspect: [{ label: 'Message', content: 'Arjun needs 125 reputation to vote down (has 9)', language: 'text' }],
          },
          {
            title: 'Arjun tries a comment',
            caption: 'The page calls `comment("u4", "a1", ...)`.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'site'], label: 'comment(u4, a1)' }],
          },
          {
            title: 'Whose thread is it?',
            caption: '`a1` was written by Priya, and its question by Kabir. Neither is Arjun, so he needs the permission to comment anywhere: 50.',
            focus: ['site', 'arjun'],
            activeEdges: ['s-arjun'],
            packets: [
              { path: ['site', 'arjun'], label: 'can(COMMENT_...)' },
              { path: ['arjun', 'site'], label: 'false', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Comment rule', content: 'a1 author:          Priya   (not Arjun)\nquestion q1 author: Kabir   (not Arjun)\n-> needs COMMENT_ANYWHERE (50), has 9', language: 'text' }],
          },
          {
            title: 'Refused',
            caption: 'No comment is added. A new account can’t yet write under other people’s posts, which keeps a lot of spam off the page.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            packets: [{ path: ['site', 'code'], label: 'needs 50', tone: 'error' }],
          },
          {
            title: 'Kabir thanks Priya',
            caption: 'The page calls `comment("u1", "a1", "Thanks, that fixed it.")`. Kabir has only 6 reputation.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'site'], label: 'comment(u1, a1)' }],
          },
          {
            title: 'His own thread',
            caption: '`a1` answers `q1`, and Kabir asked `q1`. People can always talk under answers to their own question, so the site never asks about his reputation.',
            focus: ['site', 'kabir'],
            activeEdges: ['s-kabir'],
            inspect: [{ label: 'Comment rule', content: 'a1 author:          Priya\nquestion q1 author: Kabir   (the commenter)\n-> allowed, no reputation needed', language: 'text' }],
          },
          {
            title: 'The comment is added',
            caption: 'The site adds a `Comment` to the answer.',
            focus: ['site', 'a1'],
            activeEdges: ['s-a1'],
            packets: [{ path: ['site', 'a1'], label: 'addComment(...)', tone: 'data' }],
            inspect: [{ label: 'a1.comments', content: 'Kabir: Thanks, that fixed it.', language: 'text' }],
          },
          {
            title: 'Shown on the page',
            caption: 'The call returns normally and the page shows the comment under Priya’s answer.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            packets: [{ path: ['site', 'code'], label: 'done', tone: 'response' }],
          },
          {
            title: 'Kabir votes up his own question',
            caption: 'The site refuses at the very first check: you can’t vote on your own post, whatever your reputation. Three refusals, and not one left a half-made change.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            packets: [
              { path: ['code', 'site'], label: 'vote(u1, q1, UP)' },
              { path: ['site', 'code'], label: 'own post', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Message', content: 'Kabir cannot vote on their own post', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Check who is asking and what they may do first. Only then touch the data.**',
    },
    { kind: 'heading', text: 'Key flow: accepting an answer and closing a question' },
    {
      kind: 'text',
      text: 'Kabir tries Priya’s fix and it works, so he accepts her answer. Meanwhile Arjun has posted a second question, "Best laptop under ₹60,000?". It asks for shopping advice, not help with code, and Meera and Imran have already voted to close it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Kabir accepts a1; q2 is closed',
        width: 800,
        height: 430,
        nodes: [pCode, vSite, aQ1, aPriya, aKabir, aQ2],
        edges: [
          { id: 'c-s', from: 'code', to: 'site' },
          { id: 's-q1', from: 'site', to: 'q1' },
          { id: 's-priya', from: 'site', to: 'priya' },
          { id: 's-kabir', from: 'site', to: 'kabir' },
          { id: 's-q2', from: 'site', to: 'q2' },
        ],
        steps: [
          {
            title: 'Kabir accepts a1',
            caption: 'The page calls `accept("u1", "a1")`. The site finds the answer and its question, `q1`.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            packets: [{ path: ['code', 'site'], label: 'accept(u1, a1)' }],
          },
          {
            title: 'Is he the asker? Is anything accepted?',
            caption: 'Kabir asked `q1`, so he may accept. Then the site asks the question which answer it has accepted so far: none.',
            focus: ['site', 'q1'],
            activeEdges: ['s-q1'],
            packets: [
              { path: ['site', 'q1'], label: 'getAccepted()' },
              { path: ['q1', 'site'], label: 'none', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The question records it',
            caption: 'The question stores `a1` as its accepted answer. Had another answer been accepted, the site would first take back that answer’s +15 and the asker’s +2.',
            focus: ['site', 'q1'],
            activeEdges: ['s-q1'],
            nodeState: { q1: { tone: 'ok', badge: 'accepted a1' } },
            packets: [{ path: ['site', 'q1'], label: 'accept(a1)', tone: 'data' }],
          },
          {
            title: 'Priya gains 15',
            caption: 'The answer’s author gets 15 points: 2,410 becomes 2,425.',
            focus: ['site', 'priya'],
            activeEdges: ['s-priya'],
            nodeState: { q1: { tone: 'ok', badge: 'accepted a1' }, priya: { tone: 'ok', badge: 'rep 2425' } },
            packets: [{ path: ['site', 'priya'], label: 'reputation +15' }],
          },
          {
            title: 'Kabir gains 2',
            caption: 'The asker gets 2 points for closing the loop: 6 becomes 8. Had Kabir accepted his own answer, neither step would give points.',
            focus: ['site', 'kabir'],
            activeEdges: ['s-kabir'],
            nodeState: { q1: { tone: 'ok', badge: 'accepted a1' }, kabir: { tone: 'ok', badge: 'rep 8' } },
            packets: [{ path: ['site', 'kabir'], label: 'reputation +2' }],
          },
          {
            title: 'A green tick on a1',
            caption: 'The call returns and the page shows `a1` as the accepted answer.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            nodeState: { q1: { tone: 'ok', badge: 'accepted a1' } },
            packets: [{ path: ['site', 'code'], label: 'done', tone: 'response' }],
          },
          {
            title: 'q2 has two close votes',
            caption: 'Meera and Imran, both above 500, have voted to close Arjun’s laptop question. Ravi tried too and was refused: he has 199.',
            focus: ['q2'],
            nodeState: { q2: { tone: 'warn', badge: '2 of 3' } },
            inspect: [{ label: 'q2', content: 'closeVotes = [u5 (Meera), u6 (Imran)]\nclosed     = false', language: 'text' }],
          },
          {
            title: 'Priya votes to close',
            caption: 'The page calls `voteToClose("u2", "q2")`.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            nodeState: { q2: { tone: 'warn', badge: '2 of 3' } },
            packets: [{ path: ['code', 'site'], label: 'voteToClose(q2)' }],
          },
          {
            title: 'May she?',
            caption: 'Voting to close needs 500. Priya has 2,425.',
            focus: ['site', 'priya'],
            activeEdges: ['s-priya'],
            nodeState: { q2: { tone: 'warn', badge: '2 of 3' } },
            packets: [
              { path: ['site', 'priya'], label: 'can(VOTE_TO_CLOSE)' },
              { path: ['priya', 'site'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The third vote closes it',
            caption: 'The question adds Priya’s vote. A set can’t hold her ID twice, so one person can’t vote three times. That’s 3 of 3, so the question marks itself closed.',
            focus: ['site', 'q2'],
            activeEdges: ['s-q2'],
            nodeState: { q2: { tone: 'error', badge: 'closed' } },
            packets: [
              { path: ['site', 'q2'], label: 'addCloseVote(u2)' },
              { path: ['q2', 'site'], label: '3', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'q2', content: 'closeVotes = [u5, u6, u2]\nclosed     = true', language: 'text' }],
          },
          {
            title: 'Priya sees the result',
            caption: 'The site returns the count, and the page shows the question as closed.',
            focus: ['code', 'site'],
            activeEdges: ['c-s'],
            nodeState: { q2: { tone: 'error', badge: 'closed' } },
            packets: [{ path: ['site', 'code'], label: '3', tone: 'response' }],
          },
          {
            title: 'No new answers',
            caption: 'Ravi tries to answer `q2` anyway. The site sees the question is closed and refuses. Closing doesn’t delete anything; it only stops the thread from growing.',
            focus: ['code', 'site', 'q2'],
            activeEdges: ['c-s'],
            nodeState: { q2: { tone: 'error', badge: 'closed' } },
            packets: [
              { path: ['code', 'site'], label: 'answer(u3, q2)' },
              { path: ['site', 'code'], label: 'closed', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Message', content: '"Best laptop under ₹60,000?" is closed', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Kabir accepts `a2` by mistake and then switches to `a1`. What must happen to reputation?',
      answer: 'Exactly what happens with a changed vote. The site first takes back what accepting `a2` gave: −15 for Arjun and −2 for Kabir. Then it gives the new points: +15 for Priya and +2 for Kabir. Kabir ends with the same +2 he would have had, and Arjun keeps nothing from the mistake. The code does this in `accept`, using the previous accepted answer that the question reports.',
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'We build it smallest piece first: permissions, users, votes and comments, then the posts, the rules and the site. Reputation is a plain `int`: it’s a count of points, not money.\n\nFirst, the permissions. Each one carries its minimum reputation and a few words for the error message. In Java an enum constant can hold fields like that. TypeScript unions can’t, so the TypeScript tab looks the values up in a small function.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Permission.java',
      caption: 'Actions that need reputation, and how much.',
      code: `public enum Permission {
    VOTE_UP(15, "vote up"),
    COMMENT_ANYWHERE(50, "comment on others' posts"),
    VOTE_DOWN(125, "vote down"),
    VOTE_TO_CLOSE(500, "vote to close");

    private final int minReputation;
    private final String action;

    Permission(int minReputation, String action) {
        this.minReputation = minReputation;
        this.action = action;
    }

    public int getMinReputation() {
        return minReputation;
    }

    public String getAction() {
        return action;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'permission.ts',
          code: `type Permission = 'VOTE_UP' | 'COMMENT_ANYWHERE' | 'VOTE_DOWN' | 'VOTE_TO_CLOSE';

/** The reputation a permission needs, and what it lets you do. */
function permissionRule(permission: Permission): { minReputation: number; action: string } {
  switch (permission) {
    case 'VOTE_UP':
      return { minReputation: 15, action: 'vote up' };
    case 'COMMENT_ANYWHERE':
      return { minReputation: 50, action: "comment on others' posts" };
    case 'VOTE_DOWN':
      return { minReputation: 125, action: 'vote down' };
    case 'VOTE_TO_CLOSE':
      return { minReputation: 500, action: 'vote to close' };
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A user knows its own reputation, so it answers "may I?" itself. `changeReputation` is the only way the number moves, and it never lets it drop below 1. The constructor takes a starting reputation so the demo can begin with members who have been around for years.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'User.java',
      caption: 'A user, their reputation and what it allows.',
      code: `public class User {
    private final String id;
    private final String name;
    private int reputation;

    public User(String id, String name, int reputation) {
        if (reputation < 1) {
            throw new IllegalArgumentException("Reputation starts at 1 or more: " + reputation);
        }
        this.id = id;
        this.name = name;
        this.reputation = reputation;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public int getReputation() {
        return reputation;
    }

    public boolean can(Permission permission) {
        return reputation >= permission.getMinReputation();
    }

    public void changeReputation(int delta) {
        reputation = Math.max(1, reputation + delta);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'user.ts',
          code: `class User {
  private readonly id: string;
  private readonly name: string;
  private reputation: number;

  constructor(id: string, name: string, reputation: number) {
    if (!Number.isInteger(reputation) || reputation < 1) {
      throw new RangeError(\`Reputation starts at 1 or more: \${reputation}\`);
    }
    this.id = id;
    this.name = name;
    this.reputation = reputation;
  }

  getId(): string {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  getReputation(): number {
    return this.reputation;
  }

  can(permission: Permission): boolean {
    return this.reputation >= permissionRule(permission).minReputation;
  }

  changeReputation(delta: number): void {
    this.reputation = Math.max(1, this.reputation + delta);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Two tiny types next. `VoteType` has two values. A `Comment` never changes after it’s written, so in Java it’s a **record**: a class whose fields are fixed at creation, with accessors named after them (`comment.text()`). The TypeScript version uses `readonly` fields.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'VoteType.java',
      caption: 'Up or down.',
      code: `public enum VoteType {
    UP,
    DOWN
}`,
      alternatives: [{ language: 'ts', filename: 'voteType.ts', code: `type VoteType = 'UP' | 'DOWN';` }],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Comment.java',
      caption: 'A note under a post.',
      code: `public record Comment(User author, String text) {
    public Comment {
        if (text.isBlank()) {
            throw new IllegalArgumentException("A comment needs some text");
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'comment.ts',
          code: `class Comment {
  readonly author: User;
  readonly text: string;

  constructor(author: User, text: string) {
    if (text.trim() === '') {
      throw new RangeError('A comment needs some text');
    }
    this.author = author;
    this.text = text;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Post` holds everything questions and answers share. The heart of it is the `votes` map, keyed by user ID. `put` replaces an existing entry, so a user can never have two votes on one post. Notice what `Post` doesn’t do: it doesn’t touch reputation. A post keeps its own data; moving points between users is the site’s job.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Post.java',
      caption: 'What every question and answer has.',
      code: `import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public abstract class Post {
    private final String id;
    private final User author;
    private final String body;
    // One entry per user: user ID -> that user's vote.
    private final Map<String, VoteType> votes = new LinkedHashMap<>();
    private final List<Comment> comments = new ArrayList<>();

    protected Post(String id, User author, String body) {
        this.id = id;
        this.author = author;
        this.body = body;
    }

    public String getId() {
        return id;
    }

    public User getAuthor() {
        return author;
    }

    public String getBody() {
        return body;
    }

    public Optional<VoteType> voteOf(String userId) {
        return Optional.ofNullable(votes.get(userId));
    }

    /** Stores this user's vote, replacing any earlier vote of theirs. */
    public void recordVote(String userId, VoteType type) {
        votes.put(userId, type);
    }

    public int score() {
        int score = 0;
        for (VoteType vote : votes.values()) {
            score += vote == VoteType.UP ? 1 : -1;
        }
        return score;
    }

    public void addComment(Comment comment) {
        comments.add(comment);
    }

    public List<Comment> getComments() {
        return List.copyOf(comments);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'post.ts',
          code: `abstract class Post {
  private readonly id: string;
  private readonly author: User;
  private readonly body: string;
  // One entry per user: user ID -> that user's vote.
  private readonly votes = new Map<string, VoteType>();
  private readonly comments: Comment[] = [];

  protected constructor(id: string, author: User, body: string) {
    this.id = id;
    this.author = author;
    this.body = body;
  }

  getId(): string {
    return this.id;
  }

  getAuthor(): User {
    return this.author;
  }

  getBody(): string {
    return this.body;
  }

  voteOf(userId: string): VoteType | null {
    return this.votes.get(userId) ?? null;
  }

  /** Stores this user's vote, replacing any earlier vote of theirs. */
  recordVote(userId: string, type: VoteType): void {
    this.votes.set(userId, type);
  }

  score(): number {
    let score = 0;
    for (const vote of this.votes.values()) {
      score += vote === 'UP' ? 1 : -1;
    }
    return score;
  }

  addComment(comment: Comment): void {
    this.comments.push(comment);
  }

  getComments(): readonly Comment[] {
    return [...this.comments];
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A question adds a title, tags, its answers, the accepted answer and the close votes. Two rules live here because the question owns the data they need. A closed question refuses new answers. And close votes go into a `Set`, so a second close vote from the same person is refused instead of counted.\n\nThe tags arrive already cleaned by the site (lowercase, no repeats), and the question checks there are one to five of them.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Question.java',
      caption: 'A question, its answers and its close votes.',
      code: `import java.util.LinkedHashSet;
import java.util.Set;

public class Question extends Post {
    public static final int CLOSE_VOTES_NEEDED = 3;

    private final String title;
    private final List<String> tags;
    private final List<Answer> answers = new ArrayList<>();
    private final Set<String> closeVotes = new LinkedHashSet<>();
    private Answer accepted; // null until the asker accepts one
    private boolean closed;

    public Question(String id, User author, String title, String body, List<String> tags) {
        super(id, author, body);
        if (tags.isEmpty() || tags.size() > 5) {
            throw new IllegalArgumentException("A question needs 1 to 5 tags, not " + tags.size());
        }
        this.title = title;
        this.tags = List.copyOf(tags);
    }

    public String getTitle() {
        return title;
    }

    public List<String> getTags() {
        return tags;
    }

    public List<Answer> getAnswers() {
        return List.copyOf(answers);
    }

    public Optional<Answer> getAccepted() {
        return Optional.ofNullable(accepted);
    }

    public boolean isClosed() {
        return closed;
    }

    public int getCloseVoteCount() {
        return closeVotes.size();
    }

    public void addAnswer(Answer answer) {
        if (closed) {
            throw new IllegalStateException("\\"" + title + "\\" is closed");
        }
        answers.add(answer);
    }

    public void accept(Answer answer) {
        if (!answers.contains(answer)) {
            throw new IllegalArgumentException(answer.getId() + " does not answer " + getId());
        }
        accepted = answer;
    }

    /** Adds one user's close vote and returns how many there are now. */
    public int addCloseVote(String userId) {
        if (closed) {
            throw new IllegalStateException("\\"" + title + "\\" is already closed");
        }
        if (!closeVotes.add(userId)) {
            throw new IllegalStateException(userId + " already voted to close " + getId());
        }
        if (closeVotes.size() >= CLOSE_VOTES_NEEDED) {
            closed = true;
        }
        return closeVotes.size();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'question.ts',
          code: `class Question extends Post {
  static readonly CLOSE_VOTES_NEEDED = 3;

  private readonly title: string;
  private readonly tags: readonly string[];
  private readonly answers: Answer[] = [];
  private readonly closeVotes = new Set<string>();
  private accepted: Answer | null = null;
  private closed = false;

  constructor(id: string, author: User, title: string, body: string, tags: readonly string[]) {
    super(id, author, body);
    if (tags.length === 0 || tags.length > 5) {
      throw new RangeError(\`A question needs 1 to 5 tags, not \${tags.length}\`);
    }
    this.title = title;
    this.tags = [...tags];
  }

  getTitle(): string {
    return this.title;
  }

  getTags(): readonly string[] {
    return this.tags;
  }

  getAnswers(): readonly Answer[] {
    return [...this.answers];
  }

  getAccepted(): Answer | null {
    return this.accepted;
  }

  isClosed(): boolean {
    return this.closed;
  }

  getCloseVoteCount(): number {
    return this.closeVotes.size;
  }

  addAnswer(answer: Answer): void {
    if (this.closed) {
      throw new Error(\`"\${this.title}" is closed\`);
    }
    this.answers.push(answer);
  }

  accept(answer: Answer): void {
    if (!this.answers.includes(answer)) {
      throw new RangeError(\`\${answer.getId()} does not answer \${this.getId()}\`);
    }
    this.accepted = answer;
  }

  /** Adds one user's close vote and returns how many there are now. */
  addCloseVote(userId: string): number {
    if (this.closed) {
      throw new Error(\`"\${this.title}" is already closed\`);
    }
    if (this.closeVotes.has(userId)) {
      throw new Error(\`\${userId} already voted to close \${this.getId()}\`);
    }
    this.closeVotes.add(userId);
    if (this.closeVotes.size >= Question.CLOSE_VOTES_NEEDED) {
      this.closed = true;
    }
    return this.closeVotes.size;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice the third rule in `addCloseVote`: once the third vote lands, the question closes itself. Nobody outside can forget to do it.\n\nAn answer is a post plus one link back to its question.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Answer.java',
      caption: 'An answer to one question.',
      code: `public class Answer extends Post {
    private final Question question;

    public Answer(String id, User author, String body, Question question) {
        super(id, author, body);
        this.question = question;
    }

    public Question getQuestion() {
        return question;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'answer.ts',
          code: `class Answer extends Post {
  private readonly question: Question;

  constructor(id: string, author: User, body: string, question: Question) {
    super(id, author, body);
    this.question = question;
  }

  getQuestion(): Question {
    return this.question;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Every reputation number sits in one class. The site never writes `+10` itself; it asks. If the product team decides an upvoted question should be worth as much as an answer, this is the only file that changes.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ReputationRules.java',
      caption: 'How many points each event is worth.',
      code: `public class ReputationRules {
    /** Points for the post's author when a vote of this kind is added. */
    public int forAuthor(Post post, VoteType vote) {
        if (vote == VoteType.DOWN) {
            return -2;
        }
        return post instanceof Question ? 5 : 10;
    }

    /** Points for the voter: a downvote costs one. */
    public int forVoter(VoteType vote) {
        return vote == VoteType.DOWN ? -1 : 0;
    }

    public int forAcceptedAnswer() {
        return 15;
    }

    public int forAsker() {
        return 2;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'reputationRules.ts',
          code: `class ReputationRules {
  /** Points for the post's author when a vote of this kind is added. */
  forAuthor(post: Post, vote: VoteType): number {
    if (vote === 'DOWN') {
      return -2;
    }
    return post instanceof Question ? 5 : 10;
  }

  /** Points for the voter: a downvote costs one. */
  forVoter(vote: VoteType): number {
    return vote === 'DOWN' ? -1 : 0;
  }

  forAcceptedAnswer(): number {
    return 15;
  }

  forAsker(): number {
    return 2;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Finally the site. Read `vote` next to the two vote diagrams: the calls come in the same order. Four details matter.',
    },
    {
      kind: 'list',
      items: [
        'Every method checks who is acting and what they may do **before** it changes anything, so a refusal leaves no half-made change.',
        '`vote` returns `false` for a repeated vote. For a changed vote, `undo` takes back the old vote’s points by asking the rules for the same numbers and flipping their sign.',
        '`accept` does the same for a switched answer, and `rewardAccept` gives nothing when the asker accepts their own answer.',
        '`ask` cleans the tags (trimmed, lowercase, no repeats) and adds the question to `questionsByTag`. That map is an **index**: extra data kept only to make one lookup fast.',
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'QaSite.java',
      caption: 'The entry point: every action, every check.',
      code: `import java.util.HashMap;
import java.util.Locale;

public class QaSite {
    private final ReputationRules rules;
    private final Map<String, User> users = new HashMap<>();
    private final Map<String, Post> posts = new HashMap<>();
    private final Map<String, List<Question>> questionsByTag = new HashMap<>();
    private int nextQuestion = 1;
    private int nextAnswer = 1;

    public QaSite(ReputationRules rules) {
        this.rules = rules;
    }

    public void addUser(User user) {
        users.put(user.getId(), user);
    }

    public Question ask(String userId, String title, String body, List<String> tags) {
        User author = findUser(userId);
        List<String> clean = tags.stream().map(t -> t.trim().toLowerCase(Locale.ROOT)).distinct().toList();
        Question question = new Question("q" + nextQuestion, author, title, body, clean);
        nextQuestion++;
        posts.put(question.getId(), question);
        for (String tag : clean) {
            questionsByTag.computeIfAbsent(tag, key -> new ArrayList<>()).add(question);
        }
        return question;
    }

    public Answer answer(String userId, String questionId, String body) {
        User author = findUser(userId);
        Question question = findQuestion(questionId);
        Answer answer = new Answer("a" + nextAnswer, author, body, question);
        question.addAnswer(answer); // refuses if the question is closed
        nextAnswer++;
        posts.put(answer.getId(), answer);
        return answer;
    }

    public void comment(String userId, String postId, String text) {
        User user = findUser(userId);
        Post post = findPost(postId);
        if (!isOwnThread(user, post)) {
            require(user, Permission.COMMENT_ANYWHERE);
        }
        post.addComment(new Comment(user, text));
    }

    /** Adds or changes a vote. Returns false if this exact vote was already there. */
    public boolean vote(String userId, String postId, VoteType type) {
        User voter = findUser(userId);
        Post post = findPost(postId);
        if (post.getAuthor() == voter) {
            throw new IllegalStateException(voter.getName() + " cannot vote on their own post");
        }
        require(voter, type == VoteType.UP ? Permission.VOTE_UP : Permission.VOTE_DOWN);
        Optional<VoteType> previous = post.voteOf(userId);
        if (previous.isPresent() && previous.get() == type) {
            return false;
        }
        previous.ifPresent(old -> undo(voter, post, old));
        post.recordVote(userId, type);
        post.getAuthor().changeReputation(rules.forAuthor(post, type));
        voter.changeReputation(rules.forVoter(type));
        return true;
    }

    public void accept(String userId, String answerId) {
        User user = findUser(userId);
        if (!(findPost(answerId) instanceof Answer answer)) {
            throw new IllegalArgumentException(answerId + " is not an answer");
        }
        Question question = answer.getQuestion();
        if (question.getAuthor() != user) {
            throw new IllegalStateException("Only " + question.getAuthor().getName() + " can accept an answer here");
        }
        Optional<Answer> previous = question.getAccepted();
        if (previous.isPresent() && previous.get() == answer) {
            return;
        }
        question.accept(answer);
        previous.ifPresent(old -> rewardAccept(old, user, -1));
        rewardAccept(answer, user, 1);
    }

    /** Adds a close vote and returns how many the question has now. */
    public int voteToClose(String userId, String questionId) {
        User user = findUser(userId);
        Question question = findQuestion(questionId);
        require(user, Permission.VOTE_TO_CLOSE);
        return question.addCloseVote(userId);
    }

    public List<Question> questionsTagged(String tag) {
        return List.copyOf(questionsByTag.getOrDefault(tag.trim().toLowerCase(Locale.ROOT), List.of()));
    }

    private void undo(User voter, Post post, VoteType old) {
        post.getAuthor().changeReputation(-rules.forAuthor(post, old));
        voter.changeReputation(-rules.forVoter(old));
    }

    /** sign is +1 to give the points, -1 to take them back. */
    private void rewardAccept(Answer answer, User asker, int sign) {
        if (answer.getAuthor() == asker) {
            return; // no points for accepting your own answer
        }
        answer.getAuthor().changeReputation(sign * rules.forAcceptedAnswer());
        asker.changeReputation(sign * rules.forAsker());
    }

    /** Your own post, or an answer to your own question. */
    private boolean isOwnThread(User user, Post post) {
        if (post.getAuthor() == user) {
            return true;
        }
        return post instanceof Answer answer && answer.getQuestion().getAuthor() == user;
    }

    private void require(User user, Permission permission) {
        if (!user.can(permission)) {
            throw new IllegalStateException(user.getName() + " needs " + permission.getMinReputation()
                    + " reputation to " + permission.getAction() + " (has " + user.getReputation() + ")");
        }
    }

    private User findUser(String userId) {
        User user = users.get(userId);
        if (user == null) {
            throw new IllegalArgumentException("No user " + userId);
        }
        return user;
    }

    private Post findPost(String postId) {
        Post post = posts.get(postId);
        if (post == null) {
            throw new IllegalArgumentException("No post " + postId);
        }
        return post;
    }

    private Question findQuestion(String questionId) {
        if (findPost(questionId) instanceof Question question) {
            return question;
        }
        throw new IllegalArgumentException(questionId + " is not a question");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'qaSite.ts',
          code: `class QaSite {
  private readonly rules: ReputationRules;
  private readonly users = new Map<string, User>();
  private readonly posts = new Map<string, Post>();
  private readonly questionsByTag = new Map<string, Question[]>();
  private nextQuestion = 1;
  private nextAnswer = 1;

  constructor(rules: ReputationRules) {
    this.rules = rules;
  }

  addUser(user: User): void {
    this.users.set(user.getId(), user);
  }

  ask(userId: string, title: string, body: string, tags: readonly string[]): Question {
    const author = this.findUser(userId);
    const clean = [...new Set(tags.map((t) => t.trim().toLowerCase()))];
    const question = new Question(\`q\${this.nextQuestion}\`, author, title, body, clean);
    this.nextQuestion++;
    this.posts.set(question.getId(), question);
    for (const tag of clean) {
      const list = this.questionsByTag.get(tag) ?? [];
      list.push(question);
      this.questionsByTag.set(tag, list);
    }
    return question;
  }

  answer(userId: string, questionId: string, body: string): Answer {
    const author = this.findUser(userId);
    const question = this.findQuestion(questionId);
    const answer = new Answer(\`a\${this.nextAnswer}\`, author, body, question);
    question.addAnswer(answer); // refuses if the question is closed
    this.nextAnswer++;
    this.posts.set(answer.getId(), answer);
    return answer;
  }

  comment(userId: string, postId: string, text: string): void {
    const user = this.findUser(userId);
    const post = this.findPost(postId);
    if (!this.isOwnThread(user, post)) {
      this.require(user, 'COMMENT_ANYWHERE');
    }
    post.addComment(new Comment(user, text));
  }

  /** Adds or changes a vote. Returns false if this exact vote was already there. */
  vote(userId: string, postId: string, type: VoteType): boolean {
    const voter = this.findUser(userId);
    const post = this.findPost(postId);
    if (post.getAuthor() === voter) {
      throw new Error(\`\${voter.getName()} cannot vote on their own post\`);
    }
    this.require(voter, type === 'UP' ? 'VOTE_UP' : 'VOTE_DOWN');
    const previous = post.voteOf(userId);
    if (previous === type) {
      return false;
    }
    if (previous !== null) {
      this.undo(voter, post, previous);
    }
    post.recordVote(userId, type);
    post.getAuthor().changeReputation(this.rules.forAuthor(post, type));
    voter.changeReputation(this.rules.forVoter(type));
    return true;
  }

  accept(userId: string, answerId: string): void {
    const user = this.findUser(userId);
    const answer = this.findPost(answerId);
    if (!(answer instanceof Answer)) {
      throw new RangeError(\`\${answerId} is not an answer\`);
    }
    const question = answer.getQuestion();
    if (question.getAuthor() !== user) {
      throw new Error(\`Only \${question.getAuthor().getName()} can accept an answer here\`);
    }
    const previous = question.getAccepted();
    if (previous === answer) {
      return;
    }
    question.accept(answer);
    if (previous !== null) {
      this.rewardAccept(previous, user, -1);
    }
    this.rewardAccept(answer, user, 1);
  }

  /** Adds a close vote and returns how many the question has now. */
  voteToClose(userId: string, questionId: string): number {
    const user = this.findUser(userId);
    const question = this.findQuestion(questionId);
    this.require(user, 'VOTE_TO_CLOSE');
    return question.addCloseVote(userId);
  }

  questionsTagged(tag: string): readonly Question[] {
    return [...(this.questionsByTag.get(tag.trim().toLowerCase()) ?? [])];
  }

  private undo(voter: User, post: Post, old: VoteType): void {
    post.getAuthor().changeReputation(-this.rules.forAuthor(post, old));
    voter.changeReputation(-this.rules.forVoter(old));
  }

  /** sign is +1 to give the points, -1 to take them back. */
  private rewardAccept(answer: Answer, asker: User, sign: number): void {
    if (answer.getAuthor() === asker) {
      return; // no points for accepting your own answer
    }
    answer.getAuthor().changeReputation(sign * this.rules.forAcceptedAnswer());
    asker.changeReputation(sign * this.rules.forAsker());
  }

  /** Your own post, or an answer to your own question. */
  private isOwnThread(user: User, post: Post): boolean {
    if (post.getAuthor() === user) {
      return true;
    }
    return post instanceof Answer && post.getQuestion().getAuthor() === user;
  }

  private require(user: User, permission: Permission): void {
    if (!user.can(permission)) {
      const rule = permissionRule(permission);
      throw new Error(
        \`\${user.getName()} needs \${rule.minReputation} reputation to \${rule.action} (has \${user.getReputation()})\`,
      );
    }
  }

  private findUser(userId: string): User {
    const user = this.users.get(userId);
    if (user === undefined) {
      throw new RangeError(\`No user \${userId}\`);
    }
    return user;
  }

  private findPost(postId: string): Post {
    const post = this.posts.get(postId);
    if (post === undefined) {
      throw new RangeError(\`No post \${postId}\`);
    }
    return post;
  }

  private findQuestion(questionId: string): Question {
    const post = this.findPost(questionId);
    if (post instanceof Question) {
      return post;
    }
    throw new RangeError(\`\${questionId} is not a question\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that `QaSite` holds no reputation numbers and no vote storage of its own. It looks things up, checks, and asks other objects to change. **The site coordinates; posts, users and rules each guard their own part.**\n\nNow let’s replay Kabir’s evening. Six users, two questions, two answers. A small `attempt` helper runs one action and prints either "done" or the reason it was refused.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'One evening on the site.',
      code: `public class Main {
    public static void main(String[] args) {
        QaSite site = new QaSite(new ReputationRules());
        User kabir = new User("u1", "Kabir", 1);
        User priya = new User("u2", "Priya", 2400);
        User ravi = new User("u3", "Ravi", 200);
        User arjun = new User("u4", "Arjun", 1);
        User meera = new User("u5", "Meera", 900);
        User imran = new User("u6", "Imran", 650);
        for (User user : List.of(kabir, priya, ravi, arjun, meera, imran)) {
            site.addUser(user);
        }

        Question q1 = site.ask("u1", "Why does my HashMap return null?",
                "I put a customer in, change their phone number, and get() returns null.",
                List.of("Java", "HashMap", "java"));
        System.out.println("Kabir asked " + q1.getId() + " " + q1.getTags());
        Answer a1 = site.answer("u2", "q1", "You changed the key after putting it in, so its hash code changed.");
        Answer a2 = site.answer("u4", "q1", "HashMap is not thread-safe. Use Hashtable.");
        System.out.println("Answers: " + a1.getId() + " by Priya, " + a2.getId() + " by Arjun");

        attempt("Ravi votes q1 up", () -> site.vote("u3", "q1", VoteType.UP));
        attempt("Ravi votes a1 up", () -> site.vote("u3", "a1", VoteType.UP));
        attempt("Meera votes a2 up", () -> site.vote("u5", "a2", VoteType.UP));
        attempt("Ravi votes a2 up", () -> site.vote("u3", "a2", VoteType.UP));
        System.out.println("Ravi votes a2 up again, changed: " + site.vote("u3", "a2", VoteType.UP));
        attempt("Ravi changes a2 to down", () -> site.vote("u3", "a2", VoteType.DOWN));
        printReputation(kabir, priya, arjun, ravi);

        attempt("Arjun votes a1 down", () -> site.vote("u4", "a1", VoteType.DOWN));
        attempt("Arjun comments on a1", () -> site.comment("u4", "a1", "Hashtable is better."));
        attempt("Kabir comments on a1", () -> site.comment("u1", "a1", "Thanks, that fixed it."));
        attempt("Kabir votes q1 up", () -> site.vote("u1", "q1", VoteType.UP));
        attempt("Kabir accepts a1", () -> site.accept("u1", "a1"));
        printReputation(kabir, priya);

        Question q2 = site.ask("u4", "Best laptop under ₹60,000?", "For coding and a little gaming.", List.of("laptops"));
        System.out.println("Arjun asked " + q2.getId() + " " + q2.getTags());
        attempt("Meera votes to close q2", () -> site.voteToClose("u5", "q2"));
        attempt("Imran votes to close q2", () -> site.voteToClose("u6", "q2"));
        attempt("Ravi votes to close q2", () -> site.voteToClose("u3", "q2"));
        attempt("Priya votes to close q2", () -> site.voteToClose("u2", "q2"));
        System.out.println("q2 closed: " + q2.isClosed() + ", close votes: " + q2.getCloseVoteCount());
        attempt("Ravi answers q2", () -> site.answer("u3", "q2", "Any laptop with 16 GB of RAM."));

        for (Question q : site.questionsTagged("JAVA")) {
            System.out.println("Tagged java: " + q.getId() + " \\"" + q.getTitle() + "\\", score " + q.score()
                    + ", accepted " + q.getAccepted().map(Post::getId).orElse("none"));
        }
        System.out.println("a1 score " + a1.score() + ", a2 score " + a2.score()
                + ", comments on a1: " + a1.getComments().size());
        printReputation(kabir, priya, ravi, arjun, meera, imran);
    }

    private static void attempt(String what, Runnable action) {
        try {
            action.run();
            System.out.println(what + ": done");
        } catch (IllegalStateException e) {
            System.out.println(what + ": refused. " + e.getMessage());
        }
    }

    private static void printReputation(User... users) {
        List<String> parts = new ArrayList<>();
        for (User user : users) {
            parts.add(user.getName() + " " + user.getReputation());
        }
        System.out.println("Reputation: " + String.join(", ", parts));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function attempt(what: string, action: () => unknown): void {
  try {
    action();
    console.log(\`\${what}: done\`);
  } catch (e) {
    if (e instanceof Error) console.log(\`\${what}: refused. \${e.message}\`);
  }
}

function printReputation(...users: User[]): void {
  console.log(\`Reputation: \${users.map((u) => \`\${u.getName()} \${u.getReputation()}\`).join(', ')}\`);
}

const site = new QaSite(new ReputationRules());
const kabir = new User('u1', 'Kabir', 1);
const priya = new User('u2', 'Priya', 2400);
const ravi = new User('u3', 'Ravi', 200);
const arjun = new User('u4', 'Arjun', 1);
const meera = new User('u5', 'Meera', 900);
const imran = new User('u6', 'Imran', 650);
for (const user of [kabir, priya, ravi, arjun, meera, imran]) {
  site.addUser(user);
}

const q1 = site.ask(
  'u1',
  'Why does my HashMap return null?',
  'I put a customer in, change their phone number, and get() returns null.',
  ['Java', 'HashMap', 'java'],
);
console.log(\`Kabir asked \${q1.getId()} [\${q1.getTags().join(', ')}]\`);
const a1 = site.answer('u2', 'q1', 'You changed the key after putting it in, so its hash code changed.');
const a2 = site.answer('u4', 'q1', 'HashMap is not thread-safe. Use Hashtable.');
console.log(\`Answers: \${a1.getId()} by Priya, \${a2.getId()} by Arjun\`);

attempt('Ravi votes q1 up', () => site.vote('u3', 'q1', 'UP'));
attempt('Ravi votes a1 up', () => site.vote('u3', 'a1', 'UP'));
attempt('Meera votes a2 up', () => site.vote('u5', 'a2', 'UP'));
attempt('Ravi votes a2 up', () => site.vote('u3', 'a2', 'UP'));
console.log(\`Ravi votes a2 up again, changed: \${site.vote('u3', 'a2', 'UP')}\`);
attempt('Ravi changes a2 to down', () => site.vote('u3', 'a2', 'DOWN'));
printReputation(kabir, priya, arjun, ravi);

attempt('Arjun votes a1 down', () => site.vote('u4', 'a1', 'DOWN'));
attempt('Arjun comments on a1', () => site.comment('u4', 'a1', 'Hashtable is better.'));
attempt('Kabir comments on a1', () => site.comment('u1', 'a1', 'Thanks, that fixed it.'));
attempt('Kabir votes q1 up', () => site.vote('u1', 'q1', 'UP'));
attempt('Kabir accepts a1', () => site.accept('u1', 'a1'));
printReputation(kabir, priya);

const q2 = site.ask('u4', 'Best laptop under ₹60,000?', 'For coding and a little gaming.', ['laptops']);
console.log(\`Arjun asked \${q2.getId()} [\${q2.getTags().join(', ')}]\`);
attempt('Meera votes to close q2', () => site.voteToClose('u5', 'q2'));
attempt('Imran votes to close q2', () => site.voteToClose('u6', 'q2'));
attempt('Ravi votes to close q2', () => site.voteToClose('u3', 'q2'));
attempt('Priya votes to close q2', () => site.voteToClose('u2', 'q2'));
console.log(\`q2 closed: \${q2.isClosed()}, close votes: \${q2.getCloseVoteCount()}\`);
attempt('Ravi answers q2', () => site.answer('u3', 'q2', 'Any laptop with 16 GB of RAM.'));

for (const q of site.questionsTagged('JAVA')) {
  console.log(\`Tagged java: \${q.getId()} "\${q.getTitle()}", score \${q.score()}, accepted \${q.getAccepted()?.getId() ?? 'none'}\`);
}
console.log(\`a1 score \${a1.score()}, a2 score \${a2.score()}, comments on a1: \${a1.getComments().length}\`);
printReputation(kabir, priya, ravi, arjun, meera, imran);`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Output (the same from the Java and TypeScript versions).',
      code: `Kabir asked q1 [java, hashmap]
Answers: a1 by Priya, a2 by Arjun
Ravi votes q1 up: done
Ravi votes a1 up: done
Meera votes a2 up: done
Ravi votes a2 up: done
Ravi votes a2 up again, changed: false
Ravi changes a2 to down: done
Reputation: Kabir 6, Priya 2410, Arjun 9, Ravi 199
Arjun votes a1 down: refused. Arjun needs 125 reputation to vote down (has 9)
Arjun comments on a1: refused. Arjun needs 50 reputation to comment on others' posts (has 9)
Kabir comments on a1: done
Kabir votes q1 up: refused. Kabir cannot vote on their own post
Kabir accepts a1: done
Reputation: Kabir 8, Priya 2425
Arjun asked q2 [laptops]
Meera votes to close q2: done
Imran votes to close q2: done
Ravi votes to close q2: refused. Ravi needs 500 reputation to vote to close (has 199)
Priya votes to close q2: done
q2 closed: true, close votes: 3
Ravi answers q2: refused. "Best laptop under ₹60,000?" is closed
Tagged java: q1 "Why does my HashMap return null?", score 1, accepted a1
a1 score 1, a2 score 0, comments on a1: 1
Reputation: Kabir 8, Priya 2425, Ravi 199, Arjun 9, Meera 900, Imran 650`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Kabir typed "Java" and "java", and the site stored one tag. Follow Arjun: Meera’s and Ravi’s upvotes took him from 1 to 21, and Ravi’s change of mind took him to 9. That’s exactly one upvote and one downvote: 1 + 10 − 2. Ravi’s repeated tap changed nothing.\n\nWith 9 reputation, Arjun could neither vote down nor comment under Priya’s answer. Kabir, with 6, could comment there because it’s his own question. Priya’s accepted answer and Kabir’s +2 match the diagram. The laptop question closed on the third valid vote, and Ravi’s refused vote didn’t count toward it.',
    },
    {
      kind: 'think',
      question: 'Reputation never goes below 1. Arjun is at 1 and gets a downvote, so he stays at 1. Then the voter changes it to an upvote. What goes wrong, and how would you fix it?',
      answer: 'Undoing the downvote adds back 2 points that were never taken, so Arjun ends at 1 + 2 + 10 = 13 instead of 11. Reversing a change only works if the change really happened. One fix is to store a history of reputation events (vote added, vote removed, answer accepted) and compute reputation by adding them up, applying the floor only at the end. Fowler calls the general idea Event Sourcing: keep every change as an event, and rebuild the current state from them. It also lets you recompute everyone’s reputation when the rules change.',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      caption: 'The main decisions, the pattern or principle behind each, and why.',
      columns: ['Decision', 'Pattern or principle', 'Why'],
      rows: [
        ['`Question` and `Answer` share an abstract `Post`', '[Inheritance](lesson:inheritance), [DRY](lesson:dry-kiss-yagni)', 'Votes, comments and scores are written once and work the same on both.'],
        ['Votes stored as a map from user ID to vote', '[Encapsulation](lesson:encapsulation)', 'The data itself makes "one vote per user per post" true. A change is a replace, not a second entry.'],
        ['All points in `ReputationRules`', '[Single responsibility](lesson:single-responsibility)', 'The numbers change often and for business reasons. One class, one reason to change.'],
        ['`User.can(permission)`', 'Information expert ([From requirements to classes](lesson:from-requirements-to-classes))', 'The user holds the reputation, so it answers the question. Thresholds live in the `Permission` enum.'],
        ['Check everything, then change', 'Fail fast ([Error handling](lesson:error-handling))', 'A refused request leaves no half-made vote or half-moved points.'],
        ['A tag index in `QaSite`', 'Index for a frequent lookup', '"Questions tagged java" is one map lookup instead of a scan of every question.'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** One option makes `Vote` a class with a timestamp and stores a list of them. That helps if you need "votes cast today" or a fraud check, but nothing in these requirements reads a vote’s time, so the map wins ([YAGNI](lesson:dry-kiss-yagni)).\n\nAnother puts reputation rules in each post class (`question.upvotePoints()`). It uses polymorphism nicely, but spreads the numbers over several files. Product teams think of the rules as one table, so the code keeps them as one class.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'On a slow connection, Ravi taps the up arrow twice. The two requests can land on two server threads at the same moment. Both run `vote`, and `vote` checks and then acts. That’s the check-then-act race from [Concurrency basics](lesson:concurrency-basics).',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two taps, two threads',
        width: 800,
        height: 440,
        nodes: [dT1, dT2, dA1, dPriya],
        edges: [
          { id: 't1-a1', from: 't1', to: 'a1' },
          { id: 't1-priya', from: 't1', to: 'priya' },
          { id: 't2-a1', from: 't2', to: 'a1' },
          { id: 't2-priya', from: 't2', to: 'priya' },
        ],
        steps: [
          {
            title: 'Ravi taps twice',
            caption: 'Two requests arrive a few milliseconds apart. Each thread runs `site.vote("u3", "a1", UP)`. First, with no lock at all.',
            focus: ['t1', 't2'],
            nodeState: { priya: { badge: 'rep 2400' } },
          },
          {
            title: 'Tap 1 checks',
            caption: 'Thread 1 asks for Ravi’s current vote on `a1`. There is none.',
            focus: ['t1', 'a1'],
            activeEdges: ['t1-a1'],
            packets: [
              { path: ['t1', 'a1'], label: 'voteOf(u3)' },
              { path: ['a1', 't1'], label: 'none', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Tap 2 checks too',
            caption: 'Before thread 1 records anything, thread 2 asks the same question. It also gets "none".',
            focus: ['t2', 'a1'],
            activeEdges: ['t2-a1'],
            packets: [
              { path: ['t2', 'a1'], label: 'voteOf(u3)' },
              { path: ['a1', 't2'], label: 'none', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Both record UP',
            caption: 'Each thread puts UP for `u3`. Say the two puts land one after the other: the second replaces the first, and the score is a correct 1. (Unlocked, even the map itself isn’t safe to share between threads.) So far nothing looks wrong.',
            focus: ['t1', 't2', 'a1'],
            activeEdges: ['t1-a1', 't2-a1'],
            packets: [
              { path: ['t1', 'a1'], label: 'recordVote(UP)', tone: 'data' },
              { path: ['t2', 'a1'], label: 'recordVote(UP)', tone: 'data', delay: 1 },
            ],
            inspect: [{ label: 'a1.votes', content: 'u3 (Ravi) -> UP\nscore = 1', language: 'text' }],
          },
          {
            title: 'Tap 1 adds 10',
            caption: 'Thread 1 gives Priya her 10 points: 2,400 becomes 2,410.',
            focus: ['t1', 'priya'],
            activeEdges: ['t1-priya'],
            nodeState: { priya: { tone: 'ok', badge: 'rep 2410' } },
            packets: [{ path: ['t1', 'priya'], label: 'reputation +10' }],
          },
          {
            title: 'Tap 2 adds 10 again',
            caption: 'Thread 2 also believes it added a new vote, so it adds 10 more. One vote on the page, 20 points in Priya’s account.',
            focus: ['t2', 'priya'],
            activeEdges: ['t2-priya'],
            nodeState: { priya: { tone: 'error', badge: 'rep 2420' } },
            packets: [{ path: ['t2', 'priya'], label: 'reputation +10', tone: 'error' }],
            inspect: [{ label: 'Out of step', content: 'a1 score:        1 vote\npriya.reputation: 2420  (should be 2410)', language: 'text' }],
          },
          {
            title: 'Now with a lock',
            caption: 'Start again, with `vote` marked `synchronized`. Thread 1 gets the lock and runs. Thread 2 must wait at the door of the method.',
            focus: ['t1', 't2'],
            nodeState: { t1: { tone: 'busy', badge: 'has lock' }, t2: { tone: 'warn', badge: 'waiting' }, priya: { badge: 'rep 2400' } },
          },
          {
            title: 'Tap 1 runs to the end',
            caption: 'Thread 1 checks, records UP and adds 10, all before anyone else can look. Then it releases the lock.',
            focus: ['t1', 'a1', 'priya'],
            activeEdges: ['t1-a1', 't1-priya'],
            nodeState: { t2: { tone: 'warn', badge: 'waiting' }, priya: { tone: 'ok', badge: 'rep 2410' } },
            packets: [
              { path: ['t1', 'a1'], label: 'recordVote(UP)', tone: 'data' },
              { path: ['t1', 'priya'], label: 'reputation +10', delay: 1 },
            ],
          },
          {
            title: 'Tap 2 sees the vote',
            caption: 'Thread 2 now gets the lock and asks for Ravi’s vote. It’s already UP, so `vote` returns `false` and no points move.',
            focus: ['t2', 'a1'],
            activeEdges: ['t2-a1'],
            nodeState: { priya: { tone: 'ok', badge: 'rep 2410' } },
            packets: [
              { path: ['t2', 'a1'], label: 'voteOf(u3)' },
              { path: ['a1', 't2'], label: 'UP', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Correct again',
            caption: 'One vote, 10 points. The check and the change must happen as one step, or two taps can both pass the check.',
            focus: ['a1', 'priya'],
            nodeState: { priya: { tone: 'ok', badge: 'rep 2410' } },
            inspect: [{ label: 'In step', content: 'a1 score:        1 vote\npriya.reputation: 2410', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'There’s a quieter race too. `changeReputation` reads the number, adds to it and writes it back. If two people vote on two of Priya’s answers at once, one update can overwrite the other: the read-modify-write race.\n\nThe simplest fix in Java is to mark the public methods of `QaSite` as `synchronized`. Then each request finishes before the next starts, which covers both races. It’s the secretary with a single pen: whoever holds it finishes writing before anyone else can start. One lock for the whole site is fine for a demo or a small forum. A busy site would use finer locks, such as one per post for the votes plus an atomic counter for each user’s reputation, because two posts by the same author still share one reputation. The TypeScript version needs no lock. JavaScript runs your code on one thread, and these methods have no `await`, so each runs to the end before any other request is handled.\n\nA real site keeps votes in a database and runs many servers, so an in-memory lock covers only one of them. The database has to guard the rules instead.',
    },
    {
      kind: 'code',
      language: 'sql',
      caption: 'The same two rules, enforced by the database (PostgreSQL).',
      code: `CREATE TABLE votes (
    post_id  TEXT     NOT NULL,
    user_id  TEXT     NOT NULL,
    vote     SMALLINT NOT NULL CHECK (vote IN (1, -1)),
    PRIMARY KEY (post_id, user_id)  -- one vote per user per post
);

-- In the same transaction as the vote: add points without reading them first.
UPDATE users SET reputation = GREATEST(1, reputation + 10) WHERE id = 'u2';`,
    },
    {
      kind: 'text',
      text: 'The primary key on `(post_id, user_id)` makes a second vote row impossible, the database version of our map. The `UPDATE` adds points in one statement, so two updates can’t overwrite each other.',
    },
    {
      kind: 'list',
      items: [
        '**Voting on your own post:** refused before any other check.',
        '**The same vote twice:** returns `false`; nothing moves.',
        '**Accepting the answer that’s already accepted:** returns at once; no points move twice.',
        '**Accepting your own answer:** allowed, with no points for anyone.',
        '**A second close vote from the same user, or a vote on a closed question:** refused by `Question`.',
        '**Answering a closed question:** refused, and the answer counter doesn’t move, so IDs stay `a1`, `a2`, `a3` with no gaps.',
        '**Six tags, or none:** refused when the question is created.',
        '**Unknown user or post ID:** an `IllegalArgumentException` before anything changes.',
      ],
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'table',
      caption: 'Likely follow-up requirements and where each one plugs in.',
      columns: ['New requirement', 'Change'],
      rows: [
        ['Take a vote back entirely', 'A `retractVote` method on `QaSite`: `undo` the old vote, then remove the entry from the post’s map. `undo` already exists.'],
        ['A daily reputation cap from upvotes', 'Track points earned per user per day; `ReputationRules` returns less once the cap is reached. Best built on the event history from the think block.'],
        ['Email when your question gets an answer', 'The site publishes "answer posted" and a notifier sends the email. See [Observer](lesson:observer) and [Notification system](lesson:project-notification-system).'],
        ['Edits by trusted users', 'A new `Permission` (say `EDIT_ANY_POST`) and a `PostRevision` list on `Post`, so every edit can be shown and rolled back.'],
        ['Data survives a restart', 'Store users and posts behind repository interfaces, with the votes table above. See [Repository](lesson:repository-pattern).'],
      ],
    },
    {
      kind: 'text',
      text: 'Every extension lands in one or two classes. **Each rule has one home: points in the rules, trust in the user, votes in the post, and order in the site.**',
    },
  ],
  takeaways: [
    'Give questions and answers a common abstract `Post`, so votes, comments and scores are written once.',
    'Store votes as a map from user ID to vote: one vote per user per post is then true by construction, and a change is a replace.',
    'A changed vote or a switched accepted answer first undoes the old points, then applies the new ones.',
    'Keep every reputation number in one rules class, and let the user answer "may I?" from its own reputation.',
    'Check identity and permission before touching data, and make check-then-act a single step with a lock or a database constraint.',
  ],
  explainIt:
    'I’d first pin down the reputation rules and permission thresholds, because they drive everything. `Question` and `Answer` extend an abstract `Post` holding the author, comments and a map from user ID to vote, so one vote per user per post is automatic. `User` answers `can(permission)` from its reputation, and all point values live in `ReputationRules`. `QaSite` checks identity and permissions first, then records the vote and moves points. A changed vote undoes the old points before applying the new ones, and switching the accepted answer works the same way. Three close votes from trusted users close a question. For concurrency I’d synchronize the site’s methods, and with several servers use a unique key on (post, user) and atomic reputation updates in the database.',
  references: [
    {
      title: 'Object (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html',
      source: 'Java SE 21 API documentation',
      note: 'The `hashCode` contract behind Kabir’s bug: the value may change if fields used by `equals` change.',
    },
    {
      title: '5.5. Constraints',
      url: 'https://www.postgresql.org/docs/current/ddl-constraints.html',
      source: 'PostgreSQL documentation',
      note: 'Unique constraints over a combination of columns, the database form of one vote per user per post.',
    },
    {
      title: 'Event Sourcing',
      url: 'https://martinfowler.com/eaaDev/EventSourcing.html',
      source: 'Martin Fowler',
      note: 'Keeping every change as an event and rebuilding state from them, the fix for the reputation floor problem.',
    },
  ],
});
