import { describe, expect, it } from 'vitest';
import { TRACKS, flattenLessons } from './registry';
import { validateLesson, validateTrack } from './validate';

/**
 * Validates every track manifest and every lesson body.
 * Filter to one module with:  npx vitest run src/content -t "<module-id>"
 */

describe.each(TRACKS.map((t) => [t.id, t] as const))('track %s', (_id, track) => {
  it('has a valid structure', () => {
    expect(validateTrack(track)).toEqual([]);
  });

  const trackSlugs = new Set(flattenLessons(track).map((e) => e.lesson.slug));
  const cases = flattenLessons(track).map(({ lesson, module }) => [`${module.id} › ${lesson.slug}`, lesson] as const);
  if (cases.length === 0) return;

  it.each(cases)('%s', async (where, lesson) => {
    const { default: content } = await lesson.load();
    expect(validateLesson(content, { where, trackSlugs })).toEqual([]);
  });
});
