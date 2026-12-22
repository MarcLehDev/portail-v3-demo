import { useMutation, useQueryClient, type QueryClient, type UseMutationResult } from '@tanstack/react-query';
import { createSurvey } from './createSurvey';
import { type Survey } from '../survey';
import type { SurveyHeaderValues } from './surveyHeaderSchema';
import { SURVEYS_KEY } from '../survey';

/**
 * Mutation behind « Nouveau sondage »: waits for the server, then reads the list again whatever its sort.
 * A refusal changes nothing (the form keeps its input), so nothing is read again.
 */
export function useCreateSurvey(): UseMutationResult<Survey, Error, SurveyHeaderValues> {
  const client: QueryClient = useQueryClient();
  return useMutation<Survey, Error, SurveyHeaderValues>({
    mutationFn: createSurvey,
    onSuccess: (): Promise<void> => client.invalidateQueries({ queryKey: [SURVEYS_KEY] }),
  });
}
