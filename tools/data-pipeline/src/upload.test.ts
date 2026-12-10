import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildDataset } from './build.ts';
import { writeSyntheticExports } from './synth.ts';
import { withTempDir } from './test-utils.ts';
import { uploadDataset, type R2Config } from './upload.ts';

const config: R2Config = {
  accountId: 'acct',
  bucket: 'vooruit-market-data',
  accessKeyId: 'AKIATEST',
  secretAccessKey: 'secret',
  endpoint: 'https://r2.test',
};

/** An in-memory stand-in for the R2 S3 endpoint. */
function fakeR2(options: { corruptGets?: boolean; failPutsAfter?: number } = {}) {
  const objects = new Map<string, { body: ArrayBuffer; headers: Headers }>();
  const log: string[] = [];
  let puts = 0;
  const fetchImpl = async (request: Request): Promise<Response> => {
    const key = decodeURIComponent(new URL(request.url).pathname.replace('/vooruit-market-data/', ''));
    log.push(`${request.method} ${key}`);
    expect(request.headers.get('authorization')).toMatch(
      /^AWS4-HMAC-SHA256 Credential=AKIATEST\/\d{8}\/auto\/s3\/aws4_request/,
    );
    if (request.method === 'PUT') {
      if (options.failPutsAfter !== undefined && puts++ >= options.failPutsAfter)
        return new Response('no', { status: 500 });
      objects.set(key, { body: await request.arrayBuffer(), headers: request.headers });
      return new Response(null, { status: 200 });
    }
    const found = objects.get(key);
    if (!found) return new Response('missing', { status: 404 });
    return new Response(options.corruptGets ? new ArrayBuffer(3) : found.body, { status: 200 });
  };
  return { objects, log, fetchImpl };
}

describe('uploadDataset', () => {
  let root = '';
  let dir = '';

  beforeAll(async () => {
    root = await mkdtemp(join(tmpdir(), 'vooruit-upload-'));
    await writeSyntheticExports(join(root, 'in'));
    const built = await buildDataset({
      input: join(root, 'in'),
      out: join(root, 'out'),
      version: '2024.01.1',
      licence: 'synthetic',
    });
    if (!built.ok) throw new Error(built.reason);
    dir = built.dir;
  }, 60_000);

  afterAll(() => rm(root, { recursive: true, force: true }));

  it('uploads every object signed, re-checks sha256 and switches current.json last', async () => {
    const r2 = fakeR2();
    const { objects } = await uploadDataset({ dir, config, fetchImpl: r2.fetchImpl });
    expect(objects).toBe(6); // manifest, timezone report, 2 quality reports, 2 partitions
    expect([...r2.objects.keys()].sort()).toEqual([
      'datasets/2024.01.1/forex/EURUSD/M1/2024-Q1.vbar.gz',
      'datasets/2024.01.1/manifest.json',
      'datasets/2024.01.1/metals/XAUUSD/M1/2024-Q1.vbar.gz',
      'datasets/2024.01.1/quality/EURUSD.json',
      'datasets/2024.01.1/quality/XAUUSD.json',
      'datasets/2024.01.1/quality/timezone.json',
      'datasets/current.json',
    ]);
    expect(r2.log.at(-1)).toBe('PUT datasets/current.json');
    expect(r2.log.filter((l) => l.startsWith('GET'))).toHaveLength(2);
    expect(new TextDecoder().decode(r2.objects.get('datasets/current.json')?.body)).toBe(
      '{"datasetVersion":"2024.01.1"}\n',
    );
    const partition = r2.objects.get('datasets/2024.01.1/forex/EURUSD/M1/2024-Q1.vbar.gz');
    expect(partition?.headers.get('content-type')).toBe('application/octet-stream');
    expect(partition?.headers.get('content-encoding')).toBeNull();
    expect(partition?.headers.get('cache-control')).toContain('immutable');
  });

  it('leaves current.json alone with makeCurrent false', async () => {
    const r2 = fakeR2();
    await uploadDataset({ dir, config, fetchImpl: r2.fetchImpl, makeCurrent: false });
    expect(r2.objects.has('datasets/current.json')).toBe(false);
  });

  it('does not switch current.json when the bucket copy differs from the manifest (T-SHA)', async () => {
    const r2 = fakeR2({ corruptGets: true });
    await expect(uploadDataset({ dir, config, fetchImpl: r2.fetchImpl })).rejects.toThrow('T-SHA failed');
    expect(r2.objects.has('datasets/current.json')).toBe(false);
  });

  it('stops on an upload error and does not switch current.json', async () => {
    const r2 = fakeR2({ failPutsAfter: 2 });
    await expect(uploadDataset({ dir, config, fetchImpl: r2.fetchImpl })).rejects.toThrow('failed: HTTP 500');
    expect(r2.objects.has('datasets/current.json')).toBe(false);
  });

  it('refuses a dataset whose licence is unresolved (LB-1)', async () => {
    await withTempDir(async (root) => {
      await writeSyntheticExports(join(root, 'in'));
      const built = await buildDataset({
        input: join(root, 'in'),
        out: join(root, 'out'),
        version: '2024.01.1',
        only: ['XAUUSD'],
      });
      if (!built.ok) throw new Error(built.reason);
      const r2 = fakeR2();
      await expect(uploadDataset({ dir: built.dir, config, fetchImpl: r2.fetchImpl })).rejects.toThrow('LB-1');
      expect(r2.log).toEqual([]);
    });
  }, 60_000);

  it('refuses a dataset that fails verification', async () => {
    await withTempDir(async (root) => {
      await writeSyntheticExports(join(root, 'in'));
      const built = await buildDataset({
        input: join(root, 'in'),
        out: join(root, 'out'),
        version: '2024.01.1',
        only: ['XAUUSD'],
        licence: 'synthetic',
      });
      if (!built.ok) throw new Error(built.reason);
      await rm(join(built.dir, 'metals/XAUUSD/M1/2024-Q1.vbar.gz'));
      await expect(uploadDataset({ dir: built.dir, config, fetchImpl: fakeR2().fetchImpl })).rejects.toThrow(
        'verification failed',
      );
    });
  }, 60_000);
});
