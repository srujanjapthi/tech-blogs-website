import { useMemo, type ReactNode } from 'react';
import { highlight, type Token } from '@/lib/highlight';
import styles from './HighlightedCode.module.css';

interface HighlightedCodeProps {
  code: string;
  language: string;
  /** 0-based line numbers to mark as changed (used by diagram data panels to show what a step changed). */
  changedLines?: ReadonlySet<number>;
  /** Render one element per line (for line numbers), even when no lines are marked. */
  lines?: boolean;
}

/**
 * Renders code with syntax colours as plain React spans (no HTML strings).
 * Place it inside a <pre>; it renders the <code> element itself.
 */
export function HighlightedCode({ code, language, changedLines, lines }: HighlightedCodeProps) {
  const tokens = useMemo(() => highlight(code, language), [code, language]);
  const perLine = lines || (changedLines !== undefined && changedLines.size > 0);

  return (
    <code className={styles.code} data-language={language}>
      {perLine
        ? splitLines(tokens).map((line, i) => (
            // One block per line; an empty line keeps its height with a single space.
            <span key={i} className={styles.line} data-changed={changedLines?.has(i) || undefined}>
              {line.length > 0 ? renderTokens(line) : ' '}
            </span>
          ))
        : renderTokens(tokens)}
    </code>
  );
}

function renderTokens(tokens: Token[]): ReactNode[] {
  return tokens.map((t, i) =>
    t.type === 'plain' ? (
      t.text
    ) : (
      <span key={i} className={styles[t.type]}>
        {t.text}
      </span>
    ),
  );
}

/** Splits highlighted tokens into lines, keeping each token's type (newlines are dropped). */
function splitLines(tokens: Token[]): Token[][] {
  const lines: Token[][] = [[]];
  for (const token of tokens) {
    const parts = token.text.split('\n');
    parts.forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1]!.push({ type: token.type, text: part });
    });
  }
  return lines;
}

/**
 * Lines of `content` that are new compared with `previous` (a line counts as
 * unchanged if the same text appears in the previous content). Blank lines
 * are never marked.
 */
export function changedLineNumbers(content: string, previous: string | undefined): Set<number> {
  const changed = new Set<number>();
  if (previous === undefined || previous === content) return changed;
  const before = new Map<string, number>();
  for (const line of previous.split('\n')) before.set(line.trimEnd(), (before.get(line.trimEnd()) ?? 0) + 1);
  content.split('\n').forEach((line, i) => {
    const key = line.trimEnd();
    if (!key.trim()) return;
    const left = before.get(key) ?? 0;
    if (left > 0) before.set(key, left - 1);
    else changed.add(i);
  });
  return changed;
}
