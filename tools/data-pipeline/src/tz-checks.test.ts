import { describe, expect, it } from 'vitest';
import { BarsBuilder, type Bars } from '#core/market-data/bars.ts';
import { generateSyntheticBars } from '#core/market-data/synthetic.ts';
import { newsSpikes } from './synth.ts';
import { runTimezoneChecks } from './tz-checks.ts';

const from = Date.UTC(2023, 0, 1) / 1000;
const to = Date.UTC(2025, 11, 31) / 1000;
const eurusd = () =>
  generateSyntheticBars({
    symbol: 'EURUSD',
    category: 'forex',
    digits: 5,
    from,
    to,
    seed: 3,
    startPoints: 108_000,
    spikes: newsSpikes(from, to),
  });

function shifted(bars: Bars, seconds: number): Bars {
  const b = new BarsBuilder();
  for (let i = 0; i < bars.n; i++)
    b.push({
      t: (bars.t[i] ?? 0) + seconds,
      o: bars.o[i] ?? 0,
      h: bars.h[i] ?? 0,
      l: bars.l[i] ?? 0,
      c: bars.c[i] ?? 0,
      tv: bars.tv[i] ?? 0,
      sp: bars.sp[i] ?? 0,
    });
  return b.build();
}

describe('runTimezoneChecks', () => {
  const bars = eurusd();

  it('passes on correctly converted data covering summer, winter, DST switches and FOMC weeks', () => {
    const checks = runTimezoneChecks(bars);
    expect(checks.map((c) => [c.id, c.passed])).toEqual([
      ['T-TZ-1', true],
      ['T-TZ-2', true],
      ['T-TZ-3', true],
      ['T-TZ-4', true],
      ['T-TZ-5', true],
    ]);
    expect(checks[3]?.detail).toMatch(/^24\/24 meetings \(\d+\/\d+ in US\/EU mismatch weeks\)$/);
    expect(checks[2]?.detail).toBe('6/6 switches');
  });

  it('fails when every timestamp is one hour off (a wrong server-offset rule)', () => {
    for (const hour of [1, -1]) {
      const checks = runTimezoneChecks(shifted(bars, hour * 3600));
      expect(checks.filter((c) => !c.passed).map((c) => c.id)).toEqual(
        expect.arrayContaining(['T-TZ-1', 'T-TZ-2', 'T-TZ-3', 'T-TZ-4']),
      );
    }
  });

  it('T-TZ-5 flags unordered or misaligned bars', () => {
    const b = new BarsBuilder();
    for (const t of [60, 120, 120, 150]) b.push({ t, o: 1, h: 1, l: 1, c: 1, tv: 1, sp: 0 });
    const check = runTimezoneChecks(b.build()).find((c) => c.id === 'T-TZ-5');
    expect(check).toMatchObject({ passed: false, detail: '2 violations in 4 bars' });
  });

  it('does not pass vacuously on data with no events', () => {
    const b = new BarsBuilder();
    for (let i = 0; i < 10; i++)
      b.push({ t: Date.UTC(2024, 5, 3) / 1000 + i * 60, o: 1, h: 1, l: 1, c: 1, tv: 1, sp: 0 });
    const checks = runTimezoneChecks(b.build());
    expect(checks.filter((c) => !c.passed).map((c) => c.id)).toEqual(['T-TZ-1', 'T-TZ-2', 'T-TZ-3', 'T-TZ-4']);
  });
});
