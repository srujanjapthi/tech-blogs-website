import type { Module } from '@/content/types';

export const foundations: Module = {
  id: 'foundations',
  title: "Why Kubernetes",
  summary: "What goes wrong when you run containers on many machines, and how a cluster fixes it.",
  lessons: [
    {
      slug: 'why-kubernetes',
      title: "Why Kubernetes",
      summary: "From one container on one machine to hundreds on many: the jobs an orchestrator takes over.",
      level: 'beginner',
      minutes: 10,
      load: () => import('./why-kubernetes'),
    },
    {
      slug: 'cluster-architecture',
      title: "Cluster Architecture",
      summary: "The control plane and the worker nodes: the API server, etcd, the scheduler, controllers, the kubelet and kube-proxy.",
      level: 'beginner',
      minutes: 13,
      load: () => import('./cluster-architecture'),
    },
    {
      slug: 'desired-state-and-controllers',
      title: "Desired State and Controllers",
      summary: "You declare what you want; control loops keep comparing it with reality and fix the difference.",
      level: 'beginner',
      minutes: 11,
      load: () => import('./desired-state-and-controllers'),
    },
    {
      slug: 'kubectl-and-your-first-pod',
      title: "kubectl and Your First Pod",
      summary: "Talk to a cluster, create a Pod from a YAML file, and follow what each component does next.",
      level: 'beginner',
      minutes: 11,
      load: () => import('./kubectl-and-your-first-pod'),
    },
  ],
};
