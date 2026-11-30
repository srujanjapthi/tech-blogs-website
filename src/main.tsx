import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { installFocusMode } from '@/lib/focusMode';
import { RouterProvider } from 'react-router';
import { router } from './app/router';
import './styles/global.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root is missing from index.html');

installFocusMode();

createRoot(container).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
