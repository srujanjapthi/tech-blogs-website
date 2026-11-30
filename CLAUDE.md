# Blueprint: working notes

Static React + TypeScript site for learning system design through step-by-step animated diagrams and interactive labs. See README.md for the overview.

- Before writing or editing lessons, diagrams or labs, read `docs/AUTHORING.md` and follow it (accuracy rules, one interaction per diagram step, style rules, layout conventions).
- Reference lesson: `src/content/tracks/hld/01-foundations/client-server.ts`.
- Interactivity means labs and step-through diagrams. Do not add points, badges, ranks or quiz checkpoints.
- Colours only from `src/styles/tokens.css`. No new runtime dependencies without a strong reason. Never use `dangerouslySetInnerHTML`.
- Checks before finishing any change: `npm run typecheck`, `npm test` (includes `npm run validate`), `npm run build`.
- `/dev/labs` (dev server only) renders every lab.
