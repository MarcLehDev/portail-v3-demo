import type { JSX } from 'react';
import { Link } from 'react-router';

/** Privacy notice of the portal: a short text in French, readable without signing in. */
export function PrivacyPage(): JSX.Element {
  return (
    <main className="privacy">
      <h1>Confidentialité</h1>
      <p>Ce portail est un outil personnel de suivi d’activité : il n’est pas ouvert au public.</p>
      <h2>Ce qui est conservé</h2>
      <p>
        Un cookie de session, nécessaire à la connexion ; la liste des appareils de confiance ; les données saisies dans
        les modules (projets, tâches, temps, dépenses) ; une copie chiffrée des e-mails des boîtes connectées.
      </p>
      <h2>Ce qui ne l’est pas</h2>
      <p>Aucun traceur, aucune publicité, aucune donnée transmise à un service de mesure d’audience.</p>
      <h2>Vos droits</h2>
      <p>Pour consulter, corriger ou effacer des données, écrivez à l’adresse indiquée sur marclehmann.dev.</p>
      <p><Link to="/">Retour au portail</Link></p>
    </main>
  );
}
