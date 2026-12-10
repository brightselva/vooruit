import { describe, expect, it } from 'vitest';
import { barAt, BarsBuilder, barsEqual, emptyBars, sliceBars } from './bars.ts';

const bar = (t: number, v = 100) => ({ t, o: v, h: v + 2, l: v - 1, c: v + 1, tv: 5, sp: 3 });

describe('BarsBuilder', () => {
  it('builds exact-length columns and grows past its initial capacity', () => {
    const b = new BarsBuilder();
    expect(b.lastTime).toBeUndefined();
    for (let i = 0; i < 70_000; i++) b.push(bar(i * 60, i));
    expect(b.length).toBe(70_000);
    expect(b.lastTime).toBe(69_999 * 60);
    const bars = b.build();
    expect(bars.n).toBe(70_000);
    expect(bars.t.length).toBe(70_000);
    expect(barAt(bars, 69_999)).toEqual(bar(69_999 * 60, 69_999));
  });

  it('truncates from a time and reports the dropped count', () => {
    const b = new BarsBuilder();
    for (let i = 0; i < 10; i++) b.push(bar(i * 60));
    expect(b.truncateFrom(5 * 60)).toBe(5);
    expect(b.length).toBe(5);
    expect(b.truncateFrom(1_000_000)).toBe(0);
    expect(b.truncateFrom(0)).toBe(5);
  });
});

describe('bars helpers', () => {
  it('slices without copying and compares by value', () => {
    const b = new BarsBuilder();
    for (let i = 0; i < 5; i++) b.push(bar(i * 60, i));
    const bars = b.build();
    const view = sliceBars(bars, 1, 4);
    expect(view.n).toBe(3);
    expect(view.t.buffer).toBe(bars.t.buffer);
    expect(barsEqual(view, sliceBars(bars, 1, 4))).toBe(true);
    expect(barsEqual(view, sliceBars(bars, 0, 3))).toBe(false);
    expect(barsEqual(bars, emptyBars())).toBe(false);
    const other = new BarsBuilder();
    for (let i = 0; i < 5; i++) other.push(bar(i * 60, i === 4 ? 9 : i));
    expect(barsEqual(bars, other.build())).toBe(false);
  });
});
