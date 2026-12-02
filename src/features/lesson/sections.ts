import { useEffect, useState } from 'react';
import type { LessonContent } from '@/content/types';

export interface LessonSection {
  id: string;
  title: string;
}

/** Ids of the fixed sections every lesson ends with (rendered by LessonPage). */
export const EXPLAIN_SECTION_ID = 'explain-it';
export const TAKEAWAYS_SECTION_ID = 'remember-this';
export const REFERENCES_SECTION_ID = 'go-deeper';

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[`*]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'section'
  );
}

/** Heading text without inline markup (`code`, **bold**), for the outline and the reading bar. */
export function plainText(text: string): string {
  return text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
}

/**
 * Anchor ids for a lesson's heading blocks, keyed by block index, plus the
 * ordered outline used by the sidebar. Duplicate titles get a numeric suffix.
 */
export function lessonOutline(content: LessonContent): { headingIds: Map<number, string>; sections: LessonSection[] } {
  const headingIds = new Map<number, string>();
  const sections: LessonSection[] = [];
  const used = new Set<string>([EXPLAIN_SECTION_ID, TAKEAWAYS_SECTION_ID, REFERENCES_SECTION_ID]);
  content.blocks.forEach((block, index) => {
    if (block.kind !== 'heading') return;
    const base = slugify(block.text);
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    headingIds.set(index, id);
    sections.push({ id, title: plainText(block.text) });
  });
  if (content.explainIt) sections.push({ id: EXPLAIN_SECTION_ID, title: 'Explain it out loud' });
  sections.push({ id: TAKEAWAYS_SECTION_ID, title: 'Remember this' });
  if (content.references && content.references.length > 0) sections.push({ id: REFERENCES_SECTION_ID, title: 'Go deeper' });
  return { headingIds, sections };
}

/** Id of the section heading most recently scrolled past (scroll-spy). */
export function useActiveSection(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (ids.length === 0) return;
    const update = () => {
      // The active section is the last heading whose top is above ~30% of the viewport.
      const threshold = window.innerHeight * 0.3;
      let current: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= threshold) current = id;
      }
      setActive(current);
    };
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ids]);

  return active;
}
