import type { Module } from '@/content/types';

export const runningApps: Module = {
  id: 'running-apps',
  title: "Running Real Apps",
  summary: "Networking, data, configuration, multi-container apps and security, ending with a complete project.",
  lessons: [
    {
      slug: 'container-networking',
      title: "Container Networking",
      summary: "How containers talk to each other and to the outside world: bridge networks, port publishing and DNS.",
      level: 'intermediate',
      minutes: 14,
      load: () => import('./container-networking'),
    },
    {
      slug: 'volumes-and-data',
      title: "Volumes and Persistent Data",
      summary: "Why data inside a container disappears, and how volumes and bind mounts keep it.",
      level: 'intermediate',
      minutes: 11,
      load: () => import('./volumes-and-data'),
    },
    {
      slug: 'configuration-and-secrets',
      title: "Configuration and Secrets",
      summary: "Passing settings into containers, and keeping passwords and keys out of images.",
      level: 'intermediate',
      minutes: 12,
      load: () => import('./configuration-and-secrets'),
    },
    {
      slug: 'docker-compose',
      title: "Docker Compose",
      summary: "Describe a whole app of several containers in one file and start it with one command.",
      level: 'intermediate',
      minutes: 16,
      load: () => import('./docker-compose'),
    },
    {
      slug: 'container-security',
      title: "Container Security",
      summary: "Run as a non-root user, drop privileges, keep images minimal and scan them for known flaws.",
      level: 'advanced',
      minutes: 17,
      load: () => import('./container-security'),
    },
    {
      slug: 'project-containerize-a-web-app',
      title: "Project: Containerize a Web App",
      summary: "Take an API, a database and a cache from source code to a running, healthy multi-container app.",
      level: 'advanced',
      minutes: 22,
      load: () => import('./project-containerize-a-web-app'),
    },
  ],
};
