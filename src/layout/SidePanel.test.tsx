import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PANEL_KEY } from './panelPreference';
import { renderPanel } from '../test/panelKit';

afterEach(() => window.localStorage.clear());

function reduceButton(): HTMLElement {
  return screen.getByRole('button', { name: 'Réduire le panneau droit' });
}

function railButton(_name: string): HTMLElement {
  return screen.getByRole('button', { name: _name });
}

describe('SidePanel full', () => {
  it('shows the three summaries under the title À suivre', () => {
    renderPanel();
    expect(screen.getByRole('heading', { name: 'À suivre' })).toBeTruthy();
    for (const title of ['Résumé des e-mails', 'Résumé des sondages', 'Résumé Activité']) {
      expect(screen.getByRole('heading', { name: title })).toBeTruthy();
    }
  });

  it('shows the open surveys count in the survey summary', async () => {
    renderPanel();
    expect(await screen.findByText('Sondages actifs')).toBeTruthy();
  });

  it('offers to reduce, with its state announced', () => {
    renderPanel();
    expect(reduceButton().getAttribute('aria-expanded')).toBe('true');
    expect(screen.queryByRole('button', { name: 'Consulter le résumé des e-mails' })).toBeNull();
  });
});

describe('SidePanel Meldev', () => {
  it('shows the Meldev card at the bottom of the full panel, and its small mark once reduced', async () => {
    renderPanel();
    expect(screen.getByRole('region', { name: 'Meldèv' })).toBeTruthy();
    await userEvent.click(reduceButton());
    expect(screen.queryByRole('region', { name: 'Meldèv' })).toBeNull();
    expect(screen.getByText('Meldèv')).toBeTruthy();
  });
});

describe('SidePanel reduced', () => {
  it('replaces the summaries by a rail of buttons, one per summary', async () => {
    renderPanel();
    await userEvent.click(reduceButton());
    expect(screen.queryByRole('heading', { name: 'Résumé des e-mails' })).toBeNull();
    for (const name of ['e-mails', 'sondages', 'Activité']) {
      expect(railButton(`Consulter le résumé ${name === 'Activité' ? name : `des ${name}`}`)).toBeTruthy();
    }
  });

  it('offers to restore, and restores', async () => {
    renderPanel();
    await userEvent.click(reduceButton());
    const restore: HTMLElement = railButton('Restaurer le panneau droit');
    expect(restore.getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(restore);
    expect(screen.getByRole('heading', { name: 'Résumé des sondages' })).toBeTruthy();
  });
});

describe('SidePanel memory', () => {
  it('remembers the choice for the next visit, and only the width', async () => {
    const first = renderPanel();
    await userEvent.click(reduceButton());
    expect(window.localStorage.length).toBe(1);
    first.unmount();
    renderPanel();
    expect(screen.getByRole('button', { name: 'Restaurer le panneau droit' })).toBeTruthy();
  });

  it('starts full on a stored value it does not know', () => {
    window.localStorage.setItem(PANEL_KEY, '{cassé');
    renderPanel();
    expect(reduceButton()).toBeTruthy();
  });
});
