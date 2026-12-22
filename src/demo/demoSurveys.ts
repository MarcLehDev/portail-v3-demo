import { http, HttpResponse, type HttpHandler } from 'msw';
import type { components } from '../api/schema';

type Survey = components['schemas']['Survey'];
type SurveyListItem = components['schemas']['SurveyListItem'];
type SurveyQuestion = Survey['pages'][number]['questions'][number];
type SurveyResponses = components['schemas']['SurveyResponses'];
type QuestionChart = components['schemas']['QuestionChart'];
type SurveysInProgress = components['schemas']['SurveysInProgress'];

const SESSION_KEY: string = 'portail-demo-signed-in';
const PROBLEM_JSON: HeadersInit = { 'Content-Type': 'application/problem+json' };
const OPEN_ID: string = '5d3a7c10-0000-4000-8000-000000000001';
const ENDED_ID: string = '5d3a7c10-0000-4000-8000-000000000002';
const PAGE_1: string = '5d3a7c10-0000-4000-8000-0000000000a1';
const PAGE_2: string = '5d3a7c10-0000-4000-8000-0000000000a2';
const Q_SOURCE: string = '5d3a7c10-0000-4000-8000-0000000000b1';
const Q_SCALE: string = '5d3a7c10-0000-4000-8000-0000000000b2';
const Q_FREE: string = '5d3a7c10-0000-4000-8000-0000000000b3';
const SOURCES: string[] = ['Recherche', 'Bouche-à-oreille', 'Réseau social'];
const TARGET: number = 50;
const RING: number = 188.5;

function question(_id: string, _number: number, _text: string, _type: SurveyQuestion['type'], _label: string, _page: string, _options: string[]): SurveyQuestion {
  return { id: _id, number: _number, text: _text, help: null, type: _type, typeLabel: _label, required: _number === 1, pageId: _page, options: _options, conditions: [], dependencies: [], targets: [] };
}

function demoSurvey(): Survey {
  return {
    id: OPEN_ID, title: 'Satisfaction de la démonstration', description: 'Un sondage fictif', startDate: '2026-11-01', endDate: '2099-12-31', active: true, showGdpr: false,
    state: 'active', responseCount: 4, questionCount: 3, typeLocked: true,
    pages: [
      { id: PAGE_1, title: 'Vous', rank: 1, questions: [question(Q_SOURCE, 1, 'Comment avez-vous connu ce site ?', 'closed-choice', 'Choix fermé', PAGE_1, SOURCES), question(Q_SCALE, 2, 'Quelle note donnez-vous à la démonstration ?', 'scale', 'Échelle 1 à 5', PAGE_1, [])] },
      { id: PAGE_2, title: 'Votre avis', rank: 2, questions: [question(Q_FREE, 3, 'Un commentaire ?', 'free-text', 'Texte libre', PAGE_2, [])] },
    ],
  };
}

function listItem(_id: string, _title: string, _end: string, _state: SurveyListItem['state'], _count: number): SurveyListItem {
  return { id: _id, title: _title, description: null, startDate: '2026-11-01', endDate: _end, active: _state === 'active', state: _state, responseCount: _count };
}

function demoList(): SurveyListItem[] {
  return [listItem(OPEN_ID, 'Satisfaction de la démonstration', '2099-12-31', 'active', 4), listItem(ENDED_ID, 'Ancien sondage fictif', '2026-02-05', 'ended', 0)];
}

/** The SVG path of the slice of `_count` answers starting at `_from` out of `_total` (viewBox 180, centre 90, radius 86), as the server draws it. */
function slicePath(_from: number, _count: number, _total: number): string {
  const point = (_share: number): string => `${(90 + 86 * Math.sin(_share * 2 * Math.PI)).toFixed(2)},${(90 - 86 * Math.cos(_share * 2 * Math.PI)).toFixed(2)}`;
  const start: number = _from / _total;
  const end: number = (_from + _count) / _total;
  return `M90.00,90.00 L${point(start)} A86.00,86.00 0 ${end - start > 0.5 ? 1 : 0} 1 ${point(end)} Z`;
}

