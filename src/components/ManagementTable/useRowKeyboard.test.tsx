import { fireEvent, render, screen } from '@testing-library/react';
import type { JSX } from 'react';
import { useRowKeyboard } from './useRowKeyboard';

const ORDER: string[] = ['A', 'B', 'C'];

function Harness({ id, move }: { id: string; move: (_next: string[], _id: string) => void }): JSX.Element {
  const keyboard = useRowKeyboard(ORDER, move);
  return <button type="button" onKeyDown={(_e): void => keyboard.onKeyDown(_e, id)}>poignée</button>;
}

function press(_id: string, _key: string, _alt: boolean = true): { move: ReturnType<typeof vi.fn>; prevented: boolean } {
  const move = vi.fn();
  render(<Harness id={_id} move={move} />);
  const notPrevented: boolean = fireEvent.keyDown(screen.getByRole('button'), { key: _key, altKey: _alt });
  return { move, prevented: !notPrevented };
}

describe('useRowKeyboard', () => {
  it('moves the row up one place on Alt + ArrowUp', () => {
    expect(press('B', 'ArrowUp').move).toHaveBeenCalledWith(['B', 'A', 'C'], 'B');
  });

  it('moves the row down one place on Alt + ArrowDown', () => {
    expect(press('B', 'ArrowDown').move).toHaveBeenCalledWith(['A', 'C', 'B'], 'B');
  });

  it('moves by one place only', () => {
    expect(press('A', 'ArrowDown').move).toHaveBeenCalledWith(['B', 'A', 'C'], 'A');
  });

  it('stops at the borders: nothing moves above the first row or below the last', () => {
    expect(press('A', 'ArrowUp').move).not.toHaveBeenCalled();
  });

  it('stops at the bottom border too', () => {
    expect(press('C', 'ArrowDown').move).not.toHaveBeenCalled();
  });

  it('keeps the arrows alone for the browser: without Alt nothing moves, and the key is not taken', () => {
    const { move, prevented } = press('B', 'ArrowUp', false);
    expect(move).not.toHaveBeenCalled();
    expect(prevented).toBe(false);
  });

  it('takes the key it handled, so that the page does not scroll', () => {
    expect(press('B', 'ArrowDown').prevented).toBe(true);
  });

  it('ignores the other keys with Alt', () => {
    const { move, prevented } = press('B', 'Enter');
    expect(move).not.toHaveBeenCalled();
    expect(prevented).toBe(false);
  });
});
