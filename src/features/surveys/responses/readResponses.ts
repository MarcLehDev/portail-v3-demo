import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../../../api/client';
import { RESPONSES_KEY, type SurveyResponses } from './responses';

const UNAVAILABLE: string = "L'API des sondages est injoignable.";

/** Reads GET /api/v1/surveys/{surveyId}/responses. A refusal throws the server's own sentence when it sent one (404: the survey is gone; 502: the service is down). */
export async function readResponses(_surveyId: string): Promise<SurveyResponses> {
  const result = await api.GET('/api/v1/surveys/{surveyId}/responses', { params: { path: { surveyId: _surveyId } } });
  if (!result.response.ok || !result.data) throw new Error(result.error?.title ?? UNAVAILABLE);
  return result.data;
}

/** The figures of a survey; never retried, the screen shows the red message instead. */
export function useResponses(_surveyId: string): UseQueryResult<SurveyResponses> {
  return useQuery<SurveyResponses>({ queryKey: [RESPONSES_KEY, _surveyId], queryFn: (): Promise<SurveyResponses> => readResponses(_surveyId), retry: false });
}
