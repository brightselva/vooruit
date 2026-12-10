import { AnimatePresence, m } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import { buttonVariants } from '@/ui/primitives/button';
import { cn } from '@/ui/cn';
import { duration, spring } from './tokens';

type ExpandingIconButtonProps = {
  icon: ReactNode;
  label: string;
  onClick?: () => void;
  /** Wide toolbars show the label all the time (also the touch fallback). */
  expanded?: boolean;
  disabled?: boolean;
  className?: string;
};

const LONG_PRESS_MS = 500;

/**
 * M-06: icon only; the label appears on hover, focus or long-press, and the width follows through
 * `layout` (transforms only). The label is always the accessible name. Needs `LayoutMotion` above it.
 */
export function ExpandingIconButton({
  icon,
  label,
  onClick,
  expanded = false,
  disabled,
  className,
}: ExpandingIconButtonProps) {
  const [revealed, setRevealed] = useState(false);
  const pressTimer = useRef<number | undefined>(undefined);
  const showLabel = expanded || revealed;

  const cancelPress = () => {
    window.clearTimeout(pressTimer.current);
  };

  return (
    <m.button
      type="button"
      layout
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      onHoverStart={() => setRevealed(true)}
      onHoverEnd={() => setRevealed(false)}
      onFocus={() => setRevealed(true)}
      onBlur={() => setRevealed(false)}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch') pressTimer.current = window.setTimeout(() => setRevealed(true), LONG_PRESS_MS);
      }}
      onPointerUp={cancelPress}
      onPointerCancel={cancelPress}
      whileTap={{ scale: 0.96 }}
      transition={spring.snappy}
      style={{ borderRadius: 8 }}
      className={cn(
        buttonVariants({ variant: 'ghost', size: 'icon' }),
        'w-auto min-w-9 overflow-hidden px-2.5',
        className,
      )}
    >
      <m.span layout="position" className="flex shrink-0">
        {icon}
      </m.span>
      <AnimatePresence initial={false} mode="popLayout">
        {showLabel && (
          <m.span
            key="label"
            aria-hidden
            className="pr-1"
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -4 }}
            transition={{ duration: duration.fast }}
          >
            {label}
          </m.span>
        )}
      </AnimatePresence>
    </m.button>
  );
}
