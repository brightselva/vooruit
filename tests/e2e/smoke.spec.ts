import { expect, test } from '@playwright/test';

test('the app shell loads from the production build', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Chart' })).toBeVisible();
  await expect(page.getByRole('contentinfo', { name: 'Account' })).toContainText('Simulated');
  expect(errors).toEqual([]);
});

test('client-side routes fall back to the SPA', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Replay the market. Practise for free.' })).toBeVisible();
});

test('GET /api/health returns 200', async ({ request }) => {
  const res = await request.get('/api/health');
  expect(res.status()).toBe(200);
  expect(await res.json()).toEqual({ status: 'ok' });
});

test('unknown /api routes return a JSON 404, not the SPA', async ({ request }) => {
  const res = await request.get('/api/does-not-exist');
  expect(res.status()).toBe(404);
  expect(await res.json()).toMatchObject({ error: { code: 'NOT_FOUND' } });
});

test('security headers are served (SECURITY §8)', async ({ request }) => {
  const res = await request.get('/');
  const headers = res.headers();
  expect(headers['content-security-policy']).toContain("default-src 'self'");
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['strict-transport-security']).toContain('max-age=31536000');
});

test('the dev-only gallery is not in the production build', async ({ page }) => {
  await page.goto('/__ui');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});
