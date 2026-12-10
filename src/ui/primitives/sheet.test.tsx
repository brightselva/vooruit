import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithMotion } from '@/ui/motion/test-utils';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from './sheet';

describe('Sheet (M-10)', () => {
  it.each(['full', 'reduce'] as const)('opens and closes (%s motion)', async (pref) => {
    renderWithMotion(
      <Sheet>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent side="left">
          <SheetTitle>Order</SheetTitle>
        </SheetContent>
      </Sheet>,
      pref,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(await screen.findByRole('dialog', { name: 'Order' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
