import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ExpandingIconButton } from './expanding-icon-button';
import { renderWithMotion } from './test-utils';

describe('ExpandingIconButton (M-06)', () => {
  it.each(['full', 'reduce'] as const)(
    'always has an accessible name and reveals the label on focus (%s)',
    async (pref) => {
      renderWithMotion(<ExpandingIconButton icon={<svg />} label="Trend line" />, pref);
      const button = screen.getByRole('button', { name: 'Trend line' });
      expect(button).not.toHaveTextContent('Trend line');

      await userEvent.tab();
      expect(button).toHaveFocus();
      expect(button).toHaveTextContent('Trend line');

      await userEvent.tab();
      await waitFor(() => {
        expect(button).not.toHaveTextContent('Trend line');
      });
    },
  );

  it('shows the label permanently when expanded', () => {
    renderWithMotion(<ExpandingIconButton icon={<svg />} label="Rectangle" expanded />);
    expect(screen.getByRole('button', { name: 'Rectangle' })).toHaveTextContent('Rectangle');
  });
});
