import { useState, type JSX, type ReactNode } from 'react';
import { Icon } from '../components/Icon';
import type { TileDragProps } from './useTileDrag';
import { WidgetBoundary } from './WidgetBoundary';
import type { HomeWidget, WidgetComponent } from './widgetRegistry';

type Props = {
  widget: HomeWidget;
  columns: number;
  Content: WidgetComponent | undefined;
  dropMark: 'before' | 'after' | null;
  drag: TileDragProps | null;
  children?: ReactNode;
};

/** A tile of the home screen: title, a button to reduce it, the edit bar when editing, and the widget (or « indisponible » without it). */
export function TileFrame({ widget, columns, Content, dropMark, drag, children }: Props): JSX.Element {
  const [open, setOpen] = useState<boolean>(true);
  const marks: string = dropMark ? ` drop-${dropMark}` : '';
  return (
    <section className={`tile tile-${columns}${marks}`} data-widget={widget.id} aria-labelledby={`tile-title-${widget.id}`} {...drag}>
      <div className="tile-header">
        <h2 id={`tile-title-${widget.id}`}>{widget.title}</h2>
        <button type="button" className="tile-toggle" aria-expanded={open} aria-controls={`tile-body-${widget.id}`}
          aria-label={`${open ? 'Réduire' : 'Développer'} ${widget.title}`} onClick={() => setOpen(!open)}>
          <Icon name="chevron-right" />
        </button>
      </div>
      {children}
      <div id={`tile-body-${widget.id}`} className="tile-body" hidden={!open}>
        <WidgetBoundary widgetId={widget.id}>{Content ? <Content /> : <p className="tile-unavailable">Ce widget est indisponible.</p>}</WidgetBoundary>
      </div>
    </section>
  );
}
