import { createRouter } from '@tanstack/react-router';
import { RouteError } from '@/components/feedback/RouteError';
import { RouteNotFound } from '@/components/feedback/RouteNotFound';
import { routeTree } from '@/routeTree.gen';

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
  scrollRestoration: true,
  defaultErrorComponent: RouteError,
  defaultNotFoundComponent: RouteNotFound,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
