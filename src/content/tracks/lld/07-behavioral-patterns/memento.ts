import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 0: the first version and its back door ---------- */

const bCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'any part of the app',
  kind: 'generic',
  x: 120,
  y: 210,
  w: 170,
  info: 'Any code in the app. Once the editor has public setters, every class can call them, not just `History`.',
};

const bHistory: DiagramNode = {
  id: 'history',
  label: 'history: History',
  sublabel: 'first version',
  kind: 'object',
  x: 430,
  y: 85,
  w: 190,
  info: 'The first-version history. It copies the text and the cursor out through getters, into two stacks, and writes them back through setters.',
};

const bEditor: DiagramNode = {
  id: 'editor',
  label: 'editor: Editor',
  sublabel: 'with public setters',
  kind: 'object',
  x: 430,
  y: 300,
  w: 190,
  info: 'The first-version editor. `setText` and `setCursor` were added only so that undo could work, and they let anyone break its rules.',
};

/* ---------- Diagram 1: the class diagram, built up ---------- */

const cEditor: DiagramNode = {
  id: 'editor',
  label: 'Editor',
  kind: 'class',
  x: 150,
  y: 125,
  members: [
    '- text: String',
    '- cursor: int',
    '---',
    '+ type(words: String): void',
    '+ moveCursor(position: int): void',
    '+ save(label: String): EditorMemento',
    '+ restore(m: EditorMemento): void',
  ],
  info: '**Editor** is the originator: the note whose state is saved. Its fields are private and it has no setters. Only `save` and `restore` deal with snapshots.',
};

const cMemento: DiagramNode = {
  id: 'memento',
  label: 'EditorMemento',
  kind: 'class',
  stereotype: 'interface',
  x: 430,
  y: 330,
  members: ['+ getLabel(): String'],
  hidden: true,
  info: '**EditorMemento** is the only view of a snapshot that the rest of the program gets. It offers a label for an Undo menu and nothing else.',
};

const cSnapshot: DiagramNode = {
  id: 'snapshot',
  label: 'Editor.Snapshot',
  kind: 'class',
  x: 150,
  y: 400,
  members: ['- text: String', '- cursor: int', '- label: String', '---', '+ getLabel(): String', '+ toString(): String'],
  hidden: true,
  info: '**Snapshot** holds a copy of the editor’s state. It is a private record nested inside `Editor`, so no other class can name it or read its fields.',
};

const cHistory: DiagramNode = {
  id: 'history',
  label: 'History',
  kind: 'class',
  x: 640,
  y: 125,
  members: [
    '- editor: Editor',
    '- maxSize: int',
    '- undoStack: Deque<EditorMemento>',
    '- redoStack: Deque<EditorMemento>',
    '---',
    '+ backup(label: String): void',
    '+ undo(): boolean',
    '+ redo(): boolean',
    '+ getUndoLabel(): Optional<String>',
  ],
  hidden: true,
  info: '**History** is the caretaker. It decides when to take a snapshot and when to restore one. It stores snapshots by the `EditorMemento` type, so it cannot look inside them.',
};

