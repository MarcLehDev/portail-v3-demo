import { useState } from 'react';
import type { SheetFrameHandle } from '../../../components/SheetDialog/SheetFrame';
import type { GridStatus } from './gridStatus';

/** What a window of the grid needs to send an action: whether it is under way, the reason of a refusal, and how to send. */
export interface DialogRun {
  pending: boolean;
  refusal: string | null;
  /** Sends the action; the window closes when it was saved, and stays open with the reason when it was refused. */
  run: (_call: () => Promise<GridStatus>) => Promise<void>;
  /** Shows a reason of the window itself (an empty field) without sending anything. */
  refuse: (_reason: string) => void;
}

/** The sending of a window of the grid: disabled while under way, closed once saved, the refusal kept under its title. */
export function useDialogRun(_frame: SheetFrameHandle): DialogRun {
  const [pending, setPending] = useState<boolean>(false);
  const [refusal, setRefusal] = useState<string | null>(null);
  const run = async (_call: () => Promise<GridStatus>): Promise<void> => {
    setPending(true);
    setRefusal(null);
    const status: GridStatus = await _call();
    setPending(false);
    if (status.ok) _frame.close();
    else setRefusal(status.text);
  };
  return { pending, refusal, run, refuse: setRefusal };
}
