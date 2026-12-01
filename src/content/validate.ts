import { languageName } from '@/lib/codeLanguage';
import { estimateTextWidth, memberTextWidth, nodeRect, pointOnSegment, rectsOverlap, segmentBetween } from '@/engine/diagram/geometry';
import { resolveVisibility } from '@/engine/diagram/timeline';
import type { DiagramSpec } from '@/engine/diagram/types';
import { isLabId } from '@/labs/registry';
import { HIGHLIGHTED_LANGUAGES } from '@/lib/highlight';
import { isSafeExternalUrl } from '@/lib/inline';
import type { Block, LessonContent, Track } from './types';

/**
 * Content validation. Run with `npm run validate`.
 *
 * These checks exist because diagrams and lessons are authored as data: a typo
 * in a node id or an overlapping box would otherwise only show up visually.
 * Every rule here maps to something a learner would see as broken or confusing.
 */

const LABEL_FONT = 13;
const SUBLABEL_FONT = 11;
const SMALL_FONT = 10.5;
/** Horizontal space inside a node taken by the icon and padding. */
const NODE_TEXT_INSET = 40 + 10;
const NODE_OVERLAP_MARGIN = 10;
/** Room a node's `note` needs below the box. */
const NOTE_SPACE = 24;
/** Room needed above a node for a packet label riding on an edge near it, or a badge. */
const BADGE_SPACE = 10;
const MAX_CAPTION = 420;
/** Visible length an edge needs for its arrowhead(s) to read clearly. */
const MIN_EDGE_LENGTH = 24;
const MIN_UML_EDGE_LENGTH = 36;
const MIN_LABELLED_EDGE_LENGTH = 60;
const MAX_STEPS = 14;
/** `lesson:slug` (same course) or `lesson:track-id/slug` (another course). */
const LESSON_LINK = /\]\(lesson:((?:[a-z0-9-]+\/)?[a-z0-9-]+)\)/g;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateDiagram(spec: DiagramSpec, where: string): string[] {
  const issues: string[] = [];
  const err = (msg: string) => issues.push(`${where}: ${msg}`);

  if (spec.width < 200 || spec.height < 120) err('canvas is too small (min 200 x 120)');
  if (spec.steps.length === 0) err('diagram has no steps');
  if (spec.steps.length > MAX_STEPS) err(`diagram has ${spec.steps.length} steps; split it (max ${MAX_STEPS})`);

  const edges = spec.edges ?? [];
  const groups = spec.groups ?? [];
  const nodeIds = new Set(spec.nodes.map((n) => n.id));
  const edgeIds = new Set(edges.map((e) => e.id));
  const allIds = new Set<string>();
  for (const id of [...spec.nodes.map((n) => n.id), ...edges.map((e) => e.id), ...groups.map((g) => g.id)]) {
    if (allIds.has(id)) err(`duplicate element id "${id}"`);
    allIds.add(id);
  }

  for (const node of spec.nodes) {
    const r = nodeRect(node);
    if (r.x < 0 || r.y - BADGE_SPACE < 0 || r.x + r.w > spec.width || r.y + r.h > spec.height) {
      err(`node "${node.id}" extends outside the ${spec.width}x${spec.height} canvas`);
    }
    if (node.members) {
      // UML class box: the name and every member must fit the box.
      if (estimateTextWidth(node.label, 13) + 20 > r.w) err(`class "${node.id}" name "${node.label}" is too long for width ${r.w}`);
      for (const m of node.members) {
        if (m !== '---' && memberTextWidth(m) + 16 > r.w) err(`class "${node.id}" member "${m}" is too long for width ${r.w}`);
      }
      if (node.members.filter((m) => m !== '---').length > 12) err(`class "${node.id}" has more than 12 members; show only what the step needs`);
      if (node.info !== undefined) checkInline(node.info, `${where} node "${node.id}" info`, issues);
      continue;
    }
    const textRoom = r.w - NODE_TEXT_INSET;
    if (estimateTextWidth(node.label, LABEL_FONT) > textRoom) {
      err(`node "${node.id}" label "${node.label}" is too long for width ${r.w} (widen with w or shorten)`);
    }
    if (node.sublabel && estimateTextWidth(node.sublabel, SUBLABEL_FONT) > textRoom) {
      err(`node "${node.id}" sublabel "${node.sublabel}" is too long for width ${r.w}`);
    }
    if (node.h !== undefined && node.h < 44) err(`node "${node.id}" is shorter than 44`);
    if (node.info !== undefined) checkInline(node.info, `${where} node "${node.id}" info`, issues);
  }

  for (const g of groups) {
    if (g.x < 0 || g.y < 0 || g.x + g.w > spec.width || g.y + g.h > spec.height) {
      err(`group "${g.id}" extends outside the canvas`);
    }
  }

  for (const e of edges) {
    const from = spec.nodes.find((n) => n.id === e.from);
    const to = spec.nodes.find((n) => n.id === e.to);
    if (!from) err(`edge "${e.id}" starts at unknown node "${e.from}"`);
    if (!to) err(`edge "${e.id}" ends at unknown node "${e.to}"`);
    if (e.from === e.to) err(`edge "${e.id}" connects a node to itself`);
    if (from && to) {
      const seg = segmentBetween(from, to, e.curve);
      const length = Math.hypot(seg.end.x - seg.start.x, seg.end.y - seg.start.y);
      // Arrowheads are ~10 units long; shorter edges render as a smudge of overlapping heads.
      if (length < MIN_EDGE_LENGTH) {
        err(`edge "${e.id}" is only ${Math.round(length)} units long; move "${e.from}" and "${e.to}" at least ${MIN_EDGE_LENGTH} units apart so the arrow is visible`);
      }
      // Multiplicities sit near each end; on a short line they meet in the middle.
      if ((e.fromLabel || e.toLabel) && length < MIN_LABELLED_EDGE_LENGTH) {
        err(`edge "${e.id}" shows multiplicities but is only ${Math.round(length)} units long; move "${e.from}" and "${e.to}" at least ${MIN_LABELLED_EDGE_LENGTH} units apart`);
      }
      // UML markers (triangles, diamonds) are larger than plain arrowheads.
      if (e.relation && length < MIN_UML_EDGE_LENGTH) {
        err(`edge "${e.id}" (${e.relation}) is only ${Math.round(length)} units long; move the classes at least ${MIN_UML_EDGE_LENGTH} units apart so the UML marker and line are both visible`);
      }
    }
    if (from && to && e.label) {
      const seg = segmentBetween(from, to, e.curve);
      const length = Math.hypot(seg.end.x - seg.start.x, seg.end.y - seg.start.y);
      if (estimateTextWidth(e.label, 11) + 12 > length - 8) {
        err(`edge "${e.id}" label "${e.label}" is longer than the edge itself; shorten it or move the nodes apart`);
      }
    }
  }

  const crossingsReported = new Set<string>();
  spec.steps.forEach((step, i) => {
    const at = `step ${i + 1} ("${step.title}")`;
    if (!step.title.trim()) err(`${at} has an empty title`);
    if (!step.caption.trim()) err(`${at} has an empty caption`);
    if (step.caption.length > MAX_CAPTION) err(`${at} caption is ${step.caption.length} chars; keep steps small (max ${MAX_CAPTION})`);
    checkInline(step.caption, `${where} ${at} caption`, issues);

    for (const id of [...(step.show ?? []), ...(step.hide ?? [])]) {
      if (!allIds.has(id)) err(`${at} shows/hides unknown element "${id}"`);
    }

    const visible = resolveVisibility(spec, i);
    // A line drawn straight through a box it does not connect reads as a wrong connection.
    for (const e of spec.edges ?? []) {
      if (!visible.has(e.id)) continue;
      const from = spec.nodes.find((n) => n.id === e.from);
      const to = spec.nodes.find((n) => n.id === e.to);
      if (!from || !to) continue;
      const seg = segmentBetween(from, to, e.curve);
      for (const n of spec.nodes) {
        if (n.id === e.from || n.id === e.to || !visible.has(n.id)) continue;
        const key = `${e.id}|${n.id}`;
        if (crossingsReported.has(key)) continue;
        const r = nodeRect(n);
        const inside = (p: { x: number; y: number }) => p.x > r.x + 3 && p.x < r.x + r.w - 3 && p.y > r.y + 3 && p.y < r.y + r.h - 3;
        for (let t = 0.02; t < 0.99; t += 0.02) {
          if (inside(pointOnSegment(seg, t))) {
            crossingsReported.add(key);
            err(`edge "${e.id}" (${e.from} -> ${e.to}) passes through node "${n.id}"; move a node or bend the edge with \`curve\``);
            break;
          }
        }
      }
    }
    for (const id of step.focus ?? []) {
      if (!nodeIds.has(id)) err(`${at} focuses unknown node "${id}"`);
      else if (!visible.has(id)) err(`${at} focuses hidden node "${id}"`);
    }
    for (const id of step.activeEdges ?? []) {
      if (!edgeIds.has(id)) err(`${at} activates unknown edge "${id}"`);
      else if (!visible.has(id)) err(`${at} activates hidden edge "${id}"`);
    }
    for (const [id, state] of Object.entries(step.nodeState ?? {})) {
      if (!nodeIds.has(id)) {
        err(`${at} sets state on unknown node "${id}"`);
        continue;
      }
      if (!visible.has(id)) err(`${at} sets state on hidden node "${id}"`);
      const node = spec.nodes.find((n) => n.id === id)!;
      const r = nodeRect(node);
      if (state.badge && estimateTextWidth(state.badge, SMALL_FONT) + 14 > r.w + 4) err(`${at} badge "${state.badge}" is wider than node "${id}"`);
      if (state.badge && state.badge.length > 16) err(`${at} badge "${state.badge}" is too long (max 16 chars)`);
      if (state.note) {
        if (estimateTextWidth(state.note, 11) > Math.max(r.w + 60, 180)) err(`${at} note on "${id}" is too long`);
        if (r.y + r.h + NOTE_SPACE > spec.height) err(`${at} note on "${id}" would be cut off at the bottom of the canvas`);
      }
    }

    (step.inspect ?? []).forEach((panel, j) => {
      if (!panel.label.trim() || !panel.content.trim()) err(`${at} inspect panel ${j + 1} needs a label and content`);
      if (panel.label.length > 32) err(`${at} inspect panel label "${panel.label}" is too long (max 32 chars)`);
      if (panel.language !== undefined && !isKnownLanguage(panel.language)) err(`${at} inspect panel "${panel.label}" uses unknown language "${panel.language}"`);
      const lines = panel.content.split('\n');
      if (lines.length > 14) err(`${at} inspect panel "${panel.label}" has ${lines.length} lines (max 14)`);
      if (lines.some((l) => l.length > 64)) err(`${at} inspect panel "${panel.label}" has a line over 64 chars`);
    });
    if ((step.inspect?.length ?? 0) > 3) err(`${at} has more than 3 inspect panels`);

    (step.packets ?? []).forEach((p, j) => {
      const pat = `${at} packet ${j + 1}`;
      if (p.path.length < 2) err(`${pat} needs at least two nodes in its path`);
      p.path.forEach((id, k) => {
        if (!nodeIds.has(id)) err(`${pat} travels through unknown node "${id}"`);
        else if (!visible.has(id)) err(`${pat} travels through hidden node "${id}"`);
        if (k > 0 && p.path[k - 1] === id) err(`${pat} repeats node "${id}" consecutively`);
      });
      if (p.label && p.label.length > 18) err(`${pat} label "${p.label}" is too long (max 18 chars)`);
      if (p.delay !== undefined && (p.delay < 0 || p.delay > 10)) err(`${pat} delay must be between 0 and 10 hops`);
    });

    // Boxes that are on screen at the same time must not overlap.
    const shown = spec.nodes.filter((n) => visible.has(n.id));
    for (let a = 0; a < shown.length; a++) {
      for (let b = a + 1; b < shown.length; b++) {
        const na = shown[a]!;
        const nb = shown[b]!;
        if (rectsOverlap(nodeRect(na), nodeRect(nb), NODE_OVERLAP_MARGIN)) {
          err(`${at}: nodes "${na.id}" and "${nb.id}" overlap or are closer than ${NODE_OVERLAP_MARGIN} units`);
        }
      }
    }
  });

  return issues;
}

