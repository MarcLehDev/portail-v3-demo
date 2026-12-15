import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ManagementTable, type Column } from './ManagementTable';

interface Fruit {
  id: string;
  name: string;
  colour: string;
}

const FRUITS: Fruit[] = [
  { id: 'a', name: 'Pomme', colour: 'rouge' },
  { id: 'b', name: 'Poire', colour: 'verte' },
];

const COLUMNS: Column<Fruit>[] = [
  { id: 'name', header: 'Fruit', cell: (_row: Fruit) => _row.name, className: 'principal' },
  { id: 'colour', header: 'Couleur', cell: (_row: Fruit) => _row.colour },
  { id: 'act', header: 'Actions', hiddenHeader: true, cell: () => '…' },
];

function renderTable(_rows: Fruit[] = FRUITS): void {
  render(<ManagementTable caption="Fruits du verger" columns={COLUMNS} rows={_rows} rowKey={(_row: Fruit) => _row.id} empty="Aucun fruit." />);
}

describe('ManagementTable', () => {
  it('names the table by its caption and its columns by their headers', () => {
    renderTable();
    expect(screen.getByRole('table', { name: 'Fruits du verger' })).toBeTruthy();
    expect(screen.getAllByRole('columnheader').map((_h: HTMLElement) => _h.textContent)).toEqual(['Fruit', 'Couleur', 'Actions']);
  });

  it('draws one row per item, each cell given by its column', () => {
    renderTable();
    const row: HTMLElement = screen.getByRole('row', { name: /Poire/ });
    expect(within(row).getAllByRole('cell').map((_c: HTMLElement) => _c.textContent)).toEqual(['Poire', 'verte', '…']);
  });

  it('keeps a hidden header for assistive technology only', () => {
    renderTable();
    expect(screen.getByRole('columnheader', { name: 'Actions' }).querySelector('.sr-only')).not.toBeNull();
    expect(screen.getByRole('columnheader', { name: 'Fruit' }).querySelector('.sr-only')).toBeNull();
  });

  it('gives a cell the class of its column', () => {
    renderTable();
    expect(screen.getByRole('cell', { name: 'Pomme' }).className).toBe('principal');
  });

  it('shows the empty sentence, and no table, without a row', () => {
    renderTable([]);
    expect(screen.getByText('Aucun fruit.')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });
});

const SORTABLE: Column<Fruit>[] = [
  { id: 'name', header: 'Fruit', cell: (_row: Fruit) => _row.name, sortValue: (_row: Fruit) => _row.name },
  { id: 'colour', header: 'Couleur', cell: (_row: Fruit) => _row.colour },
  { id: 'act', header: 'Actions', hiddenHeader: true, cell: () => '…', sortValue: (_row: Fruit) => _row.id },
];

const UNSORTED: Fruit[] = [
  { id: 'b', name: 'Poire', colour: 'verte' },
  { id: 'a', name: 'Pomme', colour: 'rouge' },
  { id: 'c', name: 'Abricot', colour: 'orange' },
];

function renderSortable(_rows: Fruit[] = UNSORTED): { rerender: (_next: Fruit[]) => void } {
  const props = { caption: 'Fruits', columns: SORTABLE, rowKey: (_row: Fruit) => _row.id, empty: 'Aucun fruit.' };
  const view = render(<ManagementTable {...props} rows={_rows} />);
  return { rerender: (_next: Fruit[]): void => view.rerender(<ManagementTable {...props} rows={_next} />) };
}

function names(): string[] {
  return screen.getAllByRole('row').slice(1).map((_r: HTMLElement) => within(_r).getAllByRole('cell')[0]?.textContent ?? '');
}

function sortOf(_header: string): string | null {
  return screen.getByRole('columnheader', { name: new RegExp(_header) }).getAttribute('aria-sort');
}

describe('ManagementTable sorting cycle', () => {
  it('draws a button only in the header of a column that declares sortValue', () => {
    renderSortable();
    expect(screen.getByRole('button', { name: /Fruit/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Couleur/ })).toBeNull();
  });

  it('goes ascending, descending, then back to the original order, one click each', async () => {
    renderSortable();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Fruit/ }));
    expect(names()).toEqual(['Abricot', 'Poire', 'Pomme']);
    await user.click(screen.getByRole('button', { name: /Fruit/ }));
    expect(names()).toEqual(['Pomme', 'Poire', 'Abricot']);
    await user.click(screen.getByRole('button', { name: /Fruit/ }));
    expect(names()).toEqual(['Poire', 'Pomme', 'Abricot']);
  });

});

describe('ManagementTable sorting state', () => {
  it('reports the direction in aria-sort, and nothing when unsorted', async () => {
    renderSortable();
    const user = userEvent.setup();
    expect(sortOf('Fruit')).toBeNull();
    await user.click(screen.getByRole('button', { name: /Fruit/ }));
    expect(sortOf('Fruit')).toBe('ascending');
    await user.click(screen.getByRole('button', { name: /Fruit/ }));
    expect(sortOf('Fruit')).toBe('descending');
  });

  it('starts over in ascending order when another column is chosen', async () => {
    renderSortable();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /Fruit/ }));
    await user.click(screen.getByRole('button', { name: /Fruit/ }));
    await user.click(screen.getByRole('button', { name: /Actions/ }));
    expect(sortOf('Fruit')).toBeNull();
    expect(sortOf('Actions')).toBe('ascending');
  });

  it('keeps the sort applied when the rows change', async () => {
    const view = renderSortable();
    await userEvent.setup().click(screen.getByRole('button', { name: /Fruit/ }));
    view.rerender([...UNSORTED, { id: 'd', name: 'Banane', colour: 'jaune' }]);
    expect(names()).toEqual(['Abricot', 'Banane', 'Poire', 'Pomme']);
  });
});
