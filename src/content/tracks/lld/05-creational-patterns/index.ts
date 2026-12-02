import type { Module } from '@/content/types';

export const creationalPatterns: Module = {
  id: 'creational-patterns',
  title: "Creational Patterns",
  summary: "What design patterns are, and five patterns that control how objects are created.",
  lessons: [
    {
      slug: 'design-patterns-overview',
      title: "What Design Patterns Are",
      summary: "Named, proven solutions to common design problems: where they come from, the three families, and when not to use one.",
      level: 'intermediate',
      minutes: 15,
      load: () => import('./design-patterns-overview'),
    },
    {
      slug: 'singleton',
      title: "Singleton",
      summary: "One shared instance of a class: how to build it safely, why it is often a trap, and better options.",
      level: 'intermediate',
      minutes: 22,
      load: () => import('./singleton'),
    },
    {
      slug: 'factory-method',
      title: "Factory Method",
      summary: "Let a method decide which class to create, so the code that uses an object does not depend on its concrete class.",
      level: 'intermediate',
      minutes: 14,
      load: () => import('./factory-method'),
    },
    {
      slug: 'abstract-factory',
      title: "Abstract Factory",
      summary: "Create whole families of related objects that are made to work together.",
      level: 'intermediate',
      minutes: 15,
      load: () => import('./abstract-factory'),
    },
    {
      slug: 'builder',
      title: "Builder",
      summary: "Build a complex object step by step, and stop writing constructors with ten parameters.",
      level: 'intermediate',
      minutes: 15,
      load: () => import('./builder'),
    },
    {
      slug: 'prototype',
      title: "Prototype",
      summary: "Create new objects by copying an existing one, and the difference between shallow and deep copies.",
      level: 'intermediate',
      minutes: 15,
      load: () => import('./prototype'),
    },
  ],
};
