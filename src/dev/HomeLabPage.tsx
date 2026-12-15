import type { JSX, ReactNode } from 'react';
import { HomeGrid } from '../home/HomeGrid';
import type { HomeWidget, WidgetComponent } from '../home/widgetRegistry';

function descriptor(_id: string, _title: string, _columns: number, _minimum: number): HomeWidget {
  return { id: _id, title: _title, listTitle: _title, defaultColumns: _columns, minColumns: _minimum, hiddenByDefault: false };
}

/** The demonstration widgets: the sizes of the current portal's tiles, the last one fails on purpose. */
const WIDGETS: HomeWidget[] = [
  descriptor('demo-solde', 'Solde IA', 3, 2),
  descriptor('demo-sondages', 'Sondages en cours', 3, 2),
  descriptor('demo-emails', 'E-Mails', 3, 2),
  descriptor('demo-calendrier', 'Mon calendrier', 3, 2),
  descriptor('demo-activite', 'Activité', 6, 3),
  descriptor('demo-panne', 'Widget en panne', 3, 1),
];

function Balance(): JSX.Element {
  return <p>1,80 $ · OpenRouter · crédit de 3,20 $ jusqu’au 02/04/2027</p>;
}

function Polls(): JSX.Element {
  return <p>Test Sondage Local : 2 réponses reçues sur 50 attendues, jusqu’au 14/11/2030.</p>;
}

function Mails(): JSX.Element {
  return (
    <ul>
      <li>Confirmation RDV d’Orthodontie · 11/12 15:30</li>
      <li>Votre n° de commande 2051353 · 10/12 08:31</li>
      <li>[Post] Un commun accord pour 2027 ! · 10/12 07:01</li>
    </ul>
  );
}

function Calendar(): JSX.Element {
  return <p>Semaine 51 de 2026 : Orthodontiste Cyril (ven. 11), Test Portail (mer. 9).</p>;
}

function Activity(): JSX.Element {
  return <p>En retard : 2 · Cette semaine : 0 · 8 projets suivis, dont PORTAIL-MLDEV (0/6).</p>;
}

function Failing(): ReactNode {
  throw new Error('Widget de démonstration : panne volontaire.');
}

const CONTENTS: ReadonlyMap<string, WidgetComponent> = new Map<string, WidgetComponent>([
  ['demo-solde', Balance],
  ['demo-sondages', Polls],
  ['demo-emails', Mails],
  ['demo-calendrier', Calendar],
  ['demo-activite', Activity],
  ['demo-panne', Failing],
]);

function TitleRow(_action: ReactNode): JSX.Element {
  return (
    <div className="entete-page">
      <h1>Essai de l’accueil</h1>
      {_action}
    </div>
  );
}

/**
 * Development-only screen: the home grid with six demonstration widgets (one of them fails on purpose), to try « Personnaliser »,
 * the width, the hiding and the drag and drop without any module. Nothing is added to the production registry. Reached at /Dev/Accueil.
 */
export function HomeLabPage(): JSX.Element {
  return <HomeGrid widgets={WIDGETS} resolve={(_id: string) => CONTENTS.get(_id)} header={TitleRow} />;
}
