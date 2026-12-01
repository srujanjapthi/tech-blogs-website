import type { DiagramSpec } from '@/engine/diagram/types';
import type { LabId } from '@/labs/registry';

/**
 * Content model
 * -------------
 * Track  → a subject (High-Level Design, Low-Level Design, a language…)
 * Module → an ordered chapter inside a track
 * Lesson → one concept; metadata lives in the module manifest, the body is
 *          loaded lazily from its own file so the initial bundle stays small.
 *
 * Inline text in every string field supports **bold**, *italic*, `code`,
 * [links](lesson:slug) to other lessons, and [links](https://…).
 */

export type Level = 'beginner' | 'intermediate' | 'advanced';

export type CalloutTone = 'analogy' | 'tip' | 'warning' | 'note' | 'real-world';

export type Block =
  | { kind: 'text'; text: string }
  | { kind: 'heading'; text: string }
  | { kind: 'diagram'; diagram: DiagramSpec }
  | { kind: 'lab'; lab: LabId }
  | { kind: 'callout'; tone: CalloutTone; title?: string; text: string }
  | { kind: 'list'; items: string[]; ordered?: boolean }
  | { kind: 'table'; columns: string[]; rows: string[][]; caption?: string }
  | {
      kind: 'code';
      language: string;
      code: string;
      caption?: string;
      /** File name shown in the block's header, e.g. "ParkingLot.java". */
      filename?: string;
      /**
       * The same code in other languages. The reader switches with tabs, and the
       * choice applies to every block on the site (Low-Level Design shows Java
       * first, with TypeScript as the alternative).
       */
      alternatives?: CodeVariant[];
    }
  | { kind: 'terms'; items: { term: string; meaning: string }[] }
  /** A question to pause and think about, with an answer revealed on request. */
  | { kind: 'think'; question: string; answer: string };

export interface CodeVariant {
  language: string;
  code: string;
  filename?: string;
}

export interface LessonContent {
  blocks: Block[];
  /** 3–6 short sentences the learner should remember. */
  takeaways: string[];
  /** A short script for explaining the concept out loud, as you would in a design review or interview. */
  explainIt?: string;
  /**
   * Optional "Go deeper" reading: standard references (specs, RFCs, original
   * papers, official docs, well-known engineering posts). An add-on only: the
   * lesson itself must fully explain every concept without them.
   */
  references?: Reference[];
}

export interface Reference {
  /** Title of the page, paper or spec as it appears at the source. */
  title: string;
  /** https URL that has been opened and checked. */
  url: string;
  /** Who publishes it, e.g. "IETF RFC 9110", "Google Research", "Cloudflare blog". */
  source: string;
  /** One line on why it's worth reading. */
  note?: string;
}

export interface LessonMeta {
  /** URL-safe id, unique within the track. */
  slug: string;
  title: string;
  /** One sentence shown in lists and at the top of the lesson. */
  summary: string;
  level: Level;
  minutes: number;
  load: () => Promise<{ default: LessonContent }>;
}

export interface Module {
  id: string;
  title: string;
  summary: string;
  lessons: LessonMeta[];
}

export interface Track {
  id: string;
  title: string;
  /** Short name for navigation, e.g. "HLD". */
  shortTitle: string;
  tagline: string;
  description: string;
  /** Groups courses on the home page once there are many, e.g. "Architecture" or "Infrastructure". */
  category: string;
  /** Which line drawing represents the course (see `CourseIcon`). Unknown values get a generic drawing. */
  icon: string;
  status: 'available' | 'coming-soon';
  modules: Module[];
}

/** Identity helper that gives authors type-checking and autocompletion. */
export function defineLesson(content: LessonContent): LessonContent {
  return content;
}
