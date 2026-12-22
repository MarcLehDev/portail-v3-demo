import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { SAMPLE_SURVEY_RESPONSES, surveyResponsesRead } from '../api/mocks';
import type { QuestionChart, SurveyResponses } from '../features/surveys/responses/responses';
import { server } from '../test/server';
import { SurveyResponsesPage } from './SurveyResponsesPage';

const ID: string = SAMPLE_SURVEY_RESPONSES.surveyId;

function renderPage(): HTMLElement {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(
    [{ path: '/Sondages/Reponses/:id', element: <SurveyResponsesPage /> }, { path: '/Sondages', element: <p>Liste</p> }],
    { initialEntries: [`/Sondages/Reponses/${ID}`] },
  );
  return render(<QueryClientProvider client={client}><RouterProvider router={router} /></QueryClientProvider>).container;
}

function respondWith(_data: SurveyResponses): void {
  server.use(http.get('/api/v1/surveys/:surveyId/responses', () => HttpResponse.json<SurveyResponses>(_data)));
}

describe('SurveyResponsesPage, indicators', () => {
  it('names the survey and its period in Paris days', async () => {
    server.use(surveyResponsesRead);
    renderPage();
    expect(await screen.findByRole('heading', { level: 1, name: 'Habitudes de travail' })).toBeTruthy();
    expect(screen.getByText('Du 14/10/2026 au 14/11/2030')).toBeTruthy();
  });

  it('shows the five indicators of the summary', async () => {
    server.use(surveyResponsesRead);
    renderPage();
    const stats: HTMLElement = await screen.findByLabelText('Statistiques');
    expect(within(stats).getByText('réponses reçues : 2 complétées, 0 en cours')).toBeTruthy();
    expect(within(stats).getByText('100 %')).toBeTruthy();
    expect(within(stats).getByText('—')).toBeTruthy();
    expect(within(stats).getByText('02/11 16:01')).toBeTruthy();
    expect(within(stats).getByText('questions (1 graphiques, 2 libres)')).toBeTruthy();
  });

  it('says so, without charts, when nobody answered yet', async () => {
    respondWith({ ...SAMPLE_SURVEY_RESPONSES, responses: [] });
    renderPage();
    expect(await screen.findByText('Aucune réponse pour ce sondage pour le moment.')).toBeTruthy();
    expect(screen.queryByRole('img')).toBeNull();
  });
});

describe('SurveyResponsesPage, pies', () => {
  it('draws one pie per question from the slices the server computed, with its legend', async () => {
    server.use(surveyResponsesRead);
    renderPage();
    const pie: HTMLElement = await screen.findByRole('img', { name: 'Répartition des réponses : Quelle est votre situation ?' });
    expect(pie.querySelectorAll('path.tranche')).toHaveLength(2);
    expect(pie.querySelector('path')?.getAttribute('d')).toBe(SAMPLE_SURVEY_RESPONSES.charts[0]?.slices[0]?.pathData);
    const legend: HTMLElement = screen.getByRole('list');
    expect(within(legend).getAllByText('50 %')).toHaveLength(2);
    expect(within(legend).getByText('Indépendant')).toBeTruthy();
  });

  it('draws a full circle, not a path, when one option holds every answer', async () => {
    const chart = { ...SAMPLE_SURVEY_RESPONSES.charts[0] as QuestionChart, slices: [{ optionIndex: 0, pathData: '', isFullCircle: true }] };
    respondWith({ ...SAMPLE_SURVEY_RESPONSES, charts: [chart] });
    renderPage();
    const pie: HTMLElement = await screen.findByRole('img');
    expect(pie.querySelector('circle.tranche-pleine.t0')).toBeTruthy();
    expect(pie.querySelector('path')).toBeNull();
  });

  it('writes no inline style anywhere (the CSP forbids it)', async () => {
    server.use(surveyResponsesRead);
    const container: HTMLElement = renderPage();
    await screen.findByRole('img');
    expect(container.querySelector('[style]')).toBeNull();
  });
});

describe('SurveyResponsesPage, free answers', () => {
  it('lists the free answers and filters them as the term is typed', async () => {
    server.use(surveyResponsesRead);
    renderPage();
    expect(await screen.findByText('Sélestat')).toBeTruthy();
    await userEvent.type(screen.getByRole('searchbox', { name: 'Filtrer les réponses libres' }), 'sélest');
    expect(screen.queryByText('<script>alert(1)</script>')).toBeNull();
    expect(screen.getByText('Sélestat')).toBeTruthy();
  });

  it('shows survey content as text, never as markup', async () => {
    server.use(surveyResponsesRead);
    const container: HTMLElement = renderPage();
    expect(await screen.findByText('<script>alert(1)</script>')).toBeTruthy();
    expect(container.querySelector('script')).toBeNull();
  });

  it('offers the CSV export served by the BFF', async () => {
    server.use(surveyResponsesRead);
    renderPage();
    const link: HTMLElement = await screen.findByRole('link', { name: 'Exporter en CSV' });
    expect(link.getAttribute('href')).toBe(`/api/v1/surveys/${ID}/responses.csv`);
  });
});

describe('SurveyResponsesPage, refusals', () => {
  it('shows the sentence of the server in red, then the figures once retried', async () => {
    server.use(http.get('/api/v1/surveys/:surveyId/responses', () => HttpResponse.json({ title: "L'API des sondages est injoignable.", status: 502 }, { status: 502, headers: { 'Content-Type': 'application/problem+json' } })));
    renderPage();
    expect((await screen.findByRole('alert')).textContent).toContain("L'API des sondages est injoignable.");
    expect(screen.queryByLabelText('Statistiques')).toBeNull();
    server.use(surveyResponsesRead);
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByLabelText('Statistiques')).toBeTruthy();
  });
});
