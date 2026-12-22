import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { QuestionOptionsField } from './QuestionOptionsField';

function show(_options: string[], _error?: string): ReturnType<typeof vi.fn> {
  const onChange = vi.fn();
  render(<div className="gestion"><QuestionOptionsField id="q" options={_options} onChange={onChange} error={_error} /></div>);
  return onChange;
}

describe('QuestionOptionsField', () => {
  it('adds an empty field with « + Option »', async () => {
    const onChange = show(['A', 'B']);
    await userEvent.click(screen.getByRole('button', { name: '+ Option' }));
    expect(onChange).toHaveBeenCalledWith(['A', 'B', '']);
  });

  it('sends the whole list when one field is typed in', async () => {
    const onChange = show(['A', 'B']);
    await userEvent.type(screen.getByLabelText('Option 2'), 'x');
    expect(onChange).toHaveBeenLastCalledWith(['A', 'Bx']);
  });

  it('removes a field above two, and cannot below', async () => {
    const onChange = show(['A', 'B', 'C']);
    await userEvent.click(screen.getByRole('button', { name: "Retirer l'option 2" }));
    expect(onChange).toHaveBeenCalledWith(['A', 'C']);
  });

  it('disables the crosses at two fields, and shows the error under the list', () => {
    show(['A', 'B'], 'Saisissez au moins deux options.');
    expect(screen.getByRole('button', { name: "Retirer l'option 1" })).toHaveProperty('disabled', true);
    expect(screen.getByRole('alert').textContent).toBe('Saisissez au moins deux options.');
  });
  
  it('shows no alert when there is no error', () => {
    show(['A', 'B']);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});