import { afterEach, describe, expect, it } from 'vitest';
import { currentWidgetResolver, installWidgetResolver } from './widgetResolver';
import { resolveWidget } from './widgetRegistry';

afterEach(() => installWidgetResolver(resolveWidget));

describe('widget resolver', () => {
  it('is the registry of production until the composition installs another one', () => {
    expect(currentWidgetResolver()).toBe(resolveWidget);
  });

  it('hands out the one that was installed', () => {
    const other = (): undefined => undefined;
    installWidgetResolver(other);
    expect(currentWidgetResolver()).toBe(other);
  });
});
