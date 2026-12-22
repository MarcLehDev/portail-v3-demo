import { createColumnHelper, rowSortingFeature, tableFeatures } from '@tanstack/react-table';
import type { SurveyListItem } from './surveySort';
import { STATE_LABELS, StateBadge, SurveyActions } from './SurveyCells';

/** The table features the list uses: sorting only (the server sorts, the table only reports the click). */
export const SURVEY_FEATURES = tableFeatures({ rowSortingFeature });

/** « 2026-10-14 » (a Paris day) written « 14/10/2026 »; no time zone involved, so no shift. */
export function formatDay(_day: string): string {
  const [year, month, day] = _day.split('-');
  return `${day ?? ''}/${month ?? ''}/${year ?? ''}`;
}

const helper = createColumnHelper<typeof SURVEY_FEATURES, SurveyListItem>();

/** Columns of the list; their ids are the values of the contract's `sort` query, so a header click names the server sort. */
export const SURVEY_COLUMNS = helper.columns([
    helper.accessor((_s: SurveyListItem) => STATE_LABELS[_s.state], {
    id: 'state', header: 'État', cell: (_c) => <StateBadge state={_c.row.original.state} />,
  }),
  helper.accessor((_s: SurveyListItem) => _s.title, { id: 'title', header: 'Titre' }),
  helper.accessor((_s: SurveyListItem) => formatDay(_s.startDate), { id: 'start', header: 'Début' }),
  helper.accessor((_s: SurveyListItem) => formatDay(_s.endDate), { id: 'end', header: 'Fin' }),  
    helper.display({ id: 'actions', header: 'Actions', cell: (_c) => <SurveyActions survey={_c.row.original} /> }),
]);
