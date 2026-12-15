import type { JSX } from 'react';
import { SUMMARIES, type SummarySlot } from './summaries';

/** The summaries in full, under the title « À suivre »: in the right panel on a computer, under the menu on a phone. */
export function SummaryList(): JSX.Element {
  return (
    <section className="resume-lateral" aria-labelledby="titre-a-suivre">
      <h2 id="titre-a-suivre">À suivre</h2>
      {SUMMARIES.map((_slot: SummarySlot) => (
        <section key={_slot.id} aria-labelledby={`resume-${_slot.id}`}>
          <h3 id={`resume-${_slot.id}`}>{_slot.title}</h3>
          {_slot.content}
        </section>
      ))}
    </section>
  );
}
