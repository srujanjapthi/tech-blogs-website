import type { Module } from '@/content/types';

export const configStorageScheduling: Module = {
  id: 'config-storage-scheduling',
  title: "Configuration, Storage and Scheduling",
  summary: "Settings and secrets, persistent data, resource limits, Pod placement and autoscaling.",
  lessons: [
    {
      slug: 'configmaps-and-secrets',
      title: "ConfigMaps and Secrets",
      summary: "Keep configuration out of images, and understand what a Kubernetes Secret does and does not protect.",
      level: 'intermediate',
      minutes: 15,
      load: () => import('./configmaps-and-secrets'),
    },
    {
      slug: 'persistent-volumes',
      title: "Persistent Volumes and Storage Classes",
      summary: "Give Pods storage that outlives them: volumes, claims, storage classes and dynamic provisioning.",
      level: 'intermediate',
      minutes: 15,
      load: () => import('./persistent-volumes'),
    },
    {
      slug: 'resource-requests-and-limits',
      title: "Resource Requests and Limits",
      summary: "How much CPU and memory a container asks for and may use, and what happens when it uses more.",
      level: 'intermediate',
      minutes: 13,
      load: () => import('./resource-requests-and-limits'),
    },
    {
      slug: 'scheduling-in-depth',
      title: "Scheduling in Depth",
      summary: "How the scheduler picks a node, and how to steer it with selectors, affinity, taints and spread rules.",
      level: 'advanced',
      minutes: 22,
      load: () => import('./scheduling-in-depth'),
    },
    {
      slug: 'autoscaling',
      title: "Autoscaling",
      summary: "Add and remove Pods and nodes automatically as load changes.",
      level: 'advanced',
      minutes: 18,
      load: () => import('./autoscaling'),
    },
  ],
};
