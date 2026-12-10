import type { Transition } from 'motion/react';

// UI design system §3.1: springs at stiffness 400–600, damping 30–40; tweens 120–300 ms.
export const spring = {
  snappy: { type: 'spring', stiffness: 550, damping: 35 },
  smooth: { type: 'spring', stiffness: 400, damping: 40 },
} as const satisfies Record<string, Transition>;

export const duration = { fast: 0.12, base: 0.2 } as const;

// M-07 (owner request, ISS-006): forward navigation enters from the left.
// Flip to 'right' if the usability test (E12-S03-T04) prefers the common convention.
export const SLIDE_FORWARD_FROM: 'left' | 'right' = 'left';

// §3.3: count-ups (M-03) switch off when replay runs faster than this.
export const COUNT_UP_MAX_BARS_PER_SECOND = 5;

// M-08: skip row animation when more rows than this move at once.
export const SORT_ANIMATION_MAX_ROWS = 300;

// M-11 / UX-12: a delete stays soft for this long.
export const UNDO_WINDOW_MS = 6000;
