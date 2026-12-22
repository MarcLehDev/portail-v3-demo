import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { api } from '../../../api/client';
import { SURVEYS_KEY } from '../survey';
import type { SurveyListItem, SurveySort } from './surveySort';

const UNAVAILABLE: string = "L'API des sondages est injoignable.";

/** Reads GET /api/v1/surveys sorted by the server; a refusal throws the server's own sentence when it sent one. */
export async function readSurveys(_sort: SurveySort): Promise<SurveyListItem[]> {
  const result = await api.GET('/api/v1/surveys', { params: { query: { sort: _sort.sort, direction: _sort.direction } } });
  if (!result.response.ok || !result.data) throw new Error(result.error?.title ?? UNAVAILABLE);
  return result.data;
}

/** The surveys in the chosen order; never retried, the screen shows the red message instead. */
export function useSurveys(_sort: SurveySort): UseQueryResult<SurveyListItem[]> {
  return useQuery<SurveyListItem[]>({ queryKey: [SURVEYS_KEY, _sort], queryFn: (): Promise<SurveyListItem[]> => readSurveys(_sort), retry: false });
}
