import { describe, expect, it } from 'vitest';
import { currentSchema, manifestSchema } from './manifest.ts';

const sessions = { zeroPct: 1, p50: 0, p95: 2 };
const instrument = {
  symbol: 'EURUSD',
  category: 'forex',
  digits: 5,
  point: 0.00001,
  pipSize: 0.0001,
  contractSize: 100000,
  baseCcy: 'EUR',
  quoteCcy: 'USD',
  minLot: 0.01,
  lotStep: 0.01,
  coverage: { from: '2023-01-04T22:00:00Z', to: '2026-12-02T21:58:00Z' },
  bars: 10,
  spreadStats: {
    zeroPct: 90.7,
    p50: 0,
    p95: 2,
    p99: 43,
    max: 200,
    sessions: { asia: sessions, london: sessions, overlap: sessions, lateNy: sessions },
  },
  defaultSpreadPts: 2,
  partitions: [
    {
      id: 'forex/EURUSD/M1/2023-Q1',
      from: '2023-01-04T22:00:00Z',
      to: '2023-03-31T20:59:00Z',
      bars: 10,
      bytes: 100,
      sha256: 'a'.repeat(64),
      partial: false,
    },
  ],
  quality: {
    ohlcViolations: 0,
    duplicates: 0,
    gaps: { weekend: 1, holiday: 0, daily_break: 0, no_ticks: 2, missing: 0 },
    flags: 0,
    reportKey: 'quality/EURUSD.json',
  },
};
const manifest = {
  schemaVersion: '1.0',
  datasetVersion: '2026.12.1',
  generatedAt: '2026-12-12T10:00:00Z',
  source: {
    provider: 'x',
    platform: 'y',
    priceBasis: 'bid',
    sourceTimezone: 'server',
    storedTimezone: 'UTC',
    licence: { status: 'pending-confirmation', note: 'LB-1' },
  },
  instruments: [instrument],
};

describe('manifest schema', () => {
  it('accepts a valid manifest and the current pointer', () => {
    expect(manifestSchema.safeParse(manifest).success).toBe(true);
    expect(currentSchema.safeParse({ datasetVersion: '2026.12.1' }).success).toBe(true);
  });

  it('rejects bad versions, hashes, unknown fields and non-bid prices', () => {
    expect(manifestSchema.safeParse({ ...manifest, datasetVersion: 'latest' }).success).toBe(false);
    expect(manifestSchema.safeParse({ ...manifest, extra: 1 }).success).toBe(false);
    expect(manifestSchema.safeParse({ ...manifest, source: { ...manifest.source, priceBasis: 'ask' } }).success).toBe(
      false,
    );
    const badHash = { ...instrument, partitions: [{ ...instrument.partitions[0], sha256: 'zz' }] };
    expect(manifestSchema.safeParse({ ...manifest, instruments: [badHash] }).success).toBe(false);
    expect(currentSchema.safeParse({ datasetVersion: '1' }).success).toBe(false);
  });
});
