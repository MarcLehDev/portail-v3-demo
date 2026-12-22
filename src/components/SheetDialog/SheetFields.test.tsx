import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SheetFields } from './SheetFields';
import type { SheetErrors, SheetField, SheetValues } from './sheetTypes';

const FIELDS: SheetField[] = [
  { name: 'nom', label: 'Nom', kind: 'text', required: true },
  { name: 'type', label: 'Type', kind: 'select', options: [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Bêta' }] },
  { name: 'note', label: 'Note', kind: 'textarea' },
  { name: 'fin', label: 'Fin', kind: 'datetime' },
];

function renderFields(_values: SheetValues = {}, _errors: SheetErrors = {}): (_name: string, _value: string) => void {
  const onChange = vi.fn();
  render(<SheetFields fields={FIELDS} values={_values} errors={_errors} onChange={onChange} idPrefix="t" />);
  return onChange;
}

describe('SheetFields kinds', () => {
  it('ties each label to its control, whatever the kind', () => {
    renderFields();
    expect(screen.getByLabelText('Nom', { exact: false }).tagName).toBe('INPUT');
    expect(screen.getByLabelText('Type').tagName).toBe('SELECT');
    expect(screen.getByLabelText('Note').tagName).toBe('TEXTAREA');
    expect((screen.getByLabelText('Fin') as HTMLInputElement).type).toBe('datetime-local');
  });

  it('lists the options of a select, with their labels', () => {
    renderFields();
    expect(screen.getAllByRole('option').map((_o: HTMLElement) => _o.textContent)).toEqual(['Alpha', 'Bêta']);
  });

  it('marks a required field in its label, for the screen reader and for the eye', () => {
    renderFields();
    expect(screen.getByText('Nom').parentElement?.textContent).toContain('obligatoire');
    const mark: Element | null | undefined = screen.getByText('Nom').parentElement?.querySelector('.requis');
    expect(mark?.textContent?.trim()).toBe('*');
    expect(mark?.getAttribute('aria-hidden')).toBe('true');
  });

  it('draws no mark on a field that is not required', () => {
    renderFields();
    expect(screen.getByText('Note').parentElement?.querySelector('.requis')).toBeNull();
  });
});

describe('SheetFields values', () => {
  it('shows the value of each field', () => {
    renderFields({ nom: 'Pomme', type: 'b', note: 'Une note' });
    expect((screen.getByLabelText('Nom', { exact: false }) as HTMLInputElement).value).toBe('Pomme');
    expect((screen.getByLabelText('Type') as HTMLSelectElement).value).toBe('b');
    expect((screen.getByLabelText('Note') as HTMLTextAreaElement).value).toBe('Une note');
  });

  it('reports the name and the new value of a field that changes', async () => {
    const onChange = renderFields();
    await userEvent.setup().type(screen.getByLabelText('Nom', { exact: false }), 'P');
    expect(onChange).toHaveBeenCalledWith('nom', 'P');
    fireEvent.change(screen.getByLabelText('Type'), { target: { value: 'b' } });
    expect(onChange).toHaveBeenCalledWith('type', 'b');
  });
});

describe('SheetFields errors', () => {
  it('ties the error of a field to it and announces it', () => {
    renderFields({}, { nom: 'Le champ « Nom » est obligatoire.' });
    const input: HTMLElement = screen.getByLabelText('Nom', { exact: false });
    const described: string = input.getAttribute('aria-describedby') ?? '';
    expect(document.getElementById(described)?.textContent).toBe('Le champ « Nom » est obligatoire.');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toContain('obligatoire');
  });

  it('leaves a valid field with no description and no invalid mark', () => {
    renderFields({}, { nom: 'Erreur.' });
    const note: HTMLElement = screen.getByLabelText('Note');
    expect(note.getAttribute('aria-describedby')).toBeNull();
    expect(note.getAttribute('aria-invalid')).toBeNull();
  });
});
