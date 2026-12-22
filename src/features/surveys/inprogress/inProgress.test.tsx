import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import type { JSX } from 'react';
import { MemoryRouter } from 'react-router';
import { SURVEYS_KEY } from '../survey';
import { surveysInProgressEmpty, surveysInProgressListed, surveysInProgressUnavailable } from '../../../api/mocks';
import { server } from '../../../test/server';
import { SurveysSummary } from './SurveysSummary';
import { SurveysWidget } from './SurveysWidget';

const ID: string = '11111111-1111-4111-8111-111111111111';

function renderIn(_content: JSX.Element): HTMLElement {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter>{_content}</MemoryRouter></QueryClientProvider>).container;
}

describe('SurveysWidget', () => {
  it('shows an open survey: title toward its grid, count toward its figures, target and end date', async () => {
    server.use(surveysInProgressListed);
    renderIn(<SurveysWidget />);
    expect(await screen.findByRole('link', { name: 'Habitudes de travail' })).toHaveProperty('pathname', `/Sondages/Edit/${ID}`);
    expect(screen.getByRole('link', { name: '2' })).toHaveProperty('pathname', `/Sondages/Reponses/${ID}`);
    expect(screen.getByText(/réponses reçues sur 50 attendues/)).toBeTruthy();
    expect(screen.getByText("jusqu'au 14/11/2030")).toBeTruthy();
  });

  it('draws the gauge from the offset the server computed, without inline style', async () => {
    server.use(surveysInProgressListed);
    const container: HTMLElement = renderIn(<SurveysWidget />);
    expect(await screen.findByText('4 %')).toBeTruthy();
    expect(container.querySelector('circle.jauge-anneau')?.getAttribute('stroke-dashoffset')).toBe('181');
    expect(container.querySelector('[style]')).toBeNull();
  });

});

describe('SurveysWidget, states', () => {
  it('says so when no survey is open', async () => {
    server.use(surveysInProgressEmpty);
    renderIn(<SurveysWidget />);
    expect(await screen.findByText('Aucun sondage en cours.')).toBeTruthy();
  });

  it('keeps its failure in its own tile: the red sentence, then the surveys once retried', async () => {
    server.use(surveysInProgressUnavailable);
    renderIn(<SurveysWidget />);
    const alert: HTMLElement = await screen.findByRole('alert');
    expect(alert.textContent).toContain("L'API des sondages est injoignable.");
    expect(alert.closest('.gestion')).toBeTruthy();
    server.use(surveysInProgressListed);
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByRole('link', { name: 'Habitudes de travail' })).toBeTruthy();
  });

  it('writes a singular for one response', async () => {
    server.use(http.get('/api/v1/surveys/in-progress', () => HttpResponse.json({ surveys: [{ id: ID, title: 'Un', endDate: '2030-11-14', responseCount: 1, target: 50, percent: 2, ringOffset: 184 }] })));
    renderIn(<SurveysWidget />);
    expect(await screen.findByText(/réponse reçue sur 50 attendues/)).toBeTruthy();
  });
});

describe('SurveysSummary', () => {
  it('counts the active surveys', async () => {
    server.use(surveysInProgressListed);
    renderIn(<SurveysSummary />);
    expect(await screen.findByText('Sondages actifs')).toBeTruthy();
    expect(screen.getByText('1')).toBeTruthy();
  });

  it('says « Indisponible » when the survey service is down', async () => {
    server.use(surveysInProgressUnavailable);
    renderIn(<SurveysSummary />);
    expect(await screen.findByText('Indisponible')).toBeTruthy();
  });
});

describe('SurveysSummary, freshness', () => {
  it('reads the open surveys again when a write refreshes the survey list (creation, deletion)', async () => {
    server.use(surveysInProgressListed);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><MemoryRouter><SurveysSummary /></MemoryRouter></QueryClientProvider>);
    expect(await screen.findByText('1')).toBeTruthy();
    server.use(surveysInProgressEmpty);
    await client.invalidateQueries({ queryKey: [SURVEYS_KEY] });
    expect(await screen.findByText('0')).toBeTruthy();
  });
});
