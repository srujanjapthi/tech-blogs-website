import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

/**
 * Every interactive lab, keyed by id. Lessons reference labs by id, and the
 * content validator checks the id exists here. Each lab is code-split so its
 * JavaScript only downloads when a lesson that uses it is opened.
 *
 * To add a lab: create `src/labs/<name>/<Name>Lab.tsx` with a default export,
 * then register it below.
 */
const loaders = {
  'load-balancer': () => import('./load-balancer/LoadBalancerLab'),
  cache: () => import('./cache/CacheLab'),
  estimation: () => import('./estimation/EstimationLab'),
  replication: () => import('./replication/ReplicationLab'),
  'consistent-hashing': () => import('./consistent-hashing/ConsistentHashingLab'),
  'message-queue': () => import('./message-queue/MessageQueueLab'),
  'rate-limiter': () => import('./rate-limiter/RateLimiterLab'),
  'circuit-breaker': () => import('./circuit-breaker/CircuitBreakerLab'),
  'bloom-filter': () => import('./bloom-filter/BloomFilterLab'),
  'ci-cd-pipeline': () => import('./ci-cd-pipeline/PipelineLab'),
  'docker-build-cache': () => import('./docker-build-cache/BuildCacheLab'),
  'k8s-self-healing': () => import('./k8s-self-healing/SelfHealingLab'),
  'k8s-rolling-update': () => import('./k8s-rolling-update/RollingUpdateLab'),
  'race-condition': () => import('./race-condition/RaceConditionLab'),
  'vending-machine': () => import('./vending-machine/VendingMachineLab'),
  'lru-cache': () => import('./lru-cache/LruCacheLab'),
  elevator: () => import('./elevator/ElevatorLab'),
} satisfies Record<string, () => Promise<{ default: ComponentType }>>;

export type LabId = keyof typeof loaders;

export const LAB_IDS = Object.keys(loaders) as LabId[];

const cache = new Map<LabId, LazyExoticComponent<ComponentType>>();

export function getLabComponent(id: LabId): LazyExoticComponent<ComponentType> {
  let component = cache.get(id);
  if (!component) {
    component = lazy(loaders[id]);
    cache.set(id, component);
  }
  return component;
}

export function isLabId(id: string): id is LabId {
  return Object.hasOwn(loaders, id);
}
