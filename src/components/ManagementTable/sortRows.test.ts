import { sortRows, type SortDirection } from './sortRows';

interface Item {
  id: string;
  value: string | number;
}

function item(_id: string, _value: string | number): Item {
  return { id: _id, value: _value };
}

function ids(_rows: Item[]): string[] {
  return _rows.map((_row: Item) => _row.id);
}

function sorted(_rows: Item[], _direction: SortDirection | null): string[] {
  return ids(sortRows(_rows, (_row: Item) => _row.value, _direction));
}

describe('sortRows directions', () => {
  const ROWS: Item[] = [item('b', 'banane'), item('a', 'abricot'), item('c', 'cerise')];

  it('sorts ascending', () => {
    expect(sorted(ROWS, 'asc')).toEqual(['a', 'b', 'c']);
  });

  it('sorts descending', () => {
    expect(sorted(ROWS, 'desc')).toEqual(['c', 'b', 'a']);
  });

  it('keeps the original order without a direction', () => {
    expect(sorted(ROWS, null)).toEqual(['b', 'a', 'c']);
  });

  it('does not change the rows it receives', () => {
    const copy: Item[] = [...ROWS];
    sortRows(ROWS, (_row: Item) => _row.value, 'asc');
    expect(ROWS).toEqual(copy);
  });
});

describe('sortRows values', () => {
  it('puts empty values last, whatever the direction', () => {
    const rows: Item[] = [item('v', ''), item('a', 'a'), item('b', 'b')];
    expect(sorted(rows, 'asc')).toEqual(['a', 'b', 'v']);
    expect(sorted(rows, 'desc')).toEqual(['b', 'a', 'v']);
  });

  it('sorts accented text as its base letter (French collation)', () => {
    const rows: Item[] = [item('z', 'zèbre'), item('e', 'élan'), item('f', 'faon')];
    expect(sorted(rows, 'asc')).toEqual(['e', 'f', 'z']);
  });

  it('sorts numbers by value, not by text', () => {
    const rows: Item[] = [item('d', 10), item('u', 9), item('c', 100)];
    expect(sorted(rows, 'asc')).toEqual(['u', 'd', 'c']);
  });

  it('sorts decimals by value, which a text comparison would get wrong', () => {
    const rows: Item[] = [item('b', 1.5), item('a', 1.25)];
    expect(sorted(rows, 'asc')).toEqual(['a', 'b']);
  });

  it('keeps the original order between equal values', () => {
    const rows: Item[] = [item('1', 'x'), item('2', 'x'), item('3', 'x')];
    expect(sorted(rows, 'desc')).toEqual(['1', '2', '3']);
  });
});
