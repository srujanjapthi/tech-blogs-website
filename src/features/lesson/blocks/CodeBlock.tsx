import { useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react';
import type { CodeVariant } from '@/content/types';
import { CopyButton } from '@/components/CopyButton';
import { HighlightedCode } from '@/components/HighlightedCode';
import { languageName, sameLanguage, setCodeLanguage, useCodeLanguage } from '@/lib/codeLanguage';
import { Inline } from '@/lib/inline';
import { useOverflowX } from './useOverflowX';
import styles from './CodeBlock.module.css';

/** Source-code languages get line numbers; terminal sessions, requests and plain text do not. */
const NUMBERED = new Set([
  'java', 'ts', 'typescript', 'tsx', 'js', 'javascript', 'python', 'py', 'go', 'sql',
  'yaml', 'yml', 'json', 'dockerfile', 'hcl', 'nginx', 'toml', 'ini', 'graphql', 'protobuf', 'lua',
]);
const MIN_NUMBERED_LINES = 3;

interface CodeBlockProps {
  language: string;
  code: string;
  caption?: string;
  filename?: string;
  alternatives?: CodeVariant[];
}

/**
 * A code block in the style of an editor pane: a header with the language (or
 * language tabs) and a copy button, line numbers for source code, and an
 * optional caption above. When a block comes in several languages, the
 * reader's choice applies to every block on the site and is remembered.
 */
export function CodeBlock({ language, code, caption, filename, alternatives = [] }: CodeBlockProps) {
  const variants: CodeVariant[] = [{ language, code, filename }, ...alternatives];
  const preferred = useCodeLanguage();
  const active = (preferred && variants.find((v) => sameLanguage(v.language, preferred))) || variants[0]!;
  const source = active.code.replace(/^\n+|\s+$/g, '');
  const lineCount = source.split('\n').length;
  const numbered = NUMBERED.has(active.language.toLowerCase()) && lineCount >= MIN_NUMBERED_LINES;
  const tabbed = variants.length > 1;

  // Switching language changes the height of every multi-language block on the
  // page. Keep the tab the reader clicked at the same place on screen.
  const anchor = useRef<{ el: HTMLElement; top: number } | null>(null);
  useLayoutEffect(() => {
    const a = anchor.current;
    if (!a) return;
    anchor.current = null;
    const shift = a.el.getBoundingClientRect().top - a.top;
    if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: 'instant' });
  }, [active.language]);

  const choose = (variant: CodeVariant, el: HTMLElement) => {
    if (variant === active) return;
    anchor.current = { el, top: el.getBoundingClientRect().top };
    setCodeLanguage(variant.language);
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (index + step + variants.length) % variants.length;
    const tabs = e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    const target = tabs?.[next];
    if (target) {
      choose(variants[next]!, target);
      target.focus();
    }
  };

  const shownName = active.filename ?? filename;
  // Long lines scroll sideways; then the code also takes a Tab stop so the keyboard can scroll it.
  const [bodyRef, overflows] = useOverflowX<HTMLDivElement>();

  return (
    <figure className={styles.block}>
      {caption && (
        <figcaption className={styles.caption}>
          <Inline text={caption} />
        </figcaption>
      )}
      <div className={styles.header}>
        {tabbed ? (
          <div className={styles.tabs} role="tablist" aria-label="Code language">
            {variants.map((v, i) => {
              const selected = v === active;
              return (
                <button
                  key={v.language}
                  type="button"
                  role="tab"
                  className={styles.tab}
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={(e) => choose(v, e.currentTarget)}
                  onKeyDown={(e) => onTabKey(e, i)}
                >
                  {languageName(v.language)}
                </button>
              );
            })}
          </div>
        ) : (
          <span className={styles.language}>{languageName(active.language)}</span>
        )}
        {shownName && <span className={styles.filename}>{shownName}</span>}
        <span className={styles.actions}>
          <CopyButton text={source} label={`${languageName(active.language)} code`} />
        </span>
      </div>
      <div
        ref={bodyRef}
        className={styles.body}
        role={tabbed ? 'tabpanel' : overflows ? 'region' : undefined}
        tabIndex={overflows ? 0 : undefined}
        aria-label={overflows || tabbed ? `Code: ${shownName ?? languageName(active.language)}` : undefined}
      >
        <pre
          className={styles.pre}
          data-numbered={numbered || undefined}
          style={numbered ? ({ '--gutter-digits': String(lineCount).length } as CSSProperties) : undefined}
        >
          <HighlightedCode code={source} language={active.language} lines={numbered} />
        </pre>
      </div>
    </figure>
  );
}
