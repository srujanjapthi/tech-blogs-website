import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: Strategy and State share one shape ---------- */

const cNavigator: DiagramNode = {
  id: 'nav',
  label: 'Navigator',
  kind: 'class',
  x: 200,
  y: 75,
  members: ['- strategy: RouteStrategy', '---', '+ setStrategy(s: RouteStrategy): void', '+ navigate(candidates: List<Route>): String'],
  hidden: true,
  info: '**Navigator** is the context in Strategy. It holds one `RouteStrategy` and asks it to choose a route. Code outside it can install a different strategy with `setStrategy`.',
};

const cRouteStrategy: DiagramNode = {
  id: 'route',
  label: 'RouteStrategy',
  kind: 'class',
  stereotype: 'interface',
  x: 200,
  y: 240,
  members: ['+ choose(candidates: List<Route>): Optional<Route>'],
  hidden: true,
  info: '**RouteStrategy** is one way of choosing a route. Every strategy answers the same question, “which of these routes?”, in its own way.',
};

const cFastest: DiagramNode = {
  id: 'fastest',
  label: 'FastestRoute',
  kind: 'class',
  x: 85,
  y: 390,
  members: [],
  hidden: true,
  info: '**FastestRoute** picks the route with the fewest minutes, toll roads included.',
};

const cTolls: DiagramNode = {
  id: 'tolls',
  label: 'AvoidTollsRoute',
  kind: 'class',
  x: 300,
  y: 390,
  members: [],
  hidden: true,
  info: '**AvoidTollsRoute** drops the toll roads, then asks a `FastestRoute` of its own to pick from the rest. It uses that helper privately and never hands it to the navigator.',
};

const cDocument: DiagramNode = {
  id: 'doc',
  label: 'Document',
  kind: 'class',
  x: 580,
  y: 75,
  members: ['- state: DocumentState', '---', '+ submit(): void', '+ approve(): void', '+ getStateName(): String'],
  hidden: true,
  info: '**Document** is the context in State. It holds its current `DocumentState`, passes every request to it, and installs whatever state comes back.',
};

const cDocState: DiagramNode = {
  id: 'dstate',
  label: 'DocumentState',
  kind: 'class',
  stereotype: 'interface',
  x: 580,
  y: 265,
  members: ['+ getName(): String', '+ submit(): DocumentState', '+ approve(): DocumentState'],
  hidden: true,
  info: '**DocumentState** is how a document behaves at one stage of its life. Each action returns the state the document should be in next.',
};

const cDraft: DiagramNode = {
  id: 'draft',
  label: 'DraftState',
  kind: 'class',
  x: 490,
  y: 390,
  members: [],
  hidden: true,
  info: '**DraftState** is a document still being written. Submitting it hands over an `InReviewState`. Approving it is refused.',
};

const cInReview: DiagramNode = {
  id: 'review',
  label: 'InReviewState',
  kind: 'class',
  x: 715,
  y: 390,
  members: [],
  hidden: true,
  info: '**InReviewState** is a document waiting for approval. Approving it hands over a `PublishedState`, which works the same way and is left out of this picture.',
};

/* ---------- Diagram 2: who installs the next object at run time ---------- */

const oCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'the main method',
  kind: 'generic',
  x: 100,
  y: 220,
  w: 160,
  info: 'The code that uses both designs: it asks the navigator for routes and moves a document through its workflow.',
};

const oNav: DiagramNode = {
  id: 'nav',
  label: 'navigator: Navigator',
  kind: 'object',
  x: 360,
  y: 100,
  w: 200,
  info: 'A `Navigator` object. It holds one strategy at a time and uses whichever one it was last given.',
};

const oFastest: DiagramNode = {
  id: 'fastest',
  label: ': FastestRoute',
  kind: 'object',
  x: 640,
  y: 50,
  w: 170,
  info: 'An unnamed `FastestRoute` object. UML writes an object without a variable name as `: ClassName`.',
};

const oTolls: DiagramNode = {
  id: 'tolls',
  label: ': AvoidTollsRoute',
  kind: 'object',
  x: 640,
  y: 150,
  w: 190,
  info: 'An `AvoidTollsRoute` object, built by your code and handed to the navigator later. It keeps a private `FastestRoute` helper inside, not drawn here.',
};

const oDoc: DiagramNode = {
  id: 'doc',
  label: 'doc: Document',
  kind: 'object',
  x: 360,
  y: 330,
  w: 170,
  info: 'A `Document` object. It holds its current state and installs whatever state the current one hands back.',
};

const oDraft: DiagramNode = {
  id: 'draft',
  label: ': DraftState',
  kind: 'object',
  x: 640,
  y: 290,
  w: 150,
  info: 'The document’s first state. It knows which state comes after it.',
};

const oReview: DiagramNode = {
  id: 'review',
  label: ': InReviewState',
  kind: 'object',
  x: 640,
  y: 390,
  w: 170,
  hidden: true,
  info: 'Created by the `DraftState` object, not by your code. Your code never names this class.',
};

/* ---------- Diagram 3: Decorator and Proxy at run time ---------- */

const pCode: DiagramNode = { ...oCode, info: 'The code that writes through both wrappers. To it, both are just a `DataSource`.' };

const pEnc: DiagramNode = {
  id: 'enc',
  label: ': EncryptionDecorator',
  kind: 'object',
  x: 380,
  y: 100,
  w: 220,
  info: 'A decorator. Your code built it and passed in the object to wrap. It encrypts on the way in and decrypts on the way out.',
};

const pFile1: DiagramNode = {
  id: 'file1',
  label: ': FileDataSource',
  kind: 'object',
  x: 660,
  y: 100,
  w: 180,
  info: 'The object being decorated. Your code built it, which opened `locker.txt`, and handed it to the decorator.',
};

const pProxy: DiagramNode = {
  id: 'proxy',
  label: ': LazyDataSourceProxy',
  kind: 'object',
  x: 380,
  y: 330,
  w: 220,
  info: 'A proxy. Your code gave it only a file name. It creates the real `FileDataSource` itself, the first time one is needed.',
};

