import { useMutation, useQueryClient, type QueryClient, type UseMutationResult } from '@tanstack/react-query';
import type { Survey } from '../survey';
import { saveQuestion, type SaveQuestionRequest } from './saveQuestion';
import { SURVEY_KEY } from '../survey';

/**
 * Mutation behind the question dialog: waits for the server, then puts the survey it read again in the cache,
 * so the grid shows the real state. A refusal changes nothing: the cache and the form keep what they hold.
 */
export function useSaveQuestion(): UseMutationResult<Survey, Error, SaveQuestionRequest> {
  const client: QueryClient = useQueryClient();
  return useMutation<Survey, Error, SaveQuestionRequest>({
    mutationFn: saveQuestion,
    onSuccess: (_survey: Survey): void => {
      client.setQueryData<Survey>([SURVEY_KEY, _survey.id], _survey);
    },
  });
}