import type { JSX } from 'react';
import { useCharte, type Charte, type CharteColor, type CharteIcon } from '../api/charte';
import { TrustedHtml } from '../components/TrustedHtml';

/** The graphic charter, read-only: version, colour tokens, icons and rules; a refusal offers « Réessayer ». */
export function ChartePage(): JSX.Element {
  const charte = useCharte();
  return (
    <>
      <h1>Charte graphique</h1>
      {charte.isPending ? <p role="status">Chargement de la charte…</p> : null}
      {charte.isError ? (
        <div role="alert">
          <p>{charte.error.message}</p>
          <button type="button" onClick={() => void charte.refetch()}>Réessayer</button>
        </div>
      ) : null}
      {charte.data ? <CharteContent charte={charte.data} /> : null}
    </>
  );
}

function CharteContent({ charte }: { charte: Charte }): JSX.Element {
  return (
    <>
      <p className="charte-version">Version <strong>{charte.version}</strong> · lecture seule, copie synchronisée depuis le design system.</p>
      <section className="tile charte-bloc" aria-labelledby="charte-couleurs">
        <h2 id="charte-couleurs">Couleurs et tokens</h2>
        <ul className="charte-couleurs">{charte.colors.map((c: CharteColor) => <ColorItem key={c.name} color={c} />)}</ul>
      </section>
      <section className="tile charte-bloc" aria-labelledby="charte-icones">
        <h2 id="charte-icones">Icônes</h2>
        <ul className="charte-icones">{charte.icons.map((i: CharteIcon) => <IconItem key={i.name} icon={i} />)}</ul>
      </section>
      <section className="tile charte-bloc charte-regles" aria-label="Règles de la charte"><TrustedHtml html={charte.rulesHtml} /></section>
    </>
  );
}

function ColorItem({ color }: { color: CharteColor }): JSX.Element {
  return (
    <li>
      <svg className="charte-pastille" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <rect x="0.5" y="0.5" width="23" height="23" rx="4" fill={color.value} />
      </svg>
      <code>{color.name}</code><span>{color.value}</span>
    </li>
  );
}

function IconItem({ icon }: { icon: CharteIcon }): JSX.Element {
  return (
    <li>
      <TrustedHtml as="span" className="charte-icone" html={icon.svg} decorative />
      <span>{icon.name}</span>
    </li>
  );
}
