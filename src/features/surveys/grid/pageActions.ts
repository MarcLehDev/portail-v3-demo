import { api } from '../../../api/client';
import { CSRF_HEADER } from '../../../api/antiforgery';
import type { Survey } from '../survey';
import { toSurvey } from '../surveyWrite';

/** A page of a survey: what every write on one page needs to name it. */
export interface PageTarget {
  surveyId: string;
  pageId: string;
}

function pathOf(_target: PageTarget): { surveyId: string; pageId: string } {
  return { surveyId: _target.surveyId, pageId: _target.pageId };
}

/** Inserts an empty page after `afterPageId` (null: at the end of the survey). */
export function insertPage(_request: { surveyId: string; afterPageId: string | null; title: string }): Promise<Survey> {
  return toSurvey(api.POST('/api/v1/surveys/{surveyId}/pages', {
    params: { path: { surveyId: _request.surveyId }, header: CSRF_HEADER },
    body: { afterPageId: _request.afterPageId, title: _request.title },
  }), "La page n'a pas été ajoutée.");
}

/** Renames a page. */
export function renamePage(_request: PageTarget & { title: string }): Promise<Survey> {
  return toSurvey(api.PUT('/api/v1/surveys/{surveyId}/pages/{pageId}', {
    params: { path: pathOf(_request), header: CSRF_HEADER },
    body: { title: _request.title },
  }), "La page n'a pas été renommée.");
}

/** Deletes a page; refused unless it is empty. */
export function deletePage(_request: PageTarget): Promise<Survey> {
  return toSurvey(api.DELETE('/api/v1/surveys/{surveyId}/pages/{pageId}', {
    params: { path: pathOf(_request), header: CSRF_HEADER },
  }), "La page n'a pas été supprimée.");
}

/** Moves a page one position up (-1) or down (1). */
export function movePage(_request: PageTarget & { offset: -1 | 1 }): Promise<Survey> {
  return toSurvey(api.PUT('/api/v1/surveys/{surveyId}/pages/{pageId}/position', {
    params: { path: pathOf(_request), header: CSRF_HEADER },
    body: { offset: _request.offset },
  }), "La page n'a pas été déplacée.");
}
