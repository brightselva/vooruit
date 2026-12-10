import { act, renderHook } from '@testing-library/react';
import type { ExternalToast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UNDO_WINDOW_MS } from './tokens';
import { useUndoDelete } from './undo-delete';

const toastSpy = vi.hoisted(() => vi.fn<(message: string, options: ExternalToast) => void>());
vi.mock('sonner', () => ({ toast: toastSpy }));

const lastToast = () => toastSpy.mock.lastCall![1];
const clickUndo = () => {
  const action = lastToast().action;
  if (action && typeof action === 'object' && 'onClick' in action) action.onClick({} as never);
};

describe('useUndoDelete (M-11)', () => {
  beforeEach(() => {
    toastSpy.mockClear();
  });

  it('hides the item at once and shows a 6 s undo toast', () => {
    const { result } = renderHook(() => useUndoDelete({ onCommit: vi.fn() }));
    act(() => {
      result.current.remove('s1', 'Session deleted');
    });
    expect(result.current.isPending('s1')).toBe(true);
    expect(toastSpy).toHaveBeenCalledWith('Session deleted', expect.objectContaining({ duration: UNDO_WINDOW_MS }));
  });

  it('commits once when the timer ends', () => {
    const onCommit = vi.fn();
    const { result } = renderHook(() => useUndoDelete({ onCommit }));
    act(() => {
      result.current.remove('s1', 'Session deleted');
    });
    act(() => {
      lastToast().onAutoClose?.({ id: 1 });
      lastToast().onDismiss?.({ id: 1 });
    });
    expect(onCommit).toHaveBeenCalledExactlyOnceWith('s1');
    expect(result.current.isPending('s1')).toBe(false);
  });

  it('Undo restores the item and never commits', () => {
    const onCommit = vi.fn();
    const { result } = renderHook(() => useUndoDelete({ onCommit }));
    act(() => {
      result.current.remove('s1', 'Session deleted');
    });
    act(() => {
      clickUndo();
      lastToast().onAutoClose?.({ id: 1 });
    });
    expect(onCommit).not.toHaveBeenCalled();
    expect(result.current.isPending('s1')).toBe(false);
  });
});
