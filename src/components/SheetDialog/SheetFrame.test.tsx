import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { SyntheticEvent } from 'react';
import { vi, type Mock } from 'vitest';
import { SheetFrame, SheetFrameBody, SheetFrameFooter, useSheetFrame } from './SheetFrame';

interface SheetProps {
  closable?: boolean;
  refusal?: string | null;
  pending?: boolean;
  onClose?: () => void;
  onSubmit?: (_event: SyntheticEvent) => void;
  extra?: React.ReactNode;
}

function Sheet({ closable = true, refusal = null, pending = false, onClose = vi.fn(), onSubmit = vi.fn(), extra = null }: SheetProps): React.JSX.Element {
  const frame = useSheetFrame();
  return (
    <SheetFrame {...frame} title="Titre de la fiche" onClose={onClose} onSubmit={onSubmit} closable={closable}>
      <SheetFrameBody refusal={refusal}><p>Corps de la fiche</p></SheetFrameBody>
      <SheetFrameFooter submitLabel="Valider" pending={pending} onCancel={frame.close} extra={extra} />
    </SheetFrame>
  );
}

describe('SheetFrame', () => {
  it('opens as a modal dialog named by its title, with the body the sheet gave', () => {
    render(<Sheet />);
    expect(screen.getByRole('dialog', { name: 'Titre de la fiche' })).toBeTruthy();
    expect(screen.getByText('Corps de la fiche')).toBeTruthy();
  });

  it('closes on « Fermer » and tells whoever opened it', async () => {
    const onClose: Mock<() => void> = vi.fn();
    render(<Sheet onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('draws no « Fermer » when the sheet closes another way', () => {
    render(<Sheet closable={false} />);
    expect(screen.queryByRole('button', { name: 'Fermer' })).toBeNull();
  });
});

describe('SheetFrame body', () => {
  it('announces the refusal of a save above the fields', () => {
    render(<Sheet refusal="Le serveur a refusé." />);
    expect(screen.getByRole('alert').textContent).toBe('Le serveur a refusé.');
  });

  it('says nothing when nothing was refused', () => {
    render(<Sheet />);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('SheetFrame footer', () => {
  it('closes on « Annuler »', async () => {
    const onClose: Mock<() => void> = vi.fn();
    render(<Sheet onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: 'Annuler' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('submits with the label the sheet gave', async () => {
    const onSubmit: Mock<(_event: SyntheticEvent) => void> = vi.fn((_e: SyntheticEvent): void => _e.preventDefault());
    render(<Sheet onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: 'Valider' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('disables the submit button while a save is under way', () => {
    render(<Sheet pending />);
    expect((screen.getByRole('button', { name: 'Valider' }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('SheetFrame footer, extra action', () => {
  it('puts the action the sheet gave in the footer, before « Annuler »', () => {
    render(<Sheet extra={<button type="button">Supprimer</button>} />);
    const footer: HTMLElement | null = screen.getByRole('button', { name: 'Supprimer' }).closest('.fiche-pied');
    expect(footer).toBeTruthy();
    expect(footer?.firstElementChild?.contains(screen.getByRole('button', { name: 'Supprimer' }))).toBe(true);
  });

  it('draws no empty slot without extra action', () => {
    render(<Sheet />);
    expect(document.querySelector('.fiche-pied-gauche')).toBeNull();
  });
});
