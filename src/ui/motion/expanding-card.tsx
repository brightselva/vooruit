import { AnimatePresence, m } from 'motion/react';
import { Dialog } from 'radix-ui';
import { useId, useState, type ReactNode } from 'react';
import { cn } from '@/ui/cn';
import { duration, spring } from './tokens';

type ExpandingCardProps = {
  /** Shown in the list. Also the accessible name of the card button. */
  title: string;
  summary: ReactNode;
  detail: ReactNode;
  className?: string;
};

/**
 * M-04: the card grows into a detail overlay through a shared `layoutId` and shrinks back on close.
 * The overlay is fixed-position, so the list underneath keeps its scroll position.
 * Needs `LayoutMotion` above it.
 */
export function ExpandingCard({ title, summary, detail, className }: ExpandingCardProps) {
  const [open, setOpen] = useState(false);
  const layoutId = useId();
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <m.button
          layoutId={layoutId}
          transition={spring.smooth}
          className={cn(
            'w-full rounded-lg border border-border bg-surface p-4 text-left outline-none hover:bg-surface-2 focus-visible:ring-[3px] focus-visible:ring-ring/60',
            className,
          )}
        >
          <m.span layout="position" className="block font-medium">
            {title}
          </m.span>
          <m.span layout="position" className="mt-1 block text-sm text-muted-foreground">
            {summary}
          </m.span>
        </m.button>
      </Dialog.Trigger>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <m.div
                className="fixed inset-0 z-50 bg-black/60"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: duration.base }}
              />
            </Dialog.Overlay>
            <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
              <Dialog.Content asChild forceMount>
                <m.div
                  layoutId={layoutId}
                  transition={spring.smooth}
                  className="pointer-events-auto w-full max-w-lg rounded-lg border border-border bg-surface p-6 outline-none"
                >
                  <m.div layout="position">
                    <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
                    <Dialog.Description className="mt-1 text-sm text-muted-foreground">{summary}</Dialog.Description>
                  </m.div>
                  <m.div
                    className="mt-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { delay: duration.fast } }}
                    exit={{ opacity: 0, transition: { duration: duration.fast } }}
                  >
                    {detail}
                  </m.div>
                </m.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
