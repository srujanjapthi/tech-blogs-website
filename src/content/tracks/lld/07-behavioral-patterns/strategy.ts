import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the structure, built up ---------- */

const cNavigator0: DiagramNode = {
  id: 'nav0',
  label: 'Navigator',
  kind: 'class',
  x: 190,
  y: 85,
  members: ['+ choose(routes, mode: String): Optional<Route>'],
  info: '**Navigator**, first version: one `choose` method with a switch over the mode string. All three rules live inside it.',
};

const cNavigator: DiagramNode = {
  id: 'nav',
  label: 'Navigator',
  kind: 'class',
  x: 170,
  y: 85,
  hidden: true,
  members: ['- strategy: RouteStrategy', '---', '+ setStrategy(s: RouteStrategy): void', '+ navigate(candidates: List<Route>): String'],
  info: '**Navigator** is the context: the app’s route planner. It holds one `RouteStrategy`, asks it to pick a route, and turns the answer into an instruction for the driver.',
};

const cStrategy: DiagramNode = {
  id: 'strategy',
  label: 'RouteStrategy',
  kind: 'class',
  stereotype: 'interface',
  x: 590,
  y: 85,
  members: ['+ choose(candidates: List<Route>): Optional<Route>'],
  hidden: true,
  info: '**RouteStrategy** is the promise every route rule makes: one method that picks a route from the candidates, or returns an empty result if none fits.',
};

const cFastest: DiagramNode = {
  id: 'fastest',
  label: 'FastestRoute',
  kind: 'class',
  x: 390,
  y: 320,
  members: [],
  hidden: true,
  info: '**FastestRoute** is Ravi’s rule: the fewest minutes, toll roads included.',
};

const cShortest: DiagramNode = {
  id: 'shortest',
  label: 'ShortestRoute',
  kind: 'class',
  x: 525,
  y: 320,
  members: [],
  hidden: true,
  info: '**ShortestRoute** is his father’s rule: the fewest kilometers, however long it takes.',
};

const cAvoidTolls: DiagramNode = {
  id: 'tolls',
  label: 'AvoidTollsRoute',
  kind: 'class',
  x: 690,
  y: 320,
  members: ['- fastest: RouteStrategy'],
  hidden: true,
  info: '**AvoidTollsRoute** is his mother’s rule: skip every toll road, then hand the rest to the `FastestRoute` it keeps in its `fastest` field.',
};

const cMain: DiagramNode = {
  id: 'main',
  label: 'Main',
  kind: 'class',
  x: 150,
  y: 320,
  members: ['+ static main(args: String[]): void'],
  hidden: true,
  info: '**Main** is the client. In the real app this is the settings screen: the code that decides which rule the navigator should use.',
};

