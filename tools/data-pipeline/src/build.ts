import { createHash } from 'node:crypto';
import { mkdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { barsEqual, type Bars } from '#core/market-data/bars.ts';
import { INSTRUMENTS, type Instrument } from '#core/market-data/instruments.ts';
import { classifyGaps, countGaps, type Gap } from '#core/market-data/normalise/gaps.ts';
import { SeriesBuilder, type Overlap } from '#core/market-data/normalise/series.ts';
import { softFlags } from '#core/market-data/normalise/soft-rules.ts';
import { spreadStats } from '#core/market-data/normalise/spread-stats.ts';
import { partitionId, splitByQuarter } from '#core/market-data/partition.ts';
import { decodeVbar, encodeVbar } from '#core/market-data/vbar.ts';
import { manifestSchema, type Manifest, type ManifestInstrument } from '#core/schema/manifest.ts';
import { discoverFiles, ingestFile, type FileIssue } from './files.ts';
import { runTimezoneChecks, type TzCheck } from './tz-checks.ts';

export type LicenceStatus = Manifest['source']['licence']['status'];

export interface BuildOptions {
  input: string;
  out: string;
  version: string;
  /** Restrict the build to these symbols (development and tests). */
  only?: string[];
  licence?: LicenceStatus;
  generatedAt?: Date;
  log?: (message: string) => void;
}

export type BuildResult =
  | { ok: true; manifest: Manifest; tzChecks: TzCheck[]; dir: string }
  | { ok: false; issues: FileIssue[]; tzChecks: TzCheck[]; reason: string };

const LICENCE_NOTES: Record<LicenceStatus, string> = {
  'pending-confirmation': 'LB-1: redistribution rights unconfirmed. Local development only.',
  cleared: 'Written permission recorded (E00-S03).',
  synthetic: 'Generated test data, no licence needed.',
};

const iso = (t: number): string => new Date(t * 1000).toISOString().replace('.000Z', 'Z');
const sha256 = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');

async function writeFileDeep(path: string, data: string | Uint8Array): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, data);
}

async function exists(path: string): Promise<boolean> {
  return stat(path).then(
    () => true,
    () => false,
  );
}

interface Built {
  entry: ManifestInstrument;
  gaps: Gap[];
}

/** Encodes one instrument's bars into gzip VBAR partitions on disk and returns its manifest entry. */
async function writePartitions(
  root: string,
  version: string,
  inst: Instrument,
  bars: Bars,
  report: object,
  gaps: Gap[],
): Promise<Built> {
  const parts = splitByQuarter(bars);
  const partitions = [];
  for (const [index, part] of parts.entries()) {
    const partial = index === parts.length - 1;
    const encoded = encodeVbar(part.bars, { symbol: inst.symbol, digits: inst.digits, partial });
    const decoded = decodeVbar(encoded);
    // V-09: the written partition must decode to exactly the input bars.
    if (!decoded.ok || !barsEqual(decoded.value.bars, part.bars))
      throw new Error(`V-09 round trip failed for ${inst.symbol} ${part.quarter}`);
    const gz = gzipSync(encoded, { level: 9 });
    const id = partitionId(inst.category, inst.symbol, part.quarter);
    await writeFileDeep(join(root, `${id}.vbar.gz`), gz);
    partitions.push({
      id,
      from: iso(part.bars.t[0] ?? 0),
      to: iso(part.bars.t[part.bars.n - 1] ?? 0),
      bars: part.bars.n,
      bytes: gz.length,
      sha256: sha256(gz),
      partial,
    });
  }
  const spread = spreadStats(bars);
  const reportKey = `quality/${inst.symbol}.json`;
  await writeFileDeep(
    join(root, reportKey),
    `${JSON.stringify({ ...report, version, spreadStats: spread }, null, 1)}\n`,
  );
  const flags = report as { softFlags: { q01: { count: number }; q02: { count: number }; q03: { count: number } } };
  const { symbol, category, digits, point, pipSize, contractSize, baseCcy, quoteCcy, minLot, lotStep } = inst;
  return {
    gaps,
    entry: {
      symbol,
      category,
      digits,
      point,
      pipSize,
      contractSize,
      baseCcy,
      quoteCcy,
      minLot,
      lotStep,
      coverage: { from: iso(bars.t[0] ?? 0), to: iso(bars.t[bars.n - 1] ?? 0) },
      bars: bars.n,
      spreadStats: spread,
      defaultSpreadPts: spread.p95,
      partitions,
      quality: {
        ohlcViolations: 0, // V-04 is a hard rule: any violation fails the build, so a published dataset has none
        duplicates: 0, // V-06 likewise
        gaps: countGaps(gaps),
        flags: flags.softFlags.q01.count + flags.softFlags.q02.count + flags.softFlags.q03.count,
        reportKey,
      },
    },
  };
}