/* ---------- Diagram 2: one backup and one undo, call by call ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the main method',
  kind: 'generic',
  x: 110,
  y: 200,
  w: 160,
  info: 'The code that uses the editor. In Priya’s notes app, this would be the keyboard handler and the Ctrl+Z shortcut.',
};

const rHistory: DiagramNode = {
  id: 'history',
  label: 'history: History',
  kind: 'object',
  x: 400,
  y: 90,
  w: 180,
  info: 'The caretaker. It holds a reference to the editor and two stacks of mementos: one for undo, one for redo.',
};

const rEditor: DiagramNode = {
  id: 'editor',
  label: 'editor: Editor',
  kind: 'object',
  x: 400,
  y: 310,
  w: 180,
  info: 'The originator: Priya’s note. It holds the text and the cursor position, and it is the only object that can read a snapshot.',
};

const rM1: DiagramNode = {
  id: 'm1',
  label: 'm1: Snapshot',
  kind: 'object',
  x: 670,
  y: 140,
  w: 170,
  hidden: true,
  info: 'The snapshot taken before typing " and towel". The history sees it only as an `EditorMemento`.',
};

const rM2: DiagramNode = {
  id: 'm2',
  label: 'm2: Snapshot',
  kind: 'object',
  x: 670,
  y: 280,
  w: 170,
  hidden: true,
  info: 'The snapshot taken just before the undo, so that redo can bring " and towel" back.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Priya is writing the packing list for a Goa trip in her notes app. She means to select one word, selects the whole list instead, and types right over it. Her stomach drops. Then she presses Ctrl+Z, and the list is back, with the cursor exactly where it was.\n\nThe idea behind undo is simple: before each change, keep a copy of the note’s state; to undo, put the copy back. The hard part is *who* makes the copy. A first attempt lets a separate `History` class read the editor’s fields and write them back. For that, `Editor` gets public setters that exist only for undo.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Editor.java',
      caption: 'The problem, part 1: setters added only so that undo can work.',
      code: `public class Editor {
    private String text = "";
    private int cursor = 0;

    public void type(String words) {
        text = text.substring(0, cursor) + words + text.substring(cursor);
        cursor += words.length();
    }

    public String getText() {
        return text;
    }

    public int getCursor() {
        return cursor;
    }

    // Added only so that History can put old values back.
    public void setText(String text) {
        this.text = text;
    }

    public void setCursor(int cursor) {
        this.cursor = cursor;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'editor.ts',
          code: `class Editor {
  private text = '';
  private cursor = 0;

  type(words: string): void {
    this.text = this.text.slice(0, this.cursor) + words + this.text.slice(this.cursor);
    this.cursor += words.length;
  }

  getText(): string {
    return this.text;
  }

  getCursor(): number {
    return this.cursor;
  }

  // Added only so that History can put old values back.
  setText(text: string): void {
    this.text = text;
  }

  setCursor(cursor: number): void {
    this.cursor = cursor;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`type` inserts text at the cursor. The two setters at the bottom exist only so that another class can put old values back.\n\nThe history keeps one stack of old texts and one of old cursor positions. A **stack** is a list where the last item added is the first one taken out, which is exactly the order undo needs. Java’s `ArrayDeque` works as a stack: `push` adds to the front and `pop` takes from the front.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'History.java',
      caption: 'The problem, part 2: the history copies every field itself.',
      code: `import java.util.ArrayDeque;
import java.util.Deque;

public class History {
    private final Deque<String> texts = new ArrayDeque<>();
    private final Deque<Integer> cursors = new ArrayDeque<>();

    public void backup(Editor editor) {
        texts.push(editor.getText());
        cursors.push(editor.getCursor());
    }

    public void undo(Editor editor) {
        if (texts.isEmpty()) {
            return;
        }
        editor.setText(texts.pop());
        editor.setCursor(cursors.pop());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'history.ts',
          code: `class History {
  private readonly texts: string[] = [];
  private readonly cursors: number[] = [];

  backup(editor: Editor): void {
    this.texts.push(editor.getText());
    this.cursors.push(editor.getCursor());
  }

  undo(editor: Editor): void {
    const text = this.texts.pop();
    const cursor = this.cursors.pop();
    if (text === undefined || cursor === undefined) {
      return;
    }
    editor.setText(text);
    editor.setCursor(cursor);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`backup` copies each field out through a getter, and `undo` pushes each one back through a setter. It works, but look at what it cost:',
    },
    {
      kind: 'list',
      items: [
        '**The editor lost control of its rules.** Any code can now call `setCursor(99)` while the note says “Pack shoes”, which is 10 characters long. The next `type` call then goes wrong, far from the line that caused it: Java throws an exception, and TypeScript quietly leaves the cursor past the end of the text.',
        '**History knows every field.** Add a selection range or a font to the editor, and `History` must change too, along with every other place that copies editor state.',
        '**Two stacks must stay in step.** If one push succeeds and the other is forgotten, undo restores a text with the wrong cursor.',
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The back door, step by step',
        width: 800,
        height: 380,
        nodes: [bCode, bHistory, bEditor],
        edges: [
          { id: 'b-h-e', from: 'history', to: 'editor' },
          { id: 'b-c-e', from: 'code', to: 'editor' },
        ],
        steps: [
          {
            title: 'Setters added for undo',
            caption: '`History` copies the text and the cursor out through getters and writes them back through setters. The note says “Pack shoes”, 10 characters, with the cursor at the end.',
            focus: ['history', 'editor'],
            activeEdges: ['b-h-e'],
            inspect: [
              { label: 'editor', content: 'text   = "Pack shoes"   // 10 characters\ncursor = 10', language: 'text' },
              { label: 'history', content: 'texts   = []\ncursors = []', language: 'text' },
            ],
          },
          {
            title: 'Anyone can use them',
            caption: 'Nothing limits the setters to `History`. Any code can call them, for example `setCursor(99)`.',
            focus: ['code', 'editor'],
            activeEdges: ['b-c-e'],
            packets: [{ path: ['code', 'editor'], label: 'setCursor(99)' }],
          },
          {
            title: 'The editor cannot refuse',
            caption: 'The setter simply assigns the value. The cursor now points far past the end of a 10-character note, and nothing has complained yet.',
            focus: ['editor'],
            nodeState: { editor: { tone: 'warn', badge: 'cursor 99 of 10' } },
            inspect: [{ label: 'editor', content: 'text   = "Pack shoes"   // 10 characters\ncursor = 99', language: 'text' }],
          },
          {
            title: 'Priya keeps typing',
            caption: 'Later, Priya types “ and towel”. Your code calls `type`, which cuts the text at the cursor.',
            focus: ['code', 'editor'],
            activeEdges: ['b-c-e'],
            packets: [{ path: ['code', 'editor'], label: 'type(" and towel")' }],
          },
          {
            title: 'It breaks here, far from the cause',
            caption: 'In Java, `text.substring(0, 99)` throws, and the stack trace points at `type`, not at the line that set the cursor. TypeScript’s `substring` quietly clamps instead, leaving the cursor at 109.',
            focus: ['code', 'editor'],
            activeEdges: ['b-c-e'],
            nodeState: { editor: { tone: 'error', badge: 'exception' } },
            packets: [{ path: ['editor', 'code'], label: 'exception', tone: 'error' }],
            inspect: [{ label: 'Java', content: 'StringIndexOutOfBoundsException\nthrown inside type(), not setCursor()', language: 'text' }],
          },
          {
            title: 'What the back door cost',
            caption: 'The editor lost control of its own rules, and `History` must change whenever the editor gains a field. Undo should not need a back door.',
            focus: ['history', 'editor'],
            activeEdges: ['b-h-e'],
            nodeState: { history: { tone: 'warn', badge: 'knows all fields' }, editor: { tone: 'error', badge: 'rules bypassed' } },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Undo should not need a back door into the editor.**\n\nSo let the editor copy its own state. It packs the copy into a sealed object that only it can open. Other objects may store that object and hand it back, but they cannot read it. This is the **Memento** pattern. The *Design Patterns* book (1994) states its intent as capturing an object’s internal state, without breaking encapsulation, so that the object can be restored to that state later.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'A save point in a phone game',
      text: 'Kabir is on level 12 of a puzzle game. Before the hard part, the game saves his progress: the level, his coins, his power-ups. The phone stores that save file. It can copy it, delete it and show its name in a list, but it cannot make sense of what is inside. When Kabir fails, the game loads its own save and puts him back exactly where he was.',
    },
    {
      kind: 'table',
      caption: 'The save point, part by part.',
      columns: ['In the game', 'In the pattern', 'In the notes app'],
      rows: [
        ['The game, which knows its own progress', 'The **originator**', '`Editor`'],
        ['The save file', 'The **memento**: a sealed snapshot', '`EditorMemento`'],
        ['The name in the list', 'The only part outsiders can read', '`getLabel()`'],
        ['The phone’s storage', 'The **caretaker**: keeps mementos, never opens them', '`History`'],
        ['Loading the save', 'The originator restores itself', '`editor.restore(m)`'],
      ],
    },
    {
      kind: 'text',
      text: '**The editor packs the box. The history only carries it.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Memento', meaning: 'An object that holds a snapshot of another object’s internal state. Only the object that made it can read it.' },
        { term: 'Originator', meaning: 'The object whose state is saved. It creates mementos of itself and restores itself from them. Here, `Editor`.' },
        { term: 'Caretaker', meaning: 'The object that keeps mementos and decides when to save and when to restore. It never looks inside them. Here, `History`.' },
        { term: 'Snapshot', meaning: 'A copy of an object’s state at one moment. Later changes to the object do not change the snapshot.' },
      ],
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'Here is the shape of the design before any code. The important part is a line that is missing at the end.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Memento: the editor saves itself, the history only stores',
        width: 800,
        height: 480,
        nodes: [cEditor, cMemento, cSnapshot, cHistory],
        edges: [
          { id: 'snap-mem', from: 'snapshot', to: 'memento', relation: 'implements', hidden: true },
          { id: 'ed-snap', from: 'editor', to: 'snapshot', relation: 'dependency', label: 'creates', hidden: true },
          { id: 'ed-mem', from: 'editor', to: 'memento', relation: 'dependency', hidden: true },
          { id: 'hist-ed', from: 'history', to: 'editor', relation: 'association', toLabel: '1', hidden: true },
          { id: 'hist-mem', from: 'history', to: 'memento', relation: 'association', toLabel: '0..*', hidden: true },
        ],
        steps: [
          {
            title: 'The originator',
            caption: '`Editor` holds the note’s text and the cursor in private fields. There are no setters. Two new methods deal with snapshots: `save` makes one, and `restore` loads one.',
            focus: ['editor'],
          },
          {
            title: 'What outsiders see',
            caption: '`EditorMemento` is an interface with one method, `getLabel`. A label such as "type towel" is enough for an Undo menu. It reveals nothing about the text or the cursor.',
            show: ['memento'],
            focus: ['memento'],
          },
          {
            title: 'What is really inside',
            caption: '`Snapshot` implements the interface and holds the copied text and cursor. It is private and nested inside `Editor`, so no other class can even name it. Its `toString` shows only the label.',
            show: ['snapshot', 'snap-mem'],
            focus: ['snapshot', 'memento'],
            activeEdges: ['snap-mem'],
          },
          {
            title: 'Only the editor makes and opens snapshots',
            caption: '`save` creates a `Snapshot` and returns it typed as `EditorMemento`. `restore` takes an `EditorMemento` back. Being the enclosing class, `Editor` is allowed to read the snapshot’s private fields.',
            show: ['ed-snap', 'ed-mem'],
            focus: ['editor', 'snapshot', 'memento'],
            activeEdges: ['ed-snap', 'ed-mem'],
          },
          {
            title: 'The caretaker',
            caption: '`History` decides when to save and when to restore. It keeps two stacks, one for undo and one for redo, and a size limit. `getUndoLabel` names the next undo, for an Undo menu.',
            show: ['history'],
            focus: ['history'],
          },
          {
            title: 'History works with one editor',
            caption: 'The history holds a reference to exactly one editor. It calls `save` and `restore` on it, and nothing else.',
            show: ['hist-ed'],
            focus: ['history', 'editor'],
            activeEdges: ['hist-ed'],
          },
          {
            title: 'History stores mementos',
            caption: 'The stacks hold any number of mementos, typed as `EditorMemento`. Through that type, the history can call `getLabel` and nothing more, like the phone reading a save file’s name.',
            show: ['hist-mem'],
            focus: ['history', 'memento'],
            activeEdges: ['hist-mem'],
          },
          {
            title: 'The line that is not there',
            caption: 'No line joins `History` to `Snapshot`. Adding a field to the editor changes `Editor` and `Snapshot`, both in one file. `History` does not change.',
            focus: ['editor', 'memento', 'snapshot', 'history'],
            activeEdges: ['hist-ed', 'hist-mem', 'snap-mem'],
            inspect: [
              {
                label: 'What History can do',
                content: 'can:     store a memento, hand it back,\n         call getLabel()\ncannot:  read its text or cursor, change them,\n         create a Snapshot itself',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'Start with the narrow view that the caretaker gets: an interface with a single method that returns a label for display.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'EditorMemento.java',
      caption: 'The only part of a snapshot that the rest of the program can see.',
      code: `public interface EditorMemento {
    /** A short name for the change this snapshot can undo, such as "type towel". */
    String getLabel();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'editorMemento.ts',
          code: `interface EditorMemento {
  /** A short name for the change this snapshot can undo, such as "type towel". */
  getLabel(): string;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the editor. Its setters are gone. In their place are `save` and `restore`, and a private nested type that holds the copy.\n\nThe nested type is a Java **record**: a short way to declare a class whose only job is to hold some values. `record Snapshot(String text, int cursor, String label)` gets private final fields, a constructor and a read method for each value. Because `Snapshot` is `private`, only `Editor` can use those read methods. A record also gets a `toString` that prints every value, which would let any holder read the snapshot, so `Snapshot` overrides it to show only the label.\n\nOne detail matters for correctness. Java strings never change once created, so the snapshot can safely keep a reference to the same `String`. A mutable field, such as a list, would have to be copied.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Editor.java',
      caption: 'The originator. Snapshot lives inside it, so only Editor can read one.',
      code: `public class Editor {
    private String text = "";
    private int cursor = 0;

    public void type(String words) {
        text = text.substring(0, cursor) + words + text.substring(cursor);
        cursor += words.length();
    }

    public void moveCursor(int position) {
        if (position < 0 || position > text.length()) {
            throw new IllegalArgumentException("cursor must be between 0 and " + text.length());
        }
        cursor = position;
    }

    public String getText() {
        return text;
    }

    public int getCursor() {
        return cursor;
    }

    public EditorMemento save(String label) {
        return new Snapshot(text, cursor, label);
    }

    public void restore(EditorMemento memento) {
        if (!(memento instanceof Snapshot snapshot)) {
            throw new IllegalArgumentException("not a snapshot made by an Editor");
        }
        text = snapshot.text();
        cursor = snapshot.cursor();
    }

    private record Snapshot(String text, int cursor, String label) implements EditorMemento {
        @Override
        public String getLabel() {
            return label;
        }

        // The generated toString would print the text and cursor to any caller.
        @Override
        public String toString() {
            return "Snapshot[label=" + label + "]";
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'editor.ts',
          code: `class Editor {
  private text = '';
  private cursor = 0;

  type(words: string): void {
    this.text = this.text.slice(0, this.cursor) + words + this.text.slice(this.cursor);
    this.cursor += words.length;
  }

  moveCursor(position: number): void {
    if (!Number.isInteger(position) || position < 0 || position > this.text.length) {
      throw new RangeError(\`cursor must be between 0 and \${this.text.length}\`);
    }
    this.cursor = position;
  }

  getText(): string {
    return this.text;
  }

  getCursor(): number {
    return this.cursor;
  }

  save(label: string): EditorMemento {
    return new Snapshot(this.text, this.cursor, label);
  }

  restore(memento: EditorMemento): void {
    if (!(memento instanceof Snapshot)) {
      throw new TypeError('not a snapshot made by an Editor');
    }
    this.text = memento.text;
    this.cursor = memento.cursor;
  }
}

// Not exported from editor.ts: other modules see only EditorMemento.
class Snapshot implements EditorMemento {
  readonly text: string;
  readonly cursor: number;
  private readonly label: string;

  constructor(text: string, cursor: number, label: string) {
    this.text = text;
    this.cursor = cursor;
    this.label = label;
  }

  getLabel(): string {
    return this.label;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`moveCursor` guards the editor’s rule again: the cursor can never point past the end of the text. `restore` checks that it was given one of its own snapshots. `memento instanceof Snapshot snapshot` tests the type and, if it matches, names the result `snapshot` in one step.\n\nTypeScript has no nested private classes. The TypeScript version keeps `Snapshot` in the same file as `Editor` and does not export it, so other files only ever see `EditorMemento`. That boundary is checked by the compiler only. At run time, JavaScript code could still read `memento.text`.',
    },
    {
      kind: 'text',
      text: 'Last, the caretaker. Before every change, the app calls `backup`, which asks the editor for a memento and pushes it on the undo stack. `undo` pops a memento and gives it back to the editor. Before restoring, it saves the current state on the redo stack, so the undo itself can be undone.\n\nTwo more rules keep the history honest. A new change clears the redo stack, because the old “future” no longer follows from the present. And the undo stack has a size limit: when it is full, the oldest memento is dropped.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'History.java',
      caption: 'The caretaker. It never looks inside a memento.',
      code: `import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Optional;

public class History {
    private final Editor editor;
    private final int maxSize;
    private final Deque<EditorMemento> undoStack = new ArrayDeque<>();
    private final Deque<EditorMemento> redoStack = new ArrayDeque<>();

    public History(Editor editor, int maxSize) {
        if (maxSize < 1) {
            throw new IllegalArgumentException("maxSize must be at least 1");
        }
        this.editor = editor;
        this.maxSize = maxSize;
    }

    /** Call this just before every change to the editor. */
    public void backup(String label) {
        undoStack.push(editor.save(label));
        if (undoStack.size() > maxSize) {
            undoStack.removeLast(); // forget the oldest snapshot
        }
        redoStack.clear();
    }

    public boolean undo() {
        EditorMemento previous = undoStack.poll();
        if (previous == null) {
            return false;
        }
        redoStack.push(editor.save(previous.getLabel()));
        editor.restore(previous);
        return true;
    }

    public boolean redo() {
        EditorMemento next = redoStack.poll();
        if (next == null) {
            return false;
        }
        undoStack.push(editor.save(next.getLabel()));
        editor.restore(next);
        return true;
    }

    public Optional<String> getUndoLabel() {
        return Optional.ofNullable(undoStack.peek()).map(EditorMemento::getLabel);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'history.ts',
          code: `class History {
  private readonly editor: Editor;
  private readonly maxSize: number;
  // The end of each array is the top of the stack.
  private readonly undoStack: EditorMemento[] = [];
  private readonly redoStack: EditorMemento[] = [];

  constructor(editor: Editor, maxSize: number) {
    if (!Number.isInteger(maxSize) || maxSize < 1) {
      throw new RangeError('maxSize must be at least 1');
    }
    this.editor = editor;
    this.maxSize = maxSize;
  }

  /** Call this just before every change to the editor. */
  backup(label: string): void {
    this.undoStack.push(this.editor.save(label));
    if (this.undoStack.length > this.maxSize) {
      this.undoStack.shift(); // forget the oldest snapshot
    }
    this.redoStack.length = 0;
  }

  undo(): boolean {
    const previous = this.undoStack.pop();
    if (previous === undefined) {
      return false;
    }
    this.redoStack.push(this.editor.save(previous.getLabel()));
    this.editor.restore(previous);
    return true;
  }

  redo(): boolean {
    const next = this.redoStack.pop();
    if (next === undefined) {
      return false;
    }
    this.undoStack.push(this.editor.save(next.getLabel()));
    this.editor.restore(next);
    return true;
  }

  getUndoLabel(): string | null {
    return this.undoStack.at(-1)?.getLabel() ?? null;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`History` never mentions text or cursors. `poll` works like `pop`, but on an empty stack it returns `null` instead of throwing.\n\nNow Priya’s packing list, in code. She types a line, adds to it, then moves the cursor back to slip in one more word.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Typing, moving the cursor, undoing and redoing.',
      code: `Editor editor = new Editor();
History history = new History(editor, 50);

history.backup("type shoes");
editor.type("Pack shoes");
history.backup("type towel");
editor.type(" and towel");
editor.moveCursor(4);
history.backup("type my");
editor.type(" my");
System.out.println(editor.getText() + " (cursor " + editor.getCursor() + ")");
System.out.println("Undo: " + history.getUndoLabel().orElse("nothing"));

history.undo();
System.out.println(editor.getText() + " (cursor " + editor.getCursor() + ")");
history.undo();
System.out.println(editor.getText() + " (cursor " + editor.getCursor() + ")");
history.redo();
System.out.println(editor.getText() + " (cursor " + editor.getCursor() + ")");

history.undo();
history.undo();
System.out.println("[" + editor.getText() + "] " + history.undo());
// Pack my shoes and towel (cursor 7)
// Undo: type my
// Pack shoes and towel (cursor 4)
// Pack shoes (cursor 10)
// Pack shoes and towel (cursor 4)
// [] false`,
      alternatives: [
        {
          language: 'ts',
          code: `const editor = new Editor();
const history = new History(editor, 50);

history.backup('type shoes');
editor.type('Pack shoes');
history.backup('type towel');
editor.type(' and towel');
editor.moveCursor(4);
history.backup('type my');
editor.type(' my');
console.log(\`\${editor.getText()} (cursor \${editor.getCursor()})\`);
console.log(\`Undo: \${history.getUndoLabel() ?? 'nothing'}\`);

history.undo();
console.log(\`\${editor.getText()} (cursor \${editor.getCursor()})\`);
history.undo();
console.log(\`\${editor.getText()} (cursor \${editor.getCursor()})\`);
history.redo();
console.log(\`\${editor.getText()} (cursor \${editor.getCursor()})\`);

history.undo();
history.undo();
console.log(\`[\${editor.getText()}] \${history.undo()}\`);
// Pack my shoes and towel (cursor 7)
// Undo: type my
// Pack shoes and towel (cursor 4)
// Pack shoes (cursor 10)
// Pack shoes and towel (cursor 4)
// [] false`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Three changes, three backups. The first undo took out “ my” and put the cursor back at 4, where Priya had moved it. The second took out “ and towel”.\n\nNow look at the redo line. It brings back “Pack shoes and towel” with the cursor at 4, not 20, because that is where the cursor sat just before the undo. The last two undos empty the note, and one more finds nothing left, so it returns `false`.',
    },
    { kind: 'heading', text: 'One backup and one undo, call by call' },
    {
      kind: 'text',
      text: 'The diagram follows a shorter session. “Pack shoes” is already on screen and the history is empty. Priya types “ and towel”, then presses Ctrl+Z straight away. Then she presses it once too often, and starts typing again. Watch who reads the snapshot. Only the editor ever does.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Saving a snapshot, then restoring it',
        width: 800,
        height: 380,
        nodes: [rCode, rHistory, rEditor, rM1, rM2],
        edges: [
          { id: 'c-h', from: 'code', to: 'history' },
          { id: 'c-e', from: 'code', to: 'editor' },
          { id: 'h-e', from: 'history', to: 'editor' },
        ],
        steps: [
          {
            title: 'Before the change',
            caption: 'The note says "Pack shoes" with the cursor at 10. Priya is about to type " and towel", so your code first asks the history for a backup.',
            focus: ['code', 'history'],
            activeEdges: ['c-h'],
            packets: [{ path: ['code', 'history'], label: 'backup("type…")' }],
            inspect: [{ label: 'editor', content: 'text   = "Pack shoes"\ncursor = 10', language: 'text' }],
          },
          {
            title: 'History asks the editor',
            caption: 'The history cannot copy the editor’s fields, because it cannot see them. It asks the editor to save itself.',
            focus: ['history', 'editor'],
            activeEdges: ['h-e'],
            packets: [{ path: ['history', 'editor'], label: 'save("type towel")' }],
          },
          {
            title: 'The editor makes a snapshot',
            caption: 'The editor creates a `Snapshot` holding its current text, its cursor and the label.',
            show: ['m1'],
            focus: ['editor', 'm1'],
            nodeState: { m1: { tone: 'ok', badge: 'new' } },
            inspect: [{ label: 'm1 (only Editor can read this)', content: 'text   = "Pack shoes"\ncursor = 10\nlabel  = "type towel"', language: 'text' }],
          },
          {
            title: 'The history stores it',
            caption: 'The editor returns the snapshot typed as `EditorMemento`. The history pushes it on the undo stack without looking inside.',
            focus: ['history', 'editor', 'm1'],
            activeEdges: ['h-e'],
            packets: [{ path: ['editor', 'history'], label: 'm1', tone: 'response' }],
            inspect: [{ label: 'history', content: 'undoStack = [m1]\nredoStack = []', language: 'text' }],
          },
          {
            title: 'The change happens',
            caption: 'Priya types " and towel". The snapshot does not change, because it holds its own copy of the values.',
            focus: ['code', 'editor'],
            activeEdges: ['c-e'],
            packets: [{ path: ['code', 'editor'], label: 'type(" and towel")' }],
            inspect: [{ label: 'editor', content: 'text   = "Pack shoes and towel"\ncursor = 20', language: 'text' }],
          },
          {
            title: 'Priya presses Ctrl+Z',
            caption: 'Your code calls `undo` on the history.',
            focus: ['code', 'history'],
            activeEdges: ['c-h'],
            packets: [{ path: ['code', 'history'], label: 'undo()' }],
          },
          {
            title: 'Save the present for redo',
            caption: 'The history pops `m1` from the undo stack. Before going back, it asks for one more snapshot of the current state, with the same label, and pushes it on the redo stack.',
            show: ['m2'],
            focus: ['history', 'editor', 'm2'],
            activeEdges: ['h-e'],
            packets: [
              { path: ['history', 'editor'], label: 'save("type towel")' },
              { path: ['editor', 'history'], label: 'm2', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'm2 (only Editor can read this)', content: 'text   = "Pack shoes and towel"\ncursor = 20\nlabel  = "type towel"', language: 'text' },
              { label: 'history', content: 'undoStack = []\nredoStack = [m2]', language: 'text' },
            ],
          },
          {
            title: 'Hand the old snapshot back',
            caption: 'The history passes `m1`, the snapshot it just popped, to `restore`.',
            focus: ['history', 'editor', 'm1'],
            activeEdges: ['h-e'],
            packets: [{ path: ['history', 'editor'], label: 'restore(m1)' }],
            inspect: [{ label: 'history', content: 'undoStack = []\nredoStack = [m2]', language: 'text' }],
          },
          {
            title: 'The editor opens it',
            caption: 'Only the editor knows that `m1` is a `Snapshot`. It reads the text and cursor and puts them back in its own fields. Its rules were never bypassed.',
            focus: ['editor', 'm1'],
            nodeState: { editor: { tone: 'ok', badge: 'restored' } },
            inspect: [{ label: 'editor', content: 'text   = "Pack shoes"\ncursor = 10', language: 'text' }],
          },
          {
            title: 'Undo is done',
            caption: 'The history returns `true` to your code, and Priya sees "Pack shoes" again. A later `redo` would hand `m2` to the editor in the same way.',
            focus: ['code', 'history'],
            activeEdges: ['c-h'],
            packets: [{ path: ['history', 'code'], label: 'true', tone: 'response' }],
          },
          {
            title: 'Ctrl+Z on an empty history',
            caption: 'Priya presses Ctrl+Z once more. `poll` finds the undo stack empty and returns `null`, so `undo` returns `false` straight away. Nothing is saved or restored, and the note still says "Pack shoes".',
            focus: ['code', 'history'],
            activeEdges: ['c-h'],
            nodeState: { history: { tone: 'warn', badge: 'nothing to undo' } },
            packets: [
              { path: ['code', 'history'], label: 'undo()' },
              { path: ['history', 'code'], label: 'false', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'history', content: 'undoStack = []   // poll() returns null\nredoStack = [m2]', language: 'text' }],
          },
          {
            title: 'A new change clears redo',
            caption: 'Priya starts typing again, so your code calls `backup` first. The history saves a fresh snapshot, as before, then clears the redo stack: `m2` is dropped, because that future no longer follows from the present. Through all of it, only the editor ever opened a snapshot.',
            focus: ['code', 'history', 'm2'],
            activeEdges: ['c-h'],
            nodeState: { m2: { tone: 'warn', badge: 'dropped' } },
            packets: [{ path: ['code', 'history'], label: 'backup("type…")' }],
            inspect: [{ label: 'history', content: 'undoStack = [new snapshot of "Pack shoes"]\nredoStack = []   // m2 dropped', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**A memento is opened only by the object that made it.**',
    },
    {
      kind: 'think',
      question: 'Suppose the editor kept its text in a `StringBuilder` (a text buffer that can be changed in place) and the snapshot stored that same `StringBuilder`. What would undo do?',
      answer: 'Nothing useful. The snapshot and the editor would share one buffer, so every later change to the editor would also appear in the “old” snapshot. Restoring it would put back the current text. A snapshot of mutable data must copy it, for example with `buffer.toString()`. For nested objects that means a deep copy, as [Prototype](lesson:prototype) explains. The `String` version is safe only because strings never change.',
    },
    { kind: 'heading', text: 'Memento or Command for undo' },
    {
      kind: 'text',
      text: 'The [Command](lesson:command) lesson builds undo a different way. Each command knows how to reverse itself: an insert command undoes by deleting the same characters. Memento does not reverse anything. It saves the whole state and puts it back. Both are standard, and they are often combined.',
    },
    {
      kind: 'table',
      caption: 'Two ways to build undo.',
      columns: ['', 'Command with undo()', 'Memento'],
      rows: [
        ['What is stored', 'The change: what was done and how to reverse it', 'The state before the change'],
        ['Memory per step', 'Small, for example "inserted 3 characters at 4"', 'A full copy of the state'],
        ['Correctness', 'Every command must reverse itself exactly; a bug in one breaks undo', 'Always returns to exactly the saved state'],
        ['New kinds of change', 'Each needs its own reverse logic', 'Nothing extra: any change can be undone'],
        ['Good fit', 'Large documents, small edits', 'Small or complex state that is hard to reverse'],
      ],
    },
    {
      kind: 'text',
      text: 'A common combination: a command saves a memento of its target just before it runs, and its `undo` restores that memento. Each command then gets undo without writing reverse logic.\n\n**Command remembers what you did. Memento remembers how things were.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'In real libraries',
      text: 'The Eclipse IDE platform has an `IMemento` interface. Its documentation describes it as an interface to a memento used for saving the important state of an object, in a form that can be stored in the file system. Eclipse uses it to save a view’s state when the IDE closes and restore it on the next start.\n\nJava’s Swing toolkit builds undo the Command way instead. Its `UndoableEdit` interface "represents an edit" that can be undone and redone, with `undo()` and `redo()` methods on each edit.',
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'list',
      items: [
        '**Use it** when you need to return an object to an earlier state (undo, named versions you can go back to, cancelling a form, rolling back a failed multi-step operation) and the object’s fields should stay private.',
        '**Use it** when reversing a change is hard but copying the state is easy.',
        '**Avoid it** when the state is large and changes often. Each snapshot is a full copy, so memory grows with every step. Limit the history, as `History` does, or store only the changes (Command).',
        '**Avoid it** when the state includes things that cannot be copied back, such as an open network connection or a file on disk.',
      ],
    },
    {
      kind: 'text',
      text: '**Related patterns.** [Command](lesson:command) often stores mementos to implement undo. [Prototype](lesson:prototype) is about copying objects, and its deep-copy rules apply to snapshots of mutable data. [Iterator](lesson:iterator) can use a memento to save its position in a collection and return to it later.',
    },
  ],
  takeaways: [
    'Memento saves and restores an object’s state without exposing its private fields, like a game save that only the game can load.',
    'The **originator** creates the memento and is the only object that reads it. The **caretaker** stores mementos and never looks inside.',
    'In Java, a private nested record hides the snapshot from every other class, as long as its generated `toString` is overridden. In TypeScript, an unexported class gives compile-time privacy only.',
    'A snapshot must not share mutable data with the live object: copy it, deeply if needed.',
    'Memento stores whole states and is always exact; Command stores changes and uses less memory. They combine well.',
  ],
  explainIt:
    'Memento lets an object save its state and restore it later without exposing its fields. For Ctrl+Z in a notes app, the `Editor` is the originator: its `save` method returns an opaque `EditorMemento` holding a copy of the text and cursor. A `History` class, the caretaker, pushes mementos on a stack before each change and hands one back to `editor.restore` on undo. The history never reads the contents, so adding a field to the editor changes only the editor. The costs are memory, since each snapshot is a full copy, and the need to deep-copy any mutable state. When state is large, I would use Command-based undo that stores only the changes, or combine the two.',
  references: [
    {
      title: 'Memento',
      url: 'https://refactoring.guru/design-patterns/memento',
      source: 'Refactoring.Guru',
      note: 'The pattern with diagrams, three ways to implement it, and how it relates to Command and Prototype.',
    },
    {
      title: 'Class ArrayDeque',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html',
      source: 'Java SE 21 API documentation (Oracle)',
      note: 'The class used for the undo and redo stacks: `push`, `poll`, `peek` and `removeLast`.',
    },
    {
      title: 'Interface IMemento',
      url: 'https://help.eclipse.org/latest/topic/org.eclipse.platform.doc.isv/reference/api/org/eclipse/ui/IMemento.html',
      source: 'Eclipse Platform API documentation',
      note: 'A real memento API, used to save and restore the state of IDE views across sessions.',
    },
    {
      title: 'Interface UndoableEdit',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.desktop/javax/swing/undo/UndoableEdit.html',
      source: 'Java SE 21 API documentation (Oracle)',
      note: 'Swing’s Command-style undo, for comparison with Memento.',
    },
  ],
});
