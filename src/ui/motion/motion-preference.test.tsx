import { act, render, screen } from '@testing-library/react';
import { MotionConfigContext } from 'motion/react';
import { use } from 'react';
import { describe, expect, it } from 'vitest';
import { motionStore, resolveReducedMotion } from './motion-preference';
import { MotionProvider } from './motion-provider';

describe('resolveReducedMotion (UX-14)', () => {
  it.each([
    ['system', false, false],
    ['system', true, true],
    ['reduce', false, true],
    ['reduce', true, true],
    ['full', false, false],
    ['full', true, false],
  ] as const)('preference %s with OS reduce=%s → %s', (preference, system, expected) => {
    expect(resolveReducedMotion(preference, system)).toBe(expected);
  });
});

function ReducedMotionProbe() {
  return <p>{use(MotionConfigContext).reducedMotion}</p>;
}

describe('MotionProvider', () => {
  it.each([
    ['system', 'user'],
    ['reduce', 'always'],
    ['full', 'never'],
  ] as const)('maps %s to Motion reducedMotion=%s and the CSS data attribute', (preference, expected) => {
    motionStore.setState({ preference });
    render(
      <MotionProvider>
        <ReducedMotionProbe />
      </MotionProvider>,
    );
    expect(screen.getByText(expected)).toBeInTheDocument();
    expect(document.documentElement.dataset.motion).toBe(preference);
  });

  it('persists the preference', () => {
    act(() => {
      motionStore.getState().setPreference('reduce');
    });
    expect(localStorage.getItem('vooruit.motion')).toContain('"reduce"');
  });
});
