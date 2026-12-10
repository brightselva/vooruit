import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildDataset } from './build.ts';
import { measureDataset } from './measure.ts';
import { writeSyntheticExports } from './synth.ts';
import { withTempDir } from './test-utils.ts';

describe('measureDataset', () => {
  it(
    'reports sizes, decode time and the delta-encoding trial',
    () =>
      withTempDir(async (dir) => {
        await writeSyntheticExports(join(dir, 'in'));
        const built = await buildDataset({
          input: join(dir, 'in'),
          out: join(dir, 'out'),
          version: '2024.01.1',
          licence: 'synthetic',
        });
        if (!built.ok) throw new Error(built.reason);
        const m = await measureDataset(built.dir, 1);
        expect(m.partitions).toBe(2);
        expect(m.totalGzBytes).toBeGreaterThan(m.maxGzBytes);
        expect(m.decodeMsMax).toBeGreaterThanOrEqual(m.decodeMsMedian);
        expect(m.sampleV1GzBytes).toBe(m.totalGzBytes);
        expect(m.sampleV2GzBytes).toBeGreaterThan(0);
      }),
    60_000,
  );
});
