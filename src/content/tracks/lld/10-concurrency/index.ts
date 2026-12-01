import type { Module } from '@/content/types';

export const concurrency: Module = {
  id: 'concurrency',
  title: "Concurrency",
  summary: "What goes wrong when work runs at the same time, and how to design objects that stay correct.",
  lessons: [
    {
      slug: 'concurrency-basics',
      title: "Concurrency Basics and Race Conditions",
      summary: "Threads, shared state, and how two operations on the same object can interleave and corrupt it.",
      level: 'advanced',
      minutes: 18,
      load: () => import('./concurrency-basics'),
    },
    {
      slug: 'locks-and-synchronization',
      title: "Locks, Semaphores and Deadlocks",
      summary: "Mutual exclusion, limiting access to N at a time, and how two locks can freeze a program.",
      level: 'advanced',
      minutes: 21,
      load: () => import('./locks-and-synchronization'),
    },
    {
      slug: 'thread-safe-design',
      title: "Designing Thread-Safe Classes",
      summary: "Immutability, confinement, atomic operations, concurrent collections, and optimistic versus pessimistic locking.",
      level: 'advanced',
      minutes: 20,
      load: () => import('./thread-safe-design'),
    },
    {
      slug: 'concurrency-patterns',
      title: "Concurrency Patterns",
      summary: "Producer-consumer queues, thread pools and read-write locks: proven shapes for concurrent work.",
      level: 'advanced',
      minutes: 18,
      load: () => import('./concurrency-patterns'),
    },
  ],
};
