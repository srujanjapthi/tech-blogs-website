import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const cGame: DiagramNode = {
  id: 'game',
  label: 'Game',
  kind: 'class',
  x: 140,
  y: 72,
  members: ['- turn: Color', '- status: GameStatus', '---', '+ makeMove(from, to): Move', '+ getStatus(): GameStatus'],
  info: '**Game** runs the match: whose turn it is, whether a move is legal, and whether the game has ended in check, checkmate or stalemate.',
};

const cMove: DiagramNode = {
  id: 'move',
  label: 'Move',
  kind: 'class',
  x: 410,
  y: 72,
  members: ['- from: Square', '- to: Square', '---', '+ isCapture(): boolean', '+ toString(): String'],
  hidden: true,
  info: '**Move** records one move that was played: from where, to where, which piece, and what it captured, if anything.',
};

const cView: DiagramNode = {
  id: 'view',
  label: 'BoardView',
  kind: 'class',
  stereotype: 'interface',
  x: 640,
  y: 72,
  members: ['+ isEmpty(s: Square): boolean', '+ colorAt(s: Square): Optional<Color>', '+ isPathClear(from, to): boolean'],
  hidden: true,
  info: '**BoardView** is the read-only side of the board: the only questions a piece may ask. It has no method that moves anything.',
};

const cBoard: DiagramNode = {
  id: 'board',
  label: 'Board',
  kind: 'class',
  x: 150,
  y: 276,
  members: ['- grid: Piece[8][8]', '---', '+ getPiece(s: Square): Optional<Piece>', '+ movePiece(from, to): Optional<Piece>', '+ isInCheck(c: Color): boolean', '+ copy(): Board'],
  hidden: true,
  info: '**Board** holds an 8 x 8 grid of pieces. It moves pieces, answers questions about squares, finds out whether a king is attacked, and can copy itself.',
};

const cPiece: DiagramNode = {
  id: 'piece',
  label: 'Piece',
  kind: 'class',
  stereotype: 'abstract',
  x: 560,
  y: 276,
  members: ['- color: Color', '---', '+ canMove(b, from, to): boolean', '# abstract canReach(b, from, to): boolean'],
  hidden: true,
  info: '**Piece** is abstract: there is no such thing as a plain piece. It checks the rules every piece shares, then asks its subclass for the movement pattern.',
};

const leaf = (id: string, label: string, x: number, info: string): DiagramNode => ({
  id,
  label,
  kind: 'class',
  x,
  y: 460,
  members: [],
  hidden: true,
  info,
});

const cKing = leaf('king', 'King', 68, '**King**: one square in any direction.');
const cQueen = leaf('queen', 'Queen', 201, '**Queen**: any distance along a file, rank or diagonal, if the path is clear.');
const cRook = leaf('rook', 'Rook', 334, '**Rook**: any distance along a file or rank, if the path is clear.');
const cBishop = leaf('bishop', 'Bishop', 467, '**Bishop**: any distance along a diagonal, if the path is clear.');
const cKnight = leaf('knight', 'Knight', 600, '**Knight**: two squares one way and one square the other. It jumps, so nothing blocks it.');
const cPawn = leaf('pawn', 'Pawn', 733, '**Pawn**: one square forward onto an empty square, two from its starting square, and captures one square diagonally forward.');

