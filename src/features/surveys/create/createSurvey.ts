import { api } from '../../../api/client';
import { CSRF_HEADER } from '../../../api/antiforgery';
import { SurveyRefusedError, type Survey } from '../survey';
import type { SurveyHeaderValues } from './surveyHeaderSchema';

const REFUSED : string = "Le sondage n'a pas été créé.";

/** Creates a survey (it starts with one empty page). A refusal throws a SurveyRefusedError; the typed fields are kept by the form. */
export async function createSurvey(_values: SurveyHeaderValues) : Promise<Survey> {
    const result = await api.POST('/api/v1/surveys', {
        params : {header : CSRF_HEADER }, 
        body : { ..._values, description : _values.description === '' ? null : _values.description}, 
        });
    if (result.response.ok && result.data) return result.data ; 
    throw new SurveyRefusedError(result.error?.title ?? REFUSED, result.error?.errors ?? {});
}

