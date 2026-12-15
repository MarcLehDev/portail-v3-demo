import { render, screen, within, type RenderResult } from '@testing-library/react';
import type { ComponentType } from 'react';
import { HomeGrid } from './HomeGrid';
import type { HomeWidget, WidgetComponent } from './widgetRegistry';

/** Three widgets the way the server lists them: a full row, a medium one, and a small one hidden until shown. */
export const WIDGETS: HomeWidget[] = [
  { id: 'alpha', title: 'Alpha', listTitle: 'Alpha', defaultColumns: 6, minColumns: 3, hiddenByDefault: false },
  { id: 'bravo', title: 'Bravo', listTitle: 'Bravo', defaultColumns: 4, minColumns: 3, hiddenByDefault: false },
  { id: 'charlie', title: 'Charlie', listTitle: 'Charlie', defaultColumns: 2, minColumns: 2, hiddenByDefault: true },
];

function content(_name: string): ComponentType {
  return function Content(): React.JSX.Element {
    return <p>{`Contenu de ${_name}`}</p>;
  };
}

/** A registry of tests: alpha and bravo have content, charlie has none (« indisponible »). */
export function resolveForTests(_id: string): WidgetComponent | undefined {
  return _id === 'alpha' || _id === 'bravo' ? content(_id) : undefined;
}

/** Renders the home grid with the three widgets above and the registry of tests. */
export function renderGrid(_widgets: HomeWidget[] = WIDGETS, _resolve: (_id: string) => WidgetComponent | undefined = resolveForTests): RenderResult {
  return render(<HomeGrid widgets={_widgets} resolve={_resolve} header={(_action) => <div className="entete-page"><h1>Tableau de bord</h1>{_action}</div>} />);
}

/** The titles of the tiles on screen, in order. */
export function tileTitles(): string[] {
  return [...document.querySelectorAll('[data-widget] h2')].map((h) => h.textContent ?? '');
}

/** The sentence the banner announces to screen readers (the width outputs are live regions too, hence the banner). */
export function announcement(): string {
  return within(screen.getByRole('region', { name: 'Personnalisation de l\'accueil' })).getByRole('status').textContent ?? '';
}
