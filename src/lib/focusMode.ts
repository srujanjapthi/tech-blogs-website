/**
 * Focus rings only for people navigating with the keyboard.
 *
 * Browsers show a focus ring after any key press, including Space or Enter on
 * a button that was just clicked. That reads as a stray border to mouse and
 * touch users. Instead, `data-keyboard-nav` is set on <html> when Tab is
 * pressed and removed on the next pointer press; focus styles in CSS apply
 * only while it is set.
 */
export function installFocusMode(): void {
  const root = document.documentElement;
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Tab') root.setAttribute('data-keyboard-nav', '');
    },
    true,
  );
  window.addEventListener('pointerdown', () => root.removeAttribute('data-keyboard-nav'), true);
}
