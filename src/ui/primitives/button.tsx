import { cva, type VariantProps } from 'class-variance-authority';
import { m, type HTMLMotionProps } from 'motion/react';
import { Slot } from 'radix-ui';
import { cn } from '@/ui/cn';
import { spring } from '@/ui/motion/tokens';

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 disabled:pointer-events-none disabled:opacity-50 aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        buy: 'bg-buy text-bg hover:bg-buy/90',
        sell: 'bg-sell text-bg hover:bg-sell/90',
        destructive: 'bg-destructive/70 text-fg hover:bg-destructive/80',
        outline: 'border border-input bg-surface hover:bg-surface-2',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-surface-2',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2 has-[>svg]:px-3',
        sm: 'h-8 gap-1.5 px-3 has-[>svg]:px-2.5',
        lg: 'h-10 px-6 has-[>svg]:px-4',
        icon: 'size-9',
        'icon-sm': 'size-8',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

const MotionSlot = m.create(Slot.Root);

type ButtonProps = HTMLMotionProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

/** M-01: every button shrinks a little on press and springs back. */
function Button({ className, variant = 'default', size = 'default', asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? MotionSlot : m.button;
  return (
    <Comp
      data-slot="button"
      whileTap={{ scale: 0.96 }}
      transition={spring.snappy}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
