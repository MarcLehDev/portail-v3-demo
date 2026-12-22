import { z } from 'zod';

const TITLE_MAX_LENGTH: number = 200;

/**
 * Validation of the survey header form, before anything leaves the browser (the BFF validates again).
 * Messages are shown under the field, in French.
 */
export const surveyHeaderSchema = z.object({
  title: z.string().trim().min(1, 'Saisissez un titre.').max(TITLE_MAX_LENGTH, `Le titre ne dépasse pas ${TITLE_MAX_LENGTH} caractères.`),
  description: z.string(),
  startDate: z.string().min(1, "Choisissez la date de début."),
  endDate: z.string().min(1, "Choisissez la date de fin."),
  active: z.boolean(),
  showGdpr: z.boolean(),
  }).refine((_values) => !_values.startDate || !_values.endDate || 
              _values.endDate >= _values.startDate, { 
                    path : ['endDate'], message : 'La fin ne peut pas précéder le début.' 
                  });

/** What the form holds once validated. */
export type SurveyHeaderValues = z.infer<typeof surveyHeaderSchema>;
