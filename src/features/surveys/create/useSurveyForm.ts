import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type FieldPath, type UseFormReturn } from 'react-hook-form';
import { SurveyRefusedError } from '../survey';
import { surveyHeaderSchema, type SurveyHeaderValues } from './surveyHeaderSchema';
import { defaultSurveyDates } from './surveyDates';
import { useCreateSurvey } from './useCreateSurvey';

const EMPTY: SurveyHeaderValues = { title: '', description: '', startDate: '', endDate: '', active: true, showGdpr: false };

export function useSurveyForm(_onCreated : (_surveyId : string) => void) : {
    form : UseFormReturn<SurveyHeaderValues>;
    submit:() => Promise<void>;
    refusal : string | null;
} {
    const form : UseFormReturn<SurveyHeaderValues> = useForm<SurveyHeaderValues>({resolver : zodResolver(surveyHeaderSchema), 
                                                                                defaultValues : { ...EMPTY, ...defaultSurveyDates(new Date()) }});
    const create = useCreateSurvey();
    const submit : () => Promise<void> = form.handleSubmit( async (_values : SurveyHeaderValues) : Promise<void> => {
    try {
        const survey = await create.mutateAsync(_values);
        _onCreated(survey.id);
    } catch (_error : unknown){
        if (_error instanceof SurveyRefusedError) placeFieldsErrors(form, _error.fieldErrors)

    }
    });
    return {form, submit, refusal : create.error?.message ?? null} ; 
}
const FIELDS: string[] = Object.keys(EMPTY);
/** Puts the first message of each field the server named under that field; keys the form does not hold (a question's) are left out. */
function placeFieldsErrors(_form:UseFormReturn<SurveyHeaderValues>, _fieldsErrors : Record<string, string[]>) : void {
    for(const [field, messages] of Object.entries(_fieldsErrors)) {
        const message : string | undefined = messages[0]
        if (message && FIELDS.includes(field)) _form.setError(field as FieldPath<SurveyHeaderValues>, {message});
    }
}