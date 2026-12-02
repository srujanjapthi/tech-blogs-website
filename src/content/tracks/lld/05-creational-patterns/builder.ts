import { defineLesson } from '@/content/types';
import type { DiagramNode } from '@/engine/diagram/types';

/* ---------- Diagram 1: the structure, built up ---------- */

const REQUEST_FIELDS = ['- method: HttpMethod', '- url: String', '- headers: Map<String, String>', '- body: String', '- timeoutMillis: long'];
const REQUEST_GETTERS = ['+ getMethod(): HttpMethod', '+ getBody(): Optional<String>'];
const BUILDER_FIELDS = ['- url: String', '- method: HttpMethod = GET', '- headers: Map<String, String>', '- body: String', '- timeoutMillis: long = 10000'];
const BUILDER_STEPS = [
  '+ method(method: HttpMethod): Builder',
  '+ header(name: String, value: String): Builder',
  '+ body(body: String): Builder',
  '+ timeoutMillis(ms: long): Builder',
];

const cRequestPlain: DiagramNode = {
  id: 'r1',
  label: 'HttpRequest',
  kind: 'class',
  x: 615,
  y: 230,
  members: [...REQUEST_FIELDS, '---', ...REQUEST_GETTERS],
  info: '**HttpRequest**, the product: the pizza that arrives. Five private fields and their getters (two shown). There are no setters, so once a request exists, it never changes.',
};

const cRequest: DiagramNode = {
  id: 'r2',
  label: 'HttpRequest',
  kind: 'class',
  x: 615,
  y: 230,
  hidden: true,
  members: [...REQUEST_FIELDS, '---', '- HttpRequest(builder: Builder)', '+ static newBuilder(url: String): Builder', ...REQUEST_GETTERS],
  info: '**HttpRequest** with a private constructor that takes a builder, and a static `newBuilder(url)` method that is the only way in.',
};

const cBuilderFields: DiagramNode = {
  id: 'b1',
  label: 'HttpRequest.Builder',
  kind: 'class',
  x: 200,
  y: 230,
  hidden: true,
  members: BUILDER_FIELDS,
  info: '**HttpRequest.Builder**, a static class nested inside `HttpRequest`. It holds the same values as the request while they are being collected, with defaults for the optional ones.',
};

const cBuilderSteps: DiagramNode = {
  id: 'b2',
  label: 'HttpRequest.Builder',
  kind: 'class',
  x: 200,
  y: 230,
  hidden: true,
  members: [...BUILDER_FIELDS, '---', ...BUILDER_STEPS],
  info: 'The builder with its step methods, one per choice, like one tap each in a pizza app. Each sets one value, checks it, and returns the builder itself so calls can be chained.',
};

const cBuilder: DiagramNode = {
  id: 'b3',
  label: 'HttpRequest.Builder',
  kind: 'class',
  x: 200,
  y: 230,
  hidden: true,
  members: [...BUILDER_FIELDS, '---', ...BUILDER_STEPS, '+ build(): HttpRequest'],
  info: 'The complete builder. `build()` is the Place order button: it checks the rules that involve several values, then creates the request.',
};

/* ---------- Diagram 2: building one request ---------- */

const rCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 100,
  y: 190,
  info: 'The code that needs a request: here, placing an order through the food app’s API.',
};

const rBuilder: DiagramNode = {
  id: 'builder',
  label: 'b: HttpRequest.Builder',
  kind: 'object',
  x: 380,
  y: 190,
  w: 220,
  hidden: true,
  info: 'A builder object. It changes with every step call and lives only until `build()` returns.',
};

const rRequest: DiagramNode = {
  id: 'request',
  label: 'request: HttpRequest',
  kind: 'object',
  x: 675,
  y: 190,
  w: 200,
  hidden: true,
  info: 'The finished request. It was checked before it was created, and it never changes afterward.',
};

/* ---------- Diagram 3: mistakes the builder refuses ---------- */

const mCode: DiagramNode = {
  id: 'code',
  label: 'Your code',
  kind: 'generic',
  x: 90,
  y: 160,
  info: 'Code that builds requests, including some with mistakes in them.',
};

const mBuilder: DiagramNode = {
  id: 'builder',
  label: 'b: HttpRequest.Builder',
  kind: 'object',
  x: 670,
  y: 160,
  w: 230,
  info: 'A builder object. Its step methods check single values, and `build()` checks how the values fit together before any request exists.',
};

