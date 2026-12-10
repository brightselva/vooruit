import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import { useEffect, type ReactNode } from 'react';
import { motionStore, type MotionPreference } from './motion-preference';

const REDUCED_MOTION = { system: 'user', reduce: 'always', full: 'never' } as const satisfies Record<
  MotionPreference,
  'user' | 'always' | 'never'
>;

/** Initial bundle carries only `domAnimation`. `LayoutMotion` adds layout and drag on demand. */
export function MotionProvider({ children }: { children: ReactNode }) {
  const preference = motionStore((s) => s.preference);

  // CSS-only patterns (skeletons, loaders) read this attribute.
  useEffect(() => {
    document.documentElement.dataset.motion = preference;
  }, [preference]);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion={REDUCED_MOTION[preference]}>{children}</MotionConfig>
    </LazyMotion>
  );
}

const loadDomMax = () => import('./dom-max').then((mod) => mod.domMax);

/** Wrap screens that use `layout`, `layoutId` or drag. Loads `domMax` as a separate chunk. */
export function LayoutMotion({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadDomMax} strict>
      {children}
    </LazyMotion>
  );
}