function chart(_id: string, _number: number, _text: string, _type: QuestionChart['type'], _labels: string[], _counts: number[], _average: number | null): QuestionChart {
  const total: number = _counts.reduce((_sum: number, _n: number) => _sum + _n, 0);
  let from: number = 0;
  const slices: QuestionChart['slices'] = [];
  _counts.forEach((_n: number, _i: number) => {
    if (_n > 0) slices.push({ optionIndex: _i, pathData: _n === total ? '' : slicePath(from, _n, total), isFullCircle: _n === total });
    from += _n;
  });
  const options: QuestionChart['options'] = _labels.map((_l: string, _i: number) => ({ label: _l, count: _counts[_i] ?? 0, percent: Math.round(((_counts[_i] ?? 0) / total) * 100), tint: `t${Math.min(_i * 2, 11)}` }));
  return { questionId: _id, number: _number, text: _text, type: _type, responseCount: total, inProgressCount: 0, average: _average, options, slices };
}

function answerSet(_n: number, _source: string, _score: string, _comment: string | null): SurveyResponses['responses'][number] {
  const answers: Record<string, string> = { [Q_SOURCE]: _source, [Q_SCALE]: _score };
  if (_comment) answers[Q_FREE] = _comment;
  return { id: `5d3a7c10-0000-4000-8000-0000000000d${_n}`, sessionId: `session-demo-${_n}`, submittedAt: `2026-12-0${_n}T09:30:00Z`, completed: true, answers };
}

function demoResponses(): SurveyResponses {
  return {
    surveyId: OPEN_ID, title: 'Satisfaction de la démonstration', startDate: '2026-11-01', endDate: '2099-12-31',
    summary: { totalResponses: 4, completedResponses: 4, inProgressResponses: 0, completionRate: 100, scaleAverage: 4.25, lastResponseAt: '2026-12-04T09:30:00Z', questionCount: 3, chartCount: 2, freeTextCount: 1 },
    charts: [
      chart(Q_SOURCE, 1, 'Comment avez-vous connu ce site ?', 'closed-choice', SOURCES, [2, 1, 1], null),
      chart(Q_SCALE, 2, 'Quelle note donnez-vous à la démonstration ?', 'scale', ['1', '2', '3', '4', '5'], [0, 0, 1, 1, 2], 4.25),
    ],
    freeTextQuestions: [{ id: Q_FREE, number: 3, text: 'Un commentaire ?' }],
    responses: [answerSet(4, 'Réseau social', '5', null), answerSet(3, 'Recherche', '4', 'Clair et rapide.'), answerSet(2, 'Bouche-à-oreille', '5', 'Merci pour la démonstration.'), answerSet(1, 'Recherche', '3', 'À compléter.')],
  };
}

function inProgress(): SurveysInProgress {
  const percent: number = Math.round((4 / TARGET) * 100);
  return { surveys: [{ id: OPEN_ID, title: 'Satisfaction de la démonstration', endDate: '2099-12-31', responseCount: 4, target: TARGET, percent, ringOffset: Number((RING * (1 - percent / 100)).toFixed(1)) }] };
}

function notFound(): Response {
  return HttpResponse.json({ title: 'Sondage introuvable.', status: 404 }, { status: 404, headers: PROBLEM_JSON });
}

function signedOut(): Response {
  return HttpResponse.json({ title: 'Session expirée.', status: 401 }, { status: 401, headers: PROBLEM_JSON });
}

/** The read routes of the surveys in the public demo: fictitious surveys behind the demo session. Writes are not served (404 of the demo). */
export function surveyHandlers(_store: Storage): HttpHandler[] {
  const guard = (_answer: () => Response): (() => Response) => (): Response => (_store.getItem(SESSION_KEY) === null ? signedOut() : _answer());
  return [
    http.get('/api/v1/surveys', guard(() => HttpResponse.json(demoList()))),
    http.get('/api/v1/surveys/in-progress', guard(() => HttpResponse.json(inProgress()))),
    http.get('/api/v1/surveys/:surveyId/responses', guard(() => HttpResponse.json(demoResponses()))),
    http.get('/api/v1/surveys/:surveyId', ({ params }): Response => (_store.getItem(SESSION_KEY) === null ? signedOut() : params['surveyId'] === OPEN_ID ? HttpResponse.json(demoSurvey()) : notFound())),
  ];
}
