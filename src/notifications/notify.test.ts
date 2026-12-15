import { toast, type ExternalToast } from 'sonner';
import { notify, type NotificationLevel } from './notify';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), info: vi.fn(), warning: vi.fn(), error: vi.fn() } }));

afterEach(() => vi.clearAllMocks());

function lastOptions(_level: NotificationLevel): ExternalToast {
  return vi.mocked(toast[_level]).mock.calls[0]?.[1] ?? {};
}

describe('notify delay', () => {
  it.each([
    ['success', 6000],
    ['info', 6000],
    ['warning', 8000],
    ['error', Infinity],
  ] as const)('a %s stays %s ms on screen (an error until it is closed)', (_level, _delay) => {
    notify({ level: _level, title: 'T' });
    expect(lastOptions(_level).duration).toBe(_delay);
  });

  it('turns an unknown level into an information', () => {
    notify({ level: 'exotic' as NotificationLevel, title: 'T' });
    expect(toast.info).toHaveBeenCalledOnce();
  });
});

describe('notify content', () => {
  it('gives the title and the detail to the toast of its level', () => {
    notify({ level: 'warning', title: 'Boîte presque pleine', detail: '92 % utilisés.' });
    expect(vi.mocked(toast.warning).mock.calls[0]?.[0]).toBe('Boîte presque pleine');
    expect(lastOptions('warning').description).toBe('92 % utilisés.');
  });

  it('has no action button when the notification has none', () => {
    notify({ level: 'info', title: 'T' });
    expect(lastOptions('info').action).toBeUndefined();
  });

  it('runs the callback of the action when its button is pressed', () => {
    const onAction: () => void = vi.fn();
    notify({ level: 'success', title: 'T', action: { label: 'Annuler', onAction } });
    const action = lastOptions('success').action as { label: string; onClick: () => void };
    expect(action.label).toBe('Annuler');
    action.onClick();
    expect(onAction).toHaveBeenCalledOnce();
  });
});
