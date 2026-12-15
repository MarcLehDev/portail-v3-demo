import { useEffect, useRef, type JSX, type RefObject } from 'react';
import { Icon } from '../components/Icon';
import type { SummarySlot } from './summaries';

/** Attribute that marks the buttons opening a summary: a click on one of them is not a click outside. */
export const OPENER_ATTRIBUTE: string = 'data-summary-opener';

/** Calls `_onClose` on Escape and on a click outside of `_box` and of the openers of a summary. */
function useDismiss(_box: RefObject<HTMLElement | null>, _onClose: (_restoreFocus: boolean) => void): void {
  useEffect(() => {
    const onKey = (_event: KeyboardEvent): void => {
      if (_event.key === 'Escape') _onClose(true);
    };
    const onClick = (_event: MouseEvent): void => {
      const target: Element | null = _event.target instanceof Element ? _event.target : null;
      if (!target || _box.current?.contains(target) || target.closest(`[${OPENER_ATTRIBUTE}]`)) return;
      _onClose(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
    };
  }, [_box, _onClose]);
}

interface TemporarySummaryProps {
  slot: SummarySlot;
  /** `restoreFocus` is true when the user closed it from the keyboard or its button: the focus then goes back to the rail. */
  onClose: (_restoreFocus: boolean) => void;
}

/** A summary opened from the rail: closes by its button, Escape or a click outside. Its close button takes the focus. */
export function TemporarySummary({ slot, onClose }: TemporarySummaryProps): JSX.Element {
  const box = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  useDismiss(box, onClose);
  useEffect(() => closeButton.current?.focus(), [slot.id]);
  return (
    <dialog className="resume-temporaire" open ref={box} aria-labelledby="resume-temporaire-titre">
      <div className="resume-temporaire-entete">
        <h2 id="resume-temporaire-titre">{slot.title}</h2>
        <button type="button" ref={closeButton} aria-label="Fermer le résumé" onClick={() => onClose(true)}>
          <Icon name="x" />
        </button>
      </div>
      {slot.content}
    </dialog>
  );
}
