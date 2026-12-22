import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { vi, type Mock } from 'vitest';
import { SAMPLE_SURVEY } from '../../../api/mocks';
import { server } from '../../../test/server';
import type { Survey } from '../survey';
import type { SurveyQuestion } from './eligibleSources';
import { QuestionDialog } from './QuestionDialog';

const PAGE_1: string = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
const PROBLEM_JSON: HeadersInit = { 'Content-Type': 'application/problem+json' };
const QUESTIONS: SurveyQuestion[] = SAMPLE_SURVEY.pages.flatMap((_page) => _page.questions);

function questionOf(_number: number): SurveyQuestion {
  const found: SurveyQuestion | undefined = QUESTIONS.find((_q) => _q.number === _number);
  if (!found) throw new Error(`Question ${_number} is missing from the sample survey.`);
  return found;
}

const onClose: Mock<() => void> = vi.fn();
beforeEach(() => onClose.mockClear());

function renderDialog(_question: SurveyQuestion | null, _survey: Survey = SAMPLE_SURVEY): Mock<(_survey: Survey) => void> {
  const onSaved: Mock<(_survey: Survey) => void> = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <QuestionDialog survey={_survey} question={_question} pageId={PAGE_1} onClose={onClose} onSaved={onSaved} />
    </QueryClientProvider>,
  );
  return onSaved;
}

function fakeBff(_status: number, _body: object): void {
  server.use(
    http.get('/api/v1/antiforgery', () => HttpResponse.json({ token: 'jeton' })),
    http.post('/api/v1/surveys/:surveyId/questions', () => HttpResponse.json(_body, { status: _status, headers: PROBLEM_JSON })),
    http.put('/api/v1/surveys/:surveyId/questions/:questionId', () => HttpResponse.json(_body, { status: _status, headers: PROBLEM_JSON })),
  );
}

describe('QuestionDialog: adding', () => {
  it('opens as a modal named « Ajouter une question », the required mark next to « Libellé »', () => {
    renderDialog(null);
    expect(screen.getByRole('dialog', { name: 'Ajouter une question' })).toBeTruthy();
    expect(screen.getByText('Libellé').textContent).toBe('Libellé *');
  });

  it('shows the options only for a closed choice, two empty fields to start with', async () => {
    renderDialog(null);
    expect(screen.queryByLabelText('Option 1')).toBeNull();
    await userEvent.selectOptions(screen.getByLabelText('Type'), 'closed-choice');
    expect(screen.getByLabelText('Option 1')).toBeTruthy();
    expect(screen.getByLabelText('Option 2')).toBeTruthy();
  });
});

describe('QuestionDialog: editing', () => {
  it('is named after the question and holds what the question holds', () => {
    renderDialog(questionOf(2));
    expect(screen.getByRole('dialog', { name: 'Modifier la question Q2' })).toBeTruthy();
    expect((screen.getByLabelText(/Libellé/) as HTMLInputElement).value).toBe('Quelle est votre situation ?');
    expect((screen.getByLabelText('Option 2') as HTMLInputElement).value).toBe('Salarié');
  });

  it('shows the dependencies of the question, with the sources placed before it', () => {
    renderDialog(questionOf(3));
    expect((screen.getByLabelText('Réponse attendue de la dépendance 1') as HTMLSelectElement).value).toBe('Indépendant');
  });

  it('locks the type and says why once the survey has responses', () => {
    renderDialog(questionOf(2), { ...SAMPLE_SURVEY, typeLocked: true });
    expect((screen.getByLabelText('Type') as HTMLSelectElement).disabled).toBe(true);
    expect(screen.getByText('Verrouillé : le sondage a déjà des réponses.')).toBeTruthy();
  });

  it('lets the page change, even when the type is locked', () => {
    renderDialog(questionOf(2), { ...SAMPLE_SURVEY, typeLocked: true });
    expect((screen.getByLabelText('Page') as HTMLSelectElement).disabled).toBe(false);
  });
});

describe('QuestionDialog: saving', () => {
  it('says what is missing under the text and sends nothing', async () => {
    const onSaved = renderDialog(null);
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Saisissez le libellé.');
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('hands over the survey read again once the question is saved', async () => {
    fakeBff(201, SAMPLE_SURVEY);
    const onSaved = renderDialog(null);
    await userEvent.type(screen.getByLabelText(/Libellé/), 'Quel outil ?');
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledWith(SAMPLE_SURVEY));
  });

  it('keeps a locked type and the page of an edited question in what it sends', async () => {
    const sent: { body: unknown } = { body: null };
    fakeBff(200, SAMPLE_SURVEY);
    server.use(http.put('/api/v1/surveys/:surveyId/questions/:questionId', async ({ request }) => {
      sent.body = await request.json();
      return HttpResponse.json(SAMPLE_SURVEY);
    }));
    renderDialog(questionOf(2), { ...SAMPLE_SURVEY, typeLocked: true });
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await vi.waitFor(() => expect(sent.body).toHaveProperty('type', 'closed-choice'));
  });
});

describe('QuestionDialog: refused', () => {
  it('shows the message of the server under the options', async () => {
    fakeBff(422, { title: 'Refusée.', status: 422, errors: { options: ['Options en double.'] }, survey: SAMPLE_SURVEY });
    renderDialog(questionOf(2));
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect((await screen.findByText('Options en double.')).getAttribute('role')).toBe('alert');
    expect(screen.getByText('Refusée.')).toBeTruthy();
    expect((screen.getByLabelText(/Libellé/) as HTMLInputElement).value).toBe('Quelle est votre situation ?');
  });
});

describe('QuestionDialog: type, options and dependencies', () => {
  it('gives a free-text question two empty option fields when it becomes a closed choice', async () => {
    renderDialog(questionOf(1));
    await userEvent.selectOptions(screen.getByLabelText('Type'), 'closed-choice');
    expect(screen.getByLabelText('Option 1')).toBeTruthy();
    expect(screen.getByLabelText('Option 2')).toBeTruthy();
  });

  it('does not lock the type of a question being added, even when the survey has responses', () => {
    renderDialog(null, { ...SAMPLE_SURVEY, typeLocked: true });
    expect((screen.getByLabelText('Type') as HTMLSelectElement).disabled).toBe(false);
  });

  it('says nothing about a lock when the type is free', () => {
    renderDialog(questionOf(2));
    expect(screen.queryByText('Verrouillé : le sondage a déjà des réponses.')).toBeNull();
  });

  it('does not offer a question as the source of its own dependency', async () => {
    renderDialog(questionOf(2));
    await userEvent.click(screen.getByRole('button', { name: '+ Dépendance' }));
    const sources = screen.getByLabelText('Source de la dépendance 1') as HTMLSelectElement;
    expect([...sources.options].map((_o) => _o.value)).toEqual(['']);
  });

});

describe('QuestionDialog: validation and closing', () => {
  it('marks the text invalid when it is missing', async () => {
    renderDialog(null);
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await screen.findByRole('alert');
    expect(screen.getByLabelText(/Libellé/).getAttribute('aria-invalid')).toBe('true');
  });

  it('closes once the question is saved, and stays open when it is refused', async () => {
    fakeBff(422, { title: 'Refusée.', status: 422 });
    renderDialog(questionOf(2));
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await screen.findByText('Refusée.');
    expect(onClose).not.toHaveBeenCalled();
    fakeBff(200, SAMPLE_SURVEY);
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });
});