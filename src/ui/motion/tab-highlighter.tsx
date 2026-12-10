import { m } from 'motion/react';
import { cn } from '@/ui/cn';
import { spring } from './tokens';

/** M-02: one highlighter per tab group, moved between tabs by its shared `layoutId`. */
export function TabHighlighter({ layoutId, className }: { layoutId: string; className?: string }) {
  return (
    <m.span
      aria-hidden
      layoutId={layoutId}
      transition={spring.snappy}
      className={cn('absolute inset-0 rounded-md border border-border bg-surface', className)}
    />
  );
}
