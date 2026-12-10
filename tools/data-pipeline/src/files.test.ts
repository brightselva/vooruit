import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MT5_HEADER } from '#core/market-data/normalise/mt5-row.ts';
import { SeriesBuilder } from '#core/market-data/normalise/series.ts';
import { discoverFiles, ingestFile } from './files.ts';
import { withTempDir } from './test-utils.ts';

const row = (time: string, extra = '1.09500\t1.09520\t1.09490\t1.09510\t42\t0\t3') => `2024.01.15\t${time}\t${extra}`;

describe('discoverFiles', () => {
  it('groups exports by symbol, sorts by start date and skips other csv files', () =>
    withTempDir(async (dir) => {
      await mkdir(join(dir, 'FOREX'));
      for (const name of [
        'EURUSD_M1_202601050001_202612022358.csv',
        'FOREX/EURUSD_M1_202301050000_202601022354.csv',
        'notes.csv',
        'readme.txt',
      ]) {
        await writeFile(join(dir, name), '');
      }
      const { bySymbol, skipped } = await discoverFiles(dir);
      expect(skipped).toEqual(['notes.csv']);
      expect(bySymbol.get('EURUSD')?.map((p) => p.split('/').pop())).toEqual([
        'EURUSD_M1_202301050000_202601022354.csv',
        'EURUSD_M1_202601050001_202612022358.csv',
      ]);
    }));
});

describe('ingestFile', () => {
  it('streams CRLF rows into the series', () =>
    withTempDir(async (dir) => {
      const path = join(dir, 'EURUSD_M1_1_2.csv');
      await writeFile(path, [MT5_HEADER, row('10:00:00'), row('10:01:00'), ''].join('\r\n'));
      const series = new SeriesBuilder();
      const result = await ingestFile(path, 5, series);
      expect(result).toEqual({ file: 'EURUSD_M1_1_2.csv', rows: 2, issues: [] });
      expect(series.build().n).toBe(2);
    }));

  it('reports a bad header and stops', () =>
    withTempDir(async (dir) => {
      const path = join(dir, 'a.csv');
      await writeFile(path, ['date,open', row('10:00:00')].join('\n'));
      const result = await ingestFile(path, 5, new SeriesBuilder());
      expect(result.issues).toEqual([expect.objectContaining({ rule: 'V-01', line: 1, file: 'a.csv' })]);
      expect(result.rows).toBe(0);
    }));

  it('reports row and ordering problems with line numbers and caps them at 10', () =>
    withTempDir(async (dir) => {
      const path = join(dir, 'a.csv');
      const bad = Array.from({ length: 15 }, () => row('10:00:00', 'x\t1\t1\t1\t1\t0\t0'));
      await writeFile(path, [MT5_HEADER, row('10:00:00'), row('10:00:00'), row('09:00:00'), ...bad].join('\n'));
      const result = await ingestFile(path, 5, new SeriesBuilder());
      expect(result.issues.slice(0, 3).map((i) => [i.line, i.rule])).toEqual([
        [3, 'V-06'],
        [4, 'V-06'],
        [5, 'V-02'],
      ]);
      expect(result.issues).toHaveLength(10);
    }));
});
