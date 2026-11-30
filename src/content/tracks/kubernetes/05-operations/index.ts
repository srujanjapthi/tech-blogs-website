import type { Module } from '@/content/types';

export const operations: Module = {
  id: 'operations',
  title: "Operating Kubernetes",
  summary: "Access control, debugging, packaging and delivery, ending with a complete deployment.",
  lessons: [
    {
      slug: 'namespaces-and-rbac',
      title: "Namespaces and RBAC",
      summary: "Divide a cluster between teams and give every person and program only the access it needs.",
      level: 'intermediate',
      minutes: 17,
      load: () => import('./namespaces-and-rbac'),
    },
    {
      slug: 'debugging-and-observability',
      title: "Debugging and Observability",
      summary: "Find out why a Pod is Pending, crashing or unreachable, with the commands that answer each question.",
      level: 'intermediate',
      minutes: 13,
      load: () => import('./debugging-and-observability'),
    },
    {
      slug: 'helm-and-kustomize',
      title: "Helm and Kustomize",
      summary: "Package and customize sets of manifests instead of copying YAML for every environment.",
      level: 'intermediate',
      minutes: 14,
      load: () => import('./helm-and-kustomize'),
    },
    {
      slug: 'gitops-and-delivery',
      title: "GitOps and Continuous Delivery",
      summary: "Keep the desired state in Git and let a controller apply it: how teams ship to Kubernetes.",
      level: 'advanced',
      minutes: 18,
      load: () => import('./gitops-and-delivery'),
    },
    {
      slug: 'project-deploy-a-web-app',
      title: "Project: Deploy a Web App",
      summary: "Take a containerized app to production on Kubernetes: Deployment, Service, Ingress, config, autoscaling and safe rollouts.",
      level: 'advanced',
      minutes: 25,
      load: () => import('./project-deploy-a-web-app'),
    },
  ],
};
