import { groupRows, OTHER_GROUP, type RowGroup } from './groupRows';

interface Mail {
  id: string;
  status: string;
}

function mail(_id: string, _status: string): Mail {
  return { id: _id, status: _status };
}

function grouped(_rows: Mail[], _order: string[]): RowGroup<Mail>[] {
  return groupRows(_rows, (_m: Mail) => _m.status, _order);
}

function summary(_groups: RowGroup<Mail>[]): string[] {
  return _groups.map((_g: RowGroup<Mail>) => `${_g.key}:${_g.rows.map((_m: Mail) => _m.id).join('')}`);
}

describe('groupRows order', () => {
  it('puts the groups in the declared order, whatever the order of the rows', () => {
    const rows: Mail[] = [mail('1', 'spam'), mail('2', 'contact'), mail('3', 'spam')];
    expect(summary(grouped(rows, ['contact', 'spam']))).toEqual(['contact:2', 'spam:13']);
  });

  it('keeps the order of the rows inside a group', () => {
    const rows: Mail[] = [mail('c', 'x'), mail('a', 'x'), mail('b', 'x')];
    expect(grouped(rows, ['x'])[0]?.rows.map((_m: Mail) => _m.id)).toEqual(['c', 'a', 'b']);
  });

  it('leaves out a declared group that has no row', () => {
    expect(summary(grouped([mail('1', 'spam')], ['contact', 'spam', 'ignore']))).toEqual(['spam:1']);
  });

  it('gives nothing for no row', () => {
    expect(grouped([], ['contact'])).toEqual([]);
  });
});

describe('groupRows unknown values', () => {
  it('puts a row of an undeclared group in a last group « other »', () => {
    const rows: Mail[] = [mail('1', 'bizarre'), mail('2', 'contact')];
    const groups: RowGroup<Mail>[] = grouped(rows, ['contact']);
    expect(summary(groups)).toEqual(['contact:2', `${OTHER_GROUP}:1`]);
  });

  it('keeps « other » after every declared group, even when its rows come first', () => {
    const rows: Mail[] = [mail('1', 'bizarre'), mail('2', 'spam'), mail('3', 'contact')];
    expect(grouped(rows, ['contact', 'spam']).map((_g: RowGroup<Mail>) => _g.key)).toEqual(['contact', 'spam', OTHER_GROUP]);
  });

  it('gathers every unknown value in the same group', () => {
    const rows: Mail[] = [mail('1', 'a'), mail('2', 'b')];
    expect(summary(grouped(rows, ['contact']))).toEqual([`${OTHER_GROUP}:12`]);
  });
});
