import type { Module } from '@/content/types';

export const cleanCode: Module = {
  id: 'clean-code',
  title: "Clean Code",
  summary: "Naming and methods, entities and value objects, error handling, testability and refactoring.",
  lessons: [
    {
      slug: 'clean-classes-and-methods',
      title: "Clean Classes and Methods",
      summary: "Names that explain themselves, small methods, guard clauses, and separating commands from queries.",
      level: 'beginner',
      minutes: 16,
      load: () => import('./clean-classes-and-methods'),
    },
    {
      slug: 'entities-and-value-objects',
      title: "Entities, Value Objects and Immutability",
      summary: "Objects with an identity versus objects defined only by their values, such as Money, and why value objects should never change.",
      level: 'intermediate',
      minutes: 22,
      load: () => import('./entities-and-value-objects'),
    },
    {
      slug: 'error-handling',
      title: "Designing Error Handling",
      summary: "Fail fast, validate at the edges, use custom exception types, and choose between exceptions and result values.",
      level: 'intermediate',
      minutes: 20,
      load: () => import('./error-handling'),
    },
    {
      slug: 'designing-for-testability',
      title: "Designing for Testability",
      summary: "Code that is easy to test is usually well designed: seams, fakes and pure functions.",
      level: 'intermediate',
      minutes: 16,
      load: () => import('./designing-for-testability'),
    },
    {
      slug: 'code-smells-and-refactoring',
      title: "Code Smells and Refactoring",
      summary: "Signs that a design is going wrong, and small safe steps to improve it without breaking anything.",
      level: 'intermediate',
      minutes: 16,
      load: () => import('./code-smells-and-refactoring'),
    },
  ],
};
