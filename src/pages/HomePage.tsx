import type { JSX, ReactNode } from 'react';
import { useHomeWidgets } from '../api/home';
import { formatDateLabel } from '../home/dateLabel';
import { HomeGrid } from '../home/HomeGrid';
import { currentWidgetResolver } from '../home/widgetResolver';

/** Title row of the home screen: the title, the date of the day, and the action the grid hands over (« Personnaliser »). */
function TitleRow(_action: ReactNode): JSX.Element {
  return (
    <div className="entete-page">
      <h1>Tableau de bord</h1>
      <div className="entete-droite">
        <p>{formatDateLabel(new Date())}</p>
        {_action}
      </div>
    </div>
  );
}

/** Home screen: the title at once, then the customisable grid of the widgets the server lists; a refusal offers « Réessayer ». */
export function HomePage(): JSX.Element {
  const widgets = useHomeWidgets();
  return (
    <>
      {widgets.data ? null : TitleRow(null)}
      {widgets.isPending ? <p role="status">Chargement du tableau de bord…</p> : null}
      {widgets.isError ? (
        <div role="alert">
          <p>{widgets.error.message}</p>
          <button type="button" onClick={() => void widgets.refetch()}>Réessayer</button>
        </div>
      ) : null}
      {widgets.data ? <HomeGrid widgets={widgets.data} resolve={currentWidgetResolver()} header={TitleRow} /> : null}
    </>
  );
}
