import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { motionStore } from '@/ui/motion/motion-preference';
import { SettingsPage } from './settings-page';

describe('SettingsPage motion toggle (UX-14)', () => {
  it('stores the chosen preference', async () => {
    motionStore.setState({ preference: 'system' });
    render(<SettingsPage />);
    expect(screen.getByRole('radio', { name: /Match my device/ })).toBeChecked();

    await userEvent.click(screen.getByRole('radio', { name: /Reduce motion/ }));
    expect(motionStore.getState().preference).toBe('reduce');
    expect(screen.getByRole('radio', { name: /Reduce motion/ })).toBeChecked();
  });
});
