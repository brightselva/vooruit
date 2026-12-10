import { describe, expect, it } from 'vitest';
import { SeriesBuilder } from './series.ts';

const bar = (t: number, c = 100) => ({ t, o: c, h: c, l: c, c, tv: 1, sp: 0 });

describe('SeriesBuilder', () => {
  it('V-06: rejects duplicates and reordering inside a file', () => {
    const s = new SeriesBuilder();
    s.startFile('a.csv');
    expect(s.add(bar(60))).toBeNull();
    expect(s.add(bar(60))?.rule).toBe('V-06');
    expect(s.add(bar(0))?.rule).toBe('V-06');
    expect(s.add(bar(120))).toBeNull();
  });

  it('joins consecutive files without overlap', () => {
    const s = new SeriesBuilder();
    s.startFile('a.csv');
    s.add(bar(60));
    s.startFile('b.csv');
    s.add(bar(120));
    expect(s.overlaps).toEqual([]);
    expect(s.build().n).toBe(2);
  });

  it('V-08: the later export wins and the overlap is reported', () => {
    const s = new SeriesBuilder();
    s.startFile('a.csv');
    for (const t of [60, 120, 180, 240]) s.add(bar(t, 1));
    s.startFile('b.csv');
    expect(s.add(bar(180, 2))).toBeNull();
    s.add(bar(240, 2));
    expect(s.overlaps).toEqual([{ file: 'b.csv', from: 180, to: 240, droppedBars: 2 }]);
    const out = s.build();
    expect([...out.t]).toEqual([60, 120, 180, 240]);
    expect([...out.c]).toEqual([1, 1, 2, 2]);
  });
});
