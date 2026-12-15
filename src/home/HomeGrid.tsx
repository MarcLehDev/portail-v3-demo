import { useState, type JSX, type ReactNode } from 'react';
import { Icon } from '../components/Icon';
import { EditBanner } from './EditBanner';
import { EditBar } from './EditBar';
import { useDisplayClass } from './displayClass';
import { COLUMNS_MAX } from './layout';
import { TileFrame } from './TileFrame';
import { useHomeActions, type EditState, type HomeActions } from './useHomeActions';
import { useHomeLayouts } from './useHomeLayouts';
import { useTileDrag, type TileDrag } from './useTileDrag';
import type { DisplayClass, StoredLayout } from './useStoredLayout';
import { resolveWidget, type HomeWidget, type WidgetComponent } from './widgetRegistry';

type Resolve = (_id: string) => WidgetComponent | undefined;

type TilesProps = {
  widgets: HomeWidget[];
  layout: StoredLayout;
  shown: DisplayClass;
  phonePreview: boolean;
  editing: boolean;
  drag: TileDrag;
  actions: HomeActions;
  resolve: Resolve;
};

function dropMarkOf(_drag: TileDrag, _id: string): 'before' | 'after' | null {
  if (_drag.mark?.target !== _id) return null;
  return _drag.mark.after ? 'after' : 'before';
}

type TileProps = Omit<TilesProps, 'widgets' | 'phonePreview'> & { widget: HomeWidget; position: number; total: number };

function HomeTile(props: TileProps): JSX.Element {
  const { widget, layout, shown, editing, drag, actions, resolve, position, total } = props;
  const columns: number = layout.columns[widget.id] ?? widget.defaultColumns;
  const fullWidth: boolean = columns === COLUMNS_MAX || shown === 'mobile';
  return (
    <TileFrame widget={widget} columns={columns} Content={resolve(widget.id)} dropMark={dropMarkOf(drag, widget.id)}
      drag={editing ? drag.tileProps(widget.id, fullWidth) : null}>
      {editing ? (
        <EditBar widget={widget} position={position} total={total} columns={columns} phone={shown === 'mobile'} handle={drag.handleProps(widget.id)}
          onMove={(d) => actions.move(widget.id, d)} onColumns={(v) => actions.width(widget, v)} onHide={() => actions.hide(widget.id)} />
      ) : null}
    </TileFrame>
  );
}

function HomeTiles({ widgets, phonePreview, ...rest }: TilesProps): JSX.Element {
  const visible: HomeWidget[] = rest.layout.order
    .filter((id) => !rest.layout.hidden.includes(id))
    .map((id) => widgets.find((w) => w.id === id))
    .filter((w): w is HomeWidget => w !== undefined);
  return (
    <div className={`home-grid${phonePreview ? ' home-grid-phone-preview' : ''}`}>
      {visible.map((w, i) => <HomeTile key={w.id} widget={w} position={i + 1} total={visible.length} {...rest} />)}
    </div>
  );
}

type Props = { widgets: HomeWidget[]; resolve?: Resolve; header: (_action: ReactNode) => JSX.Element };

const START_ANNOUNCE: string = 'Personnalisation de l’accueil : chaque tuile a sa barre d’édition.';

/** The button of the title row that opens the editing mode: an icon, named for screen readers and in a tooltip. */
function CustomizeButton({ onClick }: { onClick: () => void }): JSX.Element {
  return (
    <button type="button" className="home-customize" aria-label="Personnaliser l’accueil" title="Personnaliser l’accueil" onClick={onClick}>
      <Icon name="layout-grid" />
    </button>
  );
}

/**
 * The home screen's tiles, in the layout of the user: ordered, sized and hidden per display class (computer, phone), kept in the browser.
 * The customise button goes to the title row (`header`); it opens the editing mode: a bar on each tile, a banner, native drag and drop of the tiles.
 */
export function HomeGrid({ widgets, resolve = resolveWidget, header }: Props): JSX.Element {
  const realClass: DisplayClass = useDisplayClass();
  const [state, setState] = useState<EditState>({ editing: false, displayClass: realClass, announce: '' });
  const patch = (_changes: Partial<EditState>): void => setState((s) => ({ ...s, ..._changes }));
  const layouts = useHomeLayouts(widgets);
  const actions: HomeActions = useHomeActions(widgets, layouts, state, patch);
  const drag: TileDrag = useTileDrag(actions.drop);
  const shown: DisplayClass = state.editing ? state.displayClass : realClass;
  if (widgets.length === 0) return <>{header(null)}<p>Aucun widget disponible pour le moment.</p></>;
  const hidden = layouts.layouts[shown].hidden.map((id) => ({ id, title: widgets.find((w) => w.id === id)?.listTitle ?? id }));
  const start = (): void => setState({ editing: true, displayClass: realClass, announce: START_ANNOUNCE });
  return (
    <>
      {header(state.editing ? null : <CustomizeButton onClick={start} />)}
      {state.editing ? (
        <EditBanner displayClass={state.displayClass} announce={state.announce} hidden={hidden} onShow={actions.show}
          onClass={(c) => patch({ displayClass: c, announce: '' })} onReset={actions.reset} onDone={() => patch({ editing: false, announce: '' })} />
      ) : null}
      <HomeTiles widgets={widgets} layout={layouts.layouts[shown]} shown={shown} editing={state.editing} drag={drag} actions={actions} resolve={resolve}
        phonePreview={state.editing && shown === 'mobile' && realClass === 'ordinateur'} />
    </>
  );
}
