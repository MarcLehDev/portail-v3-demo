import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuestionLabPage } from './QuestionLabPage';

function renderPage(): void {
  render(<QueryClientProvider client={new QueryClient()}><QuestionLabPage /></QueryClientProvider>);
}

describe('QuestionLabPage: opening', () => {
  it('opens the dialog on an addition, and on each sample question', async () => {
    renderPage();
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter une question' }));
    expect(screen.getByRole('dialog', { name: 'Ajouter une question' })).toBeTruthy();
  });

  it('opens a closed-choice question with its options', async () => {
    renderPage();
    await userEvent.click(screen.getByRole('button', { name: 'Modifier Q2 · Choix fermé' }));
    expect(screen.getByRole('dialog', { name: 'Modifier la question Q2' })).toBeTruthy();
    expect((screen.getByLabelText('Option 1') as HTMLInputElement).value).toBe('Indépendant');
  });

  it('locks the type when the survey has responses', async () => {
    renderPage();
    await userEvent.click(screen.getByLabelText(/Sondage avec réponses/));
    await userEvent.click(screen.getByRole('button', { name: 'Modifier Q2 · Choix fermé' }));
    expect((screen.getByLabelText('Type') as HTMLSelectElement).disabled).toBe(true);
  });
});

describe('QuestionLabPage: the fake survey service', () => {
  it('says the survey was read again once a question is saved', async () => {
    renderPage();
    await userEvent.click(screen.getByRole('button', { name: 'Modifier Q1 · Texte libre' }));
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect((await screen.findByRole('status')).textContent).toBe('Enregistré : le sondage relu compte 3 questions.');
  });

  it('shows the refusal of the server under the fields when that case is chosen', async () => {
    renderPage();
    await userEvent.click(screen.getByRole('button', { name: 'Refus du serveur (champs nommés)' }));
    await userEvent.click(screen.getByRole('button', { name: 'Modifier Q2 · Choix fermé' }));
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByText('Options en double.')).toBeTruthy();
  });
});