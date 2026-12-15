import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DemoBanner } from './DemoBanner';
import { DEMO_CODE, DEMO_PASSWORD } from './demoData';

describe('DemoBanner', () => {
  it('says it is a demo with fictitious data, and how to sign in', () => {
    render(<DemoBanner />);
    const note: HTMLElement = screen.getByRole('note', { name: 'Mode démonstration' });
    expect(note.textContent).toMatch(/démo/i);
    expect(note.textContent).toMatch(/fictives/);
    expect(note.textContent).toContain(DEMO_PASSWORD);
    expect(note.textContent).toContain(DEMO_CODE);
  });
});
