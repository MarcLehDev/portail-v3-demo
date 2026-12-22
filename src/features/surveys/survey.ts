import type { components } from '../../api/schema';

/** Cache key of the list of surveys: [SURVEYS_KEY, sort]. */
export const SURVEYS_KEY: string = 'surveys';
/** Cache key of one survey as the grid shows it: [SURVEY_KEY, surveyId]. */
export const SURVEY_KEY: string = 'survey';

/** A survey as the grid shows it (what the BFF returns after a write) */
export type Survey = components['schemas']['Survey'] ;

/** A refused write (a creation, a question): the sentence for the user and, when the BFF named the fields, their messages. Nothing was written. */
export class SurveyRefusedError extends Error {
    readonly fieldErrors : Record<string, string[]>;

    constructor(_message : string, _fieldErrors: Record<string, string[]>) {
        super(_message); 
        this.fieldErrors = _fieldErrors;
    }
}

/**
 * A write the survey service failed halfway (502): a part of it may have been applied.
 * Carries the survey read again (null when it could not be) so the grid shows the real state.
 */
export class SurveyUpstreamError extends SurveyRefusedError {
    readonly survey : Survey | null;
    readonly stateMayHaveChanged : boolean;

    constructor(_message : string, _survey : Survey | null, _stateMayHaveChanged : boolean) {
        super(_message, {});
        this.survey = _survey;
        this.stateMayHaveChanged = _stateMayHaveChanged;
    }
}