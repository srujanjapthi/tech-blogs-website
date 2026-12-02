# Authoring Guide

How to write lessons, diagrams and labs for Blueprint. Read this before adding or changing content.
The reference lesson is `src/content/tracks/hld/01-foundations/client-server.ts`. Match its quality and structure.

---

## 1. Teaching principles

1. **One small step at a time, no hidden prerequisites.** If explaining A needs B, B must already be taught in an earlier lesson, or explained right there in plain words before A is used (one or two sentences is often enough, plus a forward link if B gets a full lesson later). This applies to diagram captions, inspect panels and node `info` too, not just paragraphs. Each lesson introduces one concept and assumes only what earlier lessons taught. Read the module manifests (`src/content/tracks/<course>/*/index.ts`) to see what comes before and after. Never use a term before the lesson that introduces it. If you must mention it, explain it in one line and link forward: "(covered in [Sharding](lesson:sharding))".
2. **Problem first.** Start with the situation that makes the concept necessary ("one server is overloaded…"), then introduce the idea as the fix.
3. **Show, then tell.** Each core mechanism is a step-by-step diagram. **One step = one interaction or one state change.** For example: client sends request → server runs code → server queries database → database returns row → server responds with status + data → client renders. Never cram two hops into one step unless they are genuinely simultaneous.
4. **Show the real data.** When something travels or changes, add an `inspect` panel with the actual HTTP request, SQL, JSON, cache entry, log line or message. Keep it realistic and correct.
5. **Let them play.** Where a concept has a "what if I change this?" quality (capacity, rates, failures, policies), use or build a lab.
6. **Close the loop.** End with `takeaways` (3–6) and `explainIt`: a 3–5 sentence script (up to 8 for a design or project) the learner could say out loud in a design review or interview.

## 2. Accuracy rules (non-negotiable)

Learners trust this material. A wrong fact is worse than a missing one.

- State only what you are certain is correct. If you are not sure about a detail, leave it out.
- Protocol details must be exact: HTTP methods/status codes/headers, TLS 1.3 (1-RTT handshake; 0-RTT resumption), TCP 3-way handshake, DNS resolution order (browser cache → OS → recursive resolver → root → TLD → authoritative), SQL syntax, isolation level anomalies, Raft terms/elections, etc.
- Numbers are approximate and labelled as such ("about", "roughly", "~"). Use widely accepted orders of magnitude (e.g. memory read ~100 ns, SSD random read ~100 µs (tens to low hundreds), same-datacenter round trip ~0.5 ms, cross-continent round trip ~100–150 ms).
- When you simplify, say so ("Simplified: real systems also…").
- **Real-world examples are encouraged**, because they make concepts concrete: name well-known systems that run at scale (Netflix, Discord, Stripe, WhatsApp, Uber, Google, Amazon, Cloudflare, LinkedIn, Instagram…). Rules:
  - Only use facts the company itself has published (engineering blog, conference talk, research paper, official docs), or that are documented in widely cited sources. If you cannot point to such a source, do not use the example.
  - Attribute and date them: "Discord has written that in 2017 it moved messages to Cassandra", "Stripe's API accepts an `Idempotency-Key` header". Numbers must come from the source and say when ("about 2 million connections per server, as WhatsApp described in 2012").
  - Never present a guess about internals as fact. Never invent figures.
  - Use the `real-world` callout for these, or weave a short mention into the text.
- Case-study projects say "Notion-like", "Vercel-like": designs *in the style of* the product, not claims about its internals.
- Trade-offs must be honest: every technique has a cost. Say what it is.
- Use correct terminology and introduce synonyms when the industry uses several (e.g. "sharding (also called partitioning)").

## 3. Writing style

