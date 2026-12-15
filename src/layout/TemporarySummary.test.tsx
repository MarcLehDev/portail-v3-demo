import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SidePanel } from './SidePanel';

afterEach(() => window.localStorage.clear());

async function openFromRail(_name: string): Promise<HTMLElement> {
  const rail: HTMLElement = screen.getByRole('button', { name: _name });
  await userEvent.click(rail);
  return rail;
}

async function renderReduced(): Promise<void> {
  render(<SidePanel />);
  await userEvent.click(screen.getByRole('button', { name: 'Réduire le panneau droit' }));
}

describe('temporary summary opening', () => {
  it('opens next to the rail with the title and the content of the summary, focus on its close button', async () => {
    await renderReduced();
    await openFromRail('Consulter le résumé des e-mails');
    const dialog: HTMLElement = screen.getByRole('dialog', { name: 'Résumé des e-mails' });
    expect(dialog.textContent).toContain('Indisponible');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Fermer le résumé' }));
  });

  it('closes by its button and gives the focus back to the button of the rail', async () => {
    await renderReduced();
    const rail: HTMLElement = await openFromRail('Consulter le résumé des e-mails');
    await userEvent.click(screen.getByRole('button', { name: 'Fermer le résumé' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(rail);
  });
});

describe('temporary summary closing', () => {
  it('closes on Escape and gives the focus back', async () => {
    await renderReduced();
    const rail: HTMLElement = await openFromRail('Consulter le résumé des sondages');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(rail);
  });

  it('closes on a click outside, but not on a click inside', async () => {
    await renderReduced();
    await openFromRail('Consulter le résumé Activité');
    await userEvent.click(screen.getByRole('dialog'));
    expect(screen.getByRole('dialog')).toBeTruthy();
    await userEvent.click(document.body);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('temporary summary focus and exclusivity', () => {
  it('does not take the focus back from what the user clicked outside', async () => {
    await renderReduced();
    const rail: HTMLElement = await openFromRail('Consulter le résumé des e-mails');
    await userEvent.click(document.body);
    expect(document.activeElement).not.toBe(rail);
  });

  it('shows one summary at a time', async () => {
    await renderReduced();
    await openFromRail('Consulter le résumé des e-mails');
    await openFromRail('Consulter le résumé Activité');
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(screen.getByRole('dialog', { name: 'Résumé Activité' })).toBeTruthy();
  });

  it('closes when the panel is restored', async () => {
    await renderReduced();
    await openFromRail('Consulter le résumé des e-mails');
    await userEvent.click(screen.getByRole('button', { name: 'Restaurer le panneau droit' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
