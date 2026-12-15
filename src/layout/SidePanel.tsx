import { useRef, useState, type JSX, type RefObject } from 'react';
import { Icon } from '../components/Icon';
import { Meldev, MeldevRail } from './Meldev';
import { readPanelReduced, writePanelReduced } from './panelPreference';
import { SUMMARIES, type SummarySlot } from './summaries';
import { SummaryList } from './SummaryList';
import { OPENER_ATTRIBUTE, TemporarySummary } from './TemporarySummary';

/**
 * Right panel « À suivre »: the summaries in full, or a rail of buttons that open one summary at a time.
 * Only its width is remembered; which summary is open never is.
 */
export function SidePanel(): JSX.Element {
  const [reduced, setReduced] = useState<boolean>(readPanelReduced);
  const [openId, setOpenId] = useState<string | null>(null);
  const openers = useRef<Record<string, HTMLButtonElement | null>>({});
  const opened: SummarySlot | undefined = SUMMARIES.find((_slot) => _slot.id === openId);
  const toggle = (): void => {
    writePanelReduced(!reduced);
    setReduced(!reduced);
  };
  const close = (_restoreFocus: boolean): void => {
    if (_restoreFocus && openId) openers.current[openId]?.focus();
    setOpenId(null);
  };
  return (
    <aside className="panneau-lateral" aria-label="À suivre">
      <button className="panneau-largeur" type="button" aria-expanded={!reduced} aria-label={`${reduced ? 'Restaurer' : 'Réduire'} le panneau droit`} onClick={toggle}>
        {reduced ? 'Restaurer' : 'Réduire'}
      </button>
      {reduced ? <Rail openers={openers} onOpen={setOpenId} /> : <SummaryList />}
      {reduced ? <MeldevRail /> : <Meldev />}
      {opened && <TemporarySummary slot={opened} onClose={close} />}
    </aside>
  );
}

interface RailProps {
  openers: RefObject<Record<string, HTMLButtonElement | null>>;
  onOpen: (_id: string) => void;
}

function Rail({ openers, onOpen }: RailProps): JSX.Element {
  return (
    <div className="panneau-rail" role="group" aria-label="Accès aux résumés">
      {SUMMARIES.map((_slot: SummarySlot) => (
        <button
          key={_slot.id}
          type="button"
          ref={(_node) => {
            openers.current[_slot.id] = _node;
          }}
          {...{ [OPENER_ATTRIBUTE]: '' }}
          aria-haspopup="dialog"
          aria-label={_slot.railLabel}
          title={_slot.title}
          onClick={() => onOpen(_slot.id)}
        >
          <Icon name={_slot.icon} />
        </button>
      ))}
    </div>
  );
}
