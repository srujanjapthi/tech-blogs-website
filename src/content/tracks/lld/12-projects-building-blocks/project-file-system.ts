import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the class diagram, built up ---------- */

const cNode: DiagramNode = {
  id: 'node',
  label: 'Node',
  kind: 'class',
  stereotype: 'abstract',
  x: 430,
  y: 80,
  members: [
    '- name: String',
    '---',
    '+ getName(): String',
    '+ abstract size(): long',
    '+ abstract find(path: String, filter: SearchFilter): List<String>',
  ],
  info: '**Node**: anything that can sit in a folder. It has a name, and every node can report its size and search itself. It’s abstract: you create a `File` or a `Directory`, never a plain `Node`.',
};

const cFile: DiagramNode = {
  id: 'file',
  label: 'File',
  kind: 'class',
  x: 135,
  y: 252,
  hidden: true,
  members: ['- content: String', '---', '+ read(): String', '+ write(content: String): void', '+ size(): long', '+ find(path, filter): List<String>'],
  info: '**File**: a leaf of the tree, such as `beach.jpg`. It holds text content, and its size is the number of bytes that text takes in UTF-8. Its `find` checks only itself.',
};

const cDir: DiagramNode = {
  id: 'dir',
  label: 'Directory',
  kind: 'class',
  x: 620,
  y: 280,
  hidden: true,
  members: [
    '- children: Map<String, Node>',
    '---',
    '+ getChild(name: String): Optional<Node>',
    '+ add(node: Node): void',
    '+ childNames(): List<String>',
    '+ size(): long',
    '+ find(path, filter): List<String>',
  ],
  info: '**Directory**: a folder, such as `Goa-trip`. It holds child nodes by name, which may be files or more folders. Its size is the sum of its children’s sizes, and its `find` asks each child in turn.',
};

const cFs: DiagramNode = {
  id: 'fs',
  label: 'FileSystem',
  kind: 'class',
  x: 200,
  y: 426,
  hidden: true,
  members: [
    '- root: Directory',
    '---',
    '+ mkdir(path: String)',
    '+ writeFile(path: String, content: String)',
    '+ readFile(path: String): String',
    '+ ls(path: String): List<String>',
    '+ find(path, filter): List<String>',
    '+ size(path: String): long',
    '- resolve(names: List<String>): Node',
  ],
  info: '**FileSystem**: the class your code uses. It turns path strings into walks through the tree. A private `split` helper, left out of the box, turns a path into its list of names before `resolve` walks them.',
};

const cFilter: DiagramNode = {
  id: 'filter',
  label: 'SearchFilter',
  kind: 'class',
  stereotype: 'interface',
  x: 590,
  y: 445,
  hidden: true,
  members: [
    '+ matches(name: String, size: long): boolean',
    '+ and(other: SearchFilter): SearchFilter',
    '+ or(other: SearchFilter): SearchFilter',
    '+ static nameEndsWith(suffix: String): SearchFilter',
    '+ static minSize(bytes: long): SearchFilter',
  ],
  info: '**SearchFilter**: a yes-or-no test on a file’s name and size, like the filters in a folder’s search box. The static methods make the basic filters, and `and` and `or` combine them into bigger ones.',
};

/* ---------- Diagram 2: resolving a path ---------- */

const pCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'Main.main',
  kind: 'generic',
  x: 90,
  y: 210,
  w: 140,
  info: 'The code that uses the file system. It only ever passes path strings.',
};

const pFs: DiagramNode = {
  id: 'fs',
  label: 'fs: FileSystem',
  kind: 'object',
  x: 340,
  y: 210,
  w: 170,
  info: 'The file system object. It owns the root directory and walks the tree one name at a time.',
};

const pRoot: DiagramNode = {
  id: 'root',
  label: 'root: Directory',
  kind: 'object',
  x: 640,
  y: 80,
  w: 200,
  info: 'The root directory, written `/`. Every absolute path starts here.',
};

const pDownloads: DiagramNode = {
  id: 'downloads',
  label: 'downloads: Directory',
  kind: 'object',
  x: 640,
  y: 210,
  w: 200,
  info: 'The `Downloads` folder, a child of the root. It holds `notes.txt` and `todo.txt`.',
};

const pNotes: DiagramNode = {
  id: 'notes',
  label: 'notes: File',
  kind: 'object',
  x: 640,
  y: 340,
  w: 200,
  info: 'The file `/Downloads/notes.txt`, containing the text "Pay rent".',
};

/* ---------- Diagram 3: size of a tree ---------- */

const sRoot: DiagramNode = {
  id: 'root',
  label: 'root: Directory',
  kind: 'object',
  x: 400,
  y: 50,
  w: 180,
  info: 'The root directory. Its size is the sum of the sizes of `Downloads` and `Photos`.',
};

const sDownloads: DiagramNode = {
  id: 'downloads',
  label: 'Downloads: Directory',
  kind: 'object',
  x: 220,
  y: 165,
  w: 205,
  info: 'A folder holding two text files.',
};

const sPhotos: DiagramNode = {
  id: 'photos',
  label: 'Photos: Directory',
  kind: 'object',
  x: 580,
  y: 165,
  w: 190,
  info: 'A folder holding one more folder, `Goa-trip`.',
};

const sNotes: DiagramNode = {
  id: 'notes',
  label: 'notes.txt: File',
  kind: 'object',
  x: 110,
  y: 280,
  w: 170,
  info: 'Content "Pay rent": 8 bytes.',
};

const sTodo: DiagramNode = {
  id: 'todo',
  label: 'todo.txt: File',
  kind: 'object',
  x: 330,
  y: 280,
  w: 170,
  info: 'Content "Pack bags", a line break, then "Book cab": 18 bytes.',
};

const sTrip: DiagramNode = {
  id: 'trip',
  label: 'Goa-trip: Directory',
  kind: 'object',
  x: 580,
  y: 280,
  w: 195,
  info: 'A folder inside `Photos`, created by the same `mkdir` call as `Photos` itself.',
};

const sBeach: DiagramNode = {
  id: 'beach',
  label: 'beach.jpg: File',
  kind: 'object',
  x: 580,
  y: 395,
  w: 170,
  info: 'A stand-in for a photo: 2048 bytes of content.',
};

/* ---------- Diagram 4: two threads run mkdir at once ---------- */

const rThreadA: DiagramNode = {
  id: 'threadA',
  label: 'thread A',
  sublabel: 'mkdir("/Photos")',
  kind: 'generic',
  x: 110,
  y: 80,
  w: 170,
  info: 'One of two threads sharing the same `FileSystem` object, running `mkdir("/Photos")`.',
};

const rThreadB: DiagramNode = {
  id: 'threadB',
  label: 'thread B',
  sublabel: 'mkdir("/Photos")',
  kind: 'generic',
  x: 110,
  y: 320,
  w: 170,
  info: 'The second thread, running the very same call at the very same moment.',
};

const rFs: DiagramNode = {
  id: 'fs',
  label: 'fs: FileSystem',
  kind: 'object',
  x: 380,
  y: 200,
  w: 170,
  info: 'One file system object. Both threads run its `mkdir` code at once, with no lock.',
};

