import type { Block, LessonContent, LessonMeta } from '@/content/types';

/**
 * Converts a lesson into clean Markdown for "Copy lesson". Diagrams become a
 * numbered list of their steps, so the whole explanation survives as text.
 */
export function lessonToMarkdown(meta: LessonMeta, content: LessonContent, url: string): string {
  const out: string[] = [`# ${meta.title}`, '', meta.summary, '', `Source: ${url}`, ''];

  for (const block of content.blocks) out.push(...blockToMarkdown(block), '');

  if (content.explainIt) out.push('## Explain it out loud', '', content.explainIt, '');
  out.push('## Remember this', '', ...content.takeaways.map((t) => `- ${t}`), '');
  if (content.references?.length) {
    out.push('## Go deeper', '', ...content.references.map((r) => `- [${r.title}](${r.url}) (${r.source})${r.note ? `: ${r.note}` : ''}`), '');
  }
  return out
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .concat('\n');
}

function blockToMarkdown(block: Block): string[] {
  switch (block.kind) {
    case 'text':
      return [block.text];
    case 'heading':
      return [`## ${block.text}`];
    case 'callout':
      return [`> **${block.title ?? calloutLabel(block.tone)}:** ${block.text.replace(/\n\s*\n/g, '\n>\n> ')}`];
    case 'list':
      return block.items.map((item, i) => (block.ordered ? `${i + 1}. ${item}` : `- ${item}`));
    case 'table':
      return [
        ...(block.caption ? [`*${block.caption}*`, ''] : []),
        `| ${block.columns.join(' | ')} |`,
        `| ${block.columns.map(() => '---').join(' | ')} |`,
        ...block.rows.map((row) => `| ${row.map((c) => c.replace(/\|/g, '\\|')).join(' | ')} |`),
      ];
    case 'code':
      return [...(block.caption ? [`*${block.caption}*`, ''] : []), '```' + block.language, block.code.trim(), '```'];
    case 'terms':
      return block.items.map((t) => `- **${t.term}**: ${t.meaning}`);
    case 'think':
      return [`**Pause and think:** ${block.question}`, '', `*Answer:* ${block.answer}`];
    case 'diagram':
      return [
        `**Diagram: ${block.diagram.title ?? 'Step by step'}**`,
        '',
        ...block.diagram.steps.map((s, i) => `${i + 1}. **${s.title}.** ${s.caption}`),
      ];
    case 'lab':
      return ['*(Interactive lab: open the lesson to try it.)*'];
  }
}

function calloutLabel(tone: string): string {
  switch (tone) {
    case 'analogy':
      return 'Think of it like this';
    case 'warning':
      return 'Watch out';
    case 'real-world':
      return 'In the real world';
    case 'tip':
      return 'Tip';
    default:
      return 'Note';
  }
}
