import type { Module } from '@/content/types';

export const buildingImages: Module = {
  id: 'building-images',
  title: "Building Images",
  summary: "Write Dockerfiles that build fast, produce small images and are easy to share.",
  lessons: [
    {
      slug: 'writing-a-dockerfile',
      title: "Writing a Dockerfile",
      summary: "The instructions that turn source code into an image, one line at a time.",
      level: 'beginner',
      minutes: 12,
      load: () => import('./writing-a-dockerfile'),
    },
    {
      slug: 'build-cache-and-layer-order',
      title: "The Build Cache and Layer Order",
      summary: "Why the order of Dockerfile lines decides whether a rebuild takes two seconds or two minutes.",
      level: 'intermediate',
      minutes: 11,
      load: () => import('./build-cache-and-layer-order'),
    },
    {
      slug: 'multi-stage-builds',
      title: "Multi-Stage Builds and Small Images",
      summary: "Build with every tool you need, then ship only what runs: smaller, faster and safer images.",
      level: 'intermediate',
      minutes: 9,
      load: () => import('./multi-stage-builds'),
    },
    {
      slug: 'tags-and-registries',
      title: "Tags, Digests and Registries",
      summary: "Naming images, pushing and pulling them, and why the latest tag is a trap.",
      level: 'intermediate',
      minutes: 12,
      load: () => import('./tags-and-registries'),
    },
    {
      slug: 'multi-platform-images',
      title: "Multi-Platform Images",
      summary: "One image name that runs on Intel and ARM machines: platforms, manifest lists and building with buildx.",
      level: 'intermediate',
      minutes: 15,
      load: () => import('./multi-platform-images'),
    },
  ],
};
