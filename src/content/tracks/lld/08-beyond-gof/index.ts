import type { Module } from '@/content/types';

export const beyondGof: Module = {
  id: 'beyond-gof',
  title: "Beyond the Classic Patterns",
  summary: "Patterns used every day that are not in the original book, how to choose between look-alike patterns, and the anti-patterns to avoid.",
  lessons: [
    {
      slug: 'null-object',
      title: "Null Object",
      summary: "Replace null checks everywhere with an object that safely does nothing.",
      level: 'intermediate',
      minutes: 14,
      load: () => import('./null-object'),
    },
    {
      slug: 'repository-pattern',
      title: "Repository",
      summary: "Hide how objects are stored behind a collection-like interface, so business code never writes queries.",
      level: 'intermediate',
      minutes: 18,
      load: () => import('./repository-pattern'),
    },
    {
      slug: 'layered-architecture-and-mvc',
      title: "Layered Architecture and MVC",
      summary: "Split an application into layers with one job each: controllers, services, repositories and models.",
      level: 'intermediate',
      minutes: 18,
      load: () => import('./layered-architecture-and-mvc'),
    },
    {
      slug: 'object-pool',
      title: "Object Pool",
      summary: "Reuse a fixed set of expensive objects, such as database connections, instead of creating new ones.",
      level: 'intermediate',
      minutes: 17,
      load: () => import('./object-pool'),
    },
    {
      slug: 'choosing-the-right-pattern',
      title: "Choosing the Right Pattern",
      summary: "Patterns that look alike and solve different problems: Strategy or State, Decorator or Proxy, Factory or Builder.",
      level: 'advanced',
      minutes: 21,
      load: () => import('./choosing-the-right-pattern'),
    },
    {
      slug: 'design-anti-patterns',
      title: "Design Anti-Patterns",
      summary: "Common designs that look reasonable and cause pain: God objects, anemic models, overuse of singletons and more.",
      level: 'intermediate',
      minutes: 18,
      load: () => import('./design-anti-patterns'),
    },
  ],
};
