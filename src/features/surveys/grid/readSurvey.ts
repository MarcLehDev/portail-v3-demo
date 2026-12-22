import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../../../api/client';
import { SURVEY_KEY, type Survey } from '../survey';

const UNAVAILABLE: string = "L'API des sondages est injoignable.";

/** Reads GET /api/v1/surveys/{surveyId}. A refusal throws the server's own sentence when it sent one (404: the survey is gone; 502: the service is down). */
export async function readSurvey(_surveyId: string): Promise<Survey> {
  const result = await api.GET('/api/v1/surveys/{surveyId}', { params: { path: { surveyId: _surveyId } } });
  if (!result.response.ok || !result.data) throw new Error(result.error?.title ?? UNAVAILABLE);
  return result.data;
}

/** The survey the grid shows; never retried, the screen shows the red message instead. */
export function useSurvey(_surveyId: string): UseQueryResult<Survey> {
  return useQuery<Survey>({ queryKey: [SURVEY_KEY, _surveyId], queryFn: (): Promise<Survey> => readSurvey(_surveyId), retry: false });
}
