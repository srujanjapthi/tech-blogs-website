import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 0: the first version, one level of undo ---------- */

const bCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'keys and buttons',
  kind: 'generic',
  x: 170,
  y: 140,
  w: 150,
  info: 'The code behind the keyboard and the Undo button. It calls the editor’s methods directly.',
};

const bEditor: DiagramNode = {
  id: 'editor',
  label: 'editor: NoteEditor',
  sublabel: 'first version',
  kind: 'object',
  x: 540,
  y: 140,
  w: 200,
  info: 'The first-version editor. It holds the text plus three fields about the last action only: `lastAction`, `lastPosition` and `lastText`.',
};

/* ---------- Diagram 1: the structure, built up ---------- */

const cNote: DiagramNode = {
  id: 'note',
  label: 'Note',
  kind: 'class',
  x: 470,
  y: 450,
  members: [
    '- text: StringBuilder',
    '---',
    '+ insert(position: int, text: String): void',
    '+ delete(position: int, length: int): String',
    '+ getText(): String',
  ],
  info: '**Note** is the receiver, the cook of our kitchen: the object that does the real work. It knows how to insert and delete text, and nothing about undo.',
};

const cCommand: DiagramNode = {
  id: 'cmd',
  label: 'Command',
  kind: 'class',
  stereotype: 'interface',
  x: 470,
  y: 65,
  members: ['+ execute(): void', '+ undo(): void'],
  hidden: true,
  info: '**Command** is the shape every ticket has: do it, and take it back.',
};

const cInsert: DiagramNode = {
  id: 'ins',
  label: 'InsertTextCommand',
  kind: 'class',
  x: 330,
  y: 245,
  members: ['- note: Note', '- position: int', '- text: String', '---', '+ execute(): void', '+ undo(): void'],
  hidden: true,
  info: '**InsertTextCommand** is one insert written down: which note, where, and what text. Its undo deletes the same text again.',
};

const cDelete: DiagramNode = {
  id: 'del',
  label: 'DeleteTextCommand',
  kind: 'class',
  x: 610,
  y: 245,
  members: ['- note: Note', '- position: int', '- length: int', '- deletedText: String', '---', '+ execute(): void', '+ undo(): void'],
  hidden: true,
  info: '**DeleteTextCommand** is one delete written down. When it runs, it also saves the text it removed, because undo has to put that text back.',
};

const cEditor: DiagramNode = {
  id: 'editor',
  label: 'NoteEditor',
  kind: 'class',
  x: 140,
  y: 85,
  members: ['- undoStack: Deque<Command>', '- redoStack: Deque<Command>', '---', '+ run(command: Command): void', '+ undo(): boolean', '+ redo(): boolean'],
  hidden: true,
  info: '**NoteEditor** is the invoker, like the waiter. It runs commands and keeps the history in two stacks. It never knows which kind of command it holds.',
};

