import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const cJump: DiagramNode = {
  id: 'jump',
  label: 'Jump',
  kind: 'class',
  x: 150,
  y: 462,
  members: ['- start: int', '- end: int', '---', '+ isLadder(): boolean'],
  info: '**Jump**: a snake or a ladder. Landing on `start` moves you to `end`. If `end` is higher it’s a ladder; if lower, a snake.',
};

const cBoard: DiagramNode = {
  id: 'board',
  label: 'Board',
  kind: 'class',
  x: 150,
  y: 266,
  hidden: true,
  members: ['- size: int', '- jumps: Map<Integer, Jump>', '---', '+ jumpAt(square: int): Optional<Jump>', '+ getSize(): int'],
  info: '**Board**: the number of squares and a map from a square to the jump that starts there. It checks the layout once, when it’s built.',
};

const cDice: DiagramNode = {
  id: 'dice',
  label: 'Dice',
  kind: 'class',
  stereotype: 'interface',
  x: 680,
  y: 290,
  hidden: true,
  members: ['+ roll(): int'],
  info: '**Dice**: anything that can produce a roll. The game depends on this interface, never on a particular dice class.',
};

const cRandom: DiagramNode = {
  id: 'random',
  label: 'RandomDice',
  kind: 'class',
  x: 590,
  y: 455,
  hidden: true,
  members: ['- faces: int', '- random: Random', '---', '+ roll(): int'],
  info: '**RandomDice**: the real dice for real games. It returns a random number from 1 to `faces`.',
};

const cScripted: DiagramNode = {
  id: 'scripted',
  label: 'ScriptedDice',
  kind: 'class',
  x: 730,
  y: 455,
  hidden: true,
  members: ['- rolls: int[]', '- next: int', '---', '+ roll(): int'],
  info: '**ScriptedDice**: reads out a fixed list of rolls in order, like replaying last night’s game from a written list. Tests and demos use it so every game plays out the same way.',
};

const cRules: DiagramNode = {
  id: 'rules',
  label: 'Rules',
  kind: 'class',
  x: 360,
  y: 455,
  hidden: true,
  members: ['- exactFinish: boolean', '- extraTurnOnSix: boolean', '---', '+ isExactFinish(): boolean', '+ isExtraTurnOnSix(): boolean'],
  info: '**Rules**: the house rules that change from home to home. Here, two switches: must you land exactly on the last square, and does a six give another turn.',
};

const cPlayer: DiagramNode = {
  id: 'player',
  label: 'Player',
  kind: 'class',
  x: 120,
  y: 75,
  hidden: true,
  members: ['- name: String', '---', '+ getName(): String'],
  info: '**Player**: just a name. Where the player stands belongs to one game, so the game keeps it.',
};

const cGame: DiagramNode = {
  id: 'game',
  label: 'Game',
  kind: 'class',
  x: 460,
  y: 125,
  hidden: true,
  members: [
    '- board: Board',
    '- dice: Dice',
    '- rules: Rules',
    '- players: List<Player>',
    '- positions: Map<Player, Integer>',
    '- current: int',
    '- winner: Player',
    '---',
    '+ playTurn(): TurnResult',
    '+ isOver(): boolean',
    '+ getWinner(): Optional<Player>',
  ],
  info: '**Game**: turn order, positions and the winner. `playTurn` runs one whole turn and reports what happened.',
};

const cTurn: DiagramNode = {
  id: 'turn',
  label: 'TurnResult',
  kind: 'class',
  x: 710,
  y: 112,
  hidden: true,
  members: [
    '- player: Player',
    '- roll: int',
    '- from: int',
    '- to: int',
    '- jump: Jump',
    '- extraTurn: boolean',
    '- won: boolean',
    '---',
    '+ describe(): String',
    '+ isWon(): boolean',
  ],
  info: '**TurnResult**: what one turn did: who rolled what, where they started and ended, any jump, and whether they won or roll again.',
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
  info: 'The code that runs the game. It calls `playTurn()` until the game is over and prints each result.',
};

const rGame: DiagramNode = {
  id: 'game',
  label: 'game: Game',
  kind: 'object',
  x: 370,
  y: 200,
  w: 150,
  info: 'The game for Meera and Rohan on a 20-square board. It keeps both positions and whose turn it is.',
};

const rDice: DiagramNode = {
  id: 'dice',
  label: 'dice: ScriptedDice',
  kind: 'object',
  x: 660,
  y: 70,
  w: 190,
  info: 'The scripted dice from the demo. Its rolls are fixed in advance: 3, 6, 2, 5, 3, 4, 6, 5, 5, 2.',
};

const rRules: DiagramNode = {
  id: 'rules',
  label: 'rules: Rules',
  kind: 'object',
  x: 660,
  y: 200,
  w: 190,
  hidden: true,
  info: 'The house rules for this game: exact finish on, extra turn on a six on.',
};

const rBoard: DiagramNode = {
  id: 'board',
  label: 'board: Board',
  kind: 'object',
  x: 660,
  y: 330,
  w: 190,
  info: 'The board: 20 squares, ladders 3 to 9 and 8 to 16, snakes 14 to 4 and 19 to 7.',
};

