import type { JSX } from 'react';
import type { WidgetComponent } from '../home/widgetRegistry';

type Line = { main: string; detail: string };

/** One tile body: a plain list of fictitious lines. Every address ends in .invalid (reserved by RFC 2606: it can never belong to anyone). */
function Lines({ lines }: { lines: Line[] }): JSX.Element {
  return (
    <ul className="demo-lines">
      {lines.map((l: Line) => (
        <li key={l.main}>
          <strong>{l.main}</strong>
          <span>{l.detail}</span>
        </li>
      ))}
    </ul>
  );
}

const MAILS: Line[] = [
  { main: 'Alice Exemple', detail: 'alice@exemple.invalid · Point sur le planning de la semaine' },
  { main: 'Bruno Démo', detail: 'bruno@exemple.invalid · Facture de décembre' },
  { main: 'Atelier Fictif', detail: 'contact@exemple.invalid · Votre devis est prêt' },
];

const AGENDA: Line[] = [
  { main: 'Lundi 9 h', detail: 'Réunion d’équipe (fictive)' },
  { main: 'Mercredi 14 h', detail: 'Revue de projet' },
  { main: 'Vendredi 16 h', detail: 'Démonstration pour un entretien' },
];

const ACTIVITE: Line[] = [
  { main: 'Projet Exemple', detail: '3 tâches en cours · 12 h cette semaine' },
  { main: 'Projet Démo', detail: '1 tâche à relire' },
];

const SOLDES: Line[] = [
  { main: 'Compte courant (fictif)', detail: '1 234,56 €' },
  { main: 'Livret (fictif)', detail: '5 000,00 €' },
];

const NOTES: Line[] = [{ main: 'Idée', detail: 'Brancher cette tuile sur un vrai module quand il existera.' }];

function tile(_lines: Line[]): WidgetComponent {
  return function Tile(): JSX.Element {
    return <Lines lines={_lines} />;
  };
}

const DEMO_REGISTRY: ReadonlyMap<string, WidgetComponent> = new Map<string, WidgetComponent>([
  ['demo-mails', tile(MAILS)],
  ['demo-agenda', tile(AGENDA)],
  ['demo-activite', tile(ACTIVITE)],
  ['demo-soldes', tile(SOLDES)],
  ['demo-notes', tile(NOTES)],
]);

/** Registry of the public demo: fictitious tiles, installed at composition in place of the production registry. */
export function resolveDemoWidget(_id: string): WidgetComponent | undefined {
  return DEMO_REGISTRY.get(_id);
}
