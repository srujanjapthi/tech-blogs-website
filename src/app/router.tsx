import { lazy } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router';
import { HomePage } from '@/features/home/HomePage';
import { LessonPage } from '@/features/lesson/LessonPage';
import { NotFoundPage } from '@/features/misc/NotFoundPage';
import { RouteError } from '@/features/misc/RouteError';
import { TrackPage } from '@/features/track/TrackPage';
import { Layout } from './Layout';

const devRoutes: RouteObject[] = [];
if (import.meta.env.DEV) {
  // Tree-shaken out of production builds.
  const LabGalleryPage = lazy(() => import('@/features/misc/LabGalleryPage'));
  devRoutes.push({ path: '/dev/labs', element: <LabGalleryPage /> });
}

export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/learn/:trackId', element: <TrackPage /> },
      { path: '/learn/:trackId/:slug', element: <LessonPage /> },
      ...devRoutes,
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
