import { z } from 'zod'; // Library for the schema

const TEXT_MAX_LENGTH : number = 500;

/** The three kinds of question the survey service knows. */
export const QUESTION_TYPES = ['free-text', 'scale','closed-choice'] as const;

/** The options that count: filled fields, trimmed. A blank field is a row not filled in, not an option. */
export function cleanOptions(_options: string[]): string[] {
  return _options.map((_option: string): string => _option.trim()).filter((_option: string): boolean => _option !== '');
}

const conditionSchema = z.object({
    sourceQuestionId : z.string().min(1, 'Choisissez la question source.'),
    expectedValue : z.string().min(1, 'Choisissez la réponse attendue.'),
    effect : z.enum(['visibility', 'requirement']),
});

/**
 * Validation of the question form, before anything leaves the browser (the BFF valides again).
 * The field names are the server's, so a refusal lands under the right field.
 */
export const questionSchema = z
    .object({
        text : z.string().trim().min(1, 'Saisissez le libellé.').max(TEXT_MAX_LENGTH, `Le libellé ne dépasse pas ${TEXT_MAX_LENGTH} caractères.`),
        help : z.string(), 
        type : z.enum(QUESTION_TYPES), 
        options : z.array(z.string()),
        pageId : z.string().min(1, 'Choisissez une page.'),
        required : z.boolean(), 
        conditions : z.array(conditionSchema),
    })
    .superRefine((_values, _ctx):void => {
        if (_values.type === 'closed-choice') {
            const choices = cleanOptions(_values.options);
            if (choices.length < 2) _ctx.addIssue({code: 'custom', path: ['options'], message: 'Saisissez au moins deux options.'});
            else if (anyDuplicateValues(choices)) _ctx.addIssue({code: 'custom', path: ['options'], message: 'Les options doivent être distinctes.'});
        }
    });

function anyDuplicateValues(_values : string[]) : boolean {
    const seen = new Set<string>();    
    for (const value of _values) {
        const key:string = value.trim().toLocaleLowerCase();
        if (seen.has(key)) return true;
        seen.add(key);
    }
    return false;
}

/** What the form holds once validated. */
export type QuestionValues = z.infer<typeof questionSchema>;