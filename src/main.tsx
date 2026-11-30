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

createRoot(container).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
