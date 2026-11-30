import type { Module } from '@/content/types';

export const makingItFast: Module = {
  id: 'performance',
  title: "Making It Fast",
  summary: "Caching at every layer and pushing content close to users.",
  lessons: [
    {
      slug: 'caching-fundamentals',
      title: "Caching Fundamentals",
      summary: "Keep a copy of hot data in fast memory: hits, misses, and where caches live.",
      level: 'beginner',
      minutes: 18,
      load: () => import('./caching-fundamentals'),
    },
    {
      slug: 'caching-strategies',
      title: "Caching Strategies",
      summary: "Cache-aside, read-through, write-through and write-back, and when each fits.",
      level: 'intermediate',
      minutes: 16,
      load: () => import('./caching-strategies'),
    },
    {
      slug: 'cache-invalidation-and-eviction',
      title: "Cache Invalidation and Eviction",
      summary: "Keeping cached data fresh, choosing what to throw out, and avoiding stampedes.",
      level: 'intermediate',
      minutes: 23,
      load: () => import('./cache-invalidation-and-eviction'),
    },
    {
      slug: 'content-delivery-networks',
      title: "Content Delivery Networks",
      summary: "Serving files from servers near each user, and caching at the edge.",
      level: 'beginner',
      minutes: 15,
      load: () => import('./content-delivery-networks'),
    },
  ],
};
