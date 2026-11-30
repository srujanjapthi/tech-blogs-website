import { useSyncExternalStore } from 'react';

/**
 * Animation speed shared by every diagram on the site and remembered per
 * browser, so a learner who prefers fast (or slow) playback sets it once.
 */

export const SPEEDS = [0.5, 1, 1.5, 2, 3] as const;
export type Speed = (typeof SPEEDS)[number];

const STORAGE_KEY = 'bp:diagram-speed';
const DEFAULT_SPEED: Speed = 1;

function read(): Speed {
  try {
    const value = Number(window.localStorage.getItem(STORAGE_KEY));
    return (SPEEDS as readonly number[]).includes(value) ? (value as Speed) : DEFAULT_SPEED;
  } catch {
    return DEFAULT_SPEED;
  }
}

let current: Speed = typeof window === 'undefined' ? DEFAULT_SPEED : read();
const listeners = new Set<() => void>();

export function setDiagramSpeed(speed: Speed): void {
  current = speed;
  try {
    window.localStorage.setItem(STORAGE_KEY, String(speed));
  } catch {
    /* storage unavailable: the choice lasts for this visit only */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useDiagramSpeed(): Speed {
  return useSyncExternalStore(subscribe, () => current, () => DEFAULT_SPEED);
}
