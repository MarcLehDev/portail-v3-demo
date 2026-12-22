import { http, HttpResponse } from 'msw';
import type { components } from './schema';

type Health = components['schemas']['Health'];
type Problem = components['schemas']['Problem'];
type Device = components['schemas']['Device'];
type HomeWidget = components['schemas']['HomeWidget'];
type Charte = components['schemas']['Charte'];

const PROBLEM_JSON: HeadersInit = { 'Content-Type': 'application/problem+json' };

/** Two trusted devices, the second being the one making the request (« Cet appareil »). */
export const SAMPLE_DEVICES: Device[] = [
  { id: 'd1', label: 'Firefox sur Linux', addedAt: '2026-11-20T08:00:00Z', lastActivityAt: '2026-12-12T18:30:00Z', endsAt: '2027-01-11T18:30:00Z', isCurrent: false },
  { id: 'd2', label: 'Chrome sur Windows', addedAt: '2026-12-01T09:00:00Z', lastActivityAt: '2026-12-13T10:00:00Z', endsAt: '2027-01-12T10:00:00Z', isCurrent: true },
];

/** Fake BFF, typed by the contract: a handler whose body drifts from the contract no longer compiles. */
export const healthy = http.get('/health', () => HttpResponse.json<Health>({ status: 'Healthy' }));

/** The BFF answering its 503 problem. */
export const unavailable = http.get('/health', () =>
  HttpResponse.json<Problem>({ title: 'Service indisponible.', status: 503 }, { status: 503, headers: { 'Content-Type': 'application/problem+json' } }),
);

/** The device list: two devices, one of them current. */
export const devicesListed = http.get('/api/v1/devices', () => HttpResponse.json<Device[]>(SAMPLE_DEVICES));

/** The device list when no device is trusted. */
export const devicesEmpty = http.get('/api/v1/devices', () => HttpResponse.json<Device[]>([]));

/** The device list answering its 503 problem. */
export const devicesUnavailable = http.get('/api/v1/devices', () =>
  HttpResponse.json<Problem>({ title: 'La liste des appareils est indisponible. Réessayez dans un instant.', status: 503 }, { status: 503, headers: PROBLEM_JSON }),
);

/** Cutting a device: accepted. */
export const deviceCut = http.delete('/api/v1/devices/:id', () => new HttpResponse(null, { status: 204 }));

/** Cutting a device that is no longer connected. */
export const deviceAlreadyGone = http.delete('/api/v1/devices/:id', () =>
  HttpResponse.json<Problem>({ title: "Cet appareil n'est plus connecté.", status: 404 }, { status: 404, headers: PROBLEM_JSON }),
);

/** Two trial widgets, the way the BFF lists them in development: a healthy one and one whose data source is down. */
export const SAMPLE_WIDGETS: HomeWidget[] = [
  { id: 'essai-sain', title: 'Widget d’essai', listTitle: 'Widget d’essai', defaultColumns: 3, minColumns: 2, hiddenByDefault: false },
  { id: 'essai-panne', title: 'Widget en panne', listTitle: 'Widget en panne', defaultColumns: 3, minColumns: 1, hiddenByDefault: false },
];

/** The widget list: the two trial widgets. */
export const homeWidgetsListed = http.get('/api/v1/home/widgets', () => HttpResponse.json<HomeWidget[]>(SAMPLE_WIDGETS));

/** The widget list when no module registers a widget. */
export const homeWidgetsEmpty = http.get('/api/v1/home/widgets', () => HttpResponse.json<HomeWidget[]>([]));

/** The widget list answering its 503 problem. */
export const homeWidgetsUnavailable = http.get('/api/v1/home/widgets', () =>
  HttpResponse.json<Problem>({ title: 'Indisponible.', status: 503 }, { status: 503, headers: PROBLEM_JSON }),
);

