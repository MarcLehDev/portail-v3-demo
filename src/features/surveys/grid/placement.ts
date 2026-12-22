import type { Survey } from '../survey';

type Question = Survey['pages'][number]['questions'][number];

/** Where a dragged question lands: on `pageId`, before `beforeQuestionId` (null: at the end of the page). */
export interface Destination {
  pageId: string;
  beforeQuestionId: string | null;
}

/** Every question of the survey in the order the grid shows them, pages after pages. */
function questionsOf(_survey: Survey): Question[] {
  return _survey.pages.flatMap((_page) => _page.questions.map((_question): Question => ({ ..._question, pageId: _page.id })));
}

function atEndOf(_lines: Question[], _index: number): string | null {
  const next: Question | undefined = _lines[_index + 1];
  const line: Question | undefined = _lines[_index];
  return next && line && next.pageId === line.pageId ? next.id : null;
}

/** The destination of a drop on a question row: its upper half puts the question before it, its lower half before the next one of the page. */
export function dropOnRow(_survey: Survey, _questionId: string, _lowerHalf: boolean): Destination | null {
  const lines: Question[] = questionsOf(_survey);
  const index: number = lines.findIndex((_line: Question) => _line.id === _questionId);
  const line: Question | undefined = lines[index];
  if (!line) return null;
  return { pageId: line.pageId, beforeQuestionId: _lowerHalf ? atEndOf(lines, index) : line.id };
}

/** The destination of a drop on a page: before its first question, or at its end when it is empty. */
export function dropOnPage(_survey: Survey, _pageId: string): Destination | null {
  const page = _survey.pages.find((_page) => _page.id === _pageId);
  return page ? { pageId: page.id, beforeQuestionId: page.questions[0]?.id ?? null } : null;
}

/** The destination of a one-position move with the keyboard (-1 up, 1 down); null at the ends of the survey. */
export function stepDestination(_survey: Survey, _questionId: string, _step: -1 | 1): Destination | null {
  const lines: Question[] = questionsOf(_survey);
  const index: number = lines.findIndex((_line: Question) => _line.id === _questionId);
  const current: Question | undefined = lines[index];
  const neighbour: Question | undefined = lines[index + _step];
  if (!current || !neighbour) return null;
  if (_step === -1) return { pageId: neighbour.pageId, beforeQuestionId: neighbour.pageId === current.pageId ? neighbour.id : null };
  if (neighbour.pageId !== current.pageId) return { pageId: neighbour.pageId, beforeQuestionId: neighbour.id };
  return { pageId: neighbour.pageId, beforeQuestionId: atEndOf(lines, index + 1) };
}
