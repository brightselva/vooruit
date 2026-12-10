import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DirectionalSlide, enterOffset } from './directional-slide';
import { renderWithMotion } from './test-utils';

describe('enterOffset (M-07)', () => {
  it('forward enters from the left by default (owner request), back from the right', () => {
    expect(enterOffset('forward', 'left')).toBeLessThan(0);
    expect(enterOffset('back', 'left')).toBeGreaterThan(0);
  });

  it('flips with SLIDE_FORWARD_FROM = right', () => {
    expect(enterOffset('forward', 'right')).toBeGreaterThan(0);
    expect(enterOffset('back', 'right')).toBeLessThan(0);
  });
});

describe('DirectionalSlide', () => {
  it('with reduced motion, new content appears without a horizontal offset', () => {
    renderWithMotion(
      <DirectionalSlide slideKey={1} direction="forward">
        <p>Step 1</p>
      </DirectionalSlide>,
      'reduce',
    );
    const slide = screen.getByText('Step 1').parentElement;
    expect(slide?.style.transform ?? '').not.toMatch(/translateX\(-?\d/);
  });
});