export interface LessonContext {
  where: string;
  /** Lesson slugs in the same track, plus `track-id/slug` for every course, for checking lesson links. */
  trackSlugs: ReadonlySet<string>;
}

export function validateLesson(content: LessonContent, ctx: LessonContext): string[] {
  const issues: string[] = [];
  const err = (msg: string) => issues.push(`${ctx.where}: ${msg}`);

  if (content.blocks.length < 3) err('lesson has fewer than 3 blocks');
  if (!content.blocks.some((b) => b.kind === 'diagram' || b.kind === 'lab')) {
    err('lesson has no diagram or lab; every lesson needs something visual and interactive');
  }
  if (content.takeaways.length < 3 || content.takeaways.length > 7) err('lesson needs 3–7 takeaways');
  content.takeaways.forEach((t, i) => checkInline(t, `${ctx.where} takeaway ${i + 1}`, issues));
  if (content.explainIt !== undefined) checkInline(content.explainIt, `${ctx.where} explainIt`, issues);

  content.blocks.forEach((block, i) => {
    const at = `${ctx.where} block ${i + 1} (${block.kind})`;
    issues.push(...validateBlock(block, at));
    for (const text of blockStrings(block)) {
      for (const match of text.matchAll(LESSON_LINK)) {
        const slug = match[1]!;
        if (!ctx.trackSlugs.has(slug)) issues.push(`${at}: links to unknown lesson "${slug}"`);
      }
    }
  });

  const refs = content.references ?? [];
  if (refs.length > 8) err(`has ${refs.length} references; keep the best 2–6`);
  const seenUrls = new Set<string>();
  refs.forEach((ref, i) => {
    const at = `reference ${i + 1}`;
    if (!ref.title.trim() || !ref.source.trim()) err(`${at} needs a title and a source`);
    if (!isSafeExternalUrl(ref.url)) err(`${at} URL must be https: ${ref.url}`);
    if (seenUrls.has(ref.url)) err(`${at} duplicates ${ref.url}`);
    seenUrls.add(ref.url);
    if (ref.note !== undefined) checkInline(ref.note, `${ctx.where} ${at} note`, issues);
    if (ref.title.length > 140) err(`${at} title is too long`);
  });

  for (const text of [...content.takeaways, content.explainIt ?? '']) {
    for (const match of text.matchAll(LESSON_LINK)) {
      if (!ctx.trackSlugs.has(match[1]!)) err(`links to unknown lesson "${match[1]}"`);
    }
  }

  return issues;
}

