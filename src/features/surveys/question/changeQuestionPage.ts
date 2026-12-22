import { api } from '../../../api/client';
import { CSRF_HEADER } from '../../../api/antiforgery';
import type { Survey } from '../survey';
import { toSurvey } from '../surveyWrite';

const REFUSED: string = "La question n'a pas changé de page.";

/** What a page change needs: the survey, the question to move and the page it must end up on. */
export interface ChangeQuestionPageRequest {
  surveyId: string;
  questionId: string;
  pageId: string;
}

/**
 * Moves a question to another page; its neighbours follow. Resolves with the survey read again.
 * A refusal (422) throws a SurveyRefusedError and changes nothing. A failure of the survey service (502)
 * throws a SurveyUpstreamError carrying the survey read again and whether the state may have changed.
 */
export function changeQuestionPage(_request: ChangeQuestionPageRequest): Promise<Survey> {
  return toSurvey(api.PUT('/api/v1/surveys/{surveyId}/questions/{questionId}/page', {
    params: { path: { surveyId: _request.surveyId, questionId: _request.questionId }, header: CSRF_HEADER },
    body: { pageId: _request.pageId },
  }), REFUSED);
}
