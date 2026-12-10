import { describe, expect, it } from 'vitest';
import { BarsBuilder } from '../bars.ts';
import { classifyGap, classifyGaps, countGaps } from './gaps.ts';

const utc = (y: number, mo: number, d: number, h: number, mi = 0) => Date.UTC(y, mo - 1, d, h, mi) / 1000;

describe('classifyGap', () => {
  it('weekend: Friday close to Sunday open', () => {
    expect(classifyGap(utc(2024, 1, 12, 21, 59), utc(2024, 1, 14, 22, 0), 'forex')).toBe('weekend');
    expect(classifyGap(utc(2024, 7, 12, 20, 59), utc(2024, 7, 14, 21, 1), 'metals')).toBe('weekend');
  });

  it('holiday: three days or more, or a long closure on a holiday date', () => {
    expect(classifyGap(utc(2024, 3, 28, 20, 0), utc(2024, 4, 1, 21, 0), 'forex')).toBe('holiday');
    expect(classifyGap(utc(2024, 12, 24, 20, 0), utc(2024, 12, 25, 9, 0), 'forex')).toBe('holiday');
  });

  it('holiday: metals close early before a US holiday and reopen at 18:00 New York', () => {
    // Memorial Day 2024: closed from 14:30 New York, back at 18:00 New York (22:01 UTC).
    const from = utc(2024, 5, 27, 18, 29);
    const to = utc(2024, 5, 27, 22, 1);
    expect(classifyGap(from, to, 'metals')).toBe('holiday');
    expect(classifyGap(from, to, 'forex')).toBe('missing');
    // An outage that does not end at the reopen stays missing.
    expect(classifyGap(from, utc(2024, 5, 27, 21, 0), 'metals')).toBe('missing');
  });

  it('does not treat 26 December or 2 January as holiday dates', () => {
    expect(classifyGap(utc(2023, 12, 27, 0, 4), utc(2023, 12, 27, 2, 9), 'forex')).toBe('missing');
  });

  it('daily_break: metals pause around server midnight, forex does not', () => {
    const from = utc(2024, 1, 16, 21, 59);
    const to = utc(2024, 1, 16, 22, 30);
    expect(classifyGap(from, to, 'metals')).toBe('daily_break');
    expect(classifyGap(from, to, 'forex')).toBe('no_ticks');
  });

  it('no_ticks: under an hour of missing minutes during the week', () => {
    expect(classifyGap(utc(2024, 1, 16, 10, 0), utc(2024, 1, 16, 10, 2), 'forex')).toBe('no_ticks');
    expect(classifyGap(utc(2024, 1, 16, 10, 0), utc(2024, 1, 16, 10, 59), 'forex')).toBe('no_ticks');
  });

  it('missing: an hour or more that nothing explains', () => {
    expect(classifyGap(utc(2024, 1, 16, 10, 0), utc(2024, 1, 16, 11, 1), 'forex')).toBe('missing');
    expect(classifyGap(utc(2024, 1, 16, 10, 0), utc(2024, 1, 16, 13, 0), 'forex')).toBe('missing');
  });
});

describe('classifyGaps', () => {
  it('lists every gap with its missing minutes and counts them by class', () => {
    const b = new BarsBuilder();
    const bar = (t: number) => ({ t, o: 1, h: 1, l: 1, c: 1, tv: 1, sp: 0 });
    const t0 = utc(2024, 1, 16, 10, 0);
    for (const t of [t0, t0 + 60, t0 + 240, t0 + 240 + 4 * 3600, t0 + 240 + 4 * 3600 + 60]) b.push(bar(t));
    const gaps = classifyGaps(b.build(), 'forex');
    expect(gaps).toEqual([
      { from: t0 + 60, to: t0 + 240, minutes: 2, cls: 'no_ticks' },
      { from: t0 + 240, to: t0 + 240 + 4 * 3600, minutes: 239, cls: 'missing' },
    ]);
    expect(countGaps(gaps)).toEqual({ weekend: 0, holiday: 0, daily_break: 0, no_ticks: 1, missing: 1 });
  });
});