const pFile2: DiagramNode = {
  id: 'file2',
  label: ': FileDataSource',
  kind: 'object',
  x: 660,
  y: 330,
  w: 180,
  hidden: true,
  info: 'The real object behind the proxy. It does not exist until the first call reaches the proxy.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'Priya is reviewing Arjun’s pull request for a cab app. His `Navigator` holds a `RouteStrategy`, with a few classes behind it that each pick a route. Priya comments “Nice use of State.” Arjun replies “It’s Strategy.” Kabir looks up both patterns and finds the same class diagram for each.\n\nWhy argue, if the code works? Because the name tells the next developer what is expected to change and who changes it. Get it wrong, and someone will “improve” the design in the wrong direction. Decorator and Proxy cause the same argument: they draw almost the same boxes and arrows.',
    },
    {
      kind: 'text',
      text: 'What tells them apart is **intent**: the problem each pattern was made to solve. Picture two people in the same blue uniform at a society gate. One carries Lakshmi’s grocery bags to the lift; the other phones Flat 4B before letting a visitor in. The class diagram is the uniform. The intent is the job.\n\nThis lesson gives you one question for each look-alike pair, then a guide from the problem in front of you to the pattern worth trying.',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Intent', meaning: 'The problem a pattern solves, in one sentence. Two patterns with the same classes can have different intents.' },
        { term: 'Structure', meaning: 'The classes of a pattern and the lines between them, as a class diagram shows them.' },
        { term: 'Context', meaning: 'The object that holds a replaceable helper object and passes work to it, such as `Navigator` in Strategy.' },
        { term: 'Wrapper', meaning: 'An object that holds another object and forwards calls to it, doing something before or after.' },
      ],
    },
    { kind: 'heading', text: 'Strategy or State' },
    {
      kind: 'text',
      text: 'Start with the pair from Priya’s review. In [Strategy](lesson:strategy), a `Navigator` asks a `RouteStrategy` to choose from candidate routes: the fastest one, or the fastest one without tolls. In [State](lesson:state), an article on the college magazine site, a `Document` in code, moves from draft to review to published and behaves differently at each stage. Here are both class diagrams on one canvas.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Two patterns, one shape',
        width: 800,
        height: 430,
        nodes: [cNavigator, cRouteStrategy, cFastest, cTolls, cDocument, cDocState, cDraft, cInReview],
        edges: [
          { id: 'nav-route', from: 'nav', to: 'route', relation: 'association', toLabel: '1', hidden: true },
          { id: 'fastest-route', from: 'fastest', to: 'route', relation: 'implements', hidden: true },
          { id: 'tolls-route', from: 'tolls', to: 'route', relation: 'implements', hidden: true },
          { id: 'doc-dstate', from: 'doc', to: 'dstate', relation: 'association', toLabel: '1', hidden: true },
          { id: 'draft-dstate', from: 'draft', to: 'dstate', relation: 'implements', hidden: true },
          { id: 'review-dstate', from: 'review', to: 'dstate', relation: 'implements', hidden: true },
          { id: 'tolls-fastest', from: 'tolls', to: 'fastest', relation: 'dependency', label: '«create»', hidden: true },
          { id: 'draft-review', from: 'draft', to: 'review', relation: 'dependency', label: '«create»', hidden: true },
        ],
        steps: [
          {
            title: 'Strategy: a context and an interface',
            caption: '`Navigator` holds exactly one `RouteStrategy` in a field. The plain arrow is an association: the navigator keeps a reference to it, and the `1` means one at a time.',
            show: ['nav', 'route', 'nav-route'],
            focus: ['nav', 'route'],
            activeEdges: ['nav-route'],
          },
          {
            title: 'Strategy: two implementations',
            caption: '`FastestRoute` and `AvoidTollsRoute` implement the interface, each with its own `choose`. Their boxes show only their names.',
            show: ['fastest', 'tolls', 'fastest-route', 'tolls-route'],
            focus: ['route', 'fastest', 'tolls'],
            activeEdges: ['fastest-route', 'tolls-route'],
          },
          {
            title: 'State: a context and an interface',
            caption: '`Document` holds exactly one `DocumentState`. Its `submit` and `approve` methods pass each request to that state object.',
            show: ['doc', 'dstate', 'doc-dstate'],
            focus: ['doc', 'dstate'],
            activeEdges: ['doc-dstate'],
          },
          {
            title: 'State: implementations',
            caption: '`DraftState` and `InReviewState` implement the interface. A third state, `PublishedState`, does too.',
            show: ['draft', 'review', 'draft-dstate', 'review-dstate'],
            focus: ['dstate', 'draft', 'review'],
            activeEdges: ['draft-dstate', 'review-dstate'],
          },
          {
            title: 'The same picture twice',
            caption: 'Cover the names and the two halves match: a context, an association to an interface, and classes that implement it. This is the shape Priya and Arjun are both looking at. The diagram alone cannot settle it.',
            focus: ['nav', 'route', 'fastest', 'tolls', 'doc', 'dstate', 'draft', 'review'],
            activeEdges: ['nav-route', 'fastest-route', 'tolls-route', 'doc-dstate', 'draft-dstate', 'review-dstate'],
          },
          {
            title: 'Both sides have objects that know each other',
            caption: 'Look closer. `AvoidTollsRoute` creates a `FastestRoute` and asks it for help. `DraftState` creates the `InReviewState` that comes after it. A dashed arrow marked «create» is a UML dependency: one class makes objects of the other. So “do they know each other?” cannot be the test.',
            show: ['tolls-fastest', 'draft-review'],
            focus: ['tolls', 'fastest', 'draft', 'review'],
            activeEdges: ['tolls-fastest', 'draft-review'],
          },
          {
            title: 'Who installs the next object',
            caption: 'Here is the real difference. The navigator gets a new strategy only when outside code calls `setStrategy`, and `AvoidTollsRoute` keeps its helper to itself. The document has no setter. Its current state hands back the next state, and the document installs it.',
            focus: ['nav', 'doc'],
            nodeState: {
              nav: { tone: 'busy', badge: 'caller installs' },
              doc: { tone: 'busy', badge: 'state hands over' },
            },
          },
          {
            title: 'The test',
            caption: 'One question settles it: who installs the next object? If code outside the context does, it is Strategy. If the current object hands over its successor, it is State.',
            focus: ['nav', 'route', 'fastest', 'tolls', 'doc', 'dstate', 'draft', 'review'],
            inspect: [
              {
                label: 'Strategy vs State',
                content: '                 Strategy           State\nnext object      the caller         the current state\n                 installs it        hands it over\ncaller names     yes, it builds     never\nthe classes      them\nswaps happen     when someone       as part of normal\n                 chooses            use',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Cover the names and you cannot tell them apart. **Ask who installs the next object, and you always can.**\n\nHere is the difference in code, starting with Strategy. These are the classes from the [Strategy](lesson:strategy) lesson with one strategy left out. First, a candidate route: a name, a distance, a time, and whether it uses a toll road.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Route.java',
      caption: 'One candidate route. It never changes.',
      code: `public final class Route {
    private final String name;
    private final int distanceKm;
    private final int minutes;
    private final boolean tollRoad;

    public Route(String name, int distanceKm, int minutes, boolean tollRoad) {
        this.name = name;
        this.distanceKm = distanceKm;
        this.minutes = minutes;
        this.tollRoad = tollRoad;
    }

    public String getName() {
        return name;
    }

    public int getDistanceKm() {
        return distanceKm;
    }

    public int getMinutes() {
        return minutes;
    }

    public boolean isTollRoad() {
        return tollRoad;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'route.ts',
          code: `class Route {
  private readonly name: string;
  private readonly distanceKm: number;
  private readonly minutes: number;
  private readonly tollRoad: boolean;

  constructor(name: string, distanceKm: number, minutes: number, tollRoad: boolean) {
    this.name = name;
    this.distanceKm = distanceKm;
    this.minutes = minutes;
    this.tollRoad = tollRoad;
  }

  getName(): string {
    return this.name;
  }

  getDistanceKm(): number {
    return this.distanceKm;
  }

  getMinutes(): number {
    return this.minutes;
  }

  isTollRoad(): boolean {
    return this.tollRoad;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The strategy interface has one job: given the candidates, choose one. It returns an `Optional<Route>`, a Java box that is either empty or holds a route, since sometimes nothing fits. TypeScript writes `Route | null`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RouteStrategy.java',
      caption: 'One way of choosing a route.',
      code: `import java.util.List;
import java.util.Optional;

public interface RouteStrategy {
    Optional<Route> choose(List<Route> candidates);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'routeStrategy.ts',
          code: `interface RouteStrategy {
  choose(candidates: Route[]): Route | null;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The fastest strategy keeps the route with the fewest minutes, toll roads included.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FastestRoute.java',
      caption: 'Fewest minutes, toll roads included.',
      code: `import java.util.List;
import java.util.Optional;

public class FastestRoute implements RouteStrategy {
    @Override
    public Optional<Route> choose(List<Route> candidates) {
        Route best = null;
        for (Route route : candidates) {
            if (best == null || route.getMinutes() < best.getMinutes()) {
                best = route;
            }
        }
        return Optional.ofNullable(best);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'fastestRoute.ts',
          code: `class FastestRoute implements RouteStrategy {
  choose(candidates: Route[]): Route | null {
    let best: Route | null = null;
    for (const route of candidates) {
      if (best === null || route.getMinutes() < best.getMinutes()) {
        best = route;
      }
    }
    return best;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The toll-free strategy drops the toll roads, then asks a `FastestRoute` of its own to pick from the rest. So one strategy knows another. That is allowed, and it is not what makes this Strategy.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AvoidTollsRoute.java',
      caption: 'Drop toll roads, then pick the fastest of the rest.',
      code: `import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class AvoidTollsRoute implements RouteStrategy {
    private final RouteStrategy fastest = new FastestRoute();

    @Override
    public Optional<Route> choose(List<Route> candidates) {
        List<Route> tollFree = new ArrayList<>();
        for (Route route : candidates) {
            if (!route.isTollRoad()) {
                tollFree.add(route);
            }
        }
        return fastest.choose(tollFree);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'avoidTollsRoute.ts',
          code: `class AvoidTollsRoute implements RouteStrategy {
  private readonly fastest: RouteStrategy = new FastestRoute();

  choose(candidates: Route[]): Route | null {
    const tollFree: Route[] = [];
    for (const route of candidates) {
      if (!route.isTollRoad()) {
        tollFree.push(route);
      }
    }
    return this.fastest.choose(tollFree);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The context holds one strategy and has a public `setStrategy` method. That method is the fingerprint of Strategy: the next strategy arrives from outside. `Objects.requireNonNull` refuses a missing one; TypeScript’s type checker already does that job.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Navigator.java',
      caption: 'The context. Its caller decides which strategy it uses.',
      code: `import java.util.List;
import java.util.Objects;
import java.util.Optional;

public class Navigator {
    private RouteStrategy strategy;

    public Navigator(RouteStrategy strategy) {
        this.strategy = Objects.requireNonNull(strategy, "strategy");
    }

    public void setStrategy(RouteStrategy strategy) {
        this.strategy = Objects.requireNonNull(strategy, "strategy");
    }

    public String navigate(List<Route> candidates) {
        Optional<Route> chosen = strategy.choose(candidates);
        if (chosen.isEmpty()) {
            return "No route matches";
        }
        Route route = chosen.get();
        return "Take " + route.getName() + ": " + route.getDistanceKm() + " km, " + route.getMinutes() + " min";
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'navigator.ts',
          code: `class Navigator {
  private strategy: RouteStrategy;

  constructor(strategy: RouteStrategy) {
    this.strategy = strategy;
  }

  setStrategy(strategy: RouteStrategy): void {
    this.strategy = strategy;
  }

  navigate(candidates: Route[]): string {
    const route = this.strategy.choose(candidates);
    if (route === null) {
      return 'No route matches';
    }
    return \`Take \${route.getName()}: \${route.getDistanceKm()} km, \${route.getMinutes()} min\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that `navigate` has no idea how a route is chosen. It asks, then turns the answer into an instruction for the driver. Now the caller, swapping strategies between two trips over the same two roads.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The caller installs a new strategy.',
      code: `import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Route> routes = List.of(
                new Route("Expressway", 32, 25, true),
                new Route("Ring Road", 28, 30, false));

        Navigator navigator = new Navigator(new FastestRoute());
        System.out.println(navigator.navigate(routes));

        navigator.setStrategy(new AvoidTollsRoute());
        System.out.println(navigator.navigate(routes));
        // Take Expressway: 32 km, 25 min
        // Take Ring Road: 28 km, 30 min
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const routes: Route[] = [
  new Route('Expressway', 32, 25, true),
  new Route('Ring Road', 28, 30, false),
];

const navigator = new Navigator(new FastestRoute());
console.log(navigator.navigate(routes));

navigator.setStrategy(new AvoidTollsRoute());
console.log(navigator.navigate(routes));
// Take Expressway: 32 km, 25 min
// Take Ring Road: 28 km, 30 min`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The same `navigate(routes)` call ran twice and gave two answers. In between, `main` built an `AvoidTollsRoute` and installed it with `setStrategy`. The `FastestRoute` inside `AvoidTollsRoute` stayed private: it answered a question and was never handed to the navigator. **In Strategy, the caller installs the next object.**\n\nNow State. Each action on the state interface returns the state that should come next; a state that stays put returns itself. The [State](lesson:state) lesson adds editing and rejecting, and refuses actions by default in an abstract base class. Two actions are enough here.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DocumentState.java',
      caption: 'How a document behaves in one stage. Each action returns the next state.',
      code: `public interface DocumentState {
    String getName();

    DocumentState submit();

    DocumentState approve();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'documentState.ts',
          code: `interface DocumentState {
  getName(): string;
  submit(): DocumentState;
  approve(): DocumentState;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The last stage comes first in the code, because the other states create it. A published document refuses both actions and stays where it is.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'PublishedState.java',
      caption: 'The final state. Nothing moves it on.',
      code: `public class PublishedState implements DocumentState {
    @Override
    public String getName() {
        return "Published";
    }

    @Override
    public DocumentState submit() {
        System.out.println("Already published");
        return this;
    }

    @Override
    public DocumentState approve() {
        System.out.println("Already published");
        return this;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'publishedState.ts',
          code: `class PublishedState implements DocumentState {
  getName(): string {
    return 'Published';
  }

  submit(): DocumentState {
    console.log('Already published');
    return this;
  }

  approve(): DocumentState {
    console.log('Already published');
    return this;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A document in review can be approved. Look at `approve`: the state object itself creates its successor, `PublishedState`, and hands it back.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'InReviewState.java',
      caption: 'In review. Approval publishes the document.',
      code: `public class InReviewState implements DocumentState {
    @Override
    public String getName() {
        return "In review";
    }

    @Override
    public DocumentState submit() {
        System.out.println("Already in review");
        return this;
    }

    @Override
    public DocumentState approve() {
        return new PublishedState();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'inReviewState.ts',
          code: `class InReviewState implements DocumentState {
  getName(): string {
    return 'In review';
  }

  submit(): DocumentState {
    console.log('Already in review');
    return this;
  }

  approve(): DocumentState {
    return new PublishedState();
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'A draft can only be submitted. Approving it too early gets a refusal, and the draft stays a draft.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DraftState.java',
      caption: 'The starting state. Submitting moves the document to review.',
      code: `public class DraftState implements DocumentState {
    @Override
    public String getName() {
        return "Draft";
    }

    @Override
    public DocumentState submit() {
        return new InReviewState();
    }

    @Override
    public DocumentState approve() {
        System.out.println("Submit the draft for review first");
        return this;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'draftState.ts',
          code: `class DraftState implements DocumentState {
  getName(): string {
    return 'Draft';
  }

  submit(): DocumentState {
    return new InReviewState();
  }

  approve(): DocumentState {
    console.log('Submit the draft for review first');
    return this;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The context has no `setState` method for outside code. It asks its current state to act, then installs whatever state comes back. The private `changeState` method prints each move and ignores a state that returned itself.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Document.java',
      caption: 'The context. Its next state comes from its current state.',
      code: `public class Document {
    private DocumentState state = new DraftState();

    public void submit() {
        changeState(state.submit());
    }

    public void approve() {
        changeState(state.approve());
    }

    public String getStateName() {
        return state.getName();
    }

    private void changeState(DocumentState next) {
        if (next != state) {
            System.out.println(state.getName() + " -> " + next.getName());
            state = next;
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'document.ts',
          code: `class Document {
  private state: DocumentState = new DraftState();

  submit(): void {
    this.changeState(this.state.submit());
  }

  approve(): void {
    this.changeState(this.state.approve());
  }

  getStateName(): string {
    return this.state.getName();
  }

  private changeState(next: DocumentState): void {
    if (next !== this.state) {
      console.log(\`\${this.state.getName()} -> \${next.getName()}\`);
      this.state = next;
    }
  }
}`,
        },
      ],
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'The caller only asks for actions. It never names a state class.',
      code: `public class Main {
    public static void main(String[] args) {
        Document doc = new Document();
        doc.approve();
        doc.submit();
        doc.approve();
        doc.submit();
        System.out.println(doc.getStateName());
        // Submit the draft for review first
        // Draft -> In review
        // In review -> Published
        // Already published
        // Published
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const doc = new Document();
doc.approve();
doc.submit();
doc.approve();
doc.submit();
console.log(doc.getStateName());
// Submit the draft for review first
// Draft -> In review
// In review -> Published
// Already published
// Published`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Your code asked for four actions and never named a state class. The early `approve` was refused, and the draft returned itself. Then the draft handed over an `InReviewState`, and that one handed over a `PublishedState`. The last `submit` was refused. **In State, each state hands over its successor.**\n\nHere are both designs at run time. Watch who creates each new helper object, and who installs it.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Who installs the next object',
        width: 800,
        height: 450,
        nodes: [oCode, oNav, oFastest, oTolls, oDoc, oDraft, oReview],
        edges: [
          { id: 'c-nav', from: 'code', to: 'nav' },
          { id: 'c-doc', from: 'code', to: 'doc' },
          { id: 'nav-fastest', from: 'nav', to: 'fastest' },
          { id: 'nav-tolls', from: 'nav', to: 'tolls', hidden: true },
          { id: 'doc-draft', from: 'doc', to: 'draft' },
          { id: 'doc-review', from: 'doc', to: 'review', hidden: true },
          { id: 'draft-review', from: 'draft', to: 'review', hidden: true },
        ],
        steps: [
          {
            title: 'Two contexts, two helpers',
            caption: 'The navigator holds a `FastestRoute`. The document holds a `DraftState`. Your code has also built an `AvoidTollsRoute`, which is not in use yet.',
            focus: ['nav', 'fastest', 'doc', 'draft'],
            activeEdges: ['nav-fastest', 'doc-draft'],
            inspect: [
              { label: 'navigator', content: 'strategy = FastestRoute', language: 'text' },
              { label: 'doc', content: 'state = DraftState', language: 'text' },
            ],
          },
          {
            title: 'Ask for a route',
            caption: 'Your code calls `navigator.navigate(routes)` with two candidates: the Expressway, which has a toll, and Ring Road.',
            focus: ['code', 'nav'],
            activeEdges: ['c-nav'],
            packets: [{ path: ['code', 'nav'], label: 'navigate(routes)' }],
          },
          {
            title: 'The strategy chooses',
            caption: 'The navigator passes the candidates to its current strategy. `FastestRoute` picks the Expressway, because 25 minutes beats 30.',
            focus: ['nav', 'fastest'],
            activeEdges: ['nav-fastest'],
            packets: [
              { path: ['nav', 'fastest'], label: 'choose(routes)' },
              { path: ['fastest', 'nav'], label: 'Expressway', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The navigator answers',
            caption: 'The navigator turns the chosen route into an instruction for the driver and returns it.',
            focus: ['code', 'nav'],
            activeEdges: ['c-nav'],
            packets: [{ path: ['nav', 'code'], label: 'Take Expressway', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Take Expressway: 32 km, 25 min', language: 'text' }],
          },
          {
            title: 'The caller installs a new strategy',
            caption: 'The driver switches on “avoid tolls”. Your code calls `setStrategy` with the `AvoidTollsRoute`. Both the decision and the new object came from outside the navigator.',
            show: ['nav-tolls'],
            hide: ['nav-fastest'],
            focus: ['code', 'nav', 'tolls'],
            activeEdges: ['c-nav'],
            packets: [{ path: ['code', 'nav'], label: 'setStrategy(...)' }],
            inspect: [{ label: 'navigator', content: 'strategy = AvoidTollsRoute', language: 'text' }],
          },
          {
            title: 'Ask again',
            caption: 'Your code calls `navigate(routes)` again, with the same two candidates.',
            focus: ['code', 'nav'],
            activeEdges: ['c-nav'],
            packets: [{ path: ['code', 'nav'], label: 'navigate(routes)' }],
          },
          {
            title: 'The new strategy chooses',
            caption: 'This time the call reaches the new strategy. It drops the Expressway and asks its private `FastestRoute` helper to pick from what is left: Ring Road.',
            focus: ['nav', 'tolls'],
            activeEdges: ['nav-tolls'],
            packets: [
              { path: ['nav', 'tolls'], label: 'choose(routes)' },
              { path: ['tolls', 'nav'], label: 'Ring Road', tone: 'response', delay: 1 },
            ],
          },
          {
            title: 'The same call, a new answer',
            caption: 'Same method, same candidates, a different instruction, because the caller installed a different strategy.',
            focus: ['code', 'nav'],
            activeEdges: ['c-nav'],
            packets: [{ path: ['nav', 'code'], label: 'Take Ring Road', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Take Ring Road: 28 km, 30 min', language: 'text' }],
          },
          {
            title: 'Submit the document',
            caption: 'Your code calls `doc.submit()`. It does not say which state should come next.',
            focus: ['code', 'doc'],
            activeEdges: ['c-doc'],
            packets: [{ path: ['code', 'doc'], label: 'submit()' }],
          },
          {
            title: 'The document asks its state',
            caption: 'The document passes the request to its current state, the `DraftState` object.',
            focus: ['doc', 'draft'],
            activeEdges: ['doc-draft'],
            packets: [{ path: ['doc', 'draft'], label: 'submit()' }],
          },
          {
            title: 'The draft creates its successor',
            caption: 'The draft knows that a submitted draft goes to review, so it creates an `InReviewState` object. Your code never names this class.',
            show: ['review', 'draft-review'],
            focus: ['draft', 'review'],
            activeEdges: ['draft-review'],
            packets: [{ path: ['draft', 'review'], label: 'new InReviewState', tone: 'data' }],
          },
          {
            title: 'It hands over the next state',
            caption: 'The draft returns the new state object to the document.',
            focus: ['doc', 'draft'],
            activeEdges: ['doc-draft'],
            packets: [{ path: ['draft', 'doc'], label: 'InReviewState', tone: 'response' }],
          },
          {
            title: 'The document installs it',
            caption: 'The document stores the new state and prints the move. The next object came from the old one, not from your code.',
            hide: ['doc-draft', 'draft-review'],
            show: ['doc-review'],
            focus: ['doc', 'review'],
            activeEdges: ['doc-review'],
            nodeState: { doc: { tone: 'ok', badge: 'in review' } },
            inspect: [
              { label: 'doc', content: 'state = InReviewState', language: 'text' },
              { label: 'Console', content: 'Draft -> In review', language: 'text' },
            ],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'The navigator gains a rule: once the driver has spent ₹300 on tolls in a day, it switches to `AvoidTollsRoute` by itself. Is the design still Strategy?',
      answer: 'Yes. The context may pick and install its own strategy, as long as the strategies never decide what comes next. It turns into State when a strategy hands over its successor, say if `FastestRoute` returned the next strategy to install once the budget ran out. A strategy that uses another as a private helper, as `AvoidTollsRoute` uses `FastestRoute`, is still Strategy.',
    },
    { kind: 'heading', text: 'Decorator, Proxy, Adapter or Facade' },
    {
      kind: 'text',
      text: 'These four all stand between your code and something else. Each holds one or more objects and forwards calls to them. Two questions separate them. What interface does the wrapper show its caller? And why is it there?',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Four go-betweens',
      text: 'Extra butter, then extra cheese, go on Priya’s masala dosa. Each add-on wraps the order and adds to the bill, and she can stack as many as she likes: **Decorator**. The guard at the society gate stands in front of the same door a visitor would use anyway, and decides whether and when they get in: **Proxy**.\n\nA travel plug adapter changes the shape of the plug, so a charger you cannot change fits a socket you cannot change: **Adapter**. A travel agent gives you one counter in front of the airline, the hotel and the cab: **Facade**.',
    },
    {
      kind: 'text',
      text: '[Decorator](lesson:decorator) and [Proxy](lesson:proxy) are the hardest pair, because both keep the interface of the object they wrap. To see the difference, let’s build both around one interface: a `DataSource` that can write a string and read it back.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'DataSource.java',
      caption: 'The interface that both wrappers keep.',
      code: `public interface DataSource {
    void writeData(String data);

    String readData();
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'dataSource.ts',
          code: `interface DataSource {
  writeData(data: string): void;
  readData(): string;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The real data source stands for a file. To keep the sample runnable, it keeps the contents in a field instead of on disk. Its constructor prints a line, so you can see exactly when a file is opened.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'FileDataSource.java',
      caption: 'The real object. Simplified: the "file" lives in memory.',
      code: `public class FileDataSource implements DataSource {
    private final String filename;
    private String contents = "";

    public FileDataSource(String filename) {
        System.out.println("Opening " + filename);
        this.filename = filename;
    }

    @Override
    public void writeData(String data) {
        contents = data;
        System.out.println("Wrote \\"" + data + "\\" to " + filename);
    }

    @Override
    public String readData() {
        return contents;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'fileDataSource.ts',
          code: `class FileDataSource implements DataSource {
  private readonly filename: string;
  private contents = '';

  constructor(filename: string) {
    console.log(\`Opening \${filename}\`);
    this.filename = filename;
  }

  writeData(data: string): void {
    this.contents = data;
    console.log(\`Wrote "\${data}" to \${this.filename}\`);
  }

  readData(): string {
    return this.contents;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The decorator adds a feature: encryption. Notice two things. Its field has the interface type, `DataSource`, so it can wrap any data source, even another decorator. And it receives that object in its constructor, so the caller decides what to wrap, the way Priya decides what goes on her dosa. (The [Decorator](lesson:decorator) lesson builds that dosa in code, with `ExtraButter` and `Cheese` sharing a `DishDecorator` base class.)',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'EncryptionDecorator.java',
      caption: 'Decorator: adds behavior around any DataSource it is given.',
      code: `public class EncryptionDecorator implements DataSource {
    private final DataSource wrappee;

    public EncryptionDecorator(DataSource wrappee) {
        this.wrappee = wrappee;
    }

    @Override
    public void writeData(String data) {
        wrappee.writeData(encrypt(data));
    }

    @Override
    public String readData() {
        return decrypt(wrappee.readData());
    }

    // A toy cipher that reverses the text, so the output is easy to follow.
    // Real code would use a vetted library such as javax.crypto.
    private String encrypt(String text) {
        return new StringBuilder(text).reverse().toString();
    }

    private String decrypt(String text) {
        return new StringBuilder(text).reverse().toString();
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'encryptionDecorator.ts',
          code: `class EncryptionDecorator implements DataSource {
  private readonly wrappee: DataSource;

  constructor(wrappee: DataSource) {
    this.wrappee = wrappee;
  }

  writeData(data: string): void {
    this.wrappee.writeData(this.encrypt(data));
  }

  readData(): string {
    return this.decrypt(this.wrappee.readData());
  }

  // A toy cipher that reverses the text, so the output is easy to follow.
  // Real code would use a vetted library such as the Web Crypto API.
  private encrypt(text: string): string {
    return [...text].reverse().join('');
  }

  private decrypt(text: string): string {
    return [...text].reverse().join('');
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The proxy adds no feature. It controls access, like the guard at the gate. This one controls *when*: it opens the file only when someone first uses it. Compare its field and constructor with the decorator’s. The field has the concrete type, `FileDataSource`. The constructor takes only a file name, and the proxy creates the real object itself.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'LazyDataSourceProxy.java',
      caption: 'Proxy: same interface, but it creates and controls the real object.',
      code: `public class LazyDataSourceProxy implements DataSource {
    private final String filename;
    private FileDataSource real; // created on first use

    public LazyDataSourceProxy(String filename) {
        this.filename = filename;
    }

    @Override
    public void writeData(String data) {
        real().writeData(data);
    }

    @Override
    public String readData() {
        return real().readData();
    }

    private FileDataSource real() {
        if (real == null) {
            real = new FileDataSource(filename);
        }
        return real;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'lazyDataSourceProxy.ts',
          code: `class LazyDataSourceProxy implements DataSource {
  private readonly filename: string;
  private realSource: FileDataSource | null = null; // created on first use

  constructor(filename: string) {
    this.filename = filename;
  }

  writeData(data: string): void {
    this.real().writeData(data);
  }

  readData(): string {
    return this.real().readData();
  }

  private real(): FileDataSource {
    if (this.realSource === null) {
      this.realSource = new FileDataSource(this.filename);
    }
    return this.realSource;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'In TypeScript, a field and a method cannot share a name, so the field is called `realSource` there. The design is the same. Now both wrappers, used in exactly the same way.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Both wrappers look like a plain DataSource to the caller.',
      code: `public class Main {
    public static void main(String[] args) {
        DataSource locker = new EncryptionDecorator(new FileDataSource("locker.txt"));
        locker.writeData("4821");
        System.out.println(locker.readData());

        DataSource report = new LazyDataSourceProxy("report.txt");
        System.out.println("Proxy created");
        report.writeData("March sales");
        System.out.println(report.readData());
        // Opening locker.txt
        // Wrote "1284" to locker.txt
        // 4821
        // Proxy created
        // Opening report.txt
        // Wrote "March sales" to report.txt
        // March sales
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const locker: DataSource = new EncryptionDecorator(new FileDataSource('locker.txt'));
locker.writeData('4821');
console.log(locker.readData());

const report: DataSource = new LazyDataSourceProxy('report.txt');
console.log('Proxy created');
report.writeData('March sales');
console.log(report.readData());
// Opening locker.txt
// Wrote "1284" to locker.txt
// 4821
// Proxy created
// Opening report.txt
// Wrote "March sales" to report.txt
// March sales`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** To `main`, both objects were just a `DataSource`. The decorator turned the locker code `4821` into `1284` before the file stored it, and turned it back on the way out. The proxy printed nothing when it was created. "Opening report.txt" appears only after "Proxy created", at the first write. Here is the same run, call by call.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Decorator and Proxy at run time',
        width: 800,
        height: 420,
        nodes: [pCode, pEnc, pFile1, pProxy, pFile2],
        edges: [
          { id: 'c-enc', from: 'code', to: 'enc' },
          { id: 'enc-file1', from: 'enc', to: 'file1' },
          { id: 'c-proxy', from: 'code', to: 'proxy' },
          { id: 'proxy-file2', from: 'proxy', to: 'file2', hidden: true },
        ],
        steps: [
          {
            title: 'Two wrappers, built differently',
            caption: 'Your code built the `FileDataSource` for `locker.txt` and passed it to the decorator. It gave the proxy only a file name, so the proxy has no real object yet.',
            focus: ['code', 'enc', 'file1', 'proxy'],
            activeEdges: ['c-enc', 'enc-file1', 'c-proxy'],
            inspect: [
              { label: 'decorator', content: 'wrappee = FileDataSource("locker.txt")', language: 'text' },
              { label: 'proxy', content: 'filename = "report.txt"\nreal     = null', language: 'text' },
            ],
          },
          {
            title: 'Write through the decorator',
            caption: 'Your code calls `writeData("4821")`. It sees only a `DataSource`.',
            focus: ['code', 'enc'],
            activeEdges: ['c-enc'],
            packets: [{ path: ['code', 'enc'], label: 'writeData("4821")' }],
          },
          {
            title: 'The decorator adds its feature',
            caption: 'The decorator encrypts the text, then forwards the call to the object it wraps. The file stores only the encrypted form.',
            focus: ['enc', 'file1'],
            activeEdges: ['enc-file1'],
            packets: [{ path: ['enc', 'file1'], label: 'writeData("1284")' }],
            inspect: [{ label: 'Console', content: 'Wrote "1284" to locker.txt', language: 'text' }],
          },
          {
            title: 'Read it back',
            caption: 'Your code calls `readData()`. The decorator has nothing to add on the way in, so it forwards the call, and the file returns what it stored: "1284".',
            focus: ['code', 'enc', 'file1'],
            activeEdges: ['c-enc', 'enc-file1'],
            packets: [
              { path: ['code', 'enc', 'file1'], label: 'readData()' },
              { path: ['file1', 'enc'], label: '"1284"', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'The decorator works on the way out',
            caption: 'On the way back, the decorator reverses the text again. Your code gets the locker code it wrote and never sees the stored form.',
            focus: ['code', 'enc'],
            activeEdges: ['c-enc'],
            nodeState: { enc: { tone: 'busy', badge: 'decrypts' } },
            packets: [{ path: ['enc', 'code'], label: '"4821"', tone: 'response' }],
            inspect: [{ label: 'Console', content: '4821', language: 'text' }],
          },
          {
            title: 'Write through the proxy',
            caption: 'Your code calls `writeData("March sales")` on the proxy, in exactly the same way.',
            focus: ['code', 'proxy'],
            activeEdges: ['c-proxy'],
            packets: [{ path: ['code', 'proxy'], label: 'writeData(...)' }],
          },
          {
            title: 'The proxy creates the real object',
            caption: 'This is the first call, so the proxy creates the `FileDataSource` now. Only at this moment is the file opened.',
            show: ['file2', 'proxy-file2'],
            focus: ['proxy', 'file2'],
            activeEdges: ['proxy-file2'],
            packets: [{ path: ['proxy', 'file2'], label: 'new FileDataSource', tone: 'data' }],
            inspect: [{ label: 'Console', content: 'Opening report.txt', language: 'text' }],
          },
          {
            title: 'The proxy forwards the call',
            caption: 'The proxy passes the write on unchanged. It changed when the work happens, not what the work is.',
            focus: ['proxy', 'file2'],
            activeEdges: ['proxy-file2'],
            packets: [{ path: ['proxy', 'file2'], label: 'writeData(...)' }],
            inspect: [{ label: 'Console', content: 'Wrote "March sales" to report.txt', language: 'text' }],
          },
          {
            title: 'Later calls reuse it',
            caption: 'Your code calls `readData()`. The real object already exists, so the proxy forwards straight to it and passes back the answer.',
            focus: ['code', 'proxy', 'file2'],
            activeEdges: ['c-proxy', 'proxy-file2'],
            packets: [
              { path: ['code', 'proxy', 'file2'], label: 'readData()' },
              { path: ['file2', 'proxy', 'code'], label: '"March sales"', tone: 'response', delay: 2 },
            ],
          },
          {
            title: 'Same interface, different jobs',
            caption: 'To your code, both were just a `DataSource`. The decorator added a feature to an object you chose. The proxy managed its own real object and controlled when it was used.',
            focus: ['enc', 'proxy'],
            nodeState: {
              enc: { tone: 'ok', badge: 'adds a feature' },
              proxy: { tone: 'ok', badge: 'controls access' },
            },
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Because a decorator wraps any `DataSource`, decorators stack, like cheese on top of butter on one dosa. The [Decorator](lesson:decorator) lesson builds that very dosa: a `Cheese` around an `ExtraButter` around a `MasalaDosa`. A proxy is usually a single layer, and the [Proxy](lesson:proxy) lesson shows three kinds: one that loads an image late, one that caches, and one that checks permissions.\n\n[Adapter](lesson:adapter) and [Facade](lesson:facade) are easier to tell apart, because they change the interface. An adapter turns one object’s wrong interface into the one your code expects, like the plug adapter. A facade puts one simple interface in front of many objects, like the travel agent.',
    },
    {
      kind: 'table',
      caption: 'Four wrappers. Look at the interface first, then the reason.',
      columns: ['Pattern', 'Interface shown to the caller', 'What it wraps', 'Why it exists'],
      rows: [
        ['**Decorator**', 'The same as the wrapped object', 'One object of that interface, chosen by the caller', 'Adds behavior. Wrappers can stack, such as cheese around butter around a dosa.'],
        ['**Proxy**', 'The same as the wrapped object', 'One real object, usually created or found by the proxy', 'Controls access: load late, cache results, check permissions.'],
        ['**Adapter**', 'A different one: the interface your code expects', 'One object whose interface does not fit, such as `LegacyPayClient`', 'Lets code use a class it cannot change, such as a third-party SDK.'],
        ['**Facade**', 'A new, simpler one', 'Many objects of a subsystem: inventory, payment, delivery', 'One easy entry point, such as `OrderFacade.placeOrder`. Adds no new features.'],
      ],
    },
    {
      kind: 'text',
      text: '**Same interface: a decorator adds, a proxy guards. New interface: an adapter converts one object, a facade simplifies many.**',
    },
    {
      kind: 'think',
      question: 'Java’s `BufferedInputStream` wraps another `InputStream` and has the same methods. Is it a decorator or a proxy?',
      answer: 'A decorator. Its documentation says it "adds functionality to another input stream": buffering, plus the `mark` and `reset` methods. The caller chooses the stream to wrap and passes it to the constructor, as in `new BufferedInputStream(new FileInputStream("data.bin"))`. Other wrappers can be stacked around it. Adding a feature to an object the caller provides is the intent of Decorator.',
    },
    { kind: 'heading', text: 'Factory Method, Abstract Factory or Builder' },
    {
      kind: 'text',
      text: 'All three create objects, so the code that uses an object does not have to build it. Think of lunch. Order “today’s special” at a restaurant chain, and each branch decides the dish: dosa in Chennai, chole bhature in Delhi. Order a South Indian thali, and every bowl matches: sambar, rasam and poriyal, never a stray dal makhani. At a sandwich counter, you choose the bread, the filling and the extras one at a time, then say “that’s it”.\n\nSo count the products. One product whose class someone else picks points to Factory Method. A matching set points to Abstract Factory. One product with many optional parts points to Builder.',
    },
    {
      kind: 'table',
      caption: 'Three creational patterns, using the examples from this course.',
      columns: ['Pattern', 'Creates', 'How', 'Example in this course'],
      rows: [
        ['[Factory Method](lesson:factory-method)', 'One product, whose concrete class is hidden', 'A method decides the class. Subclasses of the creator override it.', '`OrderNotifier.createSender()`: `SmsOrderNotifier` returns an `SmsSender`, `EmailOrderNotifier` an `EmailSender`'],
        ['[Abstract Factory](lesson:abstract-factory)', 'A family of products that must match', 'One factory object with a creation method per product', '`DarkThemeFactory` makes a dark `Button` and a dark `Checkbox`'],
        ['[Builder](lesson:builder)', 'One complex object with many optional parts', 'Set the parts step by step, then `build()` checks them and returns the object', 'An `HttpRequest` with method, URL, headers, body and timeout'],
      ],
    },
    {
      kind: 'text',
      text: 'A factory also hands over the finished product from a single call, while a builder collects parts over several calls and hands it over only at `build()`. Refactoring.Guru notes that many designs start with Factory Method and grow toward Abstract Factory or Builder when they need more flexibility.\n\n**One product, a matching set, or one product built in steps.**',
    },
    { kind: 'heading', text: 'Observer or Mediator' },
    {
      kind: 'text',
      text: 'Both cut down how much objects know about each other. The shape of the conversation is what differs.\n\nIn [Observer](lesson:observer), one subject announces changes to many listeners, like a live cricket score reaching every screen that tuned in. The messages flow one way. An `Order` tells the customer app, the kitchen dashboard and the delivery tracker that its status changed, and has no idea what they do with the news.\n\nIn [Mediator](lesson:mediator), many peers talk through one hub, like a group chat. Members never message each other directly: they send to the `ChatRoom`, which decides who receives what. The web of links between peers disappears.',
    },
    {
      kind: 'text',
      text: 'The two are often combined: a mediator can subscribe to events from each peer, Observer-style, and react to them. The test is the direction. **One-to-many announcements point to Observer. Many-to-many conversation through a hub points to Mediator.**',
    },
    { kind: 'heading', text: 'Command or Strategy' },
    {
      kind: 'text',
      text: 'Both turn behavior into an object, and in Java both can be a lambda. The difference is what the object stands for.\n\nA [Command](lesson:command) is a request: one action with its arguments, ready to run later, like a kitchen order ticket that can wait in a queue or be cancelled. `InsertTextCommand` stores the note, the position and the text, so the notes app can run it, keep it in a history and undo it.\n\nA strategy is a way of doing a job the context already has. `FastestRoute` stores no request; it answers “which route?” whenever asked. **Is this object something to do, or a way to do something?**',
    },
    { kind: 'heading', text: 'Composite or Decorator' },
    {
      kind: 'text',
      text: 'Both build structures where an object holds others of the same interface, so a call passes down through layers. Count the children.\n\nA [Composite](lesson:composite) holds many children and combines their results. A `Menu` holds dishes and smaller menus, and its total price is the sum of theirs. A decorator holds exactly one object and adds behavior around it, like butter on one dosa. **Use Composite for a tree of parts and wholes. Use Decorator to add features to one object.**',
    },
    { kind: 'heading', text: 'From the problem to the pattern' },
    {
      kind: 'text',
      text: 'Start from the problem you can see in the code, never from the pattern you would like to use. This table maps common problems to the pattern to try first.',
    },
    {
      kind: 'table',
      caption: 'A starting point. Each row is a candidate to check, not a rule.',
      columns: ['The problem you have', 'Consider'],
      rows: [
        ['The caller must choose one of several algorithms, perhaps at run time', '[Strategy](lesson:strategy)'],
        ['An object behaves differently in each stage, and the stages follow each other by rules', '[State](lesson:state)'],
        ['Several steps are always the same, and a few differ by subclass', '[Template Method](lesson:template-method)'],
        ['Code must create objects without naming their concrete classes', '[Factory Method](lesson:factory-method)'],
        ['Created objects must come as a matching set', '[Abstract Factory](lesson:abstract-factory)'],
        ['A constructor has many optional parameters', '[Builder](lesson:builder)'],
        ['Optional features must be combined on one object at run time', '[Decorator](lesson:decorator)'],
        ['An object is expensive or protected, and access to it needs control', '[Proxy](lesson:proxy)'],
        ['A class you cannot change has the wrong interface', '[Adapter](lesson:adapter)'],
        ['Callers need many subsystem classes for one simple task', '[Facade](lesson:facade)'],
        ['A group and a single item must be treated the same way', '[Composite](lesson:composite)'],
        ['Many objects must react when one object changes', '[Observer](lesson:observer)'],
        ['Many objects talk to each other in a tangled web', '[Mediator](lesson:mediator)'],
        ['Actions must be queued, logged or undone', '[Command](lesson:command)'],
        ['A request should pass through a series of checks or handlers', '[Chain of Responsibility](lesson:chain-of-responsibility)'],
        ['Code is full of checks for a missing object', '[Null Object](lesson:null-object)'],
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'No pattern is also an answer',
      text: 'If one `if` statement solves the problem today, write the `if`. A pattern earns its place when it removes a real, present pain: a switch that grows with every release, or a class you cannot test. Adding one for a change that may never come is the overuse that [What Design Patterns Are](lesson:design-patterns-overview) warned about, and it breaks [YAGNI](lesson:dry-kiss-yagni). You can always refactor toward a pattern once the need is real.',
    },
    {
      kind: 'think',
      question: 'An interviewer asks you to design a payment flow, and you say “I would use Strategy, Factory, Observer and Decorator.” Why might that answer go badly?',
      answer: 'It names solutions before it names problems. A stronger answer starts from a requirement and lets the pattern follow: “We support card, UPI and wallet, and will add more, so each payment method implements one interface. That is Strategy.” Tie each pattern to a specific change it makes easy, and name its cost, such as more classes and more jumps to follow. Interviewers listen for the reasoning, not the list.',
    },
  ],
  takeaways: [
    'Look-alike patterns often share one class diagram. **Intent**, the problem each one solves, is what tells them apart.',
    '**Strategy or State:** ask who installs the next object. The caller installs a strategy; a state hands over its successor. Objects knowing each other does not decide it.',
    '**Decorator or Proxy:** both keep the interface. A decorator adds behavior to an object the caller provides and can stack. A proxy controls access to a real object it usually manages itself.',
    '**Adapter** changes an interface to the one you expect. **Facade** puts one simple interface in front of many objects.',
    'Count the products: one hidden class suggests Factory Method, a matching set suggests Abstract Factory, one object with many optional parts suggests Builder.',
    'Start from the problem in the code. If no pattern removes a real pain, use none.',
  ],
  explainIt:
    'Many patterns share a structure, so I choose by intent, not by the class diagram. Strategy and State both delegate to an interface, so I ask who installs the next object: in Strategy the caller sets the algorithm, while in State the current state hands over the next one. Decorator and Proxy both keep the wrapped object’s interface. A decorator adds behavior to an object the caller passes in and can stack, while a proxy controls access to a real object it usually creates. Adapter changes an interface, and Facade simplifies a whole subsystem. For creation, I use Factory Method for one product, Abstract Factory for a matching family, and Builder for one object with many optional parts. If a plain `if` solves the problem, I skip the pattern.',
  references: [
    {
      title: 'State',
      url: 'https://refactoring.guru/design-patterns/state',
      source: 'Refactoring.Guru',
      note: 'The State pattern, with a "Relations with Other Patterns" section that compares it with Strategy.',
    },
    {
      title: 'Decorator',
      url: 'https://refactoring.guru/design-patterns/decorator',
      source: 'Refactoring.Guru',
      note: 'How Decorator differs from Adapter, Proxy, Composite, Strategy and Chain of Responsibility.',
    },
    {
      title: 'Proxy',
      url: 'https://refactoring.guru/design-patterns/proxy',
      source: 'Refactoring.Guru',
      note: 'Proxy compared with Adapter, Facade and Decorator, and when lazy initialization helps.',
    },
    {
      title: 'Mediator',
      url: 'https://refactoring.guru/design-patterns/mediator',
      source: 'Refactoring.Guru',
      note: 'A clear comparison of Mediator with Observer and Facade.',
    },
    {
      title: 'Factory Method',
      url: 'https://refactoring.guru/design-patterns/factory-method',
      source: 'Refactoring.Guru',
      note: 'How Factory Method relates to Abstract Factory, Builder and Prototype, and how designs grow from one to another.',
    },
    {
      title: 'Class BufferedInputStream',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/BufferedInputStream.html',
      source: 'Java SE 21 API documentation (Oracle)',
      note: 'A decorator in the JDK: it wraps any InputStream and adds buffering.',
    },
  ],
});
