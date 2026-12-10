import { XIcon } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { Dialog as SheetPrimitive } from 'radix-ui';
import { createContext, use, useState, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/ui/cn';
import { duration, spring } from '@/ui/motion/tokens';

const SheetOpenContext = createContext(false);

type SheetProps = {
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/** Tracks `open` so the content can animate out with a spring (M-10) instead of unmounting at once. */
function Sheet({ children, open, defaultOpen = false, onOpenChange }: SheetProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const current = open ?? uncontrolled;
  return (
    <SheetOpenContext value={current}>
      <SheetPrimitive.Root
        open={current}
        onOpenChange={(next) => {
          setUncontrolled(next);
          onOpenChange?.(next);
        }}
      >
        {children}
      </SheetPrimitive.Root>
    </SheetOpenContext>
  );
}

const SheetTrigger = SheetPrimitive.Trigger;
const SheetClose = SheetPrimitive.Close;

const OFFSCREEN = {
  left: { x: '-100%' },
  right: { x: '100%' },
  top: { y: '-100%' },
  bottom: { y: '100%' },
} as const;

const SIDE_CLASS = {
  left: 'inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm',
  right: 'inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm',
  top: 'inset-x-0 top-0 border-b',
  bottom: 'inset-x-0 bottom-0 border-t',
} as const;

type SheetContentProps = { className?: string; children: ReactNode; side?: keyof typeof OFFSCREEN };

/**
 * M-10: spring transform in and out. Reopening mid-exit reverses from the current position,
 * because AnimatePresence re-enters the same element.
 */
function SheetContent({ className, children, side = 'right' }: SheetContentProps) {
  const open = use(SheetOpenContext);
  return (
    <AnimatePresence>
      {open && (
        <SheetPrimitive.Portal forceMount>
          <SheetPrimitive.Overlay asChild forceMount>
            <m.div
              className="fixed inset-0 z-50 bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: duration.base }}
            />
          </SheetPrimitive.Overlay>
          <SheetPrimitive.Content asChild forceMount>
            <m.div
              data-slot="sheet-content"
              className={cn('fixed z-50 flex flex-col gap-4 bg-surface outline-none', SIDE_CLASS[side], className)}
              initial={OFFSCREEN[side]}
              animate={{ x: 0, y: 0 }}
              exit={OFFSCREEN[side]}
              transition={spring.smooth}
            >
              {children}
              <SheetPrimitive.Close
                aria-label="Close"
                className="absolute top-4 right-4 rounded-sm opacity-70 transition-opacity outline-none hover:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/60"
              >
                <XIcon className="size-4" />
              </SheetPrimitive.Close>
            </m.div>
          </SheetPrimitive.Content>
        </SheetPrimitive.Portal>
      )}
    </AnimatePresence>
  );
}

function SheetHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex flex-col gap-1.5 p-4', className)} {...props} />;
}

function SheetTitle({ className, ...props }: ComponentProps<typeof SheetPrimitive.Title>) {
  return <SheetPrimitive.Title className={cn('font-semibold text-foreground', className)} {...props} />;
}

function SheetDescription({ className, ...props }: ComponentProps<typeof SheetPrimitive.Description>) {
  return <SheetPrimitive.Description className={cn('text-sm text-muted-foreground', className)} {...props} />;
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetDescription };
