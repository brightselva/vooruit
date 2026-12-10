import { describe, expect, it } from 'vitest';
import { BarsBuilder } from './bars.ts';
import { partitionId, quarterBounds, quarterId, splitByQuarter } from './partition.ts';

const utc = (y: number, mo: number, d: number, h = 0, mi = 0) => Date.UTC(y, mo - 1, d, h, mi) / 1000;

describe('quarters', () => {
  it('names UTC quarters and finds their bounds', () => {
    expect(quarterId(utc(2024, 3, 31, 23, 59))).toBe('2024-Q1');
    expect(quarterId(utc(2024, 4, 1))).toBe('2024-Q2');
    expect(quarterId(utc(2026, 12, 2))).toBe('2026-Q4');
    expect(quarterBounds('2024-Q1')).toEqual({ start: utc(2024, 1, 1), end: utc(2024, 4, 1) });
    expect(quarterBounds('2024-Q4')).toEqual({ start: utc(2024, 10, 1), end: utc(2025, 1, 1) });
    expect(partitionId('forex', 'EURUSD', '2023-Q1')).toBe('forex/EURUSD/M1/2023-Q1');
  });

  it('splits a series at quarter boundaries without copying', () => {
    const b = new BarsBuilder();
    for (const t of [
      utc(2024, 3, 31, 23, 58),
      utc(2024, 3, 31, 23, 59),
      utc(2024, 4, 1),
      utc(2024, 4, 1, 0, 1),
      utc(2024, 7, 2),
    ]) {
      b.push({ t, o: 1, h: 1, l: 1, c: 1, tv: 1, sp: 0 });
    }
    const bars = b.build();
    const parts = splitByQuarter(bars);
    expect(parts.map((p) => [p.quarter, p.bars.n])).toEqual([
      ['2024-Q1', 2],
      ['2024-Q2', 2],
      ['2024-Q3', 1],
    ]);
    expect(parts[1]?.bars.t.buffer).toBe(bars.t.buffer);
  });
});
