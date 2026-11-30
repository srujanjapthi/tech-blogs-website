import { useEffect, useRef } from 'react';

/**
 * Calls `onFrame(dtMs)` every animation frame while `running` is true.
 * dt is clamped so a backgrounded tab doesn't produce one giant jump.
 */
export function useSimulationClock(onFrame: (dtMs: number) => void, running: boolean): void {
  const callback = useRef(onFrame);
  useEffect(() => {
    callback.current = onFrame;
  });

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      const dt = last === null ? 0 : Math.min(now - last, 100);
      last = now;
      callback.current(dt);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);
}

/**
 * Small deterministic PRNG (mulberry32). Labs use it so the same session
 * behaves the same way when reset, which makes experiments repeatable.
 */
export function createRandom(seed = 42): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Exponential moving average helper for smoothing noisy live metrics. */
export function smooth(previous: number, next: number, factor = 0.15): number {
  return previous + (next - previous) * factor;
}
