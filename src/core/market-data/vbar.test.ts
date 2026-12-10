import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { BarsBuilder, barsEqual, type Bars } from './bars.ts';
import { decodeVbar, encodeVbar } from './vbar.ts';

const meta = { symbol: 'EURUSD', digits: 5, partial: false };

const barArb = fc.record({
  o: fc.integer({ min: 1, max: 2_000_000 }),
  up: fc.integer({ min: 0, max: 5000 }),
  down: fc.integer({ min: 0, max: 5000 }),
  tv: fc.integer({ min: 0, max: 0xffff_ffff }),
  sp: fc.integer({ min: 0, max: 0xffff }),
});

function fromRows(rows: { o: number; up: number; down: number; tv: number; sp: number }[]): Bars {
  const b = new BarsBuilder();
  rows.forEach((r, i) =>
    b.push({
      t: 1_700_000_000 + i * 60,
      o: r.o,
      h: r.o + r.up,
      l: Math.max(1, r.o - r.down),
      c: r.o,
      tv: r.tv,
      sp: r.sp,
    }),
  );
  return b.build();
}

describe('VBAR v1', () => {
  it('round-trips random bars exactly (V-09)', () => {
    fc.assert(
      fc.property(fc.array(barArb, { minLength: 1, maxLength: 200 }), fc.boolean(), (rows, partial) => {
        const bars = fromRows(rows);
        const out = decodeVbar(encodeVbar(bars, { ...meta, partial }));
        expect(out.ok).toBe(true);
        if (!out.ok) return;
        expect(barsEqual(out.value.bars, bars)).toBe(true);
        expect(out.value.header).toEqual({
          version: 1,
          symbol: 'EURUSD',
          digits: 5,
          partial,
          n: bars.n,
          firstTime: bars.t[0],
          lastTime: bars.t[bars.n - 1],
        });
      }),
    );
  });

  it('has the spec layout: 64-byte header and 26 bytes per bar', () => {
    const bytes = encodeVbar(
      fromRows([
        { o: 5, up: 1, down: 1, tv: 7, sp: 2 },
        { o: 6, up: 0, down: 0, tv: 1, sp: 0 },
      ]),
      meta,
    );
    expect(bytes.length).toBe(64 + 26 * 2);
    expect(new TextDecoder().decode(bytes.subarray(0, 4))).toBe('VBAR');
    const view = new DataView(bytes.buffer);
    expect([view.getUint16(4, true), view.getUint16(6, true), view.getUint32(8, true), view.getUint8(12)]).toEqual([
      1, 0, 2, 5,
    ]);
    expect(view.getUint32(64, true)).toBe(1_700_000_000);
    expect(view.getUint16(64 + 24 * 2, true)).toBe(2);
  });

  it('decodes from an unaligned view', () => {
    const bytes = encodeVbar(fromRows([{ o: 5, up: 1, down: 1, tv: 7, sp: 2 }]), meta);
    const shifted = new Uint8Array(bytes.length + 1);
    shifted.set(bytes, 1);
    expect(decodeVbar(shifted.subarray(1)).ok).toBe(true);
  });

  it('refuses malformed input with a reason', () => {
    const good = encodeVbar(fromRows([{ o: 5, up: 1, down: 1, tv: 7, sp: 2 }]), meta);
    const code = (b: Uint8Array) => {
      const r = decodeVbar(b);
      return r.ok ? 'ok' : r.error;
    };
    expect(code(good.subarray(0, 10))).toBe('TOO_SHORT');
    expect(code(good.map((v, i) => (i === 0 ? 0x58 : v)))).toBe('BAD_MAGIC');
    expect(code(good.map((v, i) => (i === 4 ? 2 : v)))).toBe('BAD_VERSION');
    expect(code(good.subarray(0, good.length - 1))).toBe('BAD_LENGTH');
    expect(code(good.map((v, i) => (i === 28 ? v + 1 : v)))).toBe('BAD_HEADER');
  });

  it('rejects empty partitions and bad symbols when encoding', () => {
    expect(() => encodeVbar(fromRows([]), meta)).toThrow('at least one bar');
    expect(() =>
      encodeVbar(fromRows([{ o: 5, up: 1, down: 1, tv: 7, sp: 2 }]), { ...meta, symbol: 'WAYTOOLONGSYMBOL' }),
    ).toThrow('ASCII');
  });

  it('reads a 12-character symbol with no NUL padding', () => {
    const r = decodeVbar(
      encodeVbar(fromRows([{ o: 5, up: 1, down: 1, tv: 7, sp: 2 }]), { ...meta, symbol: 'ABCDEFGHIJKL' }),
    );
    expect(r.ok && r.value.header.symbol).toBe('ABCDEFGHIJKL');
  });
});
