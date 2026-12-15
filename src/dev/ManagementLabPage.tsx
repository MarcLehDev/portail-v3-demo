import { useState, type JSX } from 'react';
import { SCENARIOS, VARIANTS } from './gestion/variants';
import type { Scenario } from './gestion/useLabRows';

/**
 * Development-only screen: every management screen to come, drawn by ManagementTable with fake rows, and the limit cases of a
 * fake service (empty, loading, network error, a very long text, an expired session). No network call. Reached at /Dev/Gestion,
 * absent from the production build.
 */
export function ManagementLabPage(): JSX.Element {
  const [variant, setVariant] = useState<number>(0);
  const [scenario, setScenario] = useState<Scenario>('normal');
  const Variant = VARIANTS[variant]?.component;
  return (
    <section>
      <h1 className="sr-only">Essai des écrans de gestion</h1>
      <div className="gestion">
        <p className="note">
          <label>Variante <select aria-label="Variante" value={variant} onChange={(_e): void => { setVariant(Number(_e.target.value)); setScenario('normal'); }}>
            {VARIANTS.map((_v, _i: number) => <option key={_v.label} value={_i}>{_v.label}</option>)}
          </select></label>
        </p>
        <div role="group" aria-label="Cas limite" className="actions">
          {SCENARIOS.map((_s) => <button key={_s.id} type="button" className="btn btn-ghost" aria-pressed={scenario === _s.id} onClick={(): void => setScenario(_s.id)}>{_s.label}</button>)}
          <button type="button" className="btn btn-ghost" onClick={(): void => setScenario('normal')}>Normal</button>
        </div>
      </div>
      {Variant ? <Variant key={variant} scenario={scenario} onScenario={setScenario} /> : null}
    </section>
  );
}
