import type { JSX } from 'react';
import type { DisplayClass } from './useStoredLayout';

export type HiddenWidget = { id: string; title: string };

type Props = {
  displayClass: DisplayClass;
  announce: string;
  hidden: HiddenWidget[];
  onShow: (_id: string) => void;
  onClass: (_displayClass: DisplayClass) => void;
  onReset: () => void;
  onDone: () => void;
};

function ClassChoice({ displayClass, onClass }: Pick<Props, 'displayClass' | 'onClass'>): JSX.Element {
  return (
    <div className="edit-choice" role="group" aria-label="Disposition à régler">
      <span>Disposition :</span>
      <button type="button" aria-pressed={displayClass === 'ordinateur'} onClick={() => onClass('ordinateur')}>Ordinateur</button>
      <button type="button" aria-pressed={displayClass === 'mobile'} onClick={() => onClass('mobile')}>Mobile</button>
    </div>
  );
}

/** Banner of the editing mode: layout to set (computer or phone), hidden widgets to show, reset of this class, done. Announces to screen readers. */
export function EditBanner({ displayClass, announce, hidden, onShow, onClass, onReset, onDone }: Props): JSX.Element {
  return (
    <div className="edit-banner" role="region" aria-label="Personnalisation de l'accueil">
      <strong>Personnalisation</strong>
      <ClassChoice displayClass={displayClass} onClass={onClass} />
      {hidden.length > 0 ? (
        <div className="edit-choice" role="group" aria-label="Widgets masqués">
          <span>Masqués :</span>
          {hidden.map((h) => (
            <button key={h.id} type="button" data-edit-show={h.id} onClick={() => onShow(h.id)}>{`Afficher ${h.title}`}</button>
          ))}
        </div>
      ) : null}
      <button type="button" onClick={onReset}>Rétablir la disposition d’origine</button>
      <button type="button" className="edit-primary" onClick={onDone}>Terminer</button>
      <p className="sr-only" role="status">{announce}</p>
    </div>
  );
}
