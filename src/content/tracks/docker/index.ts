import type { Track } from '@/content/types';
import { foundations } from './01-foundations';
import { internals } from './02-internals';
import { buildingImages } from './03-building-images';
import { runningApps } from './04-running-apps';

export const dockerTrack: Track = {
  id: 'docker',
  title: "Docker",
  shortTitle: "Docker",
  tagline: "Package an app once and run it the same way everywhere.",
  description:
    "Learn containers from the ground up: what problem they solve, how Docker works inside Linux, how to build small and safe images, and how to run real multi-container apps.",
  category: 'Infrastructure',
  icon: 'docker',
  status: 'available',
  modules: [foundations, internals, buildingImages, runningApps],
};