export default defineLesson({
  blocks: [
    {
      kind: 'text',
      text: 'It’s Friday, 9:40 pm, the busiest hour of the week. Orders in the food delivery app start failing at the payment step. Arjun opens the logs and finds something strange: the app is sending requests to an address called `POST`.\n\nThe culprit is one line from that afternoon’s release: `new HttpRequest("POST", url)`. The constructor wanted the URL first and the method second. Both are strings, so the compiler was happy, and the line looked fine in code review.\n\nThe class made this mistake easy to write. Let’s see how it was built, then fix the design.',
    },
    { kind: 'heading', text: 'The first version: a constructor for every combination' },
    {
      kind: 'text',
      text: 'Every call the app makes to another service, such as the payment provider, needs a request object. A request always has a URL. It may also have a method (GET unless you say otherwise), headers, a body and a timeout. That is one required value and four optional ones. The usual first attempt is a constructor for every combination.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'HttpRequest.java',
      caption: 'The problem: telescoping constructors.',
      code: `import java.util.Map;

public class HttpRequest {
    private final String url;
    private final String method;
    private final Map<String, String> headers;
    private final String body;
    private final long timeoutMillis;

    public HttpRequest(String url) {
        this(url, "GET");
    }

    public HttpRequest(String url, String method) {
        this(url, method, Map.of());
    }

    public HttpRequest(String url, String method, Map<String, String> headers) {
        this(url, method, headers, null);
    }

    public HttpRequest(String url, String method, Map<String, String> headers, String body) {
        this(url, method, headers, body, 10_000);
    }

    public HttpRequest(String url, String method, Map<String, String> headers,
                       String body, long timeoutMillis) {
        this.url = url;
        this.method = method;
        this.headers = headers;
        this.body = body;
        this.timeoutMillis = timeoutMillis;
    }

    public String getUrl() {
        return url;
    }

    public String getMethod() {
        return method;
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'httpRequest.ts',
          code: `class HttpRequest {
  private readonly url: string;
  private readonly method: string;
  private readonly headers: ReadonlyMap<string, string>;
  private readonly body: string | null;
  private readonly timeoutMillis: number;

  constructor(
    url: string,
    method = 'GET',
    headers: ReadonlyMap<string, string> = new Map(),
    body: string | null = null,
    timeoutMillis = 10_000,
  ) {
    this.url = url;
    this.method = method;
    this.headers = headers;
    this.body = body;
    this.timeoutMillis = timeoutMillis;
  }

  getUrl(): string {
    return this.url;
  }

  getMethod(): string {
    return this.method;
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Each constructor passes a default to the next, longer one, so the list grows like a telescope being pulled out. This shape is called **telescoping constructors**. A TypeScript class can have only one constructor body, so its version uses optional parameters with defaults instead. The call sites have the same problem in both languages.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Two calls that compile. Can you tell what they do?',
      code: `HttpRequest order = new HttpRequest("https://api.foodapp.example/orders", "POST",
        Map.of("Content-Type", "application/json"), null, 5000);

HttpRequest oops = new HttpRequest("POST", "https://api.foodapp.example/orders");
System.out.println(oops.getUrl());
// POST`,
      alternatives: [
        {
          language: 'ts',
          code: `const order = new HttpRequest('https://api.foodapp.example/orders', 'POST',
  new Map([['Content-Type', 'application/json']]), null, 5000);

const oops = new HttpRequest('POST', 'https://api.foodapp.example/orders');
console.log(oops.getUrl());
// POST`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** Both calls compiled without a warning. The second one is Friday’s bug: it runs, and it prints `POST` as the URL. Here is everything wrong with this class, in one list.',
    },
    {
      kind: 'list',
      items: [
        '**The call is unreadable.** In the first call, what are `null` and `5000`? Positional arguments have no names at the call site.',
        '**Swapped values compile.** The URL and the method are both strings, so the wrong order is not an error.',
        '**You pay for what you skip.** To set only a timeout, you must also pass a method, headers and a body.',
        '**It does not scale.** A sixth option (retries, say) means more constructors.',
        '**It accepts nonsense.** Nothing stops a GET request with a body, a negative timeout or a URL with no scheme.',
      ],
    },
    {
      kind: 'text',
      text: 'A second common attempt is an empty constructor plus a setter for each field. The calls become readable, but the object exists half set up between the setter calls, and any code holding it can change it later. Neither attempt gives you a readable call, a complete object and validation together.',
    },
    { kind: 'heading', text: 'Order it like a pizza' },
    {
      kind: 'callout',
      tone: 'analogy',
      title: 'Ordering a pizza on your phone',
      text: 'Kabir is ordering dinner on a pizza app. First he picks the pizza: paneer tikka. Then one tap at a time, in any order: medium, thin crust, extra cheese. Anything he skips comes the regular way. A quantity of 0 is refused on the spot. Nothing goes into the oven while he taps.\n\nWhen he taps Place order, the shop reads the whole order once. That is where it would catch a cheese burst crust in small, which this shop makes only in medium and large. It can’t check earlier, because he might still change the size. And the pizza that arrives is the one he chose.',
    },
    {
      kind: 'table',
      caption: 'Every part of the pizza order has a partner in the code.',
      columns: ['Ordering a pizza', 'In the pattern', 'In the request code'],
      rows: [
        ['Picking the pizza first', 'A required value', '`newBuilder(url)`'],
        ['One tap per choice, in any order', 'Named, optional steps', '`method(POST)`, `header(…)`, `timeoutMillis(5000)`'],
        ['Skip a choice, get the regular', 'Defaults', 'GET, and a 10-second timeout'],
        ['Quantity 0 is refused on the spot', 'A one-value rule, checked in its step', '`timeoutMillis(0)` throws at once'],
        ['Cheese burst in small is caught at Place order', 'A rule about several values, checked at the end', '`build()` refuses a GET with a body'],
        ['The pizza that arrives', 'An immutable product', 'The finished `HttpRequest`'],
      ],
    },
    {
      kind: 'text',
      text: 'That way of ordering has a name in code: the **Builder** pattern. The *Design Patterns* book (1994) gives its intent as: "Separate the construction of a complex object from its representation so that the same construction process can create different representations." The form most code uses today is a simpler variant, popularized by Joshua Bloch’s *Effective Java* (3rd edition) in Item 2, "Consider a builder when faced with many constructor parameters." We’ll build that variant first and meet the original near the end.\n\n**The builder takes the order. The constructor only bakes it.**',
    },
    {
      kind: 'terms',
      items: [
        { term: 'Builder', meaning: 'A separate object that collects the parts of another object step by step, then creates it in one go: the order screen, not the oven.' },
        { term: 'Product', meaning: 'The object the builder creates. Here, `HttpRequest`.' },
        { term: 'Fluent interface', meaning: 'A style where each method returns the object it was called on, so calls can be chained: `b.method(POST).timeoutMillis(5000)`.' },
        { term: 'Immutable', meaning: 'Cannot change after it is created. All its fields are set once, in the constructor.' },
        { term: 'Telescoping constructors', meaning: 'Constructors that each add one more parameter and pass defaults to the next.' },
      ],
    },
    { kind: 'heading', text: 'The structure' },
    {
      kind: 'text',
      text: 'Here is the plan before any code. The product keeps a private constructor and fields that never change. A companion builder collects and checks the values, then creates the product.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'HttpRequest and its builder',
        width: 800,
        height: 460,
        nodes: [cRequestPlain, cRequest, cBuilderFields, cBuilderSteps, cBuilder],
        edges: [{ id: 'b-r', from: 'b3', to: 'r2', relation: 'dependency', label: '«create»', hidden: true }],
        steps: [
          {
            title: 'The product',
            caption: '`HttpRequest` has five private fields and getters (two shown), and no setters. That is what makes it immutable: once it exists, nothing can change it, so it can be shared and sent many times.',
            focus: ['r1'],
          },
          {
            title: 'One way in',
            caption: 'The constructor becomes private and takes a builder. A static method, `newBuilder(url)`, hands out builders. The URL is its parameter, because a request without a URL makes no sense, just as an order needs a pizza.',
            hide: ['r1'],
            show: ['r2'],
            focus: ['r2'],
          },
          {
            title: 'The builder holds the values',
            caption: '`HttpRequest.Builder` is a static class nested inside `HttpRequest`, so it can call the private constructor. It holds the same five values while they are collected. The optional ones start with defaults: GET and 10 seconds.',
            show: ['b1'],
            focus: ['b1', 'r2'],
          },
          {
            title: 'One named step per value',
            caption: 'Each step method sets one value and checks it on the spot: a blank header name or a timeout of zero fails at once. Each returns the builder itself, so calls can be chained.',
            hide: ['b1'],
            show: ['b2'],
            focus: ['b2'],
            inspect: [{ label: 'Chaining', content: 'b.method(POST)          -> returns b\n .timeoutMillis(5000)   -> returns b\n .build()               -> returns the request', language: 'text' }],
          },
          {
            title: 'build() checks, then creates',
            caption: '`build()` checks the rules that involve more than one value, such as "a GET request has no body". Only if every rule holds does it call the private constructor. The dashed «create» arrow means "creates instances of".',
            hide: ['b2'],
            show: ['b3', 'b-r'],
            focus: ['b3', 'r2'],
            activeEdges: ['b-r'],
          },
          {
            title: 'What each part guarantees',
            caption: 'Required values are parameters of `newBuilder`. Optional values have defaults and named steps. Rules are checked before the object exists. So an `HttpRequest` that exists is always complete and valid.',
            focus: ['b3', 'r2'],
            activeEdges: ['b-r'],
            inspect: [{ label: 'Where each concern lives', content: 'required value     newBuilder(url)\noptional values    named steps, with defaults\nsingle-value rule  in its step method\ncross-value rule   in build()\nthe result         immutable HttpRequest', language: 'text' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'One request, step by step' },
    {
      kind: 'text',
      text: 'Now watch one POST request being built, call by call. Each step changes the builder and hands it back. Only `build()` creates the request.',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Building a POST request',
        width: 800,
        height: 330,
        nodes: [rCode, rBuilder, rRequest],
        edges: [
          { id: 'c-b', from: 'code', to: 'builder' },
          { id: 'b-r', from: 'builder', to: 'request' },
        ],
        steps: [
          {
            title: 'Get a builder',
            caption: 'Your code calls `HttpRequest.newBuilder(url)`. A builder is created with the URL and the defaults. No request exists yet.',
            show: ['builder'],
            focus: ['code', 'builder'],
            activeEdges: ['c-b'],
            packets: [{ path: ['code', 'builder'], label: 'newBuilder(url)' }],
            inspect: [{ label: 'builder', content: 'url           = https://api.foodapp.example/orders\nmethod        = GET      (default)\nheaders       = {}\nbody          = null\ntimeoutMillis = 10000    (default)', language: 'text' }],
          },
          {
            title: 'Set the method',
            caption: '`method(POST)` changes one value and returns the same builder, which is how the next call can be chained onto it.',
            focus: ['code', 'builder'],
            activeEdges: ['c-b'],
            packets: [
              { path: ['code', 'builder'], label: 'method(POST)' },
              { path: ['builder', 'code'], label: 'this', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'builder (changed)', content: 'method        = POST', language: 'text' }],
          },
          {
            title: 'Add a header',
            caption: '`header("Content-Type", "application/json")` checks that the name is not blank, then stores the pair.',
            focus: ['code', 'builder'],
            activeEdges: ['c-b'],
            packets: [
              { path: ['code', 'builder'], label: 'header(…)' },
              { path: ['builder', 'code'], label: 'this', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'builder (changed)', content: 'headers       = {Content-Type=application/json}', language: 'text' }],
          },
          {
            title: 'Add the body',
            caption: '`body(…)` stores the JSON for the order. Nothing checks yet whether a body suits the method: the method could still change, just as Kabir could still change the size.',
            focus: ['code', 'builder'],
            activeEdges: ['c-b'],
            packets: [
              { path: ['code', 'builder'], label: 'body(…)' },
              { path: ['builder', 'code'], label: 'this', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'builder (changed)', content: 'body          = {"item":"Veg Burger","quantity":2}', language: 'text' }],
          },
          {
            title: 'Set the timeout',
            caption: '`timeoutMillis(5000)` checks that the value is positive, then stores it.',
            focus: ['code', 'builder'],
            activeEdges: ['c-b'],
            packets: [
              { path: ['code', 'builder'], label: 'timeoutMillis(…)' },
              { path: ['builder', 'code'], label: 'this', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'builder (changed)', content: 'timeoutMillis = 5000', language: 'text' }],
          },
          {
            title: 'build() checks the whole',
            caption: 'Your code calls `build()`, the Place order button. Now every value is known, so the builder checks the rules that involve several of them.',
            focus: ['code', 'builder'],
            activeEdges: ['c-b'],
            nodeState: { builder: { tone: 'busy', badge: 'checking' } },
            packets: [{ path: ['code', 'builder'], label: 'build()' }],
            inspect: [{ label: 'Checks', content: 'url starts with https://      ok\nPOST has a body               ok\nno body on GET or DELETE      ok (it is POST)', language: 'text' }],
          },
          {
            title: 'The request is created',
            caption: 'Every rule holds, so `build()` calls the private constructor. The request copies the values, including its own copy of the headers.',
            show: ['request'],
            focus: ['builder', 'request'],
            activeEdges: ['b-r'],
            packets: [{ path: ['builder', 'request'], label: 'new HttpRequest()' }],
            inspect: [{ label: 'request (immutable)', content: 'method        = POST\nurl           = https://api.foodapp.example/orders\nheaders       = {Content-Type=application/json}\nbody          = {"item":"Veg Burger","quantity":2}\ntimeoutMillis = 5000', language: 'text' }],
          },
          {
            title: 'Done with the builder',
            caption: '`build()` returns the request to your code. The builder has done its job and is usually thrown away. The request is complete, valid and unchangeable.',
            focus: ['code', 'request'],
            nodeState: { request: { tone: 'ok', badge: 'valid' } },
            packets: [{ path: ['builder', 'code'], label: 'request', tone: 'response' }],
          },
        ],
      },
    },
    { kind: 'heading', text: 'The code' },
    {
      kind: 'text',
      text: 'Start with the method. The methods are a fixed list, so they get an enum in Java and a union of string literals in TypeScript. That alone ends Friday’s bug: the method is no longer a `String`, so it cannot be swapped with the URL.',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'HttpMethod.java',
      caption: 'The four methods this app uses.',
      code: `public enum HttpMethod {
    GET, POST, PUT, DELETE
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'httpMethod.ts',
          code: `type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';`,
        },
      ],
    },
    {
      kind: 'text',
      text: 'Now the product and its builder. In Java, the builder is a `static` class nested inside `HttpRequest`. Being nested lets it call the private constructor, and lets that constructor read the builder’s private fields. TypeScript has no clean equivalent, so its builder is a separate class, `HttpRequestBuilder`, in the same block. A separate class cannot call a `private` constructor, so the TypeScript constructor stays public, and by convention only the builder calls it.',
    },
    {
      kind: 'text',
      text: 'Two things to notice as you read:\n\n**Defensive copy.** The private constructor copies the headers into a new map that cannot be changed. If the code keeps using the builder afterward, the finished request is not affected.\n\n**Two kinds of check.** Step methods throw `IllegalArgumentException` for a bad single value (`RangeError` in TypeScript); in Java, a `null` fails earlier still, in `Objects.requireNonNull`. `build()` throws `IllegalStateException` when the values do not fit together (a plain `Error` in TypeScript).',
    },
    {
      kind: 'code',
      language: 'java',
      filename: 'HttpRequest.java',
      caption: 'The product with its nested builder.',
      code: `import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

public final class HttpRequest {
    private final HttpMethod method;
    private final String url;
    private final Map<String, String> headers;
    private final String body;
    private final long timeoutMillis;

    private HttpRequest(Builder builder) {
        this.method = builder.method;
        this.url = builder.url;
        this.headers = Collections.unmodifiableMap(new LinkedHashMap<>(builder.headers));
        this.body = builder.body;
        this.timeoutMillis = builder.timeoutMillis;
    }

    public static Builder newBuilder(String url) {
        return new Builder(url);
    }

    public HttpMethod getMethod() {
        return method;
    }

    public String getUrl() {
        return url;
    }

    public Map<String, String> getHeaders() {
        return headers;
    }

    public Optional<String> getBody() {
        return Optional.ofNullable(body);
    }

    public long getTimeoutMillis() {
        return timeoutMillis;
    }

    @Override
    public String toString() {
        return method + " " + url + " " + headers
                + " body=" + getBody().orElse("(none)")
                + " timeout=" + timeoutMillis + "ms";
    }

    public static final class Builder {
        private final String url;
        private HttpMethod method = HttpMethod.GET;
        private final Map<String, String> headers = new LinkedHashMap<>();
        private String body;
        private long timeoutMillis = 10_000;

        private Builder(String url) {
            this.url = Objects.requireNonNull(url, "url");
        }

        public Builder method(HttpMethod method) {
            this.method = Objects.requireNonNull(method, "method");
            return this;
        }

        public Builder header(String name, String value) {
            if (name.isBlank()) {
                throw new IllegalArgumentException("header name is blank");
            }
            headers.put(name, Objects.requireNonNull(value, "value"));
            return this;
        }

        public Builder body(String body) {
            this.body = Objects.requireNonNull(body, "body");
            return this;
        }

        public Builder timeoutMillis(long timeoutMillis) {
            if (timeoutMillis <= 0) {
                throw new IllegalArgumentException("timeout must be positive: " + timeoutMillis);
            }
            this.timeoutMillis = timeoutMillis;
            return this;
        }

        public HttpRequest build() {
            if (!url.startsWith("https://") && !url.startsWith("http://")) {
                throw new IllegalStateException("url must start with http:// or https://: " + url);
            }
            boolean hasBody = body != null;
            if (hasBody && (method == HttpMethod.GET || method == HttpMethod.DELETE)) {
                throw new IllegalStateException(method + " request cannot have a body");
            }
            if (!hasBody && (method == HttpMethod.POST || method == HttpMethod.PUT)) {
                throw new IllegalStateException(method + " request needs a body");
            }
            return new HttpRequest(this);
        }
    }
}`,
      alternatives: [
        {
          language: 'ts',
          filename: 'httpRequest.ts',
          code: `class HttpRequest {
  private readonly method: HttpMethod;
  private readonly url: string;
  private readonly headers: ReadonlyMap<string, string>;
  private readonly body: string | null;
  private readonly timeoutMillis: number;

  // Called only by HttpRequestBuilder.build().
  constructor(
    method: HttpMethod,
    url: string,
    headers: ReadonlyMap<string, string>,
    body: string | null,
    timeoutMillis: number,
  ) {
    this.method = method;
    this.url = url;
    this.headers = new Map(headers);
    this.body = body;
    this.timeoutMillis = timeoutMillis;
  }

  static newBuilder(url: string): HttpRequestBuilder {
    return new HttpRequestBuilder(url);
  }

  getMethod(): HttpMethod {
    return this.method;
  }

  getUrl(): string {
    return this.url;
  }

  getHeaders(): ReadonlyMap<string, string> {
    return this.headers;
  }

  getBody(): string | null {
    return this.body;
  }

  getTimeoutMillis(): number {
    return this.timeoutMillis;
  }

  toString(): string {
    const headers = [...this.headers].map(([name, value]) => \`\${name}=\${value}\`).join(', ');
    return \`\${this.method} \${this.url} {\${headers}} body=\${this.body ?? '(none)'} timeout=\${this.timeoutMillis}ms\`;
  }
}

class HttpRequestBuilder {
  private readonly url: string;
  private methodValue: HttpMethod = 'GET';
  private readonly headers = new Map<string, string>();
  private bodyValue: string | null = null;
  private timeoutValue = 10_000;

  constructor(url: string) {
    this.url = url;
  }

  method(method: HttpMethod): HttpRequestBuilder {
    this.methodValue = method;
    return this;
  }

  header(name: string, value: string): HttpRequestBuilder {
    if (name.trim() === '') {
      throw new RangeError('header name is blank');
    }
    this.headers.set(name, value);
    return this;
  }

  body(body: string): HttpRequestBuilder {
    this.bodyValue = body;
    return this;
  }

  timeoutMillis(timeoutMillis: number): HttpRequestBuilder {
    if (!Number.isInteger(timeoutMillis) || timeoutMillis <= 0) {
      throw new RangeError(\`timeout must be positive: \${timeoutMillis}\`);
    }
    this.timeoutValue = timeoutMillis;
    return this;
  }

  build(): HttpRequest {
    if (!this.url.startsWith('https://') && !this.url.startsWith('http://')) {
      throw new Error(\`url must start with http:// or https://: \${this.url}\`);
    }
    const hasBody = this.bodyValue !== null;
    const method = this.methodValue;
    if (hasBody && (method === 'GET' || method === 'DELETE')) {
      throw new Error(\`\${method} request cannot have a body\`);
    }
    if (!hasBody && (method === 'POST' || method === 'PUT')) {
      throw new Error(\`\${method} request needs a body\`);
    }
    return new HttpRequest(method, this.url, this.headers, this.bodyValue, this.timeoutValue);
  }
}`,
        },
      ],
    },
    {
      kind: 'text',
      text: '`build()` reads the whole order, like the pizza shop: first the URL, then the two body rules. RFC 9110, the HTTP standard, says that content in a GET request "has no generally defined semantics", and that a client should not send it unless the server has said it supports it. It says the same about DELETE, so this builder refuses a body for both. Requiring a body for POST and PUT is this app’s own rule.\n\nIn TypeScript, fields such as `methodValue` are named differently from the step methods, because a class cannot have a field and a method with the same name.',
    },
    {
      kind: 'text',
      text: 'Here is the builder in use. Compare the first call with the telescoping version: every value is named, the order of the steps doesn’t matter, and anything you skip keeps its default.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'Readable calls, defaults, and a request that is refused before it exists.',
      code: `HttpRequest order = HttpRequest.newBuilder("https://api.foodapp.example/orders")
        .method(HttpMethod.POST)
        .header("Content-Type", "application/json")
        .body("{\\"item\\":\\"Veg Burger\\",\\"quantity\\":2}")
        .timeoutMillis(5000)
        .build();
System.out.println(order);

HttpRequest menu = HttpRequest.newBuilder("https://api.foodapp.example/menu").build();
System.out.println(menu);

try {
    HttpRequest.newBuilder("https://api.foodapp.example/menu").body("{}").build();
} catch (IllegalStateException e) {
    System.out.println("Refused: " + e.getMessage());
}
// POST https://api.foodapp.example/orders {Content-Type=application/json} body={"item":"Veg Burger","quantity":2} timeout=5000ms
// GET https://api.foodapp.example/menu {} body=(none) timeout=10000ms
// Refused: GET request cannot have a body`,
      alternatives: [
        {
          language: 'ts',
          code: `const order = HttpRequest.newBuilder('https://api.foodapp.example/orders')
  .method('POST')
  .header('Content-Type', 'application/json')
  .body('{"item":"Veg Burger","quantity":2}')
  .timeoutMillis(5000)
  .build();
console.log(order.toString());

const menu = HttpRequest.newBuilder('https://api.foodapp.example/menu').build();
console.log(menu.toString());

try {
  HttpRequest.newBuilder('https://api.foodapp.example/menu').body('{}').build();
} catch (e) {
  if (e instanceof Error) {
    console.log(\`Refused: \${e.message}\`);
  }
}
// POST https://api.foodapp.example/orders {Content-Type=application/json} body={"item":"Veg Burger","quantity":2} timeout=5000ms
// GET https://api.foodapp.example/menu {} body=(none) timeout=10000ms
// Refused: GET request cannot have a body`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The menu request set only the URL, so it got GET and 10 seconds for free. The third request never existed: `build()` saw a body on a GET and refused it.\n\nAnd Friday’s bug? `newBuilder("POST")` still compiles, but `build()` refuses it the first time the line runs: "url must start with http:// or https://: POST". **A builder turns a silent mistake into a loud one, long before 9:40 pm on a Friday.**',
    },
    {
      kind: 'diagram',
      diagram: {
        title: 'Mistakes the builder refuses',
        width: 800,
        height: 320,
        nodes: [mCode, mBuilder],
        edges: [{ id: 'c-b', from: 'code', to: 'builder' }],
        steps: [
          {
            title: 'A menu request with a body',
            caption: 'Three mistakes, three refusals. First, your code starts a builder for the menu URL. The method stays at its default, GET.',
            focus: ['code', 'builder'],
            activeEdges: ['c-b'],
            packets: [{ path: ['code', 'builder'], label: 'newBuilder(url)' }],
            inspect: [{ label: 'builder', content: 'url           = https://api.foodapp.example/menu\nmethod        = GET      (default)\nbody          = null', language: 'text' }],
          },
          {
            title: 'Add a body',
            caption: '`body("{}")` stores the body and returns the builder. Nothing checks it yet: the method could still change on the next line.',
            focus: ['code', 'builder'],
            activeEdges: ['c-b'],
            packets: [
              { path: ['code', 'builder'], label: 'body("{}")' },
              { path: ['builder', 'code'], label: 'this', tone: 'response', delay: 1 },
            ],
            inspect: [{ label: 'builder (changed)', content: 'body          = {}', language: 'text' }],
          },
          {
            title: 'build() reads the whole order',
            caption: 'Your code calls `build()`. Now every value is final, so the builder checks how they fit together. A GET with a body breaks a rule.',
            focus: ['code', 'builder'],
            activeEdges: ['c-b'],
            nodeState: { builder: { tone: 'busy', badge: 'checking' } },
            packets: [{ path: ['code', 'builder'], label: 'build()' }],
            inspect: [{ label: 'Checks', content: 'url starts with https://      ok\nno body on GET or DELETE      fails: GET has a body', language: 'text' }],
          },
          {
            title: 'Refused before it exists',
            caption: '`build()` throws `IllegalStateException` instead of calling the constructor. No request object was created, so none can be sent.',
            focus: ['code', 'builder'],
            activeEdges: ['c-b'],
            nodeState: { builder: { tone: 'error', badge: 'refused' } },
            packets: [{ path: ['builder', 'code'], label: 'exception', tone: 'error' }],
            inspect: [{ label: 'Console', content: 'Refused: GET request cannot have a body', language: 'text' }],
          },
          {
            title: 'A bad value fails at its own step',
            caption: 'A rule about one value does not wait for `build()`. `timeoutMillis(0)` throws `IllegalArgumentException` at once, so the error points at the exact call that caused it.',
            focus: ['code', 'builder'],
            activeEdges: ['c-b'],
            nodeState: { builder: { tone: 'error', badge: 'refused' } },
            packets: [
              { path: ['code', 'builder'], label: 'timeoutMillis(0)' },
              { path: ['builder', 'code'], label: 'exception', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Exception message', content: 'timeout must be positive: 0', language: 'text' }],
          },
          {
            title: 'Friday’s line, with a builder',
            caption: 'Now Friday’s mistake: the method passed where the URL belongs. It still compiles, because both are strings. With the old constructor, this line ran silently and sent orders to `POST`.',
            focus: ['code', 'builder'],
            activeEdges: ['c-b'],
            packets: [{ path: ['code', 'builder'], label: 'newBuilder("POST")' }],
            inspect: [{ label: 'builder', content: 'url           = POST\nmethod        = GET      (default)', language: 'text' }],
          },
          {
            title: 'Caught the first time it runs',
            caption: 'The first check in `build()` is the URL. "POST" does not start with http:// or https://, so `build()` throws.',
            focus: ['code', 'builder'],
            activeEdges: ['c-b'],
            nodeState: { builder: { tone: 'error', badge: 'refused' } },
            packets: [
              { path: ['code', 'builder'], label: 'build()' },
              { path: ['builder', 'code'], label: 'exception', tone: 'error', delay: 1 },
            ],
            inspect: [{ label: 'Exception message', content: 'url must start with http:// or https://: POST', language: 'text' }],
          },
          {
            title: 'Loud, not silent',
            caption: 'None of these requests exists. Each mistake stopped at the builder with a clear message, the first time the line ran, long before 9:40 pm on a Friday.',
            focus: ['code', 'builder'],
            activeEdges: ['c-b'],
            nodeState: { builder: { tone: 'ok', badge: 'nothing built' } },
          },
        ],
      },
    },
    {
      kind: 'think',
      question: 'Why does `build()` check "no body on a GET request", instead of `body()` checking it when the body is set?',
      answer: 'Because the steps can come in any order. When `body()` runs, the method may still be the default GET, with `method(POST)` coming on the next line. Checking there would reject valid code. A rule that involves two values can only be checked once both are final, and that moment is `build()`: the Place order tap. Rules about one value, such as a positive timeout, belong in their own step, so the error points at the exact call that caused it.',
    },
    { kind: 'heading', text: 'The original form: a director and several builders' },
    {
      kind: 'text',
      text: 'The *Design Patterns* version has two extra ideas. First, the builder is an interface with several implementations, each producing a different **representation** from the same steps: one builder could produce an `HttpRequest` object, another a `curl` command line for the logs.\n\nSecond, a **director** is an object that knows a useful sequence of steps and runs it against any builder, like a Repeat last order button. A `placeOrder(builder, json)` method would always set POST, the JSON header and the body. The director is optional; refactoring.guru notes that client code can call the builder’s steps directly. You will meet this form less often: it fits when one recipe must produce several different outputs.',
    },
    { kind: 'heading', text: 'When to use it, and when not' },
    {
      kind: 'table',
      columns: ['Use a builder when', 'Use something simpler when'],
      rows: [
        ['A constructor would need four or more parameters, several of them optional', 'There are two or three required values: a constructor (or a Java record) is clearer'],
        ['You want the result immutable, but it is assembled in steps', 'The object is meant to change over time anyway'],
        ['Some rules involve several values and must hold before the object exists', 'There are no rules worth checking'],
        ['Callers mostly set different subsets of the options', 'TypeScript: an options object gives named, optional values with less code'],
      ],
    },
    {
      kind: 'text',
      text: 'The cost is a second class that mirrors the product’s fields, which must be kept in step when a field is added. A builder can also be called with a required step forgotten. Here, the required URL is a parameter of `newBuilder`, so it cannot be forgotten.',
    },
    { kind: 'heading', text: 'In real libraries' },
    {
      kind: 'callout',
      tone: 'real-world',
      title: 'Java’s own HttpRequest',
      text: 'The JDK’s HTTP client, in `java.net.http`, uses the same idea. Its documentation says: "An `HttpRequest` builder is obtained from one of the `newBuilder` methods." The builder has step methods such as `uri`, `header`, `timeout`, `GET()` and `POST(…)`, and the default method is GET. Its `build()` throws `IllegalStateException` "if a URI has not been set", a check our builder avoids by making the URL a parameter of `newBuilder`. The result is immutable: "Once built an `HttpRequest` is immutable, and can be sent multiple times."',
    },
    {
      kind: 'text',
      text: 'Here is the real one, next to the closest TypeScript equivalent. The Java code writes `java.net.http.HttpRequest` in full only because our own class has the same name. In TypeScript, the standard `Request` class takes an **options object** instead: one object whose named properties play the role of the steps.',
    },
    {
      kind: 'code',
      language: 'java',
      caption: 'The JDK’s builder (Java), and the Fetch API’s options object (TypeScript).',
      code: `import java.net.URI;
import java.net.http.HttpRequest.BodyPublishers;
import java.time.Duration;

java.net.http.HttpRequest request = java.net.http.HttpRequest
        .newBuilder(URI.create("https://api.foodapp.example/orders"))
        .header("Content-Type", "application/json")
        .timeout(Duration.ofSeconds(5))
        .POST(BodyPublishers.ofString("{\\"item\\":\\"Veg Burger\\"}"))
        .build();
System.out.println(request.method() + " " + request.uri());
// POST https://api.foodapp.example/orders`,
      alternatives: [
        {
          language: 'ts',
          code: `const request = new Request('https://api.foodapp.example/orders', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ item: 'Veg Burger' }),
  signal: AbortSignal.timeout(5000),
});
console.log(\`\${request.method} \${request.url}\`);
// POST https://api.foodapp.example/orders`,
        },
      ],
    },
    {
      kind: 'text',
      text: '**What just happened.** The JDK version has our shape: `newBuilder`, named steps, `build()`. Its `POST(…)` takes the body as its argument, so the method and its body are set together. The TypeScript version passed the same choices as named properties, with `AbortSignal.timeout(5000)` as the timeout.\n\nOptions objects are the everyday answer in TypeScript: object literals with named, optional properties cover most of what a builder gives Java. A builder still pays off when an object is assembled across several places or steps, or when you want a chainable API, as many query builders offer.',
    },
    { kind: 'heading', text: 'Related patterns' },
    {
      kind: 'list',
      items: [
        '**[Abstract Factory](lesson:abstract-factory)**: returns finished products immediately, while a builder lets you take several steps before the product exists.',
        '**[Factory Method](lesson:factory-method)**: decides *which* class to create. Builder decides *how* to assemble one object.',
        '**[Composite](lesson:composite)**: builders are handy for assembling tree structures, because steps can add children one at a time.',
        '**[Prototype](lesson:prototype)**: the next lesson. The JDK builder’s `copy()` method, which duplicates a builder so you can change the copy, is a small prototype.',
      ],
    },
  ],
  takeaways: [
    'Builder replaces long constructors with named steps: required values go to `newBuilder`, optional values get defaults and their own methods.',
    'Step methods return the builder itself, so calls chain. Each step checks its own value.',
    '`build()` checks rules that involve several values, then calls the private constructor. An object that exists is always valid.',
    'The product can be immutable even though it is assembled step by step: the builder takes the order, the constructor only bakes it.',
    'Java’s `java.net.http.HttpRequest.newBuilder()` uses this design. In TypeScript, an options object often does the same job.',
  ],
  explainIt:
    'Builder solves the problem of objects with many optional parts, where constructors telescope and positional arguments are easy to swap. It works like ordering a pizza in an app: pick the pizza, tap choices in any order, and the shop checks the whole order when you place it. The product keeps a private constructor and immutable fields, and a nested builder collects values through named, chainable methods with defaults. Required values, like a request’s URL, go to `newBuilder`. Each step validates its own value, and `build()` validates combinations, such as no body on a GET, before creating the object. Java’s own `HttpRequest.newBuilder()` works this way, and in TypeScript an options object is often the lighter choice.',
  references: [
    {
      title: 'Builder',
      url: 'https://refactoring.guru/design-patterns/builder',
      source: 'Refactoring.Guru',
      note: 'An illustrated walkthrough, including the telescoping constructor problem and the optional director.',
    },
    {
      title: 'Interface HttpRequest.Builder',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.net.http/java/net/http/HttpRequest.Builder.html',
      source: 'Java SE 21 API documentation',
      note: 'A production builder in the JDK: its step methods, defaults and what `build()` checks.',
    },
    {
      title: 'Effective Java, 3rd Edition',
      url: 'https://www.informit.com/store/effective-java-9780134686097',
      source: 'InformIT (Pearson)',
      note: 'The book page with its table of contents. Item 2 is the classic argument for builders over telescoping constructors and setters.',
    },
    {
      title: 'RFC 9110: HTTP Semantics',
      url: 'https://www.rfc-editor.org/rfc/rfc9110',
      source: 'IETF',
      note: 'Sections 9.3.1 and 9.3.5 explain why content in a GET or DELETE request is a bad idea.',
    },
  ],
});
