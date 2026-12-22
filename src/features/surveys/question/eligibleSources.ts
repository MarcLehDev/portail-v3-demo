import type { Survey } from '../survey';

export type SurveyQuestion = Survey['pages'][number]['questions'][number];
type SurveyPage = Survey['pages'][number];

/**
 * The questions a dependency may point to: closed-choice questions placed before the edited one.
 * Without an edited question (a creation, added at the end of a page), every closed-choice question of the survey
 * on that page or an earlier page qualifies.
 */
export function eligibleSources(_survey: Survey, _editedId: string | null, _pageId: string): SurveyQuestion[] {
  const before: SurveyQuestion[] = _editedId === null ? questionsUpToPage(_survey, _pageId) : questionsBefore(_survey, _editedId);
  return before.filter((_question: SurveyQuestion): boolean => _question.type === 'closed-choice')
}

/** The questions placed before the edited one; none if it is not in the survey. The edited question is not its own source. */
function questionsBefore(_survey: Survey, _editedId: string): SurveyQuestion[] {
  const all: SurveyQuestion[] = inGridOrder(_survey);
  const index: number = all.findIndex((_question: SurveyQuestion): boolean => _question.id === _editedId);
  return index < 0 ? [] : all.slice(0, index);
}

/** Every question of the survey, in the order of the grid (pages by rank, then their questions). */
function inGridOrder(_survey: Survey): SurveyQuestion[] {
  return [..._survey.pages].sort((a, b) => a.rank - b.rank).flatMap((_page: SurveyPage): SurveyQuestion[] => _page.questions);
}

/** The questions of the page and of the pages before it: a question added at the end of a page comes after all of them. */
function questionsUpToPage(_survey: Survey, _pageId: string): SurveyQuestion[] {
  const target: SurveyPage | undefined = _survey.pages.find((_page: SurveyPage): boolean => _page.id === _pageId);
  if (!target) return [];
  const pages: SurveyPage[] = _survey.pages.filter((_page: SurveyPage): boolean => _page.rank <= target.rank);
  return inGridOrder({ ..._survey, pages });
}