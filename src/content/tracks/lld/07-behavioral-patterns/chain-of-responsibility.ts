import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the structure, built up ---------- */

const HANDLE = '+ handle(req: Request): Response';

const cHandler: DiagramNode = {
  id: 'handler',
  label: 'Handler',
  kind: 'class',
  stereotype: 'interface',
  x: 400,
  y: 62,
  members: [HANDLE],
  info: '**Handler**: the one contract every link in the chain keeps. It takes a request and returns a response, like everyone on a helpline taking the same call.',
};

const cController: DiagramNode = {
  id: 'ctrl',
  label: 'OrderController',
  kind: 'class',
  x: 630,
  y: 240,
  hidden: true,
  members: ['- nextOrderId: int', '---', HANDLE],
  info: '**OrderController**: the last link, like the supervisor who always gives an answer. It does the real work, creating the order, and never passes the request on.',
};

const cBase: DiagramNode = {
  id: 'base',
  label: 'BaseHandler',
  kind: 'class',
  stereotype: 'abstract',
  x: 230,
  y: 240,
  hidden: true,
  members: ['- next: Handler', '---', '# forward(req: Request): Response'],
  info: '**BaseHandler** (abstract): holds the reference to the next handler and offers `forward`, the “let me transfer you” step, so each check does not repeat that code. The `#` means protected: `forward` is meant for subclasses, not for outside callers.',
};

const cAuth: DiagramNode = {
  id: 'auth',
  label: 'AuthHandler',
  kind: 'class',
  x: 135,
  y: 430,
  hidden: true,
  members: ['- validTokens: Set<String>', '---', HANDLE],
  info: '**AuthHandler**: rejects a request with no token or an unknown one (401). Otherwise it passes the request on.',
};

const cRate: DiagramNode = {
  id: 'rate',
  label: 'RateLimitHandler',
  kind: 'class',
  x: 400,
  y: 430,
  hidden: true,
  members: ['- maxRequests: int', '- counts: Map<String, Integer>', '---', HANDLE],
  info: '**RateLimitHandler**: counts requests per token and rejects any beyond the limit (429). Otherwise it passes the request on.',
};

const cValid: DiagramNode = {
  id: 'valid',
  label: 'ValidationHandler',
  kind: 'class',
  x: 665,
  y: 430,
  hidden: true,
  members: [HANDLE],
  info: '**ValidationHandler**: rejects an order with an empty body (400). Otherwise it passes the request on.',
};

/* ---------- Diagram 2: requests travelling along the chain ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  sublabel: 'sends requests',
  kind: 'generic',
  x: 100,
  y: 90,
  w: 150,
  info: 'The code that receives requests, for example a web server. It holds one reference: the first handler in the chain, like the one helpline number you dial.',
};

const rAuth: DiagramNode = {
  id: 'auth',
  label: 'auth: AuthHandler',
  kind: 'object',
  x: 330,
  y: 90,
  w: 180,
  info: 'First link. Knows the valid tokens. Its `next` is the rate limiter.',
};

const rLimit: DiagramNode = {
  id: 'limit',
  label: 'limit: RateLimitHandler',
  kind: 'object',
  x: 615,
  y: 90,
  w: 220,
  info: 'Second link. Allows 3 requests per token. Its `next` is the validator.',
};

const rCheck: DiagramNode = {
  id: 'check',
  label: 'check: ValidationHandler',
  kind: 'object',
  x: 615,
  y: 280,
  w: 230,
  info: 'Third link. Checks that the order is not empty. Its `next` is the controller.',
};

const rOrders: DiagramNode = {
  id: 'orders',
  label: 'orders: OrderController',
  kind: 'object',
  x: 330,
  y: 280,
  w: 220,
  info: 'The end of the chain. Creates the order and returns 201 Created.',
};

/* ---------- Diagram 3: a first-one-handles chain (the helpline) ---------- */

const hCaller: DiagramNode = {
  id: 'caller',
  label: 'Your call',
  kind: 'mobile',
  x: 100,
  y: 140,
  info: 'You, calling the one helpline number. You never choose who will end up solving your problem.',
};

const hBot: DiagramNode = {
  id: 'bot',
  label: 'Bot',
  sublabel: 'first level',
  kind: 'service',
  x: 290,
  y: 140,
  info: 'The first level. It solves simple problems, like asking you to restart the router. Anything else it transfers, untouched, to the agent.',
};

const hAgent: DiagramNode = {
  id: 'agent',
  label: 'Agent',
  sublabel: 'second level',
  kind: 'user',
  x: 480,
  y: 140,
  info: 'The second level. Fixes most problems, but cannot approve a refund, so it transfers those to the supervisor.',
};

