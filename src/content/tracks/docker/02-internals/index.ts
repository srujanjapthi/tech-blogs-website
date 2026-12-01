import type { Module } from '@/content/types';

export const internals: Module = {
  id: 'internals',
  title: "How Docker Works Inside",
  summary: "The pieces behind the docker command and the Linux features that make containers possible.",
  lessons: [
    {
      slug: 'docker-architecture',
      title: "Docker Architecture",
      summary: "From the docker command to a running process: the CLI, the Docker daemon, containerd, runc and registries.",
      level: 'intermediate',
      minutes: 12,
      load: () => import('./docker-architecture'),
    },
    {
      slug: 'namespaces-and-cgroups',
      title: "Namespaces and cgroups",
      summary: "The two Linux features behind every container: what a process can see, and how much it can use.",
      level: 'intermediate',
      minutes: 12,
      load: () => import('./namespaces-and-cgroups'),
    },
    {
      slug: 'image-layers-and-storage',
      title: "Image Layers and Storage",
      summary: "How images are stacked from read-only layers, shared between containers, and changed with copy-on-write.",
      level: 'intermediate',
      minutes: 11,
      load: () => import('./image-layers-and-storage'),
    },
    {
      slug: 'container-lifecycle',
      title: "The Container Lifecycle",
      summary: "Created, running, paused, stopped and removed: states, signals, exit codes and restart policies.",
      level: 'intermediate',
      minutes: 12,
      load: () => import('./container-lifecycle'),
    },
  ],
};
