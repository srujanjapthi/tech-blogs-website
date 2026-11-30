import { useSyncExternalStore } from 'react';
import { readJson, writeJson } from '@/lib/storage';

/**
 * Learner progress, stored only in this browser. There is deliberately no
 * scoring: we remember which lessons are finished and where the learner
 * left off, so they can pick up again.
 */

const STORAGE_KEY = 'bp:progress:v1';
const MAX_ENTRIES = 2000;
const KEY_PATTERN = /^[a-z0-9-]+\/[a-z0-9-]+$/;

export interface Progress {
  /** Lesson keys ("track/slug") the learner marked as done. */
  completed: string[];
  /** The last lesson the learner opened. */
  lastVisited: string | null;
}

const EMPTY: Progress = { completed: [], lastVisited: null };

function isProgress(value: unknown): value is Progress {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    Array.isArray(v.completed) &&
    v.completed.length <= MAX_ENTRIES &&
    v.completed.every((k) => typeof k === 'string' && KEY_PATTERN.test(k)) &&
    (v.lastVisited === null || (typeof v.lastVisited === 'string' && KEY_PATTERN.test(v.lastVisited)))
  );
}

let state: Progress = typeof window === 'undefined' ? EMPTY : readJson(STORAGE_KEY, isProgress, EMPTY);
const listeners = new Set<() => void>();

function set(next: Progress): void {
  state = next;
  writeJson(STORAGE_KEY, state);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Keep tabs in sync when progress changes in another window.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return;
    state = readJson(STORAGE_KEY, isProgress, EMPTY);
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, () => state, () => EMPTY);
}

export function setLessonComplete(key: string, complete: boolean): void {
  if (!KEY_PATTERN.test(key)) return;
  const has = state.completed.includes(key);
  if (complete === has) return;
  set({
    ...state,
    completed: complete ? [...state.completed, key] : state.completed.filter((k) => k !== key),
  });
}

export function recordVisit(key: string): void {
  if (!KEY_PATTERN.test(key) || state.lastVisited === key) return;
  set({ ...state, lastVisited: key });
}

export function resetProgress(): void {
  set(EMPTY);
}
