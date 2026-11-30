import type { Track } from '@/content/types';
import { foundations } from './01-foundations';
import { scaling } from './02-scaling';
import { data } from './03-data';
import { makingItFast } from './04-performance';
import { asyncCommunication } from './05-async';
import { reliability } from './06-reliability';
import { distributed } from './07-distributed';
import { aiSystems } from './08-ai-systems';
import { projects } from './09-projects';

export const hldTrack: Track = {
  id: 'system-design',
  title: 'System Design',
  shortTitle: 'System Design',
  tagline: 'From how the web works to designing real products end to end.',
  description:
    'Learn high-level system design one small step at a time. Every concept builds on the one before it, with animated diagrams you can step through and labs you can break.',
  category: 'Architecture',
  icon: 'system-design',
  status: 'available',
  modules: [foundations, scaling, data, makingItFast, asyncCommunication, reliability, distributed, aiSystems, projects],
};
