import type { FreeTextQuestion, SurveyAnswerSet } from './responses';

const PARIS: string = 'Europe/Paris';

/** The parts of a moment in Paris time, keyed by their type (day, month, year, hour, minute). */
function parisParts(_iso: string): Record<string, string> {
  const format = new Intl.DateTimeFormat('fr-FR', { timeZone: PARIS, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  return Object.fromEntries(format.formatToParts(new Date(_iso)).map((_p) => [_p.type, _p.value]));
}

/** « 50 % », « 33,3 % »: one decimal at most, French decimal comma. */
export function formatPercent(_value: number): string {
  return `${_value.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`;
}

/** « 4,2 / 5 » for a scale average, « — » when there is none. */
export function formatScore(_value: number | null | undefined): string {
  if (_value === null || _value === undefined) return '—';
  return `${_value.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} / 5`;
}

/** « 02/11 16:01 »: the day and hour of a moment, in Paris time. */
export function formatShortMoment(_iso: string): string {
  const p: Record<string, string> = parisParts(_iso);
  return `${p.day}/${p.month} ${p.hour}:${p.minute}`;
}

/** « 02/11/2026 16:01 »: the full date and hour of a moment, in Paris time. */
export function formatMoment(_iso: string): string {
  const p: Record<string, string> = parisParts(_iso);
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`;
}

/** « 13/10/2026 » from a « 2026-10-13 » day. */
export function formatDay(_day: string): string {
  const [year, month, day]: string[] = _day.split('-');
  return `${day}/${month}/${year}`;
}

/** The text a filter looks into for one answer set: its date, its session and its free texts. */
function searchableText(_response: SurveyAnswerSet, _questions: FreeTextQuestion[]): string {
  const texts: string[] = _questions.map((_q) => _response.answers[_q.id] ?? '');
  return [formatMoment(_response.submittedAt), _response.sessionId, ...texts].join('\n').toLowerCase();
}

/** The answers whose date, session or free text contains the term (case ignored); every answer when the term is blank. */
export function filterAnswers(_responses: SurveyAnswerSet[], _questions: FreeTextQuestion[], _term: string): SurveyAnswerSet[] {
  const term: string = _term.trim().toLowerCase();
  if (term === '') return _responses;
  return _responses.filter((_r) => searchableText(_r, _questions).includes(term));
}