function validateBlock(block: Block, at: string): string[] {
  const issues: string[] = [];
  const err = (msg: string) => issues.push(`${at}: ${msg}`);
  switch (block.kind) {
    case 'text':
    case 'heading':
      if (!block.text.trim()) err('is empty');
      checkInline(block.text, at, issues);
      break;
    case 'callout':
      if (!block.text.trim()) err('is empty');
      checkInline(block.text, at, issues);
      break;
    case 'list':
      if (block.items.length === 0) err('has no items');
      block.items.forEach((item) => checkInline(item, at, issues));
      break;
    case 'table':
      if (block.columns.length < 2) err('needs at least two columns');
      block.rows.forEach((row, r) => {
        if (row.length !== block.columns.length) err(`row ${r + 1} has ${row.length} cells but there are ${block.columns.length} columns`);
        row.forEach((cell) => checkInline(cell, at, issues));
      });
      break;
    case 'code':
      if (!block.code.trim()) err('is empty');
      if (!isKnownLanguage(block.language)) err(`uses unknown language "${block.language}" (use one of: ${KNOWN_LANGUAGES.join(', ')})`);
      if (block.caption !== undefined) checkInline(block.caption, at, issues);
      if (block.filename !== undefined && !/^[\w.@/-]+$/.test(block.filename)) err(`filename "${block.filename}" should be a plain file name or path`);
      if (block.alternatives) {
        const seen = new Set([languageName(block.language)]);
        for (const alt of block.alternatives) {
          if (!alt.code.trim()) err(`has an empty ${alt.language} alternative`);
          if (!isKnownLanguage(alt.language)) err(`alternative uses unknown language "${alt.language}"`);
          if (seen.has(languageName(alt.language))) err(`shows ${languageName(alt.language)} twice`);
          seen.add(languageName(alt.language));
          if (alt.filename !== undefined && !/^[\w.@/-]+$/.test(alt.filename)) err(`filename "${alt.filename}" should be a plain file name or path`);
        }
      }
      break;
    case 'terms':
      if (block.items.length === 0) err('has no terms');
      block.items.forEach((t) => checkInline(t.meaning, at, issues));
      break;
    case 'think':
      if (!block.question.trim() || !block.answer.trim()) err('needs a question and an answer');
      checkInline(block.question, at, issues);
      checkInline(block.answer, at, issues);
      break;
    case 'lab':
      if (!isLabId(block.lab)) err(`unknown lab "${String(block.lab)}"`);
      break;
    case 'diagram':
      issues.push(...validateDiagram(block.diagram, at));
      break;
  }
  return issues;
}

