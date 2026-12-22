import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { SAMPLE_SURVEY, SAMPLE_SURVEY_LIST, surveyCreated, surveysEmpty, surveysListed, surveysUnavailable } from '../api/mocks';
import { server } from '../test/server';
import { SurveysPage } from './SurveysPage';
import { vi } from 'vitest';


function renderPage(): ReturnType<typeof createMemoryRouter>  {
    const client = new QueryClient(        { defaultOptions :{            queries : {retry:false} , mutations : {retry:false}        }});
    const router = createMemoryRouter(
        [
            {path : '/Sondages', element:<SurveysPage /> },
            {path : '/Sondages/Edit/:id', element:<p>Grille du sondage </p>},
        ],
        {initialEntries:['/Sondages']},
    );
    render(
      <QueryClientProvider client={client}  >
        <RouterProvider router={router} />
      </QueryClientProvider>
    );
    return router;
}

describe('SurveysPage, list', () => {
  it('lists the surveys the server sent', async () => {
    server.use(surveysListed);
    renderPage();
    expect(await screen.findByRole('cell', { name: 'Habitudes de travail' })).toBeTruthy();
  });

  it('says there is no survey yet, without a table', async () => {
    server.use(surveysEmpty);
    renderPage();
    expect(await screen.findByText(/Aucun sondage pour le moment/)).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('shows the sentence of the server in red when the API is down, then lists once retried', async () => {
    server.use(surveysUnavailable);
    renderPage();
    expect((await screen.findByRole('alert')).textContent).toContain("L'API des sondages est injoignable.");
    expect(screen.queryByRole('table')).toBeNull();
    server.use(surveysListed);
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByRole('cell', { name: 'Habitudes de travail' })).toBeTruthy();
  });
});

describe('SurveysPage, creation', () => {
  it('opens the dialog from « Nouveau sondage »', async () => {
    server.use(surveysListed);
    renderPage();
    expect(screen.queryByRole('dialog')).toBeNull();   // ← nouvelle ligne
    await userEvent.click(screen.getByRole('button', { name: 'Nouveau sondage' }));
    expect(screen.getByRole('dialog', { name: 'Créer un sondage' })).toBeTruthy();
  });

  it('opens the grid of the survey it has just created', async () => {
    server.use(surveysListed, surveyCreated, http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })));
    const router = renderPage();
    await userEvent.click(screen.getByRole('button', { name: 'Nouveau sondage' }));
    await userEvent.type(screen.getByLabelText(/Titre/), 'Essai');
    await userEvent.click(screen.getByRole('button', { name: 'Créer le sondage' }));
    expect(await screen.findByText('Grille du sondage')).toBeTruthy();
    expect(router.state.location.pathname).toBe(`/Sondages/Edit/${SAMPLE_SURVEY.id}`);
  });
});

describe('SurveysPage, sorting', () => {
  it('asks the server for the column the user clicks', async () => {
    const asked: string[] = [];
    server.use(http.get('/api/v1/surveys', ({ request }) => {
      asked.push(new URL(request.url).searchParams.get('sort') ?? '');
      return HttpResponse.json(SAMPLE_SURVEY_LIST);
    }));
    renderPage();
    await screen.findByRole('cell', { name: 'Habitudes de travail' });
    await userEvent.click(screen.getByRole('button', { name: /Titre/ }));
    await vi.waitFor(() => expect(asked).toEqual(['end', 'title']));
    expect(screen.getByRole('columnheader', { name: /Titre/ }).getAttribute('aria-sort')).toBe('ascending');
  });
});
