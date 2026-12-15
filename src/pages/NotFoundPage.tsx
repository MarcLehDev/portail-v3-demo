import type { JSX } from 'react';
import { Link } from 'react-router';

/** Shown inside the frame for any address the front does not know: a clean 404, with the way back. */
export function NotFoundPage(): JSX.Element {
  return (
    <section>
      <h1>Page introuvable</h1>
      <p>Cette adresse ne mène à aucune page du portail.</p>
      <p><Link to="/">Retour à l’accueil</Link></p>
    </section>
  );
}
