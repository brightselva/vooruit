import { describe, expect, it } from 'vitest';
import { checkHeader, MT5_HEADER, parseRow } from './mt5-row.ts';

const row = (over: Partial<Record<string, string>> = {}) =>
  [
    over.date ?? '2024.01.15',
    over.time ?? '10:00:00',
    over.o ?? '1.09500',
    over.h ?? '1.09520',
    over.l ?? '1.09490',
    over.c ?? '1.09510',
    over.tv ?? '42',
    over.vol ?? '0',
    over.sp ?? '3',
  ].join('\t');

function rule(line: string, digits = 5) {
  const r = parseRow(line, digits);
  return r.ok ? 'ok' : r.error.rule;
}

describe('checkHeader (V-01)', () => {
  it('accepts the MT5 header with or without CR and rejects anything else', () => {
    expect(checkHeader(MT5_HEADER).ok).toBe(true);
    expect(checkHeader(`${MT5_HEADER}\r`).ok).toBe(true);
    const bad = checkHeader(MT5_HEADER.replace('<TIME>', '<TIMES>'));
    expect(bad.ok ? '' : bad.error.rule).toBe('V-01');
  });
});

describe('parseRow', () => {
  it('parses a row to integer points and UTC', () => {
    const r = parseRow(`${row()}\r`, 5);
    expect(r).toEqual({
      ok: true,
      value: { t: Date.UTC(2024, 0, 15, 8) / 1000, o: 109500, h: 109520, l: 109490, c: 109510, tv: 42, sp: 3 },
    });
  });

  it('handles shorter decimals, trailing zeros beyond digits, and 3- and 2-digit instruments', () => {
    expect(parseRow(row({ o: '1.095', h: '1.0952', l: '1.0949', c: '1.0951' }), 5)).toMatchObject({
      ok: true,
      value: { o: 109500, h: 109520 },
    });
    expect(parseRow(row({ o: '1.0950000', h: '1.0952000', l: '1.0949', c: '1.0951' }), 5)).toMatchObject({
      ok: true,
      value: { o: 109500 },
    });
    expect(parseRow(row({ o: '150.123', h: '150.2', l: '150', c: '150.1' }), 3)).toMatchObject({
      ok: true,
      value: { o: 150123, h: 150200, l: 150000 },
    });
    expect(parseRow(row({ o: '3546.73', h: '3547', l: '3546.5', c: '3546.73' }), 2)).toMatchObject({
      ok: true,
      value: { o: 354673, h: 354700, l: 354650 },
    });
  });

  it('V-02: field count, number and date/time format', () => {
    expect(rule('2024.01.15\t10:00:00\t1.0')).toBe('V-02');
    expect(rule(`${row()}\t1`)).toBe('V-02');
    for (const bad of [
      { o: 'abc' },
      { o: '1.' },
      { o: '.5' },
      { o: '' },
      { tv: 'x' },
      { sp: '' },
      { vol: 'x' },
      { vol: '-1' },
      { date: '2024-01-15' },
      { time: '10:00' },
      { date: '2024.13.01' },
      { date: '2023.02.29' },
      { time: '25:00:00' },
      { time: '10:61:00' },
    ]) {
      expect(rule(row(bad))).toBe('V-02');
    }
  });

  it('V-02: a time that does not exist in New York is rejected', () => {
    expect(rule(row({ date: '2024.03.10', time: '09:30:00' }))).toBe('V-02');
  });

  it('V-03: more decimals than the instrument digits', () => {
    expect(rule(row({ o: '1.095001' }))).toBe('V-03');
  });

  it('V-04: inconsistent or non-positive OHLC', () => {
    expect(rule(row({ l: '1.09600' }))).toBe('V-04');
    expect(rule(row({ h: '1.09000' }))).toBe('V-04');
    expect(rule(row({ o: '0', l: '0', h: '0', c: '0' }))).toBe('V-04');
  });

  it('V-05: negative or oversized volume and spread', () => {
    expect(rule(row({ tv: '-1' }))).toBe('V-05');
    expect(rule(row({ sp: '-2' }))).toBe('V-05');
    expect(rule(row({ sp: '65536' }))).toBe('V-05');
    expect(rule(row({ tv: '4294967296' }))).toBe('V-05');
  });

  it('V-07: seconds must be zero', () => {
    expect(rule(row({ time: '10:00:30' }))).toBe('V-07');
  });
});
