import { describe, expect, it } from 'vitest';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { formatInline, isSafeExternalUrl } from './inline';

/** Flattens rendered nodes into a readable string like "<strong>a<a>b</a></strong>". */
function render(nodes: ReactNode): string {
  if (Array.isArray(nodes)) return nodes.map(render).join('');
  if (nodes === null || nodes === undefined || typeof nodes === 'boolean') return '';
  if (typeof nodes === 'string' || typeof nodes === 'number') return String(nodes);
  if (isValidElement(nodes)) {
    const el = nodes as ReactElement<{ children?: ReactNode; to?: string; href?: string }>;
    const tag = typeof el.type === 'string' ? el.type : 'link';
    return `<${tag}>${render(el.props.children)}</${tag}>`;
  }
  return '';
}

const resolve = (slug: string) => (slug === 'dns' ? '/learn/x/dns' : null);

describe('formatInline', () => {
  it('formats bold, italic and code', () => {
    expect(render(formatInline('a **b** *c* `d`', resolve))).toBe('a <strong>b</strong> <em>c</em> <code>d</code>');
  });

  it('formats links nested inside bold', () => {
    expect(render(formatInline('see **[DNS](lesson:dns)** now', resolve))).toBe('see <strong><link>DNS</link></strong> now');
  });

  it('renders unknown lessons and unsafe URLs as plain text', () => {
    expect(render(formatInline('[x](lesson:nope)', resolve))).toBe('x');
    // The link ends at the first ')', and the javascript: target is rejected: no link is ever created.
    expect(render(formatInline('[x](javascript:alert(1))', resolve))).toBe('x)');
    expect(render(formatInline('[x](http://example.com)', resolve))).toBe('x');
  });

  it('never interprets HTML', () => {
    expect(render(formatInline('<img src=x onerror=alert(1)>', resolve))).toBe('<img src=x onerror=alert(1)>');
  });
});

describe('isSafeExternalUrl', () => {
  it('accepts only https', () => {
    expect(isSafeExternalUrl('https://example.com')).toBe(true);
    expect(isSafeExternalUrl('http://example.com')).toBe(false);
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeExternalUrl('not a url')).toBe(false);
  });
});

describe('withBreakPoints', () => {
  it('adds break points between words and after dots in long names, and leaves short ones alone', () => {
    expect(render(formatInline('`SpotAssignmentStrategy`', resolve))).toBe('<code>Spot<wbr></wbr>Assignment<wbr></wbr>Strategy</code>');
    expect(render(formatInline('`order.getCustomer()`', resolve))).toBe('<code>order.<wbr></wbr>get<wbr></wbr>Customer(<wbr></wbr>)</code>');
    expect(render(formatInline('`Level`', resolve))).toBe('<code>Level</code>');
    expect(render(formatInline('`docker run -d`', resolve))).toBe('<code>docker run -d</code>');
  });
});
