import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IconSwap, MorphIcon } from './morph-icon';
import { renderWithMotion } from './test-utils';

const paths = (container: HTMLElement) => [...container.querySelectorAll('path')].map((p) => p.getAttribute('d'));

describe('MorphIcon (M-05)', () => {
  it('starts in the first state', () => {
    const { container } = renderWithMotion(<MorphIcon name="playPause" toggled={false} />);
    expect(paths(container)[0]).toBe('M6 4 L12 7.5 L12 16.5 L6 20 Z');
  });

  it('with reduced motion, switches to the second state instantly', async () => {
    const { container, rerender } = renderWithMotion(<MorphIcon name="playPause" toggled={false} />, 'reduce');
    rerender(<MorphIcon name="playPause" toggled />);
    await waitFor(() => {
      expect(paths(container)).toEqual(['M6 4 L10 4 L10 20 L6 20 Z', 'M14 4 L18 4 L18 20 L14 20 Z']);
    });
  });

  it('IconSwap shows the current icon', () => {
    renderWithMotion(
      <IconSwap swapKey="a">
        <span>icon A</span>
      </IconSwap>,
    );
    expect(screen.getByText('icon A')).toBeInTheDocument();
  });
});
