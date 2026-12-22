import type { JSX, ReactNode, SyntheticEvent } from 'react';
import { SheetFrame, SheetFrameBody, SheetFrameFooter, useSheetFrame } from '../../../components/SheetDialog/SheetFrame';
import type { GridStatus } from './gridStatus';
import { useDialogRun, type DialogRun } from './useDialogRun';

interface ConfirmDialogProps {
  title: string;
  /** The consequence to read before confirming. */
  children: ReactNode;
  confirmLabel: string;
  onConfirm: () => Promise<GridStatus>;
  onClose: () => void;
}

/** A confirmation before something that cannot be undone: the consequence, « Annuler », and the word of the action. A refusal stays in the window. */
export function ConfirmDialog({ title, children, confirmLabel, onConfirm, onClose }: ConfirmDialogProps): JSX.Element {
  const frame = useSheetFrame();
  const sending: DialogRun = useDialogRun(frame);
  const onSubmit = (_event: SyntheticEvent): void => {
    _event.preventDefault();
    void sending.run(onConfirm);
  };
  return (
    <div className="gestion">
      <SheetFrame {...frame} title={title} onClose={onClose} onSubmit={onSubmit}>
        <SheetFrameBody refusal={sending.refusal}><p>{children}</p></SheetFrameBody>
        <SheetFrameFooter submitLabel={confirmLabel} pending={sending.pending} onCancel={frame.close} danger />
      </SheetFrame>
    </div>
  );
}
