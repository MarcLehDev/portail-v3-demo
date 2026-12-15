import type { JSX } from 'react';

/** Always-visible notice of the public demo: nothing here is real, and where the user can sign in with anything. */
export function DemoBanner(): JSX.Element {
  return (
    <aside className="demo-banner" role="note" aria-label="Mode démonstration">
      <strong>Démo</strong> · données fictives, aucun serveur. Pour vous connecter, saisissez n’importe quel mot de passe et un code à 6 chiffres (par exemple 123456).
    </aside>
  );
}
