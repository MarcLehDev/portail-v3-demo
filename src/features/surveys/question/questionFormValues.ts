import type { Survey } from "../survey";   
import type { QuestionValues } from "./questionSchema";

type SurveyQuestion = Survey['pages'][number]['questions'][number];

/** The empty form of a question added at the end of a page. */
export function emptyQuestionValues(_pageId: string): QuestionValues {
  return { text: '', help: '', type: 'free-text', options: ['', ''], pageId: _pageId, required: false, conditions: [] };
}

/** The form of an existing question: one field per option, a missing help as an empty text. */
export function toQuestionValues(_from: SurveyQuestion): QuestionValues {
  return {
    text: _from.text,
    help: _from.help ?? '',
    type: _from.type,
    options: [..._from.options],
    pageId: _from.pageId,
    required: _from.required,
    conditions: _from.conditions.map((_condition): QuestionValues['conditions'][number] => ({
      sourceQuestionId: _condition.sourceQuestionId,
      expectedValue: _condition.expectedValue,
      effect: _condition.effect,
    })),
  };

}
