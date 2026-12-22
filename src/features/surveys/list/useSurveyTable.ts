import { SortingState, useTable, type ReactTable } from '@tanstack/react-table';
import { SURVEY_COLUMNS, SURVEY_FEATURES } from './surveyColumns';
import { DEFAULT_SURVEY_SORT, SurveySortKey, type SurveyListItem, type SurveySort } from './surveySort';


type SortingUpdater = SortingState | ((_old:SortingState) => SortingState);
/**
 * The table of the list. The server sorts: the table shows the rows as received and only reports which header was clicked.
 * `_sort` is the sort currently applied; `_onSortChange` receives the one the user just chose.
 */
export function useSurveyTable(
  _rows: SurveyListItem[],
  _sort: SurveySort,
  _onSortChange: (_next: SurveySort) => void,
): ReactTable<typeof SURVEY_FEATURES, SurveyListItem> {  
  return useTable({ features: SURVEY_FEATURES, 
                  columns: SURVEY_COLUMNS, 
                  data: _rows, 
                  getRowId: (_s: SurveyListItem): string => _s.id , 
                  manualSorting : true, 
                  enableSortingRemoval : false,
                  state : { sorting : toSorting(_sort)}, 
                  onSortingChange : (_updater : SortingUpdater): void =>
                    _onSortChange(toSurveySort(typeof _updater === 'function' ? _updater(toSorting(_sort)) : _updater)),
                }); 
}

/**Le tri appliqué par le serveur, écrit comme l'état de tri de la table (id = colonne, desc = sens). */
function toSorting(_sort:SurveySort) : SortingState {
  return [{id:_sort.sort, desc : _sort.direction === 'desc'}];
}
/** Le tri choisi par le clic, écrit comme la requête du contrat ; sans tri, celui par défaut du serveur.  */
function toSurveySort(_sorting : SortingState):SurveySort {
  const first = _sorting[0]  ;
  if (!first) return DEFAULT_SURVEY_SORT;
  return { sort:first.id as SurveySortKey, direction : first.desc?'desc' : 'asc'};
}
