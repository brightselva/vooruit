import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AnimatedNumber, countUpEnabled } from './animated-number';
import { renderWithMotion } from './test-utils';

describe('countUpEnabled (M-03 guard)', () => {
  it('counts up when paused or slow, not above 5 bars/s, never with reduced motion', () => {
    expect(countUpEnabled(false)).toBe(true);
    expect(countUpEnabled(false, 5)).toBe(true);
    expect(countUpEnabled(false, 6)).toBe(false);
    expect(countUpEnabled(true, 0)).toBe(false);
  });
});

describe('AnimatedNumber', () => {
  const wrapper = () => screen.getByTestId('n').firstElementChild;

  it('animates with full motion', () => {
    renderWithMotion(
      <p data-testid="n">
        <AnimatedNumber value={42} />
      </p>,
    );
    expect(wrapper()).toHaveAttribute('data-animated', 'true');
  });

  it('updates instantly with a tint when motion is reduced', () => {
    renderWithMotion(
      <p data-testid="n">
        <AnimatedNumber value={42} />
      </p>,
      'reduce',
    );
    expect(wrapper()).toHaveAttribute('data-animated', 'false');
    expect(wrapper()).toHaveClass('value-tint');
  });

  it('updates instantly during fast replay', () => {
    renderWithMotion(
      <p data-testid="n">
        <AnimatedNumber value={42} barsPerSecond={100} />
      </p>,
    );
    expect(wrapper()).toHaveAttribute('data-animated', 'false');
  });
});
