import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ManagementTable, type Column } from './ManagementTable';

interface Sender {
  id: string;
  address: string;
  status: string;
}

const SENDERS: Sender[] = [
  { id: '1', address: 'zoe@x.example', status: 'spam' },
  { id: '2', address: 'paul@x.example', status: 'contact' },
  { id: '3', address: 'anne@x.example', status: 'contact' },
  { id: '4', address: 'omar@x.example', status: 'inconnu' },
];

const COLUMNS: Column<Sender>[] = [{ id: 'address', header: 'Adresse', cell: (_s: Sender) => _s.address, sortValue: (_s: Sender) => _s.address }];
const ORDER = [{ key: 'contact', label: 'Contact' }, { key: 'spam', label: 'Spam' }, { key: 'ignore', label: 'Ignoré' }];

function renderGrouped(_extra: Record<string, unknown> = {}): void {
  render(<ManagementTable caption="Expéditeurs" columns={COLUMNS} rows={SENDERS} rowKey={(_s: Sender) => _s.id} empty="Aucun."
    groupBy={(_s: Sender) => _s.status} groupOrder={ORDER} groupUnit={['adresse', 'adresses']} {..._extra} />);
}

function group(_name: RegExp): HTMLElement {
  return screen.getByRole('rowgroup', { name: _name });
}

function addresses(_group: HTMLElement): string[] {
  return within(_group).getAllByRole('cell').map((_c: HTMLElement) => _c.textContent ?? '');
}

describe('ManagementTable groups', () => {
  it('draws one named group per group that has rows, with its title and its count', () => {
    renderGrouped();
    expect(group(/Contact.*2 adresses/)).toBeTruthy();
    expect(group(/Spam.*1 adresse$/)).toBeTruthy();
  });

  it('leaves out a declared group that has no row', () => {
    renderGrouped();
    expect(screen.queryByRole('rowgroup', { name: /Ignoré/ })).toBeNull();
  });

  it('draws the rows of each group inside it, in the declared order of the groups', () => {
    renderGrouped();
    expect(addresses(group(/Contact/))).toEqual(['paul@x.example', 'anne@x.example']);
    expect(addresses(group(/Spam/))).toEqual(['zoe@x.example']);
    expect(screen.getAllByRole('rowgroup', { name: /.+/ }).map((_g: HTMLElement) => _g.textContent?.slice(0, 4))).toEqual(['Cont', 'Spam', 'Autr']);
  });

  it('gathers the rows of an undeclared group in « Autres », last', () => {
    renderGrouped();
    expect(addresses(group(/Autres.*1 adresse$/))).toEqual(['omar@x.example']);
  });
});

describe('ManagementTable groups and sorting', () => {
  it('sorts inside each group and never moves the groups', async () => {
    renderGrouped();
    await userEvent.setup().click(screen.getByRole('button', { name: /Adresse/ }));
    expect(addresses(group(/Contact/))).toEqual(['anne@x.example', 'paul@x.example']);
    expect(screen.getAllByRole('rowgroup', { name: /.+/ }).map((_g: HTMLElement) => _g.textContent?.slice(0, 4))).toEqual(['Cont', 'Spam', 'Autr']);
  });

  it('stays a flat table without groupOrder', () => {
    renderGrouped({ groupOrder: undefined });
    expect(screen.queryByRole('rowgroup', { name: /.+/ })).toBeNull();
    expect(screen.getAllByRole('cell')).toHaveLength(4);
  });

  it('stays a flat table without groupBy', () => {
    renderGrouped({ groupBy: undefined });
    expect(screen.queryByRole('rowgroup', { name: /.+/ })).toBeNull();
    expect(screen.getAllByRole('cell')).toHaveLength(4);
  });

  it('counts in « lignes » when the screen names no unit', () => {
    renderGrouped({ groupUnit: undefined });
    expect(group(/Contact.*2 lignes/)).toBeTruthy();
  });
});
