import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { SAMPLE_SURVEY, surveyEdited, surveyNotFound, surveyPlacementRefused, surveyRead } from '../api/mocks';
import { server } from '../test/server';
import { SurveyEditPage } from './SurveyEditPage';

const Q1: string = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1';
const PROBLEM_JSON: HeadersInit = { 'Content-Type': 'application/problem+json' };
let calls: string[];

/** Every write the grid sends, as « METHOD path », while the BFF answers with the sample survey. */
function recordWrites(): void {
  calls = [];
  server.use(
    http.all('/api/v1/surveys/*', ({ request }) => {
      if (request.method !== 'GET') calls.push(`${request.method} ${new URL(request.url).pathname.replace(SAMPLE_SURVEY.id, 's')}`);
    }),
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    surveyRead,
    ...surveyEdited,
  );
}

function renderPage(): void {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  const router = createMemoryRouter([
    { path: '/Sondages/Edit/:id', element: <SurveyEditPage /> },
    { path: '/Sondages', element: <p>Liste des sondages</p> },
  ], { initialEntries: [`/Sondages/Edit/${SAMPLE_SURVEY.id}`] });
  render(<QueryClientProvider client={client}><RouterProvider router={router} /></QueryClientProvider>);
}

describe('SurveyEditPage: what it shows', () => {
  beforeEach(recordWrites);

  it('names the survey, counts its questions and pages, and lists the questions page after page', async () => {
    renderPage();
    expect(await screen.findByRole('heading', { level: 1, name: 'Habitudes de travail' })).toBeTruthy();
    expect(screen.getByText('3 questions · 2 pages')).toBeTruthy();
    expect(screen.getByText('Page 1 — Vous')).toBeTruthy();
    expect(screen.getByText('Page 2 — Votre activité')).toBeTruthy();
    expect(screen.getByText('Quelle est votre situation ?')).toBeTruthy();
  });

  it('shows the dependency of a question and the questions that depend on it', async () => {
    renderPage();
    await screen.findByText('Quelle est votre situation ?');
    expect(screen.getByRole('img', { name: 'Dépend de : Afficher si Q2 = « Indépendant »' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Sert de source à : Q3' })).toBeTruthy();
  });

  it('says nothing about responses when there is none', async () => {
    renderPage();
    await screen.findByText('Quelle est votre situation ?');
    expect(screen.queryByText(/existent déjà/)).toBeNull();
  });

  it('shows the red sentence of the server when the survey is gone', async () => {
    server.use(surveyNotFound);
    renderPage();
    expect((await screen.findByRole('alert')).textContent).toContain('Sondage introuvable.');
  });
});

describe('SurveyEditPage: the actions of a row', () => {
  beforeEach(recordWrites);

  it('saves « Requise » at the click and says when', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Requise : Q1' }));
    expect(await screen.findByText(/Question modifiée · enregistré à \d{2}:\d{2}/)).toBeTruthy();
    expect(calls).toContain(`PUT /api/v1/surveys/s/questions/${Q1}/required`);
  });

  it('deletes at once a question of a survey without responses', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Supprimer Q1' }));
    expect(await screen.findByText(/Question supprimée · enregistré à/)).toBeTruthy();
    expect(calls).toContain(`DELETE /api/v1/surveys/s/questions/${Q1}`);
  });

  it('moves a question with Alt and the arrow of its handle', async () => {
    renderPage();
    fireEvent.keyDown(await screen.findByRole('button', { name: /Déplacer Q1/ }), { key: 'ArrowDown', altKey: true });
    expect(await screen.findByText(/Question déplacée · enregistré à/)).toBeTruthy();
    expect(calls).toContain(`PUT /api/v1/surveys/s/questions/${Q1}/position`);
  });

  it('keeps the grid and says why when a move is refused', async () => {
    renderPage();
    await screen.findByText('Quelle est votre situation ?');
    server.use(surveyPlacementRefused);
    fireEvent.keyDown(screen.getByRole('button', { name: /Déplacer Q1/ }), { key: 'ArrowDown', altKey: true });
    expect((await screen.findByRole('alert')).textContent).toContain('Q2 ne peut pas passer après Q3');
    expect(screen.getByText('Quelle est votre situation ?')).toBeTruthy();
  });
});

describe('SurveyEditPage: the pages and the windows', () => {
  beforeEach(recordWrites);

  it('renames a page from its window', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Renommer la page 1' }));
    const dialog: HTMLElement = await screen.findByRole('dialog', { name: 'Renommer la page 1' });
    await userEvent.clear(within(dialog).getByLabelText(/Titre de la page/));
    await userEvent.type(within(dialog).getByLabelText(/Titre de la page/), 'Profil');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText(/Page renommée · enregistré à/)).toBeTruthy();
    expect(calls).toContain(`PUT /api/v1/surveys/s/pages/${SAMPLE_SURVEY.pages[0]?.id}`);
  });

  it('offers « Supprimer la page » in the footer of the window, not in its body', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Renommer la page 1' }));
    const remove: HTMLElement = await screen.findByRole('button', { name: 'Supprimer la page' });
    expect(remove.closest('.fiche-pied')).toBeTruthy();
  });
});

describe('SurveyEditPage: deleting a page', () => {
  beforeEach(recordWrites);

  it('keeps the window open with the reason when a page cannot be deleted', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Renommer la page 1' }));
    server.use(http.delete('/api/v1/surveys/:surveyId/pages/:pageId', () => HttpResponse.json({ title: 'Une page ne se supprime que vide.', status: 422 }, { status: 422, headers: PROBLEM_JSON })));
    await userEvent.click(await screen.findByRole('button', { name: 'Supprimer la page' }));
    const dialog: HTMLElement = screen.getByRole('dialog', { name: 'Renommer la page 1' });
    expect((await within(dialog).findByRole('alert')).textContent).toBe('Une page ne se supprime que vide.');
  });

  it('asks before deleting the survey, then goes back to the list', async () => {
    server.use(http.delete('/api/v1/surveys/:surveyId', () => new HttpResponse(null, { status: 204 })), http.get('/api/v1/surveys', () => HttpResponse.json([])));
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Supprimer le sondage' }));
    const dialog: HTMLElement = await screen.findByRole('dialog', { name: 'Supprimer le sondage' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Supprimer le sondage' }));
    expect(await screen.findByText('Liste des sondages')).toBeTruthy();
  });
});
