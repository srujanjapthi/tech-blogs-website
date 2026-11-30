import { describe, expect, it } from 'vitest';
import { TRACKS, flattenLessons } from './registry';
import { validateReadability } from './validate';

/**
 * Plain-English check (see validateReadability in ./validate.ts).
 * Filter to one module with:  npx vitest run src/content/readability.test.ts -t "plain english: <module-id>/"
 */
describe.each(TRACKS.map((t) => [t.id, t] as const))('readability %s', (_id, track) => {
  const cases = flattenLessons(track).map(({ lesson, module }) => [`plain english: ${module.id}/${lesson.slug}`, lesson] as const);
  if (cases.length === 0) return;

  it.each(cases)('%s', async (where, lesson) => {
    const { default: content } = await lesson.load();
    expect(validateReadability(content, where)).toEqual([]);
  });
});
