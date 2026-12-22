import type { JSX } from 'react';
import { PieChartView } from './PieChartView';
import { formatPercent, formatScore } from './responseFormat';
import type { QuestionChart } from './responses';

const TYPE_LABELS: Record<QuestionChart['type'], string> = { 'free-text': 'texte libre', scale: 'échelle 1 à 5', 'closed-choice': 'choix fermé' };

function Legend({ options }: { options: QuestionChart['options'] }): JSX.Element {
  return (
    <ul className="legende">
      {options.map((_option, _index) => (
        <li key={_index}>
          <svg className={`legende-pastille ${_option.tint}`} viewBox="0 0 12 12" aria-hidden="true"><rect width="12" height="12" rx="2" /></svg>
          <span>{_option.label}</span>
          <span className="legende-n">{_option.count}</span>
          <span className="legende-p">{formatPercent(_option.percent)}</span>
        </li>
      ))}
    </ul>
  );
}

/** One question with its pie, its legend (count and percent per option) and, for a scale, its average. */
export function QuestionChartCard({ chart }: { chart: QuestionChart }): JSX.Element {
  const running: string = chart.inProgressCount > 0 ? ` (dont ${chart.inProgressCount} en cours)` : '';
  return (
    <article className="carte-question">
      <h3>{chart.text}</h3>
      <span className="etiquette-type">{TYPE_LABELS[chart.type]} · {chart.responseCount} rép.{running}</span>
      <PieChartView chart={chart} />
      <Legend options={chart.options} />
      {chart.average !== null && chart.average !== undefined ? <p className="moyenne">Moyenne : <strong>{formatScore(chart.average)}</strong></p> : null}
    </article>
  );
}
