import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { manifestSchema } from '#core/schema/manifest.ts';
import { buildDataset } from './build.ts';
import { writeSyntheticExports } from './synth.ts';
import { withTempDir } from './test-utils.ts';
import { verifyDataset } from './verify.ts';

const generatedAt = new Date('2026-12-12T10:00:00.000Z');

describe('buildDataset on synthetic exports', () => {
  let outcome: Awaited<ReturnType<typeof buildDataset>>;
  let out = '';
  let input = '';

  beforeAll(async () => {
    out = await mkdirTemp('out');
    input = await mkdirTemp('in');
    await writeSyntheticExports(input);
    outcome = await buildDataset({ input, out, version: '2024.01.1', licence: 'synthetic', generatedAt });
  }, 60_000);

  it('produces a valid manifest with partitions, quality reports and a passing timezone report', async () => {
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    const onDisk = manifestSchema.parse(JSON.parse(await readFile(join(outcome.dir, 'manifest.json'), 'utf8')));
    expect(onDisk).toEqual(outcome.manifest);
    expect(onDisk).toMatchObject({
      datasetVersion: '2024.01.1',
      generatedAt: '2026-12-12T10:00:00Z',
      source: { provider: 'Synthetic test data', licence: { status: 'synthetic' } },
    });
    expect(onDisk.instruments.map((i) => [i.symbol, i.category, i.partitions.map((p) => p.id)])).toEqual([
      ['EURUSD', 'forex', ['forex/EURUSD/M1/2024-Q1']],
      ['XAUUSD', 'metals', ['metals/XAUUSD/M1/2024-Q1']],
    ]);
    const eur = onDisk.instruments[0]!;
    expect(eur.partitions[0]?.partial).toBe(true);
    expect(eur.partitions[0]?.bytes).toBeGreaterThan(1000);
    expect(eur.quality.gaps.weekend).toBeGreaterThanOrEqual(12);
    expect(eur.defaultSpreadPts).toBe(eur.spreadStats.p95);
    expect(onDisk.instruments[1]!.quality.gaps.daily_break).toBeGreaterThan(10);

    const report = JSON.parse(await readFile(join(outcome.dir, eur.quality.reportKey), 'utf8')) as {
      gapCounts: unknown;
      hardRules: Record<string, string>;
      gaps: unknown[];
    };
    expect(report.gapCounts).toEqual(eur.quality.gaps);
    expect(Object.values(report.hardRules)).toEqual(Array(9).fill('pass'));
    expect(report.gaps.length).toBeGreaterThan(100);
    const tz = JSON.parse(await readFile(join(outcome.dir, 'quality/timezone.json'), 'utf8')) as {
      checks: { passed: boolean }[];
      releaseGates: Record<string, { status: string }>;
    };
    expect(tz.checks.every((c) => c.passed)).toBe(true);
    expect(tz.releaseGates['T-TZ-REF']?.status).toBe('pending');
  });

  it('is reproducible: same input, same partition bytes', async () => {
    if (!outcome.ok) throw new Error('build failed');
    const again = await buildDataset({
      input,
      out: await mkdirTemp('out2'),
      version: '2024.01.1',
      licence: 'synthetic',
      generatedAt,
    });
    expect(again.ok && again.manifest).toEqual(outcome.manifest);
  }, 60_000);

  it('passes data:verify, and verify catches tampering and missing files', async () => {
    if (!outcome.ok) throw new Error('build failed');
    expect(await verifyDataset(outcome.dir)).toMatchObject({ ok: true, partitions: 2, errors: [] });
    const target = join(outcome.dir, 'forex/EURUSD/M1/2024-Q1.vbar.gz');
    const original = await readFile(target);
    const tampered = Buffer.from(original);
    tampered[tampered.length - 20] = (tampered[tampered.length - 20] ?? 0) ^ 0xff;
    await writeFile(target, tampered);
    expect((await verifyDataset(outcome.dir)).errors.join('\n')).toMatch(/sha256 differs/);
    expect((await verifyDataset(outcome.dir)).errors.join('\n')).toMatch(/not valid gzip|not a valid VBAR/);
    await writeFile(target, original.subarray(0, 10));
    expect((await verifyDataset(outcome.dir)).errors.join('\n')).toMatch(/size 10/);
    await writeFile(target, original);
    await writeFile(join(outcome.dir, 'quality/XAUUSD.json'), '');
    expect((await verifyDataset(outcome.dir)).ok).toBe(true);
  });

  it('refuses to overwrite an existing version', async () => {
    await expect(buildDataset({ input, out, version: '2024.01.1' })).rejects.toThrow('immutable');
  });

  it('restricts to --only symbols', async () => {
    const result = await buildDataset({
      input,
      out: await mkdirTemp('out3'),
      version: '2024.01.2',
      only: ['XAUUSD'],
      licence: 'cleared',
    });
    expect(result.ok && result.manifest.instruments.map((i) => i.symbol)).toEqual(['XAUUSD']);
    expect(result.ok && result.manifest.source.licence.status).toBe('cleared');
    expect(result.ok && result.tzChecks).toEqual([]);
  }, 60_000);
});