/* ---------- Diagram 2: running and undoing one command ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'keys and buttons',
  kind: 'generic',
  x: 95,
  y: 210,
  w: 150,
  info: 'The client: the code behind the keyboard and the Undo and Redo buttons. It creates commands and hands them to the editor.',
};

const rEditor: DiagramNode = {
  id: 'editor',
  label: 'editor: NoteEditor',
  kind: 'object',
  x: 345,
  y: 210,
  w: 190,
  info: 'The invoker, holding the undo and redo stacks for Priya’s note.',
};

const rCmd: DiagramNode = {
  id: 'cmd',
  label: 'cmd: DeleteTextCommand',
  kind: 'object',
  x: 620,
  y: 90,
  w: 230,
  info: 'The slip of Priya’s thumb, written down: delete 6 characters at position 0. It was created with everything it needs to run later.',
};

const rNote: DiagramNode = {
  id: 'note',
  label: 'note: Note',
  kind: 'object',
  x: 620,
  y: 330,
  w: 170,
  info: 'The receiver: Priya’s shopping list, whose text changes.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Saturday morning, the vegetable market. Priya is writing her shopping list in a notes app. She types “Milk”, then “, eggs”. Her thumb slips, and “Milk, ” disappears. She taps Undo, and it comes back. She taps Undo again by mistake, and “, eggs” vanishes. Redo brings it back.\n\nWe hardly notice this any more. But the app must remember every change, in order, and how to reverse each one. Let’s build it, starting with the version most of us would write first.',
    },
    { kind: 'heading', text: 'The first version: remember the last action' },
    {
      kind: 'text',
      text: 'The editor holds the text. To undo, it remembers the last action in a few fields, and a switch reverses it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NoteEditor.java',
      caption: 'The problem: undo is a switch over remembered fields.',
      code: `public class NoteEditor {
    private final StringBuilder text = new StringBuilder();
    private String lastAction = "";
    private int lastPosition;
    private String lastText = "";

    public void type(int position, String newText) {
        text.insert(position, newText);
        lastAction = "type";
        lastPosition = position;
        lastText = newText;
    }

    public void erase(int position, int length) {
        lastText = text.substring(position, position + length);
        text.delete(position, position + length);
        lastAction = "erase";
        lastPosition = position;
    }

    public void undo() {
        switch (lastAction) {
            case "type" -> text.delete(lastPosition, lastPosition + lastText.length());
            case "erase" -> text.insert(lastPosition, lastText);
            default -> { }
        }
        lastAction = ""; // only one level of undo
    }

    public String getText() {
        return text.toString();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'noteEditor.ts',
          code: `class NoteEditor {
  private text = '';
  private lastAction = '';
  private lastPosition = 0;
  private lastText = '';

  type(position: number, newText: string): void {
    this.text = this.text.slice(0, position) + newText + this.text.slice(position);
    this.lastAction = 'type';
    this.lastPosition = position;
    this.lastText = newText;
  }

  erase(position: number, length: number): void {
    this.lastText = this.text.slice(position, position + length);
    this.text = this.text.slice(0, position) + this.text.slice(position + length);
    this.lastAction = 'erase';
    this.lastPosition = position;
  }

  undo(): void {
    switch (this.lastAction) {
      case 'type':
        this.text = this.text.slice(0, this.lastPosition) + this.text.slice(this.lastPosition + this.lastText.length);
        break;
      case 'erase':
        this.text = this.text.slice(0, this.lastPosition) + this.lastText + this.text.slice(this.lastPosition);
        break;
      default:
        break;
    }
    this.lastAction = ''; // only one level of undo
  }

  getText(): string {
    return this.text;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Follow Priya’s slip. `erase(0, 6)` saves “Milk, ” in `lastText`, and `undo` sees `"erase"` and inserts it back. That works once. Now replay the rest of her morning.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The first version: one level of undo',
        width: 800,
        height: 280,
        nodes: [bCode, bEditor],
        edges: [{ id: 'b-c-e', from: 'code', to: 'editor' }],
        steps: [
          {
            title: 'Two inserts so far',
            caption: 'Priya has typed “Milk”, then “, eggs”. The editor holds the text and three fields that describe the last action only.',
            focus: ['code', 'editor'],
            inspect: [
              { label: 'editor', content: 'text         = "Milk, eggs"\nlastAction   = "type"\nlastPosition = 4\nlastText     = ", eggs"', language: 'text' },
            ],
          },
          {
            title: 'Her thumb slips',
            caption: '`erase(0, 6)` saves “Milk, ” in `lastText`, then deletes it. The three fields now describe the erase, so the “, eggs” insert is forgotten.',
            focus: ['code', 'editor'],
            activeEdges: ['b-c-e'],
            packets: [{ path: ['code', 'editor'], label: 'erase(0, 6)' }],
            inspect: [
              { label: 'editor', content: 'text         = "eggs"\nlastAction   = "erase"\nlastPosition = 0\nlastText     = "Milk, "', language: 'text' },
            ],
          },
          {
            title: 'Undo works once',
            caption: 'The switch sees `"erase"` and inserts `lastText` back at position 0. Then `undo` clears `lastAction`.',
            focus: ['code', 'editor'],
            activeEdges: ['b-c-e'],
            nodeState: { editor: { tone: 'ok', badge: 'undone' } },
            packets: [{ path: ['code', 'editor'], label: 'undo()' }],
            inspect: [
              { label: 'editor', content: 'text         = "Milk, eggs"\nlastAction   = ""\nlastPosition = 0\nlastText     = "Milk, "', language: 'text' },
            ],
          },
          {
            title: 'The second Undo does nothing',
            caption: 'Priya taps Undo again. `lastAction` is empty, so the switch falls to `default` and the text stays the same. The “, eggs” insert was never kept anywhere.',
            focus: ['code', 'editor'],
            activeEdges: ['b-c-e'],
            nodeState: { editor: { tone: 'warn', badge: 'nothing to undo' } },
            packets: [{ path: ['code', 'editor'], label: 'undo()' }],
            inspect: [
              { label: 'editor', content: 'text         = "Milk, eggs"\nlastAction   = ""\nlastPosition = 0\nlastText     = "Milk, "', language: 'text' },
            ],
          },
          {
            title: 'One slot, one level',
            caption: 'There is no Redo to tap either: nothing remembers what was undone. Three fields can hold one action, and each new action overwrites them.',
            focus: ['editor'],
            nodeState: { editor: { tone: 'error', badge: 'one level only' } },
          },
        ],
      },
    },
    {
      kind: 'list',
      items: [
        '**Her second Undo does nothing.** The three fields hold only the last action, and `undo` wipes them. There is no second level, and no Redo at all.',
        '**Every new action edits undo.** A Bold button or “replace word” means new fields and a new case in the switch, inside a method that already works.',
        '**Actions cannot be kept.** A “repeat last action” key or a log of changes needs each action as a thing you can store.',
      ],
    },
    {
      kind: 'text',
      text: 'Three problems, one root: an action vanishes the moment it runs. **We need to write each action down.**',
    },
    { kind: 'heading', text: 'Write the request on a ticket' },
    {
      kind: 'text',
      text: 'What if each change became a small object? An “insert” object would know the note, the position and the text, and could both do the insert and undo it. The editor keeps a stack of these objects, newest on top. Undo pops the newest and asks it to reverse itself.\n\nThis idea has a name: the **Command** pattern. The *Design Patterns* book (1994) gives its intent, in short, as wrapping a request in an object. That lets you give objects different requests to run (a button runs whichever command it was given), queue or log requests, and support undo.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The order ticket in a restaurant kitchen',
      text: 'Saturday night at a busy dosa place. Table 4 orders two masala dosas, one less spicy. The waiter writes it on a ticket, pins it on the rail above the counter, and moves on. He never cooks, and the cook never meets table 4.\n\nBecause the order is written down, the ticket can wait its turn on the rail. If table 4 changes its mind in time, the waiter pulls the ticket off. If they want the same again, the kitchen makes that ticket once more.\n\nOne thing a kitchen cannot do is uncook a dosa. Software can, as long as the ticket remembers enough to reverse what it did.',
    },
    {
      kind: 'table',
      caption: 'Every part of the kitchen has a partner in the design.',
      columns: ['In the kitchen', 'In the pattern', 'In the notes app'],
      rows: [
        ['Table 4, deciding what to order', 'The **client**', 'The code behind the keys and buttons'],
        ['The ticket: “2 masala dosa, 1 less spicy”', 'The **command**', '`new DeleteTextCommand(note, 0, 6)`'],
        ['The waiter, who passes tickets on', 'The **invoker**', '`NoteEditor`'],
        ['The cook', 'The **receiver**', '`Note`'],
        ['Tickets waiting on the rail', 'A queue of requests', 'A queue of commands'],
        ['“Same again for table 4”', 'Run the request again', '`redo()` runs the same object again'],
      ],
    },
    {
      kind: 'text',
      text: '**Once a request is written down, it can wait, be cancelled, be repeated, and, in software, be undone.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Command', meaning: 'An object that represents one request, with everything needed to carry it out later. Here, `InsertTextCommand` and `DeleteTextCommand`.' },
        { term: 'Receiver', meaning: 'The object that does the real work when a command runs. Here, `Note`.' },
        { term: 'Invoker', meaning: 'The object that runs commands without knowing what they do. Here, `NoteEditor`, which also keeps the history.' },
        { term: 'Client', meaning: 'The code that creates a command, gives it its receiver and arguments, and hands it to the invoker.' },
        { term: 'Stack', meaning: 'A list where the last item added is the first one taken out, like a pile of plates. Undo history is a stack.' },
      ],
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'Here is the shape of the design. Watch which classes know about the note.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The editor runs commands; only commands know the note',
        width: 800,
        height: 520,
        nodes: [cNote, cCommand, cInsert, cDelete, cEditor],
        edges: [
          { id: 'ins-cmd', from: 'ins', to: 'cmd', relation: 'implements', hidden: true },
          { id: 'del-cmd', from: 'del', to: 'cmd', relation: 'implements', hidden: true },
          { id: 'ins-note', from: 'ins', to: 'note', relation: 'association', toLabel: '1', hidden: true },
          { id: 'del-note', from: 'del', to: 'note', relation: 'association', toLabel: '1', hidden: true },
          { id: 'editor-cmd', from: 'editor', to: 'cmd', relation: 'association', toLabel: '*', hidden: true },
        ],
        steps: [
          {
            title: 'The receiver',
            caption: '`Note` holds Priya’s text and can insert and delete. Its `delete` returns the text it removed. It knows nothing about undo or history: it is the cook, and it only cooks.',
            focus: ['note'],
          },
          {
            title: 'The command interface',
            caption: '`Command` has two methods: `execute` does the action, and `undo` reverses it. Every change in the app will be an object of this type, the way every order is a ticket.',
            show: ['cmd'],
            focus: ['cmd'],
          },
          {
            title: 'An insert, written down',
            caption: '`InsertTextCommand` implements `Command`. Its fields hold the whole request: which note, at which position, and what text. The association arrow shows it keeps a reference to exactly one note.',
            show: ['ins', 'ins-cmd', 'ins-note'],
            focus: ['ins', 'cmd', 'note'],
            activeEdges: ['ins-cmd', 'ins-note'],
          },
          {
            title: 'A delete, written down',
            caption: '`DeleteTextCommand` does the same for deletes, with one extra field, `deletedText`. A delete cannot be undone unless someone saved what was deleted, and the command is the natural place to keep it.',
            show: ['del', 'del-cmd', 'del-note'],
            focus: ['del', 'cmd', 'note'],
            activeEdges: ['del-cmd', 'del-note'],
          },
          {
            title: 'The invoker',
            caption: '`NoteEditor` runs commands and keeps two stacks: commands that can be undone, and commands that can be redone. The `*` means it holds any number of them.',
            show: ['editor', 'editor-cmd'],
            focus: ['editor', 'cmd'],
            activeEdges: ['editor-cmd'],
          },
          {
            title: 'What the editor does not know',
            caption: 'No line joins `NoteEditor` to the note or to a concrete command. A new action, such as Bold, is one new class. The editor, its stacks and its undo logic do not change.',
            focus: ['editor', 'cmd', 'ins', 'del', 'note'],
            activeEdges: ['ins-cmd', 'del-cmd', 'ins-note', 'del-note', 'editor-cmd'],
            inspect: [
              {
                label: 'Adding a Bold button',
                content: 'new:         BoldCommand implements Command\nNoteEditor:  untouched\nundo:        works at once',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'The waiter never cooks. **The editor knows that it holds commands, never what they do.**',
    },
    { kind: 'heading', text: 'Building it, one piece at a time' },
    {
      kind: 'text',
      text: 'Start with the receiver. It checks that every position is inside the text, so a bad command fails loudly instead of corrupting the note.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Note.java',
      caption: 'The receiver: plain text operations, no history.',
      code: `public class Note {
    private final StringBuilder text = new StringBuilder();

    public void insert(int position, String newText) {
        checkRange(position, position);
        text.insert(position, newText);
    }

    public String delete(int position, int length) {
        checkRange(position, position + length);
        String removed = text.substring(position, position + length);
        text.delete(position, position + length);
        return removed;
    }

    public String getText() {
        return text.toString();
    }

    private void checkRange(int start, int end) {
        if (start < 0 || start > end || end > text.length()) {
            throw new IllegalArgumentException("range " + start + ".." + end + " is outside the text");
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'note.ts',
          code: `class Note {
  private text = '';

  insert(position: number, newText: string): void {
    this.checkRange(position, position);
    this.text = this.text.slice(0, position) + newText + this.text.slice(position);
  }

  delete(position: number, length: number): string {
    this.checkRange(position, position + length);
    const removed = this.text.slice(position, position + length);
    this.text = this.text.slice(0, position) + this.text.slice(position + length);
    return removed;
  }

  getText(): string {
    return this.text;
  }

  private checkRange(start: number, end: number): void {
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start > end || end > this.text.length) {
      throw new RangeError(\`range \${start}..\${end} is outside the text\`);
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that `delete` returns the text it removed. That return value is what makes undoing a delete possible.\n\nNext, the command interface. Two methods, no arguments: a command gets everything it needs when it is created, the way a ticket carries the whole order.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Command.java',
      caption: 'Do it, and take it back.',
      code: `public interface Command {
    void execute();

    void undo();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'command.ts',
          code: `interface Command {
  execute(): void;
  undo(): void;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The insert command stores its request in final fields. Its undo is the opposite operation: delete as many characters as were inserted, at the same position.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'InsertTextCommand.java',
      caption: 'One insert request, written down as an object.',
      code: `public class InsertTextCommand implements Command {
    private final Note note;
    private final int position;
    private final String text;

    public InsertTextCommand(Note note, int position, String text) {
        this.note = note;
        this.position = position;
        this.text = text;
    }

    @Override
    public void execute() {
        note.insert(position, text);
    }

    @Override
    public void undo() {
        note.delete(position, text.length());
    }

    @Override
    public String toString() {
        return "insert '" + text + "' at " + position;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'insertTextCommand.ts',
          code: `class InsertTextCommand implements Command {
  private readonly note: Note;
  private readonly position: number;
  private readonly text: string;

  constructor(note: Note, position: number, text: string) {
    this.note = note;
    this.position = position;
    this.text = text;
  }

  execute(): void {
    this.note.insert(this.position, this.text);
  }

  undo(): void {
    this.note.delete(this.position, this.text.length);
  }

  toString(): string {
    return \`insert '\${this.text}' at \${this.position}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Creating the object changes nothing; only `execute` touches the note. `toString` gives each command a readable name.\n\nThe delete command cannot know in advance what text it will remove. So `execute` saves the removed text in a field, and `undo` puts it back.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DeleteTextCommand.java',
      caption: 'A delete request that remembers what it removed.',
      code: `public class DeleteTextCommand implements Command {
    private final Note note;
    private final int position;
    private final int length;
    private String deletedText = ""; // filled in by execute()

    public DeleteTextCommand(Note note, int position, int length) {
        this.note = note;
        this.position = position;
        this.length = length;
    }

    @Override
    public void execute() {
        deletedText = note.delete(position, length);
    }

    @Override
    public void undo() {
        note.insert(position, deletedText);
    }

    @Override
    public String toString() {
        return "delete " + length + " chars at " + position;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'deleteTextCommand.ts',
          code: `class DeleteTextCommand implements Command {
  private readonly note: Note;
  private readonly position: number;
  private readonly length: number;
  private deletedText = ''; // filled in by execute()

  constructor(note: Note, position: number, length: number) {
    this.note = note;
    this.position = position;
    this.length = length;
  }

  execute(): void {
    this.deletedText = this.note.delete(this.position, this.length);
  }

  undo(): void {
    this.note.insert(this.position, this.deletedText);
  }

  toString(): string {
    return \`delete \${this.length} chars at \${this.position}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`deletedText` starts empty and is filled in when the command runs: the ticket remembering enough to reverse itself.\n\nNow the invoker. `run` executes a command and pushes it on the undo stack. `undo` moves the newest command from the undo stack to the redo stack, and `redo` moves it back. Both return `false` when there is nothing to do.\n\nIn Java, a `Deque` (here an `ArrayDeque`) is the usual stack. The `Deque` documentation says this interface "should be used in preference to the legacy Stack class". `push` adds to the front, and `poll` removes from the front, returning `null` when the deque is empty. The TypeScript version uses an array, whose `push` and `pop` work at the end.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'NoteEditor.java',
      caption: 'The invoker: runs commands and keeps the history.',
      code: `import java.util.ArrayDeque;
import java.util.Deque;

public class NoteEditor {
    private final Deque<Command> undoStack = new ArrayDeque<>();
    private final Deque<Command> redoStack = new ArrayDeque<>();

    public void run(Command command) {
        command.execute();
        undoStack.push(command);
        redoStack.clear(); // a new action makes the old redo history invalid
    }

    public boolean undo() {
        Command command = undoStack.poll();
        if (command == null) {
            return false;
        }
        command.undo();
        redoStack.push(command);
        return true;
    }

    public boolean redo() {
        Command command = redoStack.poll();
        if (command == null) {
            return false;
        }
        command.execute();
        undoStack.push(command);
        return true;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'noteEditor.ts',
          code: `class NoteEditor {
  private readonly undoStack: Command[] = [];
  private readonly redoStack: Command[] = [];

  run(command: Command): void {
    command.execute();
    this.undoStack.push(command);
    this.redoStack.length = 0; // a new action makes the old redo history invalid
  }

  undo(): boolean {
    const command = this.undoStack.pop();
    if (command === undefined) {
      return false;
    }
    command.undo();
    this.redoStack.push(command);
    return true;
  }

  redo(): boolean {
    const command = this.redoStack.pop();
    if (command === undefined) {
      return false;
    }
    command.execute();
    this.undoStack.push(command);
    return true;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The editor calls only `execute()` and `undo()`, and never asks what kind of command it holds. If `execute` throws, the command is never pushed, so a failed change never lands in the history.\n\nNow Priya’s morning, replayed. Your code plays the client: it creates each command, then hands it to the editor.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Typing, a slip, undo, redo, and a new change.',
      code: `Note note = new Note();
NoteEditor editor = new NoteEditor();

editor.run(new InsertTextCommand(note, 0, "Milk"));
editor.run(new InsertTextCommand(note, 4, ", eggs"));
editor.run(new DeleteTextCommand(note, 0, 6)); // her thumb slips
System.out.println(note.getText());  // eggs

editor.undo();
System.out.println(note.getText());  // Milk, eggs
editor.undo();
System.out.println(note.getText());  // Milk
editor.redo();
System.out.println(note.getText());  // Milk, eggs

editor.run(new InsertTextCommand(note, 10, ", bread"));
System.out.println(note.getText());  // Milk, eggs, bread
System.out.println(editor.redo());   // false`,
      alternatives: [
        {
          language: 'ts',
          code: `const note = new Note();
const editor = new NoteEditor();

editor.run(new InsertTextCommand(note, 0, 'Milk'));
editor.run(new InsertTextCommand(note, 4, ', eggs'));
editor.run(new DeleteTextCommand(note, 0, 6)); // her thumb slips
console.log(note.getText()); // eggs

editor.undo();
console.log(note.getText()); // Milk, eggs
editor.undo();
console.log(note.getText()); // Milk
editor.redo();
console.log(note.getText()); // Milk, eggs

editor.run(new InsertTextCommand(note, 10, ', bread'));
console.log(note.getText()); // Milk, eggs, bread
console.log(editor.redo()); // false`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The slip left only “eggs”. The first undo popped the delete, which put “Milk, ” back from its `deletedText`. The second undo popped the “, eggs” insert, and redo ran it again. Then Priya typed “, bread”, and `run` cleared the redo stack, which still held the delete. So the last line prints `false`.\n\nHere is the slip and its undo, call by call, then the new change that empties the redo stack.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'A delete, its undo, and a new change',
        width: 800,
        height: 400,
        nodes: [rCode, rEditor, rCmd, rNote],
        edges: [
          { id: 'c-e', from: 'code', to: 'editor' },
          { id: 'e-c', from: 'editor', to: 'cmd' },
          { id: 'c-n', from: 'cmd', to: 'note' },
        ],
        steps: [
          {
            title: 'Two inserts so far',
            caption: 'The note says “Milk, eggs”. The undo stack holds the two insert commands, newest on top. The redo stack is empty.',
            focus: ['editor', 'note'],
            inspect: [
              { label: 'editor', content: 'undoStack = [insert \', eggs\' at 4,\n             insert \'Milk\' at 0]\nredoStack = []', language: 'text' },
              { label: 'note', content: 'text = "Milk, eggs"', language: 'text' },
            ],
          },
          {
            title: 'The client writes a ticket',
            caption: 'Priya’s thumb slips. Your code creates `new DeleteTextCommand(note, 0, 6)` and passes it to `editor.run`. Nothing has been deleted yet: the command is only a description of the request.',
            focus: ['code', 'editor', 'cmd'],
            activeEdges: ['c-e'],
            packets: [{ path: ['code', 'editor'], label: 'run(cmd)' }],
            inspect: [{ label: 'cmd', content: 'note        = Priya\'s list\nposition    = 0\nlength      = 6\ndeletedText = ""', language: 'text' }],
          },
          {
            title: 'The invoker executes it',
            caption: 'The editor calls `execute()`. It sees only a `Command`, so the same line of code would run an insert, a delete or anything else.',
            focus: ['editor', 'cmd'],
            activeEdges: ['e-c'],
            packets: [{ path: ['editor', 'cmd'], label: 'execute()' }],
          },
          {
            title: 'The command calls the receiver',
            caption: 'The command does its job by calling the note: delete 6 characters starting at position 0.',
            focus: ['cmd', 'note'],
            activeEdges: ['c-n'],
            packets: [{ path: ['cmd', 'note'], label: 'delete(0, 6)' }],
          },
          {
            title: 'The note removes the text',
            caption: 'The note deletes “Milk, ” and returns it.',
            focus: ['cmd', 'note'],
            activeEdges: ['c-n'],
            packets: [{ path: ['note', 'cmd'], label: '"Milk, "', tone: 'response' }],
            inspect: [{ label: 'note', content: 'text = "eggs"', language: 'text' }],
          },
          {
            title: 'The command remembers',
            caption: 'The command stores the removed text in `deletedText`. Without it, there would be no way back.',
            focus: ['cmd'],
            nodeState: { cmd: { tone: 'ok', badge: 'saved' } },
            inspect: [{ label: 'cmd', content: 'note        = Priya\'s list\nposition    = 0\nlength      = 6\ndeletedText = "Milk, "', language: 'text' }],
          },
          {
            title: 'The invoker records it',
            caption: '`execute` returns. The editor pushes the command on top of the undo stack and clears the redo stack.',
            focus: ['editor', 'cmd'],
            activeEdges: ['e-c'],
            packets: [{ path: ['cmd', 'editor'], label: 'returns', tone: 'response' }],
            inspect: [{ label: 'editor', content: 'undoStack = [delete 6 chars at 0,\n             insert \', eggs\' at 4,\n             insert \'Milk\' at 0]\nredoStack = []', language: 'text' }],
          },
          {
            title: 'Priya taps Undo',
            caption: 'The Undo button’s handler calls `editor.undo()`. It does not say what to undo: the history decides.',
            focus: ['code', 'editor'],
            activeEdges: ['c-e'],
            packets: [{ path: ['code', 'editor'], label: 'undo()' }],
          },
          {
            title: 'Pop and undo',
            caption: 'The editor pops the newest command, the delete, and calls its `undo()`.',
            focus: ['editor', 'cmd'],
            activeEdges: ['e-c'],
            packets: [{ path: ['editor', 'cmd'], label: 'undo()' }],
            inspect: [{ label: 'editor', content: 'undoStack = [insert \', eggs\' at 4,\n             insert \'Milk\' at 0]\nredoStack = []', language: 'text' }],
          },
          {
            title: 'The text goes back',
            caption: 'The command inserts its saved `deletedText` at position 0. The note says “Milk, eggs” again.',
            focus: ['cmd', 'note'],
            activeEdges: ['c-n'],
            packets: [{ path: ['cmd', 'note'], label: 'insert(0, …)' }],
            inspect: [{ label: 'note', content: 'text = "Milk, eggs"', language: 'text' }],
          },
          {
            title: 'Ready to redo',
            caption: 'The editor pushes the command on the redo stack and returns `true`. Tapping Redo now would call `execute()` on the same object again.',
            focus: ['code', 'editor'],
            activeEdges: ['c-e'],
            packets: [{ path: ['editor', 'code'], label: 'true', tone: 'response' }],
            inspect: [{ label: 'editor', content: 'undoStack = [insert \', eggs\' at 4,\n             insert \'Milk\' at 0]\nredoStack = [delete 6 chars at 0]', language: 'text' }],
          },
          {
            title: 'A new change',
            caption: 'Her extra Undo and Redo of “, eggs” cancel out and leave the stacks as they are now. Then Priya types “, bread” at the end. The editor runs the new insert as before, then clears the redo stack: the old delete is dropped.',
            focus: ['code', 'editor', 'cmd'],
            activeEdges: ['c-e'],
            nodeState: { cmd: { tone: 'warn', badge: 'dropped' } },
            packets: [{ path: ['code', 'editor'], label: 'run(new insert)' }],
            inspect: [
              { label: 'editor', content: 'undoStack = [insert \', bread\' at 10,\n             insert \', eggs\' at 4,\n             insert \'Milk\' at 0]\nredoStack = []', language: 'text' },
              { label: 'note', content: 'text = "Milk, eggs, bread"', language: 'text' },
            ],
          },
          {
            title: 'Redo has nothing to do',
            caption: 'Priya taps Redo. `poll` finds the redo stack empty and returns `null`, so `redo` returns `false` and nothing changes. Undo on an empty undo stack does the same. Two stacks hold the whole history, and a new change empties the redo one.',
            focus: ['code', 'editor'],
            activeEdges: ['c-e'],
            nodeState: { editor: { tone: 'warn', badge: 'nothing to redo' } },
            packets: [
              { path: ['code', 'editor'], label: 'redo()' },
              { path: ['editor', 'code'], label: 'false', tone: 'response', delay: 1 },
            ],
            inspect: [
              { label: 'editor', content: 'redoStack = []   // poll() returns null', language: 'text' },
              { label: 'Console', content: 'false', language: 'text' },
            ],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why does running a new command clear the redo stack?',
      answer: 'Because the commands on it were recorded against a version of the note that no longer exists. Say Priya undoes the slip, so the redo stack holds “delete 6 chars at 0”. Then she types “Buy: ” at the start, and the note says “Buy: Milk, eggs”. Replaying the old delete now would remove “Buy: M”, not “Milk, ”. So most editors drop the redo history when a new change is made. Java’s Swing `UndoManager` does the same: adding an edit removes the edits that were undone.',
    },
    {
      kind: 'text',
      text: '**Undo pops from one stack and pushes onto the other. A new change empties the redo stack.**',
    },
    { kind: 'heading', text: 'Commands are objects, so you can keep them' },
    {
      kind: 'text',
      text: 'Undo is only one benefit. Because a command is an ordinary object, you can store it, pass it, and run it later or more than once.\n\nPriya selects “Milk” and taps Bold. Say our app marks bold text the way WhatsApp does, with a star on each side: `*Milk*`. That is two inserts, but to Priya it is one action, so one Undo should remove both stars.\n\nA **macro** is a command made of other commands. It runs its steps in order and undoes them in reverse order, so the last change is reversed first. To the editor, a macro is just one more `Command`. A command that contains commands of the same type is the [Composite](lesson:composite) pattern at work.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'MacroCommand.java',
      caption: 'Several commands that run and undo as one.',
      code: `import java.util.List;

public class MacroCommand implements Command {
    private final List<Command> steps;

    public MacroCommand(List<Command> steps) {
        this.steps = List.copyOf(steps);
    }

    @Override
    public void execute() {
        for (Command step : steps) {
            step.execute();
        }
    }

    @Override
    public void undo() {
        for (int i = steps.size() - 1; i >= 0; i--) {
            steps.get(i).undo();
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'macroCommand.ts',
          code: `class MacroCommand implements Command {
  private readonly steps: readonly Command[];

  constructor(steps: readonly Command[]) {
    this.steps = [...steps];
  }

  execute(): void {
    for (const step of this.steps) {
      step.execute();
    }
  }

  undo(): void {
    for (let i = this.steps.length - 1; i >= 0; i--) {
      this.steps[i]!.undo();
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The Bold button: two inserts, one undo.',
      code: `Note note = new Note();
NoteEditor editor = new NoteEditor();
editor.run(new InsertTextCommand(note, 0, "Milk"));

editor.run(new MacroCommand(List.of(
        new InsertTextCommand(note, 0, "*"),
        new InsertTextCommand(note, 5, "*"))));
System.out.println(note.getText());  // *Milk*

editor.undo();
System.out.println(note.getText());  // Milk`,
      alternatives: [
        {
          language: 'ts',
          code: `const note = new Note();
const editor = new NoteEditor();
editor.run(new InsertTextCommand(note, 0, 'Milk'));

editor.run(new MacroCommand([
  new InsertTextCommand(note, 0, '*'),
  new InsertTextCommand(note, 5, '*'),
]));
console.log(note.getText()); // *Milk*

editor.undo();
console.log(note.getText()); // Milk`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The first star went in at position 0, pushing “Milk” one place right, so the closing star goes at 5, not 4. One Undo reversed both steps, last one first.\n\nThe same idea gives you more for free:',
    },
    {
      kind: 'list',
      items: [
        '**Queues.** Commands can wait in a queue and run later, in order, possibly on another thread, like tickets on the rail.',
        '**Logs and replay.** Write each command to a log as it runs. After a crash, replaying the log rebuilds the state. A command that can be saved needs data fields only, not references to live objects.',
        '**One action, many triggers.** The toolbar’s Bold button, a menu item and the Ctrl+B shortcut can all hand the editor the same kind of command. The action is written once, not three times.',
      ],
    },
    { kind: 'heading', text: 'Two ways to undo' },
    {
      kind: 'text',
      text: 'Our commands undo by doing the **inverse operation**: an insert undoes with a delete. The other way is to save a **snapshot** of the receiver’s state before each command and restore it on undo. Saving a snapshot without exposing the receiver’s private fields is the job of the [Memento](lesson:memento) pattern.',
    },
    {
      kind: 'table',
      columns: ['', 'Inverse operation', 'Snapshot (Memento)'],
      rows: [
        ['Memory', 'Small: just the request and what it removed', 'A copy of the state for each step, which can be large'],
        ['Effort per command', 'You must write a correct reverse for every command', 'Generic: the same restore works for every command'],
        ['Hard cases', 'Some operations have no easy inverse, such as “apply a blur filter” to a photo', 'Large documents make every snapshot expensive'],
        ['Typical use', 'Text editors, drawing apps with simple shapes', 'Small state, or operations that cannot be reversed'],
      ],
    },
    {
      kind: 'text',
      text: 'Whichever you choose, put a limit on the history. Every command on the stack stays in memory. Real editors keep the last N steps and drop the oldest.',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Command in the JDK',
      text: 'Java’s Swing library has the undo half of this lesson built in. `javax.swing.undo.UndoableEdit` has `undo()` and `redo()` methods, and `UndoManager` keeps a list of edits with an index into it. Its documentation says adding an edit removes all edits after that index, the same rule as our redo stack, and that the default limit is 100 edits.\n\nThe simplest command in Java is `Runnable`: a request with one method, `run()`, and no result. The `Executor` interface is an invoker for it. Its documentation describes it as "a way of decoupling task submission from the mechanics of how each task will be run".',
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'table',
      columns: ['Use Command when', 'Avoid it when'],
      rows: [
        ['Actions must be undone and redone', 'An action is a one-off call that nobody needs to store, queue or undo'],
        ['Actions must be queued, scheduled, logged or replayed', 'A plain function or lambda does the job: in Java a `Runnable`, in TypeScript a `() => void`'],
        ['The code that triggers an action should not know what it does (buttons, menus, shortcuts)', 'The extra class per action would outnumber the actions that need these features'],
      ],
    },
    {
      kind: 'text',
      text: 'Command is easy to confuse with [Strategy](lesson:strategy), because both put behavior in an object behind an interface. A command is an order ticket: one specific request. A strategy is a camera mode: a way of doing a job the context does again and again.',
    },
    {
      kind: 'table',
      columns: ['', 'Command', 'Strategy'],
      rows: [
        ['What the object is', 'One request: what to do, to what, with which arguments', 'One way of doing a job that the context needs done'],
        ['Who calls it', 'An invoker that does not know what it does', 'A context that knows the job, but not how it is done'],
        ['Typical extras', 'Undo, history, queues, logs', 'Swapping the algorithm while the program runs'],
        ['Example', '`InsertTextCommand(note, 4, ", eggs")`', '`FastestRoute`, a `RouteStrategy` used by a `Navigator`'],
      ],
    },
    {
      kind: 'think',
      question: 'Priya types the word “rice”, one key at a time. With our design, one Undo removes only the “e”. How could one Undo remove the whole word?',
      answer: 'Merge small commands into bigger ones. When a new insert continues the previous one (same note, and it starts right where the last one ended), the editor can combine them into one insert of “rice” instead of pushing a new command. Swing’s `UndoableEdit` supports this with its `addEdit` method, which lets one edit absorb the next. Many editors also start a new undo step after a pause in typing or at a space, so each step is about one word.',
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '**[Memento](lesson:memento)** saves snapshots of state. It is often used with Command for undo when an inverse operation is hard to write.',
        '**[Composite](lesson:composite)** is how a macro works: a command that holds other commands and is itself a command.',
        '**[Strategy](lesson:strategy)** also wraps behavior in an object, but to choose how a job is done, not to record a request.',
        '**[Chain of Responsibility](lesson:chain-of-responsibility)** passes a request along a chain of handlers. The request it passes is often a command object.',
      ],
    },
  ],
  takeaways: [
    'Command turns a request into an object that holds everything needed to carry it out later, like an order ticket.',
    'The **invoker** runs commands through an interface, the **command** holds the request, and the **receiver** does the real work.',
    'Undo needs each command to reverse itself, so commands save what they need, such as the text a delete removed.',
    'Two stacks give undo and redo. A new command clears the redo stack, because those steps no longer fit the text.',
    'Because commands are objects, they can be queued, logged, replayed and grouped into macros.',
    'For a simple action with no undo or queueing, a function or `Runnable` is enough.',
  ],
  explainIt:
    'The Command pattern turns a request into an object, like an order ticket in a restaurant, so it can be stored, queued, logged or undone. In a notes app I would have a `Command` interface with `execute` and `undo`, and classes such as `InsertTextCommand` and `DeleteTextCommand` that hold their note, position and text. The `NoteEditor` is the invoker: it runs commands, keeps an undo stack and a redo stack, and never knows which kind of command it holds. A delete saves the text it removed so its undo can put it back, and a new command clears the redo stack. The cost is one class per action, so for a simple callback with no undo I would just use a function or `Runnable`.',
  references: [
    {
      title: 'Command',
      url: 'https://refactoring.guru/design-patterns/command',
      source: 'Refactoring.Guru',
      note: 'The pattern’s roles, a restaurant order analogy, a text editor example with undo, and how it relates to Memento and Strategy.',
    },
    {
      title: 'Class UndoManager (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.desktop/javax/swing/undo/UndoManager.html',
      source: 'Oracle Java SE 21 API documentation',
      note: 'A real undo history: how edits are added, undone, redone and discarded.',
    },
    {
      title: 'Interface Executor (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Executor.html',
      source: 'Oracle Java SE 21 API documentation',
      note: 'Runnable tasks as commands, run by an invoker that decides how and when.',
    },
    {
      title: 'Interface Deque (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Deque.html',
      source: 'Oracle Java SE 21 API documentation',
      note: 'Why `ArrayDeque` replaces the old `Stack` class, and which methods to use as a stack.',
    },
  ],
});
