import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ManagementLabPage } from './ManagementLabPage';

const VARIANTS: string[] = ['Appareils de confiance', 'Connexions IA', 'Comptes e-mail', 'Expéditeurs', 'Catégories', 'Accès agents'];

async function choose(_variant: string): Promise<ReturnType<typeof userEvent.setup>> {
  const user = userEvent.setup();
  render(<ManagementLabPage />);
  await user.selectOptions(screen.getByRole('combobox', { name: 'Variante' }), _variant);
  return user;
}

describe('ManagementLabPage variants', () => {
  it('offers one variant per management screen to come', () => {
    render(<ManagementLabPage />);
    const options: string[] = within(screen.getByRole('combobox', { name: 'Variante' })).getAllByRole('option').map((_o: HTMLElement) => _o.textContent ?? '');
    expect(options).toEqual(VARIANTS);
  });

  it.each(VARIANTS)('draws the screen of the variant « %s » with fake rows', async (_variant: string) => {
    await choose(_variant);
    expect(screen.getByRole('heading', { level: 1, name: _variant })).toBeTruthy();
    expect(screen.getAllByRole('row').length).toBeGreaterThan(1);
  });
});

describe('ManagementLabPage limit cases', () => {
  it('offers the five limit cases of a fake service, and a way back to normal', () => {
    render(<ManagementLabPage />);
    const names: string[] = within(screen.getByRole('group', { name: 'Cas limite' })).getAllByRole('button').map((_b: HTMLElement) => _b.textContent ?? '');
    expect(names).toEqual(['Vide', 'Chargement', 'Erreur réseau', 'Très long texte', 'Session expirée', 'Normal']);
  });

  it('shows the empty sentence for an empty list', async () => {
    const user = await choose('Connexions IA');
    await user.click(screen.getByRole('button', { name: 'Vide' }));
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.getByText(/Aucune/)).toBeTruthy();
  });

  it('announces the loading, with no table', async () => {
    const user = await choose('Connexions IA');
    await user.click(screen.getByRole('button', { name: 'Chargement' }));
    expect(screen.getByRole('status').textContent).toBe('Chargement…');
    expect(screen.queryByRole('table')).toBeNull();
  });
});

describe('ManagementLabPage failures', () => {
  it('announces a network error and gets the rows back on « Réessayer »', async () => {
    const user = await choose('Connexions IA');
    await user.click(screen.getByRole('button', { name: 'Erreur réseau' }));
    expect(screen.getByRole('alert').textContent).toContain('indisponible');
    await user.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(screen.getByRole('table')).toBeTruthy();
  });

  it('announces an expired session', async () => {
    const user = await choose('Connexions IA');
    await user.click(screen.getByRole('button', { name: 'Session expirée' }));
    expect(screen.getByRole('alert').textContent).toContain('session a expiré');
  });

  it('draws a very long text in a row without dropping the table', async () => {
    const user = await choose('Connexions IA');
    await user.click(screen.getByRole('button', { name: 'Très long texte' }));
    expect(screen.getByRole('table')).toBeTruthy();
    expect(document.body.textContent?.length).toBeGreaterThan(400);
  });
});
