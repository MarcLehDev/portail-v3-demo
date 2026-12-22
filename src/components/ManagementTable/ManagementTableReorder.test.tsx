import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ManagementTable, type Column } from './ManagementTable';

interface Fruit {
  id: string;
  name: string;
}

const FRUITS: Fruit[] = [{ id: 'a', name: 'Pomme' }, { id: 'b', name: 'Poire' }, { id: 'c', name: 'Cerise' }];
const COLUMNS: Column<Fruit>[] = [{ id: 'name', header: 'Fruit', cell: (_f: Fruit) => _f.name, sortValue: (_f: Fruit) => _f.name }];
const RECT: DOMRect = { left: 0, top: 0, width: 100, height: 40, right: 100, bottom: 40, x: 0, y: 0, toJSON: () => ({}) };

function renderTable(_onMove: (_order: string[]) => void | Promise<void>, _extra: Record<string, unknown> = {}): { rerender: (_rows: Fruit[]) => void } {
  const props = { caption: 'Fruits', columns: COLUMNS, rowKey: (_f: Fruit) => _f.id, rowLabel: (_f: Fruit) => _f.name, empty: 'Aucun.', reorder: { onMove: _onMove }, ..._extra };
  const view = render(<ManagementTable {...props} rows={FRUITS} />);
  return { rerender: (_rows: Fruit[]): void => view.rerender(<ManagementTable {...props} rows={_rows} />) };
}

function names(): string[] {
  return screen.getAllByRole('row').slice(1).map((_r: HTMLElement) => _r.textContent ?? '').map((_t: string) => _t.replace(/\s+/g, ''));
}

function handle(_name: string): HTMLElement {
  return screen.getByRole('button', { name: `Déplacer ${_name} : glisser, ou Alt et flèches` });
}

function altArrow(_name: string, _key: string): void {
  const button: HTMLElement = handle(_name);
  button.focus();
  fireEvent.keyDown(button, { key: _key, altKey: true });
}

describe('ManagementTable reordering with the keyboard', () => {
  it('draws a handle per row, named after the row, only when the screen can reorder', () => {
    renderTable(vi.fn());
    expect(screen.getAllByRole('button', { name: /^Déplacer .* : glisser, ou Alt et flèches$/ })).toHaveLength(3);
  });

  it('draws no handle without the capability', () => {
    renderTable(vi.fn(), { reorder: undefined });
    expect(screen.queryByRole('button', { name: /Déplacer/ })).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('moves a row up on Alt + ArrowUp, reports the new order, keeps the focus on its handle', () => {
    const onMove = vi.fn();
    renderTable(onMove);
    altArrow('Poire', 'ArrowUp');
    expect(onMove).toHaveBeenCalledWith(['b', 'a', 'c']);
    expect(names()).toEqual(['Poire', 'Pomme', 'Cerise']);
    expect(document.activeElement).toBe(handle('Poire'));
  });

});

describe('ManagementTable reordering announcements', () => {
  it('announces the new position to assistive technology', () => {
    renderTable(vi.fn());
    altArrow('Poire', 'ArrowUp');
    expect(screen.getByRole('status').textContent).toBe('Poire déplacé en position 1 sur 3');
  });

  it('does nothing above the first row', () => {
    const onMove = vi.fn();
    renderTable(onMove);
    altArrow('Pomme', 'ArrowUp');
    expect(onMove).not.toHaveBeenCalled();
    expect(screen.getByRole('status').textContent).toBe('');
  });
});

describe('ManagementTable reordering refused', () => {
  it('puts the rows back in their previous order and announces the refusal', async () => {
    renderTable(vi.fn().mockRejectedValue(new Error('Ordre refusé.')));
    altArrow('Poire', 'ArrowUp');
    expect((await screen.findByRole('alert')).textContent).toBe('Ordre refusé.');
    expect(names()).toEqual(['Pomme', 'Poire', 'Cerise']);
  });

  it('gives a plain sentence when the refusal has no message', async () => {
    renderTable(vi.fn().mockRejectedValue('boom'));
    altArrow('Poire', 'ArrowUp');
    expect((await screen.findByRole('alert')).textContent).toBe("Le nouvel ordre n'a pas été enregistré.");
  });

  it('forgets the refusal at the next move', async () => {
    renderTable(vi.fn().mockRejectedValueOnce(new Error('Refusé.')).mockResolvedValue(undefined));
    altArrow('Poire', 'ArrowUp');
    await screen.findByRole('alert');
    altArrow('Poire', 'ArrowDown');
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('ManagementTable reordering by dragging', () => {
  it('moves the row that is dropped above another one', () => {
    const onMove = vi.fn();
    renderTable(onMove);
    fireEvent.pointerDown(handle('Cerise'));
    const dragged: HTMLElement = screen.getByRole('row', { name: /Cerise/ });
    fireEvent.dragStart(dragged, { dataTransfer: { setData: () => undefined } });
    const target: HTMLElement = screen.getByRole('row', { name: /Pomme/ });
    target.getBoundingClientRect = (): DOMRect => RECT;
    const drop: Event = createEvent.drop(target);
    Object.defineProperties(drop, { clientX: { value: 50 }, clientY: { value: 5 } });
    fireEvent(target, drop);
    expect(onMove).toHaveBeenCalledWith(['c', 'a', 'b']);
  });
});

describe('ManagementTable reordering mark', () => {
  it('marks the row aimed at, before it above its middle and after it below', () => {
    renderTable(vi.fn());
    fireEvent.pointerDown(handle('Cerise'));
    fireEvent.dragStart(screen.getByRole('row', { name: /Cerise/ }), { dataTransfer: { setData: () => undefined } });
    const target: HTMLElement = screen.getByRole('row', { name: /Pomme/ });
    target.getBoundingClientRect = (): DOMRect => RECT;
    const over = (_y: number): void => {
      const event: Event = createEvent.dragOver(target);
      Object.defineProperties(event, { clientX: { value: 50 }, clientY: { value: _y } });
      fireEvent(target, event);
    };
    over(5);
    expect(target.className).toBe('drop-before');
    over(30);
    expect(target.className).toBe('drop-after');
  });
});

describe('ManagementTable reordering and the rows of the screen', () => {
  it('follows the rows of the screen when they come in another order', () => {
    const view = renderTable(vi.fn());
    view.rerender([FRUITS[2] as Fruit, FRUITS[0] as Fruit, FRUITS[1] as Fruit]);
    expect(names()).toEqual(['Cerise', 'Pomme', 'Poire']);
  });

  it('draws no handle while a sort is active, and gives them back at the end of the cycle', async () => {
    renderTable(vi.fn());
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Fruit/ }));
    expect(screen.queryByRole('button', { name: /Déplacer/ })).toBeNull();
    await user.click(screen.getByRole('button', { name: /Fruit/ }));
    await user.click(screen.getByRole('button', { name: /Fruit/ }));
    expect(screen.getAllByRole('button', { name: /Déplacer/ })).toHaveLength(3);
  });

  it('draws no handle in a grouped table', () => {
    renderTable(vi.fn(), { groupBy: () => 'x', groupOrder: [{ key: 'x', label: 'X' }] });
    expect(screen.queryByRole('button', { name: /Déplacer/ })).toBeNull();
  });
});