const rRoot: DiagramNode = {
  id: 'root',
  label: 'root: Directory',
  kind: 'object',
  x: 650,
  y: 80,
  w: 190,
  info: 'The root directory. At the start it holds only `Downloads`.',
};

const rPhotos: DiagramNode = {
  id: 'photos',
  label: 'Photos: Directory',
  kind: 'object',
  x: 650,
  y: 320,
  w: 200,
  hidden: true,
  info: 'The `Photos` folder that thread A creates and adds to the root.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Priya’s laptop pops up a warning: storage almost full. She opens her files, right-clicks the Downloads folder and picks Properties. For a moment the size keeps changing, then it settles. She tries Photos next. Inside it is a folder called Goa-trip, and inside that, four hundred beach photos.\n\nThink about what the laptop just did. Downloads holds files. Photos holds a folder, which holds files. To answer “how big?”, the laptop treated a file and a folder alike: both have a size. It also treated them differently: a file knows its own size, while a folder has to add up everything inside it. The same split shows up when you search, list or delete.',
    },
    {
      kind: 'text',
      text: 'In this project you build a small file system that lives in memory: `mkdir`, writing and reading files, `ls`, `find` with filters, and the size of any folder. The commands are the easy part. The interesting part is that one idea: alike in some ways, different in others. The [Composite](lesson:composite) pattern is built for exactly that, and a file system is its most natural home.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Directory', meaning: 'The programmer’s word for a folder. A directory can hold files and other directories.' },
        { term: 'Path', meaning: 'A string that names one spot in the tree, such as `/Photos/Goa-trip/beach.jpg`. Each part between slashes is one name.' },
        { term: 'Absolute path', meaning: 'A path that starts at the root, written with a leading `/`. This design accepts only absolute paths.' },
        { term: 'Root', meaning: 'The top directory, `/`. Everything else sits somewhere below it.' },
        { term: 'Leaf', meaning: 'A node with nothing inside it. Here, a file.' },
        { term: 'Composite', meaning: 'A design where a group (a folder) and a single item (a file) share one type, so code can treat them the same way.' },
      ],
    },
    { kind: 'heading', text: 'Requirements' },
    {
      kind: 'text',
      text: 'Picture an interviewer saying “Design an in-memory file system.” A real file system does hundreds of things, so the first job is to pick the few that show the design. These are the questions to ask, with the answers we’ll build.',
    },
    {
      kind: 'table',
      columns: ['Question', 'Answer for this design'],
      rows: [
        ['Which operations?', '`mkdir`, `writeFile`, `readFile`, `ls`, `find` and `size`.'],
        ['Does `mkdir` create missing parents?', 'Yes, like `mkdir -p`. Creating a directory that already exists does nothing.'],
        ['Does writing a file create missing directories?', 'No. The parent directory must exist, as with a real file system.'],
        ['What does `ls` print?', 'Child names in sorted order, with a `/` after each directory, as `ls -p` does. For a file, just its name.'],
        ['How does `find` filter?', 'By name and size, with filters that combine, such as “ends with .txt and at least 10 bytes”.'],
        ['What is a directory’s size?', 'The total size of every file below it. Directories themselves count as 0.'],
        ['Relative paths, `..`, links, permissions?', 'Out of scope for now. The last section shows where they fit.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'note',
      text: 'POSIX, the standard behind Unix-like systems, defines `mkdir -p` as "Create any missing intermediate pathname components." Java’s `Files.createDirectories` does the same: its documentation says it creates "a directory by creating all nonexistent parent directories first", and an existing directory is not an error. Our `mkdir` follows both.',
    },
    { kind: 'heading', text: 'Core entities' },
    {
      kind: 'text',
      text: 'Everything we need is already on Priya’s laptop. The table maps each part of it to a class.',
    },
    {
      kind: 'table',
      columns: ['On Priya’s laptop', 'In the code', 'Its job'],
      rows: [
        ['Anything that sits in a folder', '`Node` (abstract class)', 'What files and folders share: a name, a size, and a way to be searched.'],
        ['A file, such as `beach.jpg`', '`File`', 'A leaf. Holds content and reports its size in bytes.'],
        ['A folder, such as `Goa-trip`', '`Directory`', 'A branch. Holds named children, sorted. Adds up their sizes and searches them.'],
        ['The filters in a folder’s search box', '`SearchFilter` (interface)', 'A yes-or-no test on a file’s name and size. Filters combine with `and` and `or`.'],
        ['The address bar, where you type a location', '`FileSystem`', 'The entry point. Turns path strings into walks through the tree, and reports errors in familiar Unix wording.'],
      ],
    },
    {
      kind: 'text',
      text: 'The first row is the one to stare at. You never think about it, but a file and a folder are both “things in a folder”. You can rename either, drag either, ask either for its size. **Name what they share, and the rest of the design falls into place.**',
    },
    { kind: 'heading', text: 'Class diagram' },
    {
      kind: 'text',
      text: 'The heart of the design is one loop in the diagram: a `Directory` *is a* `Node`, and it also *contains* `Node`s. That loop is what lets a folder hold files and other folders, to any depth, just like Photos holding Goa-trip. Watch for it as the diagram builds up. To keep the boxes narrow, the `find` methods below `Node` list parameter names without types.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'In-memory file system: classes and relationships',
        width: 800,
        height: 520,
        nodes: [cNode, cFile, cDir, cFs, cFilter],
        edges: [
          { id: 'file-node', from: 'file', to: 'node', relation: 'inherits', hidden: true },
          { id: 'dir-node', from: 'dir', to: 'node', relation: 'inherits', hidden: true },
          { id: 'dir-children', from: 'dir', to: 'node', relation: 'composition', toLabel: '*', curve: -90, hidden: true },
          { id: 'fs-root', from: 'fs', to: 'dir', relation: 'composition', toLabel: '1', hidden: true },
          { id: 'fs-filter', from: 'fs', to: 'filter', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'What every node shares',
            caption: '`Node` is abstract, so its name is in italics. Every node has a name, a size and a `find` method. The two methods are abstract too: `Node` says they exist, and each subclass decides how they work.',
            focus: ['node'],
          },
          {
            title: 'A file is a node',
            caption: '`File` inherits from `Node`: a solid line with a hollow triangle at the parent. It adds content, and its `size` counts the bytes of that content. Its `find` checks only the file itself.',
            show: ['file', 'file-node'],
            focus: ['file', 'node'],
            activeEdges: ['file-node'],
          },
          {
            title: 'A directory is a node too',
            caption: '`Directory` also inherits from `Node`. Its `size` and `find` work completely differently: they ask each child in turn and combine the answers.',
            show: ['dir', 'dir-node'],
            focus: ['dir', 'node'],
            activeEdges: ['dir-node'],
          },
          {
            title: 'A directory contains nodes',
            caption: 'The filled diamond is composition: a folder owns its children, and deleting it would delete them. The children are typed as `Node`, so each can be a file or another folder. This loop back to the parent type is the Composite pattern.',
            show: ['dir-children'],
            focus: ['dir', 'node'],
            activeEdges: ['dir-children', 'dir-node'],
          },
          {
            title: 'The entry point',
            caption: '`FileSystem` owns exactly one directory, the root. Your code never touches nodes directly: it passes path strings, and the private `resolve` walks from the root to the node a path names. Every public method starts that way.',
            show: ['fs', 'fs-root'],
            focus: ['fs', 'dir'],
            activeEdges: ['fs-root'],
          },
          {
            title: 'Filters for find',
            caption: '`find` takes a `SearchFilter`: a test that says yes or no for a file’s name and size. The underlined methods are static: they make the basic filters. The dashed arrow is a dependency, because `FileSystem` only receives a filter as a parameter and passes it down the tree.',
            show: ['filter', 'fs-filter'],
            focus: ['fs', 'filter'],
            activeEdges: ['fs-filter'],
          },
          {
            title: 'The whole design',
            caption: 'Your code speaks in paths to `FileSystem`, which finds a node. From there, `size` and `find` travel down the tree through `Node`, and no class ever asks what kind of node it holds.',
            focus: ['node', 'file', 'dir', 'fs', 'filter'],
            activeEdges: ['file-node', 'dir-node', 'dir-children', 'fs-root', 'fs-filter'],
          },
        ],
      },
    },
    { kind: 'heading', text: 'Key flows' },
    {
      kind: 'text',
      text: 'The demo builds a small copy of Priya’s folders: `/Downloads/notes.txt` (8 bytes), `/Downloads/todo.txt` (18 bytes) and `/Photos/Goa-trip/beach.jpg` (2048 bytes, a stand-in for a real photo). The first flow is the one every operation shares: turning a path into a node. Follow `readFile("/Downloads/notes.txt")`.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Resolving /Downloads/notes.txt, one name at a time',
        width: 800,
        height: 400,
        nodes: [pCode, pFs, pRoot, pDownloads, pNotes],
        edges: [
          { id: 'c-f', from: 'code', to: 'fs' },
          { id: 'f-r', from: 'fs', to: 'root' },
          { id: 'f-d', from: 'fs', to: 'downloads' },
          { id: 'f-n', from: 'fs', to: 'notes' },
          { id: 'r-d', from: 'root', to: 'downloads' },
          { id: 'd-n', from: 'downloads', to: 'notes' },
        ],
        steps: [
          {
            title: 'The tree',
            caption: 'The root holds `Downloads`, which holds `notes.txt`. The arrows on the right are references from each directory to its children.',
            focus: ['root', 'downloads', 'notes'],
            activeEdges: ['r-d', 'd-n'],
            inspect: [{ label: 'tree', content: '/\n├── Downloads/\n│   ├── notes.txt    (8 bytes)\n│   └── todo.txt     (18 bytes)\n└── Photos/\n    └── Goa-trip/\n        └── beach.jpg (2048 bytes)', language: 'text' }],
          },
          {
            title: 'Your code passes a path',
            caption: 'Your code calls `fs.readFile("/Downloads/notes.txt")`. To the caller, a path is just a string, like the one you type in an address bar.',
            focus: ['code', 'fs'],
            activeEdges: ['c-f'],
            packets: [{ path: ['code', 'fs'], label: 'readFile(path)' }],
          },
          {
            title: 'Split the path',
            caption: 'The file system checks that the path starts with `/`, then splits it at each slash and drops empty parts. What is left is a list of names to follow.',
            focus: ['fs'],
            nodeState: { fs: { tone: 'busy', badge: 'parsing' } },
            inspect: [{ label: 'split("/Downloads/notes.txt")', content: '["Downloads", "notes.txt"]', language: 'text' }],
          },
          {
            title: 'Start at the root',
            caption: 'The walk starts at the root. The first name is `Downloads`, so the file system calls `root.getChild("Downloads")` and gets the `Downloads` directory back.',
            focus: ['fs', 'root'],
            activeEdges: ['f-r'],
            packets: [
              { path: ['fs', 'root'], label: 'getChild(…)' },
              { path: ['root', 'fs'], label: 'downloads', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'One level down',
            caption: '`Downloads` is a directory, so the walk can go on. The next name is `notes.txt`: `downloads.getChild("notes.txt")` returns the file.',
            focus: ['fs', 'downloads'],
            activeEdges: ['f-d'],
            packets: [
              { path: ['fs', 'downloads'], label: 'getChild(…)' },
              { path: ['downloads', 'fs'], label: 'notes', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'walked so far', content: '/Downloads/notes.txt   (all names used)', language: 'text' }],
          },
          {
            title: 'Read the file',
            caption: 'The names are used up and the node found is a `File`, so `readFile` can read it. Had it been a directory, the answer would be the error "Is a directory".',
            focus: ['fs', 'notes'],
            activeEdges: ['f-n'],
            packets: [
              { path: ['fs', 'notes'], label: 'read()' },
              { path: ['notes', 'fs'], label: '"Pay rent"', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The content goes back',
            caption: 'Your code gets the text. The walk took one `getChild` call per name in the path, each a quick map lookup. Its cost depends on how deep the path goes, not on how many files the whole tree holds.',
            focus: ['code', 'fs'],
            activeEdges: ['c-f'],
            packets: [{ path: ['fs', 'code'], label: '"Pay rent"', tone: 'response' }],
          },
          {
            title: 'A path that does not exist',
            caption: 'Now your code calls `readFile("/Downloads/plans.txt")`. The split gives two names again, and the first step of the walk goes exactly as before: the root hands back `Downloads`.',
            focus: ['code', 'fs'],
            activeEdges: ['c-f'],
            packets: [{ path: ['code', 'fs'], label: 'readFile(path)' }],
            inspect: [{ label: 'split("/Downloads/plans.txt")', content: '["Downloads", "plans.txt"]', language: 'text' }],
          },
          {
            title: 'The name is not there',
            caption: '`downloads.getChild("plans.txt")` finds no such child and returns an empty `Optional`. The walk can’t go on.',
            focus: ['fs', 'downloads'],
            activeEdges: ['f-d'],
            nodeState: { fs: { tone: 'error', badge: 'not found' } },
            packets: [
              { path: ['fs', 'downloads'], label: 'getChild(…)' },
              { path: ['downloads', 'fs'], label: 'empty', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'walked so far', content: '/Downloads/plans.txt   (plans.txt is missing)', language: 'text' }],
          },
          {
            title: 'The error names where it broke',
            caption: '`resolve` throws, and the exception travels back to your code. Its message holds `walked`, the path up to the name that failed, so the caller learns exactly which part is missing.',
            focus: ['code', 'fs'],
            activeEdges: ['c-f'],
            nodeState: { fs: { tone: 'error', badge: 'not found' } },
            packets: [{ path: ['fs', 'code'], label: 'exception', tone: 'error' }],
            inspect: [{ label: 'Exception message', content: 'No such file or directory: /Downloads/plans.txt', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The second flow answers Priya’s question, “how big?”, and it’s the Composite pattern at work: `size("/")`. The file system finds the root and calls `size()` on it. It doesn’t know, and doesn’t need to know, how deep the tree goes. Each node answers for itself.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'size() on the root: each node answers for itself',
        width: 800,
        height: 440,
        nodes: [sRoot, sDownloads, sPhotos, sNotes, sTodo, sTrip, sBeach],
        edges: [
          { id: 'r-d', from: 'root', to: 'downloads' },
          { id: 'r-p', from: 'root', to: 'photos' },
          { id: 'd-n', from: 'downloads', to: 'notes' },
          { id: 'd-t', from: 'downloads', to: 'todo' },
          { id: 'p-g', from: 'photos', to: 'trip' },
          { id: 'g-b', from: 'trip', to: 'beach' },
        ],
        steps: [
          {
            title: 'The root is asked',
            caption: '`size()` is called on the root. The root is a `Directory`, so its `size` loops over its children in name order, `Downloads` then `Photos`, and adds up their answers.',
            focus: ['root'],
            nodeState: { root: { tone: 'busy', badge: 'total = 0' } },
          },
          {
            title: 'Ask Downloads',
            caption: 'The root calls `size()` on `Downloads`. It doesn’t check whether that child is a file or a folder. It just calls the method every `Node` has.',
            focus: ['root', 'downloads'],
            activeEdges: ['r-d'],
            packets: [{ path: ['root', 'downloads'], label: 'size()' }],
          },
          {
            title: 'A file answers at once',
            caption: '`Downloads` asks its first child. `notes.txt` is a `File`, so its `size` simply counts its bytes: 8.',
            focus: ['downloads', 'notes'],
            activeEdges: ['d-n'],
            packets: [
              { path: ['downloads', 'notes'], label: 'size()' },
              { path: ['notes', 'downloads'], label: '8', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The second file',
            caption: '`todo.txt` answers 18: nine bytes for "Pack bags", one for the line break, eight for "Book cab".',
            focus: ['downloads', 'todo'],
            activeEdges: ['d-t'],
            packets: [
              { path: ['downloads', 'todo'], label: 'size()' },
              { path: ['todo', 'downloads'], label: '18', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Downloads answers 26',
            caption: '`Downloads` has no more children. It returns 8 + 18 = 26 to the root.',
            focus: ['root', 'downloads'],
            activeEdges: ['r-d'],
            nodeState: { root: { tone: 'busy', badge: 'total = 26' } },
            packets: [{ path: ['downloads', 'root'], label: '26', tone: 'response' }],
          },
          {
            title: 'Ask Photos',
            caption: 'The root moves on to its second child and calls `size()` on `Photos`.',
            focus: ['root', 'photos'],
            activeEdges: ['r-p'],
            packets: [{ path: ['root', 'photos'], label: 'size()' }],
          },
          {
            title: 'Deeper still',
            caption: '`Photos` holds one child, the folder `Goa-trip`, so it calls `size()` on that. The same method, one level further down.',
            focus: ['photos', 'trip'],
            activeEdges: ['p-g'],
            packets: [{ path: ['photos', 'trip'], label: 'size()' }],
          },
          {
            title: 'The deepest file',
            caption: '`Goa-trip` asks `beach.jpg`, a file, which answers 2048.',
            focus: ['trip', 'beach'],
            activeEdges: ['g-b'],
            packets: [
              { path: ['trip', 'beach'], label: 'size()' },
              { path: ['beach', 'trip'], label: '2048', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'Answers climb back up',
            caption: '`Goa-trip` returns 2048 to `Photos`, which has no other children and returns 2048 to the root.',
            focus: ['root', 'photos', 'trip'],
            activeEdges: ['p-g', 'r-p'],
            packets: [{ path: ['trip', 'photos', 'root'], label: '2048', tone: 'response' }],
          },
          {
            title: 'The total',
            caption: 'The root adds 26 + 2048 and returns 2074. Every node was visited exactly once, so the work grows with the number of nodes below the starting point.',
            focus: ['root'],
            nodeState: { root: { tone: 'ok', badge: 'total = 2074' } },
            inspect: [{ label: 'sizes', content: '/                    2074\n/Downloads             26\n/Photos              2048\n/Photos/Goa-trip     2048', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A folder never needs to know how deep it goes. It only asks the things inside it.**',
    },
    {
      kind: 'think',
      question: 'Without the shared `Node` type, how would `size` have to be written?',
      answer: 'One function would have to check every child’s type: “if it’s a file, count its bytes; if it’s a folder, loop over its children and recurse”. Every operation that walks the tree, such as size, find and a future export, would repeat that check. A third kind of node, such as a shortcut to another file, would mean editing all of them. With Composite, each class writes `size` once for itself, and a new kind of node means one new class.',
    },
    { kind: 'heading', text: 'Code' },
    {
      kind: 'text',
      text: 'One type per block, each after the types it uses. `SearchFilter` comes first because it depends on nothing: it looks only at a name and a size. `Node` needs it for `find`, and everything else builds on `Node`.\n\nIn Java, `SearchFilter` is a functional interface: an interface with exactly one abstract method, so a lambda can implement it. Its `and` and `or` are default methods that build new filters, the same shape as the JDK’s `java.util.function.Predicate`. TypeScript interfaces can’t hold code, so the TypeScript tab uses a small class that wraps a function.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'SearchFilter.java',
      caption: 'Small tests on a file that combine into bigger ones.',
      code: `@FunctionalInterface
public interface SearchFilter {
    boolean matches(String name, long size);

    default SearchFilter and(SearchFilter other) {
        return (name, size) -> matches(name, size) && other.matches(name, size);
    }

    default SearchFilter or(SearchFilter other) {
        return (name, size) -> matches(name, size) || other.matches(name, size);
    }

    static SearchFilter nameEndsWith(String suffix) {
        return (name, size) -> name.endsWith(suffix);
    }

    static SearchFilter minSize(long bytes) {
        return (name, size) -> size >= bytes;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'searchFilter.ts',
          code: `class SearchFilter {
  private readonly test: (name: string, size: number) => boolean;

  constructor(test: (name: string, size: number) => boolean) {
    this.test = test;
  }

  matches(name: string, size: number): boolean {
    return this.test(name, size);
  }

  and(other: SearchFilter): SearchFilter {
    return new SearchFilter((name, size) => this.matches(name, size) && other.matches(name, size));
  }

  or(other: SearchFilter): SearchFilter {
    return new SearchFilter((name, size) => this.matches(name, size) || other.matches(name, size));
  }

  static nameEndsWith(suffix: string): SearchFilter {
    return new SearchFilter((name) => name.endsWith(suffix));
  }

  static minSize(bytes: number): SearchFilter {
    return new SearchFilter((_name, size) => size >= bytes);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Say Priya searches for text files of at least 10 bytes. That’s two conditions, and a file must pass both. `and` does exactly that: it wraps two filters into one new filter that says yes only when both do. Building rules out of small tests like this is often called the Specification pattern. It means `find` never needs a new parameter for a new kind of search: the caller builds the filter it wants.\n\nNext, `Node`. It’s abstract, with a protected constructor that only subclasses can call. `find` takes the node’s own full path, because a node doesn’t store its parent and so can’t work out its path alone.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Node.java',
      caption: 'What files and folders have in common.',
      code: `import java.util.List;

public abstract class Node {
    private final String name;

    protected Node(String name) {
        this.name = name;
    }

    public String getName() {
        return name;
    }

    /** Size in bytes: a file's content, or everything below a directory. */
    public abstract long size();

    /** Full paths of the files at or below this node that match the filter. */
    public abstract List<String> find(String path, SearchFilter filter);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'node.ts',
          code: `abstract class Node {
  private readonly name: string;

  protected constructor(name: string) {
    this.name = name;
  }

  getName(): string {
    return this.name;
  }

  /** Size in bytes: a file's content, or everything below a directory. */
  abstract size(): number;

  /** Full paths of the files at or below this node that match the filter. */
  abstract find(path: string, filter: SearchFilter): string[];
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`File` is the leaf. Its content can change, so that one field isn’t `final`. Its size is the number of bytes the text takes in UTF-8, a common text encoding. For plain English text that equals the number of characters, but an "é" takes 2 bytes. Its `find` is one line: either this file matches, or it doesn’t.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'File.java',
      caption: 'A leaf: content and its size.',
      code: `import java.nio.charset.StandardCharsets;

public class File extends Node {
    private String content;

    public File(String name, String content) {
        super(name);
        this.content = content;
    }

    public String read() {
        return content;
    }

    public void write(String content) {
        this.content = content;
    }

    @Override
    public long size() {
        return content.getBytes(StandardCharsets.UTF_8).length;
    }

    @Override
    public List<String> find(String path, SearchFilter filter) {
        return filter.matches(getName(), size()) ? List.of(path) : List.of();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'file.ts',
          code: `class File extends Node {
  private content: string;

  constructor(name: string, content: string) {
    super(name);
    this.content = content;
  }

  read(): string {
    return this.content;
  }

  write(content: string): void {
    this.content = content;
  }

  size(): number {
    return new TextEncoder().encode(this.content).length;
  }

  find(path: string, filter: SearchFilter): string[] {
    return filter.matches(this.getName(), this.size()) ? [path] : [];
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The Java class is called `File`, like `java.io.File`, so a real project would either avoid importing `java.io.File` or pick another name. In TypeScript, the class hides the browser’s built-in `File` type inside this module.\n\n`Directory` is the folder. Java’s `TreeMap` keeps the children sorted by name, which gives `ls` its order for free. TypeScript’s `Map` keeps insertion order instead, so the TypeScript version sorts the names when it needs them. Both sort the same way: by comparing the characters’ code values, so capital letters come before small ones.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Directory.java',
      caption: 'A folder: named children, and operations that hand the work to them.',
      code: `import java.util.ArrayList;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;

public class Directory extends Node {
    private final Map<String, Node> children = new TreeMap<>();  // sorted by name

    public Directory(String name) {
        super(name);
    }

    public Optional<Node> getChild(String name) {
        return Optional.ofNullable(children.get(name));
    }

    public void add(Node node) {
        if (children.containsKey(node.getName())) {
            throw new IllegalArgumentException(node.getName() + " already exists");
        }
        children.put(node.getName(), node);
    }

    public List<String> childNames() {
        List<String> names = new ArrayList<>();
        for (Node child : children.values()) {
            names.add(child instanceof Directory ? child.getName() + "/" : child.getName());
        }
        return names;
    }

    @Override
    public long size() {
        long total = 0;
        for (Node child : children.values()) {
            total += child.size();
        }
        return total;
    }

    @Override
    public List<String> find(String path, SearchFilter filter) {
        List<String> matches = new ArrayList<>();
        String prefix = path.endsWith("/") ? path : path + "/";
        for (Node child : children.values()) {
            matches.addAll(child.find(prefix + child.getName(), filter));
        }
        return matches;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'directory.ts',
          code: `class Directory extends Node {
  private readonly children = new Map<string, Node>();

  constructor(name: string) {
    super(name);
  }

  getChild(name: string): Node | null {
    return this.children.get(name) ?? null;
  }

  add(node: Node): void {
    if (this.children.has(node.getName())) {
      throw new RangeError(\`\${node.getName()} already exists\`);
    }
    this.children.set(node.getName(), node);
  }

  childNames(): string[] {
    return this.sortedChildren().map((child) =>
      child instanceof Directory ? \`\${child.getName()}/\` : child.getName());
  }

  size(): number {
    let total = 0;
    for (const child of this.children.values()) {
      total += child.size();
    }
    return total;
  }

  find(path: string, filter: SearchFilter): string[] {
    const prefix = path.endsWith('/') ? path : \`\${path}/\`;
    return this.sortedChildren().flatMap((child) => child.find(prefix + child.getName(), filter));
  }

  private sortedChildren(): Node[] {
    return [...this.children.keys()].sort().map((name) => this.children.get(name)!);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look at `size` and `find`: neither checks what kind of child it has. They call the method and let each child answer, which is the whole point of Composite. The one `instanceof` check, in `childNames`, is only about display: `ls` marks folders with a slash.\n\nLast, `FileSystem`. Two private helpers do the shared work. `split` turns a path into a list of names. `resolve` walks from the root, one `getChild` per name. Every public method starts with them, and the error messages use the wording Unix commands print for the same mistakes.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FileSystem.java',
      caption: 'The entry point: from path strings to nodes.',
      code: `public class FileSystem {
    private final Directory root = new Directory("");

    /** Creates the directory and any missing parents, like mkdir -p. */
    public void mkdir(String path) {
        Directory dir = root;
        String walked = "";
        for (String name : split(path)) {
            walked += "/" + name;
            Optional<Node> child = dir.getChild(name);
            if (child.isEmpty()) {
                Directory created = new Directory(name);
                dir.add(created);
                dir = created;
            } else if (child.get() instanceof Directory existing) {
                dir = existing;
            } else {
                throw new IllegalArgumentException("Not a directory: " + walked);
            }
        }
    }

    /** Creates the file, or replaces its content. The parent directory must exist. */
    public void writeFile(String path, String content) {
        List<String> names = split(path);
        if (names.isEmpty()) {
            throw new IllegalArgumentException("Is a directory: /");
        }
        String name = names.get(names.size() - 1);
        Node parent = resolve(names.subList(0, names.size() - 1));
        if (!(parent instanceof Directory dir)) {
            throw new IllegalArgumentException("Not a directory: " + join(names.subList(0, names.size() - 1)));
        }
        Optional<Node> existing = dir.getChild(name);
        if (existing.isEmpty()) {
            dir.add(new File(name, content));
        } else if (existing.get() instanceof File file) {
            file.write(content);
        } else {
            throw new IllegalArgumentException("Is a directory: " + join(names));
        }
    }

    public String readFile(String path) {
        List<String> names = split(path);
        if (resolve(names) instanceof File file) {
            return file.read();
        }
        throw new IllegalArgumentException("Is a directory: " + join(names));
    }

    public List<String> ls(String path) {
        Node node = resolve(split(path));
        return node instanceof Directory dir ? dir.childNames() : List.of(node.getName());
    }

    public List<String> find(String path, SearchFilter filter) {
        List<String> names = split(path);
        return resolve(names).find(join(names), filter);
    }

    public long size(String path) {
        return resolve(split(path)).size();
    }

    private Node resolve(List<String> names) {
        Node node = root;
        String walked = "";
        for (String name : names) {
            if (!(node instanceof Directory dir)) {
                throw new IllegalArgumentException("Not a directory: " + walked);
            }
            walked += "/" + name;
            Optional<Node> child = dir.getChild(name);
            if (child.isEmpty()) {
                throw new IllegalArgumentException("No such file or directory: " + walked);
            }
            node = child.get();
        }
        return node;
    }

    private static List<String> split(String path) {
        if (path == null || !path.startsWith("/")) {
            throw new IllegalArgumentException("Paths must start with /: " + path);
        }
        List<String> names = new ArrayList<>();
        for (String name : path.split("/")) {
            if (name.equals(".") || name.equals("..")) {
                throw new IllegalArgumentException("Relative names are not supported: " + path);
            }
            if (!name.isEmpty()) {  // skips the parts around "//" and a trailing "/"
                names.add(name);
            }
        }
        return names;
    }

    private static String join(List<String> names) {
        return "/" + String.join("/", names);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'fileSystem.ts',
          code: `class FileSystem {
  private readonly root = new Directory('');

  /** Creates the directory and any missing parents, like mkdir -p. */
  mkdir(path: string): void {
    let dir = this.root;
    let walked = '';
    for (const name of FileSystem.split(path)) {
      walked += \`/\${name}\`;
      const child = dir.getChild(name);
      if (child === null) {
        const created = new Directory(name);
        dir.add(created);
        dir = created;
      } else if (child instanceof Directory) {
        dir = child;
      } else {
        throw new RangeError(\`Not a directory: \${walked}\`);
      }
    }
  }

  /** Creates the file, or replaces its content. The parent directory must exist. */
  writeFile(path: string, content: string): void {
    const names = FileSystem.split(path);
    if (names.length === 0) {
      throw new RangeError('Is a directory: /');
    }
    const name = names[names.length - 1];
    const parent = this.resolve(names.slice(0, -1));
    if (!(parent instanceof Directory)) {
      throw new RangeError(\`Not a directory: \${FileSystem.join(names.slice(0, -1))}\`);
    }
    const existing = parent.getChild(name);
    if (existing === null) {
      parent.add(new File(name, content));
    } else if (existing instanceof File) {
      existing.write(content);
    } else {
      throw new RangeError(\`Is a directory: \${FileSystem.join(names)}\`);
    }
  }

  readFile(path: string): string {
    const names = FileSystem.split(path);
    const node = this.resolve(names);
    if (node instanceof File) {
      return node.read();
    }
    throw new RangeError(\`Is a directory: \${FileSystem.join(names)}\`);
  }

  ls(path: string): string[] {
    const node = this.resolve(FileSystem.split(path));
    return node instanceof Directory ? node.childNames() : [node.getName()];
  }

  find(path: string, filter: SearchFilter): string[] {
    const names = FileSystem.split(path);
    return this.resolve(names).find(FileSystem.join(names), filter);
  }

  size(path: string): number {
    return this.resolve(FileSystem.split(path)).size();
  }

  private resolve(names: readonly string[]): Node {
    let node: Node = this.root;
    let walked = '';
    for (const name of names) {
      if (!(node instanceof Directory)) {
        throw new RangeError(\`Not a directory: \${walked}\`);
      }
      walked += \`/\${name}\`;
      const child: Node | null = node.getChild(name);
      if (child === null) {
        throw new RangeError(\`No such file or directory: \${walked}\`);
      }
      node = child;
    }
    return node;
  }

  private static split(path: string): string[] {
    if (!path.startsWith('/')) {
      throw new RangeError(\`Paths must start with /: \${path}\`);
    }
    const names: string[] = [];
    for (const name of path.split('/')) {
      if (name === '.' || name === '..') {
        throw new RangeError(\`Relative names are not supported: \${path}\`);
      }
      if (name !== '') { // skips the parts around "//" and a trailing "/"
        names.push(name);
      }
    }
    return names;
  }

  private static join(names: readonly string[]): string {
    return \`/\${names.join('/')}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Follow `walked` through `resolve`. It grows by one name per step, so when the walk fails, it holds exactly the part of the path that went wrong. `mkdir` walks the same way, but where `resolve` would throw on a missing name, it creates the folder and keeps going. That one difference is all `mkdir -p` is.\n\nThe demo builds Priya’s folders, runs each operation, and then tries four mistakes. A small `attempt` helper prints the error message instead of stopping the program. The TypeScript version also needs a `show` helper, because a JavaScript array prints without the brackets and spaces that Java’s `List` prints.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Building the tree, querying it, and four mistakes.',
      code: `public class Main {
    public static void main(String[] args) {
        FileSystem fs = new FileSystem();
        fs.mkdir("/Downloads");
        fs.mkdir("/Photos/Goa-trip");  // creates Photos and Goa-trip, like mkdir -p
        fs.writeFile("/Downloads/notes.txt", "Pay rent");
        fs.writeFile("/Downloads/todo.txt", "Pack bags\\nBook cab");
        fs.writeFile("/Photos/Goa-trip/beach.jpg", "x".repeat(2048));
        fs.mkdir("/Photos/Goa-trip");  // already exists: nothing happens

        System.out.println("ls /: " + fs.ls("/"));
        System.out.println("ls /Downloads: " + fs.ls("/Downloads"));
        System.out.println("read: " + fs.readFile("/Downloads/notes.txt"));
        System.out.println("*.txt: " + fs.find("/", SearchFilter.nameEndsWith(".txt")));
        SearchFilter bigText = SearchFilter.nameEndsWith(".txt").and(SearchFilter.minSize(10));
        System.out.println("*.txt, 10+ bytes: " + fs.find("/", bigText));
        System.out.println("1000+ bytes: " + fs.find("/", SearchFilter.minSize(1000)));
        System.out.println("size /Downloads: " + fs.size("/Downloads"));
        System.out.println("size /: " + fs.size("/"));

        attempt(() -> fs.writeFile("/Music/song.mp3", "la la"));
        attempt(() -> fs.mkdir("/Downloads/notes.txt/old"));
        attempt(() -> fs.readFile("/Downloads"));
        attempt(() -> fs.ls("Downloads"));
    }

    private static void attempt(Runnable action) {
        try {
            action.run();
        } catch (IllegalArgumentException e) {
            System.out.println("error: " + e.getMessage());
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `function show(items: readonly string[]): string {
  return \`[\${items.join(', ')}]\`;
}

function attempt(action: () => void): void {
  try {
    action();
  } catch (e) {
    console.log(\`error: \${e instanceof Error ? e.message : String(e)}\`);
  }
}

const fs = new FileSystem();
fs.mkdir('/Downloads');
fs.mkdir('/Photos/Goa-trip'); // creates Photos and Goa-trip, like mkdir -p
fs.writeFile('/Downloads/notes.txt', 'Pay rent');
fs.writeFile('/Downloads/todo.txt', 'Pack bags\\nBook cab');
fs.writeFile('/Photos/Goa-trip/beach.jpg', 'x'.repeat(2048));
fs.mkdir('/Photos/Goa-trip'); // already exists: nothing happens

console.log(\`ls /: \${show(fs.ls('/'))}\`);
console.log(\`ls /Downloads: \${show(fs.ls('/Downloads'))}\`);
console.log(\`read: \${fs.readFile('/Downloads/notes.txt')}\`);
console.log(\`*.txt: \${show(fs.find('/', SearchFilter.nameEndsWith('.txt')))}\`);
const bigText = SearchFilter.nameEndsWith('.txt').and(SearchFilter.minSize(10));
console.log(\`*.txt, 10+ bytes: \${show(fs.find('/', bigText))}\`);
console.log(\`1000+ bytes: \${show(fs.find('/', SearchFilter.minSize(1000)))}\`);
console.log(\`size /Downloads: \${fs.size('/Downloads')}\`);
console.log(\`size /: \${fs.size('/')}\`);

attempt(() => fs.writeFile('/Music/song.mp3', 'la la'));
attempt(() => fs.mkdir('/Downloads/notes.txt/old'));
attempt(() => fs.readFile('/Downloads'));
attempt(() => fs.ls('Downloads'));`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'text',
      caption: 'Output (the same from the Java and TypeScript versions).',
      code: `ls /: [Downloads/, Photos/]
ls /Downloads: [notes.txt, todo.txt]
read: Pay rent
*.txt: [/Downloads/notes.txt, /Downloads/todo.txt]
*.txt, 10+ bytes: [/Downloads/todo.txt]
1000+ bytes: [/Photos/Goa-trip/beach.jpg]
size /Downloads: 26
size /: 2074
error: No such file or directory: /Music
error: Not a directory: /Downloads/notes.txt
error: Is a directory: /Downloads
error: Paths must start with /: Downloads`,
    },
    {
      kind: 'text',
      text: '**What just happened.** The second `mkdir("/Photos/Goa-trip")` did nothing, as `mkdir -p` promises. The `.txt` search found both text files, and adding `minSize(10)` with `and` kept only the 18-byte `todo.txt`. The root’s size, 2074, is the same total the diagram added up node by node.\n\nThen the four mistakes. Each error names the exact part of the path that failed: `/Music` is missing, not `/Music/song.mp3`, and `notes.txt` is the file blocking the way. That comes from `walked`. **A good error message says where the path broke, not just that it did.**',
    },
    { kind: 'heading', text: 'Design decisions' },
    {
      kind: 'table',
      columns: ['Decision', 'Principle or pattern', 'Why'],
      rows: [
        ['`File` and `Directory` share the abstract `Node`', 'Composite', '`size` and `find` work on any node, at any depth, with no type checks.'],
        ['Children in a sorted map by name', 'Choose the structure for the questions asked', 'Lookup by name is fast, names are unique, and `ls` comes out sorted.'],
        ['Path parsing in one private method', 'DRY', 'Every operation splits paths the same way and refuses the same bad input.'],
        ['Filters that combine with `and` and `or`', 'Specification-style predicates', 'New searches need no change to `find`. Callers build the filter they need.'],
        ['`FileSystem` is the only class callers use', 'Facade-like entry point; encapsulation', 'Callers speak in paths. The tree can change inside without breaking them.'],
        ['Nodes don’t store their parent', 'KISS', 'No back-pointers to keep in step. Paths are built on the way down instead.'],
      ],
    },
    {
      kind: 'text',
      text: 'Two choices have a cost worth naming. First, `SearchFilter` sees only a name and a size. That kept it free of other types, but a filter on content or on the date a file changed would need a different `matches` signature. At that point, pass a small read-only object describing the file instead.\n\nSecond, the parent pointer. Without it, a node can’t report its own path, and `..` can’t be resolved by walking up. The extensions add it back when it’s needed.',
    },
    {
      kind: 'think',
      question: 'Why does `Node` declare `find`, instead of `FileSystem` walking the tree itself?',
      answer: 'If `FileSystem` walked the tree, it would need to ask each node “are you a folder?” and reach into its children. Every new operation would repeat that walking code. With `find` on `Node`, the walking lives in `Directory`, which owns the children, and the matching lives in `File`, which owns the content. Each class handles the part it knows about. The cost is that every new operation adds an abstract method to `Node` and an implementation to each subclass. When the operations multiply, the [Visitor](lesson:visitor) pattern moves them out into their own classes.',
    },
    { kind: 'heading', text: 'Concurrency and edge cases' },
    {
      kind: 'text',
      text: 'This design assumes one thread. Share it between threads and `mkdir` breaks first. Two threads both run `mkdir("/Photos")`, and both see that `Photos` is missing. Then both create it. Depending on timing, the second `add` throws “already exists”, so a request that should have worked fails. Or both pass the check before either one adds, and one new folder quietly replaces the other, along with anything already put inside it. That’s a check-then-act race, explained in [Concurrency Basics](lesson:concurrency-basics).\n\nThe simplest safe fix is one read-write lock for the whole tree. Many threads can read at once, and a writer waits for exclusive access. Java provides `ReentrantReadWriteLock`, covered in [Concurrency Patterns](lesson:concurrency-patterns). A finer design locks each directory separately. To avoid deadlock, threads then always take locks from the root downward, in the same order.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two threads run mkdir("/Photos") at once',
        width: 800,
        height: 400,
        nodes: [rThreadA, rThreadB, rFs, rRoot, rPhotos],
        edges: [
          { id: 'a-f', from: 'threadA', to: 'fs' },
          { id: 'b-f', from: 'threadB', to: 'fs' },
          { id: 'f-r', from: 'fs', to: 'root' },
          { id: 'r-p', from: 'root', to: 'photos', hidden: true },
        ],
        steps: [
          {
            title: 'Two threads, one missing folder',
            caption: 'Say two threads share the file system, and both call `mkdir("/Photos")` at the same moment. The tree holds only `Downloads`, so `Photos` doesn’t exist yet.',
            focus: ['threadA', 'threadB', 'fs'],
            activeEdges: ['a-f', 'b-f'],
            packets: [
              { path: ['threadA', 'fs'], label: 'mkdir("/Photos")' },
              { path: ['threadB', 'fs'], label: 'mkdir("/Photos")' },
            ],
            inspect: [{ label: 'tree', content: '/\n└── Downloads/', language: 'text' }],
          },
          {
            title: 'Both check, both see nothing',
            caption: 'Each thread runs the same loop. Both call `root.getChild("Photos")` before either has added anything, and both get an empty `Optional`. Each now believes it must create the folder.',
            focus: ['fs', 'root'],
            activeEdges: ['f-r'],
            packets: [
              { path: ['fs', 'root'], label: 'getChild ×2' },
              { path: ['root', 'fs'], label: 'empty, empty', tone: 'response', delay: 1 },
            ],
            nodeState: { threadA: { badge: 'Photos missing' }, threadB: { badge: 'Photos missing' } },
          },
          {
            title: 'Thread A creates Photos',
            caption: 'Thread A acts on what it saw. It makes a new `Directory("Photos")` and calls `root.add`. The name is free, so the folder goes in, and A’s `mkdir` returns.',
            show: ['photos', 'r-p'],
            focus: ['threadA', 'fs', 'root', 'photos'],
            activeEdges: ['f-r', 'r-p', 'a-f'],
            packets: [
              { path: ['fs', 'root'], label: 'add(Photos)', tone: 'data' },
              { path: ['fs', 'threadA'], label: 'done', tone: 'response', delay: 1 },
            ],
            nodeState: { threadA: { tone: 'ok', badge: 'created' }, threadB: { badge: 'Photos missing' }, photos: { tone: 'ok', badge: 'from A' } },
          },
          {
            title: 'Thread B acts on old news',
            caption: 'Thread B checked before A added, so it makes its own `Photos` and calls `root.add` too. Now the name is taken. `add` throws “Photos already exists”, and a request that should have worked fails.',
            focus: ['threadB', 'fs', 'root'],
            activeEdges: ['f-r', 'b-f'],
            packets: [
              { path: ['fs', 'root'], label: 'add(Photos)', tone: 'data' },
              { path: ['root', 'fs'], label: 'already exists', tone: 'error', delay: 1 },
              { path: ['fs', 'threadB'], label: 'already exists', tone: 'error', delay: 2 },
            ],
            nodeState: { threadB: { tone: 'error', badge: 'failed' }, photos: { tone: 'ok', badge: 'from A' } },
          },
          {
            title: 'Or, worse, a lost folder',
            caption: 'With slightly different timing, both threads pass the `containsKey` check inside `add` before either calls `put`. Then B’s `put` replaces A’s folder, along with anything A already put inside it, and neither thread sees an error.',
            focus: ['root', 'photos'],
            activeEdges: ['r-p'],
            nodeState: { photos: { tone: 'error', badge: 'replaced by B' } },
          },
          {
            title: 'One lock for the whole tree',
            caption: 'The fix from the text: hold one write lock for the whole `mkdir`. Thread B now waits until A is done, so its `getChild("Photos")` finds the folder, and B finishes without creating anything.',
            focus: ['threadB', 'fs', 'root', 'photos'],
            activeEdges: ['f-r', 'b-f', 'r-p'],
            packets: [
              { path: ['fs', 'root'], label: 'getChild(…)' },
              { path: ['root', 'fs'], label: 'Photos', tone: 'response', delay: 1 },
              { path: ['fs', 'threadB'], label: 'done', tone: 'response', delay: 2 },
            ],
            nodeState: { threadA: { tone: 'ok', badge: 'done' }, threadB: { tone: 'ok', badge: 'done' }, photos: { tone: 'ok', badge: 'from A' } },
          },
        ],
      },
    },
    {
      kind: 'table',
      columns: ['Edge case', 'What the design does'],
      rows: [
        ['Path without a leading `/`', 'Refused: “Paths must start with /”.'],
        ['`//` inside a path, or a trailing `/`', 'Empty parts are skipped, so `/Downloads//notes.txt` means `/Downloads/notes.txt`.'],
        ['`.` or `..` in a path', 'Refused, because relative names are out of scope.'],
        ['A file in the middle of a path', '“Not a directory”, naming that file.'],
        ['`mkdir` on a directory that exists', 'Nothing happens, as with `mkdir -p`.'],
        ['`writeFile` into a missing directory', '“No such file or directory”, naming the first missing part.'],
        ['`writeFile` or `readFile` on a directory', '“Is a directory”.'],
        ['`ls` on a file', 'A one-item list with the file’s name. Unix `ls` also lists a file instead of failing.'],
        ['`size` of an empty directory', '0.'],
      ],
    },
    { kind: 'heading', text: 'Extensions' },
    {
      kind: 'list',
      items: [
        '**Delete and move.** `rm` removes a child from its directory’s map; composition means its whole subtree goes with it, just as deleting Goa-trip deletes every photo inside. `mv` detaches a node and adds it elsewhere. It must refuse to move a folder into its own subtree, or part of the tree would be cut off from the root.',
        '**Relative paths and `cd`.** Keep a current directory, and give each node a reference to its parent so `..` can walk up. Parsing grows enough to deserve its own `Path` value object, with `resolve` and `normalize` methods.',
        '**Metadata and permissions.** Add owner, creation time and permission bits to `Node`. Filters on these fields need more than a name and a size, so `matches` would take a read-only description of the file. `FileSystem` checks permissions in `resolve`, the one place every path passes through.',
      ],
    },
    {
      kind: 'text',
      text: 'Each extension changes a class that already owns the data involved: the directory map, the path parser, or the node. Nothing needs a rewrite. That’s what Composite and clear jobs buy you. **One shared type, and a folder of folders is no harder than a single file.**',
    },
  ],
  takeaways: [
    'A file system is a tree, and Composite models it: `File` and `Directory` share the abstract `Node`, and a directory contains `Node`s.',
    'Operations such as `size` and `find` recurse through the tree with no type checks: each node answers for itself.',
    'Parse and resolve paths in one place, walking one `getChild` per name, and name the exact part of the path that failed.',
    'Small filters that combine with `and` and `or` keep `find` closed to change: callers build the search they need.',
    'Under concurrency, `mkdir` is a check-then-act race. A read-write lock for the tree is the simple fix.',
  ],
  explainIt:
    'I would model the tree with the Composite pattern: an abstract `Node` with a name, `size()` and `find()`, and two subclasses, `File` with content and `Directory` with a sorted map of child nodes. A directory’s size is the sum of its children’s sizes, and its `find` asks each child in turn, so neither ever checks a node’s type. A `FileSystem` class is the entry point. It splits a path into names and walks from the root with one `getChild` per name, which gives `mkdir -p`, `ls`, reading and writing.\n\nSearches take a `SearchFilter` that combines with `and` and `or`, so new kinds of search need no new methods. Errors name the exact failing part of the path. For concurrency I would start with one read-write lock for the tree, and move to per-directory locks taken from the root downward if contention shows up.',
  references: [
    {
      title: 'Composite',
      url: 'https://refactoring.guru/design-patterns/composite',
      source: 'Refactoring.Guru',
      note: 'The pattern behind `Node`, `File` and `Directory`, with structure diagrams and examples.',
    },
    {
      title: 'mkdir',
      url: 'https://pubs.opengroup.org/onlinepubs/9799919799/utilities/mkdir.html',
      source: 'The Open Group (POSIX.1-2024)',
      note: 'The standard definition of `mkdir` and its `-p` option.',
    },
    {
      title: 'Files (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html',
      source: 'Oracle Java SE 21 API documentation',
      note: 'Java’s real file operations, including `createDirectories`, the `mkdir -p` of the JDK.',
    },
    {
      title: 'Predicate (Java SE 21 & JDK 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/Predicate.html',
      source: 'Oracle Java SE 21 API documentation',
      note: 'The JDK interface with the same `and` / `or` shape as `SearchFilter`.',
    },
  ],
});