describe('buildDataset failures leave nothing behind', () => {
  it(
    'rejects hard-rule violations with file and line, and writes no dataset',
    () =>
      withTempDir(async (dir) => {
        const input = join(dir, 'in');
        await mkdir(input);
        await writeSyntheticExports(input);
        const path = join(input, 'EURUSD_M1_202401010000_202403292358.csv');
        const lines = (await readFile(path, 'utf8')).split('\r\n');
        lines[100] = (lines[100] ?? '').replace(/\t(\d+\.\d{5})\t/, (_m, price: string) => `\t${price}7\t`); // 6 decimals → V-03
        await writeFile(path, lines.join('\r\n'));
        await writeFile(join(input, 'ABCDEF_M1_1_2.csv'), '');
        const result = await buildDataset({
          input,
          out: join(dir, 'out'),
          version: '2024.01.1',
          only: ['EURUSD', 'ABCDEF'],
        });
        expect(result.ok).toBe(false);
        if (result.ok) return;
        expect(result.reason).toBe('hard validation rules failed');
        expect(result.issues).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ rule: 'V-03', line: 101 }),
            expect.objectContaining({ rule: 'V-01', file: 'ABCDEF' }),
          ]),
        );
        expect(await readdir(join(dir, 'out')).catch(() => [])).not.toContain('2024.01.1');
      }),
    60_000,
  );

  it(
    'fails the build when the timezone checks fail',
    () =>
      withTempDir(async (dir) => {
        // Plain random-walk data has no news spikes, so the timezone evidence is absent.
        await mkdir(join(dir, 'in'));
        const { generateSyntheticBars, toMt5Csv } = await import('#core/market-data/synthetic.ts');
        const from = Date.UTC(2024, 0, 1) / 1000;
        const bars = generateSyntheticBars({
          symbol: 'EURUSD',
          category: 'forex',
          digits: 5,
          from,
          to: from + 14 * 86_400,
          seed: 1,
          startPoints: 108_000,
        });
        await writeFile(join(dir, 'in', 'EURUSD_M1_1_2.csv'), toMt5Csv(bars, 5));
        const result = await buildDataset({ input: join(dir, 'in'), out: join(dir, 'out'), version: '2024.01.1' });
        expect(result.ok).toBe(false);
        expect(result.ok ? '' : result.reason).toContain('timezone checks failed');
      }),
    60_000,
  );

  it('fails when there is no input for the requested instruments', () =>
    withTempDir(async (dir) => {
      const result = await buildDataset({ input: dir, out: join(dir, 'out'), version: '2024.01.1' });
      expect(result).toMatchObject({ ok: false, reason: 'no input files for the requested instruments' });
    }));

  it(
    'merges overlapping exports, later export wins, and reports the overlap',
    () =>
      withTempDir(async (dir) => {
        await mkdir(join(dir, 'in'));
        await writeSyntheticExports(join(dir, 'in'));
        const text = await readFile(join(dir, 'in', 'XAUUSD_M1_202401010000_202403292358.csv'), 'utf8');
        const lines = text.split('\r\n').filter(Boolean);
        // The same export again, starting at row 5000: rows 5000.. overlap.
        await writeFile(
          join(dir, 'in', 'XAUUSD_M1_202401010000_202403292358.csv'),
          `${lines.slice(0, 6000).join('\r\n')}\r\n`,
        );
        await writeFile(
          join(dir, 'in', 'XAUUSD_M1_202402010000_202403292358.csv'),
          `${[lines[0], ...lines.slice(5000)].join('\r\n')}\r\n`,
        );
        const result = await buildDataset({
          input: join(dir, 'in'),
          out: join(dir, 'out'),
          version: '2024.01.1',
          only: ['XAUUSD'],
          licence: 'synthetic',
        });
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        const report = JSON.parse(await readFile(join(result.dir, 'quality/XAUUSD.json'), 'utf8')) as {
          overlaps: { droppedBars: number }[];
          bars: number;
        };
        expect(report.overlaps).toHaveLength(1);
        expect(report.overlaps[0]?.droppedBars).toBe(1000);
        expect(report.bars).toBe(lines.length - 1);
      }),
    60_000,
  );
});

async function mkdirTemp(name: string): Promise<string> {
  const { mkdtemp } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  return mkdtemp(join(tmpdir(), `vooruit-${name}-`));
}
