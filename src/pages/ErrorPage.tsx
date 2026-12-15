import type { JSX } from 'react';
import { Link } from 'react-router';

/** Shown inside the frame when a page fails to draw: what happened, and the way back. No technical detail reaches the user. */
export function ErrorPage(): JSX.Element {
  return (
    <section role="alert">
      <p className="eyebrow">Erreur</p>
      <h1>Une erreur est survenue</h1>
      <p>Votre demande n’a pas pu aboutir. Réessayez dans un instant ou revenez à l’<Link to="/">accueil</Link>.</p>
    </section>
  );
}
