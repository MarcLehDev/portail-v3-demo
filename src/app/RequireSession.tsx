import type { JSX } from 'react';
import { Outlet } from 'react-router';
import { useSession } from '../api/currentSession';

/** Parent route of every protected page: shows its children once a session is read; a refused read has already sent the user to /Login. */
export function RequireSession(): JSX.Element | null {
  const session = useSession();
  if (session.isPending || session.isError) return null;
  return <Outlet />;
}