const hSupervisor: DiagramNode = {
  id: 'super',
  label: 'Supervisor',
  sublabel: 'the fallback',
  kind: 'user',
  x: 670,
  y: 140,
  info: 'The last level. It always gives an answer, even if the answer is no, so no call is ever left without one. In pattern terms, it is the fallback handler.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It is 8 pm, the busiest hour of the evening. Asha taps Place order for a paneer roll, and her phone sends a request to the food app’s order API. Before the kitchen hears about it, the server must answer three questions. Is this really Asha, logged in? Is someone sending far too many requests, like a buggy app retrying in a loop? Is the order actually filled in?\n\nThe first version answers all three inside one class. A **controller** is the class that receives a request for one endpoint and returns the response. The request carries a path, an access token and a body. A **token** is the string a logged-in client sends to prove who it is. A missing token is `null`.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Request.java',
      caption: 'An incoming request, trimmed to what this lesson needs.',
      code: `public final class Request {
    private final String path;
    private final String token; // null when the client sent no token
    private final String body;

    public Request(String path, String token, String body) {
        this.path = path;
        this.token = token;
        this.body = body;
    }

    public String getPath() {
        return path;
    }

    public String getToken() {
        return token;
    }

    public String getBody() {
        return body;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'request.ts',
          code: `class Request {
  private readonly path: string;
  private readonly token: string | null;
  private readonly body: string;

  constructor(path: string, token: string | null, body: string) {
    this.path = path;
    this.token = token;
    this.body = body;
  }

  getPath(): string {
    return this.path;
  }

  getToken(): string | null {
    return this.token;
  }

  getBody(): string {
    return this.body;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The response holds an HTTP status code and a short message. `toString` prints both, so the demos can print a response directly.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Response.java',
      caption: 'What goes back to the client.',
      code: `public final class Response {
    private final int status;
    private final String body;

    public Response(int status, String body) {
        this.status = status;
        this.body = body;
    }

    public int getStatus() {
        return status;
    }

    public String getBody() {
        return body;
    }

    @Override
    public String toString() {
        return status + " " + body;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'response.ts',
          code: `class Response {
  private readonly status: number;
  private readonly body: string;

  constructor(status: number, body: string) {
    this.status = status;
    this.body = body;
  }

  getStatus(): number {
    return this.status;
  }

  getBody(): string {
    return this.body;
  }

  toString(): string {
    return \`\${this.status} \${this.body}\`;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the controller that does everything. The status codes are standard HTTP: 401 Unauthorized, 429 Too Many Requests, 400 Bad Request and 201 Created.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderController.java',
      caption: 'The problem: three unrelated checks packed in front of the real work.',
      code: `import java.util.HashMap;
import java.util.Map;
import java.util.Set;

public class OrderController {
    private final Set<String> validTokens;
    private final int maxRequests;
    private final Map<String, Integer> counts = new HashMap<>();

    public OrderController(Set<String> validTokens, int maxRequests) {
        this.validTokens = Set.copyOf(validTokens);
        this.maxRequests = maxRequests;
    }

    public Response createOrder(Request request) {
        // 1. Is the caller logged in?
        String token = request.getToken();
        if (token == null || !validTokens.contains(token)) {
            return new Response(401, "missing or unknown token");
        }
        // 2. Too many requests?
        int count = counts.merge(token, 1, Integer::sum);
        if (count > maxRequests) {
            return new Response(429, "too many requests");
        }
        // 3. Is the order filled in?
        if (request.getBody().isBlank()) {
            return new Response(400, "order is empty");
        }
        // 4. The real work, finally.
        return new Response(201, "order created");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderController.ts',
          code: `class OrderController {
  private readonly validTokens: ReadonlySet<string>;
  private readonly maxRequests: number;
  private readonly counts = new Map<string, number>();

  constructor(validTokens: Iterable<string>, maxRequests: number) {
    this.validTokens = new Set(validTokens);
    this.maxRequests = maxRequests;
  }

  createOrder(request: Request): Response {
    // 1. Is the caller logged in?
    const token = request.getToken();
    if (token === null || !this.validTokens.has(token)) {
      return new Response(401, 'missing or unknown token');
    }
    // 2. Too many requests?
    const count = (this.counts.get(token) ?? 0) + 1;
    this.counts.set(token, count);
    if (count > this.maxRequests) {
      return new Response(429, 'too many requests');
    }
    // 3. Is the order filled in?
    if (request.getBody().trim() === '') {
      return new Response(400, 'order is empty');
    }
    // 4. The real work, finally.
    return new Response(201, 'order created');
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Read `createOrder` from the top. Three checks come first, each able to return early with an error. The line that actually creates the order is the very last one. `counts.merge` adds 1 to this token’s count, starting from 1 the first time.\n\nFor one endpoint, this works. Then the app grows.',
    },
    {
      kind: 'list',
      items: [
        '**Copied into every controller.** The menu, payment and profile endpoints need the same login and rate checks. Each copy drifts apart over time.',
        '**Hard to change the order or skip a check.** The public menu needs no login. A partner API needs a different limit. Each variation means editing the method.',
        '**Hard to test.** To test validation you must first get past login and the rate limit.',
        '**Many reasons to change.** A new login scheme, a new limit rule and a new order field all edit this one class, which breaks the [Single responsibility principle](lesson:single-responsibility).',
      ],
    },
    {
      kind: 'text',
      text: 'Each check is really a separate step that either stops the request or lets it through. **Give each check its own object, and line them up.**',
    },
    { kind: 'heading', text: 'The helpline call' },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Calling customer care',
      text: 'Your home internet is down, so you call the helpline. A bot answers first. It can sort out simple things, like asking you to restart the router. If that does not help, it transfers you to an agent. The agent fixes most problems. If yours needs a refund for three days without internet, the agent transfers you to a supervisor, who always gives you an answer, even if it is no.\n\nNotice what you did: you dialled one number. You never chose who would end up helping you. Each person either dealt with the call or passed it on, with your details attached. None of them needed to know the others’ jobs.',
    },
    {
      kind: 'table',
      caption: 'Every part of the call has a partner in the design.',
      columns: ['On the helpline', 'In the pattern', 'In the order API'],
      rows: [
        ['Your call, with your details', 'The **request**', '`Request`'],
        ['The bot, the agent, the supervisor', '**Handlers**, one after another', 'Three checks, then `OrderController`'],
        ['The one number you dial', 'The client knows only the first handler', '`chain.handle(request)`'],
        ['“Let me transfer you”', 'Pass it to the **next** handler', '`forward(request)`'],
        ['Someone sorts it out and the call ends', 'A handler answers; the rest never run', '`return new Response(401, …)`'],
        ['A new language menu before the bot', 'A new handler; nobody else changes', 'One new `BaseHandler` subclass'],
      ],
    },
    {
      kind: 'text',
      text: 'One difference: on the call, a level transfers you when it *cannot* help. In the API, a check passes the request on when it finds *nothing wrong*. The shape is the same, and the end of the lesson puts both kinds side by side.\n\n**Every link either answers or transfers. The caller only knows the first one.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Handler', meaning: 'One link in the chain. It looks at a request and either deals with it or passes it on.' },
        { term: 'Chain', meaning: 'Handlers lined up in a fixed order, each one holding a reference to the next.' },
        { term: 'Successor', meaning: 'The next handler in the chain. Also simply called `next`.' },
        { term: 'Short-circuit', meaning: 'A handler answers the request itself and does not pass it on, so the rest of the chain never runs.' },
        { term: 'Middleware', meaning: 'The name web frameworks use for handlers that sit in front of a request’s final code.' },
      ],
    },
    { kind: 'heading', text: 'The pattern' },
    {
      kind: 'text',
      text: 'This idea has a name: the **Chain of Responsibility** pattern. Its intent is to pass a request along a chain of handlers. Each handler decides whether to process the request, pass it to the next handler, or both. The sender only knows the first handler. It does not know which handler will end up answering.\n\nThe parts:',
    },
    {
      kind: 'list',
      items: [
        '**Handler** (interface): one method, `handle(request)`.',
        '**Base handler** (optional, usually abstract): stores the next handler and offers a helper to pass the request on.',
        '**Concrete handlers**: the checks. Each one decides to answer or forward.',
        '**Client**: builds the chain once and sends every request to its first handler.',
      ],
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Chain of Responsibility: the structure',
        width: 800,
        height: 500,
        nodes: [cHandler, cController, cBase, cAuth, cRate, cValid],
        edges: [
          { id: 'ctrl-handler', from: 'ctrl', to: 'handler', relation: 'implements', hidden: true },
          { id: 'base-handler', from: 'base', to: 'handler', relation: 'implements', hidden: true },
          { id: 'base-next', from: 'base', to: 'handler', relation: 'association', label: 'next', toLabel: '1', curve: -60, hidden: true },
          { id: 'auth-base', from: 'auth', to: 'base', relation: 'inherits', hidden: true },
          { id: 'rate-base', from: 'rate', to: 'base', relation: 'inherits', hidden: true },
          { id: 'valid-base', from: 'valid', to: 'base', relation: 'inherits', hidden: true },
        ],
        steps: [
          {
            title: 'One contract',
            caption: '`Handler` has a single method: take a `Request`, return a `Response`. Every link in the chain, checks and controller alike, has this shape.',
            focus: ['handler'],
          },
          {
            title: 'The end of the chain',
            caption: '`OrderController` implements `Handler` directly. Like the supervisor, it always answers, so it needs no next handler. It is the only class that knows how to create an order.',
            show: ['ctrl', 'ctrl-handler'],
            focus: ['ctrl', 'handler'],
            activeEdges: ['ctrl-handler'],
          },
          {
            title: 'A base for the checks',
            caption: '`BaseHandler` is abstract (its name is in italics) and implements `Handler`. It does not implement `handle` itself; each subclass must.',
            show: ['base', 'base-handler'],
            focus: ['base', 'handler'],
            activeEdges: ['base-handler'],
          },
          {
            title: 'Each check knows the next link',
            caption: 'The arrow labelled `next` is an association: every `BaseHandler` holds exactly one other `Handler`. It is typed as the interface, so the next link can be another check or the controller.',
            show: ['base-next'],
            focus: ['base', 'handler'],
            activeEdges: ['base-next'],
          },
          {
            title: 'The login check',
            caption: '`AuthHandler` extends `BaseHandler`. Its `handle` answers 401 for a bad token and calls `forward` for a good one.',
            show: ['auth', 'auth-base'],
            focus: ['auth', 'base'],
            activeEdges: ['auth-base'],
          },
          {
            title: 'The rate limit',
            caption: '`RateLimitHandler` keeps a count per token and answers 429 once a token goes over `maxRequests`.',
            show: ['rate', 'rate-base'],
            focus: ['rate', 'base'],
            activeEdges: ['rate-base'],
          },
          {
            title: 'The validation',
            caption: '`ValidationHandler` answers 400 when the order body is empty. It has no fields of its own.',
            show: ['valid', 'valid-base'],
            focus: ['valid', 'base'],
            activeEdges: ['valid-base'],
          },
          {
            title: 'No check knows the others',
            caption: 'No line joins two checks, and no check names the controller. The order of the chain is decided when it is built, not in these classes. A new check is one new subclass.',
            focus: ['handler', 'base', 'auth', 'rate', 'valid', 'ctrl'],
            activeEdges: ['base-next', 'auth-base', 'rate-base', 'valid-base', 'ctrl-handler'],
          },
        ],
      },
    },
    {
      kind: 'text',
      text: '**Handlers know the next link, never the whole line.**',
    },
    { kind: 'heading', text: 'Building it, one piece at a time' },
    {
      kind: 'text',
      text: 'The contract comes first. It is the only type the client and the handlers share.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Handler.java',
      caption: 'Every link in the chain implements this.',
      code: `public interface Handler {
    Response handle(Request request);
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'handler.ts',
          code: `interface Handler {
  handle(request: Request): Response;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The base class stores the next handler, received in the constructor, and offers `forward`, the “let me transfer you” step. The field is `final`, so a chain cannot be rewired after it is built. Its constructor is `protected` because only subclasses should call it.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'BaseHandler.java',
      caption: 'Holds the link to the next handler, so each check does not have to.',
      code: `import java.util.Objects;

public abstract class BaseHandler implements Handler {
    private final Handler next;

    protected BaseHandler(Handler next) {
        this.next = Objects.requireNonNull(next, "next");
    }

    protected Response forward(Request request) {
        return next.handle(request);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'baseHandler.ts',
          code: `abstract class BaseHandler implements Handler {
  private readonly next: Handler;

  protected constructor(next: Handler) {
    this.next = next;
  }

  protected forward(request: Request): Response {
    return this.next.handle(request);
  }

  abstract handle(request: Request): Response;
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Notice that `forward` returns whatever the next handler returns. That is how an answer from deep in the chain travels back to the caller. In Java, an abstract class that implements an interface may leave the interface’s methods out; its subclasses must provide them. TypeScript asks you to list the missing method as `abstract`.\n\nThe first check is login. Notice the two ways out: return a response, which ends the chain here, or `return forward(request)`, which lets the next handler decide.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'AuthHandler.java',
      caption: 'Stops requests without a valid token.',
      code: `import java.util.Set;

public class AuthHandler extends BaseHandler {
    private final Set<String> validTokens;

    public AuthHandler(Set<String> validTokens, Handler next) {
        super(next);
        this.validTokens = Set.copyOf(validTokens);
    }

    @Override
    public Response handle(Request request) {
        String token = request.getToken();
        if (token == null || !validTokens.contains(token)) {
            return new Response(401, "missing or unknown token");
        }
        return forward(request);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'authHandler.ts',
          code: `class AuthHandler extends BaseHandler {
  private readonly validTokens: ReadonlySet<string>;

  constructor(validTokens: Iterable<string>, next: Handler) {
    super(next);
    this.validTokens = new Set(validTokens);
  }

  handle(request: Request): Response {
    const token = request.getToken();
    if (token === null || !this.validTokens.has(token)) {
      return new Response(401, 'missing or unknown token');
    }
    return this.forward(request);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The login check knows nothing about limits or order bodies.\n\nThe rate limiter counts requests per token. Simplified: a real limiter resets its counts over time, for example every minute. [Rate limiting](lesson:system-design/rate-limiting) explains the algorithms, and [Project: Rate Limiter](lesson:project-rate-limiter) builds them.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'RateLimitHandler.java',
      caption: 'Stops a token after too many requests.',
      code: `import java.util.HashMap;
import java.util.Map;

public class RateLimitHandler extends BaseHandler {
    private final int maxRequests;
    private final Map<String, Integer> counts = new HashMap<>();

    public RateLimitHandler(int maxRequests, Handler next) {
        super(next);
        if (maxRequests < 1) {
            throw new IllegalArgumentException("maxRequests must be at least 1: " + maxRequests);
        }
        this.maxRequests = maxRequests;
    }

    @Override
    public Response handle(Request request) {
        int count = counts.merge(request.getToken(), 1, Integer::sum);
        if (count > maxRequests) {
            return new Response(429, "too many requests");
        }
        return forward(request);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'rateLimitHandler.ts',
          code: `class RateLimitHandler extends BaseHandler {
  private readonly maxRequests: number;
  private readonly counts = new Map<string | null, number>();

  constructor(maxRequests: number, next: Handler) {
    super(next);
    if (!Number.isInteger(maxRequests) || maxRequests < 1) {
      throw new RangeError(\`maxRequests must be an integer of at least 1: \${maxRequests}\`);
    }
    this.maxRequests = maxRequests;
  }

  handle(request: Request): Response {
    const token = request.getToken();
    const count = (this.counts.get(token) ?? 0) + 1;
    this.counts.set(token, count);
    if (count > this.maxRequests) {
      return new Response(429, 'too many requests');
    }
    return this.forward(request);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The limiter counts first and decides second, so the fourth request from a token is the first one refused. The validator is the smallest check. It needs no data of its own.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'ValidationHandler.java',
      caption: 'Stops empty orders.',
      code: `public class ValidationHandler extends BaseHandler {
    public ValidationHandler(Handler next) {
        super(next);
    }

    @Override
    public Response handle(Request request) {
        if (request.getBody().isBlank()) {
            return new Response(400, "order is empty");
        }
        return forward(request);
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'validationHandler.ts',
          code: `class ValidationHandler extends BaseHandler {
  constructor(next: Handler) {
    super(next);
  }

  handle(request: Request): Response {
    if (request.getBody().trim() === '') {
      return new Response(400, 'order is empty');
    }
    return this.forward(request);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Last, the controller. All the checks are gone from it. It implements `Handler` directly, does the real work and numbers each order.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'OrderController.java',
      caption: 'The controller after the change: only the real work is left.',
      code: `public class OrderController implements Handler {
    private int nextOrderId = 1;

    @Override
    public Response handle(Request request) {
        int orderId = nextOrderId;
        nextOrderId++;
        return new Response(201, "order " + orderId + " created");
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'orderController.ts',
          code: `class OrderController implements Handler {
  private nextOrderId = 1;

  handle(request: Request): Response {
    const orderId = this.nextOrderId;
    this.nextOrderId++;
    return new Response(201, \`order \${orderId} created\`);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'The client builds the chain from the inside out: the controller first, then each check wrapped around the one after it. The result is a single `Handler`, the one number to dial. Five requests from the evening rush show each way a request can end.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'Main.java',
      caption: 'Build the chain once, then send every request to its first link.',
      code: `import java.util.Set;

public class Main {
    public static void main(String[] args) {
        Handler chain = new AuthHandler(Set.of("tok-asha"),
                new RateLimitHandler(3,
                        new ValidationHandler(
                                new OrderController())));

        System.out.println(chain.handle(new Request("/orders", null, "1x Paneer Roll")));
        System.out.println(chain.handle(new Request("/orders", "tok-asha", "1x Paneer Roll")));
        System.out.println(chain.handle(new Request("/orders", "tok-asha", "  ")));
        System.out.println(chain.handle(new Request("/orders", "tok-asha", "2x Masala Dosa")));
        System.out.println(chain.handle(new Request("/orders", "tok-asha", "1x Filter Coffee")));
    }
}

// Output:
// 401 missing or unknown token
// 201 order 1 created
// 400 order is empty
// 201 order 2 created
// 429 too many requests`,
      alternatives: [
        {
          language: 'ts',
          filename: 'main.ts',
          code: `const chain: Handler = new AuthHandler(['tok-asha'],
  new RateLimitHandler(3,
    new ValidationHandler(
      new OrderController())));

console.log(\`\${chain.handle(new Request('/orders', null, '1x Paneer Roll'))}\`);
console.log(\`\${chain.handle(new Request('/orders', 'tok-asha', '1x Paneer Roll'))}\`);
console.log(\`\${chain.handle(new Request('/orders', 'tok-asha', '  '))}\`);
console.log(\`\${chain.handle(new Request('/orders', 'tok-asha', '2x Masala Dosa'))}\`);
console.log(\`\${chain.handle(new Request('/orders', 'tok-asha', '1x Filter Coffee'))}\`);

// Output:
// 401 missing or unknown token
// 201 order 1 created
// 400 order is empty
// 201 order 2 created
// 429 too many requests`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Five requests, four different endings. The first had no token, so the login check answered 401 and nothing else ran. The second passed every check and became order 1. The third was empty, so the validator answered 400.\n\nLook at that third request again. It still counted toward Asha’s limit, because the rate limiter runs before the validator. So the fifth request is the fourth one counted, and is refused. **The order of the chain is a design decision.**\n\nHere are the same five requests again, one link at a time.',
    },
    { kind: 'heading', text: 'A request travels the chain' },
    {
      kind: 'diagram',
      diagram: {
        title: 'Requests along the chain',
        width: 800,
        height: 360,
        nodes: [rCode, rAuth, rLimit, rCheck, rOrders],
        edges: [
          { id: 'code-auth', from: 'code', to: 'auth' },
          { id: 'auth-limit', from: 'auth', to: 'limit' },
          { id: 'limit-check', from: 'limit', to: 'check' },
          { id: 'check-orders', from: 'check', to: 'orders' },
        ],
        steps: [
          {
            title: 'The chain is built',
            caption: 'Four objects, each holding a reference to the next. Your code holds only the first one, `auth`, typed as `Handler`. Let’s send the five requests from the demo through it.',
            focus: ['code', 'auth', 'limit', 'check', 'orders'],
            activeEdges: ['code-auth', 'auth-limit', 'limit-check', 'check-orders'],
            inspect: [
              {
                label: 'Wiring',
                content: 'chain        = auth\nauth.next    = limit\nlimit.next   = check\ncheck.next   = orders\norders       = end of the chain',
                language: 'text',
              },
            ],
          },
          {
            title: 'A request with no token',
            caption: 'The first request arrives with no token at all. Your code calls `chain.handle(request)`, and the request goes to the first link only, like a call to the one helpline number.',
            focus: ['code', 'auth'],
            activeEdges: ['code-auth'],
            packets: [{ path: ['code', 'auth'], label: 'handle(req)' }],
            inspect: [{ label: 'request', content: 'path  = "/orders"\ntoken = null\nbody  = "1x Paneer Roll"', language: 'text' }],
          },
          {
            title: 'The chain stops at the first link',
            caption: '`auth` returns 401 itself and never calls `forward`. The rate limiter, the validator and the controller never run, so nothing is counted for this request.',
            focus: ['code', 'auth'],
            activeEdges: ['code-auth'],
            nodeState: { auth: { tone: 'error', badge: 'no token' } },
            packets: [{ path: ['auth', 'code'], label: '401', tone: 'error' }],
            inspect: [
              { label: 'Console', content: '401 missing or unknown token', language: 'text' },
              { label: 'limit.counts', content: '{ }', language: 'text' },
            ],
          },
          {
            title: 'Asha’s order arrives',
            caption: 'The second request carries Asha’s token. It enters the chain at the same place: `auth`.',
            focus: ['code', 'auth'],
            activeEdges: ['code-auth'],
            packets: [{ path: ['code', 'auth'], label: 'handle(req)' }],
            inspect: [
              { label: 'request', content: 'path  = "/orders"\ntoken = "tok-asha"\nbody  = "1x Paneer Roll"', language: 'text' },
            ],
          },
          {
            title: 'Login check passes',
            caption: '`tok-asha` is a valid token, so `auth` calls `forward(request)`. The same request object moves to the next link.',
            focus: ['auth', 'limit'],
            activeEdges: ['auth-limit'],
            nodeState: { auth: { tone: 'ok', badge: 'token ok' } },
            packets: [{ path: ['auth', 'limit'], label: 'handle(req)' }],
          },
          {
            title: 'Rate check passes',
            caption: 'This is the first request for `tok-asha`. The count becomes 1, which is within the limit of 3, so `limit` forwards it.',
            focus: ['limit', 'check'],
            activeEdges: ['limit-check'],
            nodeState: { limit: { tone: 'ok', badge: '1 of 3' } },
            packets: [{ path: ['limit', 'check'], label: 'handle(req)' }],
            inspect: [{ label: 'limit.counts', content: '{ "tok-asha": 1 }', language: 'text' }],
          },
          {
            title: 'Validation passes',
            caption: 'The body is not empty, so `check` forwards the request to the controller.',
            focus: ['check', 'orders'],
            activeEdges: ['check-orders'],
            nodeState: { check: { tone: 'ok', badge: 'not empty' } },
            packets: [{ path: ['check', 'orders'], label: 'handle(req)' }],
          },
          {
            title: 'The controller answers',
            caption: 'The controller creates order 1 and returns 201. It is the first object in the chain to build a response.',
            focus: ['orders', 'check'],
            activeEdges: ['check-orders'],
            nodeState: { orders: { tone: 'ok', badge: 'order 1' } },
            packets: [{ path: ['orders', 'check'], label: '201 Created', tone: 'response' }],
          },
          {
            title: 'The answer travels back',
            caption: 'Each `forward` call returns what the next link returned, so the response passes back through `check`, `limit` and `auth` to your code. A handler could also change it on the way back, for example to add a header.',
            focus: ['code', 'auth', 'limit', 'check'],
            activeEdges: ['limit-check', 'auth-limit', 'code-auth'],
            packets: [{ path: ['check', 'limit', 'auth', 'code'], label: '201 Created', tone: 'response' }],
            inspect: [{ label: 'Console', content: '401 missing or unknown token\n201 order 1 created', language: 'text' }],
          },
          {
            title: 'An empty order',
            caption: 'The third request has Asha’s token but a blank body. `auth` lets it through, and `limit` counts it before forwarding: `tok-asha` is now at 2 of 3.',
            focus: ['code', 'auth', 'limit', 'check'],
            activeEdges: ['code-auth', 'auth-limit', 'limit-check'],
            nodeState: { auth: { tone: 'ok', badge: 'token ok' }, limit: { tone: 'ok', badge: '2 of 3' } },
            packets: [{ path: ['code', 'auth', 'limit', 'check'], label: 'handle(req)' }],
            inspect: [
              { label: 'request', content: 'path  = "/orders"\ntoken = "tok-asha"\nbody  = "  "', language: 'text' },
              { label: 'limit.counts', content: '{ "tok-asha": 2 }', language: 'text' },
            ],
          },
          {
            title: 'Validation stops it',
            caption: '`check` returns 400 and never calls the controller. The 400 travels back through `limit` and `auth`. But the count already went up: this failed request still used one of Asha’s three.',
            focus: ['code', 'auth', 'limit', 'check'],
            activeEdges: ['limit-check', 'auth-limit', 'code-auth'],
            nodeState: { check: { tone: 'error', badge: 'empty body' }, limit: { tone: 'warn', badge: '2 of 3' } },
            packets: [{ path: ['check', 'limit', 'auth', 'code'], label: '400', tone: 'error' }],
            inspect: [
              { label: 'Console', content: '401 missing or unknown token\n201 order 1 created\n400 order is empty', language: 'text' },
            ],
          },
          {
            title: 'Order 2 goes through',
            caption: 'The fourth request, 2x Masala Dosa, passes every check. Its count is 3, still within the limit, so the controller creates order 2 and the 201 comes back.',
            focus: ['code', 'auth', 'limit', 'check', 'orders'],
            activeEdges: ['code-auth', 'auth-limit', 'limit-check', 'check-orders'],
            nodeState: { limit: { tone: 'ok', badge: '3 of 3' }, orders: { tone: 'ok', badge: 'order 2' } },
            packets: [
              { path: ['code', 'auth', 'limit', 'check', 'orders'], label: 'handle(req)' },
              { path: ['orders', 'check', 'limit', 'auth', 'code'], label: '201 Created', tone: 'response', delay: 4 },
            ],
            inspect: [
              { label: 'Console', content: '401 missing or unknown token\n201 order 1 created\n400 order is empty\n201 order 2 created', language: 'text' },
              { label: 'limit.counts', content: '{ "tok-asha": 3 }', language: 'text' },
            ],
          },
          {
            title: 'One request too many',
            caption: 'The fifth request passes `auth`, but `limit` counts it as 4, returns 429 and stops the chain there. Five requests, four endings: the order of the links decided which one answered.',
            focus: ['code', 'auth', 'limit'],
            activeEdges: ['code-auth', 'auth-limit'],
            nodeState: { limit: { tone: 'error', badge: '4 of 3' } },
            packets: [
              { path: ['code', 'auth', 'limit'], label: 'handle(req)' },
              { path: ['limit', 'auth', 'code'], label: '429', tone: 'error', delay: 2 },
            ],
            inspect: [
              { label: 'Console', content: '401 missing or unknown token\n201 order 1 created\n400 order is empty\n201 order 2 created\n429 too many requests', language: 'text' },
              { label: 'limit.counts', content: '{ "tok-asha": 4 }', language: 'text' },
            ],
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'The chain runs the login check before the rate limit. What would go wrong if you swapped them, with the limiter still counting per token?',
      answer: 'An attacker could send each request with a different made-up token. Each fake token would get its own fresh count, so the limiter would never stop anything, and every fake token would add an entry to the `counts` map until memory ran low. The login check would still reject the requests, but only after the limiter had done its work for nothing. Real systems often use two limits for this reason. A coarse limit per IP address runs before login, to protect the login check itself. A finer limit per user runs after login, when the user is known.',
    },
    { kind: 'heading', text: 'Rearranging the chain' },
    {
      kind: 'text',
      text: 'Because each handler only knows "the next one", the client can build different chains from the same parts. The public menu needs no login, so its chain is `new RateLimitHandler(100, new MenuController())`. An admin endpoint might add a role check after login. None of these changes touches an existing handler class. That is the [Open/closed principle](lesson:open-closed) at work.\n\nThe chain here is built through constructors, so it is fixed once created. The classic version of the pattern uses a `setNext(handler)` method instead, which lets code rewire the chain later. Constructor wiring is simpler to reason about, and no code can rewire the chain by mistake, so prefer it unless the chain really must change while the program runs.',
    },
    { kind: 'heading', text: 'Two kinds of chain' },
    {
      kind: 'text',
      text: 'In the order API, a request that passes a check keeps going, and many handlers may act on it. In the other common kind, exactly one handler deals with the request, and the rest pass it along untouched.\n\nThe helpline call is that second kind, and so is support ticket escalation in general. The bot, then the agent, then the supervisor: the first one able to solve your problem does, and the call ends there. You hand your problem to the first line, without knowing who will end up solving it.',
    },
    {
      kind: 'table',
      caption: 'The same structure, used two ways.',
      columns: ['', 'Pipeline (pass along)', 'First one handles'],
      rows: [
        ['What a handler does', 'Checks or changes the request, then usually forwards it', 'Handles it and stops, or forwards it without acting'],
        ['How many handlers act', 'Several, often all', 'Exactly one, or none'],
        ['Typical end of the chain', 'The real work (a controller)', 'A fallback that answers "nobody could handle this"'],
        ['Examples', 'Web middleware, servlet filters', 'Helpline escalation, a UI click passed up to parent components'],
      ],
    },
    {
      kind: 'text',
      text: 'Here is the helpline as a first-one-handles chain: one call each level can solve, one that climbs to the top, and what happens when the last level can also pass.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'First one handles: the helpline chain',
        width: 800,
        height: 280,
        nodes: [hCaller, hBot, hAgent, hSupervisor],
        edges: [
          { id: 'caller-bot', from: 'caller', to: 'bot' },
          { id: 'bot-agent', from: 'bot', to: 'agent' },
          { id: 'agent-super', from: 'agent', to: 'super' },
        ],
        steps: [
          {
            title: 'One number, three levels',
            caption: 'Each level either solves your problem, which ends the call, or transfers it untouched to the next level. Each one knows only who comes next.',
            focus: ['caller', 'bot', 'agent', 'super'],
            activeEdges: ['caller-bot', 'bot-agent', 'agent-super'],
          },
          {
            title: 'A simple problem',
            caption: 'Your internet is down. You dial the one number, and the bot picks up.',
            focus: ['caller', 'bot'],
            activeEdges: ['caller-bot'],
            packets: [{ path: ['caller', 'bot'], label: 'internet down' }],
          },
          {
            title: 'The bot solves it',
            caption: 'The bot asks you to restart the router, and that fixes it. The call ends here: the agent and the supervisor never hear about it.',
            focus: ['caller', 'bot'],
            activeEdges: ['caller-bot'],
            nodeState: { bot: { tone: 'ok', badge: 'handled' } },
            packets: [{ path: ['bot', 'caller'], label: 'restart router', tone: 'response' }],
          },
          {
            title: 'A harder problem',
            caption: 'Later, after three days without internet, you call again to ask for a refund. The same bot picks up.',
            focus: ['caller', 'bot'],
            activeEdges: ['caller-bot'],
            packets: [{ path: ['caller', 'bot'], label: 'refund, 3 days' }],
          },
          {
            title: 'The bot passes it on',
            caption: 'A refund is beyond the bot, so it transfers the call without acting on it. Your details go along.',
            focus: ['bot', 'agent'],
            activeEdges: ['bot-agent'],
            nodeState: { bot: { badge: 'can’t help' } },
            packets: [{ path: ['bot', 'agent'], label: 'refund, 3 days' }],
          },
          {
            title: 'The agent passes it on',
            caption: 'The agent fixes most problems, but cannot approve a refund. One more transfer.',
            focus: ['agent', 'super'],
            activeEdges: ['agent-super'],
            nodeState: { agent: { badge: 'can’t approve' } },
            packets: [{ path: ['agent', 'super'], label: 'refund, 3 days' }],
          },
          {
            title: 'The supervisor answers',
            caption: 'The supervisor decides, and this time the answer is yes. Exactly one level handled your call; the two before it only passed it along.',
            focus: ['caller', 'bot', 'agent', 'super'],
            activeEdges: ['agent-super', 'bot-agent', 'caller-bot'],
            nodeState: { super: { tone: 'ok', badge: 'handled' } },
            packets: [{ path: ['super', 'agent', 'bot', 'caller'], label: 'refund approved', tone: 'response' }],
          },
          {
            title: 'A chain with no fallback',
            caption: 'Now take the supervisor away, so the agent is the last level. The same refund call comes in and reaches the agent, as before.',
            hide: ['super', 'agent-super'],
            focus: ['caller', 'bot', 'agent'],
            activeEdges: ['caller-bot', 'bot-agent'],
            packets: [{ path: ['caller', 'bot', 'agent'], label: 'refund, 3 days' }],
          },
          {
            title: 'The call falls off the end',
            caption: 'The agent cannot help, and there is no next level to transfer to. Nobody answers, and you are left waiting on the line. The request has fallen off the end of the chain.',
            focus: ['caller', 'agent'],
            nodeState: {
              agent: { tone: 'error', badge: 'no next level' },
              caller: { tone: 'warn', badge: 'no answer' },
            },
          },
          {
            title: 'Every chain needs a last answer',
            caption: 'Put the supervisor back as the fallback: a last level that always answers, even if only to say no. Now every call ends with exactly one answer.',
            show: ['super', 'agent-super'],
            focus: ['caller', 'bot', 'agent', 'super'],
            activeEdges: ['agent-super', 'bot-agent', 'caller-bot'],
            nodeState: { super: { tone: 'ok', badge: 'always answers' } },
            packets: [
              { path: ['agent', 'super'], label: 'refund, 3 days' },
              { path: ['super', 'agent', 'bot', 'caller'], label: 'an answer', tone: 'response', delay: 1 },
            ],
          },
        ],
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Requests that fall off the end',
      text: 'If no handler answers, the request goes unhandled. In our design that cannot happen: the controller always answers, and the compiler rejects a `handle` method that can finish without returning a response. In a first-one-handles chain, put a fallback handler at the end. In callback-style frameworks the risk is real. Express’s guide says a middleware function that does not end the request must call `next()`: "Otherwise, the request will be left hanging."',
    },
    { kind: 'heading', text: 'Where you already use it' },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Servlet filters and Express middleware',
      text: 'Java web servers can run filters in front of a servlet. A **servlet** is a Java class that answers HTTP requests. A filter implements `doFilter(ServletRequest request, ServletResponse response, FilterChain chain)`. Its documentation describes the choice exactly: either call `chain.doFilter()` to invoke the next entity in the chain, or do not, to block the request. The examples it lists include authentication, logging and data compression filters.\n\nThe interfaces live in `jakarta.servlet` today. Older code imports `javax.servlet`, because the Jakarta EE 9 release moved these APIs from the `javax` namespace to `jakarta`.\n\nNode’s Express framework works the same way. Each middleware function receives `(req, res, next)` and either ends the request or calls `next()`.',
    },
    {
      kind: 'text',
      text: 'There is one structural difference worth noticing. In our design each handler holds its own `next`. In servlet filters, a filter holds nothing: the server passes in a `FilterChain` object that knows the order. The order lives in one list instead of being spread across the links. Both are Chain of Responsibility, and the list version makes the order easy to see and change in one place.',
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'list',
      items: [
        '**Use it** when several independent steps may each stop or change a request, and the set or order of steps varies: web middleware, validation pipelines, approval flows.',
        '**Use it** when the sender should not know which object will handle a request, as in escalation.',
        '**Skip it** when there are two fixed checks that will never change. Two `if` statements are easier to read than three classes.',
        '**Know the costs.** The flow is harder to follow: you read the wiring to know what runs. Order bugs, like the swapped limiter above, hide in that wiring. A long chain adds a call per link, and a missing fallback can leave a request unhandled.',
      ],
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '[Decorator](lesson:decorator): the same shape, an object wrapping another of the same interface. A decorator always passes the call on and adds behavior around it. A chain handler may stop the request.',
        '[Command](lesson:command): the request travelling the chain can itself be a command object.',
        '[Composite](lesson:composite): a request can climb a tree of components, from a child to its parent, until one handles it.',
        '[Mediator](lesson:mediator) and [Observer](lesson:observer) also connect senders to receivers. A chain passes a request along a line until it is handled. A mediator routes through one central object. An observer broadcasts to every subscriber.',
      ],
    },
  ],
  takeaways: [
    'Chain of Responsibility turns each step of handling a request into its own handler object, lined up in a chain, like the bot, agent and supervisor on a helpline.',
    'Every handler has the same interface. It either answers the request, which stops the chain, or forwards it to the next handler.',
    'The sender knows only the first handler. The order is chosen when the chain is built, so chains can be rearranged without editing handlers.',
    'Order matters: a check that runs earlier sees requests that later checks would reject.',
    'Web middleware and Java servlet filters are this pattern. Make sure every request ends with an answer, using a fallback handler where needed.',
  ],
  explainIt:
    'Chain of Responsibility passes a request along a line of handlers, each of which either answers it or forwards it, like a helpline call that goes from a bot to an agent to a supervisor. For an order API, authentication, rate limiting and validation become separate handlers behind one `Handler` interface, with the controller as the last link. Each check holds the next handler only through the interface, so it never knows what comes after it. The client sends every request to the first link, so I can reorder checks, skip some for public endpoints, or add new ones without editing old classes. The trade-offs: the flow is harder to trace, order mistakes are easy to make, and a chain without a fallback can leave a request unanswered.',
  references: [
    {
      title: 'Chain of Responsibility',
      url: 'https://refactoring.guru/design-patterns/chain-of-responsibility',
      source: 'Refactoring.Guru',
      note: 'An illustrated tour of the pattern, both variants, and how it compares with Decorator, Command and Mediator.',
    },
    {
      title: 'Interface Filter',
      url: 'https://jakarta.ee/specifications/platform/10/apidocs/jakarta/servlet/Filter.html',
      source: 'Jakarta EE 10 API documentation',
      note: 'The servlet filter contract, including the steps a typical `doFilter` follows.',
    },
    {
      title: 'Interface FilterChain',
      url: 'https://jakarta.ee/specifications/platform/10/apidocs/jakarta/servlet/FilterChain.html',
      source: 'Jakarta EE 10 API documentation',
      note: 'How a filter invokes the next filter, or the resource at the end of the chain.',
    },
    {
      title: 'Using middleware',
      url: 'https://expressjs.com/en/guide/using-middleware.html',
      source: 'Express.js guide',
      note: 'Middleware functions and `next()` in a Node.js web framework.',
    },
  ],
});
