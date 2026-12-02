import type { Module } from '@/content/types';

export const uml: Module = {
  id: 'uml',
  title: "Modeling with UML",
  summary: "The diagrams designers use to show structure and behavior: relationships, use cases, sequences, states and activities.",
  lessons: [
    {
      slug: 'class-relationships',
      title: "Relationships Between Classes",
      summary: "Association, aggregation, composition, dependency, inheritance and realization, with multiplicity, in code and in UML.",
      level: 'intermediate',
      minutes: 18,
      load: () => import('./class-relationships'),
    },
    {
      slug: 'use-case-diagrams',
      title: "Use Case Diagrams",
      summary: "Who uses the system and what they can do with it: actors, use cases, and the include and extend links.",
      level: 'beginner',
      minutes: 13,
      load: () => import('./use-case-diagrams'),
    },
    {
      slug: 'sequence-diagrams',
      title: "Sequence Diagrams",
      summary: "Which object calls which, in what order: lifelines, messages, return values, and conditions and loops.",
      level: 'intermediate',
      minutes: 13,
      load: () => import('./sequence-diagrams'),
    },
    {
      slug: 'state-diagrams',
      title: "State Diagrams",
      summary: "The states one object moves through, the events that move it, and the rules that guard each move.",
      level: 'intermediate',
      minutes: 11,
      load: () => import('./state-diagrams'),
    },
    {
      slug: 'activity-diagrams',
      title: "Activity Diagrams",
      summary: "The steps of a process as a flowchart: actions, decisions, parallel work and swimlanes.",
      level: 'beginner',
      minutes: 11,
      load: () => import('./activity-diagrams'),
    },
  ],
};