function blockStrings(block: Block): string[] {
  switch (block.kind) {
    case 'text':
    case 'heading':
      return [block.text];
    case 'callout':
      return [block.text, block.title ?? ''];
    case 'list':
      return block.items;
    case 'table':
      return block.rows.flat();
    case 'terms':
      return block.items.map((t) => t.meaning);
    case 'think':
      return [block.question, block.answer];
    case 'diagram':
      return [...block.diagram.steps.map((s) => s.caption), ...block.diagram.nodes.map((n) => n.info ?? '')];
    default:
      return [];
  }
}

/** Catches unbalanced inline formatting, which would render literal asterisks or backticks. */
function checkInline(text: string, at: string, issues: string[]): void {
  const withoutCode = text.replace(/`[^`]*`/g, '');
  if ((text.match(/`/g)?.length ?? 0) % 2 !== 0) issues.push(`${at}: unbalanced backtick in "${preview(text)}"`);
  if ((withoutCode.match(/\*\*/g)?.length ?? 0) % 2 !== 0) issues.push(`${at}: unbalanced ** in "${preview(text)}"`);
  if (/<\/?[a-z][^>]*>/i.test(withoutCode)) issues.push(`${at}: contains HTML tags; use inline formatting instead`);
}

function preview(text: string): string {
  return text.length > 60 ? `${text.slice(0, 57)}...` : text;
}

