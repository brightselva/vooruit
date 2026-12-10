import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChartSkeleton, overallProgress, SegmentedProgress, type ProgressSegment } from './skeletons';

const segments: ProgressSegment[] = [
  { id: 'q1', label: '2025-Q1', progress: 1, state: 'done' },
  { id: 'q2', label: '2025-Q2', progress: 0.5, state: 'loading' },
  { id: 'q3', label: '2025-Q3', progress: 0, state: 'pending' },
  { id: 'q4', label: '2025-Q4', progress: 0, state: 'pending' },
];

describe('overallProgress', () => {
  it('averages real per-segment progress', () => {
    expect(overallProgress([])).toBe(0);
    expect(overallProgress(segments)).toBe(38);
  });
});

describe('M-12 loaders', () => {
  it('SegmentedProgress exposes real progress to assistive tech', () => {
    render(<SegmentedProgress segments={segments} label="Downloading EURUSD" />);
    expect(screen.getByRole('progressbar', { name: 'Downloading EURUSD' })).toHaveAttribute('aria-valuenow', '38');
  });

  it('ChartSkeleton is pure CSS: classes only, no inline animation from JS', () => {
    render(<ChartSkeleton />);
    const candles = screen.getByRole('status').querySelectorAll('.ghost-candle');
    expect(candles.length).toBeGreaterThan(10);
    // Reduced motion is handled in theme.css through [data-motion] and the media query.
    candles.forEach((c) => {
      expect((c as HTMLElement).style.animation).toBe('');
    });
  });
});
