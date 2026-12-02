import { createContext, useContext, type ComponentType, type ReactNode } from 'react';
import { Link } from 'react-router';

/**
 * A tiny, safe inline formatter for lesson text. It produces React elements
 * directly (never HTML strings), so content cannot inject markup or scripts.
 *
 * Supported syntax:
 *   **bold**   *italic*   `code`
 *   [text](lesson:slug)        link to another lesson in the same track
 *   [text](lesson:track/slug)  link to a lesson in another course
 *   [text](https://example)    external link (https only)
 */

/** Maps a lesson slug to an in-app path. Provided by the lesson page. */
export const LessonLinkContext = createContext<((slug: string) => string | null) | null>(null);

/**
 * Optional component used to render resolved lesson links, so a page can add
 * behavior such as hover previews. Without it, lesson links are plain links.
 */
export const LessonLinkComponentContext = createContext<ComponentType<{ href: string; children: ReactNode }> | null>(null);

function LessonAnchor({ href, children }: { href: string; children: ReactNode }) {
  const Custom = useContext(LessonLinkComponentContext);
  if (Custom) return <Custom href={href}>{children}</Custom>;
  return (
    <Link viewTransition to={href}>
      {children}
    </Link>
  );
}

const TOKEN = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;
const LINK = /^\[([^\]]+)\]\(([^)\s]+)\)$/;

export function Inline({ text }: { text: string }) {
  const resolveLesson = useContext(LessonLinkContext);
  return <>{formatInline(text, resolveLesson)}</>;
}

export function formatInline(
  text: string,
  resolveLesson: ((slug: string) => string | null) | null,
): ReactNode[] {
  const parts = text.split(TOKEN);
  return parts.map((part, i) => {
    if (!part) return null;
    // Bold and italic may contain other formatting (code, links), so format their contents too.
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={i}>{formatInline(part.slice(2, -2), resolveLesson)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={i}>{withBreakPoints(part.slice(1, -1))}</code>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={i}>{formatInline(part.slice(1, -1), resolveLesson)}</em>;
    }
    const link = LINK.exec(part);
    if (link) {
      const [, label = '', target = ''] = link;
      return renderLink(i, label, target, resolveLesson);
    }
    return part;
  });
}

/** Identifiers shorter than this never need a break point. */
const BREAK_FROM = 14;

/**
 * Long code names (`SpotAssignmentStrategy`, `order.getCustomer().getCity()`,
 * `/var/run/secrets/token`) get invisible break points between words and after
 * dots, slashes and underscores, so on a narrow phone they wrap where a person
 * would split them instead of in the middle of a word. Copying the text is
 * unchanged: `<wbr>` adds no characters.
 */
export function withBreakPoints(code: string): ReactNode {
  if (code.length < BREAK_FROM || /\s/.test(code)) return code;
  const pieces = code.split(/(?<=[./_:,(])|(?<=[a-z0-9])(?=[A-Z])/);
  if (pieces.length < 2) return code;
  return pieces.flatMap((piece, j) => (j === 0 ? [piece] : [<wbr key={j} />, piece]));
}

function renderLink(
  key: number,
  label: string,
  target: string,
  resolveLesson: ((slug: string) => string | null) | null,
): ReactNode {
  if (target.startsWith('lesson:')) {
    const href = resolveLesson?.(target.slice('lesson:'.length));
    return href ? (
      <LessonAnchor key={key} href={href}>
        {label}
      </LessonAnchor>
    ) : (
      label
    );
  }
  if (isSafeExternalUrl(target)) {
    return (
      <a key={key} href={target} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    );
  }
  // Unknown or unsafe scheme (javascript:, data:, http:): render as plain text.
  return label;
}

export function isSafeExternalUrl(url: string): boolean {
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
}

/** Splits a text block into paragraphs on blank lines. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
