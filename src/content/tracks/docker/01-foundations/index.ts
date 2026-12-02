import type { Module } from '@/content/types';

export const foundations: Module = {
  id: 'foundations',
  title: "Why Containers",
  summary: "The problem containers solve, how they differ from virtual machines, and your first running container.",
  lessons: [
    {
      slug: 'the-problem-containers-solve',
      title: "The Problem Containers Solve",
      summary: "\"It works on my machine\": why apps break when they move, and the idea of packaging an app with everything it needs.",
      level: 'beginner',
      minutes: 10,
      load: () => import('./the-problem-containers-solve'),
    },
    {
      slug: 'containers-vs-virtual-machines',
      title: "Containers vs Virtual Machines",
      summary: "Two ways to isolate apps: a whole computer per app, or a fenced-off process sharing one kernel.",
      level: 'beginner',
      minutes: 12,
      load: () => import('./containers-vs-virtual-machines'),
    },
    {
      slug: 'images-and-containers',
      title: "Images and Containers",
      summary: "The two words you will use most: the read-only template, and the running thing made from it.",
      level: 'beginner',
      minutes: 9,
      load: () => import('./images-and-containers'),
    },
    {
      slug: 'your-first-container',
      title: "Your First Container",
      summary: "Run, list, inspect, stop and remove a container, and what Docker does at each command.",
      level: 'beginner',
      minutes: 10,
      load: () => import('./your-first-container'),
    },
  ],
};
