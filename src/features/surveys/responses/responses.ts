import type { components } from '../../../api/schema';

/** The figures of a survey as the BFF sends them. */
export type SurveyResponses = components['schemas']['SurveyResponses'];
export type QuestionChart = components['schemas']['QuestionChart'];
export type FreeTextQuestion = components['schemas']['FreeTextQuestion'];
export type SurveyAnswerSet = components['schemas']['SurveyAnswerSet'];

/** Cache key of the figures of one survey: [RESPONSES_KEY, surveyId]. */
export const RESPONSES_KEY: string = 'survey-responses';
