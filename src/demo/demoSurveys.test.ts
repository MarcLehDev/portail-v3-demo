import { beforeEach, describe, expect, it } from 'vitest';
import { signIn } from '../api/session';
import { readInProgress } from '../features/surveys/inprogress/readInProgress';
import { readSurvey } from '../features/surveys/grid/readSurvey';
import { readResponses } from '../features/surveys/responses/readResponses';
import { readSurveys } from '../features/surveys/list/useSurveys';
import { DEFAULT_SURVEY_SORT } from '../features/surveys/list/surveySort';
import { server } from '../test/server';
import { DEMO_CODE, DEMO_PASSWORD } from './demoData';
import { createDemoHandlers } from './demoHandlers';

beforeEach(() => {
  window.sessionStorage.clear();
  server.use(...createDemoHandlers(window.sessionStorage));
});

async function signedIn(): Promise<void> {
  await signIn({ password: DEMO_PASSWORD, code: DEMO_CODE, trustedDevice: false });
}

describe('demo surveys, signed out', () => {
  it('refuses every read, like the real API', async () => {
    await expect(readSurveys(DEFAULT_SURVEY_SORT)).rejects.toThrow();
    await expect(readInProgress()).rejects.toThrow();
  });
});

describe('demo surveys, signed in', () => {
  it('lists fictitious surveys, one of them open', async () => {
    await signedIn();
    const list = await readSurveys(DEFAULT_SURVEY_SORT);
    expect(list.length).toBeGreaterThanOrEqual(2);
    expect((await readInProgress()).map((_s) => _s.id)).toEqual(list.filter((_s) => _s.state === 'active').map((_s) => _s.id));
  });

  it('opens the grid of a listed survey, and its figures', async () => {
    await signedIn();
    const first = (await readSurveys(DEFAULT_SURVEY_SORT))[0];
    const survey = await readSurvey(first?.id ?? '');
    expect(survey.pages.length).toBeGreaterThan(0);
    const figures = await readResponses(survey.id);
    expect(figures.charts.length).toBeGreaterThan(0);
    expect(figures.summary.totalResponses).toBe(figures.responses.length);
  });

  it('does not know a survey it never listed', async () => {
    await signedIn();
    await expect(readSurvey('00000000-0000-4000-8000-000000000000')).rejects.toThrow('Sondage introuvable.');
  });
});
