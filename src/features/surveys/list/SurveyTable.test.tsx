import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { SAMPLE_SURVEY_LIST } from '../../../api/mocks';
import { SurveyTable } from './SurveyTable';
import { DEFAULT_SURVEY_SORT, type SurveySort } from './surveySort';
import { MemoryRouter } from 'react-router';

function renderTable(_sort: SurveySort = DEFAULT_SURVEY_SORT): ReturnType<typeof vi.fn> {
  const onSortChange = vi.fn();
  //render(<SurveyTable rows={SAMPLE_SURVEY_LIST} sort={_sort} onSortChange={onSortChange} />);
    render(<MemoryRouter><SurveyTable rows={SAMPLE_SURVEY_LIST} sort={_sort} onSortChange={onSortChange} /></MemoryRouter>);
  return onSortChange;
}

describe('SurveyTable', () => {
  it('names the columns and draws one dense row per survey, state and Paris days readable', () => {
    renderTable();
    expect(screen.getAllByRole('columnheader').map((_h: HTMLElement) => (_h.textContent ?? '').replace(/[▲▼]/g, ''))).toEqual(['État', 'Titre', 'Début', 'Fin', 'Actions']);
    const row: HTMLElement = screen.getByRole('row', { name: /Ancien sondage/ });
    expect(within(row).getAllByRole('cell').map((_c: HTMLElement) => _c.textContent)).toEqual(['Échu', 'Ancien sondage', '05/01/2026', '05/02/2026', 'Modifier']);
  });

  it('marks the column the server sorts by, with its direction', () => {
    renderTable({ sort: 'title', direction: 'asc' });
    expect(screen.getByRole('columnheader', { name: /Titre/ }).getAttribute('aria-sort')).toBe('ascending');
    expect(screen.getByRole('columnheader', { name: /Début/ }).getAttribute('aria-sort')).toBeNull();
  });

});

describe('SurveyTable sorting', () => {
  it('asks for another column in ascending order on a first click', async () => {
    const onSortChange = renderTable();
    await userEvent.click(screen.getByRole('button', { name: 'Titre' }));
    expect(onSortChange).toHaveBeenCalledWith({ sort: 'title', direction: 'asc' });
  });

  it('reverses the direction on a second click and never drops the sort', async () => {
    const onSortChange = renderTable({ sort: 'title', direction: 'asc' });
    await userEvent.click(screen.getByRole('button', { name: /Titre/ }));
    expect(onSortChange).toHaveBeenLastCalledWith({ sort: 'title', direction: 'desc' });
  });

  it('goes back to ascending after descending: a click never removes the sort', async () => {
    const onSortChange = renderTable({ sort: 'title', direction: 'desc' });
    await userEvent.click(screen.getByRole('button', { name: /Titre/ }));
    expect(onSortChange).toHaveBeenLastCalledWith({ sort: 'title', direction: 'asc' });
  });

  it('shows the rows in the order the server sent, whatever the sort says', () => {
    renderTable({ sort: 'title', direction: 'asc' });
    const titles: (string | null)[] = screen.getAllByRole('row').slice(1).map((_r: HTMLElement) => within(_r).getAllByRole('cell')[1]?.textContent ?? null);
    expect(titles).toEqual(['Habitudes de travail', 'Ancien sondage']);
  });

  it('marks a descending sort as descending', () => {
    renderTable({ sort: 'end', direction: 'desc' });
    expect(screen.getByRole('columnheader', { name: /Fin/ }).getAttribute('aria-sort')).toBe('descending');
  });
});

  describe('SurveyTable actions', () => {
  it('offers « Modifier » on every row and « Réponses (n) » only once answered', () => {
    renderTable();
    const answered: HTMLElement = screen.getByRole('row', { name: /Habitudes de travail/ });
    expect(within(answered).getByRole('link', { name: 'Modifier' }).getAttribute('href')).toBe('/Sondages/Edit/11111111-1111-4111-8111-111111111111');
    expect(within(answered).getByRole('link', { name: 'Réponses (2)' }).getAttribute('href')).toBe('/Sondages/Reponses/11111111-1111-4111-8111-111111111111');
    expect(within(screen.getByRole('row', { name: /Ancien sondage/ })).queryByRole('link', { name: /Réponses/ })).toBeNull();
  });
  it('tints the state with the class of its state, and keeps the word', () => {
    renderTable();
    const row: HTMLElement = screen.getByRole('row', { name: /Ancien sondage/ });
    expect(within(row).getByText('Échu').className).toBe('etat etat-ended');
  });

  it('leaves the actions column out of the sort and aligns its cells to the right', () => {
    renderTable();
    expect(screen.queryByRole('button', { name: /Actions/ })).toBeNull();
    const row: HTMLElement = screen.getByRole('row', { name: /Ancien sondage/ });
    expect(within(row).getByRole('link', { name: 'Modifier' }).closest('td')?.className).toBe('actions-ligne');
    expect(screen.getByRole('columnheader', { name: 'Actions' }).querySelector('.sr-only')).not.toBeNull();
  });
});

describe('SurveyTable action colours', () => {
  it('draws « Modifier » in the neutral ink and « Réponses (n) » in the accent', () => {
    renderTable();
    const row: HTMLElement = screen.getByRole('row', { name: /Habitudes de travail/ });
    expect(within(row).getByRole('link', { name: 'Modifier' }).className).toBe('lien-action neutre');
    expect(within(row).getByRole('link', { name: 'Réponses (2)' }).className).toBe('lien-action');
  });
});