/** The charter: version, two tokens, two icons and a rendered rule. */
export const SAMPLE_CHARTE: Charte = {
  version: '0.14.0',
  rulesHtml: '<h1>Charte graphique</h1>\n<p>Une seule couleur de marque.</p>\n',
  colors: [{ name: '--accent', value: '#6D28D9' }, { name: '--ink', value: '#111827' }],
  icons: [
    { name: 'home', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M3 12l9-9 9 9"/></svg>' },
    { name: 'x', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>' },
  ],
};

/** The charter. */
export const charteRead = http.get('/api/v1/charte', () => HttpResponse.json<Charte>(SAMPLE_CHARTE));

/** The charter answering its 503 problem. */
export const charteUnavailable = http.get('/api/v1/charte', () =>
  HttpResponse.json<Problem>({ title: 'La charte graphique est indisponible.', status: 503 }, { status: 503, headers: PROBLEM_JSON }),
);

/** Default handlers of the tests: a healthy BFF. */
export const handlers = [healthy];

type SurveyListItem = components['schemas']['SurveyListItem'];
type Survey = components['schemas']['Survey'];
type SurveyRefusal = components['schemas']['SurveyRefusal'];
type SurveyResponses = components['schemas']['SurveyResponses'];
type SurveysInProgress = components['schemas']['SurveysInProgress'];

/** Two surveys: one open, one over (the list sorts by end date, newest first). */
export const SAMPLE_SURVEY_LIST: SurveyListItem[] = [
  { id: '11111111-1111-4111-8111-111111111111', title: 'Habitudes de travail', description: null, startDate: '2026-10-14', endDate: '2030-11-14', active: true, state: 'active', responseCount: 2 },
  { id: '22222222-2222-4222-8222-222222222222', title: 'Ancien sondage', description: 'Terminé', startDate: '2026-01-05', endDate: '2026-02-05', active: true, state: 'ended', responseCount: 0 },
];

/** A survey of two pages and three questions; Q3 depends on Q2 (a closed choice placed before it). */
export const SAMPLE_SURVEY: Survey = {
  id: '11111111-1111-4111-8111-111111111111', title: 'Habitudes de travail', description: null,
  startDate: '2026-10-14', endDate: '2030-11-14', active: true, showGdpr: true, state: 'active', responseCount: 0, questionCount: 3, typeLocked: false,
  pages: [
    {
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', title: 'Vous', rank: 1,
      questions: [
        { id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', number: 1, text: 'Dans quelle commune travaillez-vous ?', help: null, type: 'free-text', typeLabel: 'Texte libre', required: false, pageId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', options: [], conditions: [], dependencies: [], targets: [] },
        { id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', number: 2, text: 'Quelle est votre situation ?', help: null, type: 'closed-choice', typeLabel: 'Choix fermé', required: true, pageId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', options: ['Indépendant', 'Salarié'], conditions: [], dependencies: [], targets: ['Q3'] },
      ],
    },
    {
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', title: 'Votre activité', rank: 2,
      questions: [
        { id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3', number: 3, text: 'Quelle est votre activité ?', help: 'En quelques mots', type: 'free-text', typeLabel: 'Texte libre', required: true, pageId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', options: [], conditions: [{ id: 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', sourceQuestionId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', expectedValue: 'Indépendant', effect: 'visibility' }], dependencies: ['Afficher si Q2 = « Indépendant »'], targets: [] },
      ],
    },
  ],
};

/** The survey list: two surveys. */
export const surveysListed = http.get('/api/v1/surveys', () => HttpResponse.json<SurveyListItem[]>(SAMPLE_SURVEY_LIST));

/** The survey list when there is none. */
export const surveysEmpty = http.get('/api/v1/surveys', () => HttpResponse.json<SurveyListItem[]>([]));

/** The survey list while the survey service is down: the red message, no invented data. */
export const surveysUnavailable = http.get('/api/v1/surveys', () =>
  HttpResponse.json<SurveyRefusal>({ title: "L'API des sondages est injoignable.", status: 502 }, { status: 502, headers: PROBLEM_JSON }),
);

/** Reading one survey. */
export const surveyRead = http.get('/api/v1/surveys/:surveyId', () => HttpResponse.json<Survey>(SAMPLE_SURVEY));

/** Reading a survey that does not exist. */
export const surveyNotFound = http.get('/api/v1/surveys/:surveyId', () =>
  HttpResponse.json<Problem>({ title: 'Sondage introuvable.', status: 404 }, { status: 404, headers: PROBLEM_JSON }),
);

/** Creating a survey: accepted, the grid opens on its first empty page. */
export const surveyCreated = http.post('/api/v1/surveys', () => HttpResponse.json<Survey>(SAMPLE_SURVEY, { status: 201 }));

/** Any grid action accepted: the survey comes back read again. */
export const surveyEdited = [
  http.put('/api/v1/surveys/:surveyId', () => HttpResponse.json<Survey>(SAMPLE_SURVEY)),
  http.post('/api/v1/surveys/:surveyId/questions', () => HttpResponse.json<Survey>(SAMPLE_SURVEY)),
  http.put('/api/v1/surveys/:surveyId/questions/:questionId', () => HttpResponse.json<Survey>(SAMPLE_SURVEY)),
  http.delete('/api/v1/surveys/:surveyId/questions/:questionId', () => HttpResponse.json<Survey>(SAMPLE_SURVEY)),
  http.put('/api/v1/surveys/:surveyId/questions/:questionId/required', () => HttpResponse.json<Survey>(SAMPLE_SURVEY)),
  http.put('/api/v1/surveys/:surveyId/questions/:questionId/page', () => HttpResponse.json<Survey>(SAMPLE_SURVEY)),
  http.put('/api/v1/surveys/:surveyId/questions/:questionId/position', () => HttpResponse.json<Survey>(SAMPLE_SURVEY)),
  http.post('/api/v1/surveys/:surveyId/pages', () => HttpResponse.json<Survey>(SAMPLE_SURVEY)),
  http.put('/api/v1/surveys/:surveyId/pages/:pageId', () => HttpResponse.json<Survey>(SAMPLE_SURVEY)),
  http.put('/api/v1/surveys/:surveyId/pages/:pageId/position', () => HttpResponse.json<Survey>(SAMPLE_SURVEY)),
  http.delete('/api/v1/surveys/:surveyId/pages/:pageId', () => HttpResponse.json<Survey>(SAMPLE_SURVEY)),
];

/** A placement refused by the « source before target » rule: the grid keeps its real state. */
export const surveyPlacementRefused = http.put('/api/v1/surveys/:surveyId/questions/:questionId/position', () =>
  HttpResponse.json<SurveyRefusal>(
    { title: 'Q2 ne peut pas passer après Q3, qui dépend de Q2.', status: 422, survey: SAMPLE_SURVEY },
    { status: 422, headers: PROBLEM_JSON },
  ),
);

/** Deleting a survey: accepted. */
export const surveyDeleted = http.delete('/api/v1/surveys/:surveyId', () => new HttpResponse(null, { status: 204 }));

/** The figures of the sample survey: two completed responses, one pie chart. */
export const SAMPLE_SURVEY_RESPONSES: SurveyResponses = {
  surveyId: SAMPLE_SURVEY.id, title: SAMPLE_SURVEY.title, startDate: SAMPLE_SURVEY.startDate, endDate: SAMPLE_SURVEY.endDate,
  summary: { totalResponses: 2, completedResponses: 2, inProgressResponses: 0, completionRate: 100, scaleAverage: null, lastResponseAt: '2026-11-02T15:01:00Z', questionCount: 3, chartCount: 1, freeTextCount: 2 },
  charts: [{
    questionId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', number: 2, text: 'Quelle est votre situation ?', type: 'closed-choice', responseCount: 2, inProgressCount: 0, average: null,
    options: [{ label: 'Indépendant', count: 1, percent: 50, tint: 't0' }, { label: 'Salarié', count: 1, percent: 50, tint: 't11' }],
    slices: [{ optionIndex: 0, pathData: 'M90.00,90.00 L90.00,4.00 A86.00,86.00 0 0 1 90.00,176.00 Z', isFullCircle: false }, { optionIndex: 1, pathData: 'M90.00,90.00 L90.00,176.00 A86.00,86.00 0 0 1 90.00,4.00 Z', isFullCircle: false }],
  }],
  freeTextQuestions: [
    { id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', number: 1, text: 'Dans quelle commune travaillez-vous ?' },
    { id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3', number: 3, text: 'Quelle est votre activité ?' },
  ],
  responses: [
    { id: 'dddddddd-dddd-4ddd-8ddd-ddddddddddd1', sessionId: 'session-1', submittedAt: '2026-11-02T15:01:00Z', completed: true, answers: { 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1': 'Sélestat', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2': 'Indépendant' } },
    { id: 'dddddddd-dddd-4ddd-8ddd-ddddddddddd2', sessionId: 'session-2', submittedAt: '2026-10-16T06:17:00Z', completed: true, answers: { 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2': 'Salarié', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3': '<script>alert(1)</script>' } },
  ],
};

/** The figures of a survey. */
export const surveyResponsesRead = http.get('/api/v1/surveys/:surveyId/responses', () => HttpResponse.json<SurveyResponses>(SAMPLE_SURVEY_RESPONSES));

/** The open surveys of the home tile: one survey at 4 % of its target. */
export const surveysInProgressListed = http.get('/api/v1/surveys/in-progress', () =>
  HttpResponse.json<SurveysInProgress>({ surveys: [{ id: SAMPLE_SURVEY.id, title: SAMPLE_SURVEY.title, endDate: '2030-11-14', responseCount: 2, target: 50, percent: 4, ringOffset: 181 }] }),
);

/** The open surveys when none is open. */
export const surveysInProgressEmpty = http.get('/api/v1/surveys/in-progress', () => HttpResponse.json<SurveysInProgress>({ surveys: [] }));

/** The open surveys while the survey service is down: the tile alone shows its error. */
export const surveysInProgressUnavailable = http.get('/api/v1/surveys/in-progress', () =>
  HttpResponse.json<SurveyRefusal>({ title: "L'API des sondages est injoignable.", status: 502 }, { status: 502, headers: PROBLEM_JSON }),
);
