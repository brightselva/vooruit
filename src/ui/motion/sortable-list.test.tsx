import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SortableList } from './sortable-list';
import { renderWithMotion } from './test-utils';

const items = [{ id: 'EURUSD' }, { id: 'XAUUSD' }];

const renderList = (pref: 'full' | 'reduce') =>
  renderWithMotion(
    <SortableList
      items={items}
      onReorder={vi.fn()}
      handleLabel={(i) => `Reorder ${i.id}`}
      renderItem={(i) => <span>{i.id}</span>}
    />,
    pref,
  );

describe('SortableList (M-09)', () => {
  it('gives every row a keyboard-operable, labelled drag handle', () => {
    renderList('full');
    for (const { id } of items) {
      const handle = screen.getByRole('button', { name: `Reorder ${id}` });
      expect(handle).toHaveAttribute('aria-roledescription', 'sortable');
    }
  });

  it('drops CSS transitions when motion is reduced', () => {
    renderList('reduce');
    const row = screen.getByText('EURUSD').closest('li');
    expect(row?.style.transition).toBe('');
  });
});
