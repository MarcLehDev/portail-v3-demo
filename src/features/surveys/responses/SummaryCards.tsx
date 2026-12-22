import type { JSX } from 'react';
import { formatPercent, formatScore, formatShortMoment } from './responseFormat';
import type { SurveyResponses } from './responses';

interface StatProps {
  value: string;
  label: string;
  accent?: boolean;
}

function Stat({ value, label, accent = false }: StatProps): JSX.Element {
  return (
    <div className={accent ? 'stat stat-accent' : 'stat'}>
      <div className="stat-valeur">{value}</div>
      <div className="stat-libelle">{label}</div>
    </div>
  );
}

/** The five indicators of a survey: responses received, completion rate, scale average, last response, number of questions. */
export function SummaryCards({ summary }: { summary: SurveyResponses['summary'] }): JSX.Element {
  const last: string = summary.lastResponseAt ? formatShortMoment(summary.lastResponseAt) : '—';
  return (
    <section aria-label="Statistiques" className="stats">
      <Stat accent value={String(summary.totalResponses)} label={`réponses reçues : ${summary.completedResponses} complétées, ${summary.inProgressResponses} en cours`} />
      <Stat value={formatPercent(summary.completionRate)} label="réponses complétées (dernière page validée)" />
      <Stat value={formatScore(summary.scaleAverage)} label="moyenne des questions « échelle »" />
      <Stat value={last} label="dernière réponse" />
      <Stat value={String(summary.questionCount)} label={`questions (${summary.chartCount} graphiques, ${summary.freeTextCount} libres)`} />
    </section>
  );
}