/* ---------- Diagram 2: swapping the strategy at run time ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 80,
  y: 200,
  w: 130,
  info: 'The code behind the settings screen. It decides which strategy the navigator uses, and when to change it.',
};

const rNav: DiagramNode = {
  id: 'nav',
  label: 'navigator: Navigator',
  kind: 'object',
  x: 335,
  y: 200,
  w: 205,
  info: 'The route planner in Ravi’s app. Its `strategy` field holds whichever strategy object it was last given.',
};

const rFastest: DiagramNode = {
  id: 'fastest',
  label: ': FastestRoute',
  kind: 'object',
  x: 635,
  y: 95,
  w: 165,
  info: 'An unnamed `FastestRoute` object. UML writes an object without a variable name as `: ClassName`.',
};

const rTolls: DiagramNode = {
  id: 'tolls',
  label: ': AvoidTollsRoute',
  kind: 'object',
  x: 635,
  y: 305,
  w: 185,
  info: 'An `AvoidTollsRoute` object. Your code creates it when Ravi changes the setting, and hands it to the navigator.',
};

const ROUTES_TABLE = 'Expressway    32 km  25 min  toll\nRing Road     28 km  30 min\nLake Road     26 km  33 min\nMarket Road   21 km  40 min';

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is 6:15 on a Sunday morning. Ravi is driving his parents to the airport, and the maps app finds four ways to get there.\n\nRavi wants the fastest: the Expressway, 25 minutes, with a toll. His father wants the shortest, because petrol is not cheap. His mother says, “Why pay ₹120 at the toll plaza? Take a free road.” Same car, same airport, three ideas of the best route.\n\nThe app has a setting for each: Fastest, Shortest and Avoid tolls. Each is a different **algorithm**: a different set of steps for choosing a route. This lesson is about where those algorithms should live.',
    },
    { kind: 'heading', text: 'The first version: one method that knows every rule' },
    {
      kind: 'text',
      text: 'First, the data. Each route is a small object: a name, a distance, a time and whether it has a toll. Here the routes are given. A real navigator first searches the road network for them, with algorithms such as Dijkstra’s.',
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
      text: 'Every field is `final` (`readonly` in TypeScript) and there are no setters, so the rules can read a route but never change it.\n\nNow the first idea most of us have: put all three rules in `Navigator`, picked by a mode string. It returns an `Optional<Route>`: a Java type that either holds a route or is empty, so the caller must handle “no route found”. TypeScript writes this as `Route | null`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Navigator.java',
      caption: 'The problem: every rule inside one method.',
      code: `import java.util.List;
import java.util.Optional;

public class Navigator {
    public Optional<Route> choose(List<Route> candidates, String mode) {
        Route best = null;
        switch (mode) {
            case "FASTEST" -> {
                for (Route route : candidates) {
                    if (best == null || route.getMinutes() < best.getMinutes()) {
                        best = route;
                    }
                }
            }
            case "SHORTEST" -> {
                for (Route route : candidates) {
                    if (best == null || route.getDistanceKm() < best.getDistanceKm()) {
                        best = route;
                    }
                }
            }
            case "AVOID_TOLLS" -> {
                for (Route route : candidates) {
                    if (!route.isTollRoad() && (best == null || route.getMinutes() < best.getMinutes())) {
                        best = route;
                    }
                }
            }
            default -> throw new IllegalArgumentException("Unknown mode: " + mode);
        }
        return Optional.ofNullable(best);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'navigator.ts',
          code: `class Navigator {
  choose(candidates: Route[], mode: string): Route | null {
    let best: Route | null = null;
    switch (mode) {
      case 'FASTEST':
        for (const route of candidates) {
          if (best === null || route.getMinutes() < best.getMinutes()) {
            best = route;
          }
        }
        break;
      case 'SHORTEST':
        for (const route of candidates) {
          if (best === null || route.getDistanceKm() < best.getDistanceKm()) {
            best = route;
          }
        }
        break;
      case 'AVOID_TOLLS':
        for (const route of candidates) {
          if (!route.isTollRoad() && (best === null || route.getMinutes() < best.getMinutes())) {
            best = route;
          }
        }
        break;
      default:
        throw new RangeError(\`Unknown mode: \${mode}\`);
    }
    return best;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each case is one family member’s rule. If no route passes, `best` stays `null`, and `Optional.ofNullable` turns that into an empty result. On day one, this works. Then the requests arrive.',
    },
    {
      kind: 'list',
      items: [
        '**Every new rule edits `Navigator`.** Scenic routes for weekend drives, routes for trucks, routes that avoid narrow lanes: each one opens this class again and risks breaking the cases that already work.',
        '**The class keeps growing.** Real routing rules are hundreds of lines each, not five. They would all sit in one file, with several developers changing it at once.',
        '**Testing is all or nothing.** You cannot test the toll rule on its own, only through `Navigator` with the right magic string.',
        '**Typos fail late.** `"FASTSET"` compiles fine and fails only when a driver taps the button.',
      ],
    },
    {
      kind: 'text',
      text: 'Four problems, one root: the navigator knows *how* every route is chosen. **It should only know whom to ask.**',
    },
    { kind: 'heading', text: 'Give each rule its own class' },
    {
      kind: 'text',
      text: 'What if each rule lived in its own class, and all of those classes had the same method, `choose`? The navigator would keep one of them in a field and simply call `choose`. To change the behavior, you hand it a different object. Its own code never changes.\n\nThis idea has a name: the **Strategy** pattern. Refactoring.Guru defines it this way: "Strategy is a behavioral design pattern that lets you define a family of algorithms, put each of them into a separate class, and make their objects interchangeable."',
    },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'The modes on your phone camera',
      text: 'Open the camera on your phone and swipe between Photo, Portrait and Night. The shutter button is the same in every mode. What changes is how the phone makes the picture: Portrait blurs the background, and Night collects light for longer to brighten a dark scene.\n\nYou pick the mode, and you can pick another for the next photo. The button does not care which mode is on, and when an update adds a new mode, the button does not change.',
    },
    {
      kind: 'table',
      caption: 'Every part of the camera has a partner in the design.',
      columns: ['On the camera', 'In the pattern', 'In the maps app'],
      rows: [
        ['The shutter button', 'The **context**', '`Navigator`'],
        ['“A mode makes the photo”', 'The **strategy** interface', '`RouteStrategy`'],
        ['Photo, Portrait, Night', '**Concrete strategies**', '`FastestRoute`, `ShortestRoute`, `AvoidTollsRoute`'],
        ['You, swiping to a mode', 'The **client**, picking a strategy', 'The settings screen, calling `setStrategy`'],
        ['A new mode after an update', 'A new strategy; the context unchanged', 'A new `ScenicRoute` class'],
      ],
    },
    {
      kind: 'text',
      text: '**The shutter button never learns how Night mode works. It just fires, and whatever mode is on does the rest.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Strategy', meaning: 'The interface that every version of the algorithm implements. Here, `RouteStrategy`.' },
        { term: 'Concrete strategy', meaning: 'One version of the algorithm in its own class, such as `FastestRoute`.' },
        { term: 'Context', meaning: 'The object that holds a strategy and passes work to it, without knowing which one it has. Here, `Navigator`.' },
        { term: 'Client', meaning: 'The code that creates a concrete strategy and gives it to the context.' },
      ],
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'Here is the shape of the design. The three rule boxes show only their names; each has the `choose` method from the interface.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Navigator holds a RouteStrategy and never names a concrete one',
        width: 800,
        height: 400,
        nodes: [cNavigator0, cNavigator, cStrategy, cFastest, cShortest, cAvoidTolls, cMain],
        edges: [
          { id: 'nav-strategy', from: 'nav', to: 'strategy', relation: 'association', toLabel: '1', hidden: true },
          { id: 'fastest-strategy', from: 'fastest', to: 'strategy', relation: 'implements', hidden: true },
          { id: 'shortest-strategy', from: 'shortest', to: 'strategy', relation: 'implements', hidden: true },
          { id: 'tolls-strategy', from: 'tolls', to: 'strategy', relation: 'implements', hidden: true },
          { id: 'tolls-fastest', from: 'tolls', to: 'strategy', relation: 'association', label: 'fastest', toLabel: '1', curve: 60, hidden: true },
          { id: 'main-nav', from: 'main', to: 'nav', relation: 'dependency', hidden: true },
          { id: 'main-fastest', from: 'main', to: 'fastest', relation: 'dependency', hidden: true },
        ],
        steps: [
          {
            title: 'Before: one class knows every rule',
            caption: 'The first `Navigator` has a single `choose` method with a switch over the mode string. All three rules live inside it, so every new rule means opening this class again.',
            focus: ['nav0'],
            nodeState: { nav0: { tone: 'warn', badge: '3 rules inside', note: 'switch: FASTEST, SHORTEST, AVOID_TOLLS' } },
          },
          {
            title: 'The context',
            caption: 'After the change, `Navigator` is only the route planner. It has one private field, typed with an interface, `RouteStrategy`, and a public `setStrategy` to replace it. `navigate` asks the strategy for a route and turns it into an instruction.',
            hide: ['nav0'],
            show: ['nav'],
            focus: ['nav'],
          },
          {
            title: 'The strategy interface',
            caption: '`RouteStrategy` is the promise every route rule makes. Given the candidate routes, `choose` returns the one it prefers, or an empty `Optional` if none fits.',
            show: ['strategy'],
            focus: ['strategy'],
          },
          {
            title: 'The context holds one strategy',
            caption: 'The plain arrow is an association: `Navigator` keeps a strategy in a field. The `1` means exactly one at any moment, the way a camera has one mode switched on.',
            show: ['nav-strategy'],
            focus: ['nav', 'strategy'],
            activeEdges: ['nav-strategy'],
          },
          {
            title: 'Ravi’s rule',
            caption: '`FastestRoute` implements the interface. It holds the “fewest minutes” loop that used to be one case of the switch.',
            show: ['fastest', 'fastest-strategy'],
            focus: ['fastest', 'strategy'],
            activeEdges: ['fastest-strategy'],
          },
          {
            title: 'His father’s rule',
            caption: '`ShortestRoute` is a second implementation, with its own loop over kilometers. It knows nothing about `FastestRoute`.',
            show: ['shortest', 'shortest-strategy'],
            focus: ['shortest', 'strategy'],
            activeEdges: ['shortest-strategy'],
          },
          {
            title: 'His mother’s rule',
            caption: '`AvoidTollsRoute` is a third. It also keeps a `FastestRoute` in its `fastest` field, typed as `RouteStrategy`, so it can reuse that rule after dropping toll roads. Each rule now lives in a class of its own, so it can be read, changed and tested on its own.',
            show: ['tolls', 'tolls-strategy', 'tolls-fastest'],
            focus: ['tolls', 'strategy'],
            activeEdges: ['tolls-strategy', 'tolls-fastest'],
          },
          {
            title: 'The client chooses',
            caption: '`Main` stands in for the settings screen. It creates a `FastestRoute` and hands it to a `Navigator`. Dashed arrows are dependencies: `Main` uses both classes. The choice is made here, outside the navigator.',
            show: ['main', 'main-nav', 'main-fastest'],
            focus: ['main', 'nav', 'fastest'],
            activeEdges: ['main-nav', 'main-fastest'],
          },
          {
            title: 'The line that is not there',
            caption: 'No line joins `Navigator` to any concrete rule. A scenic route for weekend drives is one new class that implements `RouteStrategy`. `Navigator` does not change.',
            focus: ['nav', 'strategy', 'fastest', 'shortest', 'tolls'],
            activeEdges: ['nav-strategy', 'fastest-strategy', 'shortest-strategy', 'tolls-strategy'],
            inspect: [
              {
                label: 'Adding scenic routes',
                content: 'new:        ScenicRoute implements RouteStrategy\nchanged:    nothing else\nNavigator:  untouched',
                language: 'text',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: 'Nothing points from the navigator down to a rule. **The navigator knows that it has a rule, never which one.**',
    },
    { kind: 'heading', text: 'Building it, one piece at a time' },
    {
      kind: 'text',
      text: 'We start with the promise, because everything else depends on it. Ignore the `@FunctionalInterface` line for now. It becomes useful later in the lesson.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RouteStrategy.java',
      caption: 'The strategy: one way of choosing a route.',
      code: `import java.util.List;
import java.util.Optional;

@FunctionalInterface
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
      text: 'One method, and not a word about minutes or tolls. Now each rule becomes the matching case from the old switch, in a class of its own. Ravi’s rule keeps the route with the fewest minutes.',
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
      text: 'His father’s rule has the same shape, comparing kilometers instead.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ShortestRoute.java',
      caption: 'Fewest kilometers, however long it takes.',
      code: `import java.util.List;
import java.util.Optional;

public class ShortestRoute implements RouteStrategy {
    @Override
    public Optional<Route> choose(List<Route> candidates) {
        Route best = null;
        for (Route route : candidates) {
            if (best == null || route.getDistanceKm() < best.getDistanceKm()) {
                best = route;
            }
        }
        return Optional.ofNullable(best);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'shortestRoute.ts',
          code: `class ShortestRoute implements RouteStrategy {
  choose(candidates: Route[]): Route | null {
    let best: Route | null = null;
    for (const route of candidates) {
      if (best === null || route.getDistanceKm() < best.getDistanceKm()) {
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
      text: 'His mother’s rule shows that strategies can build on each other. Look closely: it never compares minutes itself.',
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
      text: 'It removes the toll roads, then hands the rest to a `FastestRoute` it keeps in a field. If every road has a toll, it passes on an empty list and gets an empty result.\n\nNow the context. It refuses a missing strategy: `Objects.requireNonNull` throws at once if given `null`. TypeScript’s type checker already rejects a missing strategy, so its version has no such check.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Navigator.java',
      caption: 'The context: holds one strategy and can be given another.',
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
      text: 'Notice what `navigate` does *not* contain: any idea of how a route is chosen. It does only the part that never varies, turning the route into an instruction.\n\nNow the trip: one navigator, the four routes, and each family rule in turn. The last call offers only the Expressway, as if every free road were closed.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'One navigator, three behaviors, chosen by the caller.',
      code: `import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Route> routes = List.of(
                new Route("Expressway", 32, 25, true),
                new Route("Ring Road", 28, 30, false),
                new Route("Lake Road", 26, 33, false),
                new Route("Market Road", 21, 40, false));

        Navigator navigator = new Navigator(new FastestRoute());
        System.out.println(navigator.navigate(routes));

        navigator.setStrategy(new ShortestRoute());
        System.out.println(navigator.navigate(routes));

        navigator.setStrategy(new AvoidTollsRoute());
        System.out.println(navigator.navigate(routes));
        System.out.println(navigator.navigate(List.of(routes.get(0))));
        // Take Expressway: 32 km, 25 min
        // Take Market Road: 21 km, 40 min
        // Take Ring Road: 28 km, 30 min
        // No route matches
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const routes: Route[] = [
  new Route('Expressway', 32, 25, true),
  new Route('Ring Road', 28, 30, false),
  new Route('Lake Road', 26, 33, false),
  new Route('Market Road', 21, 40, false),
];

const navigator = new Navigator(new FastestRoute());
console.log(navigator.navigate(routes));

navigator.setStrategy(new ShortestRoute());
console.log(navigator.navigate(routes));

navigator.setStrategy(new AvoidTollsRoute());
console.log(navigator.navigate(routes));
console.log(navigator.navigate([routes[0]!]));
// Take Expressway: 32 km, 25 min
// Take Market Road: 21 km, 40 min
// Take Ring Road: 28 km, 30 min
// No route matches`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Ravi’s rule picked the Expressway: 25 minutes beats everything. His father’s picked Market Road, only 21 km but the slowest. His mother’s dropped the Expressway and picked Ring Road, the fastest free road. With only a toll road on offer, her rule found nothing, and `navigate` said so instead of crashing. The call `navigator.navigate(routes)` never changed. Only the object in the field did.',
    },
    { kind: 'heading', text: 'Swapping at run time' },
    {
      kind: 'text',
      text: 'Here are the first, third and last calls of the trip, one hop at a time.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'The same navigate call, two strategies',
        width: 800,
        height: 390,
        nodes: [rCode, rNav, rFastest, rTolls],
        edges: [
          { id: 'code-nav', from: 'code', to: 'nav' },
          { id: 'nav-fastest', from: 'nav', to: 'fastest' },
          { id: 'nav-tolls', from: 'nav', to: 'tolls' },
        ],
        steps: [
          {
            title: 'The navigator holds FastestRoute',
            caption: 'Ravi starts with the Fastest setting, so your code created the navigator with a `FastestRoute`. The `AvoidTollsRoute` it switches to later is shown too. The four candidates are the ones from the trip.',
            focus: ['nav', 'fastest'],
            activeEdges: ['nav-fastest'],
            inspect: [
              { label: 'navigator', content: 'strategy = FastestRoute', language: 'text' },
              { label: 'routes', content: ROUTES_TABLE, language: 'text' },
            ],
          },
          {
            title: 'Ask for directions',
            caption: 'Your code calls `navigate(routes)`.',
            focus: ['code', 'nav'],
            activeEdges: ['code-nav'],
            packets: [{ path: ['code', 'nav'], label: 'navigate(routes)' }],
          },
          {
            title: 'The navigator delegates',
            caption: 'The navigator calls `choose` on whatever is in its `strategy` field. It neither knows nor checks which class that is.',
            focus: ['nav', 'fastest'],
            activeEdges: ['nav-fastest'],
            packets: [{ path: ['nav', 'fastest'], label: 'choose(routes)' }],
          },
          {
            title: 'Fewest minutes wins',
            caption: '`FastestRoute` compares minutes. The Expressway takes 25, less than any other route.',
            focus: ['fastest'],
            nodeState: { fastest: { tone: 'busy', badge: 'comparing' } },
            inspect: [{ label: 'FastestRoute', content: 'Expressway    25 min   <- best\nRing Road     30 min\nLake Road     33 min\nMarket Road   40 min', language: 'text' }],
          },
          {
            title: 'The strategy answers',
            caption: 'It returns an `Optional` holding the Expressway.',
            focus: ['nav', 'fastest'],
            activeEdges: ['nav-fastest'],
            packets: [{ path: ['fastest', 'nav'], label: 'Expressway', tone: 'response' }],
          },
          {
            title: 'The navigator answers',
            caption: 'The navigator turns the route into an instruction and returns it.',
            focus: ['code', 'nav'],
            activeEdges: ['code-nav'],
            packets: [{ path: ['nav', 'code'], label: 'Take Expressway', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Take Expressway: 32 km, 25 min', language: 'text' }],
          },
          {
            title: 'Swap the strategy',
            caption: 'Before Ravi leaves the gate, his mother wins the argument. He switches the setting to Avoid tolls, and your code calls `setStrategy` with the `AvoidTollsRoute` object. Only the field changes.',
            focus: ['code', 'nav'],
            activeEdges: ['code-nav'],
            packets: [{ path: ['code', 'nav'], label: 'setStrategy(avoid)' }],
            inspect: [{ label: 'navigator', content: 'strategy = AvoidTollsRoute', language: 'text' }],
          },
          {
            title: 'Ask again',
            caption: 'Your code makes exactly the same call as before: `navigate(routes)`, with the same routes.',
            focus: ['code', 'nav'],
            activeEdges: ['code-nav'],
            packets: [{ path: ['code', 'nav'], label: 'navigate(routes)' }],
          },
          {
            title: 'The same line, a different object',
            caption: 'The navigator runs the same line, `strategy.choose(candidates)`. This time the field holds an `AvoidTollsRoute`, so its code runs.',
            focus: ['nav', 'tolls'],
            activeEdges: ['nav-tolls'],
            packets: [{ path: ['nav', 'tolls'], label: 'choose(routes)' }],
          },
          {
            title: 'Toll roads are dropped',
            caption: '`AvoidTollsRoute` removes the Expressway, then asks its own `FastestRoute` to pick from the rest. Ring Road wins with 30 minutes.',
            focus: ['tolls'],
            nodeState: { tolls: { tone: 'busy', badge: 'filtering' } },
            inspect: [{ label: 'AvoidTollsRoute', content: 'Expressway    toll road, dropped\nRing Road     30 min   <- best\nLake Road     33 min\nMarket Road   40 min', language: 'text' }],
          },
          {
            title: 'A different answer',
            caption: 'The strategy returns Ring Road to the navigator.',
            focus: ['nav', 'tolls'],
            activeEdges: ['nav-tolls'],
            packets: [{ path: ['tolls', 'nav'], label: 'Ring Road', tone: 'response' }],
          },
          {
            title: 'Same call, new behavior',
            caption: 'The navigator returns the new instruction. Its own code did not change between the two calls. Only the object in its field did.',
            focus: ['code', 'nav'],
            activeEdges: ['code-nav'],
            packets: [{ path: ['nav', 'code'], label: 'Take Ring Road', tone: 'response' }],
            inspect: [{ label: 'Console', content: 'Take Expressway: 32 km, 25 min\nTake Ring Road: 28 km, 30 min', language: 'text' }],
          },
          {
            title: 'Only a toll road on offer',
            caption: 'For the last call, every free road is closed. Your code offers only the Expressway, and the navigator hands it to the strategy exactly as before.',
            focus: ['code', 'nav', 'tolls'],
            activeEdges: ['code-nav', 'nav-tolls'],
            packets: [
              { path: ['code', 'nav'], label: 'navigate(…)' },
              { path: ['nav', 'tolls'], label: 'choose(…)', delay: 1 },
            ],
            inspect: [{ label: 'routes', content: 'Expressway    32 km  25 min  toll', language: 'text' }],
          },
          {
            title: 'No route matches',
            caption: '`AvoidTollsRoute` drops the Expressway, and its `FastestRoute` gets an empty list, so it returns an empty `Optional`. The navigator checks for that and says so instead of crashing. The strategy picks; the navigator decides what the driver sees.',
            focus: ['code', 'nav', 'tolls'],
            activeEdges: ['nav-tolls', 'code-nav'],
            nodeState: { tolls: { tone: 'warn', badge: 'nothing left' } },
            packets: [
              { path: ['tolls', 'nav'], label: 'empty', tone: 'response' },
              { path: ['nav', 'code'], label: 'No route matches', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'Console', content: 'Take Expressway: 32 km, 25 min\nTake Ring Road: 28 km, 30 min\nNo route matches', language: 'text' }],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Same call, different object, different answer. That is the whole trick of Strategy.**',
    },
    { kind: 'heading', text: 'Strategies as lambdas and functions' },
    {
      kind: 'text',
      text: '`FastestRoute` is a whole class whose only job is to hold one method. Java offers a shorter way to write such an object.\n\nA **functional interface** is an interface with exactly one abstract method. `RouteStrategy` is one: its only method is `choose`. The `@FunctionalInterface` annotation asks the compiler to check that it stays that way.\n\nA **lambda expression** is a function written inline, without a class. `candidates -> ...` takes one parameter, `candidates`, and returns the value of the expression after the arrow. Java accepts a lambda wherever a functional interface is expected, and treats it as an object that implements the interface.',
    },
    {
      kind: 'text',
      text: 'The next block also uses three tools from the standard library. `stream()` goes through a list’s items one at a time. `filter` keeps the items that pass a test. `min` returns the smallest item according to a comparator, as an `Optional`: exactly what `choose` must return.\n\n`Comparator.comparingInt(Route::getMinutes)` builds a comparator that compares routes by their minutes. `Route::getMinutes` is a **method reference**: a short way to write `route -> route.getMinutes()`.\n\nRavi’s father, it turns out, really wants the shortest route that takes under 35 minutes, because of the flight. That new rule needs no new class.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Two strategies, no new classes.',
      code: `import java.util.Comparator;
import java.util.List;

List<Route> routes = List.of(
        new Route("Expressway", 32, 25, true),
        new Route("Ring Road", 28, 30, false),
        new Route("Lake Road", 26, 33, false),
        new Route("Market Road", 21, 40, false));

RouteStrategy fastest = candidates -> candidates.stream()
        .min(Comparator.comparingInt(Route::getMinutes));

RouteStrategy shortestUnder35 = candidates -> candidates.stream()
        .filter(route -> route.getMinutes() < 35)
        .min(Comparator.comparingInt(Route::getDistanceKm));

Navigator navigator = new Navigator(fastest);
System.out.println(navigator.navigate(routes));

navigator.setStrategy(shortestUnder35);
System.out.println(navigator.navigate(routes));
// Take Expressway: 32 km, 25 min
// Take Lake Road: 26 km, 33 min`,
      alternatives: [
        {
          language: 'ts',
          code: `const routes: Route[] = [
  new Route('Expressway', 32, 25, true),
  new Route('Ring Road', 28, 30, false),
  new Route('Lake Road', 26, 33, false),
  new Route('Market Road', 21, 40, false),
];

const fastest: RouteStrategy = {
  choose: (candidates) => [...candidates].sort((a, b) => a.getMinutes() - b.getMinutes())[0] ?? null,
};

const shortestUnder35: RouteStrategy = {
  choose: (candidates) =>
    candidates
      .filter((route) => route.getMinutes() < 35)
      .sort((a, b) => a.getDistanceKm() - b.getDistanceKm())[0] ?? null,
};

const navigator = new Navigator(fastest);
console.log(navigator.navigate(routes));

navigator.setStrategy(shortestUnder35);
console.log(navigator.navigate(routes));
// Take Expressway: 32 km, 25 min
// Take Lake Road: 26 km, 33 min`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The first lambda did the whole job of `FastestRoute`. The second dropped Market Road (40 minutes), and of the three routes left, Lake Road is the shortest.\n\nIn TypeScript, functions are values, and an arrow function such as `(candidates) => ...` is the same idea as a Java lambda. Because TypeScript checks shapes, any object with a matching `choose` method is a `RouteStrategy`, so an object literal works. Many TypeScript codebases go one step further and type the strategy as a plain function, `(candidates: Route[]) => Route | null`, passing functions around directly.',
    },
    {
      kind: 'table',
      caption: 'Which form to use.',
      columns: ['Write a class when', 'Write a lambda or function when'],
      rows: [
        ['The strategy has its own fields or settings, such as a toll budget in rupees.', 'It is a single expression with no state.'],
        ['It is long enough to deserve its own file and tests.', 'It is used in one place and reads clearly inline.'],
        ['It needs a name that appears in logs, settings or UML.', 'The name of the variable says enough.'],
      ],
    },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Strategy in the JDK and in JavaScript',
      text: 'Sorting is the classic example. Java’s `Comparator` documentation says "Comparators can be passed to a sort method (such as Collections.sort or Arrays.sort) to allow precise control over the sort order." The sort algorithm stays the same; the comparator decides what “smaller” means. `Comparator` is also marked as a functional interface, so a lambda or method reference can be one. JavaScript’s `Array.prototype.sort` works the same way: it takes a compare function that returns a negative number when `a` should come before `b`.\n\nThe JDK’s thread pool class, `ThreadPoolExecutor`, uses a strategy too. A thread pool is a group of worker threads that are reused for many tasks, covered in [Concurrency Patterns](lesson:concurrency-patterns). When it cannot accept a task, it asks a `RejectedExecutionHandler` what to do. The JDK ships four: `AbortPolicy`, `CallerRunsPolicy`, `DiscardOldestPolicy` and `DiscardPolicy`.',
    },
    {
      kind: 'text',
      text: 'Here is a comparator sorting the four routes by distance.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'A comparator is a sorting strategy.',
      code: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

List<Route> routes = new ArrayList<>(List.of(
        new Route("Expressway", 32, 25, true),
        new Route("Ring Road", 28, 30, false),
        new Route("Lake Road", 26, 33, false),
        new Route("Market Road", 21, 40, false)));

routes.sort(Comparator.comparingInt(Route::getDistanceKm));
for (Route route : routes) {
    System.out.println(route.getName() + " " + route.getDistanceKm() + " km");
}
// Market Road 21 km
// Lake Road 26 km
// Ring Road 28 km
// Expressway 32 km`,
      alternatives: [
        {
          language: 'ts',
          code: `const routes: Route[] = [
  new Route('Expressway', 32, 25, true),
  new Route('Ring Road', 28, 30, false),
  new Route('Lake Road', 26, 33, false),
  new Route('Market Road', 21, 40, false),
];

routes.sort((a, b) => a.getDistanceKm() - b.getDistanceKm());
for (const route of routes) {
  console.log(\`\${route.getName()} \${route.getDistanceKm()} km\`);
}
// Market Road 21 km
// Lake Road 26 km
// Ring Road 28 km
// Expressway 32 km`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** `List.sort` did the sorting. The comparator only answered, again and again, which of two routes is shorter. Pass `Comparator.comparingInt(Route::getMinutes)` instead, and the same `sort` orders them by time.',
    },
    {
      kind: 'think',
      question: 'The app has a settings screen where the driver picks “fastest”, “shortest” or “avoid tolls”. Some code has to turn that setting into a strategy object. Should that code live in `Navigator`?',
      answer: 'No. If `Navigator` turned the setting into a strategy, it would need a switch over all strategies, and the problem from the start of the lesson would return. Keep the choice at the edge of the program, close to the settings screen. A simple way is a map from setting names to strategy objects, built once at startup: `"FASTEST"` to a `FastestRoute`, and so on. The settings code looks up the driver’s choice and calls `navigator.setStrategy(...)`. Adding a strategy then means one new class and one new map entry, and `Navigator` stays untouched.',
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'list',
      items: [
        '**Use it when one task has several interchangeable algorithms**, and the choice depends on the user, the configuration or the data: routing, pricing, sorting, compression, retry policies.',
        '**Use it to replace a switch that picks an algorithm.** Each case becomes a class, and the switch disappears from the code that uses them, as in [Polymorphism](lesson:polymorphism).',
        '**Use it to test algorithms on their own.** Each strategy can be checked with a few routes and no navigator.',
        '**Do not use it for two simple variants that never change.** An `if` is clearer than an interface and two classes.',
        '**Know the costs.** The caller must understand the strategies to pick one. And every strategy must fit one method signature, so a strategy that needs extra data forces a change to the interface or a constructor argument.',
      ],
    },
    {
      kind: 'text',
      text: '**Reach for Strategy when the question is “which way should we do this?” and the answer keeps changing.**',
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '[State](lesson:state) has the same class diagram. The difference is who switches. In Strategy, the caller chooses, the way you pick a camera mode, and a strategy never replaces itself with another. In State, the state objects decide what comes next, as things happen. [Choosing the Right Pattern](lesson:choosing-the-right-pattern) compares the two side by side.',
        '[Template Method](lesson:template-method) also varies part of an algorithm, but through inheritance: a subclass fills in steps, fixed when the object is created. Strategy uses composition and can change at run time.',
        '[Bridge](lesson:bridge) looks similar too, but it splits a whole class tree in two. Strategy swaps one algorithm inside one object.',
        '[Command](lesson:command) also turns behavior into an object, but a command is a request to run later, queue or undo. A strategy is a way of doing a job the context already has.',
        'Strategy is [composition over inheritance](lesson:composition-over-inheritance) in action, and it is one of the most common ways to satisfy the [open/closed principle](lesson:open-closed).',
      ],
    },
  ],
  takeaways: [
    '**Strategy** puts each version of an algorithm in its own class behind one interface, so the versions are interchangeable.',
    'The **context** holds a strategy through the interface and delegates to it. It never names a concrete strategy, so new ones need no change to it.',
    'The client chooses the strategy and can swap it at run time with a setter. Same call, different object, different answer.',
    'In Java, a strategy interface with one method is a functional interface, so a lambda can be a strategy. In TypeScript, a function or an object literal can.',
    '`Comparator` with `List.sort`, and the compare function of JavaScript’s `sort`, are strategies you already use.',
    'Do not add the pattern for two simple variants that never change.',
  ],
  explainIt:
    'Strategy is for a task that has several interchangeable algorithms, like a maps app that can plan the fastest route, the shortest, or one with no tolls. I put each rule in its own class behind one interface, a `RouteStrategy` with `choose(candidates)`, implemented by `FastestRoute`, `ShortestRoute` and `AvoidTollsRoute`. The context, a `Navigator`, holds a `RouteStrategy` and delegates to it, so it never contains a switch over modes. The client, such as the settings screen, picks the strategy and can swap it at run time with `setStrategy`. Adding a rule means one new class, and each one can be tested on its own. In Java a one-method strategy interface is a functional interface, so small strategies can be lambdas, which is exactly how `Comparator` works with `List.sort`.',
  references: [
    {
      title: 'Strategy',
      url: 'https://refactoring.guru/design-patterns/strategy',
      source: 'Refactoring.Guru',
      note: 'The pattern with a navigation app example, its structure, and how it differs from State, Command and Template Method.',
    },
    {
      title: 'Interface Comparator<T> (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html',
      source: 'Oracle JDK 21 API documentation',
      note: 'The JDK’s best-known strategy interface, with comparing, thenComparing and reversed for building comparators.',
    },
    {
      title: 'Array.prototype.sort()',
      url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort',
      source: 'MDN Web Docs',
      note: 'How a compare function controls the order of a JavaScript sort, and why the default order surprises people.',
    },
    {
      title: 'Interface RejectedExecutionHandler (Java SE 21)',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/RejectedExecutionHandler.html',
      source: 'Oracle JDK 21 API documentation',
      note: 'A strategy interface for thread pools, with the four policies the JDK provides.',
    },
  ],
});
