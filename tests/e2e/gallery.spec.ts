import { expect, test, type Page } from '@playwright/test';

// E01-S04 acceptance: every pattern M-01…M-12 works, is interruptible and is correct with reduced motion.
const section = (page: Page, id: string) => page.getByTestId(id);

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test.describe(`gallery with prefers-reduced-motion: ${reducedMotion}`, () => {
    test.use({ reducedMotion });

    test.beforeEach(async ({ page }) => {
      await page.goto('/__ui');
      await expect(page.getByRole('heading', { name: 'UI gallery' })).toBeVisible();
      await expect(page.getByTestId('reduced-state')).toHaveText(
        `Reduced motion: ${reducedMotion === 'reduce' ? 'on' : 'off'}`,
      );
    });

    test('all twelve patterns and the primitives are present', async ({ page }) => {
      for (const id of ['primitives', 'm02', 'm03', 'm04', 'm05', 'm06', 'm07', 'm08', 'm09', 'm10', 'm11', 'm12']) {
        await expect(section(page, id)).toBeVisible();
      }
    });

    test('M-02 tabs and M-03 numbers', async ({ page }) => {
      await section(page, 'm02').getByRole('tab', { name: 'H1' }).click();
      await expect(section(page, 'm02').getByRole('tab', { name: 'H1' })).toHaveAttribute('data-state', 'active');
      const balance = section(page, 'm03').getByTestId('balance');
      const before = await balance.textContent();
      await section(page, 'm03').getByRole('button', { name: 'Change balance' }).click();
      await expect(balance).not.toHaveText(before ?? '');
    });

    test('M-04 card expands and closes, list keeps its scroll', async ({ page }) => {
      const list = section(page, 'm04').locator('.overflow-auto');
      await list.evaluate((el) => (el.scrollTop = 40));
      await section(page, 'm04')
        .getByRole('button', { name: /XAUUSD/ })
        .click();
      await expect(page.getByRole('dialog', { name: /XAUUSD/ })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      expect(await list.evaluate((el) => el.scrollTop)).toBe(40);
    });

    test('M-05 morph, M-06 label reveal, M-07 slides', async ({ page }) => {
      const play = section(page, 'm05').getByRole('button', { name: 'playPause' });
      await play.click();
      await expect(play).toHaveAttribute('aria-pressed', 'true');

      const tool = section(page, 'm06').getByRole('button', { name: 'Trend line' });
      await tool.focus();
      await expect(tool).toContainText('Trend line');

      // The outgoing step stays mounted while it slides out, so wait for it to leave.
      const step = section(page, 'm07').getByTestId('wizard-step');
      await section(page, 'm07').getByRole('button', { name: 'Next' }).click();
      await expect(step).toHaveCount(1);
      await expect(step).toHaveText('Step 2 of 4: Date range');
      await section(page, 'm07').getByRole('button', { name: 'Back' }).click();
      await expect(step).toHaveCount(1);
      await expect(step).toHaveText('Step 1 of 4: Instrument');
    });

    test('M-08 sorting guard and M-09 keyboard drag', async ({ page }) => {
      await expect(section(page, 'm08')).toContainText('Animation on');
      await section(page, 'm08').getByRole('button', { name: '200 rows' }).click();
      await section(page, 'm08').getByRole('button', { name: 'Sort by P/L' }).click();
      await expect(section(page, 'm08')).toContainText('Animation off');

      const handle = section(page, 'm09').getByRole('button', { name: 'Reorder EURUSD' });
      // Wait for each step to land before the next key: the keyboard sensor attaches asynchronously.
      await handle.focus();
      await page.keyboard.press('Space');
      await expect(handle).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('ArrowDown');
      await expect(page.getByText(/was moved over droppable area XAUUSD/)).toBeAttached();
      await page.keyboard.press('Space');
      await expect(section(page, 'm09').getByRole('listitem').first()).toContainText('XAUUSD');
    });

    test('M-10 sheet reverses when toggled mid-motion', async ({ page }) => {
      const trigger = section(page, 'm10').getByRole('button', { name: 'Open order sheet' });
      const sheet = page.getByRole('dialog', { name: 'Order' });
      await trigger.click();
      await page.keyboard.press('Escape');
      await trigger.click({ force: true }); // reopen while it is still sliding out
      await expect(sheet).toBeVisible();
      await expect(sheet).toHaveAttribute('data-state', 'open');
      await page.keyboard.press('Escape');
      await expect(sheet).toHaveCount(0);
    });

    test('M-11 delete with undo', async ({ page }) => {
      const item = section(page, 'm11').getByRole('listitem').filter({ hasText: 'XAUUSD' });
      await section(page, 'm11').getByRole('button', { name: 'Delete XAUUSD · Mar 2024' }).click();
      await expect(item).toHaveCount(0);
      await page.getByRole('button', { name: 'Undo' }).click();
      await expect(item).toHaveCount(1);
    });

    test('M-12 loader shows real segment progress', async ({ page }) => {
      await section(page, 'm12').getByRole('button', { name: 'Simulate download' }).click();
      await expect(section(page, 'm12').getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    });
  });
}

test('in-app setting overrides the OS preference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/__ui');
  await page.getByRole('radio', { name: 'full' }).click();
  await expect(page.getByTestId('reduced-state')).toHaveText('Reduced motion: off');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
});