/**
 * Plain-English check: lessons must stay easy to read. Flags sentences over
 * MAX_SENTENCE_WORDS and paragraphs over MAX_PARAGRAPH_WORDS in prose the
 * learner reads (paragraphs, callouts, list items, think answers, diagram
 * captions, component info, takeaways, explainIt). Code spans count as one
 * word and links count only their visible label.
 */
/** Hype and filler words the style guide bans (docs/AUTHORING.md, "Writing style"). */
const HYPE_WORDS =
  /\b(?:delve|delves|delving|robust|robustly|seamless|seamlessly|leverage|leverages|leveraging|cutting-edge|game-changer|game-changing|effortless|effortlessly|revolutionary|in today's world|it's important to note|it is important to note)\b/i;

/**
 * Lessons never describe their own voice or audience ("like a friend", "for Indian readers"):
 * they are simply written that way.
 */
const META_VOICE =
  /(?:like a friend|as a friend|friend explaining|over (?:a cup of )?(?:chai|coffee|tea)|in simple words|for beginners like you|for (?:our )?readers|for indian|indian (?:readers|users|developers|students|audience)|in india|as an indian)/i;

export const MAX_SENTENCE_WORDS = 45;
export const MAX_PARAGRAPH_WORDS = 130;

export function validateReadability(content: LessonContent, where: string): string[] {
  const issues: string[] = [];
  const prose: { at: string; text: string }[] = [];
  const add = (at: string, text: string) => paragraphsOf(text).forEach((p) => prose.push({ at, text: p }));

  content.blocks.forEach((b, i) => {
    const at = `block ${i + 1} (${b.kind})`;
    if (b.kind === 'text' || b.kind === 'callout') add(at, b.text);
    else if (b.kind === 'list') b.items.forEach((item) => add(at, item));
    else if (b.kind === 'think') {
      add(at, b.question);
      add(at, b.answer);
    } else if (b.kind === 'diagram') {
      b.diagram.steps.forEach((s, j) => add(`${at} step ${j + 1}`, s.caption));
      b.diagram.nodes.forEach((n) => n.info && add(`${at} node "${n.id}" info`, n.info));
    }
  });
  content.takeaways.forEach((t, i) => add(`takeaway ${i + 1}`, t));
  if (content.explainIt) add('explainIt', content.explainIt);

  for (const { at, text } of prose) {
    // Style rules from docs/AUTHORING.md: no em dashes, no exclamation marks, no hype words.
    const visible = text.replace(/`[^`]*`/g, ' ').replace(/\]\([^)\s]+\)/g, ']');
    if (visible.includes('—')) issues.push(`${where} ${at}: uses an em dash; use a colon, comma, parentheses or a new sentence: "${preview(text)}"`);
    // Quoted text ("Welcome to nginx!") is data, not the lesson's own voice.
    if (/!(?!=)/.test(visible.replace(/"[^"\n]*"|“[^”]*”/g, ' '))) issues.push(`${where} ${at}: uses an exclamation mark: "${preview(text)}"`);
    const hype = HYPE_WORDS.exec(visible);
    if (hype) issues.push(`${where} ${at}: uses "${hype[0]}"; say what it does instead: "${preview(text)}"`);
    const meta = META_VOICE.exec(visible);
    if (meta) issues.push(`${where} ${at}: describes the lesson's voice or audience ("${meta[0]}"); just write that way: "${preview(text)}"`);
    const plain = plainWords(text);
    if (plain.length > MAX_PARAGRAPH_WORDS) {
      issues.push(`${where} ${at}: paragraph has ${plain.length} words (max ${MAX_PARAGRAPH_WORDS}); split it: "${preview(text)}"`);
    }
    for (const sentence of splitSentences(text)) {
      const count = plainWords(sentence).length;
      if (count > MAX_SENTENCE_WORDS) {
        issues.push(`${where} ${at}: sentence has ${count} words (max ${MAX_SENTENCE_WORDS}); split it: "${preview(sentence)}"`);
      }
    }
  }
  return issues;
}

