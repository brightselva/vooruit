import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { countMoved, useRowReorderLayout } from './animated-rows';

const ids = (n: number) => Array.from({ length: n }, (_, i) => `r${i}`);

describe('countMoved', () => {
  it('counts rows whose index changed', () => {
    expect(countMoved(['a', 'b', 'c'], ['a', 'b', 'c'])).toBe(0);
    expect(countMoved(['a', 'b', 'c'], ['b', 'a', 'c'])).toBe(2);
    expect(countMoved(['a', 'b'], ['a', 'b', 'c'])).toBe(1);
  });
});

describe('useRowReorderLayout (M-08)', () => {
  it('animates small reorders and skips when more than 300 rows move', () => {
    const { result, rerender } = renderHook(({ order }) => useRowReorderLayout(order), {
      initialProps: { order: ids(1000) },
    });
    expect(result.current).toBe('position');

    rerender({ order: ids(1000).reverse() });
    expect(result.current).toBe(false);

    const few = ids(1000).reverse();
    [few[0], few[1]] = [few[1]!, few[0]!];
    rerender({ order: few });
    expect(result.current).toBe('position');
  });
});
