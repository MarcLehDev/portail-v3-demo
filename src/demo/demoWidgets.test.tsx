import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DEMO_WIDGETS } from './demoData';
import { resolveDemoWidget } from './demoWidgets';

describe('demo widgets', () => {
  it('has a component for every tile the demo server lists', () => {
    const missing: string[] = DEMO_WIDGETS.filter((w) => resolveDemoWidget(w.id) === undefined).map((w) => w.id);
    expect(missing).toEqual([]);
  });

  it('does not know an id it never listed', () => {
    expect(resolveDemoWidget('inconnu')).toBeUndefined();
  });

  it('shows fictitious content in each tile, with no network', () => {
    for (const widget of DEMO_WIDGETS) {
      const Content = resolveDemoWidget(widget.id);
      if (!Content) throw new Error(widget.id);
      const { container, unmount } = render(<Content />);
      expect(container.textContent?.length ?? 0).toBeGreaterThan(20);
      unmount();
    }
  });

  it('gives every address of the demo a reserved domain, which can never belong to anyone', () => {
    const addresses: string[] = [];
    for (const widget of DEMO_WIDGETS) {
      const Content = resolveDemoWidget(widget.id);
      if (!Content) throw new Error(widget.id);
      const { container, unmount } = render(<Content />);
      addresses.push(...(container.textContent?.match(/[\w.-]+@[\w.-]+/g) ?? []));
      unmount();
    }
    expect(addresses.length).toBeGreaterThan(0);
    expect(addresses.filter((a: string) => !a.endsWith('.invalid'))).toEqual([]);
  });
});
