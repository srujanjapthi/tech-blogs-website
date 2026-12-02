import type { Module } from '@/content/types';

export const foundations: Module = {
  id: 'foundations',
  title: "Getting Started",
  summary: "What low-level design is, what classes and objects are, and how to read a class diagram.",
  lessons: [
    {
      slug: 'what-is-low-level-design',
      title: "What Is Low-Level Design",
      summary: "The design of the inside of one application: its classes, their jobs and how they talk. How it differs from system design, and what good design looks like.",
      level: 'beginner',
      minutes: 14,
      load: () => import('./what-is-low-level-design'),
    },
    {
      slug: 'classes-and-objects',
      title: "Classes and Objects",
      summary: "A class describes the data and behavior every object of its kind has; an object is one instance with its own values, like one line on a menu card. Constructors, references, instance and static members.",
      level: 'beginner',
      minutes: 12,
      load: () => import('./classes-and-objects'),
    },
    {
      slug: 'reading-class-diagrams',
      title: "Reading Class Diagrams",
      summary: "The UML box with a name, fields and methods: visibility symbols, types, static and abstract members, interfaces and enums.",
      level: 'beginner',
      minutes: 10,
      load: () => import('./reading-class-diagrams'),
    },
  ],
};
