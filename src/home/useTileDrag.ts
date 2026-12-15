import { useState, type DragEvent, type PointerEvent } from 'react';
import { isAfterMiddle } from './layout';

/** Where a dragged tile would land: before or after the tile aimed at. */
export type DropMark = { target: string; after: boolean };

/** Props of the handle in a tile's edit bar: pressing it makes the tile draggable. */
export type HandleDragProps = { onPointerDown: (_event: PointerEvent<HTMLElement>) => void; onPointerUp: () => void };

/** Props of a tile for the native drag and drop. */
export type TileDragProps = {
  draggable: boolean;
  onDragStart: (_event: DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
  onDragOver: (_event: DragEvent<HTMLElement>) => void;
  onDrop: (_event: DragEvent<HTMLElement>) => void;
};

/** What a component needs of the drag and drop: the mark to draw and the props to spread. */
export type TileDrag = {
  mark: DropMark | null;
  handleProps: (_id: string) => HandleDragProps;
  tileProps: (_id: string, _fullWidth: boolean) => TileDragProps;
};

type Gesture = { armed: string | null; dragged: string | null; mark: DropMark | null };

const IDLE: Gesture = { armed: null, dragged: null, mark: null };

function destination(_event: DragEvent<HTMLElement>, _id: string, _dragged: string, _fullWidth: boolean): DropMark | null {
  if (_id === _dragged) return null;
  const rect: DOMRect = _event.currentTarget.getBoundingClientRect();
  return { target: _id, after: isAfterMiddle(rect, _event.clientX, _event.clientY, _fullWidth) };
}

/** Starts the drag of an armed tile, only when the drag begins on the tile itself (not on a link or an image inside it). */
function startDrag(_event: DragEvent<HTMLElement>, _id: string, _armed: string | null): boolean {
  if (_event.target !== _event.currentTarget || _armed !== _id) return false;
  _event.dataTransfer.setData('text/plain', _id);
  _event.dataTransfer.effectAllowed = 'move';
  return true;
}

const sameMark = (_a: DropMark | null, _b: DropMark | null): boolean => _a?.target === _b?.target && _a?.after === _b?.after;

/**
 * Native HTML5 drag and drop of the tiles (ADR glisser-deposer-natif): the handle of an edit bar arms its tile, the tile is dragged, the
 * destination is computed on every pass over another tile and again on the drop. `onDrop(id, target, after)` receives the result.
 */
export function useTileDrag(_onDrop: (_id: string, _target: string, _after: boolean) => void): TileDrag {
  const [gesture, setGesture] = useState<Gesture>(IDLE);
  const handleProps = (_id: string): HandleDragProps => ({
    onPointerDown: () => setGesture((g) => ({ ...g, armed: _id })),
    onPointerUp: () => setGesture((g) => (g.dragged ? g : IDLE)),
  });
  const tileProps = (_id: string, _fullWidth: boolean): TileDragProps => ({
    draggable: gesture.armed === _id,
    onDragStart: (e) => {
      if (startDrag(e, _id, gesture.armed)) setGesture({ armed: _id, dragged: _id, mark: null });
    },
    onDragEnd: () => setGesture(IDLE),
    onDragOver: (e) => {
      if (!gesture.dragged) return;
      e.preventDefault();
      const mark: DropMark | null = destination(e, _id, gesture.dragged, _fullWidth);
      setGesture((g) => (sameMark(g.mark, mark) ? g : { ...g, mark }));
    },
    onDrop: (e) => {
      if (!gesture.dragged) return;
      e.preventDefault();
      const mark: DropMark | null = destination(e, _id, gesture.dragged, _fullWidth);
      if (mark) _onDrop(gesture.dragged, mark.target, mark.after);
      setGesture(IDLE);
    },
  });
  return { mark: gesture.mark, handleProps, tileProps };
}
