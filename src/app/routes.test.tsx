import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { MotionProvider } from '@/ui/motion/motion-provider';
import { TooltipProvider } from '@/ui/primitives/tooltip';
import { routes } from './routes';

const renderAt = (path: string) =>
  render(
    <MotionProvider>
      <TooltipProvider>
        <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
      </TooltipProvider>
    </MotionProvider>,
  );

describe('routes', () => {
  it.each([
    ['/login', 'Replay the market. Practise for free.'],
    ['/privacy', 'Privacy'],
    ['/terms', 'Terms'],
  ])('public route %s renders without the app shell', async (path, heading) => {
    renderAt(path);
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument();
  });

  it('protected index renders the layout shell', async () => {
    renderAt('/');
    expect(await screen.findByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Chart' })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo', { name: 'Account' })).toHaveTextContent('Simulated');
  });

  it('protected settings route', async () => {
    renderAt('/settings');
    expect(await screen.findByRole('heading', { name: 'Settings' })).toBeInTheDocument();
  });

  it('unknown paths show not found', async () => {
    renderAt('/nope');
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('registers the dev-only gallery in dev builds', () => {
    expect(routes.some((r) => r.path === '/__ui')).toBe(import.meta.env.DEV);
  });
});
