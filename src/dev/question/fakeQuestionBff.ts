import { SAMPLE_SURVEY } from '../../api/mocks';

/** What the fake survey service answers to a write of a question. */
export type QuestionScenario = 'accepted' | 'refused' | 'unavailable';

export const QUESTION_SCENARIOS: { id: QuestionScenario; label: string }[] = [
  { id: 'accepted', label: 'Enregistrement accepté' },
  { id: 'refused', label: 'Refus du serveur (champs nommés)' },
  { id: 'unavailable', label: 'API des sondages absente' },
];

const PROBLEM_JSON: HeadersInit = { 'Content-Type': 'application/problem+json' };

function problem(_status: number, _body: object): Response {
  return Response.json(_body, { status: _status, headers: PROBLEM_JSON });
}

/** The answer of the fake survey service to a write of a question, by scenario. */
function answerWrite(_scenario: QuestionScenario): Response {
  if (_scenario === 'refused') {
    const errors: Record<string, string[]> = { options: ['Options en double.'], 'conditions[0]': ['La source est placée après la question.'] };
    return problem(422, { title: 'La question est refusée.', status: 422, errors, survey: SAMPLE_SURVEY });
  }
  if (_scenario === 'unavailable') return problem(502, { title: "L'API des sondages est injoignable.", status: 502, stateMayHaveChanged: false });
  return Response.json(SAMPLE_SURVEY);
}

function describeCall(_input: RequestInfo | URL, _init: RequestInit | undefined): { path: string; method: string } {
  const url: string = _input instanceof Request ? _input.url : String(_input);
  const method: string = _init?.method ?? (_input instanceof Request ? _input.method : 'GET');
  return { path: new URL(url, window.location.origin).pathname, method: method.toUpperCase() };
}

function answer(_scenario: QuestionScenario, _path: string, _method: string): Response {
  if (_path.endsWith('/antiforgery')) return Response.json({ token: 'jeton' });
  if (_path.includes('/questions') && (_method === 'POST' || _method === 'PUT')) return answerWrite(_scenario);
  return problem(404, { title: "Appel inattendu dans l'écran d'essai.", status: 404 });
}

/**
 * Replaces fetch by a fake survey service, so the test screen never reaches the BFF (the development proxy would write for real).
 * `_scenario` is read at each call, so the screen can change it while the dialog is open. Returns the function that puts fetch back.
 */
export function installFakeQuestionBff(_scenario: () => QuestionScenario): () => void {
  const original: typeof globalThis.fetch = globalThis.fetch;
  globalThis.fetch = (_input: RequestInfo | URL, _init?: RequestInit): Promise<Response> => {
    const call: { path: string; method: string } = describeCall(_input, _init);
    return Promise.resolve(answer(_scenario(), call.path, call.method));
  };
  return (): void => {
    globalThis.fetch = original;
  };
}