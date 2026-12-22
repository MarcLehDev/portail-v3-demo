import {api} from '../../../api/client';
import {CSRF_HEADER} from '../../../api/antiforgery';
import type { components } from '../../../api/schema';
import { SurveyRefusedError, type Survey } from '../survey';
import { cleanOptions, type QuestionValues } from './questionSchema';

const REFUSED : string = "La question n'a pas été enregistrée.";

/** What a save needs: the survey, the question being edited (null to add one) and what the form holds. */
export interface SaveQuestionRequest {
  surveyId: string;
  questionId: string | null;
  values: QuestionValues;
}
type SurveyQuestionInput = components['schemas']['SurveyQuestionInput'];

/**
 * Adds a question at the end of its page, or saves the edited one. Resolves with the survey read again.
 * A refusal throws a SurveyRefusedError carrying the field messages; the form keeps its input.
 */
export async function saveQuestion(_request: SaveQuestionRequest): Promise<Survey> {
    const question : SurveyQuestionInput = toQuestionInput(_request.values);
    const path = {surveyId:_request.surveyId};
    const result = _request.questionId === null
            ? await api.POST('/api/v1/surveys/{surveyId}/questions', {
                params: { path, header: CSRF_HEADER },
                body: { pageId: _request.values.pageId, question },
            })
            : await api.PUT('/api/v1/surveys/{surveyId}/questions/{questionId}', {
                params: { path: { ...path, questionId: _request.questionId }, header: CSRF_HEADER },
                body: question,
            });
    if (result.response.ok && result.data) return result.data;
    throw new SurveyRefusedError(result.error?.title ?? REFUSED, result.error?.errors ?? {});
}

function toQuestionInput(_from:QuestionValues) : SurveyQuestionInput {
    return {
        text : _from.text, 
        help : _from.help === ''?null:_from.help,
        type : _from.type, 
        options : _from.type === 'closed-choice' ? cleanOptions(_from.options) : [],
        required : _from.required,
        conditions : _from.conditions,
    };
}
