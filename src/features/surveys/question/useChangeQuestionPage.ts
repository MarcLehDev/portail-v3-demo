import type { UseMutationResult } from '@tanstack/react-query';
import type { Survey } from '../survey';
import { useSurveyWrite } from '../useSurveyWrite';
import { changeQuestionPage, type ChangeQuestionPageRequest } from './changeQuestionPage';

/** Mutation behind the page field of the question dialog: see useSurveyWrite for what the cache holds after each outcome. */
export function useChangeQuestionPage(): UseMutationResult<Survey, Error, ChangeQuestionPageRequest> {
  return useSurveyWrite(changeQuestionPage);
}
