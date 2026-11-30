import type { Module } from '@/content/types';

export const networking: Module = {
  id: 'networking',
  title: "Networking",
  summary: "How Pods get addresses, find each other and receive traffic from outside the cluster.",
  lessons: [
    {
      slug: 'kubernetes-networking-model',
      title: "The Kubernetes Networking Model",
      summary: "Every Pod gets its own IP address and can reach every other Pod: the rules and the plugins that make it true.",
      level: 'intermediate',
      minutes: 16,
      load: () => import('./kubernetes-networking-model'),
    },
    {
      slug: 'services',
      title: "Services",
      summary: "A stable name and address in front of Pods that come and go: ClusterIP, NodePort, LoadBalancer and cluster DNS.",
      level: 'intermediate',
      minutes: 17,
      load: () => import('./services'),
    },
    {
      slug: 'ingress-and-gateway-api',
      title: "Ingress and the Gateway API",
      summary: "Route outside HTTP traffic to the right Service by host name and path, with TLS.",
      level: 'intermediate',
      minutes: 16,
      load: () => import('./ingress-and-gateway-api'),
    },
    {
      slug: 'network-policies',
      title: "Network Policies",
      summary: "A firewall for Pods: allow only the traffic each app needs.",
      level: 'advanced',
      minutes: 14,
      load: () => import('./network-policies'),
    },
  ],
};
