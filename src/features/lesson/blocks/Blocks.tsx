import { useId, useState } from 'react';
import { DiagramPlayer } from '@/engine/diagram';
import type { Block, CalloutTone } from '@/content/types';
import { Inline, paragraphs } from '@/lib/inline';
import { CodeBlock } from './CodeBlock';
import { LabBlock } from './LabBlock';
import { useOverflowX } from './useOverflowX';
import styles from './Blocks.module.css';

/** Renders one content block. Each kind maps to a small focused component. */
export function BlockView({ block, anchorId }: { block: Block; anchorId?: string }) {
  switch (block.kind) {
    case 'text':
      return <TextBlock text={block.text} />;
    case 'heading':
      return (
        <h2 id={anchorId} className={styles.heading}>
          <Inline text={block.text} />
        </h2>
      );
    case 'diagram':
      return (
        <div className={styles.wide}>
          <DiagramPlayer spec={block.diagram} />
        </div>
      );
    case 'lab':
      return (
        <div className={styles.wide}>
          <LabBlock id={block.lab} />
        </div>
      );
    case 'callout':
      return <Callout tone={block.tone} title={block.title} text={block.text} />;
    case 'list':
      return <ListBlock items={block.items} ordered={block.ordered} />;
    case 'table':
      return <TableBlock columns={block.columns} rows={block.rows} caption={block.caption} />;
    case 'code':
      return (
        <CodeBlock
          language={block.language}
          code={block.code}
          caption={block.caption}
          filename={block.filename}
          alternatives={block.alternatives}
        />
      );
    case 'terms':
      return <TermsBlock items={block.items} />;
    case 'think':
      return <ThinkBlock question={block.question} answer={block.answer} />;
  }
}

function TextBlock({ text }: { text: string }) {
  return (
    <div className={styles.text}>
      {paragraphs(text).map((p, i) => (
        <p key={i}>
          <Inline text={p} />
        </p>
      ))}
    </div>
  );
}

const CALLOUT_LABEL: Record<CalloutTone, string> = {
  analogy: 'Think of it like this',
  tip: 'Tip',
  warning: 'Watch out',
  note: 'Note',
  'real-world': 'In the real world',
};

function Callout({ tone, title, text }: { tone: CalloutTone; title?: string; text: string }) {
  return (
    <aside className={styles.callout} data-tone={tone}>
      <span className={styles.calloutLabel}>{title ? <Inline text={title} /> : CALLOUT_LABEL[tone]}</span>
      {paragraphs(text).map((p, i) => (
        <p key={i}>
          <Inline text={p} />
        </p>
      ))}
    </aside>
  );
}

function ListBlock({ items, ordered }: { items: string[]; ordered?: boolean }) {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag className={styles.list}>
      {items.map((item, i) => (
        <li key={i}>
          <Inline text={item} />
        </li>
      ))}
    </Tag>
  );
}

function TableBlock({ columns, rows, caption }: { columns: string[]; rows: string[][]; caption?: string }) {
  // A table wider than the column scrolls sideways; then it also takes a Tab stop so the keyboard can scroll it.
  const [wrapRef, overflows] = useOverflowX<HTMLDivElement>();
  return (
    <div
      ref={wrapRef}
      className={styles.tableWrap}
      tabIndex={overflows ? 0 : undefined}
      role={overflows ? 'region' : undefined}
      aria-label={overflows ? `Table${caption ? `: ${caption.replace(/[`*]/g, '')}` : ''} (scrolls sideways)` : undefined}
    >
      <table className={styles.table} data-stack={columns.length >= 3 || undefined}>
        {caption && (
          <caption>
            <Inline text={caption} />
          </caption>
        )}
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col">
                <Inline text={c} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) =>
                c === 0 ? (
                  <th key={c} scope="row">
                    <Inline text={cell} />
                  </th>
                ) : (
                  <td key={c} data-label={columns[c]?.replace(/[`*]/g, '')}>
                    <Inline text={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TermsBlock({ items }: { items: { term: string; meaning: string }[] }) {
  return (
    <dl className={styles.terms}>
      {items.map((t) => (
        <div key={t.term}>
          <dt>{t.term}</dt>
          <dd>
            <Inline text={t.meaning} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A question to pause on. The answer stays hidden until the learner asks for it. */
function ThinkBlock({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  const answerId = useId();
  return (
    <div className={styles.think}>
      <span className={styles.thinkLabel}>Pause and think</span>
      <p className={styles.thinkQuestion}>
        <Inline text={question} />
      </p>
      <button type="button" className={styles.thinkButton} aria-expanded={open} aria-controls={answerId} onClick={() => setOpen((o) => !o)}>
        {open ? 'Hide answer' : 'Show answer'}
      </button>
      {/* Expands smoothly; `inert` keeps the hidden answer out of keyboard and screen-reader reach. */}
      <div id={answerId} className={styles.thinkReveal} data-open={open} inert={!open}>
        <div className={styles.thinkAnswer}>
          {paragraphs(answer).map((p, i) => (
            <p key={i}>
              <Inline text={p} />
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
