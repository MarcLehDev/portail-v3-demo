import { useMutation, useQueryClient, type QueryClient, type UseMutationResult } from '@tanstack/react-query';
import { SURVEYS_KEY, SURVEY_KEY, SurveyUpstreamError, type Survey } from './survey';

/**
 * A write of the grid as a mutation: waits for the server, then puts the survey it read again in the cache, so the grid
 * shows the real state, and has the list and the open surveys read again. A refusal (422) changes nothing; a failure of the survey service (502) puts the survey read
 * again in the cache, because a part of the write may have been applied.
 */
export function useSurveyWrite<TRequest>(_write: (_request: TRequest) => Promise<Survey>): UseMutationResult<Survey, Error, TRequest> {
  const client: QueryClient = useQueryClient();
  return useMutation<Survey, Error, TRequest>({
    mutationFn: _write,
    onSuccess: (_survey: Survey): void => {
      client.setQueryData<Survey>([SURVEY_KEY, _survey.id], _survey);
      // The list and the open surveys show the title, the dates and « Actif »: read them again.
      void client.invalidateQueries({ queryKey: [SURVEYS_KEY] });
    },
    onError: (_error: Error): void => {
      if (_error instanceof SurveyUpstreamError && _error.survey) {
        client.setQueryData<Survey>([SURVEY_KEY, _error.survey.id], _error.survey);
      }
    },
  });
}
