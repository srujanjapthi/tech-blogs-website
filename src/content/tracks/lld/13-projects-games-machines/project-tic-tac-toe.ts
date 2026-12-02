import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const cMark: DiagramNode = {
  id: 'mark',
  label: 'Mark',
  kind: 'class',
  stereotype: 'enum',
  x: 710,
  y: 250,
  members: ['X', 'O'],
  info: '**Mark**: the symbol a player draws in a box. An enum, because there are exactly two and there will never be a third.',
};

const cPlayer: DiagramNode = {
  id: 'player',
  label: 'Player',
  kind: 'class',
  x: 100,
  y: 265,
  hidden: true,
  members: ['- name: String', '- mark: Mark', '---', '+ getName(): String', '+ getMark(): Mark'],
  info: '**Player**: a name and the mark that player draws. It holds nothing about any one game, so Asha could start a new game with someone else.',
};

const cBoard: DiagramNode = {
  id: 'board',
  label: 'Board',
  kind: 'class',
  x: 190,
  y: 440,
  hidden: true,
  members: ['- size: int', '- cells: Mark[][]', '- filled: int', '---', '+ place(row: int, col: int, mark: Mark)', '+ isFull(): boolean', '+ render(): String'],
  info: '**Board**: the N x N grid. It knows which boxes are taken and refuses a move off the grid or onto a taken box. It knows nothing about players or winning.',
};

const cTracker: DiagramNode = {
  id: 'tracker',
  label: 'WinTracker',
  kind: 'class',
  x: 595,
  y: 440,
  hidden: true,
  members: ['- size: int', '- rows: int[]', '- cols: int[]', '- diagonal: int', '- antiDiagonal: int', '---', '+ record(row: int, col: int, mark: Mark): boolean'],
  info: '**WinTracker**: the margin numbers. One counter per row, per column and per diagonal. `record` updates the counters a move touches and says whether that move finished a line.',
};

const cGame: DiagramNode = {
  id: 'game',
  label: 'Game',
  kind: 'class',
  x: 420,
  y: 198,
  hidden: true,
  members: [
    '- board: Board',
    '- tracker: WinTracker',
    '- players: List<Player>',
    '- moves: List<Move>',
    '- current: int',
    '- status: GameStatus',
    '- winner: Player',
    '---',
    '+ play(row: int, col: int): GameStatus',
    '+ getCurrentPlayer(): Player',
    '+ getWinner(): Optional<Player>',
  ],
  info: '**Game**: the only class your code talks to. It knows whose turn it is, asks the board and the tracker to do their parts, and keeps the status.',
};

const cMove: DiagramNode = {
  id: 'move',
  label: 'Move',
  kind: 'class',
  x: 100,
  y: 70,
  hidden: true,
  members: ['- player: Player', '- row: int', '- col: int'],
  info: '**Move**: who played where. The game keeps a list of them, the story of the game so far, which is handy for replays and for undo later.',
};

const cStatus: DiagramNode = {
  id: 'status',
  label: 'GameStatus',
  kind: 'class',
  stereotype: 'enum',
  x: 710,
  y: 75,
  hidden: true,
  members: ['IN_PROGRESS', 'WON', 'DRAW'],
  info: '**GameStatus**: the three ways a game can stand. The winner, when there is one, is kept in a separate field.',
};

