import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { vi, type Mock } from 'vitest';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import { server } from '../../../test/server';
import { SurveyCreateDialog } from './SurveyCreateDialog';

interface Spies {
  onClose: Mock<() => void>;
  onCreated: Mock<(_surveyId: string) => void>;
}

function renderDialog(): Spies {
  const spies: Spies = { onClose: vi.fn(), onCreated: vi.fn() };
  render(
    <QueryClientProvider client={new QueryClient()}>
      <SurveyCreateDialog onClose={spies.onClose} onCreated={spies.onCreated} />
    </QueryClientProvider>,
  );
  return spies;
}

function fakeBff(_status: number, _body: object): void {
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http.post('/api/v1/surveys', () => HttpResponse.json(_body, { status: _status, headers: { 'Content-Type': 'application/problem+json' } })),
  );
}

function fakeSlowBff(): { count: number } {
  const sent: { count: number } = { count: 0 };
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http.post('/api/v1/surveys', async () => {
      sent.count += 1;
      await new Promise<void>((_resolve) => setTimeout(_resolve, 150));
      return HttpResponse.json(SAMPLE_SURVEY, { status: 201 });
    }),
  );
  return sent;
}
describe('SurveyCreateDialog', () => {
  it('opens as a modal named « Créer un sondage », with the fields to fill', () => {
    renderDialog();
    expect(screen.getByRole('dialog', { name: 'Créer un sondage' })).toBeTruthy();
    expect(screen.getByLabelText(/Titre/)).toBeTruthy();
    expect(screen.getByLabelText(/Début/)).toBeTruthy();
    expect(screen.getByLabelText(/Fin \(incluse\)/)).toBeTruthy();
  });

  it('says what is missing under the title and sends nothing', async () => {
    const { onCreated } = renderDialog();
    await userEvent.click(screen.getByRole('button', { name: 'Créer le sondage' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Saisissez un titre.');
    expect(screen.getByLabelText(/Titre/).getAttribute('aria-invalid')).toBe('true');
    expect(onCreated).not.toHaveBeenCalled();
  });
});

describe('SurveyCreateDialog submission', () => {
  it('hands over the id of the created survey', async () => {
    fakeBff(201, SAMPLE_SURVEY);
    const { onCreated } = renderDialog();
    await userEvent.type(screen.getByLabelText(/Titre/), 'Essai');
    await userEvent.click(screen.getByRole('button', { name: 'Créer le sondage' }));
    await vi.waitFor(() => expect(onCreated).toHaveBeenCalledWith(SAMPLE_SURVEY.id));
  });

  it('shows the refusal of the server above the fields', async () => {
    fakeBff(422, { title: 'Les dates sont refusées.', status: 422, errors: {} });
    renderDialog();
    await userEvent.type(screen.getByLabelText(/Titre/), 'Essai');
    await userEvent.click(screen.getByRole('button', { name: 'Créer le sondage' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Les dates sont refusées.');
  });

  it('closes on Annuler', async () => {
    const { onClose } = renderDialog();
    await userEvent.click(screen.getByRole('button', { name: 'Annuler' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
describe('SurveyCreateDialog charter', () => {
  it('tells what comes after the creation, and groups start and end in one row', () => {
    renderDialog();
    expect(screen.getByText(/Créez d'abord le sondage/)).toBeTruthy();
    const row: Element | null = screen.getByLabelText(/Début/).closest('.champs-dates');
    expect(row?.contains(screen.getByLabelText(/Fin \(incluse\)/))).toBe(true);
  });

  it('marks the required fields with the accent mark', () => {
    renderDialog();
    expect(screen.getByText('Titre').querySelector('.requis')).not.toBeNull();
  });

  it('disables « Créer le sondage » while the server answers, so a double click sends once', async () => {
    const sent: { count: number } = fakeSlowBff();
    renderDialog();
    await userEvent.type(screen.getByLabelText(/Titre/), 'Essai');
    const button: HTMLButtonElement = screen.getByRole('button', { name: 'Créer le sondage' });
    await userEvent.click(button);
    await userEvent.click(button);
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    expect(sent.count).toBe(1);
  });});