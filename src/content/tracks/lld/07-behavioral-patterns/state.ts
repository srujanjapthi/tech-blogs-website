import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the workflow as a state diagram ---------- */

const sStart: DiagramNode = {
  id: 'start',
  label: 'new Document',
  kind: 'generic',
  x: 150,
  y: 90,
  w: 150,
  info: 'Where every article begins: the constructor puts it in the Draft state.',
};

const sDraft: DiagramNode = {
  id: 'draft',
  label: 'Draft',
  sublabel: 'author can edit',
  kind: 'generic',
  x: 150,
  y: 320,
  w: 150,
  info: '**Draft**: Arjun writes and edits freely. Readers cannot see it.',
};

const sReview: DiagramNode = {
  id: 'review',
  label: 'In review',
  sublabel: 'locked for edits',
  kind: 'generic',
  x: 420,
  y: 150,
  w: 160,
  info: '**In review**: Meera reads it. Nobody may edit it, so she approves exactly what was submitted.',
};

const sPublished: DiagramNode = {
  id: 'published',
  label: 'Published',
  sublabel: 'readers can see it',
  kind: 'generic',
  x: 650,
  y: 320,
  w: 170,
  info: '**Published**: anyone on the magazine site can read it. In this simple workflow, editing it takes it offline and back to Draft for another review.',
};

/* ---------- Diagram 2: the structure ---------- */

const cDocument0: DiagramNode = {
  id: 'doc0',
  label: 'Document',
  kind: 'class',
  x: 165,
  y: 115,
  members: [
    '- status: DocumentStatus',
    '---',
    '+ edit(newContent: String): void',
    '+ submit(): void',
    '+ approve(): void',
    '+ reject(): void',
    '+ isPublic(): boolean',
  ],
  info: '**Document**, first version: one `status` field, and a check on it inside every public method.',
};

const cDocument: DiagramNode = {
  id: 'doc',
  label: 'Document',
  kind: 'class',
  x: 165,
  y: 115,
  hidden: true,
  members: [
    '- title: String',
    '- content: String',
    '- state: DocumentState',
    '---',
    '+ edit(newContent: String): void',
    '+ submit(): void',
    '+ approve(): void',
    '+ reject(): void',
    '+ isPublic(): boolean',
    '- changeState(next: DocumentState): void',
  ],
  info: '**Document** is the context: the article itself. Its public methods are the buttons on the screen. Each one hands the decision to the current state object.',
};

const cState: DiagramNode = {
  id: 'state',
  label: 'DocumentState',
  kind: 'class',
  stereotype: 'abstract',
  x: 590,
  y: 105,
  members: [
    '+ abstract getName(): String',
    '+ isPublic(): boolean',
    '+ edit(): DocumentState',
    '+ submit(content: String): DocumentState',
    '+ approve(): DocumentState',
    '+ reject(): DocumentState',
  ],
  hidden: true,
  info: '**DocumentState** is the abstract base class for all states. By default every action is refused, so each state overrides only the actions it allows.',
};

const cDraft: DiagramNode = {
  id: 'draft',
  label: 'DraftState',
  kind: 'class',
  x: 160,
  y: 410,
  members: ['+ getName(): String', '+ edit(): DocumentState', '+ submit(content: String): DocumentState'],
  hidden: true,
  info: '**DraftState** allows editing and submitting. Submitting an empty article is refused.',
};

const cReview: DiagramNode = {
  id: 'review',
  label: 'InReviewState',
  kind: 'class',
  x: 430,
  y: 410,
  members: ['+ getName(): String', '+ approve(): DocumentState', '+ reject(): DocumentState'],
  hidden: true,
  info: '**InReviewState** allows only approve and reject. Edits are refused by the inherited default.',
};

const cPublished: DiagramNode = {
  id: 'published',
  label: 'PublishedState',
  kind: 'class',
  x: 665,
  y: 410,
  members: ['+ getName(): String', '+ isPublic(): boolean', '+ edit(): DocumentState'],
  hidden: true,
  info: '**PublishedState** is the only state where `isPublic()` returns true. Editing sends the article back to Draft.',
};

