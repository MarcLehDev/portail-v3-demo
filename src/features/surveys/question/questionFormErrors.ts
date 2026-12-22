import type { FieldErrors, FieldPath } from "react-hook-form";
import  { questionSchema, type QuestionValues } from "./questionSchema";

/** A message of the server, placed on the field of the form that shows it */
export interface PlacedError {
    field : FieldPath<QuestionValues>;
    message: string | undefined;
}

const KNOWN_FIELDS: string[] = Object.keys(questionSchema.shape);

/**
 * Turns the field errors of a 422 (keys like "text", "options", "conditions[1]") into messages placed on
 * the form's fields ("conditions.1" for react-hook-form). The first message of each field is kept; a key the
 * form does not hold, and a field without message, are left out.
 */
export function placeQuestionErrors(_fieldErrors: Record<string, string[]>): PlacedError[] {
  const placed: PlacedError[] = [];
  for (const [key, messages] of Object.entries(_fieldErrors)) {
    const field: string = key.replace(/\[(\d+)\]/g, '.$1');
    const message: string | undefined = messages[0];
    if (message && KNOWN_FIELDS.includes(field.split('.')[0] ?? '')) {
      placed.push({ field: field as FieldPath<QuestionValues>, message });
    }
  }
  return placed;
}

/**
 * The message to show under the list of dependencies: the one of the list itself, or the first of its rows
 * (the schema names the field of a row, the server names the row).
 */
export function firstConditionError(_errors: FieldErrors<QuestionValues>['conditions']): string | undefined {
  if (!_errors) return undefined;
  if (_errors.message) return _errors.message;
  for (const row of Array.isArray(_errors) ? _errors : []) {
    const message: string | undefined = row?.message ?? row?.sourceQuestionId?.message ?? row?.expectedValue?.message;
    if (message) return message;
  }
  return undefined;
}