import { AnimatePresence, m, type Variants } from 'motion/react';
import type { ReactNode } from 'react';
import { useShouldReduceMotion } from './motion-preference';
import { duration, SLIDE_FORWARD_FROM, spring } from './tokens';

export type SlideDirection = 'forward' | 'back';

const OFFSET = 48;

/** Where content enters from, in px on the x axis. Exit goes the opposite way. */
export function enterOffset(direction: SlideDirection, forwardFrom: 'left' | 'right' = SLIDE_FORWARD_FROM): number {
  const forwardSign = forwardFrom === 'left' ? -1 : 1;
  return direction === 'forward' ? forwardSign * OFFSET : -forwardSign * OFFSET;
}

const slide: Variants = {
  enter: (d: SlideDirection) => ({ x: enterOffset(d), opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d: SlideDirection) => ({ x: -enterOffset(d), opacity: 0 }),
};

const fade: Variants = { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } };

type DirectionalSlideProps = {
  /** Changes when the content changes (step index, route key, date). */
  slideKey: string | number;
  direction: SlideDirection;
  children: ReactNode;
  className?: string;
};

/** M-07: forward and back slide in opposite directions; reduced motion becomes a short fade. */
export function DirectionalSlide({ slideKey, direction, children, className }: DirectionalSlideProps) {
  const reduce = useShouldReduceMotion();
  return (
    <div className={`relative overflow-hidden ${className ?? ''}`}>
      <AnimatePresence initial={false} mode="popLayout" custom={direction}>
        <m.div
          key={slideKey}
          custom={direction}
          variants={reduce ? fade : slide}
          initial="enter"
          animate="center"
          exit="exit"
          transition={reduce ? { duration: duration.fast } : { x: spring.smooth, opacity: { duration: duration.base } }}
        >
          {children}
        </m.div>
      </AnimatePresence>
    </div>
  );
}
