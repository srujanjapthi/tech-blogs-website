import { describe, expect, it } from 'vitest';
import { SEARCH_INDEX, searchLessons } from './searchIndex';

describe('searchLessons', () => {
  it('indexes every lesson with a course number, terms and sections', () => {
    expect(SEARCH_INDEX.length).toBeGreaterThan(60);
    expect(SEARCH_INDEX[0]?.number).toBe('1.1');
    expect(SEARCH_INDEX.some((e) => e.terms.length > 0 && e.sections.length > 0)).toBe(true);
  });

  it('ranks title matches first', () => {
    expect(searchLessons('consistent hashing')[0]?.title).toBe('Consistent Hashing');
  });

  it('finds lessons by a defined term, not just the title', () => {
    expect(searchLessons('quorum').length).toBeGreaterThan(0);
  });

  it('finds the relevant lesson for a whole selected sentence', () => {
    const results = searchLessons('The load balancer sends health checks to every server and stops routing to unhealthy ones.');
    expect(results.slice(0, 3).some((r) => r.title === 'Load Balancers')).toBe(true);
  });

  it('links straight to a matching section when there is one', () => {
    const hit = searchLessons('health checks')[0];
    expect(hit?.href).toContain('#');
  });

  it('returns nothing for meaningless input', () => {
    expect(searchLessons('zzzz qqqq')).toEqual([]);
  });
});
