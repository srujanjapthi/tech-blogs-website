import type { Module } from '@/content/types';

export const workloads: Module = {
  id: 'workloads',
  title: "Running Workloads",
  summary: "Pods, Deployments, rolling updates, health checks and the other workload types.",
  lessons: [
    {
      slug: 'pods',
      title: "Pods",
      summary: "The smallest thing Kubernetes runs: one or more containers that share a network and storage.",
      level: 'beginner',
      minutes: 12,
      load: () => import('./pods'),
    },
    {
      slug: 'replicasets-and-deployments',
      title: "ReplicaSets and Deployments",
      summary: "Keep a set number of Pods running, find them with labels, and heal automatically when one dies.",
      level: 'beginner',
      minutes: 12,
      load: () => import('./replicasets-and-deployments'),
    },
    {
      slug: 'rolling-updates-and-rollbacks',
      title: "Rolling Updates and Rollbacks",
      summary: "Ship a new version with no downtime, control the pace, and go back when it breaks.",
      level: 'intermediate',
      minutes: 13,
      load: () => import('./rolling-updates-and-rollbacks'),
    },
    {
      slug: 'probes-and-pod-health',
      title: "Probes and Pod Health",
      summary: "Liveness, readiness and startup probes: how Kubernetes knows a container is alive and ready for traffic.",
      level: 'intermediate',
      minutes: 17,
      load: () => import('./probes-and-pod-health'),
    },
    {
      slug: 'statefulsets-daemonsets-and-jobs',
      title: "StatefulSets, DaemonSets and Jobs",
      summary: "Workloads that need stable identity, one copy per node, or to run once and finish.",
      level: 'intermediate',
      minutes: 17,
      load: () => import('./statefulsets-daemonsets-and-jobs'),
    },
  ],
};
