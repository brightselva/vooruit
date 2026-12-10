import NumberFlow, { type Format } from '@number-flow/react';
import { cn } from '@/ui/cn';
import { useShouldReduceMotion } from './motion-preference';
import { COUNT_UP_MAX_BARS_PER_SECOND } from './tokens';

type AnimatedNumberProps = {
  value: number;
  format?: Format;
  /** Current replay speed. Above the guard, values update instantly with a short tint (§3.3). */
  barsPerSecond?: number;
  className?: string;
};

export function countUpEnabled(reduceMotion: boolean, barsPerSecond = 0): boolean {
  return !reduceMotion && barsPerSecond <= COUNT_UP_MAX_BARS_PER_SECOND;
}

/** M-03: counts from the old value (0 on first mount) to the new one. Interruptible. */
export function AnimatedNumber({ value, format, barsPerSecond, className }: AnimatedNumberProps) {
  const animated = countUpEnabled(useShouldReduceMotion(), barsPerSecond);
  return (
    <span
      // Remounting restarts the CSS tint when values update instantly.
      key={animated ? 'flow' : value}
      data-animated={animated}
      className={cn('tabular-nums', !animated && 'value-tint', className)}
    >
      <NumberFlow value={value} animated={animated} {...(format && { format })} />
    </span>
  );
}