/* ---------- Diagram 3: one call at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 95,
  y: 200,
  w: 150,
  info: 'The code behind the Edit, Submit, Approve and Reject buttons. It only ever calls `Document` methods.',
};

const rDoc: DiagramNode = {
  id: 'doc',
  label: 'doc: Document',
  kind: 'object',
  x: 335,
  y: 200,
  w: 170,
  info: 'Arjun’s article about the dance final. Its `state` field points at one state object at a time.',
};

const rDraft: DiagramNode = {
  id: 'draft',
  label: 'draft: DraftState',
  kind: 'object',
  x: 640,
  y: 85,
  w: 200,
  info: 'The state object the article holds while it is a draft.',
};

const rReview: DiagramNode = {
  id: 'review',
  label: 'review: InReviewState',
  kind: 'object',
  x: 640,
  y: 315,
  w: 220,
  hidden: true,
  info: 'The state object created when Arjun submits the article.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Fest week at college. The dance final ends at 11 pm, and the college magazine’s website wants the story by morning. Arjun writes it at midnight and saves it as a draft that nobody else can see.\n\nAt 8 am he taps Submit. The article is now in review, and Meera, the student editor, reads it. The score is wrong, so she taps Reject, and it goes back to Arjun as a draft. He fixes it and submits again. Meera taps Approve, and the article is published for everyone.\n\nThe article stayed the same, and so did the buttons. What changed is what each button is allowed to do.',
    },
    {
      kind: 'text',
      text: 'The rules: a draft can be edited and submitted. In review, the text is locked, so Meera approves exactly what she read. Editing a published article sends it back to Draft.',
    },
    { kind: 'heading', text: 'The first version: a switch in every method' },
    {
      kind: 'text',
      text: 'In the site’s code, an article is a `Document`. The first version most of us would write stores the stage in an enum.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DocumentStatus.java',
      caption: 'The three stages, as an enum.',
      code: `public enum DocumentStatus {
    DRAFT, IN_REVIEW, PUBLISHED
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'documentStatus.ts',
          code: `type DocumentStatus = 'DRAFT' | 'IN_REVIEW' | 'PUBLISHED';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Then every method checks it before doing anything.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Document.java',
      caption: 'The problem: every method switches on the status.',
      code: `public class Document {
    private final String title;
    private String content = "";
    private DocumentStatus status = DocumentStatus.DRAFT;

    public Document(String title) {
        this.title = title;
    }

    public void edit(String newContent) {
        switch (status) {
            case DRAFT -> content = newContent;
            case IN_REVIEW -> throw new IllegalStateException("Cannot edit a document that is in review");
            case PUBLISHED -> {
                content = newContent;
                status = DocumentStatus.DRAFT; // changed, so it needs another review
            }
        }
    }

    public void submit() {
        switch (status) {
            case DRAFT -> {
                if (content.isBlank()) {
                    throw new IllegalStateException("Cannot submit an empty document");
                }
                status = DocumentStatus.IN_REVIEW;
            }
            case IN_REVIEW, PUBLISHED -> throw new IllegalStateException("Cannot submit a document that is " + status);
        }
    }

    public void approve() {
        if (status != DocumentStatus.IN_REVIEW) {
            throw new IllegalStateException("Cannot approve a document that is " + status);
        }
        status = DocumentStatus.PUBLISHED;
    }

    public void reject() {
        if (status != DocumentStatus.IN_REVIEW) {
            throw new IllegalStateException("Cannot reject a document that is " + status);
        }
        status = DocumentStatus.DRAFT;
    }

    public boolean isPublic() {
        return status == DocumentStatus.PUBLISHED;
    }

    public String getTitle() {
        return title;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'document.ts',
          code: `class Document {
  private readonly title: string;
  private content = '';
  private status: DocumentStatus = 'DRAFT';

  constructor(title: string) {
    this.title = title;
  }

  edit(newContent: string): void {
    switch (this.status) {
      case 'DRAFT':
        this.content = newContent;
        break;
      case 'IN_REVIEW':
        throw new Error('Cannot edit a document that is in review');
      case 'PUBLISHED':
        this.content = newContent;
        this.status = 'DRAFT'; // changed, so it needs another review
        break;
    }
  }

  submit(): void {
    switch (this.status) {
      case 'DRAFT':
        if (this.content.trim() === '') {
          throw new Error('Cannot submit an empty document');
        }
        this.status = 'IN_REVIEW';
        break;
      case 'IN_REVIEW':
      case 'PUBLISHED':
        throw new Error(\`Cannot submit a document that is \${this.status}\`);
    }
  }

  approve(): void {
    if (this.status !== 'IN_REVIEW') {
      throw new Error(\`Cannot approve a document that is \${this.status}\`);
    }
    this.status = 'PUBLISHED';
  }

  reject(): void {
    if (this.status !== 'IN_REVIEW') {
      throw new Error(\`Cannot reject a document that is \${this.status}\`);
    }
    this.status = 'DRAFT';
  }

  isPublic(): boolean {
    return this.status === 'PUBLISHED';
  }

  getTitle(): string {
    return this.title;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Read `edit` slowly. It answers “may I edit?” for all three stages at once, and every other method does the same for its own action. With three stages and five methods, it is still readable. Then the magazine grows.',
    },
    {
      kind: 'list',
      items: [
        '**Archived.** Last year’s fest stories should leave the home page but stay readable. One more stage, and one more case in every method.',
        '**Scheduled.** The fest results should go live at 6 pm sharp, not the moment Meera taps Approve. Another stage, another case everywhere.',
        '**A faculty check.** Anything about exam results needs a second review by a faculty advisor. Now `approve` must know which review it is in.',
      ],
    },
    {
      kind: 'text',
      text: 'The rules for one stage are scattered across every method. Forgetting one case is easy, and the compiler will not always notice. **Every method knows a little about every stage, and no single place knows everything about one stage.**',
    },
    { kind: 'heading', text: 'Let each stage carry its own rules' },
    {
      kind: 'text',
      text: 'Turn the switch inside out. Give each stage its own class, holding all the rules for that stage. The article keeps its current stage object and hands every button press to it. When the stage changes, the article swaps in a different object, so the same call now behaves differently.\n\nThis idea has a name: the **State** pattern. The *Design Patterns* book (1994) describes the intent this way: let an object change its behavior when its internal state changes, so that it seems to have changed its class.',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The side button on your phone',
      text: 'Press the side button on your phone when the screen is off, and the screen wakes up. Press it while you are reading, and the phone locks. One button, two results.\n\nYou never chose which result you wanted. The phone’s situation decided what the press meant. Compare the camera modes from [Strategy](lesson:strategy): there, you pick Portrait or Night yourself.',
    },
    {
      kind: 'table',
      caption: 'Every part of the phone has a partner in the design.',
      columns: ['On the phone', 'In the pattern', 'On the magazine site'],
      rows: [
        ['The phone', 'The **context**', '`Document`, Arjun’s article'],
        ['Screen off, screen on and unlocked', '**States**', 'Draft, In review, Published'],
        ['What a press does in each situation', '**State objects**', '`DraftState`, `InReviewState`, `PublishedState`'],
        ['Pressing the side button', 'A request to the context', '`doc.edit(...)`, `doc.submit()`'],
        ['Unlocked becomes locked after a press', 'A **transition**', 'Draft becomes In review on `submit`'],
      ],
    },
    {
      kind: 'text',
      text: '**Same button, different situation, different result. The situation decides, not the person pressing.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'State', meaning: 'The situation an object is in, which decides how it responds to requests. Here: Draft, In review or Published.' },
        { term: 'Context', meaning: 'The object whose behavior depends on its state. It holds the current state object and hands requests to it. Here, `Document`.' },
        { term: 'State object', meaning: 'An instance of a class that represents one state, such as `DraftState`. It holds the rules for that state.' },
        { term: 'Transition', meaning: 'A move from one state to another, caused by an event such as `submit`.' },
        { term: 'Guard', meaning: 'A condition that must be true for a transition to happen, such as “the content is not empty”.' },
      ],
    },
    { kind: 'heading', text: 'The workflow as states' },
    {
      kind: 'text',
      text: 'First, draw Arjun’s morning as a state diagram, as in [State Diagrams](lesson:state-diagrams). Each arrow is labelled with the event that moves the article, and a condition in square brackets is a guard.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The article workflow',
        width: 800,
        height: 400,
        nodes: [sStart, sDraft, sReview, sPublished],
        edges: [
          { id: 'start-draft', from: 'start', to: 'draft' },
          { id: 'submit', from: 'draft', to: 'review', label: 'submit [not empty]', curve: -30 },
          { id: 'reject', from: 'review', to: 'draft', label: 'reject', curve: -30 },
          { id: 'approve', from: 'review', to: 'published', label: 'approve' },
          { id: 'edit', from: 'published', to: 'draft', label: 'edit' },
        ],
        steps: [
          {
            title: 'Every article starts as a draft',
            caption: 'Arjun saves his story at midnight, and it starts in the Draft state. He can edit it as often as he likes, and it stays a draft. Readers cannot see it.',
            focus: ['start', 'draft'],
            activeEdges: ['start-draft'],
            nodeState: { draft: { tone: 'ok', badge: 'current', note: 'edit: stays a draft' } },
          },
          {
            title: 'Submit, if there is something to review',
            caption: 'At 8 am he taps Submit. The `submit` event moves a draft into review. The guard `[not empty]` blocks the move when the content is blank.',
            focus: ['draft', 'review'],
            activeEdges: ['submit'],
            nodeState: { review: { tone: 'ok', badge: 'current' } },
          },
          {
            title: 'Reject sends it back',
            caption: 'Meera finds the wrong score and taps Reject. The article returns to Draft, where Arjun can edit again.',
            focus: ['review', 'draft'],
            activeEdges: ['reject'],
            nodeState: { draft: { tone: 'ok', badge: 'current' } },
          },
          {
            title: 'Approve publishes it',
            caption: 'After the fix and another submit, Meera approves. The article is now Published, and anyone on the site can read it.',
            focus: ['review', 'published'],
            activeEdges: ['approve'],
            nodeState: { published: { tone: 'ok', badge: 'current' } },
          },
          {
            title: 'Editing a published article',
            caption: 'An edit to a published article takes it back to Draft, so the change is reviewed before readers see it. Simplified: real systems often keep the old version live until the new one is approved.',
            focus: ['published', 'draft'],
            activeEdges: ['edit'],
            nodeState: { draft: { tone: 'ok', badge: 'current' } },
          },
          {
            title: 'Everything else is refused',
            caption: 'Editing a draft keeps it a draft, so it has no arrow of its own; the table lists it. Any event that is not in the table for the current state is refused: approving a draft, editing an article in review, submitting a published one.',
            focus: ['draft', 'review', 'published'],
            nodeState: {
              draft: { tone: 'error', badge: 'approve refused' },
              review: { tone: 'error', badge: 'edit refused' },
              published: { tone: 'error', badge: 'submit refused' },
            },
            inspect: [
              {
                label: 'Allowed events per state',
                content: 'Draft       edit, submit [not empty]\nIn review   approve, reject\nPublished   edit',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Five arrows and one small table hold every rule of the site. **If an event is not in the table for where you are, the answer is no.**',
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'Now turn each state into a class. A name in italics marks an abstract class or method: one that a subclass must complete, as [Inheritance](lesson:inheritance) explains.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Document hands every request to its current state',
        width: 800,
        height: 480,
        nodes: [cDocument0, cDocument, cState, cDraft, cReview, cPublished],
        edges: [
          { id: 'doc-state', from: 'doc', to: 'state', relation: 'association', toLabel: '1', hidden: true },
          { id: 'draft-state', from: 'draft', to: 'state', relation: 'inherits', hidden: true },
          { id: 'review-state', from: 'review', to: 'state', relation: 'inherits', hidden: true },
          { id: 'published-state', from: 'published', to: 'state', relation: 'inherits', hidden: true },
        ],
        steps: [
          {
            title: 'Before: a switch in every method',
            caption: 'The first `Document` keeps the stage in one enum field. Each of its five methods checks that field, so the rules for one stage are spread across all five.',
            focus: ['doc0'],
            nodeState: { doc0: { tone: 'warn', badge: '5 checks', note: 'every method asks: which stage am I in?' } },
          },
          {
            title: 'The context',
            caption: 'After the change, `Document` is still the article. It keeps its title and content, and one more field: `state`, of type `DocumentState`. Its public methods are the same buttons callers used before.',
            hide: ['doc0'],
            show: ['doc'],
            focus: ['doc'],
          },
          {
            title: 'The state base class',
            caption: '`DocumentState` is abstract. It declares every action, and each returns the next state. By default every action throws an exception, so a state only has to write the actions it allows.',
            show: ['state'],
            focus: ['state'],
          },
          {
            title: 'Exactly one current state',
            caption: 'The association with `1` means an article always holds exactly one state object. Which one it holds decides how it behaves.',
            show: ['doc-state'],
            focus: ['doc', 'state'],
            activeEdges: ['doc-state'],
          },
          {
            title: 'The Draft state',
            caption: '`DraftState` overrides `edit` and `submit`. The solid line with a hollow triangle means “inherits from”. `approve` and `reject` are inherited, so they throw.',
            show: ['draft', 'draft-state'],
            focus: ['draft', 'state'],
            activeEdges: ['draft-state'],
          },
          {
            title: 'The In review state',
            caption: '`InReviewState` overrides only `approve` and `reject`. Editing in review is refused without a single line of code for it.',
            show: ['review', 'review-state'],
            focus: ['review', 'state'],
            activeEdges: ['review-state'],
          },
          {
            title: 'The Published state',
            caption: '`PublishedState` overrides `isPublic`, the only state that answers true, and `edit`, which leads back to Draft.',
            show: ['published', 'published-state'],
            focus: ['published', 'state'],
            activeEdges: ['published-state'],
          },
          {
            title: 'Adding a state',
            caption: 'An “Archived” stage is one new class. The base class gains an `archive()` that refuses by default, and `Document` gains a one-line `archive()`. Only `PublishedState`, the one state with an arrow into Archived, overrides it. Draft and In review stay untouched.',
            focus: ['doc', 'state', 'draft', 'review', 'published'],
            activeEdges: ['doc-state', 'draft-state', 'review-state', 'published-state'],
            inspect: [
              {
                label: 'Adding "Archived"',
                content: 'new:      ArchivedState extends DocumentState\nchanged:  PublishedState gains archive()\n          DocumentState gains a default archive()\nDocument: one new method, archive()',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Each class answers one question: what can an article do right now? **The rules for one stage finally live in one place.**',
    },
    { kind: 'heading', text: 'Building it, one piece at a time' },
    {
      kind: 'text',
      text: 'Start with the base class. Each action returns the state the article should be in afterwards. The defaults all throw an `IllegalStateException`, Java’s standard exception for a request made at the wrong time. One helper builds them all, so the messages match. The helper is `protected`: subclasses can use it, outside callers cannot. (In Java, classes in the same package can too.)',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DocumentState.java',
      caption: 'The base class: every action refused unless a state allows it.',
      code: `public abstract class DocumentState {
    public abstract String getName();

    public boolean isPublic() {
        return false;
    }

    public DocumentState edit() {
        throw notAllowed("edit");
    }

    public DocumentState submit(String content) {
        throw notAllowed("submit");
    }

    public DocumentState approve() {
        throw notAllowed("approve");
    }

    public DocumentState reject() {
        throw notAllowed("reject");
    }

    protected IllegalStateException notAllowed(String action) {
        return new IllegalStateException("Cannot " + action + " a document that is " + getName());
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'documentState.ts',
          code: `abstract class DocumentState {
  abstract getName(): string;

  isPublic(): boolean {
    return false;
  }

  edit(): DocumentState {
    throw this.notAllowed('edit');
  }

  submit(content: string): DocumentState {
    throw this.notAllowed('submit');
  }

  approve(): DocumentState {
    throw this.notAllowed('approve');
  }

  reject(): DocumentState {
    throw this.notAllowed('reject');
  }

  protected notAllowed(action: string): Error {
    return new Error(\`Cannot \${action} a document that is \${this.getName()}\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice two things. “No” is the default: a state that forgets an action refuses it. And `submit` takes the content as an argument, because the Draft guard needs it. Passing in only what a state needs keeps the states independent of `Document`.\n\nNow the three states. Draft allows two actions. `edit` returns `this`, meaning “stay in Draft”. `submit` checks its guard, then returns a new In review state.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DraftState.java',
      caption: 'The Draft state: edit freely, submit when there is content.',
      code: `public class DraftState extends DocumentState {
    @Override
    public String getName() {
        return "Draft";
    }

    @Override
    public DocumentState edit() {
        return this; // still a draft
    }

    @Override
    public DocumentState submit(String content) {
        if (content.isBlank()) {
            throw new IllegalStateException("Cannot submit an empty document");
        }
        return new InReviewState();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'draftState.ts',
          code: `class DraftState extends DocumentState {
  getName(): string {
    return 'Draft';
  }

  edit(): DocumentState {
    return this; // still a draft
  }

  submit(content: string): DocumentState {
    if (content.trim() === '') {
      throw new Error('Cannot submit an empty document');
    }
    return new InReviewState();
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The In review state is Meera’s desk: approve or reject, nothing else. The states refer to each other in a loop, Draft to In review and back, which Java and TypeScript both allow.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'InReviewState.java',
      caption: 'The In review state: approve or reject, nothing else.',
      code: `public class InReviewState extends DocumentState {
    @Override
    public String getName() {
        return "In review";
    }

    @Override
    public DocumentState approve() {
        return new PublishedState();
    }

    @Override
    public DocumentState reject() {
        return new DraftState();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'inReviewState.ts',
          code: `class InReviewState extends DocumentState {
  getName(): string {
    return 'In review';
  }

  approve(): DocumentState {
    return new PublishedState();
  }

  reject(): DocumentState {
    return new DraftState();
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'There is no `edit` here, and that is the point: the locked text needs no code at all. Published is the only state where `isPublic` returns true, and editing returns a new Draft state.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PublishedState.java',
      caption: 'The Published state: visible to readers, and back to Draft on edit.',
      code: `public class PublishedState extends DocumentState {
    @Override
    public String getName() {
        return "Published";
    }

    @Override
    public boolean isPublic() {
        return true;
    }

    @Override
    public DocumentState edit() {
        return new DraftState(); // changed, so it needs another review
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'publishedState.ts',
          code: `class PublishedState extends DocumentState {
  getName(): string {
    return 'Published';
  }

  isPublic(): boolean {
    return true;
  }

  edit(): DocumentState {
    return new DraftState(); // changed, so it needs another review
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Finally the context. Every public method is one line: ask the current state, then move to whatever state it returns. There is no switch left.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Document.java',
      caption: 'The context: no conditionals, just delegation.',
      code: `public class Document {
    private final String title;
    private String content = "";
    private DocumentState state = new DraftState();

    public Document(String title) {
        this.title = title;
    }

    public void edit(String newContent) {
        changeState(state.edit());
        content = newContent;
    }

    public void submit() {
        changeState(state.submit(content));
    }

    public void approve() {
        changeState(state.approve());
    }

    public void reject() {
        changeState(state.reject());
    }

    public boolean isPublic() {
        return state.isPublic();
    }

    public String getStateName() {
        return state.getName();
    }

    public String getContent() {
        return content;
    }

    private void changeState(DocumentState next) {
        if (next != state) {
            System.out.println(title + ": " + state.getName() + " -> " + next.getName());
            state = next;
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'document.ts',
          code: `class Document {
  private readonly title: string;
  private content = '';
  private state: DocumentState = new DraftState();

  constructor(title: string) {
    this.title = title;
  }

  edit(newContent: string): void {
    this.changeState(this.state.edit());
    this.content = newContent;
  }

  submit(): void {
    this.changeState(this.state.submit(this.content));
  }

  approve(): void {
    this.changeState(this.state.approve());
  }

  reject(): void {
    this.changeState(this.state.reject());
  }

  isPublic(): boolean {
    return this.state.isPublic();
  }

  getStateName(): string {
    return this.state.getName();
  }

  getContent(): string {
    return this.content;
  }

  private changeState(next: DocumentState): void {
    if (next !== this.state) {
      console.log(\`\${this.title}: \${this.state.getName()} -> \${next.getName()}\`);
      this.state = next;
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Look at the order inside `edit`. It asks the state first, so a refused request throws before the content is touched.\n\n`changeState` is private: nothing outside the article can set its state. It prints each move so we can follow the demo, and compares objects with `!=`, so when `DraftState.edit` returns `this`, nothing is printed.\n\nNow Arjun’s morning, replayed, including a typo fix he tries while Meera is reading.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Submit, reject, a refused edit, approve, and an edit after publishing.',
      code: `Document doc = new Document("Dance final");
doc.edit("Our team won by 2 points.");
doc.submit();
doc.reject(); // Meera spots the wrong score
doc.edit("Our team won by 3 points.");
doc.submit();

try {
    doc.edit("Our team won by three points.");
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}

doc.approve();
System.out.println(doc.isPublic());

doc.edit("Our team won by 3 points. Photos below.");
System.out.println(doc.isPublic());

// Dance final: Draft -> In review
// Dance final: In review -> Draft
// Dance final: Draft -> In review
// Cannot edit a document that is In review
// Dance final: In review -> Published
// true
// Dance final: Published -> Draft
// false`,
      alternatives: [
        {
          language: 'ts',
          code: `const doc = new Document('Dance final');
doc.edit('Our team won by 2 points.');
doc.submit();
doc.reject(); // Meera spots the wrong score
doc.edit('Our team won by 3 points.');
doc.submit();

try {
  doc.edit('Our team won by three points.');
} catch (e) {
  console.log(e instanceof Error ? e.message : e);
}

doc.approve();
console.log(doc.isPublic());

doc.edit('Our team won by 3 points. Photos below.');
console.log(doc.isPublic());

// Dance final: Draft -> In review
// Dance final: In review -> Draft
// Dance final: Draft -> In review
// Cannot edit a document that is In review
// Dance final: In review -> Published
// true
// Dance final: Published -> Draft
// false`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The first `edit` printed nothing: the article stayed a draft. The typo fix was refused by the default in `DocumentState`, which `InReviewState` never overrides, so the content still says “3 points”. After Meera approved, the article was public. The last edit sent it back to Draft, and it was not.\n\nHere is the second submit and the refused edit, one hop at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same article, a different state object, different behavior',
        width: 800,
        height: 400,
        nodes: [rCode, rDoc, rDraft, rReview],
        edges: [
          { id: 'c-d', from: 'code', to: 'doc' },
          { id: 'd-draft', from: 'doc', to: 'draft' },
          { id: 'd-review', from: 'doc', to: 'review', hidden: true },
          { id: 'draft-review', from: 'draft', to: 'review', hidden: true },
        ],
        steps: [
          {
            title: 'A draft with content',
            caption: 'Arjun has fixed the score. The article has its new content, and its `state` field points at a `DraftState` object.',
            focus: ['doc', 'draft'],
            activeEdges: ['d-draft'],
            inspect: [{ label: 'doc (private fields)', content: 'title   = "Dance final"\ncontent = "Our team won by 3 points."\nstate   = draft (DraftState)', language: 'text' }],
          },
          {
            title: 'Your code calls submit',
            caption: 'Arjun taps Submit, so your code calls `doc.submit()`. It does not know or care which state the article is in.',
            focus: ['code', 'doc'],
            activeEdges: ['c-d'],
            packets: [{ path: ['code', 'doc'], label: 'submit()' }],
          },
          {
            title: 'The article asks its state',
            caption: 'The article hands the request to its current state, passing the content the guard needs.',
            focus: ['doc', 'draft'],
            activeEdges: ['d-draft'],
            packets: [{ path: ['doc', 'draft'], label: 'submit(content)' }],
          },
          {
            title: 'The guard passes',
            caption: 'The Draft state checks its guard. The content is not blank, so the move is allowed, and it creates the next state object.',
            show: ['review', 'draft-review'],
            focus: ['draft', 'review'],
            activeEdges: ['draft-review'],
            nodeState: { draft: { tone: 'ok', badge: 'guard passed' } },
            packets: [{ path: ['draft', 'review'], label: 'new InReviewState', tone: 'data' }],
          },
          {
            title: 'The next state is returned',
            caption: '`submit` returns the new `InReviewState` object to the article.',
            focus: ['doc', 'draft'],
            activeEdges: ['d-draft'],
            packets: [{ path: ['draft', 'doc'], label: 'review', tone: 'response' }],
          },
          {
            title: 'The article swaps its state',
            caption: '`changeState` prints the move and points `state` at the new object. Nothing else about the article changed, yet from now on it behaves differently.',
            show: ['d-review'],
            focus: ['doc', 'review'],
            activeEdges: ['d-review'],
            nodeState: { doc: { tone: 'busy', badge: 'in review' } },
            inspect: [
              { label: 'doc (private fields)', content: 'title   = "Dance final"\ncontent = "Our team won by 3 points."\nstate   = review (InReviewState)', language: 'text' },
              { label: 'Console', content: 'Dance final: Draft -> In review', language: 'text' },
            ],
          },
          {
            title: 'Your code tries to edit',
            caption: 'While Meera is reading, Arjun tries to change “3” to “three”. Your code calls `doc.edit(...)`, the same method that worked a moment ago.',
            focus: ['code', 'doc'],
            activeEdges: ['c-d'],
            packets: [{ path: ['code', 'doc'], label: 'edit(…)' }],
          },
          {
            title: 'A different object answers',
            caption: 'The article asks its current state, which is now the In review object, not the Draft one.',
            focus: ['doc', 'review'],
            activeEdges: ['d-review'],
            packets: [{ path: ['doc', 'review'], label: 'edit()' }],
          },
          {
            title: 'Refused',
            caption: '`InReviewState` does not override `edit`, so the inherited default throws. The exception passes through the article before the content is assigned, so the content is unchanged. Same method, a different state object, a different answer.',
            focus: ['code', 'doc', 'review'],
            activeEdges: ['d-review', 'c-d'],
            nodeState: { review: { tone: 'error', badge: 'not allowed' } },
            packets: [{ path: ['review', 'doc', 'code'], label: 'exception', tone: 'error' }],
            inspect: [{ label: 'IllegalStateException', content: 'Cannot edit a document that is In review', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**The article never changed its class. It changed the object it asks, and that changed everything it does.**',
    },
    {
      kind: 'think',
      question: 'Every transition creates a new state object, but the state classes have no fields. Is a new object really needed each time?',
      answer: 'No. A state object with no fields behaves the same as every other instance of its class, so all articles could share one instance per state, for example in `static final` constants such as `DraftState.INSTANCE`. That saves a few small objects. Create new instances only when a state holds data of its own, for example an `InReviewState` that records which reviewer it was assigned to.',
    },
    { kind: 'heading', text: 'Who owns the transitions?' },
    {
      kind: 'text',
      text: 'In this lesson, each state decides the next state and returns it. That is one of three common choices. Each puts the knowledge of “what comes next” in a different place.',
    },
    {
      kind: 'table',
      columns: ['Who decides', 'How', 'Good', 'Cost'],
      rows: [
        ['The state (this lesson)', 'Each action returns the next state', 'All rules for one state live in one class; no setter on the context', 'States know about each other; the whole flow is spread across classes'],
        ['The state, through the context', 'The state calls a method such as `document.changeState(next)`', 'A state can read the context’s data and change it in one place', 'State and context depend on each other, and the context must expose a method for states'],
        ['The context', 'The context looks up the next state in a transition table, as in [State Diagrams](lesson:state-diagrams)', 'The whole workflow is visible in one table', 'State classes hold only behavior; every new transition edits the context'],
      ],
    },
    {
      kind: 'text',
      text: 'There is no single right answer. When the per-state behavior is small and the workflow is what matters, an enum with a transition table is often simpler than any classes. When each state has real behavior of its own, State classes pay off.\n\nJava offers a compact middle ground: an `enum` whose constants each override methods, so `DRAFT`, `IN_REVIEW` and `PUBLISHED` each carry their own code. All states then live in one file, which suits small state machines.',
    },
    { kind: 'heading', text: 'State or Strategy?' },
    {
      kind: 'text',
      text: 'If the class diagram looks familiar, it should. [Strategy](lesson:strategy) has the same shape: a context handing work to an object behind a shared type. The difference is who changes that object.\n\nIn the maps app, `Navigator` has a public `setStrategy`. Ravi picks Avoid tolls, the settings code calls it, and the rule stays until someone outside changes it. `Document` has no public setter. Only the answer a state object gives can move the article. Nobody says “be Published now”: Meera taps Approve, and `InReviewState` decides that this leads to Published.',
    },
    {
      kind: 'table',
      columns: ['', 'State', 'Strategy'],
      rows: [
        ['Who changes the object', 'The states themselves, as things happen', 'The client, from outside, through a setter'],
        ['Do the objects know each other', 'Often: here each state creates the next one', 'No: each strategy is independent'],
        ['What the caller sees', 'One object whose behavior changes over time', 'One object configured with an algorithm'],
        ['On a phone', 'The side button: the situation decides', 'The camera mode: you decide'],
        ['Example', 'An article moving from Draft to Published', 'A navigator using the fastest or the toll-free route'],
      ],
    },
    {
      kind: 'text',
      text: '[Choosing the Right Pattern](lesson:choosing-the-right-pattern) compares the two with other look-alikes. **Strategy: the caller chooses how the job is done. State: what has happened decides what the object does next.**',
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Where you will meet State',
      text: 'The *Design Patterns* book introduces the pattern with a TCP network connection that answers the same request differently when it is established, listening or closed. In this course, [Project: Vending Machine](lesson:project-vending-machine) is built around State, with states for idle, has money, dispensing and out of service. [Project: ATM](lesson:project-atm) makes the opposite choice: its session has only three states, so it keeps an enum with a guard in each method, and explains when it would switch to state classes.',
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'table',
      columns: ['Use State when', 'Avoid it when'],
      rows: [
        ['An object behaves differently in each of several states, and the same switch appears in many methods', 'There are two or three states that rarely change: an enum and an `if` are clearer'],
        ['States and their rules change often, or new states keep being added', 'Behavior barely differs between states and only the next state matters: use a transition table'],
        ['Each state has enough behavior to deserve a class', 'The extra classes would make a small workflow harder to see at a glance'],
      ],
    },
    {
      kind: 'think',
      question: 'The magazine adds a rule: an editor may not approve their own article. Where should that check go?',
      answer: 'In `InReviewState.approve`, as a guard, because approval rules belong to the In review state. The state needs to know who is approving and who the author is, so `approve` would take the reviewer as a parameter, and the article would pass its author along, the same way `submit` receives the content. The check then lives next to the transition it guards, and no other state is touched.',
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '**[Strategy](lesson:strategy)** has the same structure, but the client picks the strategy and strategies do not know each other.',
        '**[Singleton](lesson:singleton)** can hold the single shared instance of a state class that has no fields, although a plain `static final` constant is usually enough.',
        '**[Flyweight](lesson:flyweight)** is the general idea behind sharing state objects: many articles use the same few state objects.',
      ],
    },
  ],
  takeaways: [
    'State gives each state its own class. The context holds the current state object and hands every request to it.',
    'Changing state means swapping the state object, so the same method call behaves differently afterwards.',
    'A base class that refuses every action by default lets each state override only what it allows.',
    'Decide who owns transitions: the states, the states through the context, or a table in the context.',
    'Strategy and State share a shape. In Strategy the caller picks the object; in State the states move the object along.',
    'For a few states with little behavior, an enum with a transition table is simpler. Use State when each state has real behavior.',
  ],
  explainIt:
    'The State pattern lets an object change its behavior when its state changes, without a switch in every method. Think of an article on a college magazine site moving from draft to review to published. I would make `Document` the context with a field of type `DocumentState`, and give each state its own class: `DraftState`, `InReviewState` and `PublishedState`. Every public method on `Document` delegates to the current state, and the state returns the next state, so `submit` on a draft returns a new `InReviewState`. The base class refuses every action by default, so each state overrides only what it allows. Unlike Strategy, nobody outside picks the state. For two or three states with little behavior I would use an enum and a transition table instead.',
  references: [
    {
      title: 'State',
      url: 'https://refactoring.guru/design-patterns/state',
      source: 'Refactoring.Guru',
      note: 'The pattern’s structure, a document workflow example, a phone-buttons analogy, and how it differs from Strategy.',
    },
    {
      title: 'Replace Type Code with State/Strategy',
      url: 'https://refactoring.guru/replace-type-code-with-state-strategy',
      source: 'Refactoring.Guru',
      note: 'The refactoring this lesson performs: from a status field checked everywhere to state objects.',
    },
    {
      title: 'Class IllegalStateException (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/IllegalStateException.html',
      source: 'Oracle Java SE 21 API documentation',
      note: 'The standard exception for a method called at a time the object does not allow.',
    },
  ],
});
