import type { JSX } from 'react';
import { DEMO_CODE, DEMO_PASSWORD } from './demoData';

/** Always-visible notice of the public demo: nothing here is real, and where the user can sign in with anything. */
export function DemoBanner(): JSX.Element {
  return (
    <aside className="demo-banner" role="note" aria-label="Mode démonstration">
      <strong>Démo</strong> · données fictives, aucun serveur. Pour vous connecter : mot de passe <code>{DEMO_PASSWORD}</code>, code <code>{DEMO_CODE}</code>.
    </aside>
  );
}