/* ---------- Diagrams 2 and 3: objects at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'Main.main',
  kind: 'generic',
  x: 100,
  y: 200,
  w: 140,
  info: 'The code that runs the game. It takes each move from the players and calls `game.play(row, col)`.',
};

const rGame: DiagramNode = {
  id: 'game',
  label: 'game: Game',
  kind: 'object',
  x: 370,
  y: 200,
  w: 150,
  info: 'The game object for Asha (X) and Kabir (O) on a 3 x 3 board. It decides the order of the work for each move.',
};

const rBoard: DiagramNode = {
  id: 'board',
  label: 'board: Board',
  kind: 'object',
  x: 660,
  y: 90,
  w: 170,
  info: 'The board object: a 3 x 3 grid plus a count of filled boxes.',
};

const rTracker: DiagramNode = {
  id: 'tracker',
  label: 'tracker: WinTracker',
  kind: 'object',
  x: 660,
  y: 310,
  w: 200,
  info: 'The tracker object: 3 row counters, 3 column counters and 2 diagonal counters. X adds 1, O subtracts 1.',
};

const runEdges = [
  { id: 'c-g', from: 'code', to: 'game' },
  { id: 'g-b', from: 'game', to: 'board' },
  { id: 'g-t', from: 'game', to: 'tracker' },
];

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s a free period, and the teacher hasn’t turned up. Asha flips to the back page of her maths notebook and draws two lines down and two across. She puts an X in the middle box and slides the notebook to Kabir. He thinks for a second and draws an O in a corner. A few moves later, Asha strikes a line through three X marks and grins.\n\nYou’ve played this game a hundred times, so you already know every rule. That’s what makes it the perfect first project: all your attention can go to the design.\n\nAnd there’s more design in that notebook than it seems. Kabir checks that a box is empty before he draws in it. Both of them know whose turn it is without saying so. After every mark, their eyes sweep the grid: is that three in a row? In code, each of these quiet habits becomes a job, and each job needs a home.\n\nWe’ll find those homes with the six steps from [A Method for Any Design Problem](lesson:approach-to-lld-problems), one at a time. On the way you’ll pick up a neat trick: spotting a win without looking at the board.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Cell', meaning: 'One box of the grid, named by its row and column. Counting starts at 0, so the middle box of a 3 x 3 grid is (1, 1).' },
        { term: 'Line', meaning: 'A full row, a full column, or one of the two diagonals. Fill a line with your mark and you win.' },
        { term: 'Main diagonal', meaning: 'The boxes where the row number equals the column number: (0, 0), (1, 1), (2, 2).' },
        { term: 'Anti-diagonal', meaning: 'The other diagonal, from top right to bottom left. Its row and column always add up to N - 1: (0, 2), (1, 1), (2, 0).' },
        { term: 'O(1)', meaning: 'Constant time: the work stays the same however big the board grows. O(N) means the work grows in step with N.' },
      ],
    },
    { kind: 'heading', text: 'Ask before you build' },
    {
      kind: 'text',
      text: 'Imagine an interviewer says just one line: “Design tic-tac-toe.” The shortness is on purpose. They want to see whether you pin the problem down before you write a class. Even a game this small hides a few choices. Here are the questions worth asking, with the answers we’ll design for.',
    },
    {
      kind: 'table',
      columns: ['Question', 'Answer for this design'],
      rows: [
        ['How big is the board?', 'N x N, chosen when the game starts, with N at least 3. The notebook game is 3 x 3.'],
        ['What counts as a win?', 'A whole row, column or diagonal of one mark: N in a line.'],
        ['How many players?', 'Two, one with X and one with O. Whoever is passed in first moves first.'],
        ['What happens on a bad move?', 'It’s refused with an error and nothing changes. The same player tries again.'],
        ['A computer opponent, a screen, play over the internet?', 'Not now. But the design should leave room for them.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** start a game, play a move, refuse bad moves (off the board, a taken box, or any move after the game is over), spot a win or a draw, report the winner, print the board.',
        '**Out of scope:** a screen, a computer opponent, undo, saving games, and “five in a row” on bigger boards. The last section shows where each would fit.',
      ],
    },
    {
      kind: 'text',
      text: 'That out-of-scope list isn’t laziness. It tells the interviewer you saw those features and chose to park them, and it gives you a ready agenda for the end. **Five minutes of questions saves thirty minutes of building the wrong game.**',
    },
    { kind: 'heading', text: 'Find the pieces, give each a job' },
    {
      kind: 'text',
      text: 'Read the answers again and underline the nouns: game, board, cell, player, mark, move, win, draw. Not every noun deserves a class. A cell is just a row and a column, so two numbers do the job. “Win” and “draw” aren’t things at all. They describe how the game stands, so they become values of a status. [From Requirements to Classes](lesson:from-requirements-to-classes) explains this filtering.\n\nNow give each job a home with one simple rule: the class that holds the data does the job. The board holds the boxes, so the board decides whether a box is free. The notebook already shows the split.',
    },
    {
      kind: 'table',
      columns: ['In the notebook', 'In the code', 'Its one job'],
      rows: [
        ['X and O', '`Mark` (enum)', 'The two symbols.'],
        ['Asha and Kabir', '`Player`', 'A name and a mark. Nothing about any one game.'],
        ['One mark drawn in one box', '`Move`', 'Who played, and which cell.'],
        ['The grid on the back page', '`Board`', 'Holds the cells. Refuses a box that’s taken or off the grid. Knows when it’s full.'],
        ['The quick sweep of the eyes', '`WinTracker`', 'Says whether the latest move finished a line.'],
        ['“Still playing”, “Asha won”, “nobody won”', '`GameStatus` (enum)', '`IN_PROGRESS`, `WON` or `DRAW`.'],
        ['Knowing whose turn it is', '`Game`', 'Turn order, the list of moves, the status and the winner. The only class your code talks to.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'Why isn’t `WinTracker` part of `Board`? The board answers “what is in each box?” The tracker answers “has anyone won?” They change for different reasons. A new board shape changes the board. A new way of winning, such as five in a row, changes the tracker. Keeping them apart follows the [Single Responsibility Principle](lesson:single-responsibility).',
    },
    {
      kind: 'text',
      text: '**Put each job where its data lives, and the classes almost draw themselves.**',
    },
    { kind: 'heading', text: 'Draw the class diagram' },
    {
      kind: 'text',
      text: 'Now we turn that table into a picture, from the smallest pieces up to `Game`. Two kinds of lines matter here. A filled diamond means composition: the game creates its board and tracker, and they live and die with it. A plain arrow means association: one class keeps a reference to another that it didn’t create. [Relationships Between Classes](lesson:class-relationships) covers every line.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Tic-tac-toe: classes and relationships',
        width: 800,
        height: 520,
        nodes: [cMark, cPlayer, cBoard, cTracker, cGame, cMove, cStatus],
        edges: [
          { id: 'game-board', from: 'game', to: 'board', relation: 'composition', hidden: true },
          { id: 'game-tracker', from: 'game', to: 'tracker', relation: 'composition', hidden: true },
          { id: 'game-player', from: 'game', to: 'player', relation: 'association', toLabel: '2', hidden: true },
          { id: 'game-move', from: 'game', to: 'move', relation: 'composition', toLabel: '*', hidden: true },
          { id: 'move-player', from: 'move', to: 'player', relation: 'association', toLabel: '1', hidden: true },
          { id: 'game-status', from: 'game', to: 'status', relation: 'association', toLabel: '1', hidden: true },
        ],
        steps: [
          {
            title: 'Two marks',
            caption: '`Mark` is an enum with two values, `X` and `O`. An enum fits because the set is fixed: no game will ever need a third mark.',
            focus: ['mark'],
          },
          {
            title: 'A player has a mark',
            caption: '`Player` holds a name and one `Mark`, both private and set once in the constructor, with getters to read them. Lines to small enums are often left out, because the field’s type already says which one is meant.',
            show: ['player'],
            focus: ['player', 'mark'],
          },
          {
            title: 'The board holds the cells',
            caption: '`Board` keeps a grid of marks, where an empty box holds `null`, and a count of filled boxes. `place` puts a mark in a box or refuses. `isFull` uses the count, so it never scans the grid.',
            show: ['board'],
            focus: ['board'],
          },
          {
            title: 'The tracker keeps the margin numbers',
            caption: '`WinTracker` keeps one number per row, per column and per diagonal. `record` updates the numbers a move touches and returns `true` if that move finished a line.',
            show: ['tracker'],
            focus: ['tracker'],
          },
          {
            title: 'The game owns both',
            caption: '`Game` creates its board and tracker in its constructor and never hands them out. The filled diamonds at `Game` show this composition.',
            show: ['game', 'game-board', 'game-tracker'],
            focus: ['game', 'board', 'tracker'],
            activeEdges: ['game-board', 'game-tracker'],
          },
          {
            title: 'The game knows two players',
            caption: 'The players are created outside and passed in, so this is an association, not composition. The `2` says a game always has exactly two.',
            show: ['game-player'],
            focus: ['game', 'player'],
            activeEdges: ['game-player'],
          },
          {
            title: 'Every move is recorded',
            caption: 'The game creates a `Move` for each accepted move and keeps the list. Each move points to the player who made it. `*` means any number, from zero up.',
            show: ['move', 'game-move', 'move-player'],
            focus: ['game', 'move', 'player'],
            activeEdges: ['game-move', 'move-player'],
          },
          {
            title: 'The status',
            caption: '`GameStatus` is the last piece. This time we do draw the line, with a `1`, because the status is the answer the game gives your code after every move.',
            show: ['status', 'game-status'],
            focus: ['game', 'status'],
            activeEdges: ['game-status'],
          },
          {
            title: 'The whole game',
            caption: 'All seven pieces. `Game` holds the turn (`current`), the status and the winner. The board only knows boxes, and the tracker only knows margin numbers.',
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Look at the arrows once more. None of them points back at `Game`. **The board and the tracker don’t even know a game exists, so each can be tested on its own.**',
    },
    { kind: 'heading', text: 'The margin trick: spotting a win in O(1)' },
    {
      kind: 'text',
      text: 'After every mark, Asha and Kabir glance over the whole grid. Code can do the same: check every row, every column and both diagonals. On an N x N board that’s N rows, N columns and 2 diagonals, each N cells long, so about 2N² cell reads per move.\n\nA smarter glance notices that only the lines through the new mark can have changed: one row, one column, and at most two diagonals. That’s about 4N reads. Better, but it still grows with the board.',
    },
    {
      kind: 'text',
      text: 'Now picture Kabir doing something odd. Beside each row and under each column, he writes a small number in the margin, and one more for each diagonal. Every X adds 1 to the numbers of the lines it sits on. Every O subtracts 1. To know whether a row is all X, he no longer looks at the row. He looks at its margin number.\n\nWhy does that work? A line has exactly N cells, and each cell adds +1 or -1 once. So a line’s number can reach +N only if all N cells hold X, and -N only if all hold O. A mixed line such as X, O, X adds up to 1, nowhere near 3. Each move updates at most four numbers and compares them with ±N. That’s the same tiny amount of work on a 3 x 3 board and on a 1000 x 1000 one.',
    },
    {
      kind: 'table',
      columns: ['Approach', 'Work per move', 'Extra memory'],
      rows: [
        ['Scan every line on the board', 'O(N²)', 'none'],
        ['Scan only the lines through the last move', 'O(N)', 'none'],
        ['Keep a margin number per line (this design)', 'O(1)', 'O(N): 2N + 2 numbers'],
      ],
    },
    {
      kind: 'think',
      question: 'Why one number per line, instead of separate X and O counts for each line?',
      answer: 'One number already tells both stories. It reaches +N only when every cell is X, and -N only when every cell is O, so one comparison per line answers the question for whoever just moved. Separate counts would also work, but they double the memory and add a second comparison for no gain.',
    },
    {
      kind: 'text',
      text: '**Don’t search for the answer after every move. Keep it up to date as the moves happen.**',
    },
    { kind: 'heading', text: 'Follow one move through the objects' },
    {
      kind: 'text',
      text: 'Let’s watch the classes work together. Asha (X) plays Kabir (O), and Asha goes first. She takes the middle box, just as she did in the notebook. Watch the order of the calls: the game changes nothing until the board has accepted the move.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Asha takes the middle: play(1, 1)',
        width: 800,
        height: 390,
        nodes: [rCode, rGame, rBoard, rTracker],
        edges: runEdges,
        steps: [
          {
            title: 'A new game',
            caption: 'The game has just been created. The board is empty, every margin number is 0, and it’s Asha’s turn.',
            focus: ['game', 'board', 'tracker'],
            inspect: [
              { label: 'game', content: 'current = Asha (X)\nstatus  = IN_PROGRESS\nmoves   = []', language: 'text' },
              { label: 'board', content: '. . .\n. . .\n. . .\nfilled = 0', language: 'text' },
            ],
          },
          {
            title: 'Your code asks for a move',
            caption: 'Your code calls `game.play(1, 1)`. It doesn’t say who is moving: the game keeps track of turns itself, the way both friends simply know.',
            focus: ['code', 'game'],
            activeEdges: ['c-g'],
            packets: [{ path: ['code', 'game'], label: 'play(1, 1)' }],
          },
          {
            title: 'Is the game still on?',
            caption: 'The game first checks its status. It’s `IN_PROGRESS`, so the move may go ahead. The current player is Asha, so the mark is `X`.',
            focus: ['game'],
            nodeState: { game: { tone: 'busy', badge: 'Asha (X)' } },
          },
          {
            title: 'Ask the board to place X',
            caption: 'The game calls `board.place(1, 1, X)`. Only the board knows which boxes are taken, so only the board can decide whether this move is allowed.',
            focus: ['game', 'board'],
            activeEdges: ['g-b'],
            packets: [{ path: ['game', 'board'], label: 'place(1, 1, X)' }],
          },
          {
            title: 'The board accepts',
            caption: 'The box is on the grid and empty, so the board stores `X` and adds 1 to its filled count. Had the box been taken, it would have thrown an exception here, and nothing would have changed.',
            focus: ['game', 'board'],
            activeEdges: ['g-b'],
            nodeState: { board: { tone: 'ok', badge: 'placed' } },
            packets: [{ path: ['board', 'game'], label: 'done', tone: 'response' }],
            inspect: [{ label: 'board', content: '. . .\n. X .\n. . .\nfilled = 1', language: 'text' }],
          },
          {
            title: 'Tell the tracker',
            caption: 'The game adds the move to its history, then calls `tracker.record(1, 1, X)`.',
            focus: ['game', 'tracker'],
            activeEdges: ['g-t'],
            packets: [{ path: ['game', 'tracker'], label: 'record(1, 1, X)' }],
            inspect: [{ label: 'game', content: 'moves = [Asha at (1, 1)]', language: 'text' }],
          },
          {
            title: 'Four margin numbers change',
            caption: 'X counts as +1. The middle box sits on row 1, column 1 and both diagonals, so four numbers go up by one. A line is finished only at +3 (all X) or -3 (all O). None is, so `record` returns `false`.',
            focus: ['game', 'tracker'],
            activeEdges: ['g-t'],
            packets: [{ path: ['tracker', 'game'], label: 'false', tone: 'response' }],
            inspect: [{ label: 'tracker', content: 'rows         = [0, 1, 0]\ncols         = [0, 1, 0]\ndiagonal     = 1\nantiDiagonal = 1', language: 'text' }],
          },
          {
            title: 'Is it a draw?',
            caption: 'No line was finished, so the game asks the board whether it’s full. One box of nine is filled, so the answer is no.',
            focus: ['game', 'board'],
            activeEdges: ['g-b'],
            packets: [
              { path: ['game', 'board'], label: 'isFull()' },
              { path: ['board', 'game'], label: 'false', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Kabir’s turn',
            caption: 'The game passes the turn to the other player. This is the last change the move makes.',
            focus: ['game'],
            nodeState: { game: { badge: 'Kabir (O)' } },
            inspect: [{ label: 'game', content: 'current = Kabir (O)\nstatus  = IN_PROGRESS\nmoves   = [Asha at (1, 1)]', language: 'text' }],
          },
          {
            title: 'The status goes back',
            caption: '`play` returns `IN_PROGRESS`. Your code prints it and waits for Kabir’s move.',
            focus: ['code', 'game'],
            activeEdges: ['c-g'],
            packets: [{ path: ['game', 'code'], label: 'IN_PROGRESS', tone: 'response' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Three moves later, Kabir has taken (2, 2). Asha isn’t looking carefully and asks for the same box. Watch where the refusal happens, and what it leaves behind.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A box that’s already taken: play(2, 2)',
        width: 800,
        height: 390,
        nodes: [rCode, rGame, rBoard, rTracker],
        edges: runEdges.filter((e) => e.id !== 'g-t'),
        steps: [
          {
            title: 'Four moves in',
            caption: 'Asha has X on (1, 1) and (0, 0). Kabir has O on (0, 1) and has just played (2, 2). It’s Asha’s turn.',
            focus: ['game', 'board'],
            inspect: [
              { label: 'board', content: 'X O .\n. X .\n. . O\nfilled = 4', language: 'text' },
              { label: 'game', content: 'current = Asha (X)\nmoves   = 4 moves', language: 'text' },
            ],
          },
          {
            title: 'Asha asks for (2, 2)',
            caption: 'Your code calls `game.play(2, 2)`. The game is in progress and it’s Asha’s turn, so the mark is `X`.',
            focus: ['code', 'game'],
            activeEdges: ['c-g'],
            packets: [{ path: ['code', 'game'], label: 'play(2, 2)' }],
          },
          {
            title: 'Ask the board',
            caption: 'The game calls `board.place(2, 2, X)`. It hasn’t changed anything yet.',
            focus: ['game', 'board'],
            activeEdges: ['g-b'],
            packets: [{ path: ['game', 'board'], label: 'place(2, 2, X)' }],
          },
          {
            title: 'The board refuses',
            caption: 'The box already holds an O, so the board throws `IllegalArgumentException` with "cell (2, 2) is already taken". It stores nothing, and its filled count stays at 4.',
            focus: ['game', 'board'],
            activeEdges: ['g-b'],
            nodeState: { board: { tone: 'error', badge: 'taken' } },
            packets: [{ path: ['board', 'game'], label: 'already taken', tone: 'error' }],
            inspect: [{ label: 'board', content: 'X O .\n. X .\n. . O\nfilled = 4', language: 'text' }],
          },
          {
            title: 'No trace left',
            caption: 'The exception goes straight out of `play`. The history, the tracker and the turn change all come after `place`, so none of them ran. It’s still Asha’s turn, and she simply tries again.',
            focus: ['code', 'game', 'tracker'],
            activeEdges: ['c-g'],
            nodeState: { game: { tone: 'warn', badge: 'still Asha' }, tracker: { badge: 'untouched' } },
            packets: [{ path: ['game', 'code'], label: 'exception', tone: 'error' }],
            inspect: [
              { label: 'game', content: 'current = Asha (X)\nmoves   = 4 moves', language: 'text' },
              { label: 'Console', content: 'Asha (X) tries (2, 2): rejected, cell (2, 2) is already taken', language: 'text' },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now skip ahead. Asha has X on (0, 0), (1, 1) and (0, 2). Kabir has just played (1, 0) and missed the danger. Asha plays (2, 0), which finishes the anti-diagonal. Watch its margin number reach 3, and then watch a move that comes too late get turned away at the door.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The winning move, and a move too late',
        width: 800,
        height: 390,
        nodes: [rCode, rGame, rBoard, rTracker],
        edges: runEdges,
        steps: [
          {
            title: 'Before the move',
            caption: 'The anti-diagonal holds two X marks, so its number is 2. Every other number is between -1 and 1.',
            focus: ['game', 'board', 'tracker'],
            inspect: [
              { label: 'board', content: 'X O X\nO X .\n. . O\nfilled = 6', language: 'text' },
              { label: 'tracker', content: 'rows         = [1, 0, -1]\ncols         = [0, 0, 0]\ndiagonal     = 1\nantiDiagonal = 2', language: 'text' },
            ],
          },
          {
            title: 'Asha plays (2, 0)',
            caption: 'Your code calls `game.play(2, 0)`. It’s Asha’s turn and the game is still in progress.',
            focus: ['code', 'game'],
            activeEdges: ['c-g'],
            packets: [{ path: ['code', 'game'], label: 'play(2, 0)' }],
          },
          {
            title: 'The board takes the X',
            caption: 'The board checks the box, stores the X and counts 7 filled boxes.',
            focus: ['game', 'board'],
            activeEdges: ['g-b'],
            packets: [
              { path: ['game', 'board'], label: 'place(2, 0, X)' },
              { path: ['board', 'game'], label: 'done', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'board', content: 'X O X\nO X .\nX . O\nfilled = 7', language: 'text' }],
          },
          {
            title: 'Record the move',
            caption: 'The game adds the move to its history, then calls `tracker.record(2, 0, X)`.',
            focus: ['game', 'tracker'],
            activeEdges: ['g-t'],
            packets: [{ path: ['game', 'tracker'], label: 'record(2, 0, X)' }],
          },
          {
            title: 'The anti-diagonal reaches 3',
            caption: 'Row 2 goes to 0 and column 0 to 1. The box is on the anti-diagonal, because 2 + 0 = 3 - 1, so that number goes to 3. Three boxes, all X. The tracker returns `true`.',
            focus: ['game', 'tracker'],
            activeEdges: ['g-t'],
            nodeState: { tracker: { tone: 'ok', badge: 'line done' } },
            packets: [{ path: ['tracker', 'game'], label: 'true', tone: 'response' }],
            inspect: [{ label: 'tracker', content: 'rows         = [1, 0, 0]\ncols         = [1, 0, 0]\ndiagonal     = 1\nantiDiagonal = 3   <- equals +3', language: 'text' }],
          },
          {
            title: 'The game ends',
            caption: 'The game sets its status to `WON` and remembers Asha as the winner. It doesn’t pass the turn: nobody moves after a win.',
            focus: ['game'],
            nodeState: { game: { tone: 'ok', badge: 'WON' } },
            inspect: [{ label: 'game', content: 'status = WON\nwinner = Asha (X)', language: 'text' }],
          },
          {
            title: 'WON goes back',
            caption: '`play` returns `WON`. Your code can now call `getWinner()` and announce Asha.',
            focus: ['code', 'game'],
            activeEdges: ['c-g'],
            packets: [{ path: ['game', 'code'], label: 'WON', tone: 'response' }],
          },
          {
            title: 'One more move arrives',
            caption: 'Your code calls `game.play(2, 1)` anyway, perhaps from a second tap. The box is free, but that no longer matters.',
            focus: ['code', 'game'],
            activeEdges: ['c-g'],
            packets: [{ path: ['code', 'game'], label: 'play(2, 1)' }],
          },
          {
            title: 'Turned away at the door',
            caption: 'The status check is the first line of `play`, so the game throws `IllegalStateException` before it touches the board or the tracker. The final position stays exactly as it was.',
            focus: ['code', 'game'],
            activeEdges: ['c-g'],
            nodeState: { game: { tone: 'error', badge: 'game over' } },
            packets: [{ path: ['game', 'code'], label: 'exception', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Asha (X) tries (2, 1): rejected, the game is over', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Check first, change second: a refused move should leave no trace.**',
    },
    { kind: 'heading', text: 'The code, one class at a time' },
    {
      kind: 'text',
      text: 'Each class gets its own block, in the order the compiler needs them, so every type appears before the code that uses it. We start with the smallest piece, `Mark`. In TypeScript, a union of two string literals does the same job as the Java enum.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Mark.java',
      caption: 'The two marks.',
      code: `public enum Mark {
    X, O
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'mark.ts',
          code: `type Mark = 'X' | 'O';`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Player` is a name and a mark, both fixed for life. The constructor refuses a blank name, and `toString` gives the “Asha (X)” text the demo prints.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Player.java',
      caption: 'A player: no game state, just who they are.',
      code: `import java.util.Objects;

public class Player {
    private final String name;
    private final Mark mark;

    public Player(String name, Mark mark) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("a player needs a name");
        }
        this.name = name;
        this.mark = Objects.requireNonNull(mark, "mark");
    }

    public String getName() {
        return name;
    }

    public Mark getMark() {
        return mark;
    }

    @Override
    public String toString() {
        return name + " (" + mark + ")";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'player.ts',
          code: `class Player {
  private readonly name: string;
  private readonly mark: Mark;

  constructor(name: string, mark: Mark) {
    if (name.trim() === '') {
      throw new RangeError('a player needs a name');
    }
    this.name = name;
    this.mark = mark;
  }

  getName(): string {
    return this.name;
  }

  getMark(): Mark {
    return this.mark;
  }

  toString(): string {
    return \`\${this.name} (\${this.mark})\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Move` is one line in the game’s history: who played, and where. It never changes after it’s made.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Move.java',
      caption: 'One accepted move.',
      code: `public class Move {
    private final Player player;
    private final int row;
    private final int col;

    public Move(Player player, int row, int col) {
        this.player = Objects.requireNonNull(player, "player");
        this.row = row;
        this.col = col;
    }

    public Player getPlayer() {
        return player;
    }

    public int getRow() {
        return row;
    }

    public int getCol() {
        return col;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'move.ts',
          code: `class Move {
  private readonly player: Player;
  private readonly row: number;
  private readonly col: number;

  constructor(player: Player, row: number, col: number) {
    this.player = player;
    this.row = row;
    this.col = col;
  }

  getPlayer(): Player {
    return this.player;
  }

  getRow(): number {
    return this.row;
  }

  getCol(): number {
    return this.col;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Board` is the grid on the back page, plus the habit Kabir has without thinking: look before you draw.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Board.java',
      caption: 'The grid, which refuses boxes it can’t accept.',
      code: `public class Board {
    private final int size;
    private final Mark[][] cells;
    private int filled;

    public Board(int size) {
        if (size < 3) {
            throw new IllegalArgumentException("the board needs at least 3 x 3 cells, got " + size);
        }
        this.size = size;
        this.cells = new Mark[size][size];  // every cell starts as null: empty
    }

    public void place(int row, int col, Mark mark) {
        if (row < 0 || row >= size || col < 0 || col >= size) {
            throw new IllegalArgumentException("cell (" + row + ", " + col + ") is off the board");
        }
        if (cells[row][col] != null) {
            throw new IllegalArgumentException("cell (" + row + ", " + col + ") is already taken");
        }
        cells[row][col] = mark;
        filled++;
    }

    public boolean isFull() {
        return filled == size * size;
    }

    public int getSize() {
        return size;
    }

    public String render() {
        StringBuilder text = new StringBuilder();
        for (int row = 0; row < size; row++) {
            for (int col = 0; col < size; col++) {
                text.append(cells[row][col] == null ? "." : cells[row][col].name());
                text.append(col < size - 1 ? " " : "");
            }
            text.append(row < size - 1 ? "\\n" : "");
        }
        return text.toString();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'board.ts',
          code: `class Board {
  private readonly size: number;
  private readonly cells: (Mark | null)[][];
  private filled = 0;

  constructor(size: number) {
    if (!Number.isInteger(size) || size < 3) {
      throw new RangeError(\`the board needs at least 3 x 3 cells, got \${size}\`);
    }
    this.size = size;
    this.cells = Array.from({ length: size }, () => Array<Mark | null>(size).fill(null));
  }

  place(row: number, col: number, mark: Mark): void {
    const inside = Number.isInteger(row) && Number.isInteger(col)
      && row >= 0 && row < this.size && col >= 0 && col < this.size;
    if (!inside) {
      throw new RangeError(\`cell (\${row}, \${col}) is off the board\`);
    }
    if (this.cells[row][col] !== null) {
      throw new RangeError(\`cell (\${row}, \${col}) is already taken\`);
    }
    this.cells[row][col] = mark;
    this.filled++;
  }

  isFull(): boolean {
    return this.filled === this.size * this.size;
  }

  getSize(): number {
    return this.size;
  }

  render(): string {
    return this.cells
      .map((cells) => cells.map((mark) => mark ?? '.').join(' '))
      .join('\\n');
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice the order inside `place`. Both checks run before the cell changes, so a refused move leaves the board exactly as it was. The `filled` count turns `isFull` into one comparison instead of a look at every box. `render` prints `.` for an empty box, which is the grid you’ll see at the end of the demo.\n\nNext comes the margin trick. `WinTracker` only ever sees moves the board has already accepted, so it skips the bounds checks.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'WinTracker.java',
      caption: 'One number per line: X adds 1, O subtracts 1.',
      code: `public class WinTracker {
    private final int size;
    private final int[] rows;
    private final int[] cols;
    private int diagonal;
    private int antiDiagonal;

    public WinTracker(int size) {
        this.size = size;
        this.rows = new int[size];
        this.cols = new int[size];
    }

    /** Records an accepted move. Returns true if it completes a line. */
    public boolean record(int row, int col, Mark mark) {
        int delta = mark == Mark.X ? 1 : -1;
        rows[row] += delta;
        cols[col] += delta;
        if (row == col) {
            diagonal += delta;
        }
        if (row + col == size - 1) {
            antiDiagonal += delta;
        }
        int target = delta * size;
        return rows[row] == target || cols[col] == target
                || diagonal == target || antiDiagonal == target;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'winTracker.ts',
          code: `class WinTracker {
  private readonly size: number;
  private readonly rows: number[];
  private readonly cols: number[];
  private diagonal = 0;
  private antiDiagonal = 0;

  constructor(size: number) {
    this.size = size;
    this.rows = Array<number>(size).fill(0);
    this.cols = Array<number>(size).fill(0);
  }

  /** Records an accepted move. Returns true if it completes a line. */
  record(row: number, col: number, mark: Mark): boolean {
    const delta = mark === 'X' ? 1 : -1;
    this.rows[row] += delta;
    this.cols[col] += delta;
    if (row === col) {
      this.diagonal += delta;
    }
    if (row + col === this.size - 1) {
      this.antiDiagonal += delta;
    }
    const target = delta * this.size;
    return this.rows[row] === target || this.cols[col] === target
      || this.diagonal === target || this.antiDiagonal === target;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Walk through one call. `delta` is +1 for X and -1 for O. A move always touches its row and its column. It touches the main diagonal only when `row == col`, and the anti-diagonal only when `row + col == size - 1`. Then `target` is +N for X or -N for O, and any number that has reached it means a finished line.\n\nThe return line also checks diagonals the move wasn’t on. That’s safe: if a diagonal had already reached this player’s target, the game would have ended on that earlier move.\n\n`GameStatus` names the three ways a game can stand.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'GameStatus.java',
      caption: 'In progress, won or drawn.',
      code: `public enum GameStatus {
    IN_PROGRESS, WON, DRAW
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'gameStatus.ts',
          code: `type GameStatus = 'IN_PROGRESS' | 'WON' | 'DRAW';`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Game` ties everything together. Read `play` from top to bottom and you’ll see the flow from the diagrams: check the status, let the board accept or refuse the move, record it, then choose between a win, a draw and the next turn.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Game.java',
      caption: 'The entry point: turns, status and winner.',
      code: `import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class Game {
    private final Board board;
    private final WinTracker tracker;
    private final List<Player> players;
    private final List<Move> moves = new ArrayList<>();
    private int current;  // index into players: whose turn it is
    private GameStatus status = GameStatus.IN_PROGRESS;
    private Player winner;

    public Game(int size, Player first, Player second) {
        if (first.getMark() == second.getMark()) {
            throw new IllegalArgumentException("the two players need different marks");
        }
        this.board = new Board(size);
        this.tracker = new WinTracker(size);
        this.players = List.of(first, second);
    }

    public GameStatus play(int row, int col) {
        if (status != GameStatus.IN_PROGRESS) {
            throw new IllegalStateException("the game is over");
        }
        Player player = getCurrentPlayer();
        board.place(row, col, player.getMark());  // throws if the cell is not allowed
        moves.add(new Move(player, row, col));
        if (tracker.record(row, col, player.getMark())) {
            status = GameStatus.WON;
            winner = player;
        } else if (board.isFull()) {
            status = GameStatus.DRAW;
        } else {
            current = 1 - current;  // 0 becomes 1, 1 becomes 0
        }
        return status;
    }

    public Player getCurrentPlayer() {
        return players.get(current);
    }

    public GameStatus getStatus() {
        return status;
    }

    public Optional<Player> getWinner() {
        return Optional.ofNullable(winner);
    }

    public List<Move> getMoves() {
        return List.copyOf(moves);
    }

    public String renderBoard() {
        return board.render();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'game.ts',
          code: `class Game {
  private readonly board: Board;
  private readonly tracker: WinTracker;
  private readonly players: readonly Player[];
  private readonly moves: Move[] = [];
  private current = 0; // index into players: whose turn it is
  private status: GameStatus = 'IN_PROGRESS';
  private winner: Player | null = null;

  constructor(size: number, first: Player, second: Player) {
    if (first.getMark() === second.getMark()) {
      throw new RangeError('the two players need different marks');
    }
    this.board = new Board(size);
    this.tracker = new WinTracker(size);
    this.players = [first, second];
  }

  play(row: number, col: number): GameStatus {
    if (this.status !== 'IN_PROGRESS') {
      throw new Error('the game is over');
    }
    const player = this.getCurrentPlayer();
    this.board.place(row, col, player.getMark()); // throws if the cell is not allowed
    this.moves.push(new Move(player, row, col));
    if (this.tracker.record(row, col, player.getMark())) {
      this.status = 'WON';
      this.winner = player;
    } else if (this.board.isFull()) {
      this.status = 'DRAW';
    } else {
      this.current = 1 - this.current; // 0 becomes 1, 1 becomes 0
    }
    return this.status;
  }

  getCurrentPlayer(): Player {
    return this.players[this.current];
  }

  getStatus(): GameStatus {
    return this.status;
  }

  getWinner(): Player | null {
    return this.winner;
  }

  getMoves(): readonly Move[] {
    return [...this.moves];
  }

  renderBoard(): string {
    return this.board.render();
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that `Game` never hands out its board, only a printed copy from `renderBoard`. If it returned the `Board` itself, any caller could call `place` and skip the turn order. That’s [Encapsulation](lesson:encapsulation) at work, and `getMoves` returns a copy for the same reason.\n\nNow the demo: the notebook game from the diagrams, with two refused moves along the way. It prints one line per attempt, then the winner and the final grid.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'A full game, including two moves that are turned away.',
      code: `public class Main {
    public static void main(String[] args) {
        Game game = new Game(3, new Player("Asha", Mark.X), new Player("Kabir", Mark.O));
        int[][] attempts = {{1, 1}, {0, 1}, {0, 0}, {2, 2}, {2, 2}, {0, 2}, {1, 0}, {2, 0}, {2, 1}};

        for (int[] cell : attempts) {
            Player player = game.getCurrentPlayer();
            String where = "(" + cell[0] + ", " + cell[1] + ")";
            try {
                GameStatus status = game.play(cell[0], cell[1]);
                System.out.println(player + " plays " + where + ": " + status);
            } catch (IllegalArgumentException | IllegalStateException e) {
                System.out.println(player + " tries " + where + ": rejected, " + e.getMessage());
            }
        }

        System.out.println("Winner: " + game.getWinner().map(Player::getName).orElse("nobody"));
        System.out.println("Moves played: " + game.getMoves().size());
        System.out.println(game.renderBoard());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const game = new Game(3, new Player('Asha', 'X'), new Player('Kabir', 'O'));
const attempts = [[1, 1], [0, 1], [0, 0], [2, 2], [2, 2], [0, 2], [1, 0], [2, 0], [2, 1]];

for (const [row, col] of attempts) {
  const player = game.getCurrentPlayer();
  const where = \`(\${row}, \${col})\`;
  try {
    const status = game.play(row, col);
    console.log(\`\${player} plays \${where}: \${status}\`);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.log(\`\${player} tries \${where}: rejected, \${message}\`);
  }
}

console.log(\`Winner: \${game.getWinner()?.getName() ?? 'nobody'}\`);
console.log(\`Moves played: \${game.getMoves().length}\`);
console.log(game.renderBoard());`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Output (the same from the Java and TypeScript versions).',
      code: `Asha (X) plays (1, 1): IN_PROGRESS
Kabir (O) plays (0, 1): IN_PROGRESS
Asha (X) plays (0, 0): IN_PROGRESS
Kabir (O) plays (2, 2): IN_PROGRESS
Asha (X) tries (2, 2): rejected, cell (2, 2) is already taken
Asha (X) plays (0, 2): IN_PROGRESS
Kabir (O) plays (1, 0): IN_PROGRESS
Asha (X) plays (2, 0): WON
Asha (X) tries (2, 1): rejected, the game is over
Winner: Asha
Moves played: 7
X O X
O X .
X . O`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Look at the fifth line. Asha tried (2, 2), a box Kabir already had. The board refused, and the next line is still Asha’s turn: the refusal came before `Game` changed anything, so the turn never passed. Later, Asha’s (2, 0) finished the anti-diagonal and `play` returned `WON`. The extra move after it was turned away at the door, and only the seven accepted moves were counted.\n\n**Nine attempts, two mistakes, and the rules held every time.**',
    },
    { kind: 'heading', text: 'The decisions behind the design' },
    {
      kind: 'text',
      text: 'The last step of the method is talking about the design: why it’s shaped this way, what could go wrong, and how it grows. Start with the decisions, each with the idea behind it.',
    },
    {
      kind: 'table',
      columns: ['Decision', 'Principle or pattern', 'Why'],
      rows: [
        ['`Game` is the only class callers use', 'Encapsulation; a small public surface', 'Turn order and status can’t be skipped. Board and tracker can change inside without touching callers.'],
        ['Board and win check are separate classes', 'Single responsibility', 'Boxes and win rules change for different reasons, and each can be tested alone.'],
        ['The board checks moves', 'Information expert (the class with the data does the job)', 'Only the board knows which boxes are taken.'],
        ['Check everything before changing anything', 'Fail fast', 'A refused move leaves the game exactly as it was, with nothing half done.'],
        ['`Mark` and `GameStatus` are enums', 'Make illegal values impossible', 'A typo such as `"x"` or `"WIN"` can’t compile.'],
        ['Margin numbers instead of scanning', 'Trade a little memory for time', 'O(1) per move with 2N + 2 integers.'],
        ['Exceptions for bad moves', 'Error handling at the boundary', 'A bad move is the caller’s mistake, and it must not pass silently. A screen would catch it and show a message.'],
      ],
    },
    {
      kind: 'text',
      text: 'Two other ideas came up and were left out. A `Cell` class with a `mark` field adds one object per box and no new behavior: two numbers already name a cell. A `play` method that returns `false` instead of throwing is also common. It works for a simple screen loop, but a caller can ignore a boolean, and an ignored failed move is a quiet bug. [Designing Error Handling](lesson:error-handling) discusses this choice.',
    },
    { kind: 'heading', text: 'Edge cases, and two phones playing one game' },
    {
      kind: 'text',
      text: 'On one notebook, or one phone passed back and forth, everything runs on one thread, so there’s nothing to protect. That changes if Asha and Kabir play on their own phones through a server. Two moves could arrive at the same moment. Both calls to `play` could pass the status check, and both could read the same current player, before either one places a mark. The turn order would break.\n\nThe simplest fix is to let only one `play` run at a time for each game: a lock per game in Java, or a queue of moves per game. Different games share nothing, so they never wait for each other. [Concurrency Basics](lesson:concurrency-basics) shows this kind of race step by step.',
    },
    {
      kind: 'table',
      columns: ['Edge case', 'What the design does'],
      rows: [
        ['A box off the board, such as (3, 0) on 3 x 3', '`Board.place` throws `IllegalArgumentException`. Nothing changes.'],
        ['A box already taken', '`Board.place` throws. The same player tries again.'],
        ['A move after a win or a draw', '`Game.play` throws `IllegalStateException` before touching anything.'],
        ['The last box finishes a line', 'The win check runs before the full-board check, so it’s a win, not a draw.'],
        ['Both players given the same mark', 'The `Game` constructor refuses to start.'],
        ['A board smaller than 3 x 3', 'The `Board` constructor refuses it.'],
      ],
    },
    {
      kind: 'think',
      question: 'Someone suggests the server should accept `play(player, row, col)` instead of `play(row, col)`. Why might that be better there?',
      answer: 'On one notebook, the game knows whose turn it is, so the caller doesn’t need to say. On a server, moves arrive from two different phones. If Kabir sends a move during Asha’s turn, `play(row, col)` would draw it as Asha’s X. With `play(player, row, col)`, the game can compare the player with `getCurrentPlayer()` and refuse a move made out of turn. The check belongs in `Game`, which owns the turn order.',
    },
    { kind: 'heading', text: 'Where it grows next' },
    {
      kind: 'list',
      items: [
        '**A computer opponent.** Add a `MoveChooser` interface with `chooseMove(board)`, plus `HumanChooser` and `ComputerChooser` classes. `Game` doesn’t change: the caller asks a chooser for a cell, then calls `play`. Swapping one algorithm for another behind an interface is the [Strategy](lesson:strategy) pattern.',
        '**Undo.** The move list is already there. Undo removes the last move, clears its box, takes one off the filled count, reverses its margin changes (subtract the delta), and passes the turn back. Turning each move into an object with `execute` and `undo` is the [Command](lesson:command) pattern.',
        '**Five in a row on a big board** (on 15 x 15, say). Margin numbers no longer work, because a line is longer than five. Replace `WinTracker` with a checker that counts matching marks outward from the new box in four directions. That’s O(k) per move for k in a row. Only one class changes, because `Game` only calls `record`.',
      ],
    },
    {
      kind: 'text',
      text: 'Each extension touches one or two classes, and `Board` survives all three untouched. That’s the payoff of giving each class one job. You’ve now walked the whole method once, end to end, on a game you already knew. The next project, [Snake and Ladder](lesson:project-snake-and-ladder), uses the same steps for a game of dice and house rules.',
    },
  ],
  takeaways: [
    'Start with questions: board size, win rule, players, and what happens on a bad move. Write down what is out of scope.',
    'Give each job to the class that has the data: the board checks boxes, the tracker spots wins, the game owns turns and status.',
    'Check everything before changing anything, so a refused move leaves the game exactly as it was.',
    'One number per line, +1 for X and -1 for O, spots a win in O(1): a line is finished when its number reaches +N or -N.',
    'Keep one small entry point (`Game.play`) and never hand out internal objects, so the rules can’t be skipped.',
  ],
  explainIt:
    'I would clarify first: an N x N board, two players, a win is a full row, column or diagonal, and bad moves are refused. The classes are `Player` with a `Mark` enum, `Board` for the cells, `WinTracker` for spotting wins, and `Game` as the only entry point, holding turn order, move history and a `GameStatus`. `Game.play(row, col)` checks the status, lets the board accept or refuse the cell, records the move, and then decides between a win, a draw and the next turn. Every check happens before any change, so a refused move leaves the game untouched.\n\nFor the win check I keep one counter per row, column and diagonal, adding 1 for X and subtracting 1 for O. A line is complete when its counter reaches plus or minus N, so each move costs constant time. On a server I would run one move at a time per game and pass the player into `play`, so a move made out of turn is refused.',
  references: [
    {
      title: 'Enum Types',
      url: 'https://docs.oracle.com/javase/tutorial/java/javaOO/enum.html',
      source: 'The Java Tutorials (Oracle)',
      note: 'How Java enums such as `Mark` and `GameStatus` work, with examples.',
    },
    {
      title: 'Optional (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html',
      source: 'Oracle Java SE 21 API documentation',
      note: 'Why `getWinner()` returns `Optional<Player>` rather than a value that may be null.',
    },
    {
      title: 'Everyday Types',
      url: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html',
      source: 'TypeScript Handbook',
      note: 'Union and literal types, which the TypeScript tab uses in place of enums.',
    },
  ],
});
