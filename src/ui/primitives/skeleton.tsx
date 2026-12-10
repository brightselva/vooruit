import type { ComponentProps } from 'react';
import { cn } from '@/ui/cn';

/** M-12: CSS-only shimmer (`.shimmer` in theme.css). Size it to match the final layout. */
function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="skeleton" className={cn('shimmer rounded-md bg-surface-2', className)} {...props} />;
}

export { Skeleton };
