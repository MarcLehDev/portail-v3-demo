import { api } from '../../../api/client';
import { CSRF_HEADER } from '../../../api/antiforgery';
import type { SurveyHeaderValues } from '../create/surveyHeaderSchema';
import type { Survey } from '../survey';
import { toRefusal, toSurvey } from '../surveyWrite';

function toHeaderInput(_from: SurveyHeaderValues): Omit<SurveyHeaderValues, 'description'> & { description: string | null } {
  return { ..._from, description: _from.description === '' ? null : _from.description };
}

/** Saves the header of a survey (title, description, dates, active, GDPR). Resolves with the survey read again. */
export function updateSurvey(_request: { surveyId: string; values: SurveyHeaderValues }): Promise<Survey> {
  return toSurvey(api.PUT('/api/v1/surveys/{surveyId}', {
    params: { path: { surveyId: _request.surveyId }, header: CSRF_HEADER },
    body: toHeaderInput(_request.values),
  }), "Le sondage n'a pas été enregistré.");
}

/** Deletes a survey for good, with its pages, questions and responses. A refusal throws; nothing is deleted then. */
export async function deleteSurvey(_surveyId: string): Promise<void> {
  const result = await api.DELETE('/api/v1/surveys/{surveyId}', { params: { path: { surveyId: _surveyId }, header: CSRF_HEADER } });
  if (!result.response.ok) throw toRefusal(result.error, result.response.status, "Le sondage n'a pas été supprimé.");
}
