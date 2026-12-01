import type { Module } from '@/content/types';

export const approach: Module = {
  id: 'approach',
  title: "Solving Design Problems",
  summary: "A repeatable method for any low-level design problem, in an interview or at work.",
  lessons: [
    {
      slug: 'approach-to-lld-problems',
      title: "A Method for Any Design Problem",
      summary: "Six steps from a vague problem to working code: clarify, find entities, relate them, draw, code the key flows, then extend.",
      level: 'intermediate',
      minutes: 20,
      load: () => import('./approach-to-lld-problems'),
    },
    {
      slug: 'from-requirements-to-classes',
      title: "From Requirements to Classes",
      summary: "Find classes, fields and methods in a problem statement, and decide which object owns each job.",
      level: 'intermediate',
      minutes: 20,
      load: () => import('./from-requirements-to-classes'),
    },
    {
      slug: 'lld-interview-tips',
      title: "Design Interviews: Tips and Common Mistakes",
      summary: "What interviewers look for in a design or machine coding round, how to use the time, and the mistakes that cost the most.",
      level: 'intermediate',
      minutes: 14,
      load: () => import('./lld-interview-tips'),
    },
  ],
};
