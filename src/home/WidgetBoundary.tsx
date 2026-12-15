import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = { widgetId: string; children: ReactNode };
type State = { failed: boolean };

/** Confines a widget that throws to its own tile: the others, and the home screen, keep working. The error is logged with the widget's id. */
export class WidgetBoundary extends Component<Props, State> {
  override state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo): void {
    console.error(`Le widget « ${this.props.widgetId} » a échoué.`, _error, _info.componentStack);
  }

  override render(): ReactNode {
    return this.state.failed ? <p className="tile-unavailable">Ce widget est indisponible.</p> : this.props.children;
  }
}
