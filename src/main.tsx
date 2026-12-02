import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { installFocusMode } from '@/lib/focusMode';
import { installAutoHideScrollbars } from '@/lib/scrollbars';
import { RouterProvider } from 'react-router';
import { router } from './app/router';
import './styles/global.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root is missing from index.html');

installFocusMode();
installAutoHideScrollbars();

/*
 * Entrance animations (the home hero's staggered arrival, cards fading in)
 * play only on the first page load. Moving between pages uses the page
 * transition alone: two fades on top of each other read as a flicker.
 */
document.documentElement.setAttribute('data-first-load', '');
window.setTimeout(() => document.documentElement.removeAttribute('data-first-load'), 1400);

createRoot(container).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