function paragraphsOf(text: string): string[] {
  return text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
}

/** Words a reader actually reads: link labels only, code spans as one word. */
function plainWords(text: string): string[] {
  return text
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1')
    .replace(/`[^`]*`/g, 'x')
    .split(/\s+/)
    .filter(Boolean);
}

function splitSentences(text: string): string[] {
  return (
    text
      .replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1')
      // A code span counts as one capitalized word, so a sentence that starts with code still splits.
      .replace(/`[^`]*`/g, 'X')
      // Split after . ? or ! (optionally followed by a closing quote or bracket) when a new sentence starts.
      .split(/(?<=[.?!]["”’)]?)\s+(?=[A-Z*"“(0-9])/)
      .filter((s) => s.trim())
  );
}

/** Structural checks on a track manifest (no lesson bodies needed). */
export function validateTrack(track: Track): string[] {
  const issues: string[] = [];
  const err = (msg: string) => issues.push(`track "${track.id}": ${msg}`);
  if (!SLUG.test(track.id)) err('id must be kebab-case');
  if (track.status === 'available' && track.modules.length === 0) err('is available but has no modules');

  const moduleIds = new Set<string>();
  const slugs = new Set<string>();
  for (const m of track.modules) {
    if (moduleIds.has(m.id)) err(`duplicate module id "${m.id}"`);
    moduleIds.add(m.id);
    if (m.lessons.length === 0) err(`module "${m.id}" has no lessons`);
    for (const l of m.lessons) {
      if (!SLUG.test(l.slug)) err(`lesson slug "${l.slug}" must be kebab-case`);
      if (slugs.has(l.slug)) err(`duplicate lesson slug "${l.slug}"`);
      slugs.add(l.slug);
      if (l.minutes < 1 || l.minutes > 60) err(`lesson "${l.slug}" has an unrealistic duration`);
      if (!l.summary.trim()) err(`lesson "${l.slug}" has no summary`);
    }
  }
  return issues;
}

/** Code languages: those with highlighting, plus a few shown as plain text. Lowercase only. */
const KNOWN_LANGUAGES = [...HIGHLIGHTED_LANGUAGES, 'text', 'dns', 'html'];

function isKnownLanguage(language: string): boolean {
  return KNOWN_LANGUAGES.includes(language);
}
