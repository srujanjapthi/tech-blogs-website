# Blueprint

Learn system design one small step at a time. Every concept is an animated, step-by-step diagram you can move through forwards and backwards, and the key ideas come with interactive labs you can push until they break.

Four courses so far:

- **System Design (HLD)**: 70 lessons in 9 modules, from "what happens when you open a website" to complete designs of a news feed, a chat app, a deployment platform, a collaborative workspace, an AI chat assistant, a cloud code editor and an API client.
- **Low-Level Design**: 86 lessons in 14 modules, from classes and objects, UML and the SOLID principles, through all 23 classic design patterns and the common ones beyond them, clean code and concurrency, to 22 complete projects (LRU cache, parking lot, elevator system, movie ticket booking, digital wallet and more). Every code sample is in Java with a TypeScript tab, and every sample is compiled by the test suite.
- **Docker**: 18 lessons in 4 modules, from the problem containers solve, through how Docker works inside Linux (namespaces, cgroups, layers, containerd and runc), to small and safe images and a complete multi-container project.
- **Kubernetes**: 23 lessons in 5 modules, from the cluster architecture and control loops, through workloads, networking, storage, scheduling and autoscaling, to access control, debugging, GitOps and a full production deployment.

Every lesson explains its prerequisites before using them, uses real-world examples from systems that run at scale (each checked against its published source), ends with "Go deeper" references to standard sources, and is checked automatically for plain English.

Reading tools: search across every course (Ctrl/⌘+K or `/`); hover previews on links between lessons, with each lesson's key points; "Builds on" and "Where this comes up next" to connect lessons; an "On this page" outline that highlights the section you jump to; "Continue reading" from where you stopped; a resizable, collapsible sidebar (Ctrl/⌘+\); editor-style code blocks with line numbers, language tabs (the choice is remembered site-wide) and syntax highlighting, and data panels that mark what each diagram step changed; a selection menu (copy, search, or copy a link to the exact passage); and "Copy lesson" as Markdown.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then build static files into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | TypeScript only |
| `npm run validate` | Validate every lesson, diagram and lab reference |
| `npm test` | All tests: content validation, readability, code samples (needs a JDK 21+ on the PATH for the Java samples; without one they are skipped with a warning), lab simulation models, engine, search |
| `npm run gen:search` | Regenerate the index of lesson terms, sections and links between lessons (a test fails when it is stale) |

In development, `/dev/labs` shows every interactive lab on one page.

## Why it's built this way

- **Static, no backend.** Everything is pre-built HTML, CSS and JavaScript served from a CDN. It costs close to nothing to host, has no servers to keep alive and very little attack surface. Learner progress is stored in the browser (`localStorage`). A backend only becomes worth it for accounts or cross-device progress sync.
- **Content is data.** Lessons are typed TypeScript objects (`Track → Module → Lesson → blocks`), not hand-written pages. The UI renders them, and an automated validator checks them.
- **One animation engine.** Diagrams are declarative: nodes, edges and an ordered list of steps that say what changes. The engine replays the steps, so authors never write animation code.
- **Labs are models plus views.** Each lab is a pure, unit-tested simulation with a thin React view built from a shared kit.

## Stack

Vite, React 19, TypeScript (strict), React Router, CSS Modules with design tokens, and Vitest. There is no UI framework and no animation library; diagrams are plain SVG driven by `requestAnimationFrame`.

## Project structure

```
src/
  app/                 Router and page layout
  content/
    types.ts           Content model (Track, Module, Lesson, Block)
    registry.ts        All courses; add new courses here
    validate.ts        Content validator (run by `npm run validate`)
    codeSamples.test.ts  Compiles the Low-Level Design code samples (javac and tsc)
    tracks/hld/        System Design course: one folder per module
    tracks/lld/        Low-Level Design course
  engine/diagram/      Step-by-step diagram engine (types, geometry, timeline, SVG renderer, player)
  labs/
    kit/               Shared lab UI: frame, controls, stats, charts, SVG primitives, clock
    registry.ts        All labs, lazy-loaded
    <lab-name>/        One folder per lab: model + tests + view
  features/            Pages: home, course, lesson, progress, theme
  lib/                 Safe inline text formatter, storage helpers, hooks
  styles/              Design tokens and global styles
docs/AUTHORING.md      How to write lessons, diagrams and labs (read before adding content)
```

## Adding content

- **A lesson:** add an entry to the module's `index.ts` and a lesson file next to it. See [docs/AUTHORING.md](docs/AUTHORING.md).
- **A lab:** create `src/labs/<name>/`, register it in `src/labs/registry.ts`, and reference it from a lesson.
- **A new course** (for example CI/CD or AI concepts): create `src/content/tracks/<course>/index.ts` and add it to `TRACKS` in `src/content/registry.ts`. Routing, navigation, progress and validation pick it up automatically.

Run `npm run validate` before committing. It catches broken references, overlapping or off-canvas diagram nodes, labels that don't fit, oversized steps, unbalanced formatting and broken lesson links.

## Deployment

`npm run build` produces a static site in `dist/`. Deploy it to any static host:

- **Netlify / Cloudflare Pages:** `public/_headers` (security headers, long caching for hashed assets) and `public/_redirects` (single-page-app fallback) are included.
- **Vercel:** `vercel.json` contains the same headers and rewrite.

## Security

- No HTML is ever injected: lesson text goes through a small formatter that builds React elements directly. There is no `dangerouslySetInnerHTML`.
- External links must be `https://` and open with `rel="noopener noreferrer"`. Other schemes such as `javascript:` render as plain text.
- A strict Content-Security-Policy (`script-src 'self'`, `style-src 'self'`, no inline scripts, `frame-ancestors 'none'`) plus `nosniff`, a referrer policy, a permissions policy and HSTS. The theme-flash script is an external file so no inline script is needed.
- Data read from `localStorage` is validated before use, and storage failures are handled quietly.
- Few runtime dependencies (React, React DOM, React Router), which keeps the supply-chain surface small.
