import { api } from '../../../api/client';
import { CSRF_HEADER } from '../../../api/antiforgery';
import type { Survey } from '../survey';
import { toSurvey } from '../surveyWrite';

/** A question of a survey: what every write on one question needs to name it. */
export interface QuestionTarget {
  surveyId: string;
  questionId: string;
}

function pathOf(_target: QuestionTarget): { surveyId: string; questionId: string } {
  return { surveyId: _target.surveyId, questionId: _target.questionId };
}

/** Marks a question required or not (the click on « Requise »). Resolves with the survey read again. */
export function setQuestionRequired(_request: QuestionTarget & { required: boolean }): Promise<Survey> {
  return toSurvey(api.PUT('/api/v1/surveys/{surveyId}/questions/{questionId}/required', {
    params: { path: pathOf(_request), header: CSRF_HEADER },
    body: { required: _request.required },
  }), "La question n'a pas été modifiée.");
}

/** Deletes a question. Refused when another question depends on it, the refusal naming the dependants. */
export function deleteQuestion(_request: QuestionTarget): Promise<Survey> {
  return toSurvey(api.DELETE('/api/v1/surveys/{surveyId}/questions/{questionId}', {
    params: { path: pathOf(_request), header: CSRF_HEADER },
  }), "La question n'a pas été supprimée.");
}

/** Where a dragged question lands: on `pageId`, before `beforeQuestionId` (null: at the end of the page). */
export interface QuestionPlacement extends QuestionTarget {
  pageId: string;
  beforeQuestionId: string | null;
}

/** Places a question on a page, before another one. Refused when a source would end up after its target. */
export function placeQuestion(_request: QuestionPlacement): Promise<Survey> {
  return toSurvey(api.PUT('/api/v1/surveys/{surveyId}/questions/{questionId}/position', {
    params: { path: pathOf(_request), header: CSRF_HEADER },
    body: { pageId: _request.pageId, beforeQuestionId: _request.beforeQuestionId },
  }), "La question n'a pas été déplacée.");
}
