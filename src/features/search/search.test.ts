import { describe, expect, it } from 'vitest';
import { SEARCH_INDEX, oneEditApart, search, searchLessons } from './searchIndex';
import { stemOf } from './searchText';

const titles = (query: string, n = 3) => searchLessons(query).slice(0, n).map((r) => r.title);

describe('searchLessons', () => {
  it('indexes every lesson with a course number, terms, sections and body words', () => {
    expect(SEARCH_INDEX.length).toBeGreaterThan(60);
    expect(SEARCH_INDEX[0]?.number).toBe('1.1');
    expect(SEARCH_INDEX.some((e) => e.terms.length > 0 && e.sections.length > 0)).toBe(true);
    expect(SEARCH_INDEX.filter((e) => e.body.length > 0).length).toBeGreaterThan(SEARCH_INDEX.length / 2);
  });

  it('ranks title matches first', () => {
    expect(searchLessons('consistent hashing')[0]?.title).toBe('Consistent Hashing');
  });

  it('gives the title bonus to other forms of the word, then keeps course order', () => {
    expect(titles('cache', 2)).toEqual(['Caching Fundamentals', 'Caching Strategies']);
    expect(searchLessons('caching')[0]?.title).toBe('Caching Fundamentals');
  });

  it('prefers the title that is mostly the query', () => {
    expect(searchLessons('pod')[0]?.title).toBe('Pods');
    expect(searchLessons('load balancer')[0]?.title).toBe('Load Balancers');
  });

  it('does not treat a word inside a longer word as a title match', () => {
    expect(searchLessons('server')[0]?.title).toBe('Clients and Servers');
  });

  it('finds lessons by a defined term, not just the title', () => {
    expect(searchLessons('quorum').length).toBeGreaterThan(0);
  });

  it('finds names that appear only in the lesson text', () => {
    const kafka = searchLessons('kafka');
    expect(kafka.length).toBeGreaterThanOrEqual(5);
    expect(kafka.some((r) => r.title === 'Pub/Sub and Event Streaming')).toBe(true);
    expect(searchLessons('redis').length).toBeGreaterThan(5);
  });

  it('expands abbreviations', () => {
    expect(titles('solid', 5)).toEqual([
      'Single Responsibility Principle',
      'Open/Closed Principle',
      'Liskov Substitution Principle',
      'Interface Segregation Principle',
      'Dependency Inversion and Injection',
    ]);
    expect(searchLessons('k8s')[0]?.courseTitle).toBe('Kubernetes');
    expect(searchLessons('lb')[0]?.title).toBe('Load Balancers');
    expect(searchLessons('mq')[0]?.title).toBe('Message Queues');
    expect(searchLessons('gc').length).toBeGreaterThan(0);
  });

  it('corrects a word with one wrong letter when nothing matches', () => {
    const outcome = search('kuberntes');
    expect(outcome.correctedQuery).toBe('kubernetes');
    expect(outcome.results[0]?.courseTitle).toBe('Kubernetes');
    expect(search('kubernetes').correctedQuery).toBeUndefined();
  });

  it('finds the relevant lesson for a whole selected sentence', () => {
    const results = searchLessons('The load balancer sends health checks to every server and stops routing to unhealthy ones.');
    expect(results.slice(0, 3).some((r) => r.title === 'Load Balancers')).toBe(true);
  });

  it('links to a section only when its heading matches more than the title', () => {
    const lb = searchLessons('health checks').find((r) => r.title === 'Load Balancers');
    expect(lb?.href).toMatch(/#health-checks/);
    expect(searchLessons('pod')[0]?.href).toBe('/learn/kubernetes/pods');
    expect(searchLessons('stampede')[0]?.href).toMatch(/#cache-stampede/);
  });

  it('counts every match, not only those shown', () => {
    const outcome = search('kubernetes', 8);
    expect(outcome.results).toHaveLength(8);
    expect(outcome.total).toBeGreaterThan(8);
  });

  it('returns nothing for meaningless input', () => {
    expect(searchLessons('zzzz qqqq')).toEqual([]);
    expect(search('blorptangle')).toEqual({ results: [], total: 0 });
    expect(search('   ')).toEqual({ results: [], total: 0 });
  });
});

describe('word helpers', () => {
  it('stems common word endings', () => {
    expect(stemOf('caching')).toBe(stemOf('cache'));
    expect(stemOf('balancers')).toBe(stemOf('balancer'));
    expect(stemOf('redis')).toBe('redis');
    expect(stemOf('server')).toBe('server');
  });

  it('spots words one edit apart', () => {
    expect(oneEditApart('kuberntes', 'kubernetes')).toBe(true);
    expect(oneEditApart('kuberentes', 'kubernetes')).toBe(true);
    expect(oneEditApart('cachr', 'cache')).toBe(true);
    expect(oneEditApart('caches', 'cache')).toBe(true);
    expect(oneEditApart('kubernetes', 'kubernetes')).toBe(false);
    expect(oneEditApart('kbrntes', 'kubernetes')).toBe(false);
  });
});
