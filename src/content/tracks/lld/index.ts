import type { Track } from '@/content/types';
import { foundations } from './01-foundations';
import { oop } from './02-oop';
import { uml } from './03-uml';
import { principles } from './04-principles';
import { creationalPatterns } from './05-creational-patterns';
import { structuralPatterns } from './06-structural-patterns';
import { behavioralPatterns } from './07-behavioral-patterns';
import { beyondGof } from './08-beyond-gof';
import { cleanCode } from './09-clean-code';
import { concurrency } from './10-concurrency';
import { approach } from './11-approach';
import { projectsBuildingBlocks } from './12-projects-building-blocks';
import { projectsGamesMachines } from './13-projects-games-machines';
import { projectsApplications } from './14-projects-applications';

export const lldTrack: Track = {
  id: 'low-level-design',
  title: "Low-Level Design",
  shortTitle: "LLD",
  tagline: "Turn requirements into clean classes and code that is easy to change.",
  description:
    "Learn to design the inside of an application: objects, classes and how they work together. Start with object-oriented programming and UML, learn the design principles, every classic design pattern, clean code and concurrency, then build twenty-two complete projects step by step, in Java and TypeScript.",
  category: 'Software Design',
  icon: 'lld',
  status: 'available',
  modules: [foundations, oop, uml, principles, creationalPatterns, structuralPatterns, behavioralPatterns, beyondGof, cleanCode, concurrency, approach, projectsBuildingBlocks, projectsGamesMachines, projectsApplications],
};
