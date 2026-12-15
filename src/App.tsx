import type { JSX } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createBrowserRouter, RouterProvider, type DataRouter } from 'react-router';
import { api } from './api/client';
import { loginUrl } from './api/returnUrl';
import { sessionExpiryMiddleware } from './api/sessionExpiry';
import { BASE_URL, pathWithoutBase, routerBasename } from './app/basePath';
import { LOGIN_PATH, routes } from './app/routes';

const BASENAME: string = routerBasename(BASE_URL);
const router: DataRouter = createBrowserRouter(routes, { basename: BASENAME });

/** Sends the user to the sign-in screen, carrying the page they were on; does nothing when they already are there. */
function goToLogin(): void {
  const { search, hash } = window.location;
  const pathname: string = pathWithoutBase(window.location.pathname, BASENAME);
  if (pathname === LOGIN_PATH) return;
  void router.navigate(loginUrl(pathname + search + hash), { replace: true });
}

api.use(sessionExpiryMiddleware(goToLogin));

/** Root of the front: one query cache and the router; the sign-in screen, and the devices page and, for every other address for now, the waiting page, both behind the session. */
export function App({ client }: { client: QueryClient }): JSX.Element {
  return (
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
