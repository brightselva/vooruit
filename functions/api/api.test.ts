import { describe, expect, it, vi } from 'vitest';
import type { Env } from '../_lib/env';
import { onRequest as notFound } from './[[path]]';
import { onRequest as middleware } from './_middleware';
import { onRequestGet as health } from './health';

const context = (overrides: Partial<EventContext<Env, string, Record<string, unknown>>> = {}) =>
  ({
    request: new Request('http://localhost/api/x'),
    next: () => Promise.resolve(new Response('ok')),
    ...overrides,
  }) as unknown as EventContext<Env, string, Record<string, unknown>>;

describe('GET /api/health', () => {
  it('returns 200 {status: ok}', async () => {
    const res = await health(context());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok' });
  });
});

describe('unknown /api route', () => {
  it('returns a JSON 404', async () => {
    const res = await notFound(context());
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: { code: 'NOT_FOUND', message: 'Unknown API route.' } });
  });
});

describe('api middleware', () => {
  it('passes responses through', async () => {
    const res = await middleware(context());
    expect(await res.text()).toBe('ok');
  });

  it('turns thrown errors into a 500 without leaking details', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const res = await middleware(context({ next: () => Promise.reject(new TypeError('secret detail')) }));
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: { code: 'INTERNAL', message: 'Something went wrong.' } });
    expect(JSON.stringify(log.mock.calls)).not.toContain('secret detail');
    log.mockRestore();
  });
});
