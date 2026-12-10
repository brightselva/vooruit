import { useState } from 'react';
import { SORT_ANIMATION_MAX_ROWS } from './tokens';

/** Number of ids whose index changed between two orderings (ids only in one list count as moved). */
export function countMoved(previous: readonly string[], next: readonly string[]): number {
  const before = new Map(previous.map((id, i) => [id, i]));
  let moved = 0;
  next.forEach((id, i) => {
    if (before.get(id) !== i) moved += 1;
  });
  return moved;
}

/**
 * M-08 helper: returns the `layout` value for rows of a re-sorted list.
 * Animates only when at most SORT_ANIMATION_MAX_ROWS rows move; virtualised tables render
 * (and so animate) only their visible rows. Rows must be positioned with `top`, not `transform`.
 */
export function useRowReorderLayout(orderedIds: readonly string[]): 'position' | false {
  const [previous, setPrevious] = useState(orderedIds);
  const [layout, setLayout] = useState<'position' | false>('position');
  // Adjust state while rendering when the order changes (React docs: "storing information from previous renders").
  if (previous !== orderedIds) {
    setPrevious(orderedIds);
    setLayout(countMoved(previous, orderedIds) <= SORT_ANIMATION_MAX_ROWS ? 'position' : false);
  }
  return layout;
}
