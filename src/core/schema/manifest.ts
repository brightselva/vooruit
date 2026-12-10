import { z } from 'zod';

/** Dataset manifest, `datasets/<version>/manifest.json` (market data spec §6.3). Validated at every boundary. */
const iso = z.iso.datetime();
const gapCounts = z.strictObject({
  weekend: z.int().min(0),
  holiday: z.int().min(0),
  daily_break: z.int().min(0),
  no_ticks: z.int().min(0),
  missing: z.int().min(0),
});
const sessionSpread = z.strictObject({ zeroPct: z.number(), p50: z.number(), p95: z.number() });

const partition = z.strictObject({
  id: z.string().regex(/^[a-z]+\/[A-Z]{6}\/M1\/\d{4}-Q[1-4]$/),
  from: iso,
  to: iso,
  bars: z.int().positive(),
  bytes: z.int().positive(),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  partial: z.boolean(),
});

const manifestInstrument = z.strictObject({
  symbol: z.string().regex(/^[A-Z]{6}$/),
  category: z.enum(['forex', 'metals']),
  digits: z.int().min(0).max(8),
  point: z.number().positive(),
  pipSize: z.number().positive(),
  contractSize: z.number().positive(),
  baseCcy: z.string(),
  quoteCcy: z.string(),
  minLot: z.number().positive(),
  lotStep: z.number().positive(),
  coverage: z.strictObject({ from: iso, to: iso }),
  bars: z.int().positive(),
  spreadStats: z.strictObject({
    zeroPct: z.number(),
    p50: z.number(),
    p95: z.number(),
    p99: z.number(),
    max: z.number(),
    sessions: z.strictObject({
      asia: sessionSpread,
      london: sessionSpread,
      overlap: sessionSpread,
      lateNy: sessionSpread,
    }),
  }),
  /** The engine's default fixed spread: the overall p95 (engine spec §4.1). */
  defaultSpreadPts: z.int().min(0),
  partitions: z.array(partition).min(1),
  quality: z.strictObject({
    ohlcViolations: z.int().min(0),
    duplicates: z.int().min(0),
    gaps: gapCounts,
    flags: z.int().min(0),
    reportKey: z.string(),
  }),
});

export const manifestSchema = z.strictObject({
  schemaVersion: z.literal('1.0'),
  datasetVersion: z.string().regex(/^\d{4}\.\d{2}\.\d+$/),
  generatedAt: iso,
  source: z.strictObject({
    provider: z.string(),
    platform: z.string(),
    priceBasis: z.literal('bid'),
    sourceTimezone: z.string(),
    storedTimezone: z.literal('UTC'),
    licence: z.strictObject({ status: z.enum(['pending-confirmation', 'cleared', 'synthetic']), note: z.string() }),
  }),
  instruments: z.array(manifestInstrument).min(1),
});

/** `datasets/current.json`: points at the live version. */
export const currentSchema = z.strictObject({ datasetVersion: manifestSchema.shape.datasetVersion });

export type Manifest = z.infer<typeof manifestSchema>;
export type ManifestInstrument = z.infer<typeof manifestInstrument>;
