import { useSyncExternalStore } from 'react';

/**
 * Study mode (full screen) layout, shared by every diagram and remembered in
 * this browser: where the step explanation sits, and how big it is.
 */

export type StudyPlacement = 'side' | 'bottom' | 'hidden';

export interface StudyLayout {
  placement: StudyPlacement;
  /** Width of the explanation when it is beside the diagram, in px. */
  side: number;
  /** Height of the explanation when it is below the diagram, in px. */
  bottom: number;
  /** Where to bring the explanation back to after "Diagram only". */
  lastVisible: 'side' | 'bottom';
}

export const SIDE_MIN = 280;
export const SIDE_DEFAULT = 420;
export const BOTTOM_MIN = 160;
export const BOTTOM_DEFAULT = 300;
/** Dragging the divider this close to the edge hides the explanation. */
export const SNAP_CLOSED = 120;
/** The explanation never takes more than this share of the screen. */
export const MAX_SHARE = 0.6;

const STORAGE_KEY = 'bp:study-layout:v1';
const DEFAULT: StudyLayout = { placement: 'side', side: SIDE_DEFAULT, bottom: BOTTOM_DEFAULT, lastVisible: 'side' };

function isLayout(value: unknown): value is StudyLayout {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    (v.placement === 'side' || v.placement === 'bottom' || v.placement === 'hidden') &&
    (v.lastVisible === 'side' || v.lastVisible === 'bottom') &&
    typeof v.side === 'number' &&
    Number.isFinite(v.side) &&
    typeof v.bottom === 'number' &&
    Number.isFinite(v.bottom)
  );
}

function read(): StudyLayout {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null');
    return isLayout(parsed) ? parsed : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

let current: StudyLayout = typeof window === 'undefined' ? DEFAULT : read();
const listeners = new Set<() => void>();

function write(next: StudyLayout): void {
  current = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: the layout simply isn't remembered */
  }
  listeners.forEach((l) => l());
}

export function setStudyPlacement(placement: StudyPlacement): void {
  write({ ...current, placement, lastVisible: placement === 'hidden' ? current.lastVisible : placement });
}

/** Resizes the explanation in its current placement (px), clamped to the allowed range for the available space. */
export function setStudySize(size: number, available: number): void {
  if (current.placement === 'hidden') return;
  const max = Math.max(current.placement === 'side' ? SIDE_MIN : BOTTOM_MIN, available * MAX_SHARE);
  const min = current.placement === 'side' ? SIDE_MIN : BOTTOM_MIN;
  const clamped = Math.round(Math.min(max, Math.max(min, size)));
  write(current.placement === 'side' ? { ...current, side: clamped } : { ...current, bottom: clamped });
}

export function resetStudySize(): void {
  write({ ...current, side: SIDE_DEFAULT, bottom: BOTTOM_DEFAULT });
}

export function useStudyLayout(): StudyLayout {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
    () => DEFAULT,
  );
}
