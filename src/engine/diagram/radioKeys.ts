import type { KeyboardEvent } from 'react';

/**
 * Keyboard behaviour for a row of `role="radio"` buttons (speed, layout,
 * segmented lab controls): only the checked option is a Tab stop, and the
 * arrow keys, Home and End move the selection, like native radio buttons.
 * The event stops here, so a surrounding diagram doesn't also step.
 */
export function onRadioKeyDown<T>(e: KeyboardEvent<HTMLElement>, values: readonly T[], current: T, select: (value: T) => void): void {
  const index = values.indexOf(current);
  let next = -1;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % values.length;
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (index - 1 + values.length) % values.length;
  else if (e.key === 'Home') next = 0;
  else if (e.key === 'End') next = values.length - 1;
  else return;
  e.preventDefault();
  e.stopPropagation();
  const value = values[next];
  if (value === undefined) return;
  select(value);
  // Focus follows the selection.
  const group = e.currentTarget.closest('[role="radiogroup"]');
  const target = group?.querySelectorAll<HTMLElement>('[role="radio"]')[next];
  target?.focus();
}
