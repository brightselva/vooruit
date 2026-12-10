import { defineConfig, devices } from '@playwright/test';

const CI = Boolean(process.env.CI);

// Testing strategy §5/§9. `smoke` runs against the production build served by `wrangler pages dev`
// (Functions, _headers and _routes.json included). `gallery` runs against the Vite dev server,
// because /__ui exists only in dev builds.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { trace: 'retain-on-failure' },
  projects: [
    {
      name: 'smoke',
      testMatch: 'smoke.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:8788' },
    },
    {
      name: 'gallery',
      testMatch: 'gallery.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:5173' },
    },
  ],
  webServer: [
    {
      command: 'npx wrangler pages dev dist --port 8788',
      url: 'http://localhost:8788/api/health',
      reuseExistingServer: !CI,
      timeout: 120_000,
    },
    { command: 'npm run dev', url: 'http://localhost:5173', reuseExistingServer: !CI },
  ],
});