/** Parse → validate → UTC → merge → classify → partition → encode → manifest (market data spec §2). */
export async function buildDataset(opts: BuildOptions): Promise<BuildResult> {
  const log = opts.log ?? (() => undefined);
  const licence = opts.licence ?? 'pending-confirmation';
  const finalDir = join(opts.out, 'datasets', opts.version);
  if (await exists(finalDir))
    throw new Error(
      `Dataset version ${opts.version} already exists in ${opts.out}. Versions are immutable: pick a new one.`,
    );
  const work = `${finalDir}.partial`;
  await rm(work, { recursive: true, force: true });

  const { bySymbol, skipped } = await discoverFiles(opts.input);
  for (const name of skipped) log(`skipping ${name}: not a SYMBOL_M1_<from>_<to>.csv export`);
  const issues: FileIssue[] = [];
  const unknown = [...bySymbol.keys()].filter(
    (s) => !INSTRUMENTS.some((i) => i.symbol === s) && (opts.only?.includes(s) ?? true),
  );
  for (const symbol of unknown)
    issues.push({ rule: 'V-01', message: `no instrument metadata for ${symbol}`, file: symbol, line: 0 });

  const instruments: ManifestInstrument[] = [];
  let tzChecks: TzCheck[] = [];
  for (const inst of INSTRUMENTS) {
    const paths = bySymbol.get(inst.symbol);
    if (!paths || (opts.only && !opts.only.includes(inst.symbol))) continue;
    const started = Date.now();
    const series = new SeriesBuilder();
    const files: { name: string; rows: number }[] = [];
    for (const path of paths) {
      const result = await ingestFile(path, inst.digits, series);
      files.push({ name: result.file, rows: result.rows });
      issues.push(...result.issues);
    }
    if (issues.length > 0) continue;
    const bars = series.build();
    const gaps = classifyGaps(bars, inst.category);
    const overlaps: readonly Overlap[] = series.overlaps;
    if (inst.symbol === 'EURUSD') tzChecks = runTimezoneChecks(bars);
    const report = {
      symbol: inst.symbol,
      files,
      bars: bars.n,
      coverage: { from: iso(bars.t[0] ?? 0), to: iso(bars.t[bars.n - 1] ?? 0) },
      hardRules: Object.fromEntries(
        ['V-01', 'V-02', 'V-03', 'V-04', 'V-05', 'V-06', 'V-07', 'V-08', 'V-09'].map((r) => [r, 'pass']),
      ),
      overlaps,
      gapCounts: countGaps(gaps),
      gaps: gaps.map((g) => ({ from: g.from, to: g.to, minutes: g.minutes, class: g.cls })),
      softFlags: softFlags(bars),
    };
    const built = await writePartitions(
      work,
      opts.version,
      inst,
      bars,
      { ...report, q04Missing: countGaps(gaps).missing },
      gaps,
    );
    instruments.push(built.entry);
    log(
      `${inst.symbol}: ${bars.n} bars, ${built.entry.partitions.length} partitions, ${((Date.now() - started) / 1000).toFixed(1)} s`,
    );
  }

  const tzFailed = tzChecks.filter((c) => !c.passed);
  const reason =
    issues.length > 0
      ? 'hard validation rules failed'
      : tzFailed.length > 0
        ? `timezone checks failed: ${tzFailed.map((c) => c.id).join(', ')}`
        : instruments.length === 0
          ? 'no input files for the requested instruments'
          : '';
  if (reason) {
    await rm(work, { recursive: true, force: true });
    return { ok: false, issues, tzChecks, reason };
  }

  const manifest = manifestSchema.parse({
    schemaVersion: '1.0',
    datasetVersion: opts.version,
    generatedAt: (opts.generatedAt ?? new Date()).toISOString().replace(/\.\d{3}Z$/, 'Z'),
    source: {
      provider: licence === 'synthetic' ? 'Synthetic test data' : 'MT5 demo server (operator TBC)',
      platform: licence === 'synthetic' ? 'Generated by tools/data-pipeline' : 'MetaTrader 5 export',
      priceBasis: 'bid',
      sourceTimezone: 'server time = America/New_York + 7h',
      storedTimezone: 'UTC',
      licence: { status: licence, note: LICENCE_NOTES[licence] },
    },
    instruments,
  } satisfies Manifest);
  await writeFileDeep(join(work, 'manifest.json'), `${JSON.stringify(manifest, null, 1)}\n`);
  await writeFileDeep(
    join(work, 'quality', 'timezone.json'),
    `${JSON.stringify({ checks: tzChecks, releaseGates: { 'T-TZ-REF': { status: 'pending', note: 'E02-S01-T07' }, operatorStatement: { status: 'pending', note: 'E02-S01-T08' } } }, null, 1)}\n`,
  );
  await rename(work, finalDir);
  return { ok: true, manifest, tzChecks, dir: finalDir };
}
