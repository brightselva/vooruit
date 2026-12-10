import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { AwsClient } from 'aws4fetch';
import { manifestSchema } from '#core/schema/manifest.ts';
import { verifyDataset } from './verify.ts';

export interface R2Config {
  accountId: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  /** Overrides the R2 S3 endpoint (tests). */
  endpoint?: string;
}

export interface UploadOptions {
  /** `<out>/datasets/<version>` */
  dir: string;
  config: R2Config;
  /** Switch `datasets/current.json` to this version once every object is uploaded and re-verified. */
  makeCurrent?: boolean;
  fetchImpl?: (request: Request) => Promise<Response>;
  log?: (message: string) => void;
}

const CONCURRENCY = 8;

async function listFiles(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await listFiles(path)));
    else out.push(path);
  }
  return out.sort();
}

async function forEachLimited<T>(items: T[], run: (item: T) => Promise<void>): Promise<void> {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      for (let item = queue.shift(); item !== undefined; item = queue.shift()) await run(item);
    }),
  );
}

/**
 * Publishes a verified dataset to R2 over the S3 API (market data spec §9). Refuses while the data licence is
 * unresolved (LB-1), uploads every object, re-downloads each partition to check its sha256 (T-SHA) and only then
 * writes `datasets/current.json`.
 */
export async function uploadDataset(opts: UploadOptions): Promise<{ objects: number }> {
  const log = opts.log ?? (() => undefined);
  const manifest = manifestSchema.parse(JSON.parse(await readFile(join(opts.dir, 'manifest.json'), 'utf8')));
  if (manifest.source.licence.status === 'pending-confirmation') {
    throw new Error(
      'Refusing to upload: the data licence is unresolved (LB-1, E00-S03). Rebuild with --licence cleared once written permission exists.',
    );
  }
  const verified = await verifyDataset(opts.dir);
  if (!verified.ok) throw new Error(`Refusing to upload: verification failed:\n${verified.errors.join('\n')}`);

  const { accountId, bucket, accessKeyId, secretAccessKey } = opts.config;
  const client = new AwsClient({ accessKeyId, secretAccessKey, service: 's3', region: 'auto' });
  const base = opts.config.endpoint ?? `https://${accountId}.r2.cloudflarestorage.com`;
  const send = opts.fetchImpl ?? ((request: Request) => fetch(request));
  const call = async (key: string, init: RequestInit): Promise<Response> => {
    const response = await send(await client.sign(`${base}/${bucket}/${key}`, init));
    if (!response.ok) throw new Error(`R2 ${init.method ?? 'GET'} ${key} failed: HTTP ${response.status}`);
    return response;
  };

  const files = await listFiles(opts.dir);
  const keyOf = (path: string): string =>
    `datasets/${manifest.datasetVersion}/${relative(opts.dir, path).split('\\').join('/')}`;
  await forEachLimited(files, async (path) => {
    const key = keyOf(path);
    const isPartition = key.endsWith('.vbar.gz');
    await call(key, {
      method: 'PUT',
      body: await readFile(path),
      headers: {
        // The bytes are already gzip. No Content-Encoding, so the browser can hash them before decompressing.
        'content-type': isPartition ? 'application/octet-stream' : 'application/json',
        'cache-control': isPartition ? 'public, max-age=31536000, immutable' : 'public, max-age=3600',
      },
    });
    log(`uploaded ${key}`);
  });

  // T-SHA: every partition in the bucket matches the manifest.
  const partitions = manifest.instruments.flatMap((i) => i.partitions);
  await forEachLimited(partitions, async (p) => {
    const bytes = new Uint8Array(
      await (await call(`datasets/${manifest.datasetVersion}/${p.id}.vbar.gz`, { method: 'GET' })).arrayBuffer(),
    );
    if (createHash('sha256').update(bytes).digest('hex') !== p.sha256)
      throw new Error(`T-SHA failed: ${p.id} in the bucket differs from the manifest`);
  });
  log(`T-SHA passed for ${partitions.length} partitions`);

  if (opts.makeCurrent ?? true) {
    await call('datasets/current.json', {
      method: 'PUT',
      body: `${JSON.stringify({ datasetVersion: manifest.datasetVersion })}\n`,
      headers: { 'content-type': 'application/json', 'cache-control': 'no-cache' },
    });
    log(`datasets/current.json → ${manifest.datasetVersion}`);
  }
  return { objects: files.length };
}
