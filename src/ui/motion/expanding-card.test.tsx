import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ExpandingCard } from './expanding-card';
import { renderWithMotion } from './test-utils';

describe('ExpandingCard (M-04)', () => {
  it.each(['full', 'reduce'] as const)('opens a detail dialog and closes it with Escape (%s motion)', async (pref) => {
    renderWithMotion(<ExpandingCard title="EURUSD · Q1" summary="12 trades" detail={<p>Win rate 58%</p>} />, pref);
    await userEvent.click(screen.getByRole('button', { name: /EURUSD · Q1/ }));
    expect(await screen.findByRole('dialog', { name: 'EURUSD · Q1' })).toBeInTheDocument();
    expect(screen.getByText('Win rate 58%')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    // jsdom can't measure layout, so the shared-element exit never finishes here; the dialog is closed
    // and on its way out. The Playwright gallery test checks it fully leaves the page.
    await waitFor(() => {
      expect(screen.queryByRole('dialog')?.dataset.state ?? 'closed').toBe('closed');
    });
  });
});
