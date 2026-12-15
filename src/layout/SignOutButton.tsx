import type { JSX } from 'react';
import { useNavigate } from 'react-router';
import { useSignOut } from '../api/currentSession';
import { Icon } from '../components/Icon';

/** Ends the session, then opens the sign-in screen. Disabled while the request runs, so a second click cannot repeat it. */
export function SignOutButton(): JSX.Element {
  const navigate = useNavigate();
  const signOut = useSignOut();
  const leave = (): void => signOut.mutate(undefined, { onSuccess: () => void navigate('/Login') });
  return (
    <button type="button" className="nav-link nav-bouton" onClick={leave} disabled={signOut.isPending}>
      <Icon name="log-out" />
      <span>Déconnexion</span>
    </button>
  );
}