- Plain, professional English. Short sentences. Second person ("you") is fine.
- **Keep it simple.** One idea per sentence; aim for under 25 words. Paragraphs of 3–5 sentences. Define a term in its own short sentence ("A quorum is a majority of the replicas.") instead of a long parenthetical, and never stack parentheses. Use an everyday word when it is just as accurate. The validator enforces a hard limit of 45 words per sentence and 130 per paragraph (`npx vitest run src/content/readability.test.ts`).
- Explain every term on first use. Prefer concrete examples (user 42, `GET /users/42`) over abstractions.
- No hype or filler. Avoid: "delve", "robust", "seamless", "leverage", "cutting-edge", "in today's world", "game-changer", "it's important to note".
- **Do not use em dashes (—) or en dashes as punctuation** in lesson text. Use a colon, comma, parentheses or a new sentence. (En dash in number ranges like "100–150 ms" is fine.)
- No emojis. No exclamation marks. The readability test enforces these three rules (quoted text such as a program's output is exempt from the exclamation rule).
- Inline formatting available everywhere: `**bold**`, `*italic*`, `` `code` ``, `[label](lesson:slug)`, `[label](lesson:track-id/slug)` (a lesson in another course, e.g. `lesson:docker/images-and-containers` or `lesson:system-design/load-balancers`), `[label](https://…)`. No HTML.

## 4. Lesson file

```ts
import { defineLesson } from '@/content/types';

export default defineLesson({
  blocks: [ /* see block kinds below */ ],
  takeaways: ['…', '…', '…'],
  explainIt: '…',
});
```

Metadata (title, summary, level, minutes) lives in the module's `index.ts`, not the lesson file.

### References ("Go deeper")

Optional `references` (2–6 per lesson) are shown after the takeaways as further reading. They are an add-on: the lesson must fully explain every concept without them.

```ts
references: [
  {
    title: 'RFC 9110: HTTP Semantics',
    url: 'https://www.rfc-editor.org/rfc/rfc9110',
    source: 'IETF',
    note: 'The authoritative definition of methods, status codes and headers.',
  },
],
```

- Prefer primary, standard sources: RFCs and specs, the original paper, official documentation, and well-known engineering posts by the company that built the system.
- Every URL must be `https` and must have been opened and checked by the author. Never add a guessed or reconstructed URL.
- `title` matches the source's own title; `source` names the publisher; `note` says in one line why it's worth reading and what level it is.

### Block kinds (`src/content/types.ts`)

| kind | Use for |
|---|---|
| `text` | Paragraphs. Separate paragraphs with a blank line (`\n\n`). |
| `heading` | Section headings inside the lesson (h2). |
| `diagram` | Step-by-step animated diagram (`DiagramSpec`). |
| `lab` | An interactive lab by id (`src/labs/registry.ts`). |
| `callout` | `analogy`, `tip`, `warning`, `note`, `real-world`. Optional `title`. |
| `list` | Bulleted or `ordered` list. |
| `table` | Comparisons. First column renders as a row header. |
| `code` | Code, config, API examples. `language` + optional `caption`. See *Code and commands* below. |
| `terms` | Vocabulary definitions. |
| `think` | A question to pause on, with an answer revealed on request. |

### Code and commands

Code blocks and diagram `inspect` panels are syntax-highlighted (`src/lib/highlight.ts`). The validator rejects unknown languages.

- `language` must be lowercase, one of: `bash` (also `sh`, `shell`, `console`), `dockerfile`, `yaml`, `json`, `java`, `ts` / `typescript` / `js`, `python`, `go`, `sql`, `http`, `nginx`, `hcl`, `lua`, `protobuf`, `graphql`, `redis`, `ini`, `toml`, or `text` / `dns` / `html` (shown plain).
- **Commands with output:** prefix each command line with `$ ` and leave output lines without it. Only `$ ` lines (and their `\` continuation lines) are coloured as commands; the rest renders as plain output. Keep output real: copy the exact column layout a tool prints, trimmed to what matters.
- **Commands only:** no prompt needed; put one command per line and a `#` comment above any that needs explaining.
- Inspect panels detect HTTP messages, SQL, JSON, YAML manifests (`apiVersion:`), Dockerfiles (`FROM ...`) and `$ ` shell sessions automatically. Set `language` on the panel for anything else (for example a Redis command panel stays `text`).
- Prefer complete, runnable snippets with realistic names and versions. Mark sketches clearly as sketches.
- `filename` (optional) shows a file name in the block's header (`'ParkingLot.java'`). `caption` is a short sentence shown above the block.
- **Several languages:** `alternatives: [{ language: 'ts', code: '…', filename: '…' }]` adds language tabs to the block. The reader's choice switches every block on the site and is remembered. Source code gets line numbers automatically.

**Code in the Low-Level Design course**

- Every code block is Java (`language: 'java'`) with a TypeScript alternative (`alternatives: [{ language: 'ts', … }]`). Both versions show the same design with the same names, adapted to each language's idioms (Java `Optional<Spot>` versus TypeScript `Spot | null`, say). Leave out the TypeScript version only when the point is specific to Java (for example `synchronized`), and say so in the text.
- **One class per block.** Each class, interface, enum or record gets its own code block with its `filename` (`ParkingSpot.java`; `parkingSpot.ts` on the TypeScript alternative), as it would live in its own file, and a short explanation before it. Demo code comes last in its own block. Group types in one block only for a genuine reason (a side-by-side before-and-after, or tiny types that mean nothing apart), and say why.
- Java targets Java 21 (records, switch expressions, pattern matching, sealed types and text blocks are fine). Use standard naming: `PascalCase` types, `camelCase` methods and fields, `UPPER_SNAKE_CASE` constants, 4-space indentation, one top-level `public` type per file shown (extra helper types without `public`).
- TypeScript uses strict mode and **erasable syntax only**: no `enum` (use a union of string literals or an `as const` object), no `namespace`, no constructor parameter properties (declare fields and assign them in the constructor). Use 2-space indentation. Use `private` for UML `-` members.
- `src/content/codeSamples.test.ts` compiles every block (Java with `javac --release 21`, TypeScript with `tsc --strict`). A block may use types declared in earlier blocks of the same lesson; a block that declares a name again replaces the earlier version (for before/after refactors). A Java block of plain statements is compiled as a `main` method, so it can be run too. A block that shows only one method out of its class cannot be compiled and is reported as skipped: keep those rare. A TypeScript line that is meant to fail must carry `// @ts-expect-error`; Java samples must always compile.
- Output shown in comments (`// prints 3`) must be real: run the sample and copy what it prints.

### Recommended lesson shape

1. `text`: the problem / motivation in 1–2 short paragraphs.
2. `callout` (`analogy`): an everyday analogy, only if it is accurate.
3. `terms`: the 3–6 words this lesson introduces.
4. `heading` + `text` + `diagram`: the core mechanism, step by step, with `inspect` panels.
5. More `heading` sections for variations, failure cases (a second diagram is often the best way: "what happens when X fails"), trade-offs (`table`), and real-world notes.
6. At least one `think` block.
7. A `lab` where one exists for the topic.
8. `takeaways` + `explainIt`.

Typical length: 8–16 blocks. Advanced lessons and projects can be longer.

## 5. Diagrams (`src/engine/diagram/types.ts`)

```ts
{
  title: 'Loading a user profile',
  width: 800, height: 300,
  nodes: [{ id: 'browser', label: 'Browser', sublabel: 'the client', kind: 'browser', x: 110, y: 150, info: '…' }],
  edges: [{ id: 'b-s', from: 'browser', to: 'server' }],
  groups: [{ id: 'dc', label: 'Data center', x: 300, y: 40, w: 460, h: 220 }],
  steps: [{
    title: 'The request travels to the server',
    caption: 'One or two sentences. What happens and why.',
    focus: ['browser', 'server'],          // others dim
    activeEdges: ['b-s'],                  // highlighted edges
    nodeState: { browser: { tone: 'busy', badge: 'waiting', note: 'one-line note' } },
    packets: [{ path: ['browser', 'server'], label: 'GET /users/42', tone: 'request' }],
    inspect: [{ label: 'HTTP request', content: 'GET /users/42 HTTP/1.1\nHost: api.example.com' }],
    show: ['cache'], hide: ['old-node'],   // cumulative visibility changes
  }],
}
```

**Layout conventions**

- Canvas: `width: 800`, `height` 260–420. Flow left → right: clients on the left, data stores on the right. Use `groups` for boundaries (data center, region, private network).
- Node `x`/`y` are the **centre**. Default size 132 × 56. Keep ≥ 10 units between boxes, ≥ 10 units from the top (badges), and ≥ 24 units at the bottom if a node shows a `note`.
- **Label width:** a node needs `w ≥ 50 + 7.3 × label characters` (13px font). Default width fits about 11 characters. Sublabels need `w ≥ 50 + 6.2 × characters`. Widen the node (`w: 150`) or shorten the text.
- Every edge needs at least 24 units of visible line between the two boxes, or its arrowheads collide. Dense architecture diagrams usually need a taller canvas (420–520) and more rows rather than tightly packed boxes.
- Edge labels must fit within the edge's length. Packet labels ≤ 18 chars. Badges ≤ 16 chars.
- Give **every node an `info`** string: one or two sentences on what it is and why it's there. Learners click nodes to read it.
- Reuse node objects across diagrams in the same lesson by declaring them as constants.
- Use `hidden: true` + a later step's `show` to build the picture up gradually (e.g. "now we add a cache").

**Steps**

- 4–12 steps per diagram (max 14). Caption ≤ 420 characters, ideally 1–2 sentences.
- One interaction per step. Use `delay` (in hops) only to sequence a request and its immediate reply, or to show genuinely parallel work.
- Packet tones: `request` (amber, client → server direction), `response` (green, successful reply), `data` (blue, data moving between internal components or stored), `event` (yellow, async events/messages), `error` (red, failures and error responses).
- `nodeState` tones: `ok`, `warn`, `error`, `busy`. It applies to that step only; repeat it in later steps if the state persists.
- `inspect`: up to 3 panels per step, ≤ 14 lines each, ≤ 64 characters per line.
- Use `loop: true` only for steps that show continuous background traffic.

**Complete diagrams** (every diagram is reviewed against this list)

- Show the whole flow the text describes, end to end. Every request gets its reply (`response` or `error`), or the diagram shows plainly why not (a timeout, a crash, a dropped message). Don't jump over hops the text mentions, and don't stop halfway.
- Show the cases the lesson teaches: the main path and the important failure or edge cases the text explains (a cache miss as well as a hit, a retry, a failover, a full queue, a lock already held). Add steps when the diagram stays readable; otherwise add a short second diagram beside the text that discusses that case. Don't invent cases the text doesn't teach.
- Every node, group and edge on the canvas takes part in at least one step, or it's removed.
- Step 1 says what the reader is looking at and what's about to happen. The last step lands the result in a sentence or two.
- Names, numbers and the order of events match the prose, code and inspect panels. When a value changes, a badge, note or panel shows it at that step.
- Pattern lessons that compare "before" and "after" in the text show both.

**Behaviour you get for free** (don't fight it): on narrow screens each step scrolls the canvas sideways to its focus nodes and packets; a node's new `nodeState` appears when the packet heading to it lands, not before; with reduced motion, packets are drawn once, still, with their labels. `DiagramPlayer` takes an optional `fitWidth` that shrinks the whole drawing to the player width instead of scrolling: use it only for small diagrams, since large ones become unreadable on phones.

**UML class diagrams (low-level design)**

Give a node `members` and it draws as a UML class box instead of an icon box. Use `kind: 'class'` for classes and interfaces, and `kind: 'object'` for running objects (instances) in plain boxes.

```ts
nodes: [
  { id: 'method', label: 'PaymentMethod', kind: 'class', stereotype: 'interface', x: 600, y: 80,
    members: ['+ pay(amount: Money): Receipt'], info: '…' },
  { id: 'card', label: 'CardPayment', kind: 'class', x: 600, y: 300,
    members: ['- cardNumber: string', '---', '+ pay(amount: Money): Receipt'], info: '…' },
  { id: 'order', label: 'Order', kind: 'class', x: 220, y: 300,
    members: ['- items: OrderItem[]', '---', '+ total(): Money'], info: '…' },
],
edges: [
  { id: 'card-method', from: 'card', to: 'method', relation: 'implements' },
  { id: 'order-method', from: 'order', to: 'method', relation: 'dependency' },
],
```

- Members use UML notation: `+` public, `-` private, `#` protected, `~` package; `name: Type` for fields, `name(param: Type): ReturnType` for methods. A line of exactly `'---'` separates fields from methods. Write `static` or `abstract` after the visibility sign (`'+ static getInstance(): Config'`, `'+ abstract area(): number'`): the box drops the word and draws the UML styling instead (static underlined, abstract in italics). Explain that notation where a lesson first uses it.
- `stereotype`: `interface`, `abstract` (the name is drawn in italics, as UML does), `enum`. Leave it out for normal classes.
- The box sizes itself: width from the longest line (about 6.6 units per character), height from the line count. Leave out `w`/`h` unless boxes must line up. At most 12 members per box: show only what the step needs.
- `relation` on an edge picks the UML line and arrowhead. The direction matters:
  - `inherits`: from child to parent. Solid line, hollow triangle at the parent.
  - `implements`: from class to interface. Dashed line, hollow triangle at the interface.
  - `composition`: from whole to part. Filled diamond at the whole. The part cannot exist without the whole.
  - `aggregation`: from whole to part. Hollow diamond at the whole. The part can exist on its own.
  - `association`: from the class that holds the reference to the one it refers to. Open arrowhead.
  - `dependency`: from the user to the thing it uses briefly (a parameter, a local variable). Dashed line, open arrowhead.
- `fromLabel` / `toLabel` print multiplicity near each end (`'1'`, `'0..1'`, `'*'`, `'1..*'`). An edge with multiplicities needs at least 60 units of visible line, and any UML relation edge at least 36 (the validator checks both).
- Class boxes are taller than icon nodes. Plan the canvas in rows: parents and interfaces at the top, children below, with at least 60 units between rows so the triangles have room. Use a canvas height of 360 to 520.
- Behavior over time (who calls whom) uses `kind: 'object'` nodes labelled like `order: Order` with `packets` for method calls (`label: 'pay(250)'`) and `response` packets for return values. State machines use one node per state and edges labelled with the event that causes each transition.

## 6. Labs (`src/labs/`)

A lab is a small, self-contained simulation the learner plays with. Existing labs: `load-balancer`, `cache`. Study `src/labs/load-balancer/` and `src/labs/cache/` before writing one.

Structure:

```
src/labs/<name>/
  <name>Model.ts or simulation.ts   pure TypeScript model, no React (deterministic, testable)
  <name>.test.ts                     unit tests for the model, including that every "thing to try" is achievable
  <Name>Lab.tsx                      default-export React component built from the kit
  <Name>Lab.module.css               only if the kit classes are not enough
```

Rules:

- Build the UI from `src/labs/kit` (`LabFrame`, `Slider`, `Segmented`, `Toggle`, `LabButton`, `Stat`, `Sparkline`, `Meter`, `Narration`, `Missions`, `SimCanvas`, `SimNode`, `SimDot`, `SimLine`, `labStyles`). Colours only via CSS variables from `src/styles/tokens.css`. No hard-coded colours.
- Drive time with `useSimulationClock(onFrame, running)` and pause when off-screen with `useInView`. Respect `usePrefersReducedMotion()` (resolve instantly instead of animating).
- Use `createRandom(seed)` for randomness so behaviour is repeatable.
- `Narration` explains what is happening *right now* in one or two plain sentences. It is the most important teaching element of a lab. Pass it to `LabFrame`'s `narration` prop, which places it directly under the stage and reserves its height (`narrationLines`, default 2, doubled on phones) so changing text never moves the layout.
- `LabFrame` props: `title`, `goal`, `stage`, `controls`, optional `readout`, `onReset`, `narration`, `narrationLines`, `help` with `helpLabel` (longer instructions behind a disclosure under the goal, so the lab stays short) and `stageAnchor` (`'start' | 'center' | 'end'`: which part of a wide stage is in view first on a phone; anchor to where the action is).
- A lab never changes height while it runs or when the learner clicks: reserve space for anything that appears later (wrap changing parts in `StableHeight` from the kit), and never scroll the page.
- `Missions` ("Things to try") are 3–5 experiments that tick themselves off when the learner actually causes the behaviour. Each must be achievable; prove it in the model's tests.
- Interactive SVG elements must be keyboard accessible (`SimNode` with `onClick` already is).
- No new dependencies. No `dangerouslySetInnerHTML`. No network calls.
- Register in `src/labs/registry.ts`, then reference it from a lesson with `{ kind: 'lab', lab: '<id>' }`.
- In development, `/dev/labs` renders every registered lab.

## 7. Validation

```bash
npm run typecheck                         # TypeScript
npm run validate                          # every lesson + diagram
npx vitest run src/content -t "<module-id>"   # one module, e.g. -t "foundations"
npm test                                  # everything, including lab models
```

The validator (`src/content/validate.ts`) catches: unknown/duplicate ids, references to hidden or missing nodes, overlapping or off-canvas nodes, labels too long for their boxes, oversized captions and panels, unbalanced inline formatting, HTML in text, broken lesson links, lessons without a diagram or lab, and malformed tables. It cannot check facts: that is the author's job.

## 8. Adding a new course

1. Create `src/content/tracks/<course>/index.ts` exporting a `Track`, with modules in sub-folders like the HLD course.
2. Add it to `TRACKS` in `src/content/registry.ts`.

Current courses: `system-design` (`tracks/hld/`), `low-level-design` (`tracks/lld/`), `docker` (`tracks/docker/`), `kubernetes` (`tracks/kubernetes/`). Each course must stand on its own: explain prerequisites in place, and link to another course's lesson with `lesson:track-id/slug` when a learner may want the background.

Routing, navigation, progress tracking and validation pick it up automatically.
