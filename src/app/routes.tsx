import type { RouteObject } from 'react-router';
import { RequireSession } from './RequireSession';
import { DevicesPage } from '../pages/DevicesPage';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ChartePage } from '../pages/ChartePage';
import { ErrorPage } from '../pages/ErrorPage';
import { PrivacyPage } from '../pages/PrivacyPage';
import { SettingsPage } from '../pages/SettingsPage';
import { AppFrame } from '../layout/AppFrame';

export const LOGIN_PATH: string = '/Login';

/** Development-only routes: loaded on demand under a build-time flag, so the production bundle holds none of their code. */
const DEV_ROUTES: RouteObject[] = import.meta.env.DEV
  ? [
      { path: '/Dev/Notifications', lazy: async () => ({ Component: (await import('../dev/NotificationsLabPage')).NotificationsLabPage }) },
      { path: '/Dev/Accueil', lazy: async () => ({ Component: (await import('../dev/HomeLabPage')).HomeLabPage }) },
      { path: '/Dev/Gestion', lazy: async () => ({ Component: (await import('../dev/ManagementLabPage')).ManagementLabPage }) },
    ]
  : [];

/**
 * The route tree of the front. Addresses stay the ones of the current portal (/, /Profil/Appareils, /Mails…).
 */
export const routes: RouteObject[] = [
  { path: LOGIN_PATH, element: <LoginPage /> },
  { path: '/Privacy', element: <PrivacyPage /> },
  { element: <RequireSession />, children: [
      { element: <AppFrame />, children: [
          { errorElement: <ErrorPage />, children: [
              { path: '/', element: <HomePage /> },
              { path: '/Charte', element: <ChartePage /> },
              { path: '/Information/Charte', element: <ChartePage /> },
              { path: '/Profil', element: <SettingsPage /> },
              { path: '/Profil/Appareils', element: <DevicesPage /> },
              ...DEV_ROUTES,
              { path: '*', element: <NotFoundPage /> },
            ], },
        ], },
    ], },
];
