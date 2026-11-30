import type { Track } from '@/content/types';
import { foundations } from './01-foundations';
import { workloads } from './02-workloads';
import { networking } from './03-networking';
import { configStorageScheduling } from './04-config-storage-scheduling';
import { operations } from './05-operations';

export const kubernetesTrack: Track = {
  id: 'kubernetes',
  title: "Kubernetes",
  shortTitle: "Kubernetes",
  tagline: "Run containers across many machines and keep them running.",
  description:
    "Learn how Kubernetes works inside and how to use it well: the cluster architecture, workloads, networking, storage, scheduling, scaling and day-to-day operations, ending with a full deployment.",
  category: 'Infrastructure',
  icon: 'kubernetes',
  status: 'available',
  modules: [foundations, workloads, networking, configStorageScheduling, operations],
};
