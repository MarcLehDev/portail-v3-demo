import { useId, useState, type JSX } from 'react';

interface CreatedResultProps {
  /** Name of the field that holds the value (« Jeton »). */
  label: string;
  value: string;
  onClose: () => void;
}

const COPIED: string = 'Copié.';
const NOT_COPIED: string = 'La copie a échoué. Sélectionnez la valeur et copiez-la à la main.';

/**
 * A value the user can read only once, right after its creation (an agent token): a read-only field, « Copier », and « Fermer ».
 * The dialog that holds it destroys it on closing, so nothing of it stays in the page.
 */
export function CreatedResult({ label, value, onClose }: CreatedResultProps): JSX.Element {
  const id: string = useId();
  const [feedback, setFeedback] = useState<string | null>(null);
  const copy = (): void => {
    navigator.clipboard.writeText(value).then((): void => setFeedback(COPIED), (): void => setFeedback(NOT_COPIED));
  };
  return (
    <div className="fiche-resultat">
      <div className="champ">
        <label htmlFor={id}>{label}</label>
        <input id={id} readOnly value={value} className="mono-champ champ-pleine" onFocus={(_e): void => _e.currentTarget.select()} />
        <small>Affiché une seule fois : copiez cette valeur avant de fermer.</small>
      </div>
      <div className="fiche-pied">
        {feedback ? <span role="status" className="note">{feedback}</span> : null}
        <button type="button" className="btn btn-ghost" onClick={copy}>Copier</button>
        <button type="button" className="btn" onClick={onClose}>Fermer</button>
      </div>
    </div>
  );
}
