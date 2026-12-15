import { createEvent, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { installMatchMedia } from '../test/matchMedia';
import { renderGrid, tileTitles } from './homeTestKit';

const RECT: DOMRect = { left: 0, top: 0, width: 100, height: 40, right: 100, bottom: 40, x: 0, y: 0, toJSON: () => ({}) };

function tile(_id: string): HTMLElement {
  const element: HTMLElement = document.querySelector(`[data-widget="${_id}"]`) as HTMLElement;
  element.getBoundingClientRect = (): DOMRect => RECT;
  return element;
}

function fireAt(_make: typeof createEvent.dragOver, _target: HTMLElement, _x: number, _y: number): void {
  const event: Event = _make(_target);
  Object.defineProperties(event, { clientX: { value: _x }, clientY: { value: _y } });
  fireEvent(_target, event);
}

const dragOver = (_target: HTMLElement, _x: number, _y: number): void => fireAt(createEvent.dragOver, _target, _x, _y);
const dropAt = (_target: HTMLElement, _x: number, _y: number): void => fireAt(createEvent.drop, _target, _x, _y);

async function startDrag(_id: string, _title: string): Promise<HTMLElement> {
  await userEvent.click(screen.getByRole('button', { name: 'Personnaliser l’accueil' }));
  fireEvent.pointerDown(screen.getByRole('button', { name: `Déplacer ${_title} : glisser, ou Alt et flèches` }));
  const dragged: HTMLElement = tile(_id);
  fireEvent.dragStart(dragged, { dataTransfer: { setData: () => undefined } });
  return dragged;
}

afterEach(() => localStorage.clear());

describe('HomeGrid, drag and drop', () => {
  it('puts the dragged tile after the tile it is dropped on when dropped below its middle', async () => {
    renderGrid();
    await startDrag('alpha', 'Alpha');
    dragOver(tile('bravo'), 70, 5);
    dropAt(tile('bravo'), 70, 5);
    expect(tileTitles()).toEqual(['Bravo', 'Alpha']);
  });

  it('puts the dragged tile before the tile it is dropped on when dropped above its middle', async () => {
    renderGrid();
    await startDrag('bravo', 'Bravo');
    dragOver(tile('alpha'), 10, 5);
    dropAt(tile('alpha'), 10, 5);
    expect(tileTitles()).toEqual(['Bravo', 'Alpha']);
  });

});

describe('HomeGrid, drag and drop, marks and refusals', () => {
  it('marks where the tile will land while it is over another one, and clears the mark at the end', async () => {
    renderGrid();
    const dragged: HTMLElement = await startDrag('alpha', 'Alpha');
    dragOver(tile('bravo'), 70, 5);
    expect(tile('bravo').classList.contains('drop-after')).toBe(true);
    fireEvent.dragEnd(dragged);
    expect(tile('bravo').classList.contains('drop-after')).toBe(false);
  });

  it('works for a drop with no pass over the tile before it', async () => {
    renderGrid();
    await startDrag('alpha', 'Alpha');
    dropAt(tile('bravo'), 70, 5);
    expect(tileTitles()).toEqual(['Bravo', 'Alpha']);
  });

});

describe('HomeGrid, drag and drop, refusals', () => {
  it('does nothing for a drop on the tile itself', async () => {
    renderGrid();
    await startDrag('alpha', 'Alpha');
    dragOver(tile('alpha'), 10, 30);
    dropAt(tile('alpha'), 10, 30);
    expect(tileTitles()).toEqual(['Alpha', 'Bravo']);
    expect(localStorage.getItem('portail.accueil.disposition.ordinateur')).toBeNull();
  });

  it('ignores a drag that does not come from a handle (a file, a link)', async () => {
    renderGrid();
    await userEvent.click(screen.getByRole('button', { name: 'Personnaliser l’accueil' }));
    dragOver(tile('bravo'), 10, 30);
    dropAt(tile('bravo'), 10, 30);
    expect(tileTitles()).toEqual(['Alpha', 'Bravo']);
  });
});

describe('HomeGrid, drag and drop, arming', () => {
  it('only drags a tile whose handle was pressed, and no longer once the handle is released', async () => {
    renderGrid();
    await userEvent.click(screen.getByRole('button', { name: 'Personnaliser l’accueil' }));
    expect(tile('alpha').draggable).toBe(false);
    const handle: HTMLElement = screen.getByRole('button', { name: 'Déplacer Alpha : glisser, ou Alt et flèches' });
    fireEvent.pointerDown(handle);
    expect(tile('alpha').draggable).toBe(true);
    fireEvent.pointerUp(handle);
    expect(tile('alpha').draggable).toBe(false);
  });

  it('does not start a drag from a tile whose handle was not pressed', async () => {
    renderGrid();
    await userEvent.click(screen.getByRole('button', { name: 'Personnaliser l’accueil' }));
    fireEvent.dragStart(tile('alpha'), { dataTransfer: { setData: () => undefined } });
    dropAt(tile('bravo'), 70, 5);
    expect(tileTitles()).toEqual(['Alpha', 'Bravo']);
  });

  it('does not start a drag from an element inside the tile (a link, an image)', async () => {
    renderGrid();
    await userEvent.click(screen.getByRole('button', { name: 'Personnaliser l’accueil' }));
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Déplacer Alpha : glisser, ou Alt et flèches' }));
    fireEvent.dragStart(screen.getByText('Contenu de alpha'), { dataTransfer: { setData: () => undefined } });
    dropAt(tile('bravo'), 70, 5);
    expect(tileTitles()).toEqual(['Alpha', 'Bravo']);
  });
});

describe('HomeGrid, drag and drop, marks and phone', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('draws no mark over the tile being dragged', async () => {
    renderGrid();
    await startDrag('alpha', 'Alpha');
    dragOver(tile('alpha'), 10, 30);
    expect(tile('alpha').className).not.toContain('drop-');
  });

  it('looks at the vertical middle on the phone, where every tile takes the whole row', async () => {
    installMatchMedia(true);
    renderGrid();
    await startDrag('alpha', 'Alpha');
    dragOver(tile('bravo'), 10, 30);
    expect(tile('bravo').classList.contains('drop-after')).toBe(true);
  });

  it('shows no phone preview when the window already is a phone', async () => {
    installMatchMedia(true);
    renderGrid();
    await userEvent.click(screen.getByRole('button', { name: 'Personnaliser l’accueil' }));
    expect(document.querySelector('.home-grid')?.classList.contains('home-grid-phone-preview')).toBe(false);
  });
});
