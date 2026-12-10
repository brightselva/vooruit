import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { BarsBuilder, type Bars } from '#core/market-data/bars.ts';
import { getInstrument } from '#core/market-data/instruments.ts';
import { classifyGaps, countGaps } from '#core/market-data/normalise/gaps.ts';
import { spreadStats } from '#core/market-data/normalise/spread-stats.ts';
import { quarterBounds, quarterId } from '#core/market-data/partition.ts';
import { decodeVbar } from '#core/market-data/vbar.ts';
import { manifestSchema, type Manifest } from '#core/schema/manifest.ts';

export interface VerifyResult {
  ok: boolean;
  errors: string[];
  partitions: number;
  bars: number;
}

const iso = (t: number): string => new Date(t * 1000).toISOString().replace('.000Z', 'Z');
function gunzip(bytes: Uint8Array): Uint8Array | null {
  try {
    return gunzipSync(bytes);
  } catch {
    return null;
  }
}

const readable = (path: string): Promise<boolean> =>
  readFile(path).then(
    () => true,
    () => false,
  );

/** Reads a built dataset back from disk and rechecks it from the bytes up: the data release tests (testing strategy §8). */
export async function verifyDataset(dir: string): Promise<VerifyResult> {
  const errors: string[] = [];
  const fail = (message: string): void => void errors.push(message);
  const parsed = manifestSchema.safeParse(JSON.parse(await readFile(join(dir, 'manifest.json'), 'utf8')));
  if (!parsed.success) return { ok: false, errors: [`manifest: ${parsed.error.message}`], partitions: 0, bars: 0 };
  const manifest: Manifest = parsed.data;
  let partitionCount = 0;
  let barCount = 0;

  for (const inst of manifest.instruments) {
    const meta = getInstrument(inst.symbol);
    if (!meta) {
      fail(`${inst.symbol}: unknown instrument`);
      continue;
    }
    const all = new BarsBuilder();
    let previousEnd = 0;
    let previousQuarter = '';
    for (const [index, p] of inst.partitions.entries()) {
      partitionCount++;
      const gz = await readFile(join(dir, `${p.id}.vbar.gz`)).catch(() => null);
      if (!gz) {
        fail(`${p.id}: file missing`);
        continue;
      }
      // T-SHA (local half): the stored bytes are the bytes the manifest describes.
      if (gz.length !== p.bytes) fail(`${p.id}: size ${gz.length} ≠ manifest ${p.bytes}`);
      if (createHash('sha256').update(gz).digest('hex') !== p.sha256) fail(`${p.id}: sha256 differs from the manifest`);
      const raw = gunzip(gz);
      const decoded = raw ? decodeVbar(raw) : null;
      if (!decoded) {
        fail(`${p.id}: not valid gzip`);
        continue;
      }
      if (!decoded.ok) {
        fail(`${p.id}: not a valid VBAR file (${decoded.error})`);
        continue;
      }
      const { header, bars } = decoded.value;
      const quarter = p.id.slice(-7);
      const bounds = quarterBounds(quarter);
      if (header.symbol !== inst.symbol || header.digits !== inst.digits)
        fail(`${p.id}: header symbol or digits differ from the manifest`);
      if (header.partial !== p.partial || p.partial !== (index === inst.partitions.length - 1))
        fail(`${p.id}: partial flag is wrong`);
      if (bars.n !== p.bars) fail(`${p.id}: ${bars.n} bars ≠ manifest ${p.bars}`);
      if (iso(header.firstTime) !== p.from || iso(header.lastTime) !== p.to)
        fail(`${p.id}: from/to differ from the manifest`);
      if (quarterId(header.firstTime) !== quarter || header.firstTime < bounds.start || header.lastTime >= bounds.end)
        fail(`${p.id}: bars fall outside the quarter`);
      if (previousQuarter !== '' && quarter <= previousQuarter) fail(`${p.id}: partitions are not in quarter order`);
      if (header.firstTime <= previousEnd) fail(`${p.id}: starts before the previous partition ends`);
      previousEnd = header.lastTime;
      previousQuarter = quarter;
      checkBars(p.id, bars, fail);
      for (let i = 0; i < bars.n; i++) {
        all.push({
          t: bars.t[i] ?? 0,
          o: bars.o[i] ?? 0,
          h: bars.h[i] ?? 0,
          l: bars.l[i] ?? 0,
          c: bars.c[i] ?? 0,
          tv: bars.tv[i] ?? 0,
          sp: bars.sp[i] ?? 0,
        });
      }
    }
    const bars = all.build();
    barCount += bars.n;
    // T-COV: coverage and bar counts agree with the bytes.
    if (bars.n !== inst.bars) fail(`${inst.symbol}: partition bars sum to ${bars.n}, manifest says ${inst.bars}`);
    if (
      bars.n > 0 &&
      (iso(bars.t[0] ?? 0) !== inst.coverage.from || iso(bars.t[bars.n - 1] ?? 0) !== inst.coverage.to)
    ) {
      fail(`${inst.symbol}: coverage differs from the first/last bar`);
    }
    if (JSON.stringify(countGaps(classifyGaps(bars, meta.category))) !== JSON.stringify(inst.quality.gaps))
      fail(`${inst.symbol}: gap counts differ from the manifest`);
    const spread = spreadStats(bars);
    if (JSON.stringify(spread) !== JSON.stringify(inst.spreadStats) || spread.p95 !== inst.defaultSpreadPts)
      fail(`${inst.symbol}: spread statistics differ from the manifest`);
    if (!(await readable(join(dir, inst.quality.reportKey))))
      fail(`${inst.symbol}: quality report ${inst.quality.reportKey} missing`);
  }
  return { ok: errors.length === 0, errors, partitions: partitionCount, bars: barCount };
}

/** V-04 / V-06 / V-07 on decoded data. Reports the first violation of a partition. */
function checkBars(where: string, bars: Bars, fail: (m: string) => void): void {
  for (let i = 0; i < bars.n; i++) {
    const [t, o, h, l, c] = [bars.t[i] ?? 0, bars.o[i] ?? 0, bars.h[i] ?? 0, bars.l[i] ?? 0, bars.c[i] ?? 0];
    if (l <= 0 || l > Math.min(o, c) || h < Math.max(o, c)) {
      fail(`${where}: OHLC violation at bar ${i}`);
      return;
    }
    if (t % 60 !== 0) {
      fail(`${where}: bar ${i} is not minute-aligned`);
      return;
    }
    if (i > 0 && t <= (bars.t[i - 1] ?? 0)) {
      fail(`${where}: bar ${i} is not after the previous bar`);
      return;
    }
  }
}
