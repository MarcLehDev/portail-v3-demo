import { createEvent, fireEvent, render } from '@testing-library/react';
import type { JSX } from 'react';
import { useRowDrag } from './useRowDrag';

const RECT: DOMRect = { left: 0, top: 0, width: 100, height: 40, right: 100, bottom: 40, x: 0, y: 0, toJSON: () => ({}) };
const ORDER: string[] = ['A', 'B', 'C'];

function Harness({ move }: { move: (_next: string[], _id: string) => void }): JSX.Element {
  const drag = useRowDrag(ORDER, move);
  return (
    <div>
      {ORDER.map((_id: string) => (
        <div key={_id} data-row={_id} {...drag.rowProps(_id)}><button type="button" data-handle={_id} {...drag.handleProps(_id)} /></div>
      ))}
      <output>{drag.mark ? `${drag.mark.target}:${drag.mark.after ? 'after' : 'before'}` : ''}</output>
    </div>
  );
}

function row(_id: string): HTMLElement {
  const element: HTMLElement = document.querySelector(`[data-row="${_id}"]`) as HTMLElement;
  element.getBoundingClientRect = (): DOMRect => RECT;
  return element;
}

function at(_make: typeof createEvent.dragOver, _target: HTMLElement, _x: number, _y: number): void {
  const event: Event = _make(_target);
  Object.defineProperties(event, { clientX: { value: _x }, clientY: { value: _y } });
  fireEvent(_target, event);
}

function grab(_id: string): HTMLElement {
  fireEvent.pointerDown(document.querySelector(`[data-handle="${_id}"]`) as HTMLElement);
  const dragged: HTMLElement = row(_id);
  fireEvent.dragStart(dragged, { dataTransfer: { setData: () => undefined } });
  return dragged;
}

function mounted(): ReturnType<typeof vi.fn> {
  const move = vi.fn();
  render(<Harness move={move} />);
  return move;
}

describe('useRowDrag destination', () => {
  it('puts the row after the one it is dropped on, below its middle', () => {
    const move = mounted();
    grab('C');
    at(createEvent.drop, row('A'), 50, 30);
    expect(move).toHaveBeenCalledWith(['A', 'C', 'B'], 'C');
  });

  it('puts the row before the one it is dropped on, above its middle', () => {
    const move = mounted();
    grab('C');
    at(createEvent.drop, row('A'), 50, 5);
    expect(move).toHaveBeenCalledWith(['C', 'A', 'B'], 'C');
  });

  it('judges by the height only: a row takes the whole width, whatever the x of the pointer', () => {
    const move = mounted();
    grab('C');
    at(createEvent.drop, row('A'), 95, 5);
    expect(move).toHaveBeenCalledWith(['C', 'A', 'B'], 'C');
  });

});

describe('useRowDrag no-op drops', () => {
  it('does nothing when the drop leaves the order as it was', () => {
    const move = mounted();
    grab('A');
    at(createEvent.drop, row('B'), 50, 5);
    expect(move).not.toHaveBeenCalled();
  });

  it('does nothing when the row is dropped on itself', () => {
    const move = mounted();
    grab('B');
    at(createEvent.drop, row('B'), 50, 30);
    expect(move).not.toHaveBeenCalled();
  });
});

describe('useRowDrag gesture', () => {
  it('lets a row be dragged only once its handle is pressed', () => {
    mounted();
    expect(row('A').getAttribute('draggable')).toBe('false');
    fireEvent.pointerDown(document.querySelector('[data-handle="A"]') as HTMLElement);
    expect(row('A').getAttribute('draggable')).toBe('true');
  });

  it('marks where the row would land while over another one, and clears the mark at the end', () => {
    mounted();
    const dragged: HTMLElement = grab('C');
    at(createEvent.dragOver, row('A'), 50, 30);
    expect(document.querySelector('output')?.textContent).toBe('A:after');
    fireEvent.dragEnd(dragged);
    expect(document.querySelector('output')?.textContent).toBe('');
  });
});
