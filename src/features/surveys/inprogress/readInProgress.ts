import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import type { components } from '../../../api/schema';
import { api } from '../../../api/client';
import { SURVEYS_KEY } from '../survey';

/** The open surveys of the home tile, as the BFF sends them. */
export type SurveyInProgress = components['schemas']['SurveyInProgress'];

/** Cache key of the open surveys, shared by the tile and the summary of « À suivre ». Under the prefix of the list: whatever refreshes the list refreshes them too. */
export const IN_PROGRESS_KEY: readonly string[] = [SURVEYS_KEY, 'in-progress'];

const UNAVAILABLE: string = "L'API des sondages est injoignable.";

/** Reads GET /api/v1/surveys/in-progress. A refusal throws the server's own sentence when it sent one. */
export async function readInProgress(): Promise<SurveyInProgress[]> {
  const result = await api.GET('/api/v1/surveys/in-progress');
  if (!result.response.ok || !result.data) throw new Error(result.error?.title ?? UNAVAILABLE);
  return result.data.surveys;
}

/** The open surveys; never retried, each consumer shows its own failure. */
export function useInProgress(): UseQueryResult<SurveyInProgress[]> {
  return useQuery<SurveyInProgress[]>({ queryKey: IN_PROGRESS_KEY, queryFn: readInProgress, retry: false });
}
