import { useReducedMotion } from 'motion/react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** UX-14: the in-app setting overrides the OS preference either way. */
export type MotionPreference = 'system' | 'reduce' | 'full';

interface MotionState {
  preference: MotionPreference;
  setPreference: (preference: MotionPreference) => void;
}

// Persisted in localStorage until the Dexie settings store lands (E10-S02-T01).
export const motionStore = create<MotionState>()(
  persist((set) => ({ preference: 'system', setPreference: (preference) => set({ preference }) }), {
    name: 'vooruit.motion',
  }),
);

export function resolveReducedMotion(preference: MotionPreference, systemReduces: boolean): boolean {
  return preference === 'system' ? systemReduces : preference === 'reduce';
}

export function useShouldReduceMotion(): boolean {
  const preference = motionStore((s) => s.preference);
  const systemReduces = useReducedMotion() ?? false;
  return resolveReducedMotion(preference, systemReduces);
}
