import { AnimatePresence, m } from 'motion/react';
import type { ReactNode } from 'react';
import { useShouldReduceMotion } from './motion-preference';
import { duration, spring } from './tokens';

/**
 * M-05: each pair has the same path structure (same commands, same point count),
 * so Motion can interpolate `d` between the two states.
 */
const PAIRS = {
  // Filled. Play is split into two quads so it matches the two pause bars.
  playPause: {
    filled: true,
    a: ['M6 4 L12 7.5 L12 16.5 L6 20 Z', 'M12 7.5 L19 12 L19 12 L12 16.5 Z'],
    b: ['M6 4 L10 4 L10 20 L6 20 Z', 'M14 4 L18 4 L18 20 L14 20 Z'],
  },
  menuClose: {
    filled: false,
    a: ['M4 6 L20 6', 'M4 12 L20 12', 'M4 18 L20 18'],
    b: ['M6 6 L18 18', 'M12 12 L12 12', 'M6 18 L18 6'],
  },
  sortAscDesc: {
    filled: false,
    a: ['M12 19 L12 5', 'M6 11 L12 5 L18 11'],
    b: ['M12 5 L12 19', 'M6 13 L12 19 L18 13'],
  },
} as const;

export type MorphIconName = keyof typeof PAIRS;

type MorphIconProps = {
  name: MorphIconName;
  /** false = first state (play, menu, ascending), true = second (pause, close, descending). */
  toggled: boolean;
  className?: string;
};

export function MorphIcon({ name, toggled, className }: MorphIconProps) {
  const reduce = useShouldReduceMotion();
  const pair = PAIRS[name];
  const paths = toggled ? pair.b : pair.a;
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={className ?? 'size-4'}
      fill={pair.filled ? 'currentColor' : 'none'}
      stroke={pair.filled ? 'none' : 'currentColor'}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths.map((d, i) => (
        <m.path key={i} initial={false} animate={{ d }} transition={reduce ? { duration: 0 } : spring.snappy} />
      ))}
    </svg>
  );
}

/** M-05 fallback for icons without a morphable pair: rotate + scale crossfade. */
export function IconSwap({ swapKey, children }: { swapKey: string; children: ReactNode }) {
  return (
    <span className="relative inline-flex">
      <AnimatePresence initial={false} mode="popLayout">
        <m.span
          key={swapKey}
          className="inline-flex"
          initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
          transition={{ duration: duration.base }}
        >
          {children}
        </m.span>
      </AnimatePresence>
    </span>
  );
}
