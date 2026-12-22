import type { components, operations } from '../../../api/schema';

/** A survey of the list, as the API describes it. */
export type SurveyListItem = components['schemas']['SurveyListItem'];

/** The column the server sorts by (the contract's `sort` query), and its direction (the `direction` query). */
export type SurveySortKey = NonNullable<NonNullable<operations['listSurveys']['parameters']['query']>['sort']>;
export type SurveyDirection = NonNullable<NonNullable<operations['listSurveys']['parameters']['query']>['direction']>;

/** The sort the front sends; the server does the sorting, the front only chooses. */
export interface SurveySort {
  sort: SurveySortKey;
  direction: SurveyDirection;
}

/** The server's own default: end date, newest first. */
export const DEFAULT_SURVEY_SORT: SurveySort = { sort: 'end', direction: 'desc' };
