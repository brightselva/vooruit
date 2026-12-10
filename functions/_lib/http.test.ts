import { describe, expect, it } from 'vitest';
import { apiError, json } from './http';

describe('json', () => {
  it('serialises the body with JSON and no-store headers', async () => {
    const res = json({ a: 1 });
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('application/json; charset=utf-8');
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(await res.json()).toEqual({ a: 1 });
  });

  it('keeps a caller-provided status and Cache-Control', () => {
    const res = json({}, { status: 201, headers: { 'Cache-Control': 'private, max-age=3600' } });
    expect(res.status).toBe(201);
    expect(res.headers.get('Cache-Control')).toBe('private, max-age=3600');
  });
});

describe('apiError', () => {
  it.each([
    ['BAD_REQUEST', 400],
    ['UNAUTHORIZED', 401],
    ['FORBIDDEN', 403],
    ['NOT_FOUND', 404],
    ['RATE_LIMITED', 429],
    ['INTERNAL', 500],
  ] as const)('maps %s to HTTP %i with the standard shape', async (code, status) => {
    const res = apiError(code, 'msg');
    expect(res.status).toBe(status);
    expect(await res.json()).toEqual({ error: { code, message: 'msg' } });
  });
});
