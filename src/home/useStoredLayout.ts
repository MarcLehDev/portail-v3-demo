import { useCallback, useState } from 'react';

/**Forme écrite du localStorage : les clés francaises du portail actuel, pour relire les dispositions existantes */
type RawLayout = {ordre : string[], colonnes: Record<string, number>; masquees?:string[]};

const isStringArray = (value:unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === 'string');

/** Classe d'affichage : une disposition est enregistrée pour chacune. */
export type DisplayClass = 'ordinateur' | 'mobile';

/** Disposition de l'accueil : ordre des tuiles, colonnes par tuile, tuiles masquées. */
export type StoredLayout = {
  order: string[];
  columns: Record<string, number>;
  hidden: string[];
};

/** Clé de stockage identique au portail actuel : une par classe d'affichage. */
export const storageKey = (displayClass: DisplayClass): string => `portail.accueil.disposition.${displayClass}`;

type State = { displayClass: DisplayClass; layout: StoredLayout | null };

// Rend [disposition, enregistrer, rétablir]. Contrat : lecture au montage, `null` si absente/illisible/mal formée (jamais d'exception),
// écriture à chaque changement, un stockage plein ou refusé n'empêche pas de personnaliser la session.
export function useStoredLayout(_displayClass: DisplayClass): [StoredLayout | null, (_next: StoredLayout) => void, () => void] {
  const [state, setState] = useState<State>(() => ({displayClass: _displayClass, layout: readLayout(_displayClass)}));
  if (state.displayClass !== _displayClass) {
    setState({displayClass: _displayClass, layout: readLayout(_displayClass)});
  }
  const save = useCallback(
      (next: StoredLayout) => {
        writeLayout(_displayClass, next);
        setState({displayClass: _displayClass, layout: next});
      },
      [_displayClass],
  );
  const reset = useCallback((): void => {
    clearLayout(_displayClass);
    setState({ displayClass: _displayClass, layout: null });
  }, [_displayClass]);
  return [state.layout, save, reset];
}

function readLayout(displayClass: DisplayClass): StoredLayout | null {
  try {
      const raw : unknown = JSON.parse(localStorage.getItem(storageKey(displayClass)) ?? 'null');
      if (!isRawLayout(raw)) return null;
      return {order: raw.ordre, columns: raw.colonnes, hidden: raw.masquees ?? []};
  } catch  {
    return null;
  }
}
/** Vérifie si une valeur est un layout brut valide. */
function isRawLayout(value: unknown): value is RawLayout {
  if (typeof value !== 'object' || value === null) return false;
  const {ordre, colonnes, masquees} = value as Partial<RawLayout>; //Explication de la syntaxe : on sait que value est un objet, mais on ne sait pas encore si c'est un RawLayout. On extrait les propriétés attendues en tant que Partial<RawLayout> pour vérifier leur type.
  const columnsOK = typeof colonnes === 'object' && colonnes !== null && !Array.isArray(colonnes);
  return isStringArray(ordre) && columnsOK && (masquees === undefined || isStringArray(masquees));
}

function writeLayout(displayClass: DisplayClass, layout: StoredLayout): void {
  try {
    const raw: RawLayout = {ordre: layout.order, colonnes: layout.columns, masquees: layout.hidden};
    localStorage.setItem(storageKey(displayClass), JSON.stringify(raw));
  } catch {
    // On ignore les erreurs d'écriture (stockage plein ou refusé) : la disposition est quand même appliquée à la session.
  }
}

/** Erases the stored layout of this class only (back to the order of the server); a refusing storage has nothing to erase. */
function clearLayout(displayClass: DisplayClass): void {
  try {
    localStorage.removeItem(storageKey(displayClass));
  } catch {
    // Rien à effacer : le stockage est indisponible.
  }
}