/* ---------- Diagrams 2 and 3: runtime ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the demo',
  kind: 'generic',
  x: 90,
  y: 200,
  w: 140,
  info: 'The demo program, playing the moves of Arjun and Priya’s game.',
};

const rGame: DiagramNode = {
  id: 'rgame',
  label: 'game: Game',
  kind: 'object',
  x: 300,
  y: 200,
  w: 160,
  info: 'The game object, playing grandma’s part. It owns the rules that involve more than one piece: turns, check, checkmate and stalemate.',
};

const rBoard: DiagramNode = {
  id: 'rboard',
  label: 'board: Board',
  kind: 'object',
  x: 580,
  y: 70,
  w: 170,
  info: 'The real board: the position everyone sees.',
};

const rQueen: DiagramNode = {
  id: 'rpiece',
  label: 'queen: Queen',
  kind: 'object',
  x: 580,
  y: 200,
  w: 170,
  info: 'Arjun’s white queen, standing on h5.',
};

const rPawn: DiagramNode = {
  id: 'rpiece',
  label: 'pawn: Pawn',
  kind: 'object',
  x: 580,
  y: 200,
  w: 170,
  info: 'Priya’s black pawn on f7. It stands between her king on e8 and Arjun’s queen on h5.',
};

const rTrial: DiagramNode = {
  id: 'rtrial',
  label: 'trial: Board',
  kind: 'object',
  x: 580,
  y: 330,
  w: 170,
  hidden: true,
  info: 'A throwaway copy of the board. The game tries the move here and looks at the result, the way grandma tries a move in her head, without touching the real position.',
};

const rRook: DiagramNode = {
  id: 'rpiece',
  label: 'rook: Rook',
  kind: 'object',
  x: 580,
  y: 200,
  w: 170,
  info: 'Arjun’s white rook in the a1 corner. His own pawn on a2 stands right in front of it.',
};

const RUNTIME_EDGES = [
  { id: 'c-g', from: 'code', to: 'rgame' },
  { id: 'g-b', from: 'rgame', to: 'rboard' },
  { id: 'g-p', from: 'rgame', to: 'rpiece' },
  { id: 'p-b', from: 'rpiece', to: 'rboard' },
  { id: 'g-t', from: 'rgame', to: 'rtrial', hidden: true },
];

const BEFORE_MATE = '8 r . b q k b . r\n7 p p p p . p p p\n6 . . n . . n . .\n5 . . . . p . . Q\n4 . . B . P . . .\n3 . . . . . . . .\n2 P P P P . P P P\n1 R N B . K . N R\n  a b c d e f g h';

const AFTER_MATE = '8 r . b q k b . r\n7 p p p p . Q p p\n6 . . n . . n . .\n5 . . . . p . . .\n4 . . B . P . . .\n3 . . . . . . . .\n2 P P P P . P P P\n1 R N B . K . N R\n  a b c d e f g h';

const BEFORE_PIN = '8 r . b q k b n r\n7 p p p p . p p p\n6 . . n . . . . .\n5 . . . . p . . Q\n4 . . B . P . . .\n3 . . . . . . . .\n2 P P P P . P P P\n1 R N B . K . N R\n  a b c d e f g h';

const START = '8 r n b q k b n r\n7 p p p p p p p p\n6 . . . . . . . .\n5 . . . . . . . .\n4 . . . . . . . .\n3 . . . . . . . .\n2 P P P P P P P P\n1 R N B Q K B N R\n  a b c d e f g h';

const AFTER_E4 = '8 r n b q k b n r\n7 p p p p p p p p\n6 . . . . . . . .\n5 . . . . . . . .\n4 . . . . P . . .\n3 . . . . . . . .\n2 P P P P . P P P\n1 R N B Q K B N R\n  a b c d e f g h';

const TRIAL_PIN ='8 r . b q k b n r\n7 p p p p . . p p\n6 . . n . . p . .\n5 . . . . p . . Q\n4 . . B . P . . .\n3 . . . . . . . .\n2 P P P P . P P P\n1 R N B . K . N R\n  a b c d e f g h';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s the May holidays at grandma’s house in Kochi. Arjun and his cousin Priya have the old wooden chess board out on the verandah: Arjun plays White, Priya Black. Three moves in, Priya reaches for the pawn on f7. "You can’t," says Arjun. "Pawns move forward," says Priya. "It’s my turn, and the square is empty."\n\nGrandma looks up from her newspaper. "Move it, then look at your king." Priya slides the pawn to f6. Now nothing stands between Arjun’s queen on h5 and her king on e8. She puts the pawn back.\n\nThe pawn’s own rule said yes. The whole board said no. A chess program has to be grandma: it must know how every piece moves, and also see what each move does to the whole board.',
    },
    {
      kind: 'text',
      text: 'The tempting first design is one big `isValidMove` method with a `switch` on the piece type and a branch for every rule. It grows with every rule and special case, and each change risks the others. Instead, we give each piece’s movement its own class and keep the rules that need the whole board in one place. **A piece knows how it moves. Only the whole board knows whether the move is legal.**',
    },
    {
      kind: 'callout',
      tone: 'note',
      title: 'Chess in one paragraph',
      text: 'The board has 8 x 8 squares. Columns are **files**, named a to h from White’s left. Rows are **ranks**, numbered 1 to 8 from White’s side. A square is named by file then rank: White’s king starts on e1. White moves first, then the players alternate. A piece **captures** by moving onto a square held by an opponent’s piece, which leaves the board.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Movement rule', meaning: 'How one kind of piece may move: the rook along files and ranks, the knight in an L shape, and so on.' },
        { term: 'Check', meaning: 'A king is in check when an opponent’s piece attacks it: that piece’s movement rule reaches the king’s square. It counts even if moving that piece would expose its own king.' },
        { term: 'Legal move', meaning: 'A move that follows the piece’s movement rule and does not leave the mover’s own king in check.' },
        { term: 'Checkmate', meaning: 'The player to move is in check and has no legal move. That player loses.' },
        { term: 'Stalemate', meaning: 'The player to move is not in check but has no legal move. The game is a draw.' },
        { term: 'Pin', meaning: 'A piece standing between an attacker and its own king. It may not step off that line, because its king would then be in check.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'text',
      text: 'Agree on scope first, following [A method for any design problem](lesson:approach-to-lld-problems). Chess has a long rulebook, and an interviewer wants to see you pick a sensible core.',
    },
    {
      kind: 'table',
      columns: ['Question', 'Answer for this design'],
      rows: [
        ['Two humans at one screen, or online, or against a computer?', 'Two players taking turns through one `Game` object, like the cousins at one board. Online play and computer players are extensions.'],
        ['How are moves entered?', 'As two square names, such as `e2` and `e4`.'],
        ['Must every rule be enforced?', 'Movement, blocking, captures, turns, check, checkmate and stalemate, yes.'],
        ['Special moves?', 'Castling, en passant and pawn promotion are extensions; the end of the lesson shows where each plugs in.'],
        ['Draw rules?', 'Stalemate only. The other draws (agreement, repetition, the fifty-move rule, dead positions) are extensions.'],
        ['Clocks, saving games, undo?', 'Out of scope for the core, discussed at the end.'],
      ],
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'table',
      columns: ['Entity', 'Responsibility', 'On grandma’s verandah'],
      rows: [
        ['`Game`', 'Whose turn it is; validates and applies moves; detects check, checkmate and stalemate; keeps the move history.', 'Grandma, the referee'],
        ['`Board`', 'The 8 x 8 grid: which piece is where, moving pieces, path checks, whether a king is attacked, copying itself.', 'The wooden board and the pieces on it'],
        ['`BoardView`', 'The read-only questions a piece may ask about the board.', 'Looking at the board without touching it'],
        ['`Piece` (abstract)', 'A color and a letter. Checks the rules every piece shares, and leaves the movement pattern to subclasses.', 'Any piece: it never lands on its own side'],
        ['`King`, `Queen`, `Rook`, `Bishop`, `Knight`, `Pawn`', 'One movement rule each.', 'The rule card in the box, one line per piece'],
        ['`Move`', 'One move that was played, for history and display.', 'A line in the notebook where Arjun writes the moves'],
        ['`Square`, `Color`, `GameStatus`', 'Small value types: a board position, `WHITE` or `BLACK`, and `ACTIVE`, `CHECK`, `CHECKMATE` or `STALEMATE`.', '"e4", a side, and grandma’s verdict'],
      ],
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'text',
      text: 'Here’s the design, one piece at a time. Some methods show only parameter names (`b` is the board view); the code has the full types. `Square`, `Color` and `GameStatus` stay out of the picture.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Chess game: classes and relationships',
        width: 800,
        height: 500,
        nodes: [cGame, cMove, cView, cBoard, cPiece, cKing, cQueen, cRook, cBishop, cKnight, cPawn],
        edges: [
          { id: 'game-board', from: 'game', to: 'board', relation: 'aggregation', fromLabel: '1', toLabel: '1', hidden: true },
          { id: 'board-piece', from: 'board', to: 'piece', relation: 'aggregation', toLabel: '*', hidden: true },
          { id: 'king-piece', from: 'king', to: 'piece', relation: 'inherits', hidden: true },
          { id: 'queen-piece', from: 'queen', to: 'piece', relation: 'inherits', hidden: true },
          { id: 'rook-piece', from: 'rook', to: 'piece', relation: 'inherits', hidden: true },
          { id: 'bishop-piece', from: 'bishop', to: 'piece', relation: 'inherits', hidden: true },
          { id: 'knight-piece', from: 'knight', to: 'piece', relation: 'inherits', hidden: true },
          { id: 'pawn-piece', from: 'pawn', to: 'piece', relation: 'inherits', hidden: true },
          { id: 'board-view', from: 'board', to: 'view', relation: 'implements', hidden: true },
          { id: 'piece-view', from: 'piece', to: 'view', relation: 'dependency', hidden: true },
          { id: 'game-move', from: 'game', to: 'move', relation: 'association', fromLabel: '1', toLabel: '0..*', hidden: true },
          { id: 'move-piece', from: 'move', to: 'piece', relation: 'association', hidden: true },
        ],
        steps: [
          {
            title: 'The game',
            caption: '`Game` is what players talk to. It knows whose turn it is and the current status, and `makeMove` is its main operation.',
            focus: ['game'],
          },
          {
            title: 'The game holds a board',
            caption: 'The hollow diamond means aggregation. Usually the game creates the standard starting board, but a board can also be set up outside and handed in. The stalemate demo below does that.',
            show: ['board', 'game-board'],
            focus: ['game', 'board'],
            activeEdges: ['game-board'],
          },
          {
            title: 'The board holds pieces',
            caption: '`Piece` is abstract (its name is in italics), and so is `canReach` (also in italics). The board holds any number of pieces. Copies of the board share the same piece objects, which is safe because a piece never changes.',
            show: ['piece', 'board-piece'],
            focus: ['board', 'piece'],
            activeEdges: ['board-piece'],
          },
          {
            title: 'Three sliding pieces',
            caption: 'Queen, rook and bishop slide any distance along a line, and stop at the first piece in the way. Each is a subclass that overrides `canReach` with its own line rule.',
            show: ['queen', 'rook', 'bishop', 'queen-piece', 'rook-piece', 'bishop-piece'],
            focus: ['piece', 'queen', 'rook', 'bishop'],
            activeEdges: ['queen-piece', 'rook-piece', 'bishop-piece'],
          },
          {
            title: 'King, knight and pawn',
            caption: 'The king steps one square, the knight jumps, and the pawn has the most rules of all. Six subclasses, one movement rule each, and no `switch` on the piece type anywhere.',
            show: ['king', 'knight', 'pawn', 'king-piece', 'knight-piece', 'pawn-piece'],
            focus: ['piece', 'king', 'knight', 'pawn'],
            activeEdges: ['king-piece', 'knight-piece', 'pawn-piece'],
          },
          {
            title: 'A read-only view of the board',
            caption: '`Board` implements the `BoardView` interface: three questions about squares, with no way to move anything.',
            show: ['view', 'board-view'],
            focus: ['board', 'view'],
            activeEdges: ['board-view'],
          },
          {
            title: 'Pieces see only the view',
            caption: 'A piece receives a `BoardView` as a parameter (the dashed arrow). It can ask "is this square empty?" but cannot move other pieces. The interface also breaks a loop: pieces never mention `Board`.',
            show: ['piece-view'],
            focus: ['piece', 'view'],
            activeEdges: ['piece-view'],
          },
          {
            title: 'The history of moves',
            caption: 'The game keeps every `Move` played, oldest first. Each move refers to the piece that moved (and the one it captured, if any), so it can print itself as `Qh5xf7`.',
            show: ['move', 'game-move', 'move-piece'],
            focus: ['game', 'move', 'piece'],
            activeEdges: ['game-move', 'move-piece'],
          },
          {
            title: 'Who knows what',
            caption: 'Pieces know movement. The board knows positions. The game knows the rules that need the whole position: turns, check, checkmate and stalemate. Each rule lives in exactly one class.',
            activeEdges: ['game-board', 'board-piece', 'piece-view'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flow: a move that would expose the king' },
    {
      kind: 'text',
      text: 'Here’s Priya’s pawn move from the verandah, as the program sees it. The move follows the pawn’s movement rule, but it’s illegal: the pawn on f7 is the only thing between Arjun’s queen and Priya’s king.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'makeMove("f7", "f6") is rejected',
        width: 800,
        height: 400,
        nodes: [rCode, rGame, rBoard, rPawn, rTrial],
        edges: RUNTIME_EDGES,
        steps: [
          {
            title: 'The position',
            caption: 'Arjun (White) has just played Bc4. His queen on h5 and Priya’s king on e8 sit on one diagonal, with only the pawn on f7 and an empty g6 between them. Uppercase letters are White’s pieces, lowercase are Black’s, and dots are empty squares.',
            focus: ['rgame', 'rboard'],
            inspect: [{ label: 'board', content: BEFORE_PIN, language: 'text' }],
          },
          {
            title: 'Priya asks to move the pawn',
            caption: 'Your code calls `makeMove("f7", "f6")`. The game isn’t over, and both square names are valid.',
            focus: ['code', 'rgame'],
            activeEdges: ['c-g'],
            packets: [{ path: ['code', 'rgame'], label: 'makeMove(f7, f6)' }],
          },
          {
            title: 'What is on f7?',
            caption: 'The game asks the board for the piece on f7. It’s a black pawn, and it’s Black’s turn, so the game goes on.',
            focus: ['rgame', 'rboard'],
            activeEdges: ['g-b'],
            packets: [
              { path: ['rgame', 'rboard'], label: 'getPiece(f7)' },
              { path: ['rboard', 'rgame'], label: 'Pawn(BLACK)', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Can the pawn get there?',
            caption: 'The game asks the pawn, passing the board as a `BoardView`.',
            focus: ['rgame', 'rpiece'],
            activeEdges: ['g-p'],
            packets: [{ path: ['rgame', 'rpiece'], label: 'canMove(b, f7, f6)' }],
          },
          {
            title: 'Not an own piece',
            caption: 'First the rule every piece shares. f6 holds no piece at all, so it can’t hold one of Black’s own.',
            focus: ['rpiece', 'rboard'],
            activeEdges: ['p-b'],
            packets: [
              { path: ['rpiece', 'rboard'], label: 'colorAt(f6)' },
              { path: ['rboard', 'rpiece'], label: 'empty', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'One square forward',
            caption: 'Then the pawn’s own rule. A black pawn moves toward rank 1, and f6 is one square forward from f7. A step forward needs an empty square, and f6 is empty.',
            focus: ['rpiece', 'rboard'],
            activeEdges: ['p-b'],
            packets: [
              { path: ['rpiece', 'rboard'], label: 'isEmpty(f6)' },
              { path: ['rboard', 'rpiece'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The pawn says yes',
            caption: 'The pawn answers `true`. That was Priya’s argument, and the pawn agrees. Whether the move is legal is still the game’s question.',
            focus: ['rgame', 'rpiece'],
            activeEdges: ['g-p'],
            packets: [{ path: ['rpiece', 'rgame'], label: 'true', tone: 'response' }],
          },
          {
            title: 'Copy the board',
            caption: 'Grandma’s advice, in code. The game notes the mover’s color, Black, and asks the board for a copy. The copy has its own grid but shares the piece objects.',
            show: ['rtrial', 'g-t'],
            focus: ['rgame', 'rboard'],
            activeEdges: ['g-b'],
            packets: [
              { path: ['rgame', 'rboard'], label: 'copy()' },
              { path: ['rboard', 'rgame'], label: 'trial', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Try it on the copy',
            caption: 'The game moves the pawn on the copy. Nothing is captured. Now nothing stands between the queen and the king.',
            focus: ['rgame', 'rtrial'],
            activeEdges: ['g-t'],
            packets: [
              { path: ['rgame', 'rtrial'], label: 'movePiece(f7, f6)' },
              { path: ['rtrial', 'rgame'], label: 'no capture', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'trial', content: TRIAL_PIN, language: 'text' }],
          },
          {
            title: 'The king would be in check',
            caption: 'On the copy, the queen can now reach e8 through g6 and f7. So Black’s king would be in check after its own move.',
            focus: ['rgame', 'rtrial'],
            activeEdges: ['g-t'],
            nodeState: { rtrial: { tone: 'error', badge: 'e8 attacked' } },
            packets: [
              { path: ['rgame', 'rtrial'], label: 'isInCheck(BLACK)' },
              { path: ['rtrial', 'rgame'], label: 'true', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'Rejected',
            caption: 'The game throws an exception and changes nothing: same board, still Black’s turn. The copy is simply dropped. The pawn is pinned: its own rule said yes, and the whole board said no.',
            focus: ['code', 'rgame'],
            activeEdges: ['c-g'],
            packets: [{ path: ['rgame', 'code'], label: 'exception', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'rejected: illegal move: f7-f6 leaves the king in check', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flow: a capture that ends the game' },
    {
      kind: 'text',
      text: 'Priya plays her knight to f6 instead, and walks into a famous trap called Scholar’s mate: 1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7. Follow the last move, Arjun’s queen taking the pawn on f7. This time we also look inside the piece’s answer.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'makeMove("h5", "f7")',
        width: 800,
        height: 400,
        nodes: [rCode, rGame, rBoard, rQueen, rTrial],
        edges: RUNTIME_EDGES,
        steps: [
          {
            title: 'The position',
            caption: 'Priya has just played Nf6, and it’s Arjun’s move. The queen on h5 and the bishop on c4 both aim at f7.',
            focus: ['rgame', 'rboard'],
            inspect: [{ label: 'board', content: BEFORE_MATE, language: 'text' }],
          },
          {
            title: 'White asks to move',
            caption: 'Your code calls `makeMove("h5", "f7")`. The game parses the two square names and checks that the game is not over.',
            focus: ['code', 'rgame'],
            activeEdges: ['c-g'],
            packets: [{ path: ['code', 'rgame'], label: 'makeMove(h5, f7)' }],
          },
          {
            title: 'What is on h5?',
            caption: 'The game asks the board for the piece on h5. It is a white queen, and it is White’s turn, so the game continues.',
            focus: ['rgame', 'rboard'],
            activeEdges: ['g-b'],
            packets: [
              { path: ['rgame', 'rboard'], label: 'getPiece(h5)' },
              { path: ['rboard', 'rgame'], label: 'Queen(WHITE)', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Can the queen get there?',
            caption: 'The game asks the queen, passing the board as a `BoardView`. It does not know or care which kind of piece it is talking to.',
            focus: ['rgame', 'rpiece'],
            activeEdges: ['g-p'],
            packets: [{ path: ['rgame', 'rpiece'], label: 'canMove(b, h5, f7)' }],
          },
          {
            title: 'Not an own piece',
            caption: 'First the rule every piece shares: the target must not hold a piece of the mover’s color. f7 holds a black pawn, so a capture is allowed.',
            focus: ['rpiece', 'rboard'],
            activeEdges: ['p-b'],
            packets: [
              { path: ['rpiece', 'rboard'], label: 'colorAt(f7)' },
              { path: ['rboard', 'rpiece'], label: 'BLACK', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Is the diagonal clear?',
            caption: 'Then the queen’s own rule. h5 to f7 is two files left and two ranks up: a diagonal. The only square between them, g6, must be empty, and it is.',
            focus: ['rpiece', 'rboard'],
            activeEdges: ['p-b'],
            packets: [
              { path: ['rpiece', 'rboard'], label: 'isPathClear(h5,f7)' },
              { path: ['rboard', 'rpiece'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The queen can reach f7',
            caption: 'The queen answers `true`. Its movement rule is satisfied. Whether the move is legal is still the game’s question.',
            focus: ['rgame', 'rpiece'],
            activeEdges: ['g-p'],
            packets: [{ path: ['rpiece', 'rgame'], label: 'true', tone: 'response' }],
          },
          {
            title: 'Try it on a copy',
            caption: 'As with Priya’s pawn, the game makes the move on a copy and asks whether the mover’s own king, White’s, is now in check. It isn’t. The real board was never touched.',
            show: ['rtrial', 'g-t'],
            focus: ['rgame', 'rtrial'],
            activeEdges: ['g-t'],
            packets: [
              { path: ['rgame', 'rtrial'], label: 'isInCheck(WHITE)' },
              { path: ['rtrial', 'rgame'], label: 'false', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Play the move',
            caption: 'The move is legal. The game moves the queen on the real board, which returns the captured pawn. The game records a `Move` and passes the turn to Black.',
            focus: ['rgame', 'rboard'],
            activeEdges: ['g-b'],
            nodeState: { rgame: { tone: 'busy', badge: 'turn: BLACK' } },
            packets: [
              { path: ['rgame', 'rboard'], label: 'movePiece(h5, f7)' },
              { path: ['rboard', 'rgame'], label: 'Pawn(BLACK)', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'board', content: AFTER_MATE, language: 'text' }],
          },
          {
            title: 'Is Black in check?',
            caption: 'The game now evaluates the position for Black. The queen on f7 attacks the king on e8, so Black is in check.',
            focus: ['rgame', 'rboard'],
            activeEdges: ['g-b'],
            nodeState: { rboard: { tone: 'warn', badge: 'e8 attacked' } },
            packets: [
              { path: ['rgame', 'rboard'], label: 'isInCheck(BLACK)' },
              { path: ['rboard', 'rgame'], label: 'true', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Any way out?',
            caption: 'The game tries every move Black’s movement rules allow, each on a copy. The king can’t take the queen (the bishop on c4 guards f7), and e7 is attacked. Nothing can capture the queen or block it. No move gets Black out of check.',
            focus: ['rgame'],
            nodeState: { rgame: { tone: 'error', badge: 'no legal move' } },
            inspect: [{ label: 'Black’s options', content: 'Kxf7  illegal: f7 is guarded by the bishop on c4\nKe7   illegal: attacked by the queen\nd8, f8, d7: blocked by Black’s own pieces\nany other move: the king stays in check', language: 'text' }],
          },
          {
            title: 'Checkmate',
            caption: 'In check with no legal move is checkmate. The game returns the move, and its status is now `CHECKMATE`, with White as the winner. Arjun wins, and grandma calls it before either cousin can argue.',
            focus: ['code', 'rgame'],
            activeEdges: ['c-g'],
            nodeState: { rgame: { tone: 'ok', badge: 'CHECKMATE' } },
            packets: [{ path: ['rgame', 'code'], label: 'Qh5xf7', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Qh5xf7  CHECKMATE', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'Now the code, smallest pieces first. `Color` has two values and a helper for the other side.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Color.java',
      caption: 'The two sides.',
      code: `public enum Color {
    WHITE, BLACK;

    public Color opposite() {
        return this == WHITE ? BLACK : WHITE;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'color.ts',
          code: `type Color = 'WHITE' | 'BLACK';

function opposite(color: Color): Color {
  return color === 'WHITE' ? 'BLACK' : 'WHITE';
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Square` is a value object: two squares with the same file and rank are equal. Inside, files and ranks are numbers from 0 to 7, so `e4` is file 4, rank 3. The constructor refuses anything off the board, so no other class has to check.\n\nIn Java it is a record, which gives `equals` and accessor methods (`file()`, `rank()`) for free. The TypeScript class uses public read-only fields and writes `equals` by hand.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Square.java',
      caption: 'A position on the board, such as e4.',
      code: `import java.util.ArrayList;
import java.util.List;

public record Square(int file, int rank) {
    public Square {
        if (file < 0 || file > 7 || rank < 0 || rank > 7) {
            throw new IllegalArgumentException("not on the board: file " + file + ", rank " + rank);
        }
    }

    /** Parses a name such as "e4": a file from a to h, then a rank from 1 to 8. */
    public static Square of(String name) {
        if (name.length() != 2) {
            throw new IllegalArgumentException("not a square: " + name);
        }
        return new Square(name.charAt(0) - 'a', name.charAt(1) - '1');
    }

    public static List<Square> all() {
        List<Square> squares = new ArrayList<>();
        for (int rank = 0; rank < 8; rank++) {
            for (int file = 0; file < 8; file++) {
                squares.add(new Square(file, rank));
            }
        }
        return squares;
    }

    @Override
    public String toString() {
        return "" + (char) ('a' + file) + (rank + 1);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'square.ts',
          code: `class Square {
  readonly file: number;
  readonly rank: number;

  constructor(file: number, rank: number) {
    if (!Number.isInteger(file) || !Number.isInteger(rank) || file < 0 || file > 7 || rank < 0 || rank > 7) {
      throw new RangeError(\`not on the board: file \${file}, rank \${rank}\`);
    }
    this.file = file;
    this.rank = rank;
  }

  /** Parses a name such as "e4": a file from a to h, then a rank from 1 to 8. */
  static of(name: string): Square {
    if (name.length !== 2) {
      throw new RangeError(\`not a square: \${name}\`);
    }
    return new Square(name.charCodeAt(0) - 'a'.charCodeAt(0), name.charCodeAt(1) - '1'.charCodeAt(0));
  }

  static all(): Square[] {
    const squares: Square[] = [];
    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        squares.push(new Square(file, rank));
      }
    }
    return squares;
  }

  equals(other: Square): boolean {
    return this.file === other.file && this.rank === other.rank;
  }

  toString(): string {
    return String.fromCharCode('a'.charCodeAt(0) + this.file) + (this.rank + 1);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`BoardView` lists the only questions a piece may ask. It mentions squares and colors, never pieces or boards, so it can come before both. This is [Dependency inversion](lesson:dependency-inversion) at small scale: pieces depend on a small abstraction, and `Board` implements it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'BoardView.java',
      caption: 'What a piece may see of the board.',
      code: `import java.util.Optional;

public interface BoardView {
    boolean isEmpty(Square square);

    /** The color of the piece on the square, or empty if there is none. */
    Optional<Color> colorAt(Square square);

    /** True if from and to share a file, rank or diagonal and every square between them is empty. */
    boolean isPathClear(Square from, Square to);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'boardView.ts',
          code: `interface BoardView {
  isEmpty(square: Square): boolean;
  /** The color of the piece on the square, or null if there is none. */
  colorAt(square: Square): Color | null;
  /** True if from and to share a file, rank or diagonal and every square between them is empty. */
  isPathClear(from: Square, to: Square): boolean;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Piece` uses the [Template method](lesson:template-method) pattern. The public `canMove` fixes the steps: a piece cannot stay where it is or land on its own side’s piece. Then it calls the abstract `canReach`, which each subclass fills in. Java marks `canMove` `final` so no subclass can skip the shared checks. TypeScript has no `final`, so there the rule is a convention.\n\nThe letter is the standard English one: K, Q, R, B, N for the knight, and P. `getSymbol` follows the common board-printing convention: uppercase for White, lowercase for Black.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Piece.java',
      caption: 'Shared rules first, then the subclass’s movement pattern.',
      code: `public abstract class Piece {
    private final Color color;
    private final char letter;

    protected Piece(Color color, char letter) {
        this.color = color;
        this.letter = letter;
    }

    public Color getColor() {
        return color;
    }

    public char getLetter() {
        return letter;
    }

    public char getSymbol() {
        return color == Color.WHITE ? letter : Character.toLowerCase(letter);
    }

    /** The piece's movement rule. Whether the move leaves the king in check is the game's job. */
    public final boolean canMove(BoardView board, Square from, Square to) {
        if (from.equals(to)) {
            return false;
        }
        if (board.colorAt(to).equals(Optional.of(color))) {
            return false;
        }
        return canReach(board, from, to);
    }

    /** The movement pattern, for a target square that is empty or holds an opponent's piece. */
    protected abstract boolean canReach(BoardView board, Square from, Square to);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'piece.ts',
          code: `abstract class Piece {
  private readonly color: Color;
  private readonly letter: string;

  protected constructor(color: Color, letter: string) {
    this.color = color;
    this.letter = letter;
  }

  getColor(): Color {
    return this.color;
  }

  getLetter(): string {
    return this.letter;
  }

  getSymbol(): string {
    return this.color === 'WHITE' ? this.letter : this.letter.toLowerCase();
  }

  /** The piece's movement rule. Whether the move leaves the king in check is the game's job. */
  canMove(board: BoardView, from: Square, to: Square): boolean {
    if (from.equals(to)) {
      return false;
    }
    if (board.colorAt(to) === this.color) {
      return false;
    }
    return this.canReach(board, from, to);
  }

  /** The movement pattern, for a target square that is empty or holds an opponent's piece. */
  protected abstract canReach(board: BoardView, from: Square, to: Square): boolean;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the six pieces: the rule card in the box, one class per line. Each is a few lines long, because the shared checks already happened. The king may move to any adjoining square: at most one file and one rank away.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'King.java',
      caption: 'One square in any direction.',
      code: `public class King extends Piece {
    public King(Color color) {
        super(color, 'K');
    }

    @Override
    protected boolean canReach(BoardView board, Square from, Square to) {
        int files = Math.abs(to.file() - from.file());
        int ranks = Math.abs(to.rank() - from.rank());
        return files <= 1 && ranks <= 1;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'king.ts',
          code: `class King extends Piece {
  constructor(color: Color) {
    super(color, 'K');
  }

  protected canReach(_board: BoardView, from: Square, to: Square): boolean {
    const files = Math.abs(to.file - from.file);
    const ranks = Math.abs(to.rank - from.rank);
    return files <= 1 && ranks <= 1;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The queen moves along a file (same file), a rank (same rank) or a diagonal (as many files as ranks), and may not jump over anything in between.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Queen.java',
      caption: 'Any distance along a file, rank or diagonal.',
      code: `public class Queen extends Piece {
    public Queen(Color color) {
        super(color, 'Q');
    }

    @Override
    protected boolean canReach(BoardView board, Square from, Square to) {
        int files = Math.abs(to.file() - from.file());
        int ranks = Math.abs(to.rank() - from.rank());
        boolean line = files == 0 || ranks == 0 || files == ranks;
        return line && board.isPathClear(from, to);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'queen.ts',
          code: `class Queen extends Piece {
  constructor(color: Color) {
    super(color, 'Q');
  }

  protected canReach(board: BoardView, from: Square, to: Square): boolean {
    const files = Math.abs(to.file - from.file);
    const ranks = Math.abs(to.rank - from.rank);
    const line = files === 0 || ranks === 0 || files === ranks;
    return line && board.isPathClear(from, to);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The rook is the queen without diagonals.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Rook.java',
      caption: 'Any distance along a file or rank.',
      code: `public class Rook extends Piece {
    public Rook(Color color) {
        super(color, 'R');
    }

    @Override
    protected boolean canReach(BoardView board, Square from, Square to) {
        boolean straight = from.file() == to.file() || from.rank() == to.rank();
        return straight && board.isPathClear(from, to);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'rook.ts',
          code: `class Rook extends Piece {
  constructor(color: Color) {
    super(color, 'R');
  }

  protected canReach(board: BoardView, from: Square, to: Square): boolean {
    const straight = from.file === to.file || from.rank === to.rank;
    return straight && board.isPathClear(from, to);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The bishop is the queen with only diagonals.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Bishop.java',
      caption: 'Any distance along a diagonal.',
      code: `public class Bishop extends Piece {
    public Bishop(Color color) {
        super(color, 'B');
    }

    @Override
    protected boolean canReach(BoardView board, Square from, Square to) {
        boolean diagonal = Math.abs(to.file() - from.file()) == Math.abs(to.rank() - from.rank());
        return diagonal && board.isPathClear(from, to);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'bishop.ts',
          code: `class Bishop extends Piece {
  constructor(color: Color) {
    super(color, 'B');
  }

  protected canReach(board: BoardView, from: Square, to: Square): boolean {
    const diagonal = Math.abs(to.file - from.file) === Math.abs(to.rank - from.rank);
    return diagonal && board.isPathClear(from, to);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The knight moves two squares one way and one square the other. It is the only piece that never calls `isPathClear`: it jumps over whatever stands between.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Knight.java',
      caption: 'An L shape, jumping over pieces.',
      code: `public class Knight extends Piece {
    public Knight(Color color) {
        super(color, 'N');
    }

    @Override
    protected boolean canReach(BoardView board, Square from, Square to) {
        int files = Math.abs(to.file() - from.file());
        int ranks = Math.abs(to.rank() - from.rank());
        return (files == 1 && ranks == 2) || (files == 2 && ranks == 1);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'knight.ts',
          code: `class Knight extends Piece {
  constructor(color: Color) {
    super(color, 'N');
  }

  protected canReach(_board: BoardView, from: Square, to: Square): boolean {
    const files = Math.abs(to.file - from.file);
    const ranks = Math.abs(to.rank - from.rank);
    return (files === 1 && ranks === 2) || (files === 2 && ranks === 1);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The pawn has three cases, and its direction depends on its color: White moves up the ranks, Black down. It moves one square forward onto an empty square. From its starting rank it may move two, if both squares are empty. It captures one square diagonally forward, and only when an opponent’s piece is there. The shared check in `Piece` already excluded the pawn’s own side, so "a piece is there" is enough.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Pawn.java',
      caption: 'Forward to move, diagonally to capture.',
      code: `public class Pawn extends Piece {
    public Pawn(Color color) {
        super(color, 'P');
    }

    @Override
    protected boolean canReach(BoardView board, Square from, Square to) {
        int forward = getColor() == Color.WHITE ? 1 : -1;
        int startRank = getColor() == Color.WHITE ? 1 : 6;
        int files = to.file() - from.file();
        int ranks = to.rank() - from.rank();
        if (files == 0 && ranks == forward) {
            return board.isEmpty(to);
        }
        if (files == 0 && ranks == 2 * forward && from.rank() == startRank) {
            return board.isEmpty(to) && board.isPathClear(from, to);
        }
        if (Math.abs(files) == 1 && ranks == forward) {
            return !board.isEmpty(to);
        }
        return false;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'pawn.ts',
          code: `class Pawn extends Piece {
  constructor(color: Color) {
    super(color, 'P');
  }

  protected canReach(board: BoardView, from: Square, to: Square): boolean {
    const forward = this.getColor() === 'WHITE' ? 1 : -1;
    const startRank = this.getColor() === 'WHITE' ? 1 : 6;
    const files = to.file - from.file;
    const ranks = to.rank - from.rank;
    if (files === 0 && ranks === forward) {
      return board.isEmpty(to);
    }
    if (files === 0 && ranks === 2 * forward && from.rank === startRank) {
      return board.isEmpty(to) && board.isPathClear(from, to);
    }
    if (Math.abs(files) === 1 && ranks === forward) {
      return !board.isEmpty(to);
    }
    return false;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Move` is one line in Arjun’s notebook: a move that was played. Its `toString` uses long algebraic notation, which names both squares: `e2-e4` for a move, `Qh5xf7` for a capture. Pawn moves get no letter. The captured piece may be missing, so Java returns it as an `Optional` and TypeScript as `Piece | null`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Move.java',
      caption: 'One move, as it goes into the history.',
      code: `public final class Move {
    private final Square from;
    private final Square to;
    private final Piece piece;
    private final Piece captured;

    public Move(Square from, Square to, Piece piece, Piece captured) {
        this.from = from;
        this.to = to;
        this.piece = piece;
        this.captured = captured;
    }

    public Square getFrom() {
        return from;
    }

    public Square getTo() {
        return to;
    }

    public Piece getPiece() {
        return piece;
    }

    public Optional<Piece> getCaptured() {
        return Optional.ofNullable(captured);
    }

    public boolean isCapture() {
        return captured != null;
    }

    @Override
    public String toString() {
        String letter = piece.getLetter() == 'P' ? "" : String.valueOf(piece.getLetter());
        return letter + from + (isCapture() ? "x" : "-") + to;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'move.ts',
          code: `class Move {
  private readonly from: Square;
  private readonly to: Square;
  private readonly piece: Piece;
  private readonly captured: Piece | null;

  constructor(from: Square, to: Square, piece: Piece, captured: Piece | null) {
    this.from = from;
    this.to = to;
    this.piece = piece;
    this.captured = captured;
  }

  getFrom(): Square {
    return this.from;
  }

  getTo(): Square {
    return this.to;
  }

  getPiece(): Piece {
    return this.piece;
  }

  getCaptured(): Piece | null {
    return this.captured;
  }

  isCapture(): boolean {
    return this.captured !== null;
  }

  toString(): string {
    const letter = this.piece.getLetter() === 'P' ? '' : this.piece.getLetter();
    return \`\${letter}\${this.from}\${this.isCapture() ? 'x' : '-'}\${this.to}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Board` is the largest class. Read it in three parts:',
    },
    {
      kind: 'list',
      items: [
        '**Setting up and moving:** `standard()` builds the starting position, `place` puts a piece on a square, and `movePiece` moves one and returns whatever it captured.',
        '**The `BoardView` questions:** `isEmpty`, `colorAt`, and `isPathClear`, which walks one square at a time from `from` toward `to` and fails at the first piece in the way.',
        '**Check:** `isAttackedBy` asks every piece of one color whether it could move to a square. `isInCheck` runs that on the king’s square. It is only used on a king’s square, which is never empty, so a pawn’s diagonal capture rule gives the right answer there.',
      ],
    },
    {
      kind: 'text',
      text: '`copy` makes a new grid but shares the piece objects. That is safe only because pieces never change after they are created. If a piece gained changing state (such as "has this rook moved yet?" for castling), the copy would have to copy the pieces too. [Prototype](lesson:prototype) covers this shallow versus deep copy trap.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Board.java',
      caption: 'The grid of pieces, and the questions only the whole board can answer.',
      code: `public class Board implements BoardView {
    private final Piece[][] grid = new Piece[8][8];

    public static Board standard() {
        Board board = new Board();
        for (int file = 0; file < 8; file++) {
            board.place(new Square(file, 0), backRankPiece(file, Color.WHITE));
            board.place(new Square(file, 1), new Pawn(Color.WHITE));
            board.place(new Square(file, 6), new Pawn(Color.BLACK));
            board.place(new Square(file, 7), backRankPiece(file, Color.BLACK));
        }
        return board;
    }

    public Optional<Piece> getPiece(Square square) {
        return Optional.ofNullable(grid[square.file()][square.rank()]);
    }

    public void place(Square square, Piece piece) {
        grid[square.file()][square.rank()] = piece;
    }

    /** Moves the piece and returns the piece it captured, if any. */
    public Optional<Piece> movePiece(Square from, Square to) {
        Piece piece = grid[from.file()][from.rank()];
        if (piece == null) {
            throw new IllegalArgumentException("no piece on " + from);
        }
        Piece captured = grid[to.file()][to.rank()];
        grid[to.file()][to.rank()] = piece;
        grid[from.file()][from.rank()] = null;
        return Optional.ofNullable(captured);
    }

    @Override
    public boolean isEmpty(Square square) {
        return grid[square.file()][square.rank()] == null;
    }

    @Override
    public Optional<Color> colorAt(Square square) {
        return getPiece(square).map(Piece::getColor);
    }

    @Override
    public boolean isPathClear(Square from, Square to) {
        int files = to.file() - from.file();
        int ranks = to.rank() - from.rank();
        if (files != 0 && ranks != 0 && Math.abs(files) != Math.abs(ranks)) {
            return false;
        }
        int fileStep = Integer.signum(files);
        int rankStep = Integer.signum(ranks);
        int file = from.file() + fileStep;
        int rank = from.rank() + rankStep;
        while (file != to.file() || rank != to.rank()) {
            if (grid[file][rank] != null) {
                return false;
            }
            file += fileStep;
            rank += rankStep;
        }
        return true;
    }

    public List<Square> squaresOf(Color color) {
        return Square.all().stream().filter(s -> colorAt(s).equals(Optional.of(color))).toList();
    }

    /** True if any piece of the attacker's color could move to the target square. */
    public boolean isAttackedBy(Square target, Color attacker) {
        for (Square from : squaresOf(attacker)) {
            if (getPiece(from).orElseThrow().canMove(this, from, target)) {
                return true;
            }
        }
        return false;
    }

    public boolean isInCheck(Color color) {
        return isAttackedBy(findKing(color), color.opposite());
    }

    /** A copy for trying out a move. Pieces never change, so the copy can share them. */
    public Board copy() {
        Board copy = new Board();
        for (int file = 0; file < 8; file++) {
            copy.grid[file] = grid[file].clone();
        }
        return copy;
    }

    @Override
    public String toString() {
        StringBuilder text = new StringBuilder();
        for (int rank = 7; rank >= 0; rank--) {
            text.append(rank + 1);
            for (int file = 0; file < 8; file++) {
                Piece piece = grid[file][rank];
                text.append(' ').append(piece == null ? '.' : piece.getSymbol());
            }
            text.append('\\n');
        }
        return text.append("  a b c d e f g h").toString();
    }

    private Square findKing(Color color) {
        for (Square square : squaresOf(color)) {
            if (getPiece(square).orElseThrow() instanceof King) {
                return square;
            }
        }
        throw new IllegalStateException("no " + color + " king on the board");
    }

    private static Piece backRankPiece(int file, Color color) {
        return switch (file) {
            case 0, 7 -> new Rook(color);
            case 1, 6 -> new Knight(color);
            case 2, 5 -> new Bishop(color);
            case 3 -> new Queen(color);
            default -> new King(color);
        };
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'board.ts',
          code: `class Board implements BoardView {
  private readonly grid: (Piece | null)[][] = Array.from({ length: 8 }, () => new Array<Piece | null>(8).fill(null));

  static standard(): Board {
    const board = new Board();
    for (let file = 0; file < 8; file++) {
      board.place(new Square(file, 0), Board.backRankPiece(file, 'WHITE'));
      board.place(new Square(file, 1), new Pawn('WHITE'));
      board.place(new Square(file, 6), new Pawn('BLACK'));
      board.place(new Square(file, 7), Board.backRankPiece(file, 'BLACK'));
    }
    return board;
  }

  getPiece(square: Square): Piece | null {
    return this.grid[square.file]![square.rank] ?? null;
  }

  place(square: Square, piece: Piece): void {
    this.grid[square.file]![square.rank] = piece;
  }

  /** Moves the piece and returns the piece it captured, if any. */
  movePiece(from: Square, to: Square): Piece | null {
    const piece = this.getPiece(from);
    if (piece === null) {
      throw new RangeError(\`no piece on \${from}\`);
    }
    const captured = this.getPiece(to);
    this.grid[to.file]![to.rank] = piece;
    this.grid[from.file]![from.rank] = null;
    return captured;
  }

  isEmpty(square: Square): boolean {
    return this.getPiece(square) === null;
  }

  colorAt(square: Square): Color | null {
    return this.getPiece(square)?.getColor() ?? null;
  }

  isPathClear(from: Square, to: Square): boolean {
    const files = to.file - from.file;
    const ranks = to.rank - from.rank;
    if (files !== 0 && ranks !== 0 && Math.abs(files) !== Math.abs(ranks)) {
      return false;
    }
    const fileStep = Math.sign(files);
    const rankStep = Math.sign(ranks);
    let file = from.file + fileStep;
    let rank = from.rank + rankStep;
    while (file !== to.file || rank !== to.rank) {
      if (this.grid[file]![rank] !== null) {
        return false;
      }
      file += fileStep;
      rank += rankStep;
    }
    return true;
  }

  squaresOf(color: Color): Square[] {
    return Square.all().filter((s) => this.colorAt(s) === color);
  }

  /** True if any piece of the attacker's color could move to the target square. */
  isAttackedBy(target: Square, attacker: Color): boolean {
    return this.squaresOf(attacker).some((from) => this.getPiece(from)!.canMove(this, from, target));
  }

  isInCheck(color: Color): boolean {
    return this.isAttackedBy(this.findKing(color), opposite(color));
  }

  /** A copy for trying out a move. Pieces never change, so the copy can share them. */
  copy(): Board {
    const copy = new Board();
    for (let file = 0; file < 8; file++) {
      copy.grid[file] = [...this.grid[file]!];
    }
    return copy;
  }

  toString(): string {
    const lines: string[] = [];
    for (let rank = 7; rank >= 0; rank--) {
      let line = String(rank + 1);
      for (let file = 0; file < 8; file++) {
        line += ' ' + (this.grid[file]![rank]?.getSymbol() ?? '.');
      }
      lines.push(line);
    }
    lines.push('  a b c d e f g h');
    return lines.join('\\n');
  }

  private findKing(color: Color): Square {
    const square = this.squaresOf(color).find((s) => this.getPiece(s) instanceof King);
    if (square === undefined) {
      throw new Error(\`no \${color} king on the board\`);
    }
    return square;
  }

  private static backRankPiece(file: number, color: Color): Piece {
    switch (file) {
      case 0:
      case 7:
        return new Rook(color);
      case 1:
      case 6:
        return new Knight(color);
      case 2:
      case 5:
        return new Bishop(color);
      case 3:
        return new Queen(color);
      default:
        return new King(color);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`findKing` asks `instanceof King`. That is usually a smell (see [Polymorphism](lesson:polymorphism)), but here the question really is about one kind of piece: the rules of check exist only for kings.\n\n`GameStatus` is grandma’s verdict after each move, always from the side of the player who moves next.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'GameStatus.java',
      caption: 'Where the game stands, for the player to move.',
      code: `public enum GameStatus {
    ACTIVE, CHECK, CHECKMATE, STALEMATE
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'gameStatus.ts',
          code: `type GameStatus = 'ACTIVE' | 'CHECK' | 'CHECKMATE' | 'STALEMATE';`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`Game` is grandma. It applies the checks in order, cheapest first: is the game over, is there a piece, is it that player’s turn, can the piece get there, and does the move leave the mover’s king in check. Only then does it touch the board. A rejected move throws an exception and changes nothing.\n\nAfter each move, `evaluate` looks at the position from the next player’s side: in check with no legal move is checkmate, and not in check with no legal move is stalemate. `hasLegalMove` simply tries every piece on every square: at most 16 pieces times 64 squares, and each move the piece’s rule allows is tried on a copy. That is slow for a chess engine, and instant for a game between cousins.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Game.java',
      caption: 'Turns, legality, and the end of the game.',
      code: `public class Game {
    private final Board board;
    private final List<Move> history = new ArrayList<>();
    private Color turn;
    private GameStatus status;

    public Game() {
        this(Board.standard(), Color.WHITE);
    }

    public Game(Board board, Color turn) {
        this.board = board;
        this.turn = turn;
        this.status = evaluate();
    }

    public Move makeMove(String fromName, String toName) {
        if (isOver()) {
            throw new IllegalStateException("the game is over: " + status);
        }
        Square from = Square.of(fromName);
        Square to = Square.of(toName);
        Piece piece = board.getPiece(from)
                .orElseThrow(() -> new IllegalArgumentException("no piece on " + from));
        if (piece.getColor() != turn) {
            throw new IllegalArgumentException("not your turn: " + turn + " to move");
        }
        if (!piece.canMove(board, from, to)) {
            throw new IllegalArgumentException("illegal move: " + from + "-" + to);
        }
        if (leavesKingInCheck(from, to)) {
            throw new IllegalArgumentException("illegal move: " + from + "-" + to + " leaves the king in check");
        }
        Piece captured = board.movePiece(from, to).orElse(null);
        Move move = new Move(from, to, piece, captured);
        history.add(move);
        turn = turn.opposite();
        status = evaluate();
        return move;
    }

    public GameStatus getStatus() {
        return status;
    }

    public Color getTurn() {
        return turn;
    }

    public boolean isOver() {
        return status == GameStatus.CHECKMATE || status == GameStatus.STALEMATE;
    }

    public Optional<Color> getWinner() {
        return status == GameStatus.CHECKMATE ? Optional.of(turn.opposite()) : Optional.empty();
    }

    public List<Move> getHistory() {
        return List.copyOf(history);
    }

    public Board getBoard() {
        return board.copy();
    }

    private boolean leavesKingInCheck(Square from, Square to) {
        Color mover = board.colorAt(from).orElseThrow();
        Board trial = board.copy();
        trial.movePiece(from, to);
        return trial.isInCheck(mover);
    }

    private boolean hasLegalMove(Color color) {
        for (Square from : board.squaresOf(color)) {
            Piece piece = board.getPiece(from).orElseThrow();
            for (Square to : Square.all()) {
                if (piece.canMove(board, from, to) && !leavesKingInCheck(from, to)) {
                    return true;
                }
            }
        }
        return false;
    }

    private GameStatus evaluate() {
        boolean inCheck = board.isInCheck(turn);
        if (hasLegalMove(turn)) {
            return inCheck ? GameStatus.CHECK : GameStatus.ACTIVE;
        }
        return inCheck ? GameStatus.CHECKMATE : GameStatus.STALEMATE;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'game.ts',
          code: `class Game {
  private readonly board: Board;
  private readonly history: Move[] = [];
  private turn: Color;
  private status: GameStatus;

  constructor(board: Board = Board.standard(), turn: Color = 'WHITE') {
    this.board = board;
    this.turn = turn;
    this.status = this.evaluate();
  }

  makeMove(fromName: string, toName: string): Move {
    if (this.isOver()) {
      throw new Error(\`the game is over: \${this.status}\`);
    }
    const from = Square.of(fromName);
    const to = Square.of(toName);
    const piece = this.board.getPiece(from);
    if (piece === null) {
      throw new RangeError(\`no piece on \${from}\`);
    }
    if (piece.getColor() !== this.turn) {
      throw new RangeError(\`not your turn: \${this.turn} to move\`);
    }
    if (!piece.canMove(this.board, from, to)) {
      throw new RangeError(\`illegal move: \${from}-\${to}\`);
    }
    if (this.leavesKingInCheck(from, to)) {
      throw new RangeError(\`illegal move: \${from}-\${to} leaves the king in check\`);
    }
    const captured = this.board.movePiece(from, to);
    const move = new Move(from, to, piece, captured);
    this.history.push(move);
    this.turn = opposite(this.turn);
    this.status = this.evaluate();
    return move;
  }

  getStatus(): GameStatus {
    return this.status;
  }

  getTurn(): Color {
    return this.turn;
  }

  isOver(): boolean {
    return this.status === 'CHECKMATE' || this.status === 'STALEMATE';
  }

  getWinner(): Color | null {
    return this.status === 'CHECKMATE' ? opposite(this.turn) : null;
  }

  getHistory(): readonly Move[] {
    return [...this.history];
  }

  getBoard(): Board {
    return this.board.copy();
  }

  private leavesKingInCheck(from: Square, to: Square): boolean {
    const mover = this.board.colorAt(from)!;
    const trial = this.board.copy();
    trial.movePiece(from, to);
    return trial.isInCheck(mover);
  }

  private hasLegalMove(color: Color): boolean {
    for (const from of this.board.squaresOf(color)) {
      const piece = this.board.getPiece(from)!;
      for (const to of Square.all()) {
        if (piece.canMove(this.board, from, to) && !this.leavesKingInCheck(from, to)) {
          return true;
        }
      }
    }
    return false;
  }

  private evaluate(): GameStatus {
    const inCheck = this.board.isInCheck(this.turn);
    if (this.hasLegalMove(this.turn)) {
      return inCheck ? 'CHECK' : 'ACTIVE';
    }
    return inCheck ? 'CHECKMATE' : 'STALEMATE';
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The demo replays the verandah game, with three rejected attempts mixed in: Arjun’s rook blocked by his own pawn, Arjun trying to move twice in a row, and Priya’s pinned pawn. The helper `play` prints each result.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Scholar’s mate, with three illegal attempts.',
      code: `public class Main {
    public static void main(String[] args) {
        Game game = new Game();
        play(game, "a1", "a3"); // Arjun's rook: his own pawn on a2 is in the way
        play(game, "e2", "e4");
        play(game, "d2", "d4"); // Arjun again, out of turn
        play(game, "e7", "e5");
        play(game, "d1", "h5");
        play(game, "b8", "c6");
        play(game, "f1", "c4");
        play(game, "f7", "f6"); // Priya's pawn shields her king from the queen
        play(game, "g8", "f6");
        play(game, "h5", "f7");
        System.out.println(game.getWinner().map(color -> color + " wins").orElse("no winner"));
        System.out.println(game.getBoard());
    }

    private static void play(Game game, String from, String to) {
        try {
            Move move = game.makeMove(from, to);
            System.out.println(move + "  " + game.getStatus());
        } catch (IllegalArgumentException e) {
            System.out.println("rejected: " + e.getMessage());
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function play(game: Game, from: string, to: string): void {
  try {
    const move = game.makeMove(from, to);
    console.log(\`\${move}  \${game.getStatus()}\`);
  } catch (e) {
    if (!(e instanceof RangeError)) {
      throw e;
    }
    console.log(\`rejected: \${e.message}\`);
  }
}

const game = new Game();
play(game, 'a1', 'a3'); // Arjun's rook: his own pawn on a2 is in the way
play(game, 'e2', 'e4');
play(game, 'd2', 'd4'); // Arjun again, out of turn
play(game, 'e7', 'e5');
play(game, 'd1', 'h5');
play(game, 'b8', 'c6');
play(game, 'f1', 'c4');
play(game, 'f7', 'f6'); // Priya's pawn shields her king from the queen
play(game, 'g8', 'f6');
play(game, 'h5', 'f7');
const winner = game.getWinner();
console.log(winner === null ? 'no winner' : \`\${winner} wins\`);
console.log(String(game.getBoard()));`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Both versions print:',
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Output of the demo above.',
      code: `rejected: illegal move: a1-a3
e2-e4  ACTIVE
rejected: not your turn: BLACK to move
e7-e5  ACTIVE
Qd1-h5  ACTIVE
Nb8-c6  ACTIVE
Bf1-c4  ACTIVE
rejected: illegal move: f7-f6 leaves the king in check
Ng8-f6  ACTIVE
Qh5xf7  CHECKMATE
WHITE wins
8 r . b q k b . r
7 p p p p . Q p p
6 . . n . . n . .
5 . . . . p . . .
4 . . B . P . . .
3 . . . . . . . .
2 P P P P . P P P
1 R N B . K . N R
  a b c d e f g h`,
    },
    {
      kind: 'text',
      text: '**What just happened.** Each rejected move left the game exactly as it was: same board, same turn. The rook failed its movement rule, Arjun’s second move failed the turn check, and Priya’s pawn passed its movement rule but failed the trial on a copy. Then `Qh5xf7` left Black in check with no legal move, so the status became `CHECKMATE` and `getWinner` named White.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two early rejections: a blocked rook, then a move out of turn',
        width: 800,
        height: 400,
        nodes: [rCode, rGame, rBoard, rRook],
        edges: RUNTIME_EDGES.filter((e) => e.id !== 'g-t'),
        steps: [
          {
            title: 'A rook in the corner',
            caption: 'A fresh game, White to move. Arjun reaches for his rook first, and your code calls `makeMove("a1", "a3")`.',
            focus: ['code', 'rgame'],
            activeEdges: ['c-g'],
            packets: [{ path: ['code', 'rgame'], label: 'makeMove(a1, a3)' }],
            inspect: [{ label: 'board', content: START, language: 'text' }],
          },
          {
            title: 'What is on a1?',
            caption: 'The board has a white rook on a1, and it’s White’s turn. So far, so good.',
            focus: ['rgame', 'rboard'],
            activeEdges: ['g-b'],
            packets: [
              { path: ['rgame', 'rboard'], label: 'getPiece(a1)' },
              { path: ['rboard', 'rgame'], label: 'Rook(WHITE)', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Ask the rook',
            caption: 'The game asks the rook whether it can reach a3.',
            focus: ['rgame', 'rpiece'],
            activeEdges: ['g-p'],
            packets: [{ path: ['rgame', 'rpiece'], label: 'canMove(b, a1, a3)' }],
          },
          {
            title: 'Not an own piece',
            caption: 'The shared rule first: a3 is empty, so it holds none of White’s pieces.',
            focus: ['rpiece', 'rboard'],
            activeEdges: ['p-b'],
            packets: [
              { path: ['rpiece', 'rboard'], label: 'colorAt(a3)' },
              { path: ['rboard', 'rpiece'], label: 'empty', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The path is blocked',
            caption: 'Then the rook’s own rule. a1 and a3 share a file, so it’s a rook move. But the board walks from a1 toward a3 and stops at once on a2, where Arjun’s own pawn stands.',
            focus: ['rpiece', 'rboard'],
            activeEdges: ['p-b'],
            nodeState: { rboard: { tone: 'warn', badge: 'a2 occupied' } },
            packets: [
              { path: ['rpiece', 'rboard'], label: 'isPathClear(a1,a3)' },
              { path: ['rboard', 'rpiece'], label: 'false', tone: 'error', delay: 1 },
            ],
          },
          {
            title: 'The rook says no',
            caption: 'No clear path, no move. The rook answers `false`.',
            focus: ['rgame', 'rpiece'],
            activeEdges: ['g-p'],
            packets: [{ path: ['rpiece', 'rgame'], label: 'false', tone: 'error' }],
          },
          {
            title: 'Rejected before any copy',
            caption: 'The game throws at once. It never copies the board, because a cheaper check already failed. The board and the turn are unchanged.',
            focus: ['code', 'rgame'],
            activeEdges: ['c-g'],
            packets: [{ path: ['rgame', 'code'], label: 'exception', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'rejected: illegal move: a1-a3', language: 'text' }],
          },
          {
            title: 'Out of turn',
            caption: 'Arjun plays e2-e4, and now it’s Black’s turn. Too excited to wait, he asks for d2-d4 straight away.',
            focus: ['code', 'rgame'],
            activeEdges: ['c-g'],
            nodeState: { rgame: { tone: 'busy', badge: 'turn: BLACK' } },
            packets: [{ path: ['code', 'rgame'], label: 'makeMove(d2, d4)' }],
            inspect: [{ label: 'board', content: AFTER_E4, language: 'text' }],
          },
          {
            title: 'A white pawn on d2',
            caption: 'The board has a white pawn on d2. But the turn is BLACK, so the colors don’t match.',
            focus: ['rgame', 'rboard'],
            activeEdges: ['g-b'],
            nodeState: { rgame: { tone: 'warn', badge: 'turn: BLACK' } },
            packets: [
              { path: ['rgame', 'rboard'], label: 'getPiece(d2)' },
              { path: ['rboard', 'rgame'], label: 'Pawn(WHITE)', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Not your turn',
            caption: 'The game throws before the pawn is even asked. Each rejection stops at the first check that fails, cheapest first, and leaves the game exactly as it was.',
            focus: ['code', 'rgame'],
            activeEdges: ['c-g'],
            packets: [{ path: ['rgame', 'code'], label: 'exception', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'rejected: not your turn: BLACK to move', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'One status is still missing: stalemate. Grandma sets up a position to show it: Black’s king alone on a8, White’s king on b6 and queen on c7, Black to move. Black is not in check, yet every square the king could go to is attacked.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'A hand-built stalemate.',
      code: `Board board = new Board();
board.place(Square.of("a8"), new King(Color.BLACK));
board.place(Square.of("b6"), new King(Color.WHITE));
board.place(Square.of("c7"), new Queen(Color.WHITE));

Game game = new Game(board, Color.BLACK);
System.out.println(game.getStatus());           // STALEMATE
System.out.println(game.isOver());              // true
System.out.println(game.getWinner().isEmpty()); // true`,
      alternatives: [
        {
          language: 'ts',
          code: `const board = new Board();
board.place(Square.of('a8'), new King('BLACK'));
board.place(Square.of('b6'), new King('WHITE'));
board.place(Square.of('c7'), new Queen('WHITE'));

const game = new Game(board, 'BLACK');
console.log(game.getStatus()); // STALEMATE
console.log(game.isOver()); // true
console.log(game.getWinner() === null); // true`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The constructor evaluated the position straight away: not in check, no legal move, so `STALEMATE`. The game is over and nobody wins. **Checkmate and stalemate differ by one question: is the king in check right now?**',
    },
    {
      kind: 'think',
      question: 'Why not give `Piece` a method that checks whether a move leaves the king in check, so each piece fully validates its own moves?',
      answer: 'Because check is not about one piece. It depends on where every piece stands after the move, including the opponent’s. A piece that tested for check would need the full board, a way to try moves on it, and its king’s position, which pulls game rules into six classes. Splitting movement (`Piece`) from legality (`Game`) gives each class one reason to change: a new piece touches only its own class, and a new legality rule touches only `Game`.',
    },
    { kind: 'heading', text: 'Design decisions and patterns' },
    {
      kind: 'table',
      columns: ['Decision', 'Pattern or principle', 'Why'],
      rows: [
        ['One subclass per piece, overriding `canReach`', '[Polymorphism](lesson:polymorphism), [Inheritance](lesson:inheritance)', 'No `switch` on piece type. A new piece (for a chess variant) is one new class.'],
        ['`canMove` fixed in `Piece`, `canReach` left to subclasses', '[Template method](lesson:template-method)', 'Shared checks run for every piece and cannot be skipped by accident.'],
        ['Pieces see a `BoardView`, not `Board`', '[Interface segregation](lesson:interface-segregation), [Dependency inversion](lesson:dependency-inversion)', 'Pieces can ask questions but not move things, and the dependency loop between pieces and board disappears.'],
        ['Check tested on a copy of the board', 'Try, then discard', 'The real position never changes unless the move is legal. Simple and hard to get wrong.'],
        ['`Square` as a validated value object', '[Entities and value objects](lesson:entities-and-value-objects)', 'An off-board square cannot exist, so no method has to check bounds.'],
        ['Illegal moves throw exceptions', '[Error handling](lesson:error-handling)', 'A rejected move leaves the game exactly as it was, and the caller learns why.'],
      ],
    },
    {
      kind: 'text',
      text: '**Alternatives considered.** *Make and undo:* play the move on the real board, test for check, then undo it. It avoids the copy, but it must restore captured pieces perfectly, and one bug corrupts the real game. *A shared sliding-piece class:* queen, rook and bishop could extend a `SlidingPiece` that walks a list of directions. That removes some repetition but adds a level of inheritance for three short methods. *Bitboards:* chess engines store the position as 64-bit numbers, one bit per square, for raw speed. That pays off when a program searches millions of positions per second, not for two cousins on a verandah.',
    },
    {
      kind: 'think',
      question: '`hasLegalMove` can be slow. Why is it still right to check for a legal move after every move, instead of waiting for a player to ask?',
      answer: 'Because the result changes what the next player may do. With no legal move, the game is already over, as checkmate or stalemate, and no further move may be accepted. Computing the status once, right after each move, keeps the rule in one place and makes `getStatus` a cheap read. It also tells a user interface when to warn a player about check.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'Two cousins at one board take turns, so there is no concurrency inside one game. Online play changes that: say Priya plays from Kochi and Arjun from Chennai. Both players’ requests arrive on server threads, and a player might send a move twice, or while the opponent’s move is still being processed.\n\nThe usual fix is to handle one game’s moves one at a time: a lock per game, or a queue per game served by one thread. Add an expected move number to each request ("this is move 7"). The server rejects a request whose number no longer matches, which also makes a repeated request harmless. That is optimistic locking with a version number, from [Designing thread-safe classes](lesson:thread-safe-design).',
    },
    {
      kind: 'list',
      items: [
        '**Bad input:** a square name like `i9` or `e` is rejected by `Square`. An empty starting square is rejected by `Game`.',
        '**Moving out of turn** is rejected before any rule is checked.',
        '**Capturing your own piece** is impossible: `Piece.canMove` rules it out for every piece at once.',
        '**Capturing a king** never happens. A move that leaves your king attacked is illegal, so the game ends in checkmate before a king could be taken.',
        '**After the game ends,** `makeMove` throws `IllegalStateException`, not `IllegalArgumentException`: the caller made a different kind of mistake.',
        '**A pawn on the last rank** simply has no moves in this version. Promotion, below, fixes that.',
      ],
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'text',
      text: 'Interviewers usually ask about the three special moves next. Each plugs into a specific place:',
    },
    {
      kind: 'list',
      items: [
        '**Castling.** The king moves two squares toward a rook, and that rook jumps to the square the king crossed. It is allowed only if neither piece has moved, the squares between are empty, and the king is not in check and does not cross or land on an attacked square. Those conditions need the whole board and the history, so they belong in `Game`, next to the check test, and `Board.movePiece` also moves the rook. "Attacked square" needs a pawn rule that works on empty squares too.',
        '**En passant.** A pawn that has just moved two squares can be captured by an enemy pawn beside it, as if it had moved one, but only on the very next move. The rule needs the last move, so `Game` passes its history (or just the last `Move`) to the check. The captured pawn is not on the target square, so `Move` gets a kind (`NORMAL`, `CASTLE`, `EN_PASSANT`, `PROMOTION`) that tells the board what to remove.',
        '**Promotion.** A pawn that reaches the far rank must become a queen, rook, bishop or knight of its own color, as part of the same move. `makeMove` takes an optional piece choice, and the board replaces the pawn with a new piece of that kind. A small factory keyed by letter keeps `Game` free of `new Queen(...)` calls.',
        '**Undo.** Store enough in each `Move` to reverse it, and treat moves as commands ([Command](lesson:command)). Or save snapshots of the board ([Memento](lesson:memento)).',
        '**Computer players and clocks.** A `Player` interface with `chooseMove(game)` lets a human and an engine play the same game ([Strategy](lesson:strategy)). A clock per player that ends the game on timeout is another `GameStatus` value.',
        '**More draws.** A *dead position*, where neither side can ever checkmate (king against king, say), ends the game at once, so `evaluate` checks it as a new status. Threefold repetition and the fifty-move rule are different: they give the player to move the right to claim a draw, so they need the history and a `claimDraw` method. A draw by agreement is an offer and an acceptance, two more player actions.',
      ],
    },
  ],
  takeaways: [
    'Each piece class knows only its own movement rule; `Game` decides legality, because check depends on the whole board.',
    '`Piece.canMove` runs the shared checks and then calls the abstract `canReach`: a template method that subclasses cannot bypass.',
    'Pieces see the board through a read-only `BoardView`, which keeps them from moving things and breaks the dependency loop with `Board`.',
    'A move is legal only if, tried on a copy of the board, it leaves the mover’s king out of check.',
    'After every move, check plus "no legal move" means checkmate, and no check plus "no legal move" means stalemate.',
  ],
  explainIt:
    'I would model the board as an 8 x 8 grid of `Piece` objects, with `Square` as a validated value object. `Piece` is abstract with one subclass per kind, and each overrides `canReach` with its own movement rule, so there is no switch on piece type. A final `canMove` in `Piece` applies the shared rules first, and pieces see only a read-only `BoardView`. `Game` owns the rules that need the whole position: turns, and whether a move leaves the mover’s king in check, which it tests on a copy of the board. After each move it evaluates the position for the next player, so check with no legal move is checkmate and no check with no legal move is stalemate.',
  references: [
    {
      title: 'FIDE Laws of Chess taking effect from 1 January 2023',
      url: 'https://handbook.fide.com/chapter/E012023',
      source: 'FIDE (International Chess Federation)',
      note: 'The official rules: how each piece moves, check, checkmate, stalemate and the special moves.',
    },
    {
      title: 'Algebraic notation (chess)',
      url: 'https://en.wikipedia.org/wiki/Algebraic_notation_(chess)',
      source: 'Wikipedia',
      note: 'Square names, piece letters and the long notation used by `Move.toString`.',
    },
    {
      title: 'Template Method',
      url: 'https://refactoring.guru/design-patterns/template-method',
      source: 'Refactoring.Guru',
      note: 'The pattern behind `canMove` and `canReach`, with structure and examples.',
    },
    {
      title: 'Forsyth–Edwards Notation',
      url: 'https://en.wikipedia.org/wiki/Forsyth%E2%80%93Edwards_Notation',
      source: 'Wikipedia',
      note: 'The standard text format for a chess position, and the source of the uppercase-for-White convention.',
    },
  ],
});
