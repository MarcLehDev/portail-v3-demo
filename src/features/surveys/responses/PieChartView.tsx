import type { JSX } from 'react';
import type { QuestionChart } from './responses';

const CENTRE: number = 90;
const RADIUS: number = 86;

function Slice({ slice, option }: { slice: QuestionChart['slices'][number]; option: QuestionChart['options'][number] }): JSX.Element {
  const title: JSX.Element = <title>{`${option.label} : ${option.count}`}</title>;
  if (slice.isFullCircle) return <circle cx={CENTRE} cy={CENTRE} r={RADIUS} className={`tranche-pleine ${option.tint}`}>{title}</circle>;
  return <path d={slice.pathData} className={`tranche ${option.tint}`}>{title}</path>;
}

/** The pie of one question: the slices come drawn by the server (viewBox 180), the tints are classes, nothing is styled inline. */
export function PieChartView({ chart }: { chart: QuestionChart }): JSX.Element {
  return (
    <svg className="camembert" viewBox="0 0 180 180" role="img" aria-label={`Répartition des réponses : ${chart.text}`}>
      {chart.slices.length === 0 ? <circle cx={CENTRE} cy={CENTRE} r={RADIUS} className="camembert-vide"><title>Aucune réponse</title></circle> : null}
      {chart.slices.map((_slice) => {
        const option = chart.options[_slice.optionIndex];
        return option ? <Slice key={_slice.optionIndex} slice={_slice} option={option} /> : null;
      })}
    </svg>
  );
}