const BOARD_PANEL = { label: 'board (20 squares)', content: 'ladder  3 -> 9\nladder  8 -> 16\nsnake  14 -> 4\nsnake  19 -> 7', language: 'text' };

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s the evening after a cousin’s wedding, and the whole family is at Nani’s house. Someone pulls the old snake and ladder board out of a cupboard. Meera, Rohan, Priya and Arjun sit around it on the floor.\n\nTen minutes in, the first fight breaks out. Rohan is on 97 and rolls a 5. “I win,” he says. “No,” says Meera, “you need exactly 3.” At Rohan’s house, any roll past 100 finishes the game. Then Priya rolls three sixes in a row. At her house, the third six cancels the whole turn. At Arjun’s, it sends you back to the start.\n\nSame board, same dice, four different games. Every home plays by its own house rules. If you build this game in code, those rules must be easy to change, or every family needs its own copy of the program.',
    },
    {
      kind: 'text',
      text: 'A second puzzle hides in the dice. How do you test code that depends on chance? A test wants to say “after these rolls, Rohan wins”, but a real dice never rolls the same way twice.\n\nThe game itself is small: roll, move, maybe climb or slide, next player. That leaves all our attention for those two questions. We’ll use the same steps as in [Tic-Tac-Toe](lesson:project-tic-tac-toe): requirements, entities, class diagram, flows, code, then decisions and extensions.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Square', meaning: 'One numbered position on the board, from 1 to the board size. Players start off the board, at position 0.' },
        { term: 'Jump', meaning: 'A snake or a ladder: landing on its start square moves you straight to its end square.' },
        { term: 'Overshoot', meaning: 'A roll that would take you past the last square, like Rohan’s 5 from 97.' },
        { term: 'House rule', meaning: 'A rule that changes from one group of players to another, such as an extra turn after a six.' },
        { term: 'Test double', meaning: 'An object that stands in for a real one during a test. A dice with fixed rolls is a test double for a random one.' },
      ],
    },
    { kind: 'heading', text: 'Requirements: settle the fights before they start' },
    {
      kind: 'text',
      text: 'The cousins’ argument is exactly what a requirements chat is for. Each question below is one an interviewer expects you to ask, and two of the answers are “it depends on the house”.',
    },
    {
      kind: 'table',
      columns: ['Question', 'Answer for this design'],
      rows: [
        ['How big is the board?', 'Any size from 2 squares up, chosen at the start. The usual board has 100.'],
        ['Where are the snakes and ladders?', 'Passed in when the board is created, as a list of jumps.'],
        ['How many players?', 'Two or more, taking turns in a fixed order.'],
        ['What dice?', 'One six-sided dice by default. Tests must be able to fix the rolls.'],
        ['What if a roll goes past the last square?', 'A house rule. Either the player stays put (exact finish) or the roll finishes the game anyway.'],
        ['Does a six give another turn?', 'Another house rule, on or off. The three-sixes rule comes later, as an extension.'],
        ['Can two players share a square?', 'Yes. Nobody gets knocked off.'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**In scope:** set up a board with jumps, check it, play turns in order, apply jumps, apply the two house rules, find the winner, report each turn.',
        '**Out of scope:** a screen, playing online, saving a game, and special squares other than snakes and ladders. The last section shows where those fit.',
      ],
    },
    {
      kind: 'text',
      text: '**The board is the same in every home. The rules are not, so the rules get an object of their own.**',
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'text',
      text: 'Look around Nani’s living room and most of the classes are already on the floor. The table maps each one.',
    },
    {
      kind: 'table',
      columns: ['At Nani’s house', 'In the code', 'Its job'],
      rows: [
        ['A snake or a ladder printed on the board', '`Jump`', 'A start square and an end square.'],
        ['The board itself', '`Board`', 'The size and the jumps. Refuses a broken layout. Answers “is there a jump on this square?”'],
        ['“Roll the dice”', '`Dice` (interface)', 'Produces a roll, without saying how.'],
        ['The real dice, and the rolls an uncle wrote down to replay a disputed game', '`RandomDice`, `ScriptedDice`', 'Random rolls for play. Fixed rolls for tests and demos.'],
        ['The house rules on a slip of paper in the box', '`Rules`', 'The house rules, as two switches.'],
        ['Meera, Rohan and the others', '`Player`', 'A name.'],
        ['Calling out what just happened', '`TurnResult`', 'What one turn did, so your code can show it.'],
        ['Whoever keeps track of turns and counters', '`Game`', 'Turn order, positions and the winner. Runs one turn at a time.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      text: 'There is no `Snake` class and no `Ladder` class. A snake and a ladder do exactly the same thing: move you from one square to another. Only the direction differs, and `isLadder()` can work that out from the numbers. Two subclasses with no difference in behavior would be inheritance for its own sake.',
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'text',
      text: 'We build it up from the board to the game. Keep an eye on the dice: the game will point at the `Dice` interface, never at either dice class. That one arrow is what makes the game testable.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Snake and ladder: classes and relationships',
        width: 800,
        height: 520,
        nodes: [cJump, cBoard, cDice, cRandom, cScripted, cRules, cPlayer, cGame, cTurn],
        edges: [
          { id: 'board-jump', from: 'board', to: 'jump', relation: 'composition', toLabel: '*', hidden: true },
          { id: 'random-dice', from: 'random', to: 'dice', relation: 'implements', hidden: true },
          { id: 'scripted-dice', from: 'scripted', to: 'dice', relation: 'implements', hidden: true },
          { id: 'game-board', from: 'game', to: 'board', relation: 'association', hidden: true },
          { id: 'game-dice', from: 'game', to: 'dice', relation: 'association', hidden: true },
          { id: 'game-rules', from: 'game', to: 'rules', relation: 'association', hidden: true },
          { id: 'game-player', from: 'game', to: 'player', relation: 'association', toLabel: '2..*', hidden: true },
          { id: 'game-turn', from: 'game', to: 'turn', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'A jump',
            caption: '`Jump` holds a start square and an end square. Whether it’s a snake or a ladder follows from the numbers, so there’s no separate field for it.',
            focus: ['jump'],
          },
          {
            title: 'The board owns its jumps',
            caption: '`Board` keeps its jumps in a map from start square to jump, so finding the jump on a square is one lookup. The jumps are handed over once, when the board is built, and nothing else keeps them: they’re part of this one layout. The filled diamond is composition. `*` means any number.',
            show: ['board', 'board-jump'],
            focus: ['board', 'jump'],
            activeEdges: ['board-jump'],
          },
          {
            title: 'A dice is an interface',
            caption: '`Dice` has one method, `roll()`. It says what a dice does and nothing about how the number is chosen.',
            show: ['dice'],
            focus: ['dice'],
          },
          {
            title: 'Two kinds of dice',
            caption: '`RandomDice` picks a random face. `ScriptedDice` returns rolls from a list. Both implement `Dice`, shown by the dashed lines with hollow triangles.',
            show: ['random', 'scripted', 'random-dice', 'scripted-dice'],
            focus: ['dice', 'random', 'scripted'],
            activeEdges: ['random-dice', 'scripted-dice'],
          },
          {
            title: 'The house rules',
            caption: '`Rules` holds two switches, and the game reads each one with a question: `isExactFinish()` and `isExtraTurnOnSix()`. It’s a small object passed in when the game starts, the slip of paper from the box.',
            show: ['rules'],
            focus: ['rules'],
          },
          {
            title: 'A player is a name',
            caption: '`Player` has no position field. A position belongs to one game, so the game keeps it in a map.',
            show: ['player'],
            focus: ['player'],
          },
          {
            title: 'The game uses all of them',
            caption: 'The board, the dice and the rules are created outside and passed into the game’s constructor. Each plain arrow is an association: the game keeps a reference. Note where the dice arrow ends: at the interface.',
            show: ['game', 'game-board', 'game-dice', 'game-rules'],
            focus: ['game', 'board', 'dice', 'rules'],
            activeEdges: ['game-board', 'game-dice', 'game-rules'],
          },
          {
            title: 'Two or more players',
            caption: '`2..*` means at least two players and no upper limit. The game keeps each player’s square in its `positions` map, and `current` says whose turn it is.',
            show: ['game-player'],
            focus: ['game', 'player'],
            activeEdges: ['game-player'],
          },
          {
            title: 'Each turn returns a result',
            caption: '`playTurn` creates and returns a `TurnResult`. The dashed arrow is a dependency: the game uses the class but doesn’t keep the objects. The game never prints. Your code decides how to show the result.',
            show: ['turn', 'game-turn'],
            focus: ['game', 'turn'],
            activeEdges: ['game-turn'],
          },
          {
            title: 'The whole game',
            caption: 'The board, the dice and the rules all come in from outside, and the dice arrow stops at the interface. A scripted dice for a test, or another family’s house rules, never means editing `Game`.',
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flows' },
    {
      kind: 'text',
      text: 'The demo board has only 20 squares, so a whole game fits on one screen: ladders from 3 to 9 and from 8 to 16, snakes from 14 to 4 and from 19 to 7. Meera goes first. Follow her first turn.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Meera’s first turn: a roll of 3 and a ladder',
        width: 800,
        height: 400,
        nodes: [rCode, rGame, rDice, rBoard],
        edges: [
          { id: 'c-g', from: 'code', to: 'game' },
          { id: 'g-d', from: 'game', to: 'dice' },
          { id: 'g-b', from: 'game', to: 'board' },
        ],
        steps: [
          {
            title: 'Before the first turn',
            caption: 'Both players stand at 0, off the board. It’s Meera’s turn.',
            focus: ['game', 'board'],
            inspect: [
              { label: 'game', content: 'positions = { Meera: 0, Rohan: 0 }\ncurrent   = Meera', language: 'text' },
              BOARD_PANEL,
            ],
          },
          {
            title: 'Your code asks for a turn',
            caption: 'Your code calls `game.playTurn()`. It passes nothing: the game knows whose turn it is and where everyone stands.',
            focus: ['code', 'game'],
            activeEdges: ['c-g'],
            packets: [{ path: ['code', 'game'], label: 'playTurn()' }],
          },
          {
            title: 'Roll the dice',
            caption: 'The game calls `dice.roll()`. It doesn’t know or care that this dice is scripted. The answer is 3.',
            focus: ['game', 'dice'],
            activeEdges: ['g-d'],
            packets: [
              { path: ['game', 'dice'], label: 'roll()' },
              { path: ['dice', 'game'], label: '3', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Where would she land?',
            caption: 'Meera is on 0, so 0 + 3 = 3. Square 3 is on the board, so the overshoot rule doesn’t come into it.',
            focus: ['game'],
            nodeState: { game: { tone: 'busy', badge: 'target 3' } },
          },
          {
            title: 'Ask the board about square 3',
            caption: 'The game calls `board.jumpAt(3)`. The board looks the square up in its map and finds the ladder from 3 to 9.',
            focus: ['game', 'board'],
            activeEdges: ['g-b'],
            packets: [
              { path: ['game', 'board'], label: 'jumpAt(3)' },
              { path: ['board', 'game'], label: 'ladder 3 -> 9', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Meera climbs to 9',
            caption: 'The game sets Meera’s position to the top of the ladder.',
            focus: ['game'],
            nodeState: { game: { tone: 'ok', badge: 'Meera on 9' } },
            inspect: [{ label: 'game', content: 'positions = { Meera: 9, Rohan: 0 }', language: 'text' }],
          },
          {
            title: 'The turn passes',
            caption: '9 isn’t the last square, and the roll wasn’t a six, so the turn moves to the next player in the list: Rohan.',
            focus: ['game'],
            inspect: [{ label: 'game', content: 'positions = { Meera: 9, Rohan: 0 }\ncurrent   = Rohan', language: 'text' }],
          },
          {
            title: 'The result goes back',
            caption: 'The game returns a `TurnResult`. Your code calls `describe()` on it and prints the line.',
            focus: ['code', 'game'],
            activeEdges: ['c-g'],
            packets: [{ path: ['game', 'code'], label: 'TurnResult', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Meera rolls 3: 0 -> 3, ladder up to 9', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Now Rohan’s first turn. He rolls a 6, and a six is where the first house rule comes in.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Rohan’s first turn: a six and an extra turn',
        width: 800,
        height: 400,
        nodes: [rCode, rGame, rDice, { ...rRules, hidden: false }, rBoard],
        edges: [
          { id: 'c-g', from: 'code', to: 'game' },
          { id: 'g-d', from: 'game', to: 'dice' },
          { id: 'g-r', from: 'game', to: 'rules' },
          { id: 'g-b', from: 'game', to: 'board' },
        ],
        steps: [
          {
            title: 'Rohan’s turn',
            caption: 'Meera is on 9 after her ladder. Rohan is still on 0, and it’s his turn. This time the rules object will have a say.',
            focus: ['game', 'rules'],
            inspect: [
              { label: 'game', content: 'positions = { Meera: 9, Rohan: 0 }\ncurrent   = Rohan', language: 'text' },
              { label: 'rules', content: 'exactFinish    = true\nextraTurnOnSix = true', language: 'text' },
            ],
          },
          {
            title: 'Rohan rolls a 6',
            caption: 'Your code calls `playTurn()`, and the dice returns 6.',
            focus: ['code', 'game', 'dice'],
            activeEdges: ['c-g', 'g-d'],
            packets: [
              { path: ['code', 'game'], label: 'playTurn()' },
              { path: ['game', 'dice'], label: 'roll()', delay: 1 },
              { path: ['dice', 'game'], label: '6', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'Nothing on square 6',
            caption: '0 + 6 = 6, which is on the board, so the game asks the board about square 6. No snake or ladder starts there.',
            focus: ['game', 'board'],
            activeEdges: ['g-b'],
            packets: [
              { path: ['game', 'board'], label: 'jumpAt(6)' },
              { path: ['board', 'game'], label: 'empty', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Rohan moves to 6',
            caption: 'Rohan’s position becomes 6. That isn’t the last square, so nobody has won.',
            focus: ['game'],
            nodeState: { game: { tone: 'ok', badge: 'Rohan on 6' } },
            inspect: [{ label: 'game', content: 'positions = { Meera: 9, Rohan: 6 }', language: 'text' }],
          },
          {
            title: 'A six: ask the rules',
            caption: 'The roll was a six. Whether that earns another turn is a house rule, so the game asks the rules object instead of deciding itself. In this house the answer is yes.',
            focus: ['game', 'rules'],
            activeEdges: ['g-r'],
            packets: [
              { path: ['game', 'rules'], label: 'isExtraTurnOnSix()' },
              { path: ['rules', 'game'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Rohan keeps the turn',
            caption: 'Because of the extra turn, the game doesn’t move `current` on to the next player. It still points at Rohan.',
            focus: ['game'],
            nodeState: { game: { tone: 'busy', badge: 'extra turn' } },
            inspect: [{ label: 'game', content: 'positions = { Meera: 9, Rohan: 6 }\ncurrent   = Rohan', language: 'text' }],
          },
          {
            title: 'The result goes back',
            caption: 'The `TurnResult` records the extra turn, so the printed line ends with "rolls again". Rohan’s next roll is a 2: from 6 to 8, and up the ladder to 16. With the switch off, the turn would have passed to Meera.',
            focus: ['code', 'game'],
            activeEdges: ['c-g'],
            packets: [{ path: ['game', 'code'], label: 'TurnResult', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Rohan rolls 6: 0 -> 6, rolls again', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Near the end of the demo, Meera is on 16 and Rohan is on 18. This is where Nani’s living room would get loud: the house rules decide the next two turns.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The rules at work: an overshoot, then the winning roll',
        width: 800,
        height: 400,
        nodes: [rCode, rGame, rDice, rRules, rBoard],
        edges: [
          { id: 'c-g', from: 'code', to: 'game' },
          { id: 'g-d', from: 'game', to: 'dice' },
          { id: 'g-r', from: 'game', to: 'rules', hidden: true },
          { id: 'g-b', from: 'game', to: 'board' },
        ],
        steps: [
          {
            title: 'Two players close to the end',
            caption: 'Meera is on 16 and needs exactly 4. Rohan is on 18 and needs exactly 2. It’s Meera’s turn.',
            show: ['rules', 'g-r'],
            focus: ['game', 'rules'],
            inspect: [
              { label: 'game', content: 'positions = { Meera: 16, Rohan: 18 }\ncurrent   = Meera', language: 'text' },
              { label: 'rules', content: 'exactFinish    = true\nextraTurnOnSix = true', language: 'text' },
            ],
          },
          {
            title: 'Meera rolls a 5',
            caption: 'Your code calls `playTurn()`, and the dice returns 5.',
            focus: ['code', 'game', 'dice'],
            activeEdges: ['c-g', 'g-d'],
            packets: [
              { path: ['code', 'game'], label: 'playTurn()' },
              { path: ['game', 'dice'], label: 'roll()', delay: 1 },
              { path: ['dice', 'game'], label: '5', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'Past the end',
            caption: '16 + 5 = 21, which is past square 20. What happens now is a house rule, so the game asks the rules object: is an exact finish required? Yes.',
            focus: ['game', 'rules'],
            activeEdges: ['g-r'],
            packets: [
              { path: ['game', 'rules'], label: 'isExactFinish()' },
              { path: ['rules', 'game'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Meera stays on 16',
            caption: 'With an exact finish, an overshoot means no move at all. Her position stays 16 and the turn passes to Rohan.',
            focus: ['game'],
            nodeState: { game: { tone: 'warn', badge: 'no move' } },
            inspect: [{ label: 'game', content: 'positions = { Meera: 16, Rohan: 18 }\ncurrent   = Rohan', language: 'text' }],
          },
          {
            title: 'The result says why',
            caption: 'The `TurnResult` records the roll and that the player didn’t move, so the printed line can explain it.',
            focus: ['code', 'game'],
            activeEdges: ['c-g'],
            packets: [{ path: ['game', 'code'], label: 'TurnResult', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Meera rolls 5: 21 is past the last square, stays on 16', language: 'text' }],
          },
          {
            title: 'Rohan rolls a 2',
            caption: 'Next turn. The dice returns 2, and 18 + 2 = 20: exactly the last square.',
            focus: ['code', 'game', 'dice'],
            activeEdges: ['c-g', 'g-d'],
            packets: [
              { path: ['code', 'game'], label: 'playTurn()' },
              { path: ['game', 'dice'], label: 'roll()', delay: 1 },
              { path: ['dice', 'game'], label: '2', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'No jump on the last square',
            caption: 'The game still asks the board about square 20. The board never lets a jump start on the last square, so the answer is empty.',
            focus: ['game', 'board'],
            activeEdges: ['g-b'],
            packets: [
              { path: ['game', 'board'], label: 'jumpAt(20)' },
              { path: ['board', 'game'], label: 'empty', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Rohan wins',
            caption: 'Rohan’s position becomes 20, the board size, so the game records him as the winner. From now on `playTurn()` throws `IllegalStateException`.',
            focus: ['game'],
            nodeState: { game: { tone: 'ok', badge: 'Rohan wins' } },
            inspect: [{ label: 'game', content: 'positions = { Meera: 16, Rohan: 20 }\nwinner    = Rohan', language: 'text' }],
          },
          {
            title: 'The last result',
            caption: 'The final `TurnResult` goes back with `isWon()` true, and your code’s loop stops.',
            focus: ['code', 'game'],
            activeEdges: ['c-g'],
            packets: [{ path: ['game', 'code'], label: 'TurnResult', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Rohan rolls 2: 18 -> 20, wins', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Notice that the game never decided the overshoot itself. It asked. **The game knows when a rule applies; the rules object knows what the rule says.**',
    },
    { kind: 'heading', text: 'Testing a game of chance' },
    {
      kind: 'text',
      text: 'Suppose `Game` called `new Random()` inside `playTurn`. Every run would play a different game. A test could never say “after these rolls, Rohan wins”. And a bug that needs one rare run of rolls might show up once in a thousand runs, and never when you’re looking.\n\nThe fix is to stop the game from choosing its own dice. It receives a `Dice` in its constructor. Real games pass a `RandomDice`. Tests pass a `ScriptedDice` with exactly the rolls the test needs, like the uncle replaying last night’s game from his list. Passing a dependency in instead of creating it inside is called **dependency injection**, and [Dependency Inversion and Injection](lesson:dependency-inversion) covers it in depth.',
    },
    {
      kind: 'think',
      question: 'Java’s `Random` accepts a seed, a starting number that makes it produce the same sequence every time. Why not test with `new Random(42)` instead of writing `ScriptedDice`?',
      answer: 'A seed does make Java runs repeatable. The Java documentation says two `Random` objects with the same seed, given the same calls, return identical sequences. But the test wouldn’t show which rolls it expects: a reader would have to run it to find out. If the test needs “a 5 when Meera is on 16”, a scripted dice says so right in the code.\n\nThe TypeScript side has a second problem. MDN states that the seed of `Math.random()` “cannot be chosen or reset by the user”. Injecting a `Dice` works the same way in both languages.',
    },
    {
      kind: 'text',
      text: '**Code that depends on chance should never roll its own dice. Hand it one.**',
    },
    { kind: 'heading', text: 'Code' },
    {
      kind: 'text',
      text: 'One class per block, each after the types it uses. First `Jump`. The constructor refuses a jump that goes nowhere, and `toString` produces the “ladder 3 -> 9” text.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Jump.java',
      caption: 'A snake or a ladder.',
      code: `public class Jump {
    private final int start;
    private final int end;

    public Jump(int start, int end) {
        if (start == end) {
            throw new IllegalArgumentException("a jump must go somewhere: " + start + " -> " + end);
        }
        this.start = start;
        this.end = end;
    }

    public int getStart() {
        return start;
    }

    public int getEnd() {
        return end;
    }

    public boolean isLadder() {
        return end > start;
    }

    @Override
    public String toString() {
        return (isLadder() ? "ladder " : "snake ") + start + " -> " + end;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'jump.ts',
          code: `class Jump {
  private readonly start: number;
  private readonly end: number;

  constructor(start: number, end: number) {
    if (start === end) {
      throw new RangeError(\`a jump must go somewhere: \${start} -> \${end}\`);
    }
    this.start = start;
    this.end = end;
  }

  getStart(): number {
    return this.start;
  }

  getEnd(): number {
    return this.end;
  }

  isLadder(): boolean {
    return this.end > this.start;
  }

  toString(): string {
    return \`\${this.isLadder() ? 'ladder' : 'snake'} \${this.start} -> \${this.end}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Board` checks the whole layout in its constructor, so a broken board can never exist. It applies four rules, each with a reason:',
    },
    {
      kind: 'list',
      items: [
        'A jump starts somewhere from square 1 to the square before the last. Nothing may start on the last square, because landing there wins.',
        'A jump ends on the board, never past it or below square 1.',
        'Two jumps can’t share a start square, or the game wouldn’t know which one to follow.',
        'A jump can’t end where another starts. Otherwise a player could climb a ladder onto a snake’s head and not know whether to slide, and chains of jumps could loop forever.',
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Board.java',
      caption: 'The board checks its jumps once, up front.',
      code: `import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public class Board {
    private final int size;
    private final Map<Integer, Jump> jumps = new HashMap<>();

    public Board(int size, List<Jump> jumps) {
        if (size < 2) {
            throw new IllegalArgumentException("a board needs at least 2 squares, got " + size);
        }
        this.size = size;
        for (Jump jump : jumps) {
            if (jump.getStart() < 1 || jump.getStart() >= size) {
                throw new IllegalArgumentException("a jump must start on squares 1 to " + (size - 1) + ": " + jump);
            }
            if (jump.getEnd() < 1 || jump.getEnd() > size) {
                throw new IllegalArgumentException("a jump must end on the board: " + jump);
            }
            if (this.jumps.containsKey(jump.getStart())) {
                throw new IllegalArgumentException("two jumps start on square " + jump.getStart());
            }
            this.jumps.put(jump.getStart(), jump);
        }
        for (Jump jump : this.jumps.values()) {
            if (this.jumps.containsKey(jump.getEnd())) {
                throw new IllegalArgumentException("a jump ends where another starts: " + jump);
            }
        }
    }

    public int getSize() {
        return size;
    }

    public Optional<Jump> jumpAt(int square) {
        return Optional.ofNullable(jumps.get(square));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'board.ts',
          code: `class Board {
  private readonly size: number;
  private readonly jumps = new Map<number, Jump>();

  constructor(size: number, jumps: readonly Jump[]) {
    if (!Number.isInteger(size) || size < 2) {
      throw new RangeError(\`a board needs at least 2 squares, got \${size}\`);
    }
    this.size = size;
    for (const jump of jumps) {
      if (jump.getStart() < 1 || jump.getStart() >= size) {
        throw new RangeError(\`a jump must start on squares 1 to \${size - 1}: \${jump}\`);
      }
      if (jump.getEnd() < 1 || jump.getEnd() > size) {
        throw new RangeError(\`a jump must end on the board: \${jump}\`);
      }
      if (this.jumps.has(jump.getStart())) {
        throw new RangeError(\`two jumps start on square \${jump.getStart()}\`);
      }
      this.jumps.set(jump.getStart(), jump);
    }
    for (const jump of this.jumps.values()) {
      if (this.jumps.has(jump.getEnd())) {
        throw new RangeError(\`a jump ends where another starts: \${jump}\`);
      }
    }
  }

  getSize(): number {
    return this.size;
  }

  jumpAt(square: number): Jump | null {
    return this.jumps.get(square) ?? null;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The first loop checks each jump on its own and fills the map. The second loop has to wait until the map is full, because each jump’s end is compared with every start square, including those of jumps listed after it. `jumpAt` returns an `Optional` in Java and `Jump | null` in TypeScript, since most squares have no jump.\n\nThe `Dice` interface is one method. Anything with a `roll()` that returns a number from 1 up can drive the game.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Dice.java',
      caption: 'The promise the game depends on.',
      code: `public interface Dice {
    /** Returns the next roll: a number from 1 up. */
    int roll();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'dice.ts',
          code: `interface Dice {
  /** Returns the next roll: a number from 1 up. */
  roll(): number;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`RandomDice` is the dice for real play. It takes its random number source as a parameter too, so even this class can be tested. In Java, `nextInt(faces)` returns a number from 0 up to `faces - 1`, so the code adds 1. TypeScript builds the same range from `Math.random()`, which returns a number from 0 up to, but not including, 1.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RandomDice.java',
      caption: 'A fair dice with any number of faces.',
      code: `import java.util.Random;

public class RandomDice implements Dice {
    private final int faces;
    private final Random random;

    public RandomDice(int faces, Random random) {
        if (faces < 2) {
            throw new IllegalArgumentException("a dice needs at least 2 faces, got " + faces);
        }
        this.faces = faces;
        this.random = random;
    }

    @Override
    public int roll() {
        return random.nextInt(faces) + 1;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'randomDice.ts',
          code: `class RandomDice implements Dice {
  private readonly faces: number;
  private readonly random: () => number;

  constructor(faces: number, random: () => number = Math.random) {
    if (!Number.isInteger(faces) || faces < 2) {
      throw new RangeError(\`a dice needs at least 2 faces, got \${faces}\`);
    }
    this.faces = faces;
    this.random = random;
  }

  roll(): number {
    return Math.floor(this.random() * this.faces) + 1;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`ScriptedDice` returns the rolls it was given, in order. When it runs out, it throws. A test that needs more rolls than it scripted has a bug, and it should fail loudly rather than carry on with made-up numbers.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ScriptedDice.java',
      caption: 'A dice for tests and demos: the rolls are fixed in advance.',
      code: `public class ScriptedDice implements Dice {
    private final int[] rolls;
    private int next;

    public ScriptedDice(int... rolls) {
        this.rolls = rolls.clone();  // a copy, so the caller cannot change our script later
    }

    @Override
    public int roll() {
        if (next >= rolls.length) {
            throw new IllegalStateException("no scripted rolls left after " + rolls.length);
        }
        return rolls[next++];
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'scriptedDice.ts',
          code: `class ScriptedDice implements Dice {
  private readonly rolls: readonly number[];
  private next = 0;

  constructor(...rolls: number[]) {
    this.rolls = [...rolls]; // a copy, so the caller cannot change our script later
  }

  roll(): number {
    if (this.next >= this.rolls.length) {
      throw new Error(\`no scripted rolls left after \${this.rolls.length}\`);
    }
    return this.rolls[this.next++];
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Rules` is the slip of paper from the box. Two named switches are easier to read and harder to get wrong than two loose booleans passed to `Game`. And a third rule becomes a new field here, not a new constructor parameter on `Game`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Rules.java',
      caption: 'The house rules for one game.',
      code: `public class Rules {
    private final boolean exactFinish;
    private final boolean extraTurnOnSix;

    public Rules(boolean exactFinish, boolean extraTurnOnSix) {
        this.exactFinish = exactFinish;
        this.extraTurnOnSix = extraTurnOnSix;
    }

    /** True: a roll past the last square means no move. False: it finishes the game. */
    public boolean isExactFinish() {
        return exactFinish;
    }

    public boolean isExtraTurnOnSix() {
        return extraTurnOnSix;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'rules.ts',
          code: `class Rules {
  private readonly exactFinish: boolean;
  private readonly extraTurnOnSix: boolean;

  constructor(exactFinish: boolean, extraTurnOnSix: boolean) {
    this.exactFinish = exactFinish;
    this.extraTurnOnSix = extraTurnOnSix;
  }

  /** True: a roll past the last square means no move. False: it finishes the game. */
  isExactFinish(): boolean {
    return this.exactFinish;
  }

  isExtraTurnOnSix(): boolean {
    return this.extraTurnOnSix;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Player` is only a name. It doesn’t override `equals`, so two players are the same only if they’re the same object. That’s exactly what the game’s position map needs: two cousins who are both called Arjun still get separate positions.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Player.java',
      caption: 'A player.',
      code: `public class Player {
    private final String name;

    public Player(String name) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("a player needs a name");
        }
        this.name = name;
    }

    public String getName() {
        return name;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'player.ts',
          code: `class Player {
  private readonly name: string;

  constructor(name: string) {
    if (name.trim() === '') {
      throw new RangeError('a player needs a name');
    }
    this.name = name;
  }

  getName(): string {
    return this.name;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`TurnResult` records one turn. Seven fields is a lot for a constructor, but this is a plain record of facts that only `Game` creates. `describe` turns the facts into the sentence the demo prints, with one case for each way a turn can go: a jump, an overshoot, or a plain move.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'TurnResult.java',
      caption: 'What one turn did.',
      code: `public class TurnResult {
    private final Player player;
    private final int roll;
    private final int from;
    private final int to;
    private final Jump jump;  // null when no snake or ladder was hit
    private final boolean extraTurn;
    private final boolean won;

    public TurnResult(Player player, int roll, int from, int to, Jump jump, boolean extraTurn, boolean won) {
        this.player = player;
        this.roll = roll;
        this.from = from;
        this.to = to;
        this.jump = jump;
        this.extraTurn = extraTurn;
        this.won = won;
    }

    public int getTo() {
        return to;
    }

    public boolean isWon() {
        return won;
    }

    public String describe() {
        int landed = from + roll;
        String text = player.getName() + " rolls " + roll + ": ";
        if (jump != null) {
            text += from + " -> " + landed + (jump.isLadder() ? ", ladder up to " : ", snake down to ") + to;
        } else if (to == from) {
            text += landed + " is past the last square, stays on " + from;
        } else {
            text += from + " -> " + to;
        }
        if (extraTurn) {
            text += ", rolls again";
        }
        if (won) {
            text += ", wins";
        }
        return text;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'turnResult.ts',
          code: `class TurnResult {
  private readonly player: Player;
  private readonly roll: number;
  private readonly from: number;
  private readonly to: number;
  private readonly jump: Jump | null; // null when no snake or ladder was hit
  private readonly extraTurn: boolean;
  private readonly won: boolean;

  constructor(player: Player, roll: number, from: number, to: number, jump: Jump | null, extraTurn: boolean, won: boolean) {
    this.player = player;
    this.roll = roll;
    this.from = from;
    this.to = to;
    this.jump = jump;
    this.extraTurn = extraTurn;
    this.won = won;
  }

  getTo(): number {
    return this.to;
  }

  isWon(): boolean {
    return this.won;
  }

  describe(): string {
    const landed = this.from + this.roll;
    let text = \`\${this.player.getName()} rolls \${this.roll}: \`;
    if (this.jump !== null) {
      text += \`\${this.from} -> \${landed}\${this.jump.isLadder() ? ', ladder up to ' : ', snake down to '}\${this.to}\`;
    } else if (this.to === this.from) {
      text += \`\${landed} is past the last square, stays on \${this.from}\`;
    } else {
      text += \`\${this.from} -> \${this.to}\`;
    }
    if (this.extraTurn) {
      text += ', rolls again';
    }
    if (this.won) {
      text += ', wins';
    }
    return text;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Finally `Game`. Read `playTurn` from top to bottom and you’ll see the flow from the diagrams: roll, work out the target square, apply the overshoot rule or a jump, move, then choose between a win, an extra turn and the next player.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Game.java',
      caption: 'Turn order, positions and the winner.',
      code: `import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public class Game {
    private final Board board;
    private final Dice dice;
    private final Rules rules;
    private final List<Player> players;
    private final Map<Player, Integer> positions = new HashMap<>();
    private int current;  // index into players: whose turn it is
    private Player winner;

    public Game(Board board, Dice dice, Rules rules, List<Player> players) {
        if (players.size() < 2) {
            throw new IllegalArgumentException("at least 2 players are needed, got " + players.size());
        }
        this.board = board;
        this.dice = dice;
        this.rules = rules;
        this.players = List.copyOf(players);
        for (Player player : this.players) {
            positions.put(player, 0);  // everyone starts off the board
        }
        if (positions.size() != this.players.size()) {
            throw new IllegalArgumentException("the same player was added twice");
        }
    }

    public TurnResult playTurn() {
        if (winner != null) {
            throw new IllegalStateException("the game is over: " + winner.getName() + " won");
        }
        Player player = players.get(current);
        int from = positions.get(player);
        int roll = dice.roll();
        if (roll < 1) {
            throw new IllegalStateException("the dice returned " + roll);
        }
        int target = from + roll;
        int last = board.getSize();
        Jump jump = null;
        int to;
        if (target > last) {
            to = rules.isExactFinish() ? from : last;
        } else {
            jump = board.jumpAt(target).orElse(null);
            to = jump == null ? target : jump.getEnd();
        }
        positions.put(player, to);

        boolean won = to == last;
        boolean extraTurn = !won && roll == 6 && rules.isExtraTurnOnSix();
        if (won) {
            winner = player;
        } else if (!extraTurn) {
            current = (current + 1) % players.size();
        }
        return new TurnResult(player, roll, from, to, jump, extraTurn, won);
    }

    public boolean isOver() {
        return winner != null;
    }

    public Optional<Player> getWinner() {
        return Optional.ofNullable(winner);
    }

    public int getPosition(Player player) {
        Integer position = positions.get(player);
        if (position == null) {
            throw new IllegalArgumentException(player.getName() + " is not in this game");
        }
        return position;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'game.ts',
          code: `class Game {
  private readonly board: Board;
  private readonly dice: Dice;
  private readonly rules: Rules;
  private readonly players: readonly Player[];
  private readonly positions = new Map<Player, number>();
  private current = 0; // index into players: whose turn it is
  private winner: Player | null = null;

  constructor(board: Board, dice: Dice, rules: Rules, players: readonly Player[]) {
    if (players.length < 2) {
      throw new RangeError(\`at least 2 players are needed, got \${players.length}\`);
    }
    this.board = board;
    this.dice = dice;
    this.rules = rules;
    this.players = [...players];
    for (const player of this.players) {
      this.positions.set(player, 0); // everyone starts off the board
    }
    if (this.positions.size !== this.players.length) {
      throw new RangeError('the same player was added twice');
    }
  }

  playTurn(): TurnResult {
    if (this.winner !== null) {
      throw new Error(\`the game is over: \${this.winner.getName()} won\`);
    }
    const player = this.players[this.current];
    const from = this.getPosition(player);
    const roll = this.dice.roll();
    if (!Number.isInteger(roll) || roll < 1) {
      throw new Error(\`the dice returned \${roll}\`);
    }
    const target = from + roll;
    const last = this.board.getSize();
    let jump: Jump | null = null;
    let to: number;
    if (target > last) {
      to = this.rules.isExactFinish() ? from : last;
    } else {
      jump = this.board.jumpAt(target);
      to = jump === null ? target : jump.getEnd();
    }
    this.positions.set(player, to);

    const won = to === last;
    const extraTurn = !won && roll === 6 && this.rules.isExtraTurnOnSix();
    if (won) {
      this.winner = player;
    } else if (!extraTurn) {
      this.current = (this.current + 1) % this.players.length;
    }
    return new TurnResult(player, roll, from, to, jump, extraTurn, won);
  }

  isOver(): boolean {
    return this.winner !== null;
  }

  getWinner(): Player | null {
    return this.winner;
  }

  getPosition(player: Player): number {
    const position = this.positions.get(player);
    if (position === undefined) {
      throw new RangeError(\`\${player.getName()} is not in this game\`);
    }
    return position;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Three details are worth a second look. The two house rules appear exactly once each, as a question to `rules`, so the game never hard-codes what one family believes. A winning six gives no extra turn, because `extraTurn` checks `!won` first. And the `%` (remainder) operator wraps the turn from the last player back to the first: with two players, `(1 + 1) % 2` is 0.\n\nThe demo wires everything together: the 20-square board, a scripted dice with ten rolls, both house rules switched on, and two players. A real game would pass `new RandomDice(6, new Random())` in Java, or `new RandomDice(6)` in TypeScript, and nothing else would change.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'A whole game with fixed rolls, so the output is the same on every run.',
      code: `public class Main {
    public static void main(String[] args) {
        Board board = new Board(20, List.of(new Jump(3, 9), new Jump(8, 16), new Jump(14, 4), new Jump(19, 7)));
        Dice dice = new ScriptedDice(3, 6, 2, 5, 3, 4, 6, 5, 5, 2);
        Rules rules = new Rules(true, true);
        Player meera = new Player("Meera");
        Player rohan = new Player("Rohan");
        Game game = new Game(board, dice, rules, List.of(meera, rohan));

        while (!game.isOver()) {
            System.out.println(game.playTurn().describe());
        }
        System.out.println("Winner: " + game.getWinner().map(Player::getName).orElse("nobody"));
        System.out.println("Meera finished on " + game.getPosition(meera));
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const board = new Board(20, [new Jump(3, 9), new Jump(8, 16), new Jump(14, 4), new Jump(19, 7)]);
const dice = new ScriptedDice(3, 6, 2, 5, 3, 4, 6, 5, 5, 2);
const rules = new Rules(true, true);
const meera = new Player('Meera');
const rohan = new Player('Rohan');
const game = new Game(board, dice, rules, [meera, rohan]);

while (!game.isOver()) {
  console.log(game.playTurn().describe());
}
console.log(\`Winner: \${game.getWinner()?.getName() ?? 'nobody'}\`);
console.log(\`Meera finished on \${game.getPosition(meera)}\`);`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Output (the same from the Java and TypeScript versions).',
      code: `Meera rolls 3: 0 -> 3, ladder up to 9
Rohan rolls 6: 0 -> 6, rolls again
Rohan rolls 2: 6 -> 8, ladder up to 16
Meera rolls 5: 9 -> 14, snake down to 4
Rohan rolls 3: 16 -> 19, snake down to 7
Meera rolls 4: 4 -> 8, ladder up to 16
Rohan rolls 6: 7 -> 13, rolls again
Rohan rolls 5: 13 -> 18
Meera rolls 5: 21 is past the last square, stays on 16
Rohan rolls 2: 18 -> 20, wins
Winner: Rohan
Meera finished on 16`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Every rule showed up in twelve lines: two ladders, two snakes, two extra turns after a six, an overshoot under the exact-finish rule, and a win. Poor Rohan climbed to 16 and slid from 19 back to 7, then still won.\n\nNow take the same rolls to a home where a six gives no extra turn. Change `new Rules(true, true)` to `new Rules(true, false)`. The rolls land on different players, and Rohan wins on the eighth roll instead of the tenth. Not one line of `Game` changed.\n\n**Change the slip of paper, not the game.**',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      columns: ['Decision', 'Principle or pattern', 'Why'],
      rows: [
        ['The game receives a `Dice`', 'Dependency injection; programming to an interface', 'Tests and demos control every roll. Real play passes a random dice.'],
        ['Two dice classes behind one interface', 'Strategy (swap the algorithm for one step)', 'A new dice, such as two dice added together, is a new class. `Game` doesn’t change.'],
        ['One `Jump` class, not `Snake` and `Ladder`', 'Avoid inheritance without different behavior', 'Both do the same thing. The direction comes from the numbers.'],
        ['Positions live in `Game`, not `Player`', 'Information expert', 'A position only means something inside one game.'],
        ['The board checks jumps in its constructor', 'Fail fast', 'A broken board is refused at setup, not halfway through a game.'],
        ['Jumps in a map from start square', 'Pick the data structure for the question asked', '“Is there a jump here?” is one lookup, on any board size.'],
        ['`Game` returns `TurnResult` and never prints', 'Separate logic from presentation', 'The same game can drive a console, a web page or a test.'],
        ['House rules as a small `Rules` object', 'KISS and YAGNI', 'Two switches cover today’s needs. The extensions show when to go further.'],
      ],
    },
    {
      kind: 'text',
      text: 'Strategy is the pattern behind the dice: one step of the work, the roll, is done by interchangeable objects that share an interface. The full lesson is [Strategy](lesson:strategy).\n\nNot using Strategy for the rules is just as deliberate. A strategy object per rule makes sense once a rule has real logic, as the extensions show. For two yes-or-no switches, it would be extra classes with nothing in them. [DRY, KISS, YAGNI](lesson:dry-kiss-yagni) discusses this kind of restraint.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'On Nani’s floor, or on one phone passed around, the game is turn-based and runs on one thread. Played online, the same rule as in tic-tac-toe applies: only one `playTurn` at a time per game, using a lock or a queue for each game. Games share nothing, so they never block each other.\n\nOnline play adds one rule that belongs to dice games: roll on the server. If the phone sends its own roll, a modified app can send a 6 every time. The server owns the `Dice`, and the phone only asks for a turn.',
    },
    {
      kind: 'table',
      columns: ['Edge case', 'What the design does'],
      rows: [
        ['A jump from a square to itself', 'The `Jump` constructor refuses it.'],
        ['A jump starting off the board or on the last square, or ending off the board', 'The `Board` constructor refuses it.'],
        ['Two jumps on one square, or a jump ending where another starts', 'The `Board` constructor refuses it, so there are no chains or loops.'],
        ['Fewer than two players, or the same player twice', 'The `Game` constructor refuses it.'],
        ['A roll past the last square', 'The exact-finish rule decides: stay put, or finish.'],
        ['A dice that returns 0 or less', '`playTurn` throws before moving anyone.'],
        ['A turn after the game is over', '`playTurn` throws `IllegalStateException`.'],
        ['Two players on one square', 'Allowed. Each position is tracked separately.'],
      ],
    },
    {
      kind: 'think',
      question: 'Can a board pass all our checks and still make a game that never ends?',
      answer: 'Yes. Take a 20-square board with exact finish and a six-sided dice. Unless a ladder ends on 20, a player can only finish from squares 14 to 19. Put a snake’s head on each of those six squares, add no ladder to 20, and nobody can ever stand there, so nobody can win. Every check in `Board` still passes.\n\nA production version could check, when the board is built, that the last square can be reached from the start. It could also stop after a set number of turns and call it a draw. If the last square can be reached from every square a player can stand on, a fair dice ends the game eventually: the chance of it going on forever is zero, even if one game runs long.',
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**Three sixes in a row.** This is Priya’s rule, and Arjun’s house has a harsher version. `Game` keeps two more facts: how many sixes the current player has rolled in a row, and where they stood when the turn began. On the third six, it applies the house’s penalty. The penalty differs from home to home, so it becomes a small interface with one class per version, such as `CancelTurn` (back to where the turn began) and `BackToStart` (back to 0). `Rules` holds whichever one this family uses.',
        '**Finish rules with real logic,** such as “bounce back from the end by the extra amount”. A yes-or-no switch no longer fits. Replace `isExactFinish()` with a `FinishRule` interface that has `int resolve(int from, int roll, int last)`, with one class per variant: exact finish, finish anyway, bounce back. That’s the Strategy pattern again.',
        '**Two dice added together.** Write a `SumOfDice` class that implements `Dice` and holds two other dice. `Game` doesn’t change, and the “extra turn on six” rule still reads the total. Building a new behavior by combining objects like this is [Composition Over Inheritance](lesson:composition-over-inheritance).',
        '**Special squares,** such as “miss a turn” or “roll again”. Generalize `Jump` into a `SquareEffect` interface with an `apply` method, and keep the board’s map from square to effect. A jump becomes one effect among several, chosen at run time through [Polymorphism](lesson:polymorphism).',
      ],
    },
    {
      kind: 'text',
      text: 'In each case, one or two new classes appear, and `Game` changes in one small, predictable place, if at all. That’s what lets four cousins from four homes play on one program. The next project, [Parking Lot](lesson:project-parking-lot), uses the same strategy idea for choosing a spot and setting a price.',
    },
  ],
  takeaways: [
    'Code that depends on chance must not create its own randomness. Inject a `Dice` so tests can fix every roll.',
    'A snake and a ladder behave the same way, so one `Jump` class is enough. Don’t add subclasses that differ only in data.',
    'Check the board once, in its constructor, so a broken layout can never be played.',
    'Keep game state in the game: positions belong to `Game`, not to `Player`.',
    'Return results instead of printing them, so the same logic can serve a console, a screen or a test.',
    'House rules change from home to home: start them as simple switches, and move to a strategy per rule only when a rule needs real logic.',
  ],
  explainIt:
    'I would model a `Board` with a size and a map from square to `Jump`, where a jump covers both snakes and ladders because they behave the same. The `Game` holds the players, their positions, the current turn and a `Rules` object for house rules such as exact finish and an extra turn on a six. Each `playTurn` rolls the dice, computes the target square, applies the overshoot rule or a jump, moves the player, and returns a `TurnResult` instead of printing.\n\nThe dice is a `Dice` interface injected through the constructor: a `RandomDice` for play and a `ScriptedDice` for tests, so every test is repeatable. The board checks its jumps when it is built, refusing chains and jumps off the board. Online, I would roll on the server and process one turn at a time per game.',
  references: [
    {
      title: 'Strategy',
      url: 'https://refactoring.guru/design-patterns/strategy',
      source: 'Refactoring.Guru',
      note: 'The pattern behind the swappable dice, with diagrams and examples in many languages.',
    },
    {
      title: 'Random (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Random.html',
      source: 'Oracle Java SE 21 API documentation',
      note: 'How seeds make Java’s random numbers repeatable, and what `nextInt(bound)` returns.',
    },
    {
      title: 'Math.random()',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random',
      source: 'MDN Web Docs',
      note: 'The JavaScript random function, its range, and why its seed cannot be set.',
    },
  ],
});
