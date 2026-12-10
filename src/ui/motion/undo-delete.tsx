import { useState } from 'react';
import { toast } from 'sonner';
import { CountdownRing } from './countdown-ring';
import { UNDO_WINDOW_MS } from './tokens';

type UndoDeleteOptions = {
  /** Called once the undo window closes without Undo. Do the real delete here. */
  onCommit: (id: string) => void;
};

/**
 * M-11 / UX-12: soft delete. The item is hidden at once, a toast offers Undo with a countdown ring,
 * and `onCommit` runs only when the window closes (timer or dismiss) without Undo.
 * Render hidden items through AnimatePresence + `layout` so they animate out and back.
 */
export function useUndoDelete({ onCommit }: UndoDeleteOptions) {
  const [pending, setPending] = useState<ReadonlySet<string>>(() => new Set());

  const release = (id: string) =>
    setPending((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });

  const remove = (id: string, message: string) => {
    setPending((current) => new Set(current).add(id));
    let settled = false;
    const commit = () => {
      if (settled) return;
      settled = true;
      release(id);
      onCommit(id);
    };
    toast(message, {
      duration: UNDO_WINDOW_MS,
      icon: <CountdownRing />,
      action: {
        label: 'Undo',
        onClick: () => {
          if (settled) return;
          settled = true;
          release(id);
        },
      },
      onAutoClose: commit,
      onDismiss: commit,
    });
  };

  return { isPending: (id: string) => pending.has(id), remove };
}
