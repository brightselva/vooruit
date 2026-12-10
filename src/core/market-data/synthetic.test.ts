import { describe, expect, it } from 'vitest';
import { barsEqual } from './bars.ts';
import { classifyGaps, countGaps } from './normalise/gaps.ts';
import { checkHeader, parseRow } from './normalise/mt5-row.ts';
import { generateSyntheticBars, toMt5Csv, type SyntheticOptions } from './synthetic.ts';

const base: SyntheticOptions = {
  symbol: 'EURUSD',
  category: 'forex',
  digits: 5,
  from: Date.UTC(2023, 11, 25) / 1000,
  to: Date.UTC(2024, 0, 22) / 1000,
  seed: 7,
  startPoints: 110_000,
};

describe('synthetic data', () => {
  it('is deterministic per seed and differs between seeds', () => {
    expect(barsEqual(generateSyntheticBars(base), generateSyntheticBars(base))).toBe(true);
    expect(barsEqual(generateSyntheticBars(base), generateSyntheticBars({ ...base, seed: 8 }))).toBe(false);
  });

  it('has realistic structure: valid bars, weekends, a holiday, an outage and short gaps', () => {
    const bars = generateSyntheticBars(base);
    for (let i = 0; i < bars.n; i++) {
      expect(bars.l[i]).toBeLessThanOrEqual(Math.min(bars.o[i] ?? 0, bars.c[i] ?? 0));
      expect(bars.h[i]).toBeGreaterThanOrEqual(Math.max(bars.o[i] ?? 0, bars.c[i] ?? 0));
    }
    const counts = countGaps(classifyGaps(bars, 'forex'));
    expect(counts.weekend).toBeGreaterThanOrEqual(3);
    expect(counts.holiday).toBeGreaterThanOrEqual(1);
    expect(counts.missing).toBeGreaterThanOrEqual(1);
    expect(counts.no_ticks).toBeGreaterThan(10);
    expect(counts.daily_break).toBe(0);
  });

  it('metals pause daily', () => {
    const bars = generateSyntheticBars({
      ...base,
      symbol: 'XAUUSD',
      category: 'metals',
      digits: 2,
      startPoints: 200_000,
    });
    expect(countGaps(classifyGaps(bars, 'metals')).daily_break).toBeGreaterThan(10);
  });

  it('writes an MT5 CSV that the row parser reads back to the same bars', () => {
    const bars = generateSyntheticBars({ ...base, to: Date.UTC(2024, 0, 3) / 1000 });
    const [header, ...rows] = toMt5Csv(bars, 5).split('\r\n');
    expect(checkHeader(header ?? '').ok).toBe(true);
    expect(rows.pop()).toBe('');
    expect(rows).toHaveLength(bars.n);
    rows.forEach((line, i) => {
      const r = parseRow(line, 5);
      expect(r.ok && r.value).toMatchObject({
        t: bars.t[i],
        o: bars.o[i],
        h: bars.h[i],
        l: bars.l[i],
        c: bars.c[i],
        tv: bars.tv[i],
        sp: bars.sp[i],
      });
    });
  });

  it('formats prices with zero-padded decimals', () => {
    const bars = generateSyntheticBars({ ...base, digits: 0, startPoints: 50, to: base.from + 86_400 * 3 });
    expect(toMt5Csv(bars, 0)).not.toContain('.0');
  });
});